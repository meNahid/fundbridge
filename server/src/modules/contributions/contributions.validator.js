import { z } from 'zod';

export const createContributionSchema = z.object({
  // Client sends a unique request key so a retry never creates a duplicate contribution.
  requestKey: z.string().trim().min(8, 'A request key of at least 8 characters is required').max(80),
  amount: z.coerce.number().positive('Contribution amount must be positive'),
  message: z.string().trim().max(500).optional(),
});
