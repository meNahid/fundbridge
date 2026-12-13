import asyncHandler from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/response.js';
import { recordAudit } from '../../utils/audit.js';
import * as service from './contributions.service.js';

export const createContribution = asyncHandler(async (req, res) => {
  const result = await service.createContribution(req.user, req.params.id, req.body);
  if (!result.duplicate) {
    await recordAudit({
      actorId: req.user.id,
      action: 'CONTRIBUTION_CREATE',
      targetType: 'Campaign',
      targetId: req.params.id,
      metadata: { amount: String(req.body.amount) },
      req,
    });
  }
  const campaign = result.campaign;
  const target = Number(campaign.targetAmount);
  const raised = Number(campaign.raisedAmount);
  sendSuccess(
    res,
    {
      contribution: result.contribution,
      duplicate: result.duplicate,
      campaign: {
        id: campaign.id,
        status: campaign.status,
        raisedAmount: raised,
        targetAmount: target,
        progressPercent: Number(Math.min(100, (raised / target) * 100).toFixed(1)),
        deadline: campaign.deadline,
      },
      note: 'This is a simulated contribution. No real money moved.',
    },
    result.duplicate ? 'Contribution already recorded.' : 'Simulated contribution recorded successfully.',
    result.duplicate ? 200 : 201,
  );
});

export const mine = asyncHandler(async (req, res) => {
  const { contributions, summary } = await service.listMyContributions(req.user);
  sendSuccess(res, { contributions, summary }, 'Contributions retrieved successfully.');
});
