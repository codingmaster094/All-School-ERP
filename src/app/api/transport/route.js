import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/permissions';
import { verifyOrigin } from '@/lib/auth';
import { createRouteSchema } from '@/validations/operations';
import { listRoutes, createRoute } from '@/server/services/transportService';

export async function GET() {
  const { user, errorResponse } = await requireRole(['admin', 'staff', 'student', 'parent']);
  if (errorResponse) return errorResponse;

  if (user.role === 'staff' && user.staffType !== 'transport') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const items = await listRoutes({ schoolId: user.schoolId, user });
  return NextResponse.json({ items });
}

export async function POST(req) {
  if (!verifyOrigin(req)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const { user, errorResponse } = await requireRole(['admin', 'staff']);
  if (errorResponse) return errorResponse;

  if (user.role === 'staff' && user.staffType !== 'transport') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = createRouteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Validation failed' }, { status: 400 });
  }

  const created = await createRoute({ schoolId: user.schoolId, data: parsed.data });
  return NextResponse.json(created, { status: 201 });
}
