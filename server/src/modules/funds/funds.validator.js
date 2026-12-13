import { z } from 'zod';

/** Treat empty query strings as "not provided" so optional enums accept them. */
const optionalEnum = (values) =>
  z.preprocess((value) => (value === '' || value === null ? undefined : value), z.enum(values).optional());

const fundBase = {
  name: z.string().trim().min(3, 'Fund name is too short').max(190),
  code: z.string().trim().min(2).max(40).regex(/^[A-Za-z0-9_-]+$/, 'Use letters, digits, _ or - only'),
  category: z.string().trim().min(2).max(60),
  fundType: z.enum(['OPEN_END', 'CLOSED_END']),
  objective: z.string().trim().min(20, 'Describe the fund objective (at least 20 characters)'),
  riskLevel: z.enum(['LOW', 'MODERATE', 'HIGH', 'VERY_HIGH']),
  minInvestment: z.coerce.number().positive('Minimum investment must be positive'),
  expenseRatio: z.coerce.number().min(0).max(100).nullable().optional(),
  aum: z.coerce.number().min(0).nullable().optional(),
  inceptionDate: z.coerce.date().nullable().optional(),
  status: z.enum(['ACTIVE', 'SUSPENDED', 'CLOSED']).optional(),
};

export const createFundSchema = z.object({
  ...fundBase,
  code: fundBase.code.transform((v) => v.toUpperCase()),
  amcId: z.coerce.number().int().positive().optional(),
  managerId: z.coerce.number().int().positive().nullable().optional(),
});

export const updateFundSchema = z
  .object({
    name: fundBase.name.optional(),
    code: fundBase.code.transform((v) => v.toUpperCase()).optional(),
    category: fundBase.category.optional(),
    fundType: fundBase.fundType.optional(),
    objective: fundBase.objective.optional(),
    riskLevel: fundBase.riskLevel.optional(),
    minInvestment: fundBase.minInvestment.optional(),
    expenseRatio: fundBase.expenseRatio,
    aum: fundBase.aum,
    inceptionDate: fundBase.inceptionDate,
    status: fundBase.status,
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'Provide at least one field to update' });

export const navPointSchema = z.object({
  navDate: z.coerce.date(),
  nav: z.coerce.number().positive('NAV must be positive'),
});

export const listFundsQuerySchema = z.object({
  search: z.string().trim().max(120).optional(),
  category: z.string().trim().max(60).optional(),
  fundType: optionalEnum(['OPEN_END', 'CLOSED_END']),
  riskLevel: optionalEnum(['LOW', 'MODERATE', 'HIGH', 'VERY_HIGH']),
  amcId: z.coerce.number().int().positive().optional(),
  sort: optionalEnum(['name', 'newest', 'aum']),
  includeInactive: z.coerce.boolean().optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(60).optional(),
});

export const compareQuerySchema = z.object({
  ids: z
    .string()
    .min(1, 'Select at least two funds')
    .transform((v) => v.split(',').map((x) => Number(x.trim())))
    .refine((arr) => arr.length >= 2 && arr.length <= 4, 'Select 2 to 4 funds')
    .refine((arr) => arr.every(Number.isInteger), 'Fund ids must be numbers'),
});

export const navRangeQuerySchema = z.object({
  range: z.enum(['1M', '3M', '6M', '1Y', 'ALL']).optional().default('1Y'),
});

export const watchlistBodySchema = z.object({
  fundId: z.coerce.number().int().positive(),
});

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});
