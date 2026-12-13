import { Router } from 'express';
import { z } from 'zod';
import validate from '../../middleware/validate.js';
import { authenticate, optionalAuth } from '../../middleware/auth.js';
import * as controller from './documents.controller.js';

const router = Router();

router.get('/:id/download', optionalAuth, validate({ params: z.object({ id: z.coerce.number().int().positive() }) }), controller.download);
router.delete('/:id', authenticate, validate({ params: z.object({ id: z.coerce.number().int().positive() }) }), controller.remove);

export default router;
