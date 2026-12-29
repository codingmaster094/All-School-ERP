import mongoose from 'mongoose';

const PayslipSchema = new mongoose.Schema(
  {
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true, index: true },
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true, index: true },
    month: { type: String, required: true, trim: true }, // YYYY-MM
    grossPaise: { type: Number, required: true, min: 0 },
    deductionsPaise: { type: Number, required: true, min: 0 },
    netPaise: { type: Number, required: true, min: 0 },
    approvedLeaveDays: { type: Number, default: 0, min: 0 },
    absentDays: { type: Number, default: 0, min: 0 },
    status: { type: String, enum: ['draft', 'finalized'], default: 'draft', index: true },
  },
  { timestamps: true }
);

PayslipSchema.index({ schoolId: 1, employeeId: 1, month: 1 }, { unique: true });

export const Payslip = mongoose.models.Payslip || mongoose.model('Payslip', PayslipSchema);
