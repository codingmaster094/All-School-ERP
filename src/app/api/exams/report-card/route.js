import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/permissions';
import { getReportCard } from '@/server/services/examService';

export async function GET(req) {
  const { user, errorResponse } = await requireRole(['admin', 'teacher', 'student', 'parent']);
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const examId = searchParams.get('examId');
  const studentId = searchParams.get('studentId') || undefined;
  if (!examId) return NextResponse.json({ error: 'examId is required' }, { status: 400 });

  const result = await getReportCard({ schoolId: user.schoolId, user, examId, studentId });
  if (result.error) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json(result);
}
