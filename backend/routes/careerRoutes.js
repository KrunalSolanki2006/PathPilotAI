import { Router } from 'express';
import {
  getCareers,
  getCareerById,
  getCareerRecommendations,
  getMarketInsights,
  selectTargetCareer,
  getCareerSkillResources,
} from '../controllers/careerController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect, authorizeRoles('student'));

router.get('/', getCareers);
router.post('/recommendations', getCareerRecommendations);
router.get('/:careerId', getCareerById);
router.get('/:careerId/market-insights', getMarketInsights);
router.get('/:careerId/skills/resources', getCareerSkillResources);
router.post('/:careerId/select', selectTargetCareer);

export default router;
