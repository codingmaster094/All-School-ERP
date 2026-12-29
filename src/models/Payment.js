import mongoose from 'mongoose';

const PaymentSchema = new mongoose.Schema(
  {
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true, index: true },
    invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: 'FeeInvoice', required: true, index: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    receiptNumber: { type: String, required: true, trim: true },
    amountPaise: { type: Number, required: true, min: 100 }, // integer paise
    method: { type: String, enum: ['cash', 'upi', 'card', 'razorpay'], required: true },
    razorpayOrderId: { type: String, trim: true },
    razorpayPaymentId: { type: String, trim: true, sparse: true },
    collectedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: ['Captured', 'Failed'], default: 'Captured' },
  },
  { timestamps: true }
);

PaymentSchema.index({ schoolId: 1, receiptNumber: 1 }, { unique: true });
PaymentSchema.index({ razorpayPaymentId: 1 }, { unique: true, sparse: true });

export const Payment =
  mongoose.models.Payment || mongoose.model('Payment', PaymentSchema);
