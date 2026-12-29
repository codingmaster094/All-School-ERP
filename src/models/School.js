import mongoose from 'mongoose';

const SchoolSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true },
    phone: { type: String, trim: true },
    address: { type: String, trim: true },
    defaultLanguage: { type: String, enum: ['en', 'hi', 'gu', 'mr'], default: 'en' },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  },
  { timestamps: true }
);

export const School = mongoose.models.School || mongoose.model('School', SchoolSchema);
