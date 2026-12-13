import { Router } from 'express';
import validate from '../../middleware/validate.js';
import { authenticate } from '../../middleware/auth.js';
import { aiLimiter } from '../../middleware/rateLimit.js';
import * as controller from './ai.controller.js';

const router = Router();

router.post('/public-chat', aiLimiter, validate({ body: controller.chatSchema }), controller.publicChat);

router.use(authenticate);
router.post('/chat', aiLimiter, validate({ body: controller.chatSchema }), controller.chat);
router.get('/sessions', controller.sessions);
router.get('/sessions/:id', controller.session);

export default router;
