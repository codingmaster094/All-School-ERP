import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireRole } from '@/lib/permissions';
import { Event } from '@/models/Event';

const updateSchema = z.object({
  title: z.string().min(2).max(160).optional(),
  description: z.string().max(2000).optional(),
  type: z.enum(['Holiday', 'Exam', 'Function', 'PTM', 'Meeting', 'Sports', 'Other']).optional(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  startTime: z.string().max(20).optional(),
  endTime: z.string().max(20).optional(),
  allDay: z.boolean().optional(),
  venue: z.string().max(200).optional(),
});

export async function PATCH(req, { params }) {
  const { user, errorResponse } = await requireRole(['admin', 'teacher']);
  if (errorResponse) return errorResponse;

  const { id } = await params;
  const event = await Event.findOne({ _id: id, schoolId: user.schoolId, status: 'Active' });
  if (!event) {
    return NextResponse.json({ error: 'Event not found' }, { status: 404 });
  }
  if (user.role === 'teacher' && String(event.createdBy) !== String(user.userId)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
  }

  Object.assign(event, parsed.data);
  await event.save();
  return NextResponse.json({ item: event });
}

export async function DELETE(_req, { params }) {
  const { user, errorResponse } = await requireRole(['admin', 'teacher']);
  if (errorResponse) return errorResponse;

  const { id } = await params;
  const event = await Event.findOne({ _id: id, schoolId: user.schoolId, status: 'Active' });
  if (!event) {
    return NextResponse.json({ error: 'Event not found' }, { status: 404 });
  }
  if (user.role === 'teacher' && String(event.createdBy) !== String(user.userId)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  event.status = 'Inactive';
  await event.save();
  return NextResponse.json({ ok: true });
}
