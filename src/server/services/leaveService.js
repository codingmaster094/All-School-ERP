import { LeaveRequest } from '@/models/LeaveRequest';

export async function listLeaves({ schoolId, user }) {
  const filter = { schoolId };
  if (user.role !== 'admin') {
    filter.applicantUserId = user._id;
  }
  return LeaveRequest.find(filter)
    .populate('applicantUserId', 'loginId role')
    .sort({ createdAt: -1 })
    .lean();
}

export async function applyLeave({ schoolId, userId, data }) {
  if (data.fromDate > data.toDate) {
    return { error: 'fromDate cannot be after toDate', status: 400 };
  }

  const overlap = await LeaveRequest.findOne({
    schoolId,
    applicantUserId: userId,
    status: { $ne: 'Rejected' },
    fromDate: { $lte: data.toDate },
    toDate: { $gte: data.fromDate },
  }).lean();

  if (overlap) {
    return { error: 'Overlapping leave dates already exist', status: 409 };
  }

  const created = await LeaveRequest.create({
    schoolId,
    applicantUserId: userId,
    ...data,
    status: 'Pending',
  });
  return { created };
}

export async function reviewLeave({ schoolId, reviewerId, leaveId, status }) {
  const leave = await LeaveRequest.findOne({ _id: leaveId, schoolId });
  if (!leave) return { error: 'Leave request not found', status: 404 };

  if (leave.applicantUserId.toString() === reviewerId.toString()) {
    return { error: 'Forbidden: nobody can approve or reject their own leave', status: 403 };
  }

  leave.status = status;
  leave.reviewedBy = reviewerId;
  await leave.save();
  return { leave };
}
