import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/permissions';
import { Attendance } from '@/models/Attendance';
import { FeeInvoice } from '@/models/FeeInvoice';
import { Payment } from '@/models/Payment';
import { Exam } from '@/models/Exam';

function sanitizeCsvCell(val) {
  const str = String(val ?? '');
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET(req) {
  const { user, errorResponse } = await requireRole(['admin', 'staff']);
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const type = searchParams.get('type') || 'summary';
  const format = searchParams.get('format') || 'json';
  const schoolId = user.schoolId;

  const [attendanceCount, presentCount, collectedAgg, pendingAgg, publishedExams] = await Promise.all([
    Attendance.countDocuments({ schoolId }),
    Attendance.countDocuments({ schoolId, status: 'Present' }),
    Payment.aggregate([
      { $match: { schoolId, status: 'Captured' } },
      { $group: { _id: null, total: { $sum: '$amountPaise' }, count: { $sum: 1 } } },
    ]),
    FeeInvoice.aggregate([
      { $match: { schoolId, status: 'Pending' } },
      { $group: { _id: null, total: { $sum: '$amountPaise' }, count: { $sum: 1 } } },
    ]),
    Exam.countDocuments({ schoolId, status: 'published' }),
  ]);

  const summary = {
    type,
    attendanceRate: attendanceCount > 0 ? `${((presentCount / attendanceCount) * 100).toFixed(1)}%` : '0%',
    feeCollectedPaise: collectedAgg[0]?.total || 0,
    pendingDuesPaise: pendingAgg[0]?.total || 0,
    publishedExams,
  };

  if (format === 'csv') {
    const rows = [
      ['Metric', 'Value'],
      ['Attendance Rate', summary.attendanceRate],
      ['Fee Collected (Paise)', summary.feeCollectedPaise],
      ['Pending Dues (Paise)', summary.pendingDuesPaise],
      ['Published Exams', summary.publishedExams],
    ];
    const csv = rows.map((r) => r.map(sanitizeCsvCell).join(',')).join('\n');
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="report-${type}.csv"`,
      },
    });
  }

  return NextResponse.json(summary);
}
