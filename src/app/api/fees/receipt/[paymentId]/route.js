import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/permissions';
import { Payment } from '@/models/Payment';
import { Student } from '@/models/Student';
import { Parent } from '@/models/Parent';
import { School } from '@/models/School';
import { FeeInvoice } from '@/models/FeeInvoice';

function escapePdfText(str) {
  return String(str || '')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/[^\x20-\x7E]/g, ' ');
}

function buildReceiptPdf(lines) {
  const streamLines = [
    'BT',
    '/F1 16 Tf',
    '50 760 Td',
    `(${escapePdfText(lines[0])}) Tj`,
    '/F1 10 Tf',
    '0 -22 Td',
    `(${escapePdfText(lines[1])}) Tj`,
    '0 -18 Td',
  ];

  for (let i = 2; i < lines.length; i++) {
    streamLines.push(`(${escapePdfText(lines[i])}) Tj`);
    streamLines.push('0 -16 Td');
  }
  streamLines.push('ET');
  const stream = streamLines.join('\n');

  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj',
    `4 0 obj << /Length ${Buffer.byteLength(stream, 'utf8')} >> stream\n${stream}\nendstream endobj`,
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj + '\n';
  }
  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return Buffer.from(pdf, 'utf8');
}

export async function GET(_req, { params }) {
  const { user, errorResponse } = await requireRole(['admin', 'staff', 'student', 'parent']);
  if (errorResponse) return errorResponse;

  if (user.role === 'staff' && user.staffType !== 'accountant') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { paymentId } = await params;
  const payment = await Payment.findOne({ _id: paymentId, schoolId: user.schoolId }).lean();
  if (!payment || payment.status !== 'Captured') {
    return NextResponse.json({ error: 'Receipt not found' }, { status: 404 });
  }

  if (user.role === 'student' && String(payment.studentId) !== String(user.profileId)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  if (user.role === 'parent') {
    const parent = await Parent.findOne({ _id: user.profileId, schoolId: user.schoolId })
      .select('studentIds')
      .lean();
    const allowed = (parent?.studentIds || []).some(
      (id) => String(id) === String(payment.studentId)
    );
    if (!allowed) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
  }

  const [school, student, invoice] = await Promise.all([
    School.findById(user.schoolId).select('name address phone').lean(),
    Student.findById(payment.studentId).select('name studentId').lean(),
    payment.invoiceId
      ? FeeInvoice.findById(payment.invoiceId).select('title invoiceNumber').lean()
      : null,
  ]);

  const amountInr = (Number(payment.amountPaise || 0) / 100).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const dateStr = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(payment.createdAt || Date.now()));

  const lines = [
    school?.name || 'VidyaERP School',
    'OFFICIAL FEE PAYMENT RECEIPT',
    '------------------------------------------------------------',
    `Receipt Number : ${payment.receiptNumber || payment._id}`,
    `Date & Time    : ${dateStr}`,
    `Student Name   : ${student?.name || '-'} (${student?.studentId || '-'})`,
    `Invoice        : ${invoice?.title || invoice?.invoiceNumber || '-'}`,
    `Payment Mode   : ${payment.method || 'Online'}`,
    `Transaction ID : ${payment.razorpayPaymentId || payment.reference || '-'}`,
    `Amount Paid    : INR ${amountInr}`,
    `Status         : ${payment.status}`,
    '------------------------------------------------------------',
    'This is a computer-generated receipt.',
  ];

  const pdfBuffer = buildReceiptPdf(lines);
  const filename = `receipt-${payment.receiptNumber || payment._id}.pdf`;

  return new NextResponse(pdfBuffer, {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'no-store',
    },
  });
}
