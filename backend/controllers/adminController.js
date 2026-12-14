import { asyncHandler } from '../utils/apiError.js';
import { getDbStatus } from '../config/db.js';
import {
  listAdminStudents,
  getAdminStudentProfile,
  updateAdminStudentStatus,
  getAdminStudentLearningSummary,
  getAdminStudentInterviewSummary,
  getAdminStudentActivity,
} from '../services/adminStudentService.js';
import { sanitizeUser } from '../services/authService.js';
import Domain from '../models/Domain.js';
import Subject from '../models/Subject.js';
import Chapter from '../models/Chapter.js';
import Topic from '../models/Topic.js';
import Career from '../models/Career.js';
import {
  getComprehensiveAdminAnalytics,
  listAdminFeedback,
  updateAdminFeedback,
} from '../services/adminAnalyticsService.js';
import {
  runChapterYouTubeDiscovery,
  getResourceCoverageStats,
  getApiUsageSummary,
} from '../services/youtube/youtubePipelineService.js';
import { getVideoMetadata } from '../services/youtube/youtubeMetadataService.js';
import { setResourceApprovalStatus } from '../services/youtube/resourceStorageService.js';
import { refreshStaleYouTubeResources } from '../services/youtube/resourceRefreshService.js';
import {
  getCmsOverviewStats,
  globalCmsSearch,
  duplicateQuestionById,
  bulkQuestionAction,
  bulkResourceAction,
  logContentAction,
} from '../services/adminCmsService.js';
import {
  adminListQuestionsFiltered,
  adminGetQuestionById,
  adminCreateValidatedQuestion,
  adminUpdateQuestionStatus,
  generateValidatedAiQuestions,
  listAdminAssessments,
  createAdminAssessment,
  updateAdminAssessment,
  updateAdminAssessmentStatus,
  updateInterviewTemplateStatus,
  listAdminInterviewHistory,
  getAdminInterviewReportById,
} from '../services/adminQuestionService.js';
import {
  listAdminCareers,
  getAdminCareerById,
  createAdminCareer,
  updateAdminCareer,
  updateAdminCareerStatus,
  getCareerSkillsConfig,
  updateCareerSkillsConfig,
  getAdminIndustryOverview,
  getAdminIndustryJobs,
  triggerAdminIndustryRefresh,
  getAdminIndustryRefreshHistory,
} from '../services/adminCareerService.js';
import {
  getKnowledgeBaseOverview,
  listAdminResourcesFiltered,
  createValidatedResource,
  updateValidatedResource,
  updateResourceStatus,
  listAdminRoadmapTemplates,
  getAdminRoadmapTemplateById,
  createAdminRoadmapTemplate,
  updateAdminRoadmapTemplate,
  updateRoadmapTemplateStatus,
} from '../services/adminKnowledgeService.js';
import {
  getAdminOverview,
  getAdminActivityFeed,
  createDomain,
  updateDomain,
  deleteDomain,
  createSubject,
  updateSubject,
  deleteSubject,
  createChapter,
  updateChapter,
  deleteChapter,
  createTopic,
  updateTopic,
  deleteTopic,
  createCareer,
  updateCareer,
  deleteCareer,
  listSkills,
  createSkill,
  updateSkill,
  deleteSkill,
  listCareerRequirements,
  upsertCareerRequirement,
  deleteCareerRequirement,
  listIndustrySnapshots,
  refreshIndustryDataForCareer,
  adminListQuestions,
  adminCreateQuestion,
  adminUpdateQuestion,
  adminDeleteQuestion,
  generateAiQuestionDraft,
  adminListResources,
  adminCreateResource,
  adminUpdateResource,
  adminDeleteResource,
  listRoadmapTemplates,
  createRoadmapTemplate,
  updateRoadmapTemplate,
  deleteRoadmapTemplate,
  listInterviewTemplates,
  createInterviewTemplate,
  updateInterviewTemplate,
  deleteInterviewTemplate,
  getAdminAnalytics,
} from '../services/adminService.js';

