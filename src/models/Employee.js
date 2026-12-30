import mongoose from 'mongoose';

const EmployeeSchema = new mongoose.Schema(
  {
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    employeeCode: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ['teacher', 'staff'], required: true, index: true },
    staffType: {
      type: String,
      enum: ['accountant', 'librarian', 'receptionist', 'transport', null],
      default: null,
    },
    department: { type: String, trim: true },
    subject: { type: String, trim: true },
    phone: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    avatarUrl: { type: String, trim: true, default: '' },
    status: { type: String, enum: ['Active', 'Inactive', 'On Leave'], default: 'Active' },
  },
  { timestamps: true }
);

EmployeeSchema.index({ schoolId: 1, employeeCode: 1 }, { unique: true });

export const Employee = mongoose.models.Employee || mongoose.model('Employee', EmployeeSchema);
