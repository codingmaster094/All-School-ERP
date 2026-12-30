import mongoose from 'mongoose';

const AlertLogSchema = new mongoose.Schema(
  {
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true, index: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Parent' },
    channel: { type: String, enum: ['whatsapp', 'sms'], default: 'whatsapp' },
    templateKey: { type: String, enum: ['ABSENCE_ALERT', 'FEE_DUE_ALERT'], required: true },
    dateKey: { type: String, required: true },
    message: { type: String, required: true },
    status: {
      type: String,
      enum: ['sent_sandbox', 'sent', 'skipped_no_consent', 'failed'],
      default: 'sent_sandbox',
    },
    provider: { type: String, default: 'mock' },
  },
  { timestamps: true }
);

AlertLogSchema.index({ schoolId: 1, studentId: 1, templateKey: 1, dateKey: 1 }, { unique: true });

export const AlertLog = mongoose.models.AlertLog || mongoose.model('AlertLog', AlertLogSchema);
