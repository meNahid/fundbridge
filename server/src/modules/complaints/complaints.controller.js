import { z } from 'zod';
import asyncHandler from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/response.js';
import { recordAudit } from '../../utils/audit.js';
import * as service from './complaints.service.js';

export const createComplaintSchema = z.object({
  subject: z.string().trim().min(5).max(190),
  message: z.string().trim().min(20, 'Describe the issue in at least 20 characters').max(5000),
});

export const resolveComplaintSchema = z.object({
  status: z.enum(['IN_REVIEW', 'RESOLVED', 'REJECTED']),
  resolution: z.string().trim().max(2000).optional(),
});

export const create = asyncHandler(async (req, res) => {
  const complaint = await service.createComplaint(req.user, req.body);
  sendSuccess(res, complaint, 'Complaint submitted successfully.', 201);
});

export const mine = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.listMine(req.user), 'Complaints retrieved successfully.');
});

export const all = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.listAll(req.query), 'Complaints retrieved successfully.');
});

export const resolve = asyncHandler(async (req, res) => {
  const complaint = await service.resolveComplaint(req.user, req.params.id, req.body);
  await recordAudit({
    actorId: req.user.id,
    action: 'COMPLAINT_RESOLVE',
    targetType: 'Complaint',
    targetId: complaint.id,
    metadata: { status: complaint.status },
    req,
  });
  sendSuccess(res, complaint, 'Complaint updated successfully.');
});
