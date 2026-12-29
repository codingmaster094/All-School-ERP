import mongoose from 'mongoose';

const BookIssueSchema = new mongoose.Schema(
  {
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true, index: true },
    bookId: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true, index: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    issuedDate: { type: String, required: true, trim: true },
    dueDate: { type: String, required: true, trim: true },
    returnedDate: { type: String, trim: true, default: null },
    finePaise: { type: Number, default: 0, min: 0 },
    status: { type: String, enum: ['Issued', 'Returned'], default: 'Issued', index: true },
  },
  { timestamps: true }
);

BookIssueSchema.index({ schoolId: 1, studentId: 1, status: 1 });

export const BookIssue =
  mongoose.models.BookIssue || mongoose.model('BookIssue', BookIssueSchema);
