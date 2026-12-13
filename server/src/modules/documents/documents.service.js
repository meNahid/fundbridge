import fs from 'node:fs/promises';
import path from 'node:path';
import prisma from '../../config/prisma.js';
import ApiError from '../../utils/ApiError.js';
import { uploadRootDir } from '../../middleware/upload.js';

const PUBLIC_CAMPAIGN_STATUSES = ['APPROVED', 'OPEN', 'FUNDED', 'UNSUCCESSFUL', 'COMPLETED'];

const docSelect = {
  id: true,
  title: true,
  type: true,
  fileName: true,
  mimeType: true,
  sizeBytes: true,
  sourceDate: true,
  createdAt: true,
  uploadedBy: { select: { id: true, name: true } },
  campaign: { select: { id: true, title: true, status: true, organizerId: true } },
};

/** Read a text preview from plain text files so the assistant can cite content. */
async function extractText(filePath, mimeType) {
  if (!['text/plain', 'text/csv'].includes(mimeType)) return null;
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    return raw.slice(0, 20000);
  } catch {
    return null;
  }
}

export async function createDocument({ user, file, fundId = null, campaignId = null, title, type, sourceDate = null }) {
  if (!file) throw ApiError.badRequest('Attach a file to upload.');
  if (!fundId && !campaignId) throw ApiError.badRequest('A fund or campaign is required.');

  const extractedText = await extractText(file.path, file.mimetype);

  return prisma.document.create({
    data: {
      uploadedById: user.id,
      fundId,
      campaignId,
      title: title || file.originalname,
      type: type || 'OTHER',
      fileName: file.originalname,
      storedName: file.filename,
      mimeType: file.mimetype,
      sizeBytes: file.size,
      sourceDate: sourceDate ? new Date(sourceDate) : null,
      extractedText,
    },
    select: docSelect,
  });
}

export async function listFundDocuments(fundId) {
  return prisma.document.findMany({ where: { fundId }, select: docSelect, orderBy: { createdAt: 'desc' } });
}

export async function listCampaignDocuments(campaignId) {
  return prisma.document.findMany({ where: { campaignId }, select: docSelect, orderBy: { createdAt: 'desc' } });
}

/**
 * Access control for document download.
 * Fund documents are public. Campaign documents are public only for
 * campaigns already visible to the public; otherwise owner or admin only.
 */
export async function getAccessibleDocument(user, id) {
  const doc = await prisma.document.findUnique({
    where: { id },
    include: {
      campaign: { select: { id: true, status: true, organizer: { select: { userId: true } } } },
      fund: { select: { id: true, status: true } },
    },
  });
  if (!doc) throw ApiError.notFound('Document not found.');

  const isAdmin = user?.role === 'ADMIN';
  const isOwner = doc.campaign?.organizer?.userId === user?.id;
  const isPublic =
    (doc.fundId && doc.fund?.status === 'ACTIVE') ||
    (doc.campaignId && PUBLIC_CAMPAIGN_STATUSES.includes(doc.campaign?.status));

  if (!isPublic && !isAdmin && !isOwner) {
    throw ApiError.forbidden('You do not have access to this document.');
  }
  return doc;
}

export async function deleteDocument(user, id) {
  const doc = await prisma.document.findUnique({ where: { id }, include: { campaign: true } });
  if (!doc) throw ApiError.notFound('Document not found.');
  if (user.role !== 'ADMIN' && doc.uploadedById !== user.id) {
    throw ApiError.forbidden('You can only delete documents you uploaded.');
  }
  await prisma.document.delete({ where: { id } });
  await fs.unlink(path.join(uploadRootDir, doc.storedName)).catch(() => {});
}

export function documentFilePath(storedName) {
  return path.join(uploadRootDir, path.basename(storedName));
}
