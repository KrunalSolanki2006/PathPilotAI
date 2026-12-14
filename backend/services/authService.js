import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import config from '../config/env.js';
import User from '../models/User.js';
import StudentProfile from '../models/StudentProfile.js';
import { ApiError } from '../utils/apiError.js';
import { COOKIE_NAME } from '../middleware/authMiddleware.js';

const SALT_ROUNDS = 12;

export const getCookieOptions = () => {
  const isProd = config.nodeEnv === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  };
};

export const generateToken = (user) =>
  jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
    },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );

export const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  status: user.status,
  createdAt: user.createdAt,
});

export const registerStudent = async ({ name, email, password }) => {
  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await User.create({
    name,
    email,
    passwordHash,
    role: 'student',
    status: 'active',
  });

  await StudentProfile.create({
    userId: user._id,
  });

  const token = generateToken(user);
  return { user: sanitizeUser(user), token };
};

export const authenticateUser = async ({ email, password, requiredRole = null }) => {
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (requiredRole && user.role !== requiredRole) {
    throw new ApiError(403, 'Access denied for this account role.');
  }

  if (user.status !== 'active') {
    throw new ApiError(403, 'Your account is not active. Please contact support.');
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  user.lastActiveAt = new Date();
  await user.save();

  const token = generateToken(user);
  return { user: sanitizeUser(user), token };
};

export const setAuthCookie = (res, token) => {
  res.cookie(COOKIE_NAME, token, getCookieOptions());
};

export const clearAuthCookie = (res) => {
  const opts = getCookieOptions();
  res.clearCookie(COOKIE_NAME, {
    httpOnly: opts.httpOnly,
    secure: opts.secure,
    sameSite: opts.sameSite,
    path: opts.path,
  });
};
