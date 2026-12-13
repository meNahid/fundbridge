import { z } from 'zod';

const password = z
  .string({ required_error: 'Password is required' })
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password must be at most 72 characters')
  .regex(/[A-Za-z]/, 'Password must contain a letter')
  .regex(/[0-9]/, 'Password must contain a number');

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(120),
  email: z.string().trim().toLowerCase().email('Enter a valid email address').max(190),
  password,
  role: z.enum(['INVESTOR', 'ORGANIZER']).optional().default('INVESTOR'),
  organizationName: z.string().trim().min(2).max(160).optional(),
  phone: z.string().trim().max(30).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const updateMeSchema = z
  .object({
    name: z.string().trim().min(2).max(120).optional(),
    phone: z.string().trim().max(30).nullable().optional(),
    locale: z.enum(['en', 'bn']).optional(),
    investor: z
      .object({
        dateOfBirth: z.coerce.date().nullable().optional(),
        address: z.string().trim().max(255).nullable().optional(),
        occupation: z.string().trim().max(120).nullable().optional(),
        riskLevel: z.enum(['CONSERVATIVE', 'MODERATE', 'AGGRESSIVE']).nullable().optional(),
        nidNumber: z.string().trim().max(30).nullable().optional(),
        kycStatus: z.enum(['PENDING', 'VERIFIED', 'REJECTED']).optional(),
        nomineeName: z.string().trim().max(120).nullable().optional(),
        nomineeRelation: z.string().trim().max(60).nullable().optional(),
        bankName: z.string().trim().max(120).nullable().optional(),
        bankAccountLast4: z.string().trim().max(8).nullable().optional(),
        boAccountNumber: z.string().trim().max(40).nullable().optional(),
        boStatus: z.enum(['PENDING', 'VERIFIED', 'REJECTED']).optional(),
        onboardingStep: z.coerce.number().int().min(1).max(5).optional(),
      })
      .optional(),
    organizer: z
      .object({
        organizationName: z.string().trim().min(2).max(160).optional(),
        description: z.string().trim().max(4000).nullable().optional(),
        contactEmail: z.string().trim().email().nullable().optional(),
      })
      .optional(),
    password: z
      .object({
        currentPassword: z.string().min(1, 'Current password is required'),
        newPassword: password,
      })
      .optional(),
  })
  .strict();

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: password,
});
