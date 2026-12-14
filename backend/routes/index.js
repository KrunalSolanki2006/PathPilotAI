import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import authRoutes from './authRoutes.js';
import profileRoutes from './profileRoutes.js';
import learningRoutes from './learningRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import careerRoutes from './careerRoutes.js';
import skillGapRoutes from './skillGapRoutes.js';
import roadmapRoutes from './roadmapRoutes.js';
import progressRoutes from './progressRoutes.js';
import mentorRoutes from './mentorRoutes.js';
import questionRoutes from './questionRoutes.js';
import assessmentRoutes from './assessmentRoutes.js';
import interviewRoutes from './interviewRoutes.js';
import voiceRoutes from './voiceRoutes.js';
import feedbackRoutes from './feedbackRoutes.js';
import adminRoutes from './adminRoutes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);
router.use('/learning', learningRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/careers', careerRoutes);
router.use('/skill-gap', skillGapRoutes);
router.use('/roadmaps', roadmapRoutes);
router.use('/progress', progressRoutes);
router.use('/mentor', mentorRoutes);
router.use('/questions', questionRoutes);
router.use('/assessments', assessmentRoutes);
router.use('/interviews', interviewRoutes);
router.use('/voice', voiceRoutes);
router.use('/feedback', feedbackRoutes);
router.use('/admin', adminRoutes);

export default router;
