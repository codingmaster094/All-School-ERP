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
    const { EmployeeAttendance } = await import('@/models/EmployeeAttendance');
    const { Class } = await import('@/models/Class');
    const { Parent } = await import('@/models/Parent');
    const { LeaveRequest } = await import('@/models/LeaveRequest');
    const { Enrollment } = await import('@/models/Enrollment');
    const { Exam } = await import('@/models/Exam');
    const { Timetable } = await import('@/models/Timetable');
    const { BookIssue } = await import('@/models/BookIssue');
    const { TransportRoute } = await import('@/models/TransportRoute');

    const now = new Date();
    const todayStart = new Date(`${today}T00:00:00+05:30`);
    const monthPrefix = today.slice(0, 7);
    const monthStart = new Date(`${monthPrefix}-01T00:00:00+05:30`);
    const thirtyDaysAgo = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(
      new Date(now.getTime() - 29 * 24 * 60 * 60 * 1000)
    );
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const todayDayName = dayNames[new Date(`${today}T12:00:00+05:30`).getDay()];

    const [
      totalStudents,
      totalTeachers,
      totalClasses,
      totalParents,
      activeClasses,
      studentAttAgg,
      markedClassIds,
      empAttAgg,
      todayFeeAgg,
      monthFeeAgg,
      totalFeeAgg,
      pendingAgg,
      overdueAgg,
      pendingLeaveCount,
      attendanceTrendAgg,
      monthlyFeeAgg,
      classStrengthAgg,
      absentEmployees,
      todayExams,
    ] = await Promise.all([
      Student.countDocuments({ schoolId, status: 'Active' }),
      Employee.countDocuments({ schoolId, type: 'teacher', status: 'Active' }),
      Class.countDocuments({ schoolId, status: 'Active' }),
      Parent.countDocuments({ schoolId, status: 'Active' }),
      Class.find({ schoolId, status: 'Active' }).select('_id name section').lean(),
      Attendance.aggregate([
        { $match: { schoolId, date: today } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Attendance.distinct('classId', { schoolId, date: today }),
      EmployeeAttendance.aggregate([
        { $match: { schoolId, date: today } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Payment.aggregate([
        { $match: { schoolId, status: 'Captured', createdAt: { $gte: todayStart } } },
        { $group: { _id: null, total: { $sum: '$amountPaise' } } },
      ]),
      Payment.aggregate([
        { $match: { schoolId, status: 'Captured', createdAt: { $gte: monthStart } } },
        { $group: { _id: null, total: { $sum: '$amountPaise' } } },
      ]),
      Payment.aggregate([
        { $match: { schoolId, status: 'Captured' } },
        { $group: { _id: null, total: { $sum: '$amountPaise' } } },
      ]),
      FeeInvoice.aggregate([
        { $match: { schoolId, status: 'Pending' } },
        { $group: { _id: null, total: { $sum: '$amountPaise' } } },
      ]),
      FeeInvoice.aggregate([
        { $match: { schoolId, status: 'Pending', dueDate: { $lt: today } } },
        { $group: { _id: null, total: { $sum: '$amountPaise' }, count: { $sum: 1 } } },
      ]),
      LeaveRequest.countDocuments({ schoolId, status: 'Pending' }),
      Attendance.aggregate([
        { $match: { schoolId, date: { $gte: thirtyDaysAgo, $lte: today } } },
        {
          $group: {
            _id: '$date',
            present: { $sum: { $cond: [{ $eq: ['$status', 'Present'] }, 1, 0] } },
            absent: { $sum: { $cond: [{ $eq: ['$status', 'Absent'] }, 1, 0] } },
            leave: { $sum: { $cond: [{ $eq: ['$status', 'Leave'] }, 1, 0] } },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Payment.aggregate([
        { $match: { schoolId, status: 'Captured', createdAt: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$createdAt', timezone: 'Asia/Kolkata' } },
            total: { $sum: '$amountPaise' },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Enrollment.aggregate([
        { $match: { schoolId, status: 'Active' } },
        { $group: { _id: '$classId', count: { $sum: 1 } } },
      ]),
      EmployeeAttendance.find({
        schoolId,
        date: today,
        status: { $in: ['Absent', 'Leave'] },
      })
        .select('employeeId status')
        .lean(),
      Exam.find({
        schoolId,
        $or: [
          { 'schedule.date': today },
          { startDate: { $lte: today }, endDate: { $gte: today } },
        ],
      })
        .select('name type startDate endDate')
        .lean(),
    ]);

    const toStatusMap = (arr) =>
      arr.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {});

    const stuMap = toStatusMap(studentAttAgg);
    const empMap = toStatusMap(empAttAgg);
    const markedSet = new Set(markedClassIds.map((id) => String(id)));
    const unmarkedClasses = activeClasses
      .filter((c) => !markedSet.has(String(c._id)))
      .map((c) => ({ _id: String(c._id), name: c.section ? `${c.name} - ${c.section}` : c.name }));

    const todayPresent = stuMap.Present || 0;
    const todayAbsent = stuMap.Absent || 0;
    const todayLeave = stuMap.Leave || 0;
    const todayAttendancePct =
      totalStudents > 0 ? Math.round((todayPresent / totalStudents) * 100) : 0;

    const classStrengthMap = classStrengthAgg.reduce((acc, item) => {
      acc[String(item._id)] = item.count;
      return acc;
    }, {});

    const classStrength = activeClasses.map((c) => ({
      name: c.section ? `${c.name}-${c.section}` : c.name,
      students: classStrengthMap[String(c._id)] || 0,
    }));

    const absentEmpIds = absentEmployees.map((e) => e.employeeId);
    const todaySubstitutes =
      absentEmpIds.length > 0
        ? await Timetable.find({
            schoolId,
            day: todayDayName,
            teacherId: { $in: absentEmpIds },
          })
            .populate('teacherId', 'name employeeId')
            .populate('classId', 'name section')
            .select('period teacherId classId subjectName')
            .lean()
        : [];

    const attendanceTrend = attendanceTrendAgg.map((d) => ({
      date: d._id.slice(5),
      present: d.present,
      absent: d.absent,
      leave: d.leave,
    }));

    const monthlyFeeCollection = monthlyFeeAgg.map((m) => ({
      month: m._id,
      amount: Math.round((m.total || 0) / 100),
    }));

    const mmdd = today.slice(5);
    const [
      upcomingExams,
      pendingResultEntryCount,
      studentBirthdays,
      staffBirthdays,
      activeRoutesCount,
      overdueBooksCount,
      payrollDueCount,
    ] = await Promise.all([
      Exam.find({ schoolId, startDate: { $gte: today } })
        .sort({ startDate: 1 })
        .limit(5)
        .select('name type startDate status')
        .lean(),
      Exam.countDocuments({ schoolId, status: { $in: ['draft', 'submitted'] } }),
      Student.find({ schoolId, status: 'Active', dob: { $regex: `-${mmdd}$` } })
        .select('name studentId')
        .limit(10)
        .lean(),
      Employee.find({ schoolId, status: 'Active', dob: { $regex: `-${mmdd}$` } })
        .select('name employeeId type')
        .limit(10)
        .lean(),
      TransportRoute.countDocuments({ schoolId, status: 'Active' }),
      BookIssue.countDocuments({ schoolId, status: 'Issued', dueDate: { $lt: today } }),
      Payslip.countDocuments({ schoolId, status: 'draft' }),
    ]);

    return NextResponse.json({
      role: 'admin',
      today,
      totalStudents,
      totalTeachers,
      totalClasses,
      totalParents,
      todayAttendanceCount: todayPresent,
      todayAttendancePct,
      studentAttendance: {
        present: todayPresent,
        absent: todayAbsent,
        leave: todayLeave,
      },
      employeeAttendance: {
        present: empMap.Present || 0,
        absent: empMap.Absent || 0,
        leave: empMap.Leave || 0,
      },
      unmarkedClasses,
      todayFeeCollectionPaise: todayFeeAgg[0]?.total || 0,
      monthFeeCollectionPaise: monthFeeAgg[0]?.total || 0,
      feeCollectionPaise: totalFeeAgg[0]?.total || 0,
      pendingDuesPaise: pendingAgg[0]?.total || 0,
      overdueDuesPaise: overdueAgg[0]?.total || 0,
      pendingActions: {
        leaveApprovals: pendingLeaveCount,
        unmarkedAttendance: unmarkedClasses.length,
        overdueFees: overdueAgg[0]?.count || 0,
        admissionApplications: 0,
      },
      attendanceTrend,
      monthlyFeeCollection,
      classStrength,
      todaySubstitutes,
      todayExams,
      admissionFunnel: {
        enquiry: 0,
        application: 0,
        approved: 0,
        admitted: totalStudents,
      },
      upcomingExams,
      pendingResultEntryCount,
      birthdays: {
        students: studentBirthdays,
        staff: staffBirthdays,
      },
      operations: {
        activeRoutesCount,
        overdueBooksCount,
        payrollDueCount,
      },
    });
  }

  if (user.role === 'teacher') {
    const [assignedClasses, activeHomework] = await Promise.all([
      TeacherAssignment.countDocuments({ schoolId, teacherId: user.profileId, status: 'Active' }),
      Homework.countDocuments({ schoolId, teacherId: user.profileId, status: 'Active' }),
    ]);
    const mmdd = today.slice(5);
    const [
      upcomingExams,
      pendingResultEntryCount,
      studentBirthdays,
      staffBirthdays,
      activeRoutesCount,
      overdueBooksCount,
      payrollDueCount,
    ] = await Promise.all([
      Exam.find({ schoolId, startDate: { $gte: today } })
        .sort({ startDate: 1 })
        .limit(5)
        .select('name type startDate status')
        .lean(),
      Exam.countDocuments({ schoolId, status: { $in: ['draft', 'submitted'] } }),
      Student.find({ schoolId, status: 'Active', dob: { $regex: `-${mmdd}$` } })
        .select('name studentId')
        .limit(10)
        .lean(),
      Employee.find({ schoolId, status: 'Active', dob: { $regex: `-${mmdd}$` } })
        .select('name employeeId type')
        .limit(10)
        .lean(),
      TransportRoute.countDocuments({ schoolId, status: 'Active' }),
      BookIssue.countDocuments({ schoolId, status: 'Issued', dueDate: { $lt: today } }),
      Payslip.countDocuments({ schoolId, status: 'draft' }),
    ]);

    return NextResponse.json({
      role: 'admin',
      today,
      totalStudents,
      totalTeachers,
      totalClasses,
      totalParents,
      todayAttendanceCount: todayPresent,
      todayAttendancePct,
      studentAttendance: {
        present: todayPresent,
        absent: todayAbsent,
        leave: todayLeave,
      },
      employeeAttendance: {
        present: empMap.Present || 0,
        absent: empMap.Absent || 0,
        leave: empMap.Leave || 0,
      },
      unmarkedClasses,
      todayFeeCollectionPaise: todayFeeAgg[0]?.total || 0,
      monthFeeCollectionPaise: monthFeeAgg[0]?.total || 0,
      feeCollectionPaise: totalFeeAgg[0]?.total || 0,
      pendingDuesPaise: pendingAgg[0]?.total || 0,
      overdueDuesPaise: overdueAgg[0]?.total || 0,
      pendingActions: {
        leaveApprovals: pendingLeaveCount,
        unmarkedAttendance: unmarkedClasses.length,
        overdueFees: overdueAgg[0]?.count || 0,
        admissionApplications: 0,
      },
      attendanceTrend,
      monthlyFeeCollection,
      classStrength,
      todaySubstitutes,
      todayExams,
      admissionFunnel: {
        enquiry: 0,
        application: 0,
        approved: 0,
        admitted: totalStudents,
      },
      upcomingExams,
      pendingResultEntryCount,
      birthdays: {
        students: studentBirthdays,
        staff: staffBirthdays,
      },
      operations: {
        activeRoutesCount,
        overdueBooksCount,
        payrollDueCount,
      },
    });
  }

  if (user.role === 'teacher') {
    const { Timetable } = await import('@/models/Timetable');
    const { Exam } = await import('@/models/Exam');
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const todayDayName = dayNames[new Date(`${today}T12:00:00+05:30`).getDay()];

    const [assignedClasses, activeHomework, todayTimetable, pendingMarksCount] = await Promise.all([
      TeacherAssignment.countDocuments({ schoolId, teacherId: user.profileId, status: 'Active' }),
      Homework.countDocuments({ schoolId, teacherId: user.profileId, status: 'Active' }),
      Timetable.find({ schoolId, teacherId: user.profileId, day: todayDayName })
        .populate('classId', 'name section')
        .select('period subjectName classId')
        .sort({ period: 1 })
        .lean(),
      Exam.countDocuments({ schoolId, status: 'draft' }),
    ]);
    return NextResponse.json({
      role: 'teacher',
      assignedClasses,
      activeHomework,
      todayTimetable,
      pendingMarksCount,
    });
  }

  if (user.role === 'staff') {
    const [finalizedPayslips, activeNotices] = await Promise.all([
      Payslip.countDocuments({ schoolId, employeeId: user.profileId, status: 'finalized' }),
      Notice.countDocuments({ schoolId, status: 'Active', audienceRoles: 'staff' }),
    ]);
    if (user.staffType === 'accountant') {
      const todayStart = new Date(`${today}T00:00:00+05:30`);
      const monthStart = new Date(`${today.slice(0, 7)}-01T00:00:00+05:30`);
      const [todayFeeAgg, monthFeeAgg, pendingAgg, defaultersCount, payrollDueCount] =
        await Promise.all([
          Payment.aggregate([
            { $match: { schoolId, status: 'Captured', createdAt: { $gte: todayStart } } },
            { $group: { _id: null, total: { $sum: '$amountPaise' } } },
          ]),
          Payment.aggregate([
            { $match: { schoolId, status: 'Captured', createdAt: { $gte: monthStart } } },
            { $group: { _id: null, total: { $sum: '$amountPaise' } } },
          ]),
          FeeInvoice.aggregate([
            { $match: { schoolId, status: 'Pending' } },
            { $group: { _id: null, total: { $sum: '$amountPaise' } } },
          ]),
          FeeInvoice.countDocuments({ schoolId, status: 'Pending', dueDate: { $lt: today } }),
          Payslip.countDocuments({ schoolId, status: 'draft' }),
        ]);
      return NextResponse.json({
        role: 'staff',
        staffType: 'accountant',
        finalizedPayslips,
        activeNotices,
        todayFeeCollectionPaise: todayFeeAgg[0]?.total || 0,
        monthFeeCollectionPaise: monthFeeAgg[0]?.total || 0,
        pendingDuesPaise: pendingAgg[0]?.total || 0,
        defaultersCount,
        payrollDueCount,
      });
    }
    return NextResponse.json({ role: 'staff', staffType: user.staffType, finalizedPayslips, activeNotices });
  }

  if (user.role === 'student') {
    const { Exam } = await import('@/models/Exam');
    const [attendancePresentCount, pendingFeeAgg, publishedResultsCount, activeNotices] =
      await Promise.all([
        Attendance.countDocuments({ schoolId, studentId: user.profileId, status: 'Present' }),
        FeeInvoice.aggregate([
          { $match: { schoolId, studentId: user.profileId, status: 'Pending' } },
          { $group: { _id: null, total: { $sum: '$amountPaise' } } },
        ]),
        Exam.countDocuments({ schoolId, status: 'published' }),
        Notice.countDocuments({ schoolId, status: 'Active', audienceRoles: 'student' }),
      ]);
    return NextResponse.json({
      role: 'student',
      attendancePresentCount,
      pendingFeesPaise: pendingFeeAgg[0]?.total || 0,
      publishedResultsCount,
      activeNotices,
    });
  }

  if (user.role === 'parent') {
    const { Exam } = await import('@/models/Exam');
    const { Parent } = await import('@/models/Parent');
    const parentDoc = await Parent.findOne({ _id: user.profileId, schoolId }).select('studentIds').lean();
    const childIds = parentDoc?.studentIds || [];
    const [attendancePresentCount, pendingFeeAgg, publishedResultsCount, activeNotices] =
      await Promise.all([
        Attendance.countDocuments({ schoolId, studentId: { $in: childIds }, status: 'Present' }),
        FeeInvoice.aggregate([
          { $match: { schoolId, studentId: { $in: childIds }, status: 'Pending' } },
          { $group: { _id: null, total: { $sum: '$amountPaise' } } },
        ]),
        Exam.countDocuments({ schoolId, status: 'published' }),
        Notice.countDocuments({ schoolId, status: 'Active', audienceRoles: 'parent' }),
      ]);
    return NextResponse.json({
      role: 'parent',
      childrenCount: childIds.length,
      attendancePresentCount,
      pendingFeesPaise: pendingFeeAgg[0]?.total || 0,
      publishedResultsCount,
      activeNotices,
    });
  }

  const activeNotices = await Notice.countDocuments({ schoolId, status: 'Active', audienceRoles: user.role });
  return NextResponse.json({ role: user.role, activeNotices });
}
