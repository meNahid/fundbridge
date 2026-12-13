import asyncHandler from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/response.js';
import ApiError from '../../utils/ApiError.js';
import prisma from '../../config/prisma.js';

export const list = asyncHandler(async (req, res) => {
  const [items, unread] = await Promise.all([
    prisma.notification.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: 'desc' }, take: 50 }),
    prisma.notification.count({ where: { userId: req.user.id, isRead: false } }),
  ]);
  sendSuccess(res, { items, unread }, 'Notifications retrieved successfully.');
});

export const markRead = asyncHandler(async (req, res) => {
  const notification = await prisma.notification.findUnique({ where: { id: Number(req.params.id) } });
  if (!notification) throw ApiError.notFound('Notification not found.');
  if (notification.userId !== req.user.id) throw ApiError.forbidden('You cannot change this notification.');
  const updated = await prisma.notification.update({ where: { id: notification.id }, data: { isRead: true } });
  sendSuccess(res, updated, 'Notification marked as read.');
});

export const markAllRead = asyncHandler(async (req, res) => {
  await prisma.notification.updateMany({ where: { userId: req.user.id, isRead: false }, data: { isRead: true } });
  sendSuccess(res, {}, 'All notifications marked as read.');
});
