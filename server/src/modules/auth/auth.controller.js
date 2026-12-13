import asyncHandler from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/response.js';
import { signToken } from '../../middleware/auth.js';
import { recordAudit } from '../../utils/audit.js';
import * as authService from './auth.service.js';

export const register = asyncHandler(async (req, res) => {
  const user = await authService.register(req.body);
  await recordAudit({
    actorId: user.id,
    action: 'USER_REGISTER',
    targetType: 'User',
    targetId: user.id,
    metadata: { role: user.role },
    req,
  });
  sendSuccess(
    res,
    { token: signToken(user), user: authService.toPublicUser(user) },
    'Account created successfully. All investments on FundBridge are simulated.',
    201,
  );
});

export const login = asyncHandler(async (req, res) => {
  const user = await authService.login(req.body);
  await recordAudit({ actorId: user.id, action: 'USER_LOGIN', targetType: 'User', targetId: user.id, req });
  sendSuccess(res, { token: signToken(user), user: authService.toPublicUser(user) }, 'Signed in successfully.');
});

export const me = asyncHandler(async (req, res) => {
  const user = await authService.getMe(req.user.id);
  sendSuccess(res, authService.toPublicUser(user), 'Profile retrieved successfully.');
});

export const updateMe = asyncHandler(async (req, res) => {
  const user = await authService.updateMe(req.user.id, req.body);
  sendSuccess(res, authService.toPublicUser(user), 'Profile updated successfully.');
});
