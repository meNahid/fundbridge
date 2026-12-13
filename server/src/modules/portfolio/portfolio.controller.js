import asyncHandler from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/response.js';
import { recordAudit } from '../../utils/audit.js';
import * as investments from './investments.service.js';
import * as portfolio from './portfolio.service.js';

export const createRequest = asyncHandler(async (req, res) => {
  const result = await investments.createInvestmentRequest(req.user, req.body);
  if (!result.duplicate) {
    await recordAudit({
      actorId: req.user.id,
      action: 'INVESTMENT_REQUEST_CREATE',
      targetType: 'InvestmentRequest',
      targetId: result.request.id,
      metadata: { fundId: req.body.fundId, amount: String(req.body.amount) },
      req,
    });
  }
  sendSuccess(
    res,
    {
      request: result.request,
      duplicate: result.duplicate,
      note: 'Simulated investment request. No money moved and no units are guaranteed.',
    },
    result.duplicate ? 'Request already recorded.' : 'Simulated investment request submitted.',
    result.duplicate ? 200 : 201,
  );
});

export const myRequests = asyncHandler(async (req, res) => {
  sendSuccess(res, await investments.listMyRequests(req.user), 'Investment requests retrieved successfully.');
});

export const cancel = asyncHandler(async (req, res) => {
  const request = await investments.cancelRequest(req.user, req.params.id);
  await recordAudit({ actorId: req.user.id, action: 'INVESTMENT_REQUEST_CANCEL', targetType: 'InvestmentRequest', targetId: request.id, req });
  sendSuccess(res, request, 'Request cancelled.');
});

export const getPortfolio = asyncHandler(async (req, res) => {
  sendSuccess(res, await portfolio.getPortfolio(req.user), 'Portfolio retrieved successfully.');
});

export const transactions = asyncHandler(async (req, res) => {
  sendSuccess(res, await portfolio.listTransactions(req.user), 'Transactions retrieved successfully.');
});

export const report = asyncHandler(async (req, res) => {
  const csv = await portfolio.portfolioReport(req.user);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="fundbridge-simulated-portfolio.csv"');
  res.send(csv);
});

// ---------------------------------------------------------------- admin

export const adminList = asyncHandler(async (req, res) => {
  sendSuccess(res, await investments.listAllRequests(req.query), 'Investment requests retrieved successfully.');
});

export const adminDecide = asyncHandler(async (req, res) => {
  const request = await investments.decideRequest(req.user, req.params.id, req.body);
  await recordAudit({
    actorId: req.user.id,
    action: `INVESTMENT_REQUEST_${req.body.status}`,
    targetType: 'InvestmentRequest',
    targetId: request.id,
    metadata: { userId: request.userId, units: request.units ? String(request.units) : null },
    req,
  });
  sendSuccess(res, request, `Request ${req.body.status.toLowerCase()}.`);
});
