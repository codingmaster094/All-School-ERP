import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { School } from '../models/School.js';
import { User } from '../models/User.js';
import { Student } from '../models/Student.js';
import { Parent } from '../models/Parent.js';
import { Employee } from '../models/Employee.js';
import { AcademicYear } from '../models/AcademicYear.js';
import { Class } from '../models/Class.js';
import { Subject } from '../models/Subject.js';
import { Enrollment } from '../models/Enrollment.js';
import { TeacherAssignment } from '../models/TeacherAssignment.js';

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, '');
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

async function seed() {
  loadEnvLocal();

  const MONGODB_URI = process.env.MONGODB_URI;
  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI is not set in .env.local');
  }

  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@123';
  const defaultUserPassword = process.env.SEED_USER_PASSWORD || 'User@123';

  await mongoose.connect(MONGODB_URI, { bufferCommands: false });

  // 1. School
  const school = await School.findOneAndUpdate(
    { code: 'VIDYA-001' },
    {
      code: 'VIDYA-001',
      name: 'VidyaERP Public School',
      email: 'admin@vidyaerp.edu',
      phone: '+91 79 2650 1234',
      address: '12, Shanti Nagar, Ahmedabad',
      defaultLanguage: 'en',
      status: 'Active',
    },
    { upsert: true, returnDocument: 'after' }
  );

  // 2. Admin User
  const adminHash = await bcrypt.hash(adminPassword, 10);
  await User.findOneAndUpdate(
    { schoolId: school._id, loginId: 'ADM-1001' },
    {
      schoolId: school._id,
      loginId: 'ADM-1001',
      email: 'admin@vidyaerp.edu',
      passwordHash: adminHash,
      role: 'admin',
      status: 'Active',
    },
    { upsert: true, returnDocument: 'after' }
  );

  // 3. Academic Year
  const academicYear = await AcademicYear.findOneAndUpdate(
    { schoolId: school._id, name: '2026-2027' },
    {
      schoolId: school._id,
      name: '2026-2027',
      startDate: new Date('2026-04-01'),
      endDate: new Date('2027-03-31'),
      isCurrent: true,
      status: 'Active',
    },
    { upsert: true, returnDocument: 'after' }
  );

  // 4. 5 Subjects
  const subjectSeeds = [
    { code: 'MATH', name: 'Mathematics' },
    { code: 'SCI', name: 'Science' },
    { code: 'ENG', name: 'English' },
    { code: 'SST', name: 'Social Studies' },
    { code: 'CS', name: 'Computer Science' },
  ];
  const subjects = {};
  for (const s of subjectSeeds) {
    subjects[s.code] = await Subject.findOneAndUpdate(
      { schoolId: school._id, code: s.code },
      { schoolId: school._id, ...s, status: 'Active' },
      { upsert: true, returnDocument: 'after' }
    );
  }

  // 5. 5 Teachers (1 per subject)
  const userHash = await bcrypt.hash(defaultUserPassword, 10);
  const teacherSeeds = [
    { employeeCode: 'TCH-101', name: 'Meera Iyer', subject: 'Mathematics', phone: '+91 98700 11122', email: 'meera.iyer@vidyaerp.edu' },
    { employeeCode: 'TCH-102', name: 'Arjun Nair', subject: 'Science', phone: '+91 98700 33344', email: 'arjun.nair@vidyaerp.edu' },
    { employeeCode: 'TCH-103', name: 'Kavita Desai', subject: 'English', phone: '+91 98700 55566', email: 'kavita.desai@vidyaerp.edu' },
    { employeeCode: 'TCH-104', name: 'Suresh Verma', subject: 'Social Studies', phone: '+91 98700 77788', email: 'suresh.verma@vidyaerp.edu' },
    { employeeCode: 'TCH-105', name: 'Priyanka Shah', subject: 'Computer Science', phone: '+91 98700 99900', email: 'priyanka.shah@vidyaerp.edu' },
  ];
  const teachers = {};
  for (const t of teacherSeeds) {
    const user = await User.findOneAndUpdate(
      { schoolId: school._id, loginId: t.employeeCode },
      { schoolId: school._id, loginId: t.employeeCode, email: t.email, passwordHash: userHash, role: 'teacher', status: 'Active' },
      { upsert: true, returnDocument: 'after' }
    );
    teachers[t.employeeCode] = await Employee.findOneAndUpdate(
      { schoolId: school._id, employeeCode: t.employeeCode },
      { schoolId: school._id, userId: user._id, ...t, type: 'teacher', status: 'Active' },
      { upsert: true, returnDocument: 'after' }
    );
    await User.updateOne({ _id: user._id }, { profileId: teachers[t.employeeCode]._id });
  }

  // 5b. 4 Staff (one for each staffType)
  const staffSeeds = [
    { employeeCode: 'STF-ACC', name: 'Ramesh Yadav', staffType: 'accountant', department: 'Finance', phone: '+91 98100 10001', email: 'accountant@vidyaerp.edu' },
    { employeeCode: 'STF-LIB', name: 'Sunita Pawar', staffType: 'librarian', department: 'Library', phone: '+91 98100 10002', email: 'librarian@vidyaerp.edu' },
    { employeeCode: 'STF-REC', name: 'Pooja Shah', staffType: 'receptionist', department: 'Front Office', phone: '+91 98100 10003', email: 'reception@vidyaerp.edu' },
    { employeeCode: 'STF-TRN', name: 'Mahesh Solanki', staffType: 'transport', department: 'Transport', phone: '+91 98100 10004', email: 'transport@vidyaerp.edu' },
  ];
  for (const st of staffSeeds) {
    const user = await User.findOneAndUpdate(
      { schoolId: school._id, loginId: st.employeeCode },
      { schoolId: school._id, loginId: st.employeeCode, email: st.email, passwordHash: userHash, role: 'staff', staffType: st.staffType, status: 'Active' },
      { upsert: true, returnDocument: 'after' }
    );
    const emp = await Employee.findOneAndUpdate(
      { schoolId: school._id, employeeCode: st.employeeCode },
      { schoolId: school._id, userId: user._id, ...st, type: 'staff', status: 'Active' },
      { upsert: true, returnDocument: 'after' }
    );
    await User.updateOne({ _id: user._id }, { profileId: emp._id });
  }

  // 6. Classes: Std 5 to Std 12
  const classes = {};
  const teacherCodes = Object.keys(teachers);
  for (let std = 5; std <= 12; std++) {
    const className = `Class ${std}`;
    const ctA = teachers[teacherCodes[(std - 5) % teacherCodes.length]]._id;
    const ctB = teachers[teacherCodes[(std - 4) % teacherCodes.length]]._id;
    classes[className] = await Class.findOneAndUpdate(
      { schoolId: school._id, name: className },
      {
        schoolId: school._id,
        name: className,
        sections: [
          { name: 'A', capacity: 45, room: `Room ${std}01`, classTeacherId: ctA },
          { name: 'B', capacity: 45, room: `Room ${std}02`, classTeacherId: ctB },
        ],
        status: 'Active',
      },
      { upsert: true, returnDocument: 'after' }
    );
  }

  // 7. Teacher Assignments (assign each teacher to classes)
  const subjectCodes = ['MATH', 'SCI', 'ENG', 'SST', 'CS'];
  for (let std = 5; std <= 12; std++) {
    const className = `Class ${std}`;
    for (let sIdx = 0; sIdx < subjectCodes.length; sIdx++) {
      const tCode = teacherCodes[sIdx];
      const subCode = subjectCodes[sIdx];
      await TeacherAssignment.findOneAndUpdate(
        {
          schoolId: school._id,
          academicYearId: academicYear._id,
          teacherId: teachers[tCode]._id,
          classId: classes[className]._id,
          section: 'A',
          subjectId: subjects[subCode]._id,
        },
        {
          schoolId: school._id,
          academicYearId: academicYear._id,
          teacherId: teachers[tCode]._id,
          classId: classes[className]._id,
          section: 'A',
          subjectId: subjects[subCode]._id,
          status: 'Active',
        },
        { upsert: true, returnDocument: 'after' }
      );
    }
  }

  // 8. Students & Parents (2 students per class from Std 5 to Std 12 = 16 students & 16 parents)
  const firstNames = ['Aarav', 'Priya', 'Rohan', 'Ananya', 'Kabir', 'Diya', 'Vivaan', 'Ishita', 'Aditya', 'Sneha', 'Karan', 'Neha', 'Arjun', 'Pooja', 'Dev', 'Riya'];
  const lastNames = ['Sharma', 'Patel', 'Deshmukh', 'Verma', 'Mehta', 'Joshi', 'Kulkarni', 'Nair', 'Shah', 'Rao', 'Gupta', 'Singh', 'Malhotra', 'Pawar', 'Chauhan', 'Iyer'];

  let idx = 0;
  for (let std = 5; std <= 12; std++) {
    const className = `Class ${std}`;
    for (let roll = 1; roll <= 2; roll++) {
      const fname = firstNames[idx % firstNames.length];
      const lname = lastNames[idx % lastNames.length];
      const studentCode = `STU-${std}0${roll}`;
      const parentCode = `PAR-${std}0${roll}`;
      const phone = `+91 98765 ${String(10000 + idx).slice(-5)}`;
      const parentEmail = `${fname.toLowerCase()}.${lname.toLowerCase()}.${std}${roll}@example.com`;
      const section = roll === 1 ? 'A' : 'B';

      const parentUser = await User.findOneAndUpdate(
        { schoolId: school._id, loginId: parentCode },
        { schoolId: school._id, loginId: parentCode, email: parentEmail, passwordHash: userHash, role: 'parent', status: 'Active' },
        { upsert: true, returnDocument: 'after' }
      );
      const parent = await Parent.findOneAndUpdate(
        { schoolId: school._id, parentCode },
        {
          schoolId: school._id,
          userId: parentUser._id,
          parentCode,
          name: `Mr. ${lname}`,
          phone,
          email: parentEmail,
          address: `${10 + idx}, Shanti Nagar, Ahmedabad`,
          status: 'Active',
        },
        { upsert: true, returnDocument: 'after' }
      );
      await User.updateOne({ _id: parentUser._id }, { profileId: parent._id });

      const studentUser = await User.findOneAndUpdate(
        { schoolId: school._id, loginId: studentCode },
        { schoolId: school._id, loginId: studentCode, passwordHash: userHash, role: 'student', status: 'Active' },
        { upsert: true, returnDocument: 'after' }
      );
      const student = await Student.findOneAndUpdate(
        { schoolId: school._id, studentCode },
        {
          schoolId: school._id,
          userId: studentUser._id,
          studentCode,
          name: `${fname} ${lname}`,
          gender: idx % 2 === 0 ? 'Male' : 'Female',
          dob: `${2021 - std}-05-14`,
          phone,
          address: `${10 + idx}, Shanti Nagar, Ahmedabad`,
          parentId: parent._id,
          status: 'Active',
        },
        { upsert: true, returnDocument: 'after' }
      );
      await User.updateOne({ _id: studentUser._id }, { profileId: student._id });
      await Parent.updateOne({ _id: parent._id }, { $addToSet: { studentIds: student._id } });

      await Enrollment.findOneAndUpdate(
        { schoolId: school._id, studentId: student._id, academicYearId: academicYear._id },
        {
          schoolId: school._id,
          studentId: student._id,
          academicYearId: academicYear._id,
          classId: classes[className]._id,
          section,
          rollNo: String(roll).padStart(2, '0'),
          status: 'Active',
        },
        { upsert: true, returnDocument: 'after' }
      );

      idx++;
    }
  }

  const counts = {
    schools: await School.countDocuments(),
    users: await User.countDocuments(),
    academicYears: await AcademicYear.countDocuments(),
    classes: await Class.countDocuments(),
    subjects: await Subject.countDocuments(),
    employees: await Employee.countDocuments(),
    teacherAssignments: await TeacherAssignment.countDocuments(),
    parents: await Parent.countDocuments(),
    students: await Student.countDocuments(),
    enrollments: await Enrollment.countDocuments(),
  };

  console.log('Seed completed. Collection counts:', JSON.stringify(counts, null, 2));
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
