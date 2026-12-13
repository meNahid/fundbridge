import { z } from 'zod';
import asyncHandler from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/response.js';
import * as service from './public.service.js';

export const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().email('Please enter a valid email address').max(190),
  source: z.string().trim().max(40).optional().default('footer'),
});

export const overview = asyncHandler(async (_req, res) => {
  sendSuccess(res, await service.getOverview(), 'Platform overview retrieved successfully.');
});

export const amcs = asyncHandler(async (_req, res) => {
  sendSuccess(res, await service.listAmcs(), 'Asset management companies retrieved successfully.');
});

export const amcDetail = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.getAmcById(req.params.id), 'Asset management company retrieved successfully.');
});

export const subscribe = asyncHandler(async (req, res) => {
  const record = await service.subscribeNewsletter(req.body);
  sendSuccess(res, record, 'Subscribed to investment insights successfully.', 201);
});