export const getAdminMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: sanitizeUser(req.user) },
  });
});

export const getAdminHealth = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    service: 'PathPilot AI Admin API',
    timestamp: new Date().toISOString(),
    database: getDbStatus(),
  });
});

export const getActivity = asyncHandler(async (req, res) => {
  const data = await getAdminActivityFeed(req.query.limit);
  res.status(200).json({ success: true, data });
});

export const overview = asyncHandler(async (req, res) => {
  const data = await getAdminOverview();
  res.status(200).json({ success: true, data });
});

export const getStudents = asyncHandler(async (req, res) => {
  const data = await listAdminStudents(req.query);
  res.status(200).json({ success: true, data });
});

export const getStudent = asyncHandler(async (req, res) => {
  const data = await getAdminStudentProfile(req.user._id, req.params.studentId);
  res.status(200).json({ success: true, data });
});

export const patchStudentStatus = asyncHandler(async (req, res) => {
  const student = await updateAdminStudentStatus(req.user._id, req.params.studentId, req.body);
  res.status(200).json({
    success: true,
    message:
      student.status === 'suspended'
        ? 'Student account suspended.'
        : 'Student account reactivated.',
    data: { student },
  });
});

export const getStudentLearningSummary = asyncHandler(async (req, res) => {
  const data = await getAdminStudentLearningSummary(req.params.studentId);
  res.status(200).json({ success: true, data });
});

export const getStudentInterviewSummary = asyncHandler(async (req, res) => {
  const data = await getAdminStudentInterviewSummary(req.params.studentId);
  res.status(200).json({ success: true, data });
});

export const getStudentActivity = asyncHandler(async (req, res) => {
  const data = await getAdminStudentActivity(req.params.studentId);
  res.status(200).json({ success: true, data });
});

// Knowledge Base
export const getKnowledgeBase = asyncHandler(async (req, res) => {
  const data = await getKnowledgeBaseOverview(req.query);
  res.status(200).json({ success: true, data });
});

export const getDomains = asyncHandler(async (req, res) => {
  const domains = await Domain.find().sort({ order: 1, name: 1 }).lean();
  res.status(200).json({ success: true, data: { domains } });
});
export const postDomain = asyncHandler(async (req, res) => {
  const domain = await createDomain(req.body);
  res.status(201).json({ success: true, data: { domain } });
});
export const putDomain = asyncHandler(async (req, res) => {
  const domain = await updateDomain(req.params.id, req.body);
  res.status(200).json({ success: true, data: { domain } });
});
export const removeDomain = asyncHandler(async (req, res) => {
  await deleteDomain(req.params.id);
  res.status(200).json({ success: true, message: 'Domain deleted.' });
});

export const getSubjects = asyncHandler(async (req, res) => {
  const filter = req.query.domainId ? { domainId: req.query.domainId } : {};
  const subjects = await Subject.find(filter).populate('domainId', 'name').sort({ order: 1, name: 1 }).lean();
  res.status(200).json({ success: true, data: { subjects } });
});
export const postSubject = asyncHandler(async (req, res) => {
  const subject = await createSubject(req.body);
  res.status(201).json({ success: true, data: { subject } });
});
export const putSubject = asyncHandler(async (req, res) => {
  const subject = await updateSubject(req.params.id, req.body);
  res.status(200).json({ success: true, data: { subject } });
});
export const removeSubject = asyncHandler(async (req, res) => {
  await deleteSubject(req.params.id);
  res.status(200).json({ success: true, message: 'Subject deleted.' });
});

export const getChapters = asyncHandler(async (req, res) => {
  const filter = req.query.subjectId ? { subjectId: req.query.subjectId } : {};
  const chapters = await Chapter.find(filter).populate('subjectId', 'name').sort({ order: 1, title: 1 }).lean();
  res.status(200).json({ success: true, data: { chapters } });
});
export const postChapter = asyncHandler(async (req, res) => {
  const chapter = await createChapter(req.body);
  res.status(201).json({ success: true, data: { chapter } });
});
export const putChapter = asyncHandler(async (req, res) => {
  const chapter = await updateChapter(req.params.id, req.body);
  res.status(200).json({ success: true, data: { chapter } });
});
export const removeChapter = asyncHandler(async (req, res) => {
  await deleteChapter(req.params.id);
  res.status(200).json({ success: true, message: 'Chapter deleted.' });
});

