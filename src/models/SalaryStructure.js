import mongoose from 'mongoose';

const SalaryStructureSchema = new mongoose.Schema(
  {
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true, index: true },
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    basicPaise: { type: Number, required: true, min: 0 },
    hraPaise: { type: Number, default: 0, min: 0 },
    allowancesPaise: { type: Number, default: 0, min: 0 },
    deductionsPaise: { type: Number, default: 0, min: 0 },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  },
  { timestamps: true }
);

SalaryStructureSchema.index({ schoolId: 1, employeeId: 1 }, { unique: true });

export const SalaryStructure =
  mongoose.models.SalaryStructure || mongoose.model('SalaryStructure', SalaryStructureSchema);
