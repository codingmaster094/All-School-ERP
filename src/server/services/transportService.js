import { TransportRoute } from '@/models/TransportRoute';
import { Student } from '@/models/Student';
import { Parent } from '@/models/Parent';

export async function listRoutes({ schoolId, user }) {
  const filter = { schoolId, status: 'Active' };
  if (user.role === 'student') {
    const student = await Student.findOne({ schoolId, userId: user._id }).lean();
    filter.allottedStudentIds = student?._id;
  } else if (user.role === 'parent') {
    const parent = await Parent.findOne({ schoolId, userId: user._id }).lean();
    filter.allottedStudentIds = { $in: parent?.studentIds || [] };
  }

  return TransportRoute.find(filter)
    .populate('allottedStudentIds', 'name studentCode')
    .sort({ routeName: 1 })
    .lean();
}

export async function createRoute({ schoolId, data }) {
  return TransportRoute.create({ schoolId, ...data });
}

export async function allotStudentToRoute({ schoolId, routeId, studentId }) {
  const route = await TransportRoute.findOne({ _id: routeId, schoolId, status: 'Active' });
  if (!route) return { error: 'Route not found', status: 404 };

  const alreadyAllotted = route.allottedStudentIds.some((id) => id.toString() === studentId);
  if (alreadyAllotted) {
    return { error: 'Student already allotted to this route', status: 409 };
  }

  if (route.allottedStudentIds.length >= route.vehicleCapacity) {
    return { error: 'Vehicle capacity reached; cannot allot more students', status: 409 };
  }

  route.allottedStudentIds.push(studentId);
  await route.save();
  return { route };
}
