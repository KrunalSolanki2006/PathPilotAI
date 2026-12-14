import { Router } from 'express';
import { getProfile, updateProfile } from '../controllers/profileController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect, authorizeRoles('student'));

router.get('/', getProfile);
router.put('/', updateProfile);

export default router;
