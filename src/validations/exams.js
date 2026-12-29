import { z } from 'zod';

export const createExamSchema = z.object({
  academicYearId: z.string().min(1),
  name: z.string().trim().min(1),
  classes: z.string().trim().optional().default('All Classes'),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const marksEntrySchema = z.object({
  examId: z.string().min(1),
  classId: z.string().min(1),
  section: z.string().trim().min(1),
  subjectId: z.string().min(1),
  maxMarks: z.coerce.number().int().min(1).max(1000),
  submit: z.boolean().optional().default(false),
  entries: z
    .array(
      z.object({
        studentId: z.string().min(1),
        isAbsent: z.boolean().optional().default(false),
        obtainedMarks: z.coerce.number().min(0).optional().default(0),
      })
    )
    .min(1),
});

export const publishExamSchema = z.object({
  examId: z.string().min(1),
  action: z.enum(['publish', 'reopen']).default('publish'),
});
