import { z } from 'zod';
import asyncHandler from '../../utils/asyncHandler.js';
import { sendSuccess, sendPaginated } from '../../utils/response.js';
import { recordAudit } from '../../utils/audit.js';
import * as service from './admin.service.js';
import * as campaignService from '../campaigns/campaigns.service.js';

export const userQuerySchema = z.object({
  search: z.string().trim().max(120).optional(),
  role: z.string().trim().max(30).optional(),
  status: z.enum(['ACTIVE', 'SUSPENDED', 'ALL']).optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(60).optional(),
});

export const roleSchema = z.object({ role: z.enum(['INVESTOR', 'ORGANIZER', 'FUND_MANAGER', 'ADMIN']) });
export const statusSchema = z.object({ status: z.enum(['ACTIVE', 'SUSPENDED']) });
export const verifySchema = z.object({
  verificationStatus: z.enum(['PENDING', 'VERIFIED', 'REJECTED']),
  note: z.string().trim().max(500).optional(),
});
export const idSchema = z.object({ id: z.coerce.number().int().positive() });
export const fundManagerAssignSchema = z.object({
  amcId: z.coerce.number().int().positive(),
  designation: z.string().trim().max(120).optional(),
});

export const auditQuerySchema = z.object({
  action: z.string().trim().max(80).optional(),
  actorId: z.coerce.number().int().positive().optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

export const stats = asyncHandler(async (_req, res) => {
  sendSuccess(res, await service.getStats(), 'Platform statistics retrieved successfully.');
});

export const users = asyncHandler(async (req, res) => {
  const { items, meta } = await service.listUsers(req.query);
  sendPaginated(res, items, meta, 'Users retrieved successfully.');
});

export const changeRole = asyncHandler(async (req, res) => {
  const user = await service.changeRole(req.user, Number(req.params.id), req.body.role);
  await recordAudit({
    actorId: req.user.id,
    action: 'USER_ROLE_CHANGE',
    targetType: 'User',
    targetId: user.id,
    metadata: { role: user.role },
    req,
  });
  sendSuccess(res, { id: user.id, role: user.role }, 'User role updated successfully.');
});

export const changeStatus = asyncHandler(async (req, res) => {
  const user = await service.changeStatus(req.user, Number(req.params.id), req.body.status);
  await recordAudit({
    actorId: req.user.id,
    action: 'USER_STATUS_CHANGE',
    targetType: 'User',
    targetId: user.id,
    metadata: { status: user.status },
    req,
  });
  sendSuccess(res, { id: user.id, status: user.status }, 'User status updated successfully.');
});

export const assignFundManager = asyncHandler(async (req, res) => {
  const profile = await service.assignFundManager(req.user, Number(req.params.id), req.body);
  await recordAudit({
    actorId: req.user.id,
    action: 'FUND_MANAGER_ASSIGN',
    targetType: 'User',
    targetId: profile.userId,
    metadata: { amcId: profile.amcId, amc: profile.amc?.name },
    req,
  });
  sendSuccess(res, profile, 'Fund manager assignment saved.');
});

export const organizers = asyncHandler(async (_req, res) => {
  sendSuccess(res, await service.listOrganizers(), 'Organizers retrieved successfully.');
});

export const verifyOrganizer = asyncHandler(async (req, res) => {
  const profile = await service.verifyOrganizer(req.user, Number(req.params.id), req.body);
  await recordAudit({
    actorId: req.user.id,
    action: 'ORGANIZER_VERIFY',
    targetType: 'OrganizerProfile',
    targetId: profile.id,
    metadata: { verificationStatus: profile.verificationStatus },
    req,
  });
  sendSuccess(res, profile, 'Organizer verification updated.');
});

export const auditLogs = asyncHandler(async (req, res) => {
  const { items, meta } = await service.listAuditLogs(req.query);
  sendPaginated(res, items, meta, 'Audit logs retrieved successfully.');
});

export const reviewCampaigns = asyncHandler(async (req, res) => {
  const { items, meta } = await campaignService.listForReview(req.query);
  sendPaginated(res, items, meta, 'Campaigns for review retrieved successfully.');
});
