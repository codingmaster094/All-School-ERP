import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
  {
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true, index: true },
    loginId: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ['admin', 'teacher', 'student', 'parent', 'staff'],
      required: true,
      index: true,
    },
    staffType: {
      type: String,
      enum: ['accountant', 'librarian', 'receptionist', 'transport', null],
      default: null,
    },
    profileId: { type: mongoose.Schema.Types.ObjectId, default: null },
    failedLoginAttempts: { type: Number, default: 0 },
    lockUntil: { type: Date, default: null },
    mustChangePassword: { type: Boolean, default: false },
    avatarUrl: { type: String, trim: true, default: '' },
    status: { type: String, enum: ['Active', 'Inactive', 'Blocked'], default: 'Active' },
  },
  { timestamps: true }
);

UserSchema.index({ schoolId: 1, loginId: 1 }, { unique: true });

export const User = mongoose.models.User || mongoose.model('User', UserSchema);
