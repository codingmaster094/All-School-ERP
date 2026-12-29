import { Subject } from '@/models/Subject';

export async function listSubjects({ schoolId, search = '', status, page = 1, limit = 20 }) {
  const filter = { schoolId };
  if (status) filter.status = status;
  if (search) {
    const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { name: { $regex: safeSearch, $options: 'i' } },
      { code: { $regex: safeSearch, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Subject.find(filter).sort({ name: 1 }).skip(skip).limit(limit).lean(),
    Subject.countDocuments(filter),
  ]);

  return { items, total, page, limit };
}

export async function createSubject(schoolId, data) {
  return Subject.create({ schoolId, ...data });
}
