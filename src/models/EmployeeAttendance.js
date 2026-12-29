import mongoose from 'mongoose';

const EmployeeAttendanceSchema = new mongoose.Schema(
  {
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true, index: true },
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true, index: true },
    date: { type: String, required: true, trim: true }, // YYYY-MM-DD in Asia/Kolkata
    status: { type: String, enum: ['Present', 'Absent', 'Late'], required: true },
    markedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

EmployeeAttendanceSchema.index({ schoolId: 1, employeeId: 1, date: 1 }, { unique: true });

export const EmployeeAttendance =
  mongoose.models.EmployeeAttendance ||
  mongoose.model('EmployeeAttendance', EmployeeAttendanceSchema);
