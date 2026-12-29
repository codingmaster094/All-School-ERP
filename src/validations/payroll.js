import { z } from 'zod';

export const salaryStructureSchema = z.object({
  employeeId: z.string().min(1),
  basicPaise: z.coerce.number().int().min(0),
  hraPaise: z.coerce.number().int().min(0).optional().default(0),
  allowancesPaise: z.coerce.number().int().min(0).optional().default(0),
  deductionsPaise: z.coerce.number().int().min(0).optional().default(0),
});

export const generatePayslipsSchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/, 'Month must be YYYY-MM'),
});

export const updatePayslipSchema = z.object({
  deductionsPaise: z.coerce.number().int().min(0).optional(),
  status: z.enum(['draft', 'finalized']).optional(),
});
