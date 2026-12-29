import mongoose from 'mongoose';

const SectionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    capacity: { type: Number, default: 45 },
    room: { type: String, trim: true },
    classTeacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  },
  { _id: false }
);

const ClassSchema = new mongoose.Schema(
  {
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true, index: true },
    name: { type: String, required: true, trim: true },
    sections: { type: [SectionSchema], default: [] },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  },
  { timestamps: true }
);

ClassSchema.index({ schoolId: 1, name: 1 }, { unique: true });

export const Class = mongoose.models.Class || mongoose.model('Class', ClassSchema);
