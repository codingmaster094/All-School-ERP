import { Timetable } from '@/models/Timetable';

export async function listTimetable({ schoolId, classId, section, teacherId }) {
  const filter = { schoolId, status: 'Active' };
  if (classId) filter.classId = classId;
  if (section) filter.section = section;
  if (teacherId) filter.teacherId = teacherId;

  return Timetable.find(filter)
    .populate('classId', 'name')
    .populate('subjectId', 'name code')
    .populate('teacherId', 'name employeeCode')
    .sort({ day: 1, period: 1 })
    .lean();
}

export async function createTimetableEntry({ schoolId, data }) {
  const clash = await Timetable.findOne({
    schoolId,
    academicYearId: data.academicYearId,
    teacherId: data.teacherId,
    day: data.day,
    period: data.period,
    status: 'Active',
  })
    .populate('classId', 'name')
    .lean();

  if (clash) {
    return {
      error: `Teacher clash: already assigned to ${clash.classId?.name || 'another class'} (${clash.section}) on ${data.day} ${data.period}`,
      status: 409,
    };
  }

  const created = await Timetable.create({ schoolId, ...data });
  return { created };
}
