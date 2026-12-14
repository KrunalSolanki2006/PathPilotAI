import { Router } from 'express';
import { getSummary } from '../controllers/dashboardController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect, authorizeRoles('student'));

router.get('/summary', getSummary);

export default router;