export const getTopics = asyncHandler(async (req, res) => {
  const filter = req.query.chapterId ? { chapterId: req.query.chapterId } : {};
  const topics = await Topic.find(filter).populate('chapterId', 'title').sort({ order: 1, title: 1 }).lean();
  res.status(200).json({ success: true, data: { topics } });
});
export const postTopic = asyncHandler(async (req, res) => {
  const topic = await createTopic(req.body);
  res.status(201).json({ success: true, data: { topic } });
});
export const putTopic = asyncHandler(async (req, res) => {
  const topic = await updateTopic(req.params.id, req.body);
  res.status(200).json({ success: true, data: { topic } });
});
export const removeTopic = asyncHandler(async (req, res) => {
  await deleteTopic(req.params.id);
  res.status(200).json({ success: true, message: 'Topic deleted.' });
});

// Careers, Skills & Requirements
export const getCareers = asyncHandler(async (req, res) => {
  const careers = await listAdminCareers(req.query);
  res.status(200).json({ success: true, data: { careers } });
});
export const getCareer = asyncHandler(async (req, res) => {
  const career = await getAdminCareerById(req.params.id);
  res.status(200).json({ success: true, data: { career } });
});
export const postCareer = asyncHandler(async (req, res) => {
  const career = await createAdminCareer(req.body);
  res.status(201).json({ success: true, data: { career } });
});
export const putCareer = asyncHandler(async (req, res) => {
  const career = await updateAdminCareer(req.params.id, req.body);
  res.status(200).json({ success: true, data: { career } });
});
export const patchCareerStatus = asyncHandler(async (req, res) => {
  const career = await updateAdminCareerStatus(req.params.id, req.body.status);
  res.status(200).json({ success: true, data: { career } });
});
export const getCareerSkills = asyncHandler(async (req, res) => {
  const career = await getCareerSkillsConfig(req.params.id);
  res.status(200).json({ success: true, data: { career } });
});
export const putCareerSkills = asyncHandler(async (req, res) => {
  const career = await updateCareerSkillsConfig(req.params.id, req.body);
  res.status(200).json({
    success: true,
    message: 'Career skill requirements updated.',
    data: { career },
  });
});
export const removeCareer = asyncHandler(async (req, res) => {
  await deleteCareer(req.params.id);
  res.status(200).json({ success: true, message: 'Career deleted.' });
});

export const getSkills = asyncHandler(async (req, res) => {
  const skills = await listSkills();
  res.status(200).json({ success: true, data: { skills } });
});
export const postSkill = asyncHandler(async (req, res) => {
  const skill = await createSkill(req.body);
  res.status(201).json({ success: true, data: { skill } });
});
export const putSkill = asyncHandler(async (req, res) => {
  const skill = await updateSkill(req.params.id, req.body);
  res.status(200).json({ success: true, data: { skill } });
});
export const removeSkill = asyncHandler(async (req, res) => {
  await deleteSkill(req.params.id);
  res.status(200).json({ success: true, message: 'Skill deleted.' });
});

export const getRequirements = asyncHandler(async (req, res) => {
  const requirements = await listCareerRequirements();
  res.status(200).json({ success: true, data: { requirements } });
});
export const postRequirement = asyncHandler(async (req, res) => {
  const requirement = await upsertCareerRequirement(req.body);
  res.status(201).json({ success: true, data: { requirement } });
});
export const removeRequirement = asyncHandler(async (req, res) => {
  await deleteCareerRequirement(req.params.id);
  res.status(200).json({ success: true, message: 'Career requirement deleted.' });
});

