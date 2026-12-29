import { z } from 'zod';

export const loginSchema = z.object({
  loginId: z.string().trim().min(1, 'Login ID is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
});

export const adminUpdateUserSchema = z.object({
  loginId: z.string().trim().min(2, 'Login ID is required').optional(),
  password: z.string().min(6, 'Password must be at least 6 characters').optional(),
  status: z.enum(['Active', 'Inactive', 'Blocked']).optional(),
});

export const registerSchema = z.object({
  loginId: z.string().trim().min(2, 'Login ID is required'),
  email: z.string().trim().email('Invalid email').optional().or(z.literal('')),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['admin', 'teacher', 'student', 'parent', 'staff']),
  staffType: z.enum(['accountant', 'librarian', 'receptionist', 'transport']).nullable().optional(),
});
