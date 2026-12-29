import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireRole } from '@/lib/permissions';
import { verifyOrigin } from '@/lib/auth';
import { School } from '@/models/School';
import { AuditLog } from '@/models/AuditLog';

const settingsSchema = z.object({
  name: z.string().trim().min(1).optional(),
  email: z.string().trim().email().optional(),
  phone: z.string().trim().optional(),
  address: z.string().trim().optional(),
  defaultLanguage: z.enum(['en', 'hi', 'gu', 'mr']).optional(),
});

export async function GET() {
  const { user, errorResponse } = await requireRole(['admin']);
  if (errorResponse) return errorResponse;

  const school = await School.findById(user.schoolId).lean();
  return NextResponse.json({ school });
}

export async function PATCH(req) {
  if (!verifyOrigin(req)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const { user, errorResponse } = await requireRole(['admin']);
  if (errorResponse) return errorResponse;

  const body = await req.json().catch(() => null);
  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Validation failed' }, { status: 400 });
  }

  const school = await School.findByIdAndUpdate(user.schoolId, parsed.data, { new: true }).lean();
  await AuditLog.create({
    schoolId: user.schoolId,
    actorId: user._id,
    action: 'UPDATE_SCHOOL_SETTINGS',
    entity: 'School',
    entityId: user.schoolId.toString(),
    details: parsed.data,
  });

  return NextResponse.json({ school });
}
