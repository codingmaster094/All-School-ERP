import { Class } from '@/models/Class';

export async function listClasses({ schoolId, search = '', status, page = 1, limit = 20 }) {
  const filter = { schoolId };
  if (status) filter.status = status;
  if (search) {
    const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.name = { $regex: safeSearch, $options: 'i' };
  }

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Class.find(filter).sort({ name: 1 }).skip(skip).limit(limit).lean(),
    Class.countDocuments(filter),
  ]);

  return { items, total, page, limit };
}

export async function createClass(schoolId, data) {
  return Class.create({ schoolId, ...data });
}
