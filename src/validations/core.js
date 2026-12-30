import { z } from 'zod';

export const academicYearSchema = z.object({
  name: z.string().trim().min(4, 'Academic year name is required'),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  isCurrent: z.boolean().optional().default(false),
  status: z.enum(['Active', 'Inactive']).optional().default('Active'),
});

export const sectionSchema = z.object({
  name: z.string().trim().min(1, 'Section name is required'),
  capacity: z.coerce.number().int().min(1).max(200).optional().default(45),
  room: z.string().trim().optional().default(''),
  classTeacherId: z.string().optional().nullable(),
});

export const classSchema = z.object({
  name: z.string().trim().min(1, 'Class name is required'),
  sections: z.array(sectionSchema).optional().default([]),
  status: z.enum(['Active', 'Inactive']).optional().default('Active'),
});

export const subjectSchema = z.object({
  code: z.string().trim().min(1, 'Subject code is required'),
  name: z.string().trim().min(1, 'Subject name is required'),
  status: z.enum(['Active', 'Inactive']).optional().default('Active'),
});

export const employeeSchema = z.object({
  employeeCode: z.string().trim().min(1).optional(),
  name: z.string().trim().min(1, 'Name is required'),
  type: z.enum(['teacher', 'staff']),
  staffType: z.enum(['accountant', 'librarian', 'receptionist', 'transport']).nullable().optional(),
  department: z.string().trim().optional().default(''),
  subject: z.string().trim().optional().default(''),
  phone: z.string().trim().optional().default(''),
  email: z.string().trim().email('Invalid email').optional().or(z.literal('')),
  avatarUrl: z.string().trim().optional().default(''),
  status: z.enum(['Active', 'Inactive', 'On Leave']).optional().default('Active'),
});

export const teacherAssignmentSchema = z.object({
  academicYearId: z.string().min(1, 'Academic year is required'),
  teacherId: z.string().min(1, 'Teacher is required'),
  classId: z.string().min(1, 'Class is required'),
  section: z.string().trim().min(1, 'Section is required'),
  subjectId: z.string().min(1, 'Subject is required'),
  status: z.enum(['Active', 'Inactive']).optional().default('Active'),
});
