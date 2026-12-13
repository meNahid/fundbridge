import { z } from 'zod';

export const createInvestmentSchema = z.object({
  fundId: z.coerce.number().int().positive(),
  amount: z.coerce.number().positive('Amount must be greater than zero'),
  type: z.enum(['LUMP_SUM', 'SIP']).optional().default('LUMP_SUM'),
  requestKey: z.string().trim().min(8, 'A request key of at least 8 characters is required').max(80),
  note: z.string().trim().max(500).optional(),
});

export const reviewInvestmentSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  reviewNote: z.string().trim().max(500).optional(),
});

export const investmentIdSchema = z.object({ id: z.coerce.number().int().positive() });
