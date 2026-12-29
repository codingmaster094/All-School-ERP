import mongoose from 'mongoose';
import Razorpay from 'razorpay';
import { FeeStructure } from '@/models/FeeStructure';
import { FeeInvoice } from '@/models/FeeInvoice';
import { Payment } from '@/models/Payment';
import { Enrollment } from '@/models/Enrollment';
import { Student } from '@/models/Student';
import { Parent } from '@/models/Parent';
import { AuditLog } from '@/models/AuditLog';

function getRazorpayClient() {
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder',
    key_secret: process.env.RAZORPAY_KEY_SECRET || 'rzp_test_secret_placeholder',
  });
}

async function getNextReceiptNumber(schoolId, session) {
  const count = await Payment.countDocuments({ schoolId }).session(session);
  return `RCP-${String(count + 1).padStart(5, '0')}`;
}

export async function listFeeStructures({ schoolId }) {
  return FeeStructure.find({ schoolId, status: 'Active' })
    .populate('classId', 'name')
    .sort({ createdAt: -1 })
    .lean();
}

export async function createFeeStructureAndInvoices({ schoolId, actorId, data }) {
  const structure = await FeeStructure.create({
    schoolId,
    academicYearId: data.academicYearId,
    classId: data.classId,
    title: data.title,
    amountPaise: data.amountPaise,
    dueDate: data.dueDate,
  });

  let generatedCount = 0;
  if (data.generateInvoices) {
    const enrollments = await Enrollment.find({
      schoolId,
      academicYearId: data.academicYearId,
      classId: data.classId,
      status: 'Active',
    }).lean();

    for (const enr of enrollments) {
      const existing = await FeeInvoice.findOne({
        schoolId,
        studentId: enr.studentId,
        feeStructureId: structure._id,
      }).lean();
      if (existing) continue;

      const invCount = await FeeInvoice.countDocuments({ schoolId });
      await FeeInvoice.create({
        schoolId,
        studentId: enr.studentId,
        feeStructureId: structure._id,
        academicYearId: data.academicYearId,
        invoiceNumber: `INV-${String(invCount + 1).padStart(5, '0')}`,
        title: data.title,
        amountPaise: data.amountPaise,
        dueDate: data.dueDate,
        status: 'Pending',
      });
      generatedCount++;
    }
  }

  await AuditLog.create({
    schoolId,
    actorId,
    action: 'CREATE_FEE_STRUCTURE',
    entity: 'FeeStructure',
    entityId: structure._id.toString(),
    details: { title: data.title, amountPaise: data.amountPaise, generatedCount },
  });

  return { structure, generatedCount };
}

export async function listInvoices({ schoolId, user, status }) {
  const filter = { schoolId };
  if (status) filter.status = status;

  if (user.role === 'student') {
    const student = await Student.findOne({ schoolId, userId: user._id }).lean();
    filter.studentId = student?._id;
  } else if (user.role === 'parent') {
    const parent = await Parent.findOne({ schoolId, userId: user._id }).lean();
    filter.studentId = { $in: parent?.studentIds || [] };
  }

  return FeeInvoice.find(filter)
    .populate('studentId', 'name studentCode')
    .sort({ dueDate: 1 })
    .lean();
}

export async function collectOfflineFee({ schoolId, actorId, invoiceId, method }) {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const invoice = await FeeInvoice.findOne({ _id: invoiceId, schoolId }).session(session);
    if (!invoice) return { error: 'Invoice not found', status: 404 };
    if (invoice.status === 'Paid') return { error: 'Invoice already paid', status: 400 };

    const receiptNumber = await getNextReceiptNumber(schoolId, session);
    const [payment] = await Payment.create(
      [
        {
          schoolId,
          invoiceId: invoice._id,
          studentId: invoice.studentId,
          receiptNumber,
          amountPaise: invoice.amountPaise,
          method,
          collectedBy: actorId,
          status: 'Captured',
        },
      ],
      { session }
    );

    invoice.paidPaise = invoice.amountPaise;
    invoice.status = 'Paid';
    await invoice.save({ session });

    await AuditLog.create(
      [
        {
          schoolId,
          actorId,
          action: 'COLLECT_OFFLINE_FEE',
          entity: 'Payment',
          entityId: payment._id.toString(),
          details: { invoiceId: invoice._id.toString(), receiptNumber, method, amountPaise: invoice.amountPaise },
        },
      ],
      { session }
    );

    await session.commitTransaction();
    return { payment, invoice };
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
}

