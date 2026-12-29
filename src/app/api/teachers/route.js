import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/permissions';
import { verifyOrigin } from '@/lib/auth';
import { employeeSchema } from '@/validations/core';
import { listEmployees, createEmployee } from '@/server/services/employeeService';

export async function GET(req) {
  const { user, errorResponse } = await requireRole(['admin', 'staff']);
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const data = await listEmployees({
    schoolId: user.schoolId,
    type: 'teacher',
    search: searchParams.get('search') || '',
    subject: searchParams.get('subject') || undefined,
    status: searchParams.get('status') || undefined,
    page: Number(searchParams.get('page') || 1),
    limit: Number(searchParams.get('limit') || 20),
  });
  return NextResponse.json(data);
}

export async function POST(req) {
  if (!verifyOrigin(req)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const { user, errorResponse } = await requireRole(['admin']);
  if (errorResponse) return errorResponse;

  const body = await req.json().catch(() => null);
  const parsed = employeeSchema.safeParse({ ...body, type: 'teacher' });
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Validation failed' }, { status: 400 });
  }

  const created = await createEmployee(user.schoolId, parsed.data);
  return NextResponse.json(created, { status: 201 });
}
