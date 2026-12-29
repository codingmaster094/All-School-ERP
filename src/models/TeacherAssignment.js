import mongoose from 'mongoose';

const TeacherAssignmentSchema = new mongoose.Schema(
  {
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true, index: true },
    academicYearId: { type: mongoose.Schema.Types.ObjectId, ref: 'AcademicYear', required: true, index: true },
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true, index: true },
    classId: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true, index: true },
    section: { type: String, required: true, trim: true },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  },
  { timestamps: true }
);

TeacherAssignmentSchema.index(
  { schoolId: 1, academicYearId: 1, teacherId: 1, classId: 1, section: 1, subjectId: 1 },
  { unique: true }
);

export const TeacherAssignment =
  mongoose.models.TeacherAssignment ||
  mongoose.model('TeacherAssignment', TeacherAssignmentSchema);
