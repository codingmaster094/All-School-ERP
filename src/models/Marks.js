import mongoose from 'mongoose';

const MarksSchema = new mongoose.Schema(
  {
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true, index: true },
    examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam', required: true, index: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    classId: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
    section: { type: String, required: true, trim: true },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    maxMarks: { type: Number, required: true, min: 1 },
    obtainedMarks: { type: Number, min: 0, default: 0 },
    isAbsent: { type: Boolean, default: false },
    status: { type: String, enum: ['draft', 'submitted', 'published'], default: 'draft' },
  },
  { timestamps: true }
);

MarksSchema.index({ schoolId: 1, examId: 1, studentId: 1, subjectId: 1 }, { unique: true });

export const Marks = mongoose.models.Marks || mongoose.model('Marks', MarksSchema);
