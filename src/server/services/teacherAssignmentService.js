import { TeacherAssignment } from '@/models/TeacherAssignment';

export async function listTeacherAssignments({ schoolId, teacherId, academicYearId, page = 1, limit = 20 }) {
  const filter = { schoolId };
  if (teacherId) filter.teacherId = teacherId;
  if (academicYearId) filter.academicYearId = academicYearId;

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    TeacherAssignment.find(filter)
      .populate('teacherId', 'name employeeCode')
      .populate('classId', 'name')
      .populate('subjectId', 'name code')
      .skip(skip)
      .limit(limit)
      .lean(),
    TeacherAssignment.countDocuments(filter),
  ]);

  return { items, total, page, limit };
}

export async function createTeacherAssignment(schoolId, data) {
  return TeacherAssignment.create({ schoolId, ...data });
}
