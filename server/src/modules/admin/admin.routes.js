import { Router } from 'express';
import validate from '../../middleware/validate.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import * as controller from './admin.controller.js';
import * as investments from '../portfolio/portfolio.controller.js';
import { reviewInvestmentSchema, investmentIdSchema } from '../portfolio/investments.validator.js';
import * as complaints from '../complaints/complaints.controller.js';

const router = Router();

router.use(authenticate, authorize('ADMIN'));

router.get('/stats', controller.stats);

router.get('/users', validate({ query: controller.userQuerySchema }), controller.users);
router.patch('/users/:id/role', validate({ params: controller.idSchema, body: controller.roleSchema }), controller.changeRole);
router.patch('/users/:id/status', validate({ params: controller.idSchema, body: controller.statusSchema }), controller.changeStatus);

router.patch(
  '/users/:id/fund-manager',
  validate({ params: controller.idSchema, body: controller.fundManagerAssignSchema }),
  controller.assignFundManager,
);

router.get('/organizers', controller.organizers);
router.patch(
  '/organizers/:id/verify',
  validate({ params: controller.idSchema, body: controller.verifySchema }),
  controller.verifyOrganizer,
);

router.get('/audit-logs', validate({ query: controller.auditQuerySchema }), controller.auditLogs);
router.get('/campaigns', controller.reviewCampaigns);

router.get('/investments', investments.adminList);
router.patch(
  '/investments/:id',
  validate({ params: investmentIdSchema, body: reviewInvestmentSchema }),
  investments.adminDecide,
);

router.get('/complaints', complaints.all);
router.patch('/complaints/:id', validate({ params: controller.idSchema, body: complaints.resolveComplaintSchema }), complaints.resolve);

export default router;
