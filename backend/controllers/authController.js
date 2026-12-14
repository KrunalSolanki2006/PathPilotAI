import { asyncHandler, ApiError } from '../utils/apiError.js';
import {
  signupSchema,
  signinSchema,
  forgotPasswordSchema,
} from '../validators/authValidator.js';
import {
  registerStudent,
  authenticateUser,
  setAuthCookie,
  clearAuthCookie,
  sanitizeUser,
} from '../services/authService.js';
import User from '../models/User.js';

const validateWithZod = (schema, payload) => {
  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    throw new ApiError(400, details[0]?.message || 'Invalid input data', details);
  }
  return parsed.data;
};

export const signup = asyncHandler(async (req, res) => {
  const data = validateWithZod(signupSchema, req.body);
  const { user, token } = await registerStudent(data);

  setAuthCookie(res, token);

  res.status(201).json({
    success: true,
    message: 'Account created successfully! Welcome to PathPilot AI.',
    data: { user },
  });
});

export const signin = asyncHandler(async (req, res) => {
  const data = validateWithZod(signinSchema, req.body);
  const { user, token } = await authenticateUser(data);

  setAuthCookie(res, token);

  res.status(200).json({
    success: true,
    message: 'Signed in successfully.',
    data: { user },
  });
});

export const adminSignin = asyncHandler(async (req, res) => {
  const data = validateWithZod(signinSchema, req.body);
  const { user, token } = await authenticateUser({
    ...data,
    requiredRole: 'admin',
  });

  setAuthCookie(res, token);

  res.status(200).json({
    success: true,
    message: 'Admin signed in successfully.',
    data: { user },
  });
});

export const signout = asyncHandler(async (req, res) => {
  clearAuthCookie(res);
  res.status(200).json({
    success: true,
    message: 'Signed out successfully.',
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: sanitizeUser(req.user) },
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = validateWithZod(forgotPasswordSchema, req.body);
  // Check existence without leaking account status
  await User.exists({ email });

  res.status(200).json({
    success: true,
    message:
      'If an account with that email exists, password reset instructions have been queued. Please check your inbox or contact support if you need immediate assistance.',
  });
});
