import mongoose from 'mongoose';

const TransportRouteSchema = new mongoose.Schema(
  {
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true, index: true },
    routeName: { type: String, required: true, trim: true },
    busNumber: { type: String, required: true, trim: true },
    driverName: { type: String, required: true, trim: true },
    driverPhone: { type: String, trim: true, default: '' },
    vehicleCapacity: { type: Number, required: true, min: 1 },
    stops: [{ type: String, trim: true }],
    allottedStudentIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }],
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  },
  { timestamps: true }
);

TransportRouteSchema.index({ schoolId: 1, busNumber: 1 }, { unique: true });

export const TransportRoute =
  mongoose.models.TransportRoute || mongoose.model('TransportRoute', TransportRouteSchema);
