import mongoose from 'mongoose';

const NotificationSchema = new mongoose.Schema(
  {
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

NotificationSchema.index({ schoolId: 1, userId: 1, createdAt: -1 });

export const Notification =
  mongoose.models.Notification || mongoose.model('Notification', NotificationSchema);
