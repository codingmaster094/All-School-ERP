import { Homework } from '@/models/Homework';
import { TeacherAssignment } from '@/models/TeacherAssignment';
import { Enrollment } from '@/models/Enrollment';
import { Student } from '@/models/Student';
import { Parent } from '@/models/Parent';

export async function createHomework({ schoolId, user, data }) {
  if (user.role === 'teacher') {
    const assigned = await TeacherAssignment.findOne({
      schoolId,
      teacherId: user.profileId,
      classId: data.classId,
      section: data.section,
      status: 'Active',
    }).lean();
    if (!assigned) {
      return { error: 'Forbidden: you are not assigned to this class/section', status: 403 };
    }
  }

  const created = await Homework.create({
    schoolId,
    teacherId: user.profileId || user._id,
    ...data,
  });
  return { created };
}

export async function listHomework({ schoolId, user, classId, section }) {
  const filter = { schoolId, status: { $ne: 'Inactive' } };
  if (classId) filter.classId = classId;
  if (section) filter.section = section;

  if (user.role === 'student') {
    const student = await Student.findOne({ schoolId, userId: user._id }).lean();
    const enrollment = student ? await Enrollment.findOne({ schoolId, studentId: student._id, status: 'Active' }).lean() : null;
    if (!enrollment) return [];
    filter.classId = enrollment.classId;
    filter.section = enrollment.section;
  } else if (user.role === 'parent') {
    const parent = await Parent.findOne({ schoolId, userId: user._id }).lean();
    const enrollments = await Enrollment.find({
      schoolId,
      studentId: { $in: parent?.studentIds || [] },
      status: 'Active',
    }).lean();
    filter.classId = { $in: enrollments.map((e) => e.classId) };
  }

  return Homework.find(filter)
    .populate('classId', 'name')
    .populate('subjectId', 'name')
    .sort({ dueDate: -1 })
    .lean();
}
