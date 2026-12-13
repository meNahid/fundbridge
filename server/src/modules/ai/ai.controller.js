import { z } from 'zod';
import asyncHandler from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/response.js';
import * as service from './ai.service.js';

export const chatSchema = z.object({
  message: z.string().trim().min(3, 'Ask a longer question').max(2000),
  sessionId: z.coerce.number().int().positive().optional(),
  fundId: z.coerce.number().int().positive().optional(),
  campaignId: z.coerce.number().int().positive().optional(),
  language: z.enum(['en', 'bn']).optional().default('en'),
});

export const chat = asyncHandler(async (req, res) => {
  const result = await service.chat(req.user, req.body);
  sendSuccess(res, result, 'Assistant reply generated.');
});

export const sessions = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.listSessions(req.user), 'Chat sessions retrieved successfully.');
});

export const session = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.getSession(req.user, Number(req.params.id)), 'Chat session retrieved successfully.');
});

export const publicChat = asyncHandler(async (req, res) => {
  const result = await service.publicChat(req.body);
  sendSuccess(res, result, 'Finance Buddy reply generated.');
});

