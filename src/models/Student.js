import mongoose from 'mongoose';

const StudentSchema = new mongoose.Schema(
  {
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    studentCode: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    gender: { type: String, enum: ['Male', 'Female', 'Other'], default: 'Male' },
    dob: { type: String, trim: true },
    phone: { type: String, trim: true },
    address: { type: String, trim: true },
    parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Parent', index: true },
    avatarUrl: { type: String, trim: true, default: '' },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  },
  { timestamps: true }
);

StudentSchema.index({ schoolId: 1, studentCode: 1 }, { unique: true });

export const Student = mongoose.models.Student || mongoose.model('Student', StudentSchema);
