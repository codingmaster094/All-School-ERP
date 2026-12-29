import mongoose from 'mongoose';

const LeaveRequestSchema = new mongoose.Schema(
  {
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true, index: true },
    applicantUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, required: true, trim: true },
    fromDate: { type: String, required: true, trim: true },
    toDate: { type: String, required: true, trim: true },
    reason: { type: String, required: true, trim: true },
    status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending', index: true },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

LeaveRequestSchema.index({ schoolId: 1, applicantUserId: 1, fromDate: 1, toDate: 1 });

export const LeaveRequest =
  mongoose.models.LeaveRequest || mongoose.model('LeaveRequest', LeaveRequestSchema);
