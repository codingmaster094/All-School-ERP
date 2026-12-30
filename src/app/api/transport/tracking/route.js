import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireRole } from '@/lib/permissions';
import { TransportRoute } from '@/models/TransportRoute';
import { Parent } from '@/models/Parent';

const updateSchema = z.object({
  routeId: z.string().min(1),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  speed: z.number().min(0).max(200).optional(),
});

export async function GET() {
  const { user, errorResponse } = await requireRole(['admin', 'staff', 'student', 'parent']);
  if (errorResponse) return errorResponse;

  if (user.role === 'staff' && user.staffType !== 'transport') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const filter = { schoolId: user.schoolId, status: 'Active' };

  if (user.role === 'student') {
    filter.allottedStudentIds = user.profileId;
  } else if (user.role === 'parent') {
    const parent = await Parent.findOne({ _id: user.profileId, schoolId: user.schoolId })
      .select('studentIds')
      .lean();
    filter.allottedStudentIds = { $in: parent?.studentIds || [] };
  }

  const routes = await TransportRoute.find(filter)
    .select('routeName vehicleNumber driverName liveLocation')
    .lean();

  return NextResponse.json({ items: routes });
}

export async function POST(req) {
  const { user, errorResponse } = await requireRole(['admin', 'staff']);
  if (errorResponse) return errorResponse;

  if (user.role === 'staff' && user.staffType !== 'transport') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid coordinates' }, { status: 400 });
  }

  const { routeId, lat, lng, speed } = parsed.data;
  const result = await TransportRoute.updateOne(
    { _id: routeId, schoolId: user.schoolId },
    {
      $set: {
        liveLocation: {
          lat,
          lng,
          speed: speed ?? 0,
          updatedAt: new Date(),
        },
      },
    }
  );

  if (result.matchedCount === 0) {
    return NextResponse.json({ error: 'Route not found' }, { status: 404 });
  }

  return NextResponse.json({ ok: true, routeId, lat, lng, speed: speed ?? 0 });
}
