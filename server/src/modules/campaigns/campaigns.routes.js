import { Router } from 'express';
import validate from '../../middleware/validate.js';
import { authenticate, authorize, optionalAuth } from '../../middleware/auth.js';
import { upload } from '../../middleware/upload.js';
import { uploadLimiter } from '../../middleware/rateLimit.js';
import { uploadForCampaign } from '../documents/documents.controller.js';
import { createContribution } from '../contributions/contributions.controller.js';
import { createContributionSchema } from '../contributions/contributions.validator.js';
import * as controller from './campaigns.controller.js';
import * as schema from './campaigns.validator.js';

const router = Router();

router.get('/', optionalAuth, validate({ query: schema.listCampaignsQuerySchema }), controller.list);
router.get('/meta/categories', controller.categories);
router.get('/me', authenticate, authorize('ORGANIZER', 'ADMIN'), controller.mine);
router.get('/:id', optionalAuth, validate({ params: schema.campaignIdSchema }), controller.detail);

router.post('/', authenticate, authorize('ORGANIZER'), validate({ body: schema.createCampaignSchema }), controller.create);
router.patch('/:id', authenticate, validate({ params: schema.campaignIdSchema, body: schema.updateCampaignSchema }), controller.update);
router.post('/:id/submit', authenticate, validate({ params: schema.campaignIdSchema }), controller.submit);
router.patch(
  '/:id/review',
  authenticate,
  authorize('ADMIN'),
  validate({ params: schema.campaignIdSchema, body: schema.reviewCampaignSchema }),
  controller.review,
);
router.post('/:id/updates', authenticate, validate({ params: schema.campaignIdSchema, body: schema.updatePostSchema }), controller.addUpdate);
router.post(
  '/:id/documents',
  authenticate,
  authorize('ORGANIZER', 'ADMIN'),
  uploadLimiter,
  upload.single('file'),
  validate({ params: schema.campaignIdSchema }),
  uploadForCampaign,
);
router.post(
  '/:id/contributions',
  authenticate,
  authorize('INVESTOR'),
  validate({ params: schema.campaignIdSchema, body: createContributionSchema }),
  createContribution,
);

export default router;
