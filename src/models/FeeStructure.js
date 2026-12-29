import mongoose from 'mongoose';

const FeeStructureSchema = new mongoose.Schema(
  {
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true, index: true },
    academicYearId: { type: mongoose.Schema.Types.ObjectId, ref: 'AcademicYear', required: true, index: true },
    classId: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true, index: true },
    title: { type: String, required: true, trim: true },
    amountPaise: { type: Number, required: true, min: 100 }, // integer paise
    dueDate: { type: String, required: true, trim: true },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  },
  { timestamps: true }
);

FeeStructureSchema.index(
  { schoolId: 1, academicYearId: 1, classId: 1, title: 1 },
  { unique: true }
);

export const FeeStructure =
  mongoose.models.FeeStructure || mongoose.model('FeeStructure', FeeStructureSchema);
