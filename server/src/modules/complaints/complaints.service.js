import prisma from '../../config/prisma.js';
import ApiError from '../../utils/ApiError.js';

export async function createComplaint(user, { subject, message }) {
  return prisma.complaint.create({ data: { userId: user.id, subject, message } });
}

export async function listMine(user) {
  return prisma.complaint.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' } });
}

const COMPLAINT_STATUSES = ['OPEN', 'IN_REVIEW', 'RESOLVED', 'REJECTED'];

export async function listAll(query = {}) {
  const status = COMPLAINT_STATUSES.includes(query.status) ? query.status : null;
  return prisma.complaint.findMany({
    where: status ? { status } : {},
    include: { user: { select: { id: true, name: true, email: true } } },
    orderBy: { createdAt: 'desc' },
    take: 200,
  });
}

export async function resolveComplaint(admin, id, { status, resolution }) {
  const complaint = await prisma.complaint.findUnique({ where: { id } });
  if (!complaint) throw ApiError.notFound('Complaint not found.');
  if (['RESOLVED', 'REJECTED'].includes(complaint.status)) {
    throw ApiError.conflict('This complaint is already closed.');
  }
  const updated = await prisma.complaint.update({
    where: { id },
    data: { status, resolution: resolution ?? null },
  });
  await prisma.notification.create({
    data: {
      userId: complaint.userId,
      title: `Complaint ${status.toLowerCase().replace('_', ' ')}`,
      body: resolution || 'Your complaint was updated by the administrator.',
      link: '/complaints',
    },
  });
  return updated;
}
