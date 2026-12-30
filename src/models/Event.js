import mongoose from 'mongoose';

const EventSchema = new mongoose.Schema(
  {
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    type: {
      type: String,
      enum: ['Holiday', 'Exam', 'Function', 'PTM', 'Meeting', 'Sports', 'Other'],
      default: 'Other',
    },
    startDate: { type: String, required: true }, // YYYY-MM-DD (Asia/Kolkata)
    endDate: { type: String, required: true },
    startTime: { type: String, default: '' },
    endTime: { type: String, default: '' },
    allDay: { type: Boolean, default: true },
    venue: { type: String, trim: true, default: '' },
    audienceScope: { type: String, enum: ['all', 'roles', 'classes'], default: 'all' },
    audienceRoles: [{ type: String }],
    classIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Class' }],
    attachmentUrl: { type: String, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  },
  { timestamps: true }
);

EventSchema.index({ schoolId: 1, status: 1, startDate: 1 });

export const Event = mongoose.models.Event || mongoose.model('Event', EventSchema);
