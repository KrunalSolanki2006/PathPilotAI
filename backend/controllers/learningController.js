import { asyncHandler } from '../utils/apiError.js';
import {
  listDomains,
  listSubjectsByDomain,
  listChaptersBySubject,
  listTopicsByChapter,
  getTopicDetails,
  listLearningResources,
  listGroupedResources,
  searchLearningContent,
  toggleTopicBookmark,
  toggleTopicCompletion,
} from '../services/learningService.js';

export const getDomains = asyncHandler(async (req, res) => {
  const domains = await listDomains();
  res.status(200).json({ success: true, data: { domains } });
});

export const getSubjectsByDomain = asyncHandler(async (req, res) => {
  const data = await listSubjectsByDomain(req.params.domainId);
  res.status(200).json({ success: true, data });
});

export const getChaptersBySubject = asyncHandler(async (req, res) => {
  const data = await listChaptersBySubject(req.params.subjectId);
  res.status(200).json({ success: true, data });
});

export const getTopicsByChapter = asyncHandler(async (req, res) => {
  const data = await listTopicsByChapter(req.params.chapterId, req.user._id);
  res.status(200).json({ success: true, data });
});

export const getTopicById = asyncHandler(async (req, res) => {
  const data = await getTopicDetails(req.params.topicId, req.user._id);
  res.status(200).json({ success: true, data });
});

export const getResources = asyncHandler(async (req, res) => {
  const resources = await listLearningResources(req.query);
  res.status(200).json({ success: true, data: { resources } });
});

export const getChapterResources = asyncHandler(async (req, res) => {
  const data = await listGroupedResources({
    chapterId: req.params.chapterId,
    difficulty: req.query.difficulty,
    resourceType: req.query.resourceType,
    sortBy: req.query.sortBy,
  });
  res.status(200).json({ success: true, data });
});

export const getSubjectResources = asyncHandler(async (req, res) => {
  const data = await listGroupedResources({
    subjectId: req.params.subjectId,
    difficulty: req.query.difficulty,
    resourceType: req.query.resourceType,
    sortBy: req.query.sortBy,
  });
  res.status(200).json({ success: true, data });
});

export const getDomainResources = asyncHandler(async (req, res) => {
  const data = await listGroupedResources({
    domainId: req.params.domainId,
    difficulty: req.query.difficulty,
    resourceType: req.query.resourceType,
    sortBy: req.query.sortBy,
  });
  res.status(200).json({ success: true, data });
});

export const searchLearning = asyncHandler(async (req, res) => {
  const data = await searchLearningContent(req.query.q);
  res.status(200).json({ success: true, data });
});

export const bookmarkTopic = asyncHandler(async (req, res) => {
  const data = await toggleTopicBookmark(req.params.topicId, req.user._id);
  res.status(200).json({
    success: true,
    message: data.isBookmarked ? 'Topic bookmarked.' : 'Bookmark removed.',
    data,
  });
});

export const completeTopic = asyncHandler(async (req, res) => {
  const data = await toggleTopicCompletion(req.params.topicId, req.user._id);
  res.status(200).json({
    success: true,
    message: data.isCompleted ? 'Topic marked as completed!' : 'Topic marked as incomplete.',
    data,
  });
});
