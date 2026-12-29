import { Parent } from '@/models/Parent';

export async function listParents({ schoolId, search = '', status, page = 1, limit = 20 }) {
  const filter = { schoolId };
  if (status) filter.status = status;
  if (search) {
    const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { name: { $regex: safeSearch, $options: 'i' } },
      { phone: { $regex: safeSearch, $options: 'i' } },
      { parentCode: { $regex: safeSearch, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Parent.find(filter).populate('studentIds', 'name studentCode').sort({ name: 1 }).skip(skip).limit(limit).lean(),
    Parent.countDocuments(filter),
  ]);

  return { items, total, page, limit };
}
