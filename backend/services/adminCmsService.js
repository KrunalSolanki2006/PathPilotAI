import Domain from '../models/Domain.js';
import Chapter from '../models/Chapter.js';
import Question from '../models/Question.js';
import Assessment from '../models/Assessment.js';
import LearningResource from '../models/LearningResource.js';
import RoadmapTemplate from '../models/RoadmapTemplate.js';
import InterviewTemplate from '../models/InterviewTemplate.js';
import ContentAuditLog from '../models/ContentAuditLog.js';
import { ApiError } from '../utils/apiError.js';

export const logContentAction = async ({
  adminId,
  module,
  action,
  targetId = null,
  targetTitle = '',
  reason = '',
  metadata = {},
}) => {
  if (!adminId) return null;
  try {
    return await ContentAuditLog.create({
      adminId,
      module,
      action,
      targetId,
      targetTitle,
      reason,
      metadata,
    });
  } catch {
    return null;
  }
};

export const getCmsOverviewStats = async () => {
  const [
    totalQuestions,
    publishedQuestions,
    questionsMissingExplanation,
    totalAssessments,
    totalResources,
    approvedResources,
    pendingReviewResources,
    rejectedResources,
    brokenResources,
    totalRoadmaps,
    totalInterviewTemplates,
    totalInterviewQuestions,
    totalChapters,
    ytCoveredChaptersAgg,
    resourcesByDomainAgg,
    resourcesByApprovalAgg,
    questionsByTypeAgg,
    recentQuestions,
    recentResources,
    pendingItems,
    brokenItems,
    auditLogs,
  ] = await Promise.all([
    Question.countDocuments(),
    Question.countDocuments({ status: { $in: ['active', 'published'] } }),
    Question.countDocuments({
      $or: [{ explanation: { $in: ['', null] } }, { explanation: { $exists: false } }],
    }),
    Assessment.countDocuments(),
    LearningResource.countDocuments({ status: { $ne: 'archived' } }),
    LearningResource.countDocuments({
      status: { $ne: 'archived' },
      approvalStatus: { $in: ['approved', null] },
    }),
    LearningResource.countDocuments({ approvalStatus: { $in: ['under_review', 'discovered'] } }),
    LearningResource.countDocuments({ approvalStatus: 'rejected' }),
    LearningResource.countDocuments({
      $or: [{ verificationStatus: 'unavailable' }, { approvalStatus: 'unavailable' }],
    }),
    RoadmapTemplate.countDocuments({ status: { $ne: 'archived' } }),
    InterviewTemplate.countDocuments({ status: { $ne: 'archived' } }),
    Question.countDocuments({
      $or: [
        { interviewTypes: { $exists: true, $ne: [] } },
        { questionType: { $in: ['hr', 'behavioral', 'interview', 'descriptive'] } },
      ],
    }),
    Chapter.countDocuments({ isPublished: { $ne: false }, isArchived: { $ne: true } }),
    LearningResource.distinct('chapterId', {
      chapterId: { $ne: null },
      resourceType: { $in: ['youtube_video', 'youtube_playlist', 'video'] },
      approvalStatus: { $in: ['approved', null] },
    }),
    LearningResource.aggregate([
      { $match: { domainId: { $ne: null }, status: { $ne: 'archived' } } },
      { $group: { _id: '$domainId', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    LearningResource.aggregate([
      { $match: { status: { $ne: 'archived' } } },
      { $group: { _id: { $ifNull: ['$approvalStatus', 'approved'] }, count: { $sum: 1 } } },
    ]),
    Question.aggregate([
      { $group: { _id: '$questionType', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Question.find()
      .select('question title questionType difficulty status updatedAt createdAt')
      .sort({ updatedAt: -1 })
      .limit(5)
      .lean(),
    LearningResource.find()
      .select('title resourceType approvalStatus verificationStatus provider updatedAt createdAt')
      .sort({ updatedAt: -1 })
      .limit(6)
      .lean(),
    LearningResource.find({ approvalStatus: { $in: ['under_review', 'discovered'] } })
      .select('title resourceType provider aiRelevanceScore aiCategory url createdAt')
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
    LearningResource.find({
      $or: [{ verificationStatus: 'unavailable' }, { approvalStatus: 'unavailable' }],
    })
      .select('title url provider verificationStatus updatedAt')
      .limit(6)
      .lean(),
    ContentAuditLog.find()
      .populate('adminId', 'name email')
      .sort({ createdAt: -1 })
      .limit(15)
      .lean(),
  ]);

  const domains = await Domain.find().select('name').lean();
  const domainNameMap = new Map(domains.map((d) => [d._id.toString(), d.name]));

  const resourcesByDomain = resourcesByDomainAgg.map((row) => ({
    name: domainNameMap.get(row._id?.toString()) || 'Other',
    count: row.count,
  }));

  const resourcesByApprovalStatus = resourcesByApprovalAgg.map((row) => ({
    status: row._id || 'approved',
    count: row.count,
  }));

  const questionsByCategory = questionsByTypeAgg.map((row) => ({
    type: row._id || 'unknown',
    count: row.count,
  }));

  const byModule = [
    { module: 'Questions', count: totalQuestions },
    { module: 'Assessments', count: totalAssessments },
    { module: 'Resources', count: totalResources },
    { module: 'Roadmaps', count: totalRoadmaps },
    { module: 'Interviews', count: totalInterviewQuestions + totalInterviewTemplates },
  ];

  const chaptersMissingYouTube = Math.max(0, totalChapters - ytCoveredChaptersAgg.length);

  const smartSuggestions = [
    ...(pendingReviewResources > 0
      ? [
          {
            id: 'pending-resources',
            severity: 'warning',
            title: `${pendingReviewResources} discovered resource(s) awaiting approval`,
            actionLabel: 'Review Pending',
            to: '/admin/resources',
          },
        ]
      : []),
    ...(brokenResources > 0
      ? [
          {
            id: 'broken-links',
            severity: 'danger',
            title: `${brokenResources} unavailable or broken external link(s) detected`,
            actionLabel: 'Inspect Links',
            to: '/admin/resources',
          },
        ]
      : []),
    ...(chaptersMissingYouTube > 0
      ? [
          {
            id: 'missing-yt',
            severity: 'info',
            title: `${chaptersMissingYouTube} CS Learning Hub chapter(s) do not yet have YouTube tutorials`,
            actionLabel: 'Discover Videos',
            to: '/admin/resources',
          },
        ]
      : []),
    ...(questionsMissingExplanation > 0
      ? [
          {
            id: 'missing-explanations',
            severity: 'info',
            title: `${questionsMissingExplanation} question(s) are missing detailed explanations`,
            actionLabel: 'Edit Questions',
            to: '/admin/questions',
          },
        ]
      : []),
  ];

  return {
    summary: {
      totalQuestions,
      publishedQuestions,
      totalAssessments,
      totalResources,
      approvedResources,
      pendingReviewResources,
      rejectedResources,
      brokenResources,
      totalRoadmaps,
      totalInterviewTemplates,
      totalInterviewQuestions,
    },
    charts: {
      byModule,
      resourcesByDomain,
      resourcesByApprovalStatus,
      questionsByCategory,
    },
    activity: {
      recentQuestions,
      recentResources,
      pendingItems,
      brokenItems,
      auditLogs,
    },
    smartSuggestions,
  };
};

export const globalCmsSearch = async (q = '') => {
  const trimmed = String(q || '').trim();
  if (!trimmed) {
    return { questions: [], resources: [], roadmaps: [], interviews: [] };
  }
  const regex = new RegExp(trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

  const [questions, resources, roadmaps, interviews] = await Promise.all([
    Question.find({ $or: [{ question: regex }, { title: regex }, { tags: regex }] })
      .select('question title questionType difficulty status')
      .limit(8)
      .lean(),
    LearningResource.find({ $or: [{ title: regex }, { provider: regex }, { url: regex }] })
      .select('title resourceType provider approvalStatus url')
      .limit(8)
      .lean(),
    RoadmapTemplate.find({ $or: [{ title: regex }, { careerTitle: regex }] })
      .select('title careerTitle difficulty status')
      .limit(6)
      .lean(),
    InterviewTemplate.find({ $or: [{ title: regex }, { careerRole: regex }] })
      .select('title careerRole interviewType difficulty status')
      .limit(6)
      .lean(),
  ]);

  return { questions, resources, roadmaps, interviews };
};

export const duplicateQuestionById = async (questionId, adminId) => {
  const orig = await Question.findById(questionId).select('+correctAnswer').lean();
  if (!orig) throw new ApiError(404, 'Question not found.');

  const { _id, createdAt, updatedAt, __v, ...rest } = orig;
  const copy = await Question.create({
    ...rest,
    title: rest.title ? `${rest.title} (Copy)` : '',
    question: `${rest.question} (Copy)`,
    status: 'draft',
    isPublished: false,
  });

  await logContentAction({
    adminId,
    module: 'question',
    action: 'duplicated',
    targetId: copy._id,
    targetTitle: copy.title || copy.question.slice(0, 80),
  });

  return copy.toObject();
};

export const bulkQuestionAction = async ({ ids = [], action }, adminId) => {
  if (!Array.isArray(ids) || ids.length === 0) {
    throw new ApiError(400, 'Select at least one question.');
  }

  let modifiedCount = 0;
  if (action === 'publish') {
    const res = await Question.updateMany(
      { _id: { $in: ids } },
      { $set: { status: 'active', isPublished: true } }
    );
    modifiedCount = res.modifiedCount;
  } else if (action === 'archive') {
    const res = await Question.updateMany(
      { _id: { $in: ids } },
      { $set: { status: 'archived', isPublished: false } }
    );
    modifiedCount = res.modifiedCount;
  } else if (action === 'delete') {
    const res = await Question.deleteMany({ _id: { $in: ids } });
    modifiedCount = res.deletedCount;
  } else {
    throw new ApiError(400, 'Unsupported bulk question action.');
  }

  await logContentAction({
    adminId,
    module: 'question',
    action: action === 'publish' ? 'published' : action === 'archive' ? 'archived' : 'deleted',
    targetTitle: `${modifiedCount} question(s)`,
    metadata: { idsCount: ids.length },
  });

  return { modifiedCount };
};

export const bulkResourceAction = async ({ ids = [], action, reason = '' }, adminId) => {
  if (!Array.isArray(ids) || ids.length === 0) {
    throw new ApiError(400, 'Select at least one resource.');
  }

  const entry = {
    action,
    reason: reason.trim(),
    adminId,
    at: new Date(),
  };

  let setFields = {};
  if (action === 'approve' || action === 'restore') {
    setFields = {
      approvalStatus: 'approved',
      status: 'published',
      isPublished: true,
      isVerified: true,
      verificationStatus: 'verified',
      verifiedAt: new Date(),
      rejectionReason: '',
    };
  } else if (action === 'reject') {
    setFields = {
      approvalStatus: 'rejected',
      status: 'draft',
      isPublished: false,
      rejectionReason: reason.trim() || 'Rejected by admin',
    };
  } else if (action === 'archive') {
    setFields = {
      approvalStatus: 'archived',
      status: 'archived',
      isPublished: false,
    };
  } else {
    throw new ApiError(400, 'Unsupported bulk resource action.');
  }

  const res = await LearningResource.updateMany(
    { _id: { $in: ids } },
    {
      $set: setFields,
      $push: { reviewHistory: entry },
    }
  );

  await logContentAction({
    adminId,
    module: 'resource',
    action:
      action === 'approve'
        ? 'approved'
        : action === 'restore'
        ? 'restored'
        : action === 'reject'
        ? 'rejected'
        : 'archived',
    targetTitle: `${res.modifiedCount} resource(s)`,
    reason: reason.trim(),
    metadata: { idsCount: ids.length },
  });

  return { modifiedCount: res.modifiedCount };
};
