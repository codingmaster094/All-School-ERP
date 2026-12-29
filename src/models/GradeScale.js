import mongoose from 'mongoose';

const GradeBandSchema = new mongoose.Schema(
  {
    grade: { type: String, required: true, trim: true },
    minPercentage: { type: Number, required: true, min: 0, max: 100 },
    maxPercentage: { type: Number, required: true, min: 0, max: 100 },
  },
  { _id: false }
);

const GradeScaleSchema = new mongoose.Schema(
  {
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true, unique: true },
    grades: {
      type: [GradeBandSchema],
      default: [
        { grade: 'A+', minPercentage: 90, maxPercentage: 100 },
        { grade: 'A', minPercentage: 80, maxPercentage: 89.99 },
        { grade: 'B', minPercentage: 70, maxPercentage: 79.99 },
        { grade: 'C', minPercentage: 60, maxPercentage: 69.99 },
        { grade: 'D', minPercentage: 35, maxPercentage: 59.99 },
        { grade: 'F', minPercentage: 0, maxPercentage: 34.99 },
      ],
    },
  },
  { timestamps: true }
);

export const GradeScale =
  mongoose.models.GradeScale || mongoose.model('GradeScale', GradeScaleSchema);
