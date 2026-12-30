import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireRole } from '@/lib/permissions';
import { AlertLog } from '@/models/AlertLog';
import { Attendance } from '@/models/Attendance';
import { FeeInvoice } from '@/models/FeeInvoice';
import { Student } from '@/models/Student';
import { Parent } from '@/models/Parent';

const triggerSchema = z.object({
  templateKey: z.enum(['ABSENCE_ALERT', 'FEE_DUE_ALERT']),
  channel: z.enum(['whatsapp', 'sms']).default('whatsapp'),
});

function renderTemplate(templateKey, { studentName, dateKey, amountInr }) {
  if (templateKey === 'ABSENCE_ALERT') {
    return `Dear Parent, your ward ${studentName} was marked Absent on ${dateKey}. - VidyaERP`;
  }
  return `Dear Parent, fee due of INR ${amountInr} is pending for ${studentName}. Please pay at the earliest. - VidyaERP`;
}

export async function GET() {
  const { user, errorResponse } = await requireRole(['admin', 'staff']);
  if (errorResponse) return errorResponse;
  if (user.role === 'staff' && user.staffType !== 'accountant') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const items = await AlertLog.find({ schoolId: user.schoolId })
    .populate('studentId', 'name studentId')
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  return NextResponse.json({ items });
}

export async function POST(req) {
  const { user, errorResponse } = await requireRole(['admin', 'staff']);
  if (errorResponse) return errorResponse;
  if (user.role === 'staff' && user.staffType !== 'accountant') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const parsed = triggerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
  }

  const { templateKey, channel } = parsed.data;
  const schoolId = user.schoolId;
  const dateKey = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
  const provider = process.env.ALERT_PROVIDER || 'mock';

  let targets = [];
  if (templateKey === 'ABSENCE_ALERT') {
    const absents = await Attendance.find({ schoolId, date: dateKey, status: 'Absent' })
      .select('studentId')
      .lean();
    targets = absents.map((a) => ({ studentId: a.studentId, amountInr: '0.00' }));
  } else {
    const dues = await FeeInvoice.aggregate([
      { $match: { schoolId, status: 'Pending' } },
      { $group: { _id: '$studentId', totalPaise: { $sum: '$amountPaise' } } },
    ]);
    targets = dues.map((d) => ({
      studentId: d._id,
      amountInr: (Number(d.totalPaise || 0) / 100).toFixed(2),
    }));
  }

  let sent = 0;
  let skippedDuplicate = 0;
  let skippedNoConsent = 0;

  for (const t of targets) {
    const student = await Student.findOne({ _id: t.studentId, schoolId })
      .select('name parentId')
      .lean();
    if (!student) continue;

    const parent = student.parentId
      ? await Parent.findOne({ _id: student.parentId, schoolId }).select('alertConsent').lean()
      : null;

    const hasConsent = parent?.alertConsent !== false;
    const message = renderTemplate(templateKey, {
      studentName: student.name,
      dateKey,
      amountInr: t.amountInr,
    });

    try {
      await AlertLog.create({
        schoolId,
        studentId: student._id,
        parentId: student.parentId || undefined,
        channel,
        templateKey,
        dateKey,
        message,
        status: hasConsent ? (provider === 'mock' ? 'sent_sandbox' : 'sent') : 'skipped_no_consent',
        provider,
      });
      if (hasConsent) sent++;
      else skippedNoConsent++;
    } catch (err) {
      if (err?.code === 11000) skippedDuplicate++;
    }
  }

  return NextResponse.json({
    ok: true,
    provider,
    dateKey,
    sent,
    skippedDuplicate,
    skippedNoConsent,
  });
}
