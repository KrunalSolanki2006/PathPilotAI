import User from '../models/User.js';
import StudentProfile from '../models/StudentProfile.js';
import LearningResource from '../models/LearningResource.js';
import AssessmentAttempt from '../models/AssessmentAttempt.js';
import Roadmap from '../models/Roadmap.js';
import InterviewSession from '../models/InterviewSession.js';
import SkillGapReport from '../models/SkillGapReport.js';
import ProgressEvent from '../models/ProgressEvent.js';
import Feedback from '../models/Feedback.js';
import { ApiError } from '../utils/apiError.js';

const buildDateMatch = ({ dateRange = '30d', startDate, endDate }) => {
  if (startDate || endDate) {
    const range = {};
    if (startDate) range.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      range.$lte = end;
    }
    return range;
  }
  if (dateRange === 'all') return null;
  const days = dateRange === '7d' ? 7 : dateRange === '90d' ? 90 : 30;
  const since = new Date();
  since.setDate(since.getDate() - days);
  return { $gte: since };
};

export const getComprehensiveAdminAnalytics = async ({ dateRange = '30d', startDate, endDate }) => {
  const dateFilter = buildDateMatch({ dateRange, startDate, endDate });
  const createdFilter = dateFilter ? { createdAt: dateFilter } : {};
  const submittedFilter = dateFilter ? { submittedAt: dateFilter } : {};
  const analyzedFilter = dateFilter ? { analyzedAt: dateFilter } : {};

  const [
    totalStudents,
    activeStudents,
    newRegistrations,
    publishedResources,
    totalAssessments,
    attemptedInterviews,
    completedInterviews,
    totalLearningActivities,
    skillGapCount,
    registrationTrend,
    activityTrend,
    popularCareers,
    commonSkillGaps,
    assessmentStats,
    interviewByCategory,
    roadmapStatuses,
    studiedSubjects,
    feedbackCounts,
  ] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'student', status: 'active' }),
    User.countDocuments({ role: 'student', ...createdFilter }),
    LearningResource.countDocuments({ isPublished: true, status: { $ne: 'archived' } }),
    AssessmentAttempt.countDocuments(submittedFilter),
    InterviewSession.countDocuments(createdFilter),
    InterviewSession.countDocuments({ status: 'completed', ...createdFilter }),
    ProgressEvent.countDocuments(createdFilter),
    SkillGapReport.countDocuments(analyzedFilter),
    User.aggregate([
      { $match: { role: 'student', ...createdFilter } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    ProgressEvent.aggregate([
      { $match: createdFilter },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    StudentProfile.aggregate([
      { $match: { desiredCareer: { $nin: ['', null] } } },
      { $group: { _id: '$desiredCareer', students: { $sum: 1 } } },
      { $sort: { students: -1 } },
      { $limit: 8 },
    ]),
    SkillGapReport.aggregate([
      { $match: analyzedFilter },
      { $unwind: '$highPrioritySkills' },
      { $group: { _id: '$highPrioritySkills', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
    AssessmentAttempt.aggregate([
      { $match: submittedFilter },
      {
        $group: {
          _id: '$attemptType',
          attempts: { $sum: 1 },
          avgScore: {
            $avg: {
              $cond: [
                { $gt: ['$totalQuestions', 0] },
                { $multiply: [{ $divide: ['$score', '$totalQuestions'] }, 100] },
                0,
              ],
            },
          },
        },
      },
    ]),
    InterviewSession.aggregate([
      { $match: createdFilter },
      {
        $group: {
          _id: '$interviewType',
          attempted: { $sum: 1 },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          avgScore: {
            $avg: {
              $cond: [{ $eq: ['$status', 'completed'] }, '$overallScore', null],
            },
          },
        },
      },
    ]),
    Roadmap.aggregate([
      { $match: createdFilter },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    AssessmentAttempt.aggregate([
      { $match: { subjectId: { $ne: null }, ...submittedFilter } },
      { $group: { _id: '$subjectId', attempts: { $sum: 1 } } },
      { $sort: { attempts: -1 } },
      { $limit: 6 },
      {
        $lookup: {
          from: 'subjects',
          localField: '_id',
          foreignField: '_id',
          as: 'subject',
        },
      },
      { $unwind: { path: '$subject', preserveNullAndEmptyArrays: true } },
    ]),
    Feedback.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ]);

  return {
    platformOverview: {
      totalStudents,
      activeStudents,
      newRegistrations,
      publishedResources,
      totalAssessments,
      attemptedInterviews,
      completedInterviews,
      totalLearningActivities,
      skillGapCount,
    },
    registrationTrend: registrationTrend.map((r) => ({ date: r._id, count: r.count })),
    activityTrend: activityTrend.map((a) => ({ date: a._id, count: a.count })),
    popularCareers: popularCareers.map((c) => ({ name: c._id, students: c.students })),
    commonSkillGaps: commonSkillGaps.map((g) => ({ skill: g._id, count: g.count })),
    assessmentStats: assessmentStats.map((a) => ({
      type: a._id,
      attempts: a.attempts,
      avgScore: Math.round(a.avgScore || 0),
    })),
    interviewByCategory: interviewByCategory.map((i) => ({
      category: i._id || 'technical',
      attempted: i.attempted,
      completed: i.completed,
      avgScore: i.avgScore !== null ? Math.round(i.avgScore) : null,
    })),
    roadmapStatuses: roadmapStatuses.map((r) => ({ status: r._id, count: r.count })),
    studiedSubjects: studiedSubjects.map((s) => ({
      subject: s.subject?.name || 'Subject',
      attempts: s.attempts,
    })),
    feedbackSummary: {
      new: feedbackCounts.find((f) => f._id === 'new')?.count || 0,
      reviewed: feedbackCounts.find((f) => f._id === 'reviewed')?.count || 0,
      resolved: feedbackCounts.find((f) => f._id === 'resolved')?.count || 0,
    },
  };
};

export const listAdminFeedback = async ({ category = 'all', status = 'all', dateRange = 'all' }) => {
  const filter = {};
  if (category && category !== 'all') filter.category = category;
  if (status && status !== 'all') filter.status = status;
  const dateMatch = buildDateMatch({ dateRange });
  if (dateMatch) filter.createdAt = dateMatch;

  return Feedback.find(filter)
    .select('+adminNote')
    .populate('userId', 'name email')
    .populate('reviewedBy', 'name')
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
};

export const updateAdminFeedback = async (adminId, feedbackId, { status, adminNote }) => {
  if (status && !['new', 'reviewed', 'resolved'].includes(status)) {
    throw new ApiError(400, 'Invalid feedback status.');
  }

  const update = {
    reviewedBy: adminId,
    reviewedAt: new Date(),
  };
  if (status) update.status = status;
  if (adminNote !== undefined) update.adminNote = adminNote.trim();

  const updated = await Feedback.findByIdAndUpdate(
    feedbackId,
    { $set: update },
    { new: true }
  )
    .select('+adminNote')
    .populate('userId', 'name email');

  if (!updated) throw new ApiError(404, 'Feedback entry not found.');
  return updated;
};
