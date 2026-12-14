import jwt from 'jsonwebtoken';
import config from '../config/env.js';
import User from '../models/User.js';
import { ApiError, asyncHandler } from '../utils/apiError.js';

export const COOKIE_NAME = 'pathpilot_token';

export const protect = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.[COOKIE_NAME];

  if (!token) {
    throw new ApiError(401, 'Authentication required. Please sign in.');
  }

  const decoded = jwt.verify(token, config.jwtSecret);
  const user = await User.findById(decoded.id).select('-passwordHash');

  if (!user) {
    throw new ApiError(401, 'User account no longer exists.');
  }

  if (user.status !== 'active') {
    throw new ApiError(403, 'Your account is not active. Please contact support.');
  }

  req.user = user;
  next();
});

export const authorizeRoles = (...allowedRoles) => (req, res, next) => {
  if (!req.user || !allowedRoles.includes(req.user.role)) {
    return next(new ApiError(403, 'You do not have permission to perform this action.'));
  }
  return next();
};
