import mongoose from 'mongoose';

const EnrollmentSchema = new mongoose.Schema(
  {
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true, index: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    academicYearId: { type: mongoose.Schema.Types.ObjectId, ref: 'AcademicYear', required: true, index: true },
    classId: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true, index: true },
    section: { type: String, required: true, trim: true },
    rollNo: { type: String, trim: true },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  },
  { timestamps: true }
);

EnrollmentSchema.index({ schoolId: 1, studentId: 1, academicYearId: 1 }, { unique: true });

export const Enrollment =
  mongoose.models.Enrollment || mongoose.model('Enrollment', EnrollmentSchema);
