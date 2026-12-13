import { z } from 'zod';

const campaignFields = {
  title: z.string().trim().min(6, 'Title must be at least 6 characters').max(190),
  summary: z.string().trim().min(20, 'Summary must be at least 20 characters').max(400),
  description: z.string().trim().min(50, 'Description must be at least 50 characters').max(20000),
  category: z.string().trim().min(2).max(60),
  targetAmount: z.coerce.number().positive('Target must be greater than zero').max(1_000_000_000),
  minContribution: z.coerce.number().positive('Minimum contribution must be positive'),
  maxContribution: z.coerce.number().positive().nullable().optional(),
  deadline: z.coerce.date(),
  useOfFunds: z.string().trim().min(20, 'Explain how the funds will be used').max(5000),
  milestones: z.string().trim().max(5000).nullable().optional(),
  riskDisclosure: z.string().trim().min(30, 'A risk disclosure is required').max(5000),
};

export const createCampaignSchema = z.object(campaignFields).refine(
  (data) => !data.maxContribution || data.maxContribution >= data.minContribution,
  { message: 'Maximum contribution must be at least the minimum', path: ['maxContribution'] },
);

export const updateCampaignSchema = z
  .object({
    title: campaignFields.title.optional(),
    summary: campaignFields.summary.optional(),
    description: campaignFields.description.optional(),
    category: campaignFields.category.optional(),
    targetAmount: campaignFields.targetAmount.optional(),
    minContribution: campaignFields.minContribution.optional(),
    maxContribution: campaignFields.maxContribution,
    deadline: campaignFields.deadline.optional(),
    useOfFunds: campaignFields.useOfFunds.optional(),
    milestones: campaignFields.milestones,
    riskDisclosure: campaignFields.riskDisclosure.optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, { message: 'Provide at least one field to update' });

export const reviewCampaignSchema = z
  .object({
    action: z.enum(['START_REVIEW', 'APPROVE', 'REJECT', 'REQUEST_CHANGES', 'OPEN', 'SUSPEND', 'MARK_UNSUCCESSFUL', 'MARK_COMPLETED']),
    note: z.string().trim().max(2000).optional(),
  })
  .strict();

export const listCampaignsQuerySchema = z.object({
  status: z.string().trim().max(30).optional(),
  category: z.string().trim().max(60).optional(),
  search: z.string().trim().max(120).optional(),
  sort: z.enum(['newest', 'endingSoon']).optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(60).optional(),
});

export const updatePostSchema = z.object({
  title: z.string().trim().min(4).max(190),
  body: z.string().trim().min(10).max(5000),
});

export const campaignIdSchema = z.object({ id: z.coerce.number().int().positive() });