export async function createRazorpayOrder({ schoolId, user, invoiceId }) {
  const invoice = await FeeInvoice.findOne({ _id: invoiceId, schoolId });
  if (!invoice) return { error: 'Invoice not found', status: 404 };
  if (invoice.status === 'Paid') return { error: 'Invoice already paid', status: 400 };

  if (user.role === 'parent') {
    const parent = await Parent.findOne({ schoolId, userId: user._id }).lean();
    const allowed = (parent?.studentIds || []).some((id) => id.toString() === invoice.studentId.toString());
    if (!allowed) return { error: 'Forbidden', status: 403 };
  } else if (user.role === 'student') {
    const student = await Student.findOne({ schoolId, userId: user._id }).lean();
    if (student?._id.toString() !== invoice.studentId.toString()) {
      return { error: 'Forbidden', status: 403 };
    }
  }

  const razorpay = getRazorpayClient();
  const order = await razorpay.orders.create({
    amount: invoice.amountPaise, // ALWAYS from DB invoice, never from browser
    currency: 'INR',
    receipt: invoice.invoiceNumber,
  });

  invoice.razorpayOrderId = order.id;
  await invoice.save();

  return { order, keyId: process.env.RAZORPAY_KEY_ID };
}

export async function recordOnlinePayment({ razorpayOrderId, razorpayPaymentId, actorId = null }) {
  // Idempotency check: if already recorded (callback + webhook), count once
  const existing = await Payment.findOne({ razorpayPaymentId }).lean();
  if (existing) {
    return { alreadyProcessed: true, payment: existing };
  }

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const invoice = await FeeInvoice.findOne({ razorpayOrderId }).session(session);
    if (!invoice) return { error: 'Invoice not found for order', status: 404 };

    const receiptNumber = await getNextReceiptNumber(invoice.schoolId, session);
    const [payment] = await Payment.create(
      [
        {
          schoolId: invoice.schoolId,
          invoiceId: invoice._id,
          studentId: invoice.studentId,
          receiptNumber,
          amountPaise: invoice.amountPaise,
          method: 'razorpay',
          razorpayOrderId,
          razorpayPaymentId,
          collectedBy: actorId,
          status: 'Captured',
        },
      ],
      { session }
    );

    invoice.paidPaise = invoice.amountPaise;
    invoice.status = 'Paid';
    await invoice.save({ session });

    await AuditLog.create(
      [
        {
          schoolId: invoice.schoolId,
          actorId: actorId || invoice.studentId,
          action: 'CAPTURE_ONLINE_PAYMENT',
          entity: 'Payment',
          entityId: payment._id.toString(),
          details: { invoiceId: invoice._id.toString(), razorpayPaymentId, amountPaise: invoice.amountPaise },
        },
      ],
      { session }
    );

    await session.commitTransaction();
    return { alreadyProcessed: false, payment, invoice };
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
}

export async function getFeeReports({ schoolId }) {
  const [pendingDues, payments] = await Promise.all([
    FeeInvoice.find({ schoolId, status: 'Pending' }).populate('studentId', 'name studentCode').lean(),
    Payment.find({ schoolId, status: 'Captured' }).populate('studentId', 'name studentCode').sort({ createdAt: -1 }).lean(),
  ]);

  const totalCollectedPaise = payments.reduce((sum, p) => sum + p.amountPaise, 0);
  const totalPendingPaise = pendingDues.reduce((sum, i) => sum + i.amountPaise, 0);

  return { totalCollectedPaise, totalPendingPaise, pendingDues, payments };
}
