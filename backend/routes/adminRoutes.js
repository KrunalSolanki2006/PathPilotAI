import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';
import * as ctrl from '../controllers/adminController.js';

const industryRefreshLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many SerpAPI refresh requests. Please wait before refreshing again.',
  },
});

const router = Router();

// Every admin endpoint strictly requires authenticated admin role
router.use(protect, authorizeRoles('admin'));

router.get('/me', ctrl.getAdminMe);
router.get('/health', ctrl.getAdminHealth);
router.get('/activity', ctrl.getActivity);
router.get('/overview', ctrl.overview);

router.get('/students', ctrl.getStudents);
router.get('/students/:studentId', ctrl.getStudent);
router.patch('/students/:studentId/status', ctrl.patchStudentStatus);
router.get('/students/:studentId/activity', ctrl.getStudentActivity);
router.get('/students/:studentId/learning-summary', ctrl.getStudentLearningSummary);
router.get('/students/:studentId/interview-summary', ctrl.getStudentInterviewSummary);

router.get('/knowledge-base', ctrl.getKnowledgeBase);

router.get('/domains', ctrl.getDomains);
router.post('/domains', ctrl.postDomain);
router.put('/domains/:id', ctrl.putDomain);
router.patch('/domains/:id', ctrl.putDomain);
router.delete('/domains/:id', ctrl.removeDomain);

router.get('/subjects', ctrl.getSubjects);
router.post('/subjects', ctrl.postSubject);
router.put('/subjects/:id', ctrl.putSubject);
router.patch('/subjects/:id', ctrl.putSubject);
router.delete('/subjects/:id', ctrl.removeSubject);

router.get('/chapters', ctrl.getChapters);
router.post('/chapters', ctrl.postChapter);
router.put('/chapters/:id', ctrl.putChapter);
router.patch('/chapters/:id', ctrl.putChapter);
router.delete('/chapters/:id', ctrl.removeChapter);

router.get('/topics', ctrl.getTopics);
router.post('/topics', ctrl.postTopic);
router.put('/topics/:id', ctrl.putTopic);
router.patch('/topics/:id', ctrl.putTopic);
router.delete('/topics/:id', ctrl.removeTopic);

router.get('/careers', ctrl.getCareers);
router.post('/careers', ctrl.postCareer);
router.get('/careers/:id', ctrl.getCareer);
router.put('/careers/:id', ctrl.putCareer);
router.patch('/careers/:id', ctrl.putCareer);
router.patch('/careers/:id/status', ctrl.patchCareerStatus);
router.get('/careers/:id/skills', ctrl.getCareerSkills);
router.put('/careers/:id/skills', ctrl.putCareerSkills);
router.delete('/careers/:id', ctrl.removeCareer);

router.get('/skills', ctrl.getSkills);
router.post('/skills', ctrl.postSkill);
router.put('/skills/:id', ctrl.putSkill);
router.delete('/skills/:id', ctrl.removeSkill);

router.get('/career-requirements', ctrl.getRequirements);
router.post('/career-requirements', ctrl.postRequirement);
router.delete('/career-requirements/:id', ctrl.removeRequirement);

router.get('/industry-intelligence', ctrl.getIndustryIntelligence);
router.post('/industry-intelligence/refresh', industryRefreshLimiter, ctrl.refreshIndustryIntelligence);

router.get('/industry/overview', ctrl.industryOverview);
router.get('/industry/jobs', ctrl.industryJobs);
router.post('/industry/refresh', industryRefreshLimiter, ctrl.refreshIndustryIntelligence);
router.get('/industry/refresh-history', ctrl.industryRefreshHistory);

router.get('/cms/overview', ctrl.getCmsOverview);
router.get('/cms/search', ctrl.getCmsSearch);

router.get('/questions', ctrl.getQuestions);
router.post('/questions', ctrl.postQuestion);
router.post('/questions/bulk-action', ctrl.postBulkQuestionAction);
router.post('/questions/:id/duplicate', ctrl.postDuplicateQuestion);
router.post('/questions/ai-draft', ctrl.postAiQuestionDraft);
router.post('/questions/generate', ctrl.postAiQuestionDraft);
router.get('/questions/:id', ctrl.getQuestion);
router.put('/questions/:id', ctrl.putQuestion);
router.patch('/questions/:id', ctrl.putQuestion);
router.patch('/questions/:id/status', ctrl.patchQuestionStatus);
router.delete('/questions/:id', ctrl.removeQuestion);

router.get('/assessments', ctrl.getAssessments);
router.post('/assessments', ctrl.postAssessment);
router.patch('/assessments/:id', ctrl.putAssessment);
router.patch('/assessments/:id/status', ctrl.patchAssessmentStatus);

router.get('/resources', ctrl.getResources);
router.get('/resources/coverage', ctrl.getResourcesCoverage);
router.get('/resources/api-usage', ctrl.getResourcesApiUsage);
router.post('/resources/youtube/discover', ctrl.discoverYouTubeForChapter);
router.get('/resources/youtube/video-details', ctrl.getYouTubeVideoDetails);
router.post('/resources/refresh', ctrl.refreshYouTubeResources);
router.post('/resources/bulk-action', ctrl.postBulkResourceAction);
router.post('/resources', ctrl.postResource);
router.put('/resources/:id', ctrl.putResource);
router.patch('/resources/:id', ctrl.putResource);
router.patch('/resources/:id/status', ctrl.patchResourceStatus);
router.patch('/resources/:id/approve', ctrl.approveResource);
router.patch('/resources/:id/reject', ctrl.rejectResource);
router.patch('/resources/:id/archive', ctrl.archiveResource);
router.patch('/resources/:id/restore', ctrl.restoreResource);
router.delete('/resources/:id', ctrl.removeResource);

router.get('/roadmaps', ctrl.getRoadmapTemplates);
router.post('/roadmaps', ctrl.postRoadmapTemplate);
router.get('/roadmaps/:id', ctrl.getRoadmapTemplate);
router.patch('/roadmaps/:id', ctrl.putRoadmapTemplate);
router.patch('/roadmaps/:id/status', ctrl.patchRoadmapTemplateStatus);
router.delete('/roadmaps/:id', ctrl.removeRoadmapTemplate);

router.get('/roadmap-templates', ctrl.getRoadmapTemplates);
router.post('/roadmap-templates', ctrl.postRoadmapTemplate);
router.put('/roadmap-templates/:id', ctrl.putRoadmapTemplate);
router.delete('/roadmap-templates/:id', ctrl.removeRoadmapTemplate);

router.get('/interview-templates', ctrl.getInterviewTemplates);
router.post('/interview-templates', ctrl.postInterviewTemplate);
router.put('/interview-templates/:id', ctrl.putInterviewTemplate);
router.patch('/interview-templates/:id', ctrl.putInterviewTemplate);
router.patch('/interview-templates/:id/status', ctrl.patchInterviewTemplateStatus);
router.delete('/interview-templates/:id', ctrl.removeInterviewTemplate);

router.get('/interviews', ctrl.getAdminInterviews);
router.get('/interviews/:id', ctrl.getAdminInterviewReport);
router.get('/interviews/:id/report', ctrl.getAdminInterviewReport);

router.get('/analytics', ctrl.analytics);
router.get('/feedback', ctrl.getFeedback);
router.patch('/feedback/:id', ctrl.patchFeedback);

export default router;
