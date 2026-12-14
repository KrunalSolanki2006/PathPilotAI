import Domain from '../models/Domain.js';
import Subject from '../models/Subject.js';
import Chapter from '../models/Chapter.js';
import Topic from '../models/Topic.js';
import LearningResource from '../models/LearningResource.js';
import Question from '../models/Question.js';
import StudentProfile from '../models/StudentProfile.js';
import ProgressEvent from '../models/ProgressEvent.js';
import { ApiError } from '../utils/apiError.js';

export const listDomains = async () => {
  const domains = await Domain.find({ isPublished: true, isArchived: { $ne: true } })
    .sort({ order: 1, name: 1 })
    .lean();
  const subjectCounts = await Subject.aggregate([
    { $match: { isPublished: true, isArchived: { $ne: true } } },
    { $group: { _id: '$domainId', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(subjectCounts.map((s) => [s._id.toString(), s.count]));

  return domains.map((d) => ({
    ...d,
    subjectCount: countMap.get(d._id.toString()) || 0,
  }));
};

export const listSubjectsByDomain = async (domainId) => {
  const domain = await Domain.findById(domainId).lean();
  if (!domain) throw new ApiError(404, 'Domain not found.');

  const subjects = await Subject.find({
    domainId,
    isPublished: true,
    isArchived: { $ne: true },
  })
    .sort({ order: 1, name: 1 })
    .lean();

  const chapterCounts = await Chapter.aggregate([
    { $match: { subjectId: { $in: subjects.map((s) => s._id) } } },
    { $group: { _id: '$subjectId', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(chapterCounts.map((c) => [c._id.toString(), c.count]));

  return {
    domain,
    subjects: subjects.map((s) => ({
      ...s,
      chapterCount: countMap.get(s._id.toString()) || 0,
    })),
  };
};

export const listChaptersBySubject = async (subjectId) => {
  const subject = await Subject.findById(subjectId).populate('domainId', 'name slug').lean();
  if (!subject) throw new ApiError(404, 'Subject not found.');

  const chapters = await Chapter.find({
    subjectId,
    isPublished: { $ne: false },
    isArchived: { $ne: true },
  })
    .sort({ order: 1, title: 1 })
    .lean();
  const topicCounts = await Topic.aggregate([
    { $match: { chapterId: { $in: chapters.map((c) => c._id) } } },
    { $group: { _id: '$chapterId', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(topicCounts.map((t) => [t._id.toString(), t.count]));

  return {
    subject,
    chapters: chapters.map((c) => ({
      ...c,
      topicCount: countMap.get(c._id.toString()) || 0,
    })),
  };
};

export const listTopicsByChapter = async (chapterId, userId) => {
  const chapter = await Chapter.findById(chapterId)
    .populate({
      path: 'subjectId',
      select: 'name slug domainId',
      populate: { path: 'domainId', select: 'name slug' },
    })
    .lean();
  if (!chapter) throw new ApiError(404, 'Chapter not found.');

  const topics = await Topic.find({
    chapterId,
    isPublished: { $ne: false },
    isArchived: { $ne: true },
  })
    .populate('relatedSkillIds', 'name slug')
    .sort({ order: 1, title: 1 })
    .lean();

  const profile = await StudentProfile.findOne({ userId })
    .select('bookmarkedTopicIds completedTopicIds')
    .lean();
  const bookmarkedSet = new Set((profile?.bookmarkedTopicIds || []).map((id) => id.toString()));
  const completedSet = new Set((profile?.completedTopicIds || []).map((id) => id.toString()));

  return {
    chapter,
    topics: topics.map((t) => ({
      ...t,
      isBookmarked: bookmarkedSet.has(t._id.toString()),
      isCompleted: completedSet.has(t._id.toString()),
    })),
  };
};

export const getTopicDetails = async (topicId, userId) => {
  const topic = await Topic.findById(topicId)
    .populate('relatedSkillIds', 'name slug')
    .populate({
      path: 'chapterId',
      select: 'title slug subjectId',
      populate: {
        path: 'subjectId',
        select: 'name slug domainId',
        populate: { path: 'domainId', select: 'name slug' },
      },
    })
    .lean();

  if (!topic) throw new ApiError(404, 'Topic not found.');

  const [resources, relatedQuestions, siblingTopics, profile] = await Promise.all([
    LearningResource.find({
      $or: [{ topicId }, { chapterId: topic.chapterId._id }],
      isPublished: true,
      status: { $ne: 'archived' },
      approvalStatus: { $in: ['approved', null] },
    })
      .sort({ aiRelevanceScore: -1, displayOrder: 1 })
      .lean(),
    Question.find({ topicId, status: 'active' }).select('question questionType difficulty').limit(5).lean(),
    Topic.find({ chapterId: topic.chapterId._id })
      .select('title slug difficulty estimatedMinutes order')
      .sort({ order: 1 })
      .lean(),
    StudentProfile.findOne({ userId }).select('bookmarkedTopicIds completedTopicIds').lean(),
  ]);

  const idStr = topic._id.toString();
  const isBookmarked = (profile?.bookmarkedTopicIds || []).some((id) => id.toString() === idStr);
  const isCompleted = (profile?.completedTopicIds || []).some((id) => id.toString() === idStr);

  return {
    topic: {
      ...topic,
      isBookmarked,
      isCompleted,
    },
    resources,
    relatedQuestions,
    siblingTopics,
  };
};

export const listLearningResources = async ({ topicId, skillId, difficulty, resourceType }) => {
  const filter = { isPublished: true };
  if (topicId) filter.topicId = topicId;
  if (skillId) filter.skillId = skillId;
  if (difficulty) filter.difficulty = difficulty;
  if (resourceType) filter.resourceType = resourceType;

  return LearningResource.find(filter)
    .populate('topicId', 'title slug')
    .populate('skillId', 'name slug')
    .sort({ createdAt: -1 })
    .lean();
};

const isYouTubeRes = (r) =>
  r.resourceType === 'youtube_video' ||
  r.resourceType === 'youtube_playlist' ||
  r.resourceType === 'video' ||
  /youtube\.com|youtu\.be/i.test(r.url || '');

export const listGroupedResources = async ({
  domainId,
  subjectId,
  chapterId,
  difficulty,
  resourceType,
  sortBy = 'relevance',
}) => {
  const filter = {
    isPublished: true,
    status: { $ne: 'archived' },
    approvalStatus: { $in: ['approved', null] },
  };
  if (domainId) filter.domainId = domainId;
  if (subjectId) filter.subjectId = subjectId;
  if (chapterId) filter.chapterId = chapterId;
  if (difficulty && difficulty !== 'all') filter.difficulty = difficulty;
  if (resourceType && resourceType !== 'all') filter.resourceType = resourceType;

  const sortOpt =
    sortBy === 'popularity'
      ? { viewCount: -1, aiRelevanceScore: -1 }
      : { aiRelevanceScore: -1, displayOrder: 1, createdAt: -1 };

  const items = await LearningResource.find(filter).sort(sortOpt).lean();
  const documentation = items.filter(
    (r) => !isYouTubeRes(r) && ['documentation', 'article', 'course', 'pdf'].includes(r.resourceType)
  );
  const youtubeTutorials = items.filter(isYouTubeRes);
  const practice = items.filter(
    (r) => !isYouTubeRes(r) && !['documentation', 'article', 'course', 'pdf'].includes(r.resourceType)
  );

  return {
    documentation,
    youtubeTutorials,
    practice,
    counts: {
      documentation: documentation.length,
      youtubeTutorials: youtubeTutorials.length,
      practice: practice.length,
      total: items.length,
    },
  };
};

export const searchLearningContent = async (query) => {
  const trimmed = (query || '').trim();
  if (!trimmed) return { subjects: [], topics: [] };

  const regex = new RegExp(trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

  const [subjects, topics] = await Promise.all([
    Subject.find({ isPublished: true, $or: [{ name: regex }, { description: regex }] })
      .populate('domainId', 'name slug')
      .limit(8)
      .lean(),
    Topic.find({ $or: [{ title: regex }, { description: regex }] })
      .populate({
        path: 'chapterId',
        select: 'title subjectId',
        populate: { path: 'subjectId', select: 'name domainId' },
      })
      .limit(12)
      .lean(),
  ]);

  return { subjects, topics };
};

export const toggleTopicBookmark = async (topicId, userId) => {
  const exists = await Topic.exists({ _id: topicId });
  if (!exists) throw new ApiError(404, 'Topic not found.');

  let profile = await StudentProfile.findOne({ userId });
  if (!profile) profile = await StudentProfile.create({ userId });

  const idx = profile.bookmarkedTopicIds.findIndex((id) => id.toString() === topicId);
  let isBookmarked;
  if (idx >= 0) {
    profile.bookmarkedTopicIds.splice(idx, 1);
    isBookmarked = false;
  } else {
    profile.bookmarkedTopicIds.push(topicId);
    isBookmarked = true;
  }
  await profile.save();

  return { topicId, isBookmarked };
};

export const toggleTopicCompletion = async (topicId, userId) => {
  const topic = await Topic.findById(topicId).select('title').lean();
  if (!topic) throw new ApiError(404, 'Topic not found.');

  let profile = await StudentProfile.findOne({ userId });
  if (!profile) profile = await StudentProfile.create({ userId });

  const idx = profile.completedTopicIds.findIndex((id) => id.toString() === topicId);
  let isCompleted;
  if (idx >= 0) {
    profile.completedTopicIds.splice(idx, 1);
    isCompleted = false;
  } else {
    profile.completedTopicIds.push(topicId);
    isCompleted = true;
    await ProgressEvent.create({
      userId,
      eventType: 'topic_completed',
      refModel: 'Topic',
      refId: topicId,
      metadata: { title: topic.title },
    });
  }
  await profile.save();

  return { topicId, isCompleted };
};