// Industry Intelligence
export const getIndustryIntelligence = asyncHandler(async (req, res) => {
  const snapshots = await listIndustrySnapshots();
  res.status(200).json({ success: true, data: { snapshots } });
});
export const refreshIndustryIntelligence = asyncHandler(async (req, res) => {
  const data = await triggerAdminIndustryRefresh(req.body);
  res.status(200).json({ success: true, message: data.message, data });
});
export const industryOverview = asyncHandler(async (req, res) => {
  const data = await getAdminIndustryOverview();
  res.status(200).json({ success: true, data });
});
export const industryJobs = asyncHandler(async (req, res) => {
  const jobs = await getAdminIndustryJobs(req.query);
  res.status(200).json({ success: true, data: { jobs } });
});
export const industryRefreshHistory = asyncHandler(async (req, res) => {
  const history = await getAdminIndustryRefreshHistory();
  res.status(200).json({ success: true, data: { history } });
});

// Questions
export const getQuestions = asyncHandler(async (req, res) => {
  const questions = await adminListQuestionsFiltered(req.query);
  res.status(200).json({ success: true, data: { questions } });
});
export const getQuestion = asyncHandler(async (req, res) => {
  const question = await adminGetQuestionById(req.params.id);
  res.status(200).json({ success: true, data: { question } });
});
export const postQuestion = asyncHandler(async (req, res) => {
  const question = await adminCreateValidatedQuestion(req.body);
  res.status(201).json({ success: true, data: { question } });
});
export const putQuestion = asyncHandler(async (req, res) => {
  const question = await adminUpdateQuestion(req.params.id, req.body);
  res.status(200).json({ success: true, data: { question } });
});
export const patchQuestionStatus = asyncHandler(async (req, res) => {
  const question = await adminUpdateQuestionStatus(req.params.id, req.body.status);
  res.status(200).json({ success: true, data: { question } });
});
export const removeQuestion = asyncHandler(async (req, res) => {
  await adminDeleteQuestion(req.params.id);
  res.status(200).json({ success: true, message: 'Question deleted or archived.' });
});
export const postAiQuestionDraft = asyncHandler(async (req, res) => {
  const result = await generateValidatedAiQuestions(req.body);
  res.status(201).json({
    success: true,
    message: `Generated ${result.created.length} AI draft question(s)${
      result.skippedDuplicates ? ` (${result.skippedDuplicates} duplicate skipped)` : ''
    }. Review and verify before publishing.`,
    data: result,
  });
});

// Assessments
export const getAssessments = asyncHandler(async (req, res) => {
  const assessments = await listAdminAssessments();
  res.status(200).json({ success: true, data: { assessments } });
});
export const postAssessment = asyncHandler(async (req, res) => {
  const assessment = await createAdminAssessment(req.body);
  res.status(201).json({ success: true, data: { assessment } });
});
export const putAssessment = asyncHandler(async (req, res) => {
  const assessment = await updateAdminAssessment(req.params.id, req.body);
  res.status(200).json({ success: true, data: { assessment } });
});
export const patchAssessmentStatus = asyncHandler(async (req, res) => {
  const assessment = await updateAdminAssessmentStatus(req.params.id, req.body.status);
  res.status(200).json({ success: true, data: { assessment } });
});

// Resources & Roadmap Templates
export const getResources = asyncHandler(async (req, res) => {
  const resources = await listAdminResourcesFiltered(req.query);
  res.status(200).json({ success: true, data: { resources } });
});
export const postResource = asyncHandler(async (req, res) => {
  const resource = await createValidatedResource(req.body);
  res.status(201).json({ success: true, data: { resource } });
});
export const putResource = asyncHandler(async (req, res) => {
  const resource = await updateValidatedResource(req.params.id, req.body);
  res.status(200).json({ success: true, data: { resource } });
});
export const patchResourceStatus = asyncHandler(async (req, res) => {
  const resource = await updateResourceStatus(req.params.id, req.body.status);
  res.status(200).json({ success: true, data: { resource } });
});
export const removeResource = asyncHandler(async (req, res) => {
  await adminDeleteResource(req.params.id);
  res.status(200).json({ success: true, message: 'Resource deleted.' });
});

