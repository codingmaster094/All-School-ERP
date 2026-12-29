import { z } from 'zod';

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const studentAttendanceSchema = z.object({
  classId: z.string().min(1, 'Class is required'),
  section: z.string().trim().min(1, 'Section is required'),
  date: z.string().regex(dateRegex, 'Date must be YYYY-MM-DD'),
  records: z
    .array(
      z.object({
        studentId: z.string().min(1),
        status: z.enum(['Present', 'Absent', 'Late']),
      })
    )
    .min(1, 'At least one attendance record is required'),
});

export const employeeAttendanceSchema = z.object({
  date: z.string().regex(dateRegex, 'Date must be YYYY-MM-DD'),
  records: z
    .array(
      z.object({
        employeeId: z.string().min(1),
        status: z.enum(['Present', 'Absent', 'Late']),
      })
    )
    .min(1),
});

export const timetableEntrySchema = z.object({
  academicYearId: z.string().min(1),
  classId: z.string().min(1),
  section: z.string().trim().min(1),
  day: z.enum(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']),
  period: z.string().trim().min(1),
  subjectId: z.string().min(1),
  teacherId: z.string().min(1),
  room: z.string().trim().optional().default(''),
});

export const homeworkSchema = z.object({
  classId: z.string().min(1),
  section: z.string().trim().min(1),
  subjectId: z.string().min(1),
  title: z.string().trim().min(1),
  description: z.string().trim().optional().default(''),
  dueDate: z.string().regex(dateRegex, 'Due date must be YYYY-MM-DD'),
  attachments: z.array(z.string()).optional().default([]),
});

export const noticeSchema = z.object({
  title: z.string().trim().min(1),
  summary: z.string().trim().min(1),
  audienceRoles: z.array(z.enum(['admin', 'teacher', 'student', 'parent', 'staff'])).min(1),
  audienceClasses: z.array(z.string()).optional().default([]),
  publishDate: z.string().regex(dateRegex, 'Publish date must be YYYY-MM-DD'),
});
