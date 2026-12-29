import mongoose from 'mongoose';

const FeeInvoiceSchema = new mongoose.Schema(
  {
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true, index: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    feeStructureId: { type: mongoose.Schema.Types.ObjectId, ref: 'FeeStructure', required: true },
    academicYearId: { type: mongoose.Schema.Types.ObjectId, ref: 'AcademicYear', required: true },
    invoiceNumber: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    amountPaise: { type: Number, required: true, min: 100 }, // integer paise
    paidPaise: { type: Number, default: 0, min: 0 },
    dueDate: { type: String, required: true, trim: true },
    razorpayOrderId: { type: String, trim: true, index: true },
    status: { type: String, enum: ['Pending', 'Paid', 'Inactive'], default: 'Pending', index: true },
  },
  { timestamps: true }
);

FeeInvoiceSchema.index({ schoolId: 1, studentId: 1, feeStructureId: 1 }, { unique: true });
FeeInvoiceSchema.index({ schoolId: 1, invoiceNumber: 1 }, { unique: true });

export const FeeInvoice =
  mongoose.models.FeeInvoice || mongoose.model('FeeInvoice', FeeInvoiceSchema);
