import { Attendance } from '@/models/Attendance';
import { EmployeeAttendance } from '@/models/EmployeeAttendance';
import { TeacherAssignment } from '@/models/TeacherAssignment';
import { Parent } from '@/models/Parent';
import { Student } from '@/models/Student';
import { AuditLog } from '@/models/AuditLog';

export function getTodayIST() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
}

export function validateAttendanceDate(dateStr, role) {
  const todayIST = getTodayIST();
  if (dateStr > todayIST) {
    return { error: 'Future attendance dates are not allowed', status: 400 };
  }
  const diffDays = Math.floor((new Date(todayIST) - new Date(dateStr)) / (1000 * 60 * 60 * 24));
  if (diffDays > 2 && role !== 'admin') {
    return { error: 'Only admin can edit attendance older than 2 days', status: 403 };
  }
  return { ok: true };
}

export async function markStudentAttendance({ schoolId, user, data }) {
  const dateCheck = validateAttendanceDate(data.date, user.role);
  if (dateCheck.error) return dateCheck;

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

  for (const rec of data.records) {
    await Attendance.findOneAndUpdate(
      { schoolId, studentId: rec.studentId, date: data.date },
      {
        schoolId,
        studentId: rec.studentId,
        classId: data.classId,
        section: data.section,
        date: data.date,
        status: rec.status,
        markedBy: user._id,
      },
      { upsert: true, new: true }
    );
  }

  await AuditLog.create({
    schoolId,
    actorId: user._id,
    action: 'UPSERT_STUDENT_ATTENDANCE',
    entity: 'Attendance',
    details: { classId: data.classId, section: data.section, date: data.date, count: data.records.length },
  });

  return { ok: true, count: data.records.length };
}

export async function listStudentAttendance({ schoolId, user, classId, date, studentId }) {
  const filter = { schoolId };
  if (date) filter.date = date;
  if (classId) filter.classId = classId;

  if (user.role === 'student') {
    const student = await Student.findOne({ schoolId, userId: user._id }).lean();
    filter.studentId = student?._id;
  } else if (user.role === 'parent') {
    const parent = await Parent.findOne({ schoolId, userId: user._id }).lean();
    const allowedIds = (parent?.studentIds || []).map((id) => id.toString());
    if (studentId) {
      if (!allowedIds.includes(studentId)) return { error: 'Forbidden', status: 403 };
      filter.studentId = studentId;
    } else {
      filter.studentId = { $in: allowedIds };
    }
  } else if (studentId) {
    filter.studentId = studentId;
  }

  const items = await Attendance.find(filter).populate('studentId', 'name studentCode').sort({ date: -1 }).lean();
  return { items };
}

export async function markEmployeeAttendance({ schoolId, user, data }) {
  const dateCheck = validateAttendanceDate(data.date, user.role);
  if (dateCheck.error) return dateCheck;

  for (const rec of data.records) {
    await EmployeeAttendance.findOneAndUpdate(
      { schoolId, employeeId: rec.employeeId, date: data.date },
      {
        schoolId,
        employeeId: rec.employeeId,
        date: data.date,
        status: rec.status,
        markedBy: user._id,
      },
      { upsert: true, new: true }
    );
  }

  await AuditLog.create({
    schoolId,
    actorId: user._id,
    action: 'UPSERT_EMPLOYEE_ATTENDANCE',
    entity: 'EmployeeAttendance',
    details: { date: data.date, count: data.records.length },
  });

  return { ok: true, count: data.records.length };
}
