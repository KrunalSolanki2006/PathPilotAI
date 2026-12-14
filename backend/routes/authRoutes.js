import { Router } from 'express';
import {
  signup,
  signin,
  adminSignin,
  signout,
  getMe,
  forgotPassword,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authRateLimiter } from '../middleware/rateLimitMiddleware.js';

const router = Router();

router.post('/signup', authRateLimiter, signup);
router.post('/signin', authRateLimiter, signin);
router.post('/admin/signin', authRateLimiter, adminSignin);
router.post('/signout', signout);
router.post('/forgot-password', authRateLimiter, forgotPassword);
router.get('/me', protect, getMe);

export default router;
