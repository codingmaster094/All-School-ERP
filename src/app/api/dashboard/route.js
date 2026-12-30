import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/permissions';
import { Student } from '@/models/Student';
import { Attendance } from '@/models/Attendance';
import { FeeInvoice } from '@/models/FeeInvoice';
import { Payment } from '@/models/Payment';
import { Homework } from '@/models/Homework';
import { TeacherAssignment } from '@/models/TeacherAssignment';
import { Payslip } from '@/models/Payslip';
import { Notice } from '@/models/Notice';

export async function GET() {
  const { user, errorResponse } = await requireRole(['admin', 'teacher', 'student', 'parent', 'staff']);
  if (errorResponse) return errorResponse;

  const schoolId = user.schoolId;
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());

  if (user.role === 'admin') {
    const { Employee } = await import('@/models/Employee');
    const { Class } = await import('@/models/Class');
    const { Parent } = await import('@/models/Parent');

    const [totalStudents, totalTeachers, totalClasses, totalParents, todayPresent, feeAgg, pendingAgg] =
      await Promise.all([
        Student.countDocuments({ schoolId, status: 'Active' }),
        Employee.countDocuments({ schoolId, type: 'teacher', status: 'Active' }),
        Class.countDocuments({ schoolId, status: 'Active' }),
        Parent.countDocuments({ schoolId, status: 'Active' }),
        Attendance.countDocuments({ schoolId, date: today, status: 'Present' }),
        Payment.aggregate([
          { $match: { schoolId, status: 'Captured' } },
          { $group: { _id: null, total: { $sum: '$amountPaise' } } },
        ]),
        FeeInvoice.aggregate([
          { $match: { schoolId, status: 'Pending' } },
          { $group: { _id: null, total: { $sum: '$amountPaise' } } },
        ]),
      ]);

    return NextResponse.json({
      role: 'admin',
      totalStudents,
      totalTeachers,
      totalClasses,
      totalParents,
      todayAttendanceCount: todayPresent,
      feeCollectionPaise: feeAgg[0]?.total || 0,
      pendingDuesPaise: pendingAgg[0]?.total || 0,
    });
  }

  if (user.role === 'teacher') {
    const [assignedClasses, activeHomework] = await Promise.all([
      TeacherAssignment.countDocuments({ schoolId, teacherId: user.profileId, status: 'Active' }),
      Homework.countDocuments({ schoolId, teacherId: user.profileId, status: 'Active' }),
    ]);
    return NextResponse.json({ role: 'teacher', assignedClasses, activeHomework });
  }

  if (user.role === 'staff') {
    const [finalizedPayslips, activeNotices] = await Promise.all([
      Payslip.countDocuments({ schoolId, employeeId: user.profileId, status: 'finalized' }),
      Notice.countDocuments({ schoolId, status: 'Active', audienceRoles: 'staff' }),
    ]);
    return NextResponse.json({ role: 'staff', finalizedPayslips, activeNotices });
  }

  const activeNotices = await Notice.countDocuments({ schoolId, status: 'Active', audienceRoles: user.role });
  return NextResponse.json({ role: user.role, activeNotices });
}
