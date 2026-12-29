import mongoose from 'mongoose';

const ExamSchema = new mongoose.Schema(
  {
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true, index: true },
    academicYearId: { type: mongoose.Schema.Types.ObjectId, ref: 'AcademicYear', required: true, index: true },
    name: { type: String, required: true, trim: true },
    classes: { type: String, trim: true, default: 'All Classes' },
    startDate: { type: String, required: true, trim: true },
    endDate: { type: String, required: true, trim: true },
    status: { type: String, enum: ['draft', 'submitted', 'published'], default: 'draft', index: true },
  },
  { timestamps: true }
);

ExamSchema.index({ schoolId: 1, academicYearId: 1, name: 1 }, { unique: true });

export const Exam = mongoose.models.Exam || mongoose.model('Exam', ExamSchema);
