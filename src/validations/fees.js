import { z } from 'zod';

export const feeStructureSchema = z.object({
  academicYearId: z.string().min(1),
  classId: z.string().min(1),
  title: z.string().trim().min(1),
  amountPaise: z.coerce.number().int().min(100, 'Amount must be at least 100 paise (₹1)'),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Due date must be YYYY-MM-DD'),
  generateInvoices: z.boolean().optional().default(true),
});

export const collectOfflineFeeSchema = z.object({
  invoiceId: z.string().min(1),
  method: z.enum(['cash', 'upi', 'card']),
});

export const createOrderSchema = z.object({
  invoiceId: z.string().min(1),
});

export const verifyPaymentSchema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});
