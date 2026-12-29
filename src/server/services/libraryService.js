import mongoose from 'mongoose';
import { Book } from '@/models/Book';
import { BookIssue } from '@/models/BookIssue';
import { Student } from '@/models/Student';
import { Parent } from '@/models/Parent';

const FINE_PER_DAY_PAISE = 1000; // ₹10 per overdue day

export async function listBooks({ schoolId }) {
  return Book.find({ schoolId, status: 'Active' }).sort({ title: 1 }).lean();
}

export async function createBook({ schoolId, data }) {
  return Book.create({
    schoolId,
    ...data,
    availableCopies: data.totalCopies,
  });
}

export async function listBookIssues({ schoolId, user }) {
  const filter = { schoolId };
  if (user.role === 'student') {
    const student = await Student.findOne({ schoolId, userId: user._id }).lean();
    filter.studentId = student?._id;
  } else if (user.role === 'parent') {
    const parent = await Parent.findOne({ schoolId, userId: user._id }).lean();
    filter.studentId = { $in: parent?.studentIds || [] };
  }

  return BookIssue.find(filter)
    .populate('bookId', 'title author')
    .populate('studentId', 'name studentCode')
    .sort({ createdAt: -1 })
    .lean();
}

export async function issueBook({ schoolId, data }) {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    // Atomic decrement only if availableCopies > 0
    const book = await Book.findOneAndUpdate(
      { _id: data.bookId, schoolId, status: 'Active', availableCopies: { $gt: 0 } },
      { $inc: { availableCopies: -1 } },
      { new: true, session }
    );

    if (!book) {
      await session.abortTransaction();
      return { error: 'No available copies to issue', status: 409 };
    }

    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
    const [issue] = await BookIssue.create(
      [
        {
          schoolId,
          bookId: book._id,
          studentId: data.studentId,
          issuedDate: today,
          dueDate: data.dueDate,
          status: 'Issued',
        },
      ],
      { session }
    );

    await session.commitTransaction();
    return { issue };
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
}

export async function returnBook({ schoolId, issueId }) {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const issue = await BookIssue.findOne({ _id: issueId, schoolId, status: 'Issued' }).session(session);
    if (!issue) {
      await session.abortTransaction();
      return { error: 'Active book issue not found', status: 404 };
    }

    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
    const overdueDays = Math.max(
      0,
      Math.floor((new Date(today) - new Date(issue.dueDate)) / (1000 * 60 * 60 * 24))
    );
    const finePaise = overdueDays * FINE_PER_DAY_PAISE;

    issue.returnedDate = today;
    issue.finePaise = finePaise;
    issue.status = 'Returned';
    await issue.save({ session });

    await Book.updateOne({ _id: issue.bookId, schoolId }, { $inc: { availableCopies: 1 } }, { session });

    await session.commitTransaction();
    return { issue };
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
}
