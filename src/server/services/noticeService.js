import { Notice } from '@/models/Notice';
import { Notification } from '@/models/Notification';
import { getTodayIST } from './attendanceService';

export async function listNotices({ schoolId, user }) {
  const filter = { schoolId, status: 'Active' };
  if (user.role !== 'admin') {
    filter.audienceRoles = user.role;
    filter.publishDate = { $lte: getTodayIST() };
  }
  return Notice.find(filter).sort({ publishDate: -1 }).lean();
}

export async function createNotice({ schoolId, user, data }) {
  return Notice.create({ schoolId, createdBy: user._id, ...data });
}

export async function listNotifications({ schoolId, userId }) {
  return Notification.find({ schoolId, userId }).sort({ createdAt: -1 }).limit(30).lean();
}
