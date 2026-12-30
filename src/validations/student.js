import { z } from 'zod';

export const createStudentSchema = z.object({
  name: z.string().trim().min(1, 'Student name is required'),
  gender: z.enum(['Male', 'Female', 'Other']).optional().default('Male'),
  dob: z.string().trim().optional().default(''),
  phone: z.string().trim().min(10, 'Valid phone number is required'),
  address: z.string().trim().optional().default(''),
  classId: z.string().min(1, 'Class is required'),
  section: z.string().trim().min(1, 'Section is required'),
  rollNo: z.string().trim().optional().default(''),
  academicYearId: z.string().optional(),
  parentName: z.string().trim().min(1, 'Parent name is required'),
  parentPhone: z.string().trim().min(10, 'Parent mobile is required'),
  parentEmail: z.string().trim().email('Invalid email').optional().or(z.literal('')),
  avatarUrl: z.string().trim().optional().default(''),
  status: z.enum(['Active', 'Inactive']).optional().default('Active'),
});

export const updateStudentSchema = z.object({
  name: z.string().trim().min(1).optional(),
  gender: z.enum(['Male', 'Female', 'Other']).optional(),
  dob: z.string().trim().optional(),
  phone: z.string().trim().optional(),
  address: z.string().trim().optional(),
  avatarUrl: z.string().trim().optional(),
  status: z.enum(['Active', 'Inactive']).optional(),
});

export const csvImportSchema = z.object({
  csvText: z.string().min(1, 'CSV content is required'),
  previewOnly: z.boolean().optional().default(true),
  classId: z.string().min(1, 'Default classId is required'),
  section: z.string().trim().min(1, 'Default section is required'),
});
