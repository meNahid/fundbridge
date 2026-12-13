import { Prisma } from '@prisma/client';
import prisma from '../../config/prisma.js';
import ApiError from '../../utils/ApiError.js';
import { num } from '../../utils/finance.js';
import { isContributable } from '../campaigns/campaign.lifecycle.js';

/**
 * Pure validation of a contribution against campaign rules.
 * Returns an error message or null. Kept pure so it is unit-testable.
 */
export function validateContributionAmount(amount, campaign, now = new Date()) {
  const value = num(amount);
  if (value === null || value <= 0) return 'Enter a contribution amount greater than zero.';
  if (Number(value.toFixed(2)) !== value) return 'Use at most two decimal places.';
  if (!isContributable(campaign.status, campaign.deadline, now)) {
    return 'This campaign is not open for contributions.';
  }
  const min = num(campaign.minContribution);
  const max = num(campaign.maxContribution);
  const target = num(campaign.targetAmount);
  const raised = num(campaign.raisedAmount) || 0;
  if (min !== null && value < min) return `Minimum contribution is ${min}.`;
  if (max !== null && value > max) return `Maximum contribution per contribution is ${max}.`;
  if (target !== null && raised >= target) return 'This campaign has already reached its target.';
  // Allow over-funding only up to the remaining amount.
  if (target !== null && value > target - raised) {
    return `The remaining amount is ${(target - raised).toFixed(2)}. Contribute that amount or less.`;
  }
  return null;
}

export async function createContribution(user, campaignId, { amount, requestKey, message }) {
  // Fast idempotency check: same request key returns the stored result.
  const existing = await prisma.contribution.findUnique({ where: { requestKey }, include: { campaign: true } });
  if (existing) {
    if (existing.investorId !== user.id) throw ApiError.conflict('This request key is already in use.');
    return { contribution: existing, duplicate: true };
  }

  try {
    return await prisma.$transaction(
      async (tx) => {
        const campaign = await tx.campaign.findUnique({ where: { id: campaignId } });
        if (!campaign) throw ApiError.notFound('Campaign not found.');

        const error = validateContributionAmount(amount, campaign);
        if (error) throw ApiError.badRequest(error);

        const value = new Prisma.Decimal(Number(amount).toFixed(2));
        const contribution = await tx.contribution.create({
          data: { campaignId, investorId: user.id, amount: value, requestKey, message: message ?? null, status: 'CONFIRMED' },
        });

        const newRaised = new Prisma.Decimal(num(campaign.raisedAmount) || 0).plus(value);
        const isFunded = newRaised.greaterThanOrEqualTo(campaign.targetAmount);

        const updatedCampaign = await tx.campaign.update({
          where: { id: campaignId },
          data: { raisedAmount: newRaised, ...(isFunded ? { status: 'FUNDED' } : {}) },
        });

        await tx.transactionEvent.create({
          data: {
            userId: user.id,
            type: 'CONTRIBUTION',
            referenceType: 'Contribution',
            referenceId: contribution.id,
            amount: value,
            description: `Simulated contribution to "${campaign.title}"`,
          },
        });

        const organizer = await tx.organizerProfile.findUnique({ where: { id: campaign.organizerId } });
        if (organizer) {
          await tx.notification.create({
            data: {
              userId: organizer.userId,
              title: 'New simulated contribution',
              body: `A contribution of ${value.toString()} BDT was recorded for "${campaign.title}".`,
              link: `/crowdfunding/${campaign.id}`,
            },
          });
        }

        return { contribution, campaign: updatedCampaign, duplicate: false };
      },
      { isolationLevel: 'Serializable' },
    );
  } catch (error) {
    // Unique requestKey collision (concurrent retry) — return the stored row.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      const stored = await prisma.contribution.findUnique({ where: { requestKey }, include: { campaign: true } });
      if (stored && stored.investorId === user.id) return { contribution: stored, duplicate: true };
      throw ApiError.conflict('This request key is already in use.');
    }
    throw error;
  }
}

export async function listMyContributions(user) {
  const contributions = await prisma.contribution.findMany({
    where: { investorId: user.id },
    include: {
      campaign: {
        select: {
          id: true,
          title: true,
          status: true,
          deadline: true,
          targetAmount: true,
          raisedAmount: true,
          category: true,
          organizer: { select: { organizationName: true } },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
  const total = contributions.filter((c) => c.status === 'CONFIRMED').reduce((sum, c) => sum + (num(c.amount) || 0), 0);
  return { contributions, summary: { count: contributions.length, totalContributed: Number(total.toFixed(2)) } };
}
