import { Exam } from '@/models/Exam';
import { Marks } from '@/models/Marks';
import { GradeScale } from '@/models/GradeScale';
import { TeacherAssignment } from '@/models/TeacherAssignment';
import { Student } from '@/models/Student';
import { Parent } from '@/models/Parent';
import { AuditLog } from '@/models/AuditLog';

const DEFAULT_GRADES = [
  { grade: 'A+', minPercentage: 90, maxPercentage: 100 },
  { grade: 'A', minPercentage: 80, maxPercentage: 89.99 },
  { grade: 'B', minPercentage: 70, maxPercentage: 79.99 },
  { grade: 'C', minPercentage: 60, maxPercentage: 69.99 },
  { grade: 'D', minPercentage: 35, maxPercentage: 59.99 },
  { grade: 'F', minPercentage: 0, maxPercentage: 34.99 },
];

export function computeGrade(percentage, bands = DEFAULT_GRADES) {
  const match = bands.find((b) => percentage >= b.minPercentage && percentage <= b.maxPercentage);
  return match?.grade || 'F';
}

export async function listExams({ schoolId, user }) {
  const filter = { schoolId };
  if (user.role === 'student' || user.role === 'parent') {
    filter.status = 'published';
  }
  return Exam.find(filter).sort({ startDate: -1 }).lean();
}

export async function createExam({ schoolId, data }) {
  return Exam.create({ schoolId, ...data, status: 'draft' });
}

export async function enterMarks({ schoolId, user, data }) {
  const exam = await Exam.findOne({ _id: data.examId, schoolId });
  if (!exam) return { error: 'Exam not found', status: 404 };

  if (user.role === 'teacher') {
    const assigned = await TeacherAssignment.findOne({
      schoolId,
      teacherId: user.profileId,
      classId: data.classId,
      section: data.section,
      subjectId: data.subjectId,
      status: 'Active',
    }).lean();
    if (!assigned) {
      return { error: 'Forbidden: you are not assigned to this class and subject', status: 403 };
    }
  }

  for (const entry of data.entries) {
    if (!entry.isAbsent && (entry.obtainedMarks < 0 || entry.obtainedMarks > data.maxMarks)) {
      return { error: `Marks must be between 0 and ${data.maxMarks}`, status: 400 };
    }
  }

  const nextStatus = data.submit ? 'submitted' : 'draft';

  for (const entry of data.entries) {
    const existing = await Marks.findOne({
      schoolId,
      examId: data.examId,
      studentId: entry.studentId,
      subjectId: data.subjectId,
    });

    if (existing && existing.status !== 'draft' && user.role !== 'admin') {
      return { error: 'Marks already submitted; ask admin to reopen before editing', status: 403 };
    }

    const wasSubmitted = existing && existing.status !== 'draft';

    await Marks.findOneAndUpdate(
      { schoolId, examId: data.examId, studentId: entry.studentId, subjectId: data.subjectId },
      {
        schoolId,
        examId: data.examId,
        studentId: entry.studentId,
        classId: data.classId,
        section: data.section,
        subjectId: data.subjectId,
        teacherId: user.profileId || user._id,
        maxMarks: data.maxMarks,
        obtainedMarks: entry.isAbsent ? 0 : entry.obtainedMarks,
        isAbsent: Boolean(entry.isAbsent),
        status: nextStatus,
      },
      { upsert: true, new: true }
    );

    if (wasSubmitted) {
      await AuditLog.create({
        schoolId,
        actorId: user._id,
        action: 'EDIT_SUBMITTED_MARKS',
        entity: 'Marks',
        entityId: existing._id.toString(),
        details: { examId: data.examId, studentId: entry.studentId, subjectId: data.subjectId },
      });
    }
  }

  return { ok: true, status: nextStatus, count: data.entries.length };
}

export async function publishOrReopenExam({ schoolId, actorId, examId, action }) {
  const nextStatus = action === 'publish' ? 'published' : 'draft';
  const exam = await Exam.findOneAndUpdate(
    { _id: examId, schoolId },
    { status: nextStatus },
    { new: true }
  ).lean();
  if (!exam) return { error: 'Exam not found', status: 404 };

  await Marks.updateMany({ schoolId, examId }, { status: nextStatus });

  await AuditLog.create({
    schoolId,
    actorId,
    action: action === 'publish' ? 'PUBLISH_EXAM' : 'REOPEN_EXAM',
    entity: 'Exam',
    entityId: examId,
  });

  return { exam };
}

export async function getReportCard({ schoolId, user, examId, studentId }) {
  const exam = await Exam.findOne({ _id: examId, schoolId }).lean();
  if (!exam) return { error: 'Exam not found', status: 404 };

  if ((user.role === 'student' || user.role === 'parent') && exam.status !== 'published') {
    return { error: 'Results are not published yet', status: 403 };
  }

  let targetStudentId = studentId;
  if (user.role === 'student') {
    const student = await Student.findOne({ schoolId, userId: user._id }).lean();
    targetStudentId = student?._id?.toString();
  } else if (user.role === 'parent') {
    const parent = await Parent.findOne({ schoolId, userId: user._id }).lean();
    const allowed = (parent?.studentIds || []).map((id) => id.toString());
    if (!targetStudentId) targetStudentId = allowed[0];
    if (!targetStudentId || !allowed.includes(targetStudentId)) {
      return { error: 'Forbidden', status: 403 };
    }
  }

  const [marks, scale] = await Promise.all([
    Marks.find({ schoolId, examId, studentId: targetStudentId })
      .populate('subjectId', 'name code')
      .lean(),
    GradeScale.findOne({ schoolId }).lean(),
  ]);

  const bands = scale?.grades?.length ? scale.grades : DEFAULT_GRADES;
  const totalMax = marks.reduce((s, m) => s + m.maxMarks, 0);
  const totalObtained = marks.reduce((s, m) => s + (m.isAbsent ? 0 : m.obtainedMarks), 0);
  const percentage = totalMax > 0 ? Number(((totalObtained / totalMax) * 100).toFixed(2)) : 0;
  const grade = computeGrade(percentage, bands);

  return { exam, marks, totalMax, totalObtained, percentage, grade };
}
