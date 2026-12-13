import { Router } from 'express';
import validate from '../middleware/validate.js';
import { authenticate, authorize } from '../middleware/auth.js';
import * as portfolio from '../modules/portfolio/portfolio.controller.js';
import * as contributions from '../modules/contributions/contributions.controller.js';
import * as campaigns from '../modules/campaigns/campaigns.controller.js';
import * as complaints from '../modules/complaints/complaints.controller.js';
import * as notifications from '../modules/users/notifications.controller.js';
import { createInvestmentSchema, investmentIdSchema } from '../modules/portfolio/investments.validator.js';

const router = Router();
router.use(authenticate);

// Portfolio and investment requests (investor data, always owner-scoped)
router.get('/portfolio', portfolio.getPortfolio);
router.get('/portfolio/report', portfolio.report);
router.get('/transactions', portfolio.transactions);

router.post('/investments', authorize('INVESTOR'), validate({ body: createInvestmentSchema }), portfolio.createRequest);
router.get('/investments', portfolio.myRequests);
router.patch('/investments/:id/cancel', validate({ params: investmentIdSchema }), portfolio.cancel);

router.get('/contributions', contributions.mine);
router.get('/campaigns', authorize('ORGANIZER', 'ADMIN'), campaigns.mine);

router.get('/notifications', notifications.list);
router.patch('/notifications/read-all', notifications.markAllRead);
router.patch('/notifications/:id/read', notifications.markRead);

router.post('/complaints', validate({ body: complaints.createComplaintSchema }), complaints.create);
router.get('/complaints', complaints.mine);

export default router;
