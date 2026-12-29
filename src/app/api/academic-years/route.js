import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/permissions';
import { verifyOrigin } from '@/lib/auth';
import { academicYearSchema } from '@/validations/core';
import { listAcademicYears, createAcademicYear } from '@/server/services/academicYearService';

export async function GET(req) {
  const { user, errorResponse } = await requireRole(['admin', 'teacher', 'staff']);
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const page = Number(searchParams.get('page') || 1);
  const limit = Number(searchParams.get('limit') || 20);
  const status = searchParams.get('status') || undefined;

  const data = await listAcademicYears({ schoolId: user.schoolId, page, limit, status });
  return NextResponse.json(data);
}

export async function POST(req) {
  if (!verifyOrigin(req)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const { user, errorResponse } = await requireRole(['admin']);
  if (errorResponse) return errorResponse;

  const body = await req.json().catch(() => null);
  const parsed = academicYearSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Validation failed' }, { status: 400 });
  }

  const created = await createAcademicYear(user.schoolId, parsed.data);
  return NextResponse.json(created, { status: 201 });
}