export const discoverYouTubeForChapter = asyncHandler(async (req, res) => {
  const { chapterId, query, forceRefresh, autoApproveThreshold } = req.body;
  const data = await runChapterYouTubeDiscovery({
    chapterId,
    customQuery: query || '',
    forceRefresh: Boolean(forceRefresh),
    autoApproveThreshold:
      typeof autoApproveThreshold === 'number' ? autoApproveThreshold : null,
  });
  res.status(200).json({
    success: true,
    message: `Discovered ${data.discoveredCount} candidates and shortlisted ${data.shortlistedCount} videos.`,
    data,
  });
});

export const getYouTubeVideoDetails = asyncHandler(async (req, res) => {
  const data = await getVideoMetadata({
    videoId: req.query.videoId,
    forceRefresh: req.query.refresh === 'true',
  });
  res.status(200).json({ success: true, data });
});

export const approveResource = asyncHandler(async (req, res) => {
  const resource = await setResourceApprovalStatus(req.params.id, 'approved', {
    adminId: req.user._id,
  });
  await logContentAction({
    adminId: req.user._id,
    module: 'resource',
    action: 'approved',
    targetId: resource._id,
    targetTitle: resource.title,
  });
  res.status(200).json({ success: true, message: 'Resource approved.', data: { resource } });
});

export const rejectResource = asyncHandler(async (req, res) => {
  const reason = req.body?.reason || '';
  const resource = await setResourceApprovalStatus(req.params.id, 'rejected', {
    reason,
    adminId: req.user._id,
  });
  await logContentAction({
    adminId: req.user._id,
    module: 'resource',
    action: 'rejected',
    targetId: resource._id,
    targetTitle: resource.title,
    reason,
  });
  res.status(200).json({ success: true, message: 'Resource rejected.', data: { resource } });
});

export const archiveResource = asyncHandler(async (req, res) => {
  const resource = await setResourceApprovalStatus(req.params.id, 'archived', {
    adminId: req.user._id,
  });
  await logContentAction({
    adminId: req.user._id,
    module: 'resource',
    action: 'archived',
    targetId: resource._id,
    targetTitle: resource.title,
  });
  res.status(200).json({ success: true, message: 'Resource archived.', data: { resource } });
});

export const restoreResource = asyncHandler(async (req, res) => {
  const resource = await setResourceApprovalStatus(req.params.id, 'approved', {
    reason: 'Restored from archive',
    adminId: req.user._id,
  });
  await logContentAction({
    adminId: req.user._id,
    module: 'resource',
    action: 'restored',
    targetId: resource._id,
    targetTitle: resource.title,
  });
  res.status(200).json({ success: true, message: 'Resource restored.', data: { resource } });
});

export const postBulkResourceAction = asyncHandler(async (req, res) => {
  const data = await bulkResourceAction(req.body, req.user._id);
  res.status(200).json({
    success: true,
    message: `Updated ${data.modifiedCount} resource(s).`,
    data,
  });
});

export const getCmsOverview = asyncHandler(async (req, res) => {
  const data = await getCmsOverviewStats();
  res.status(200).json({ success: true, data });
});

export const getCmsSearch = asyncHandler(async (req, res) => {
  const data = await globalCmsSearch(req.query.q);
  res.status(200).json({ success: true, data });
});

export const postDuplicateQuestion = asyncHandler(async (req, res) => {
  const question = await duplicateQuestionById(req.params.id, req.user._id);
  res.status(201).json({ success: true, message: 'Question duplicated.', data: { question } });
});

export const postBulkQuestionAction = asyncHandler(async (req, res) => {
  const data = await bulkQuestionAction(req.body, req.user._id);
  res.status(200).json({
    success: true,
    message: `Updated ${data.modifiedCount} question(s).`,
    data,
  });
});

