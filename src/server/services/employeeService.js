import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { Employee } from '@/models/Employee';
import { User } from '@/models/User';

export async function listEmployees({ schoolId, type, search = '', department, subject, status, page = 1, limit = 20 }) {
  const filter = { schoolId };
  if (type) filter.type = type;
  if (department) filter.department = department;
  if (subject) filter.subject = subject;
  if (status) filter.status = status;
  if (search) {
    const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { name: { $regex: safeSearch, $options: 'i' } },
      { employeeCode: { $regex: safeSearch, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Employee.find(filter).sort({ name: 1 }).skip(skip).limit(limit).lean(),
    Employee.countDocuments(filter),
  ]);

  return { items, total, page, limit };
}

export async function createEmployee(schoolId, data) {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const code = data.employeeCode || `${data.type === 'teacher' ? 'TCH' : 'STF'}-${Date.now().toString().slice(-4)}`;
    const generatedPassword = `Pass@${Math.floor(1000 + Math.random() * 9000)}`;
    const passwordHash = await bcrypt.hash(generatedPassword, 10);

    const [user] = await User.create(
      [
        {
          schoolId,
          loginId: code,
          email: data.email || undefined,
          passwordHash,
          role: data.type,
          staffType: data.type === 'staff' ? data.staffType || null : null,
          mustChangePassword: true,
          status: 'Active',
        },
      ],
      { session }
    );

    const [employee] = await Employee.create(
      [
        {
          schoolId,
          userId: user._id,
          employeeCode: code,
          ...data,
        },
      ],
      { session }
    );

    await User.updateOne({ _id: user._id }, { profileId: employee._id }, { session });
    await session.commitTransaction();
    return { employee, credentials: { loginId: code, temporaryPassword: generatedPassword } };
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
}
