import { z } from 'zod';

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const applyLeaveSchema = z.object({
  type: z.string().trim().min(1),
  fromDate: z.string().regex(dateRegex, 'fromDate must be YYYY-MM-DD'),
  toDate: z.string().regex(dateRegex, 'toDate must be YYYY-MM-DD'),
  reason: z.string().trim().min(1),
});

export const reviewLeaveSchema = z.object({
  status: z.enum(['Approved', 'Rejected']),
});

export const createBookSchema = z.object({
  title: z.string().trim().min(1),
  author: z.string().trim().min(1),
  category: z.string().trim().optional().default('General'),
  totalCopies: z.coerce.number().int().min(1),
});

export const issueBookSchema = z.object({
  bookId: z.string().min(1),
  studentId: z.string().min(1),
  dueDate: z.string().regex(dateRegex, 'dueDate must be YYYY-MM-DD'),
});

export const createRouteSchema = z.object({
  routeName: z.string().trim().min(1),
  busNumber: z.string().trim().min(1),
  driverName: z.string().trim().min(1),
  driverPhone: z.string().trim().optional().default(''),
  vehicleCapacity: z.coerce.number().int().min(1),
  stops: z.array(z.string().trim()).optional().default([]),
});

export const allotStudentSchema = z.object({
  routeId: z.string().min(1),
  studentId: z.string().min(1),
});
