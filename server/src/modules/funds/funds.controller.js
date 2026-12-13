import asyncHandler from '../../utils/asyncHandler.js';
import { sendSuccess, sendPaginated } from '../../utils/response.js';
import { recordAudit } from '../../utils/audit.js';
import * as service from './funds.service.js';

export const list = asyncHandler(async (req, res) => {
  const { items, meta } = await service.listFunds(req.query);
  sendPaginated(res, items, meta, 'Funds retrieved successfully.');
});

export const filters = asyncHandler(async (_req, res) => {
  sendSuccess(res, await service.getFilterOptions(), 'Filter options retrieved successfully.');
});

export const detail = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.getFundById(req.params.id), 'Fund retrieved successfully.');
});

export const navHistory = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.getNavHistory(req.params.id, req.query.range), 'NAV history retrieved successfully.');
});

export const compare = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.compareFunds(req.query.ids), 'Fund comparison retrieved successfully.');
});

export const create = asyncHandler(async (req, res) => {
  const fund = await service.createFund(req.user, req.body);
  await recordAudit({ actorId: req.user.id, action: 'FUND_CREATE', targetType: 'Fund', targetId: fund.id, req });
  sendSuccess(res, fund, 'Fund created successfully.', 201);
});

export const update = asyncHandler(async (req, res) => {
  const fund = await service.updateFund(req.user, req.params.id, req.body);
  await recordAudit({
    actorId: req.user.id,
    action: 'FUND_UPDATE',
    targetType: 'Fund',
    targetId: fund.id,
    metadata: { fields: Object.keys(req.body) },
    req,
  });
  sendSuccess(res, fund, 'Fund updated successfully.');
});

export const addNav = asyncHandler(async (req, res) => {
  const point = await service.addNavPoint(req.user, req.params.id, req.body);
  await recordAudit({
    actorId: req.user.id,
    action: 'FUND_NAV_UPDATE',
    targetType: 'Fund',
    targetId: req.params.id,
    metadata: { navDate: point.navDate, nav: String(point.nav) },
    req,
  });
  sendSuccess(res, point, 'NAV point saved successfully.', 201);
});

export const watchlist = asyncHandler(async (req, res) => {
  sendSuccess(res, await service.getWatchlist(req.user.id), 'Watchlist retrieved successfully.');
});

export const addWatch = asyncHandler(async (req, res) => {
  const row = await service.addToWatchlist(req.user.id, req.body.fundId);
  sendSuccess(res, row, 'Fund added to watchlist.', 201);
});

export const removeWatch = asyncHandler(async (req, res) => {
  await service.removeFromWatchlist(req.user.id, req.params.fundId);
  sendSuccess(res, {}, 'Fund removed from watchlist.');
});
