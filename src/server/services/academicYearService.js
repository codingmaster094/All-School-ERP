import { AcademicYear } from '@/models/AcademicYear';

export async function listAcademicYears({ schoolId, page = 1, limit = 20, status }) {
  const filter = { schoolId };
  if (status) filter.status = status;

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    AcademicYear.find(filter).sort({ startDate: -1 }).skip(skip).limit(limit).lean(),
    AcademicYear.countDocuments(filter),
  ]);

  return { items, total, page, limit };
}

export async function createAcademicYear(schoolId, data) {
  if (data.isCurrent) {
    await AcademicYear.updateMany({ schoolId }, { isCurrent: false });
  }
  return AcademicYear.create({ schoolId, ...data });
}
