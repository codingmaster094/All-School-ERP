import mongoose from 'mongoose';

const HomeworkSchema = new mongoose.Schema(
  {
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true, index: true },
    classId: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true, index: true },
    section: { type: String, required: true, trim: true },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    dueDate: { type: String, required: true, trim: true },
    attachments: [{ type: String, trim: true }], // private Vercel Blob pathnames
    status: { type: String, enum: ['Active', 'Closed', 'Inactive'], default: 'Active' },
  },
  { timestamps: true }
);

HomeworkSchema.index({ schoolId: 1, classId: 1, section: 1, dueDate: -1 });

export const Homework =
  mongoose.models.Homework || mongoose.model('Homework', HomeworkSchema);
