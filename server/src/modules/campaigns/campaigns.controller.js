import asyncHandler from '../../utils/asyncHandler.js';
import { sendSuccess, sendPaginated } from '../../utils/response.js';
import { recordAudit } from '../../utils/audit.js';
import * as service from './campaigns.service.js';

export const list = asyncHandler(async (req, res) => {
  const { items, meta } = await service.listCampaigns(req.query, req.user);
  sendPaginated(res, items, meta, 'Campaigns retrieved successfully.');
});

export const categories = asyncHandler(async (_req, res) => {
  sendSuccess(res, await service.getCampaignCategories(), 'Categories retrieved successfully.');
});

export const detail = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.getCampaign(req.user, req.params.id), 'Campaign retrieved successfully.');
});

export const create = asyncHandler(async (req, res) => {
  const campaign = await service.createCampaign(req.user, req.body);
  await recordAudit({ actorId: req.user.id, action: 'CAMPAIGN_CREATE', targetType: 'Campaign', targetId: campaign.id, req });
  sendSuccess(res, campaign, 'Campaign draft created successfully.', 201);
});

export const update = asyncHandler(async (req, res) => {
  const campaign = await service.updateCampaign(req.user, req.params.id, req.body);
  await recordAudit({ actorId: req.user.id, action: 'CAMPAIGN_UPDATE', targetType: 'Campaign', targetId: campaign.id, metadata: { fields: Object.keys(req.body) }, req });
  sendSuccess(res, campaign, 'Campaign updated successfully.');
});

export const submit = asyncHandler(async (req, res) => {
  const campaign = await service.submitCampaign(req.user, req.params.id);
  await recordAudit({ actorId: req.user.id, action: 'CAMPAIGN_SUBMIT', targetType: 'Campaign', targetId: campaign.id, req });
  sendSuccess(res, campaign, 'Campaign submitted for review.');
});

export const review = asyncHandler(async (req, res) => {
  const campaign = await service.reviewCampaign(req.user, req.params.id, req.body);
  await recordAudit({
    actorId: req.user.id,
    action: `CAMPAIGN_REVIEW_${req.body.action}`,
    targetType: 'Campaign',
    targetId: campaign.id,
    metadata: { status: campaign.status, note: req.body.note ?? null },
    req,
  });
  sendSuccess(res, campaign, 'Review recorded successfully.');
});

export const addUpdate = asyncHandler(async (req, res) => {
  const update = await service.addCampaignUpdate(req.user, req.params.id, req.body);
  await recordAudit({ actorId: req.user.id, action: 'CAMPAIGN_UPDATE_POST', targetType: 'Campaign', targetId: req.params.id, req });
  sendSuccess(res, update, 'Campaign update posted.', 201);
});

export const mine = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.getMyCampaigns(req.user), 'Your campaigns were retrieved successfully.');
});
