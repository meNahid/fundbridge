import asyncHandler from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/response.js';
import ApiError from '../../utils/ApiError.js';
import { recordAudit } from '../../utils/audit.js';
import * as service from './documents.service.js';

export const download = asyncHandler(async (req, res) => {
  const doc = await service.getAccessibleDocument(req.user, req.params.id);
  res.download(service.documentFilePath(doc.storedName), doc.fileName);
});

export const remove = asyncHandler(async (req, res) => {
  await service.deleteDocument(req.user, req.params.id);
  await recordAudit({ actorId: req.user.id, action: 'DOCUMENT_DELETE', targetType: 'Document', targetId: req.params.id, req });
  sendSuccess(res, {}, 'Document deleted successfully.');
});

export const uploadForFund = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('Attach a file to upload.');
  const fundId = Number(req.params.id);
  const doc = await service.createDocument({
    user: req.user,
    file: req.file,
    fundId,
    title: req.body.title,
    type: req.body.type,
    sourceDate: req.body.sourceDate || null,
  });
  await recordAudit({
    actorId: req.user.id,
    action: 'FUND_DOCUMENT_UPLOAD',
    targetType: 'Fund',
    targetId: fundId,
    metadata: { documentId: doc.id, type: doc.type },
    req,
  });
  sendSuccess(res, doc, 'Document uploaded successfully.', 201);
});

export const uploadForCampaign = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('Attach a file to upload.');
  const campaignId = Number(req.params.id);
  const doc = await service.createDocument({
    user: req.user,
    file: req.file,
    campaignId,
    title: req.body.title,
    type: req.body.type,
    sourceDate: req.body.sourceDate || null,
  });
  await recordAudit({
    actorId: req.user.id,
    action: 'CAMPAIGN_DOCUMENT_UPLOAD',
    targetType: 'Campaign',
    targetId: campaignId,
    metadata: { documentId: doc.id, type: doc.type },
    req,
  });
  sendSuccess(res, doc, 'Document uploaded successfully.', 201);
});
