import { Router } from 'express';
import {
  getDomains,
  getSubjectsByDomain,
  getChaptersBySubject,
  getTopicsByChapter,
  getTopicById,
  getResources,
  getChapterResources,
  getSubjectResources,
  getDomainResources,
  searchLearning,
  bookmarkTopic,
  completeTopic,
} from '../controllers/learningController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect, authorizeRoles('student'));

router.get('/domains', getDomains);
router.get('/domains/:domainId/subjects', getSubjectsByDomain);
router.get('/domains/:domainId/resources', getDomainResources);
router.get('/subjects/:subjectId/chapters', getChaptersBySubject);
router.get('/subjects/:subjectId/resources', getSubjectResources);
router.get('/chapters/:chapterId/topics', getTopicsByChapter);
router.get('/chapters/:chapterId/resources', getChapterResources);
router.get('/topics/:topicId', getTopicById);
router.post('/topics/:topicId/bookmark', bookmarkTopic);
router.post('/topics/:topicId/complete', completeTopic);
router.get('/resources', getResources);
router.get('/search', searchLearning);

export default router;