export const refreshYouTubeResources = asyncHandler(async (req, res) => {
  const data = await refreshStaleYouTubeResources({
    limit: Number(req.body?.limit) || 10,
    resourceIds: Array.isArray(req.body?.resourceIds) ? req.body.resourceIds : [],
  });
  res.status(200).json({
    success: true,
    message: `Refreshed ${data.refreshedCount} YouTube resource(s).`,
    data,
  });
});

export const getResourcesCoverage = asyncHandler(async (req, res) => {
  const data = await getResourceCoverageStats();
  res.status(200).json({ success: true, data });
});

export const getResourcesApiUsage = asyncHandler(async (req, res) => {
  const data = await getApiUsageSummary();
  res.status(200).json({ success: true, data });
});

export const getRoadmapTemplates = asyncHandler(async (req, res) => {
  const templates = await listAdminRoadmapTemplates();
  res.status(200).json({ success: true, data: { templates } });
});
export const getRoadmapTemplate = asyncHandler(async (req, res) => {
  const template = await getAdminRoadmapTemplateById(req.params.id);
  res.status(200).json({ success: true, data: { template } });
});
export const postRoadmapTemplate = asyncHandler(async (req, res) => {
  const template = await createAdminRoadmapTemplate(req.body);
  res.status(201).json({ success: true, data: { template } });
});
export const putRoadmapTemplate = asyncHandler(async (req, res) => {
  const template = await updateAdminRoadmapTemplate(req.params.id, req.body);
  res.status(200).json({ success: true, data: { template } });
});
export const patchRoadmapTemplateStatus = asyncHandler(async (req, res) => {
  const template = await updateRoadmapTemplateStatus(req.params.id, req.body.status);
  res.status(200).json({ success: true, data: { template } });
});
export const removeRoadmapTemplate = asyncHandler(async (req, res) => {
  await deleteRoadmapTemplate(req.params.id);
  res.status(200).json({ success: true, message: 'Roadmap template deleted.' });
});

// Interview Templates
export const getInterviewTemplates = asyncHandler(async (req, res) => {
  const templates = await listInterviewTemplates();
  res.status(200).json({ success: true, data: { templates } });
});
export const postInterviewTemplate = asyncHandler(async (req, res) => {
  const template = await createInterviewTemplate(req.body);
  res.status(201).json({ success: true, data: { template } });
});
export const putInterviewTemplate = asyncHandler(async (req, res) => {
  const template = await updateInterviewTemplate(req.params.id, req.body);
  res.status(200).json({ success: true, data: { template } });
});
export const patchInterviewTemplateStatus = asyncHandler(async (req, res) => {
  const template = await updateInterviewTemplateStatus(req.params.id, req.body.status);
  res.status(200).json({ success: true, data: { template } });
});
export const removeInterviewTemplate = asyncHandler(async (req, res) => {
  await deleteInterviewTemplate(req.params.id);
  res.status(200).json({ success: true, message: 'Interview template deleted.' });
});

export const getAdminInterviews = asyncHandler(async (req, res) => {
  const interviews = await listAdminInterviewHistory(req.query);
  res.status(200).json({ success: true, data: { interviews } });
});
export const getAdminInterviewReport = asyncHandler(async (req, res) => {
  const data = await getAdminInterviewReportById(req.params.id);
  res.status(200).json({ success: true, data });
});

// Analytics & Feedback
export const analytics = asyncHandler(async (req, res) => {
  const data = await getComprehensiveAdminAnalytics(req.query);
  res.status(200).json({ success: true, data });
});

export const getFeedback = asyncHandler(async (req, res) => {
  const feedback = await listAdminFeedback(req.query);
  res.status(200).json({ success: true, data: { feedback } });
});

export const patchFeedback = asyncHandler(async (req, res) => {
  const feedback = await updateAdminFeedback(req.user._id, req.params.id, req.body);
  res.status(200).json({
    success: true,
    message: 'Feedback updated.',
    data: { feedback },
  });
});
