import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes.js';
import fundRoutes from '../modules/funds/funds.routes.js';
import campaignRoutes from '../modules/campaigns/campaigns.routes.js';
import aiRoutes from '../modules/ai/ai.routes.js';
import adminRoutes from '../modules/admin/admin.routes.js';
import documentRoutes from '../modules/documents/documents.routes.js';
import publicRoutes from '../modules/public/public.routes.js';
import meRoutes from './me.routes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, message: 'FundBridge API is running (academic prototype, simulated data only).', data: { uptime: process.uptime() } });
});

router.use('/public', publicRoutes);
router.use('/auth', authRoutes);
router.use('/funds', fundRoutes);
router.use('/campaigns', campaignRoutes);
router.use('/ai', aiRoutes);
router.use('/admin', adminRoutes);
router.use('/documents', documentRoutes);
router.use('/me', meRoutes);

export default router;
