import { z } from 'zod';
import { UserRole, UserStatus } from '../entities/User';

// ─── User Validators ──────────────────────────────────────────────────────────

export const createUserSchema = z.object({
    firstName: z
        .string({ required_error: 'First name is required' })
        .min(2, 'First name must be at least 2 characters')
        .max(100, 'First name must not exceed 100 characters')
        .trim(),

    lastName: z
        .string({ required_error: 'Last name is required' })
        .min(2, 'Last name must be at least 2 characters')
        .max(100, 'Last name must not exceed 100 characters')
        .trim(),

    email: z
        .string({ required_error: 'Email is required' })
        .email('Invalid email format')
        .toLowerCase()
        .trim(),

    password: z
        .string({ required_error: 'Password is required' })
        .min(8, 'Password must be at least 8 characters')
        .max(128, 'Password must not exceed 128 characters')
        .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
        .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
        .regex(/[0-9]/, 'Password must contain at least one number'),

    phone: z
        .string()
        .regex(/^\+?[\d\s\-().]{7,20}$/, 'Invalid phone number format')
        .optional(),

    role: z.nativeEnum(UserRole).optional(),
});

export const updateUserSchema = z.object({
    firstName: z.string().min(2).max(100).trim().optional(),
    lastName: z.string().min(2).max(100).trim().optional(),
    email: z.string().email().toLowerCase().trim().optional(),
    phone: z.string().regex(/^\+?[\d\s\-().]{7,20}$/).optional().nullable(),
    role: z.nativeEnum(UserRole).optional(),
    status: z.nativeEnum(UserStatus).optional(),
});

export const paginationSchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
});

// ─── Webhook Validators ───────────────────────────────────────────────────────

export const webhookPayloadSchema = z.object({
    event: z
        .string({ required_error: 'Event type is required' })
        .min(1, 'Event type cannot be empty')
        .max(100, 'Event type must not exceed 100 characters'),

    data: z.record(z.unknown(), { required_error: 'Data object is required' }),

    timestamp: z.string().datetime({ message: 'Invalid ISO timestamp' }).optional(),
});

// ─── Inferred Types ───────────────────────────────────────────────────────────

export type CreateUserDto = z.infer<typeof createUserSchema>;
export type UpdateUserDto = z.infer<typeof updateUserSchema>;
export type WebhookPayloadDto = z.infer<typeof webhookPayloadSchema>;
export type PaginationDto = z.infer<typeof paginationSchema>;