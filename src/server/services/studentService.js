import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { Student } from '@/models/Student';
import { Parent } from '@/models/Parent';
import { User } from '@/models/User';
import { Enrollment } from '@/models/Enrollment';
import { AcademicYear } from '@/models/AcademicYear';
import { TeacherAssignment } from '@/models/TeacherAssignment';

export async function listStudents({ schoolId, user, search = '', classId, status, page = 1, limit = 20 }) {
  const filter = { schoolId };
  if (status) filter.status = status;

  if (user.role === 'student') {
    filter.userId = user._id;
  } else if (user.role === 'parent') {
    const parent = await Parent.findOne({ schoolId, userId: user._id }).lean();
    filter._id = { $in: parent?.studentIds || [] };
  } else if (user.role === 'teacher') {
    const assignments = await TeacherAssignment.find({ schoolId, teacherId: user.profileId }).lean();
    const classIds = assignments.map((a) => a.classId);
    const enrollments = await Enrollment.find({ schoolId, classId: { $in: classIds } }).lean();
    filter._id = { $in: enrollments.map((e) => e.studentId) };
  }

  if (classId) {
    const enrollments = await Enrollment.find({ schoolId, classId }).lean();
    const enrolledIds = enrollments.map((e) => e.studentId);
    filter._id = filter._id ? { $in: enrolledIds } : { $in: enrolledIds };
  }

  if (search) {
    const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { name: { $regex: safeSearch, $options: 'i' } },
      { studentCode: { $regex: safeSearch, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Student.find(filter).populate('parentId', 'name phone').sort({ name: 1 }).skip(skip).limit(limit).lean(),
    Student.countDocuments(filter),
  ]);

  return { items, total, page, limit };
}

export async function getStudentById({ schoolId, user, studentId }) {
  const student = await Student.findOne({ _id: studentId, schoolId }).populate('parentId', 'name phone email').lean();
  if (!student) return { error: 'Not found', status: 404 };

  if (user.role === 'student' && student.userId?.toString() !== user._id.toString()) {
    return { error: 'Forbidden', status: 403 };
  }

  if (user.role === 'parent') {
    const parent = await Parent.findOne({ schoolId, userId: user._id }).lean();
    const allowed = (parent?.studentIds || []).some((id) => id.toString() === student._id.toString());
    if (!allowed) return { error: 'Forbidden', status: 403 };
  }

  if (user.role === 'teacher') {
    const assignments = await TeacherAssignment.find({ schoolId, teacherId: user.profileId }).lean();
    const classIds = assignments.map((a) => a.classId.toString());
    const enrollment = await Enrollment.findOne({ schoolId, studentId: student._id }).lean();
    if (!enrollment || !classIds.includes(enrollment.classId.toString())) {
      return { error: 'Forbidden', status: 403 };
    }
  }

  return { student };
}

export async function createStudentWithEnrollment(schoolId, data) {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    let academicYearId = data.academicYearId;
    if (!academicYearId) {
      const currentYear = await AcademicYear.findOne({ schoolId, isCurrent: true }).session(session);
      if (!currentYear) throw new Error('No active academic year found');
      academicYearId = currentYear._id;
    }

    const studentPassword = `Pass@${Math.floor(1000 + Math.random() * 9000)}`;
    const parentPassword = `Pass@${Math.floor(1000 + Math.random() * 9000)}`;
    const studentHash = await bcrypt.hash(studentPassword, 10);
    const parentHash = await bcrypt.hash(parentPassword, 10);

    // Match or create Parent by mobile
    let parent = await Parent.findOne({ schoolId, phone: data.parentPhone }).session(session);
    let createdParentLoginId = null;
    if (!parent) {
      const parentCode = `PAR-${Date.now().toString().slice(-5)}`;
      createdParentLoginId = parentCode;
      const [parentUser] = await User.create(
        [
          {
            schoolId,
            loginId: parentCode,
            email: data.parentEmail || undefined,
            passwordHash: parentHash,
            role: 'parent',
            mustChangePassword: true,
            status: 'Active',
          },
        ],
        { session }
      );
      const [createdParent] = await Parent.create(
        [
          {
            schoolId,
            userId: parentUser._id,
            parentCode,
            name: data.parentName,
            phone: data.parentPhone,
            email: data.parentEmail || undefined,
            address: data.address,
            status: 'Active',
          },
        ],
        { session }
      );
      parent = createdParent;
      await User.updateOne({ _id: parentUser._id }, { profileId: parent._id }, { session });
    }

    const studentCode = `STU-${Date.now().toString().slice(-5)}`;
    const [studentUser] = await User.create(
      [
        {
          schoolId,
          loginId: studentCode,
          passwordHash: studentHash,
          role: 'student',
          mustChangePassword: true,
          status: 'Active',
        },
      ],
      { session }
    );

    const [student] = await Student.create(
      [
        {
          schoolId,
          userId: studentUser._id,
          studentCode,
          name: data.name,
          gender: data.gender,
          dob: data.dob,
          phone: data.phone,
          address: data.address,
          parentId: parent._id,
          status: data.status || 'Active',
        },
      ],
      { session }
    );

    await User.updateOne({ _id: studentUser._id }, { profileId: student._id }, { session });
    await Parent.updateOne({ _id: parent._id }, { $addToSet: { studentIds: student._id } }, { session });

    await Enrollment.create(
      [
        {
          schoolId,
          studentId: student._id,
          academicYearId,
          classId: data.classId,
          section: data.section,
          rollNo: data.rollNo,
          status: 'Active',
        },
      ],
      { session }
    );

    await session.commitTransaction();
    return {
      student,
      credentials: {
        studentLoginId: studentCode,
        studentTemporaryPassword: studentPassword,
        parentLoginId: createdParentLoginId,
        parentTemporaryPassword: createdParentLoginId ? parentPassword : null,
      },
    };
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
}

export async function updateStudentById({ schoolId, studentId, data }) {
  return Student.findOneAndUpdate({ _id: studentId, schoolId }, data, { new: true }).lean();
}
