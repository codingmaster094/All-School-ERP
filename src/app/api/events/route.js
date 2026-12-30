import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireRole } from '@/lib/permissions';
import { Event } from '@/models/Event';
import { Exam } from '@/models/Exam';
import { FeeInvoice } from '@/models/FeeInvoice';
import { Enrollment } from '@/models/Enrollment';
import { Parent } from '@/models/Parent';
import { TeacherAssignment } from '@/models/TeacherAssignment';

const eventSchema = z.object({
  title: z.string().min(2).max(160),
  description: z.string().max(2000).optional().default(''),
  type: z.enum(['Holiday', 'Exam', 'Function', 'PTM', 'Meeting', 'Sports', 'Other']).default('Other'),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  startTime: z.string().max(20).optional().default(''),
  endTime: z.string().max(20).optional().default(''),
  allDay: z.boolean().optional().default(true),
  venue: z.string().max(200).optional().default(''),
  audienceScope: z.enum(['all', 'roles', 'classes']).optional().default('all'),
  audienceRoles: z.array(z.string()).optional().default([]),
  classIds: z.array(z.string()).optional().default([]),
  attachmentUrl: z.string().max(500).optional().default(''),
});

export async function GET(req) {
  const { user, errorResponse } = await requireRole(['admin', 'teacher', 'student', 'parent', 'staff']);
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const typeFilter = searchParams.get('type');
  const schoolId = user.schoolId;

  let userClassIds = [];
  let childIds = [];

  if (user.role === 'student') {
    const enr = await Enrollment.findOne({ schoolId, studentId: user.profileId, status: 'Active' })
      .select('classId')
      .lean();
    if (enr?.classId) userClassIds = [enr.classId];
  } else if (user.role === 'parent') {
    const parent = await Parent.findOne({ _id: user.profileId, schoolId }).select('studentIds').lean();
    childIds = parent?.studentIds || [];
    if (childIds.length) {
      const enrs = await Enrollment.find({ schoolId, studentId: { $in: childIds }, status: 'Active' })
        .select('classId')
        .lean();
      userClassIds = enrs.map((e) => e.classId);
    }
  } else if (user.role === 'teacher') {
    const assigns = await TeacherAssignment.find({ schoolId, teacherId: user.profileId, status: 'Active' })
      .select('classId')
      .lean();
    userClassIds = assigns.map((a) => a.classId);
  }

  const eventQuery = { schoolId, status: 'Active' };
  if (typeFilter && typeFilter !== 'All') eventQuery.type = typeFilter;

  if (user.role !== 'admin') {
    const orClauses = [{ audienceScope: 'all' }, { audienceRoles: user.role }];
    if (userClassIds.length) orClauses.push({ classIds: { $in: userClassIds } });
    if (user.role === 'teacher') orClauses.push({ createdBy: user.userId });
    eventQuery.$or = orClauses;
  }

  const [events, exams] = await Promise.all([
    Event.find(eventQuery).sort({ startDate: 1 }).lean(),
    !typeFilter || typeFilter === 'All' || typeFilter === 'Exam'
      ? Exam.find({ schoolId }).select('name type startDate endDate').lean()
      : [],
  ]);

  const items = events.map((e) => ({
    id: String(e._id),
    title: e.title,
    description: e.description || '',
    type: e.type,
    startDate: e.startDate,
    endDate: e.endDate || e.startDate,
    startTime: e.startTime || '',
    endTime: e.endTime || '',
    allDay: e.allDay !== false,
    venue: e.venue || '',
    audienceScope: e.audienceScope,
    createdBy: String(e.createdBy),
    source: 'event',
    canEdit: user.role === 'admin' || (user.role === 'teacher' && String(e.createdBy) === String(user.userId)),
  }));

  for (const ex of exams) {
    if (!ex.startDate) continue;
    items.push({
      id: `exam-${ex._id}`,
      title: ex.name,
      description: `${ex.type || 'Exam'} (Auto-synced from Exams)`,
      type: 'Exam',
      startDate: ex.startDate,
      endDate: ex.endDate || ex.startDate,
      startTime: '',
      endTime: '',
      allDay: true,
      venue: 'School Campus',
      source: 'exam',
      canEdit: false,
    });
  }

  // Fee due dates: only for concerned parent/student and authorized admin/accountant
  const canSeeFees =
    user.role === 'admin' ||
    (user.role === 'staff' && user.staffType === 'accountant') ||
    user.role === 'student' ||
    user.role === 'parent';

  if (canSeeFees && (!typeFilter || typeFilter === 'All' || typeFilter === 'Other')) {
    const feeQuery = { schoolId, status: 'Pending', dueDate: { $exists: true, $ne: '' } };
    if (user.role === 'student') feeQuery.studentId = user.profileId;
    else if (user.role === 'parent') feeQuery.studentId = { $in: childIds };

    const invoices = await FeeInvoice.find(feeQuery)
      .select('title invoiceNumber dueDate amountPaise')
      .limit(20)
      .lean();

    for (const inv of invoices) {
      if (!inv.dueDate) continue;
      const inr = (Number(inv.amountPaise || 0) / 100).toLocaleString('en-IN');
      items.push({
        id: `fee-${inv._id}`,
        title: `Fee Due: ${inv.title || inv.invoiceNumber || 'Invoice'} (INR ${inr})`,
        description: 'Pending fee invoice due date',
        type: 'Other',
        startDate: inv.dueDate,
        endDate: inv.dueDate,
        startTime: '',
        endTime: '',
        allDay: true,
        venue: 'Accounts / Online',
        source: 'fee',
        canEdit: false,
      });
    }
  }

  items.sort((a, b) => a.startDate.localeCompare(b.startDate));
  return NextResponse.json({ items });
}

export async function POST(req) {
  const { user, errorResponse } = await requireRole(['admin', 'teacher']);
  if (errorResponse) return errorResponse;

  const body = await req.json().catch(() => ({}));
  const parsed = eventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid event data' }, { status: 400 });
  }

  const data = parsed.data;
  if (user.role === 'teacher') {
    const assigns = await TeacherAssignment.find({
      schoolId: user.schoolId,
      teacherId: user.profileId,
      status: 'Active',
    })
      .select('classId')
      .lean();
    const allowedSet = new Set(assigns.map((a) => String(a.classId)));
    const requested = data.classIds || [];
    if (requested.length === 0 || requested.some((id) => !allowedSet.has(String(id)))) {
      return NextResponse.json(
        { error: 'Teachers can only create events for their assigned classes' },
        { status: 403 }
      );
    }
    data.audienceScope = 'classes';
  }

  const created = await Event.create({
    ...data,
    endDate: data.endDate || data.startDate,
    schoolId: user.schoolId,
    createdBy: user.userId,
    status: 'Active',
  });

  return NextResponse.json({ item: created }, { status: 201 });
}
