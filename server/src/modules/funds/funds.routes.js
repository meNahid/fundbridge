import { Router } from 'express';
import validate from '../../middleware/validate.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import { upload } from '../../middleware/upload.js';
import { uploadLimiter } from '../../middleware/rateLimit.js';
import { uploadForFund } from '../documents/documents.controller.js';
import * as controller from './funds.controller.js';
import * as schema from './funds.validator.js';

const router = Router();

// Static paths first so they are not captured by /:id
router.get('/', validate({ query: schema.listFundsQuerySchema }), controller.list);
router.get('/meta/filters', controller.filters);
router.get('/compare', validate({ query: schema.compareQuerySchema }), controller.compare);

// Personal watchlist (must stay above /:id)
router.get('/me/watchlist', authenticate, controller.watchlist);
router.post('/me/watchlist', authenticate, validate({ body: schema.watchlistBodySchema }), controller.addWatch);
router.delete('/me/watchlist/:fundId', authenticate, controller.removeWatch);

router.get('/:id', validate({ params: schema.idParamSchema }), controller.detail);
router.get('/:id/nav', validate({ params: schema.idParamSchema, query: schema.navRangeQuerySchema }), controller.navHistory);

router.post('/', authenticate, authorize('ADMIN', 'FUND_MANAGER'), validate({ body: schema.createFundSchema }), controller.create);
router.patch(
  '/:id',
  authenticate,
  authorize('ADMIN', 'FUND_MANAGER'),
  validate({ params: schema.idParamSchema, body: schema.updateFundSchema }),
  controller.update,
);
router.post(
  '/:id/nav',
  authenticate,
  authorize('ADMIN', 'FUND_MANAGER'),
  validate({ params: schema.idParamSchema, body: schema.navPointSchema }),
  controller.addNav,
);
router.post(
  '/:id/documents',
  authenticate,
  authorize('ADMIN', 'FUND_MANAGER'),
  uploadLimiter,
  upload.single('file'),
  validate({ params: schema.idParamSchema }),
  uploadForFund,
);

export default router;
