import { Router } from 'express';
import validate from '../../middleware/validate.js';
import * as controller from './public.controller.js';

const router = Router();

router.get('/overview', controller.overview);
router.get('/amcs', controller.amcs);
router.get('/amcs/:id', controller.amcDetail);
router.post('/newsletter', validate({ body: controller.newsletterSchema }), controller.subscribe);

export default router;
