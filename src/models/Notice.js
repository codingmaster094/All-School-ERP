import mongoose from 'mongoose';

const NoticeSchema = new mongoose.Schema(
  {
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true, index: true },
    title: { type: String, required: true, trim: true },
    summary: { type: String, required: true, trim: true },
    audienceRoles: [{ type: String, enum: ['admin', 'teacher', 'student', 'parent', 'staff'] }],
    audienceClasses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Class' }],
    publishDate: { type: String, required: true, trim: true }, // YYYY-MM-DD
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  },
  { timestamps: true }
);

NoticeSchema.index({ schoolId: 1, publishDate: -1 });

export const Notice = mongoose.models.Notice || mongoose.model('Notice', NoticeSchema);
