import { SalaryStructure } from '@/models/SalaryStructure';
import { Payslip } from '@/models/Payslip';
import { Employee } from '@/models/Employee';
import { EmployeeAttendance } from '@/models/EmployeeAttendance';
import { LeaveRequest } from '@/models/LeaveRequest';
import { AuditLog } from '@/models/AuditLog';

export async function listSalaryStructures({ schoolId }) {
  return SalaryStructure.find({ schoolId, status: 'Active' })
    .populate('employeeId', 'name employeeCode type')
    .lean();
}

export async function upsertSalaryStructure({ schoolId, actorId, data }) {
  const structure = await SalaryStructure.findOneAndUpdate(
    { schoolId, employeeId: data.employeeId },
    { schoolId, ...data, status: 'Active' },
    { upsert: true, new: true }
  ).lean();

  await AuditLog.create({
    schoolId,
    actorId,
    action: 'UPSERT_SALARY_STRUCTURE',
    entity: 'SalaryStructure',
    entityId: structure._id.toString(),
    details: { employeeId: data.employeeId, basicPaise: data.basicPaise },
  });

  return structure;
}

export async function generateMonthlyPayslips({ schoolId, actorId, month }) {
  const structures = await SalaryStructure.find({ schoolId, status: 'Active' }).lean();
  let generated = 0;

  for (const st of structures) {
    const existing = await Payslip.findOne({ schoolId, employeeId: st.employeeId, month }).lean();
    if (existing) continue;

    const emp = await Employee.findById(st.employeeId).lean();
    const absentDays = await EmployeeAttendance.countDocuments({
      schoolId,
      employeeId: st.employeeId,
      date: { $regex: `^${month}` },
      status: 'Absent',
    });

    const approvedLeaveDays = emp?.userId
      ? await LeaveRequest.countDocuments({
          schoolId,
          applicantUserId: emp.userId,
          status: 'Approved',
          fromDate: { $regex: `^${month}` },
        })
      : 0;

    const grossPaise = st.basicPaise + st.hraPaise + st.allowancesPaise;
    const perDayPaise = Math.floor(grossPaise / 30);
    const unpaidDays = Math.max(0, absentDays - approvedLeaveDays);
    const deductionsPaise = st.deductionsPaise + unpaidDays * perDayPaise;
    const netPaise = Math.max(0, grossPaise - deductionsPaise);

    await Payslip.create({
      schoolId,
      employeeId: st.employeeId,
      month,
      grossPaise,
      deductionsPaise,
      netPaise,
      approvedLeaveDays,
      absentDays,
      status: 'draft',
    });
    generated++;
  }

  await AuditLog.create({
    schoolId,
    actorId,
    action: 'GENERATE_PAYSLIPS',
    entity: 'Payslip',
    details: { month, generated },
  });

  return { generated };
}

export async function listPayslips({ schoolId, user, month }) {
  const filter = { schoolId };
  if (month) filter.month = month;

  if (user.role === 'teacher' || user.role === 'staff') {
    filter.employeeId = user.profileId;
    filter.status = 'finalized';
  }

  return Payslip.find(filter)
    .populate('employeeId', 'name employeeCode type')
    .sort({ month: -1 })
    .lean();
}

export async function getPayslipById({ schoolId, user, payslipId }) {
  const payslip = await Payslip.findOne({ _id: payslipId, schoolId })
    .populate('employeeId', 'name employeeCode type')
    .lean();
  if (!payslip) return { error: 'Payslip not found', status: 404 };

  if (user.role === 'teacher' || user.role === 'staff') {
    if (
      payslip.employeeId?._id?.toString() !== user.profileId?.toString() ||
      payslip.status !== 'finalized'
    ) {
      return { error: 'Forbidden', status: 403 };
    }
  }

  return { payslip };
}

export async function updateOrFinalizePayslip({ schoolId, actorId, payslipId, data }) {
  const payslip = await Payslip.findOne({ _id: payslipId, schoolId });
  if (!payslip) return { error: 'Payslip not found', status: 404 };

  if (payslip.status === 'finalized') {
    return { error: 'Finalized payslips cannot be edited', status: 403 };
  }

  if (data.deductionsPaise !== undefined) {
    payslip.deductionsPaise = data.deductionsPaise;
    payslip.netPaise = Math.max(0, payslip.grossPaise - data.deductionsPaise);
  }
  if (data.status === 'finalized') {
    payslip.status = 'finalized';
  }
  await payslip.save();

  await AuditLog.create({
    schoolId,
    actorId,
    action: data.status === 'finalized' ? 'FINALIZE_PAYSLIP' : 'UPDATE_PAYSLIP',
    entity: 'Payslip',
    entityId: payslip._id.toString(),
    details: data,
  });

  return { payslip };
}
