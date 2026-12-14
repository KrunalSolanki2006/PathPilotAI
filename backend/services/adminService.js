import config from '../config/env.js';
import User from '../models/User.js';
import StudentProfile from '../models/StudentProfile.js';
import Domain from '../models/Domain.js';
import Subject from '../models/Subject.js';
import Chapter from '../models/Chapter.js';
import Topic from '../models/Topic.js';
import Skill from '../models/Skill.js';
import Career from '../models/Career.js';
import CareerRequirement from '../models/CareerRequirement.js';
import JobMarketSnapshot from '../models/JobMarketSnapshot.js';
import LearningResource from '../models/LearningResource.js';
import Question from '../models/Question.js';
import AssessmentAttempt from '../models/AssessmentAttempt.js';
import Roadmap from '../models/Roadmap.js';
import InterviewSession from '../models/InterviewSession.js';
import SkillGapReport from '../models/SkillGapReport.js';
import RoadmapTemplate from '../models/RoadmapTemplate.js';
import InterviewTemplate from '../models/InterviewTemplate.js';
import ProgressEvent from '../models/ProgressEvent.js';
import { getCareerMarketInsights } from './industryIntelligenceService.js';
import { computeProfileCompletion } from './profileService.js';
import { ApiError } from '../utils/apiError.js';

const slugify = (str) =>
  (str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

// ==========================================
// 1. ADMIN OVERVIEW & ACTIVITY (Live MongoDB Aggregations)
// ==========================================
export const getAdminOverview = async () => {
  const [
    totalStudents,
    activeStudents,
    totalDomains,
    publishedResources,
    totalQuestions,
    completedInterviews,
    completedProfilesAgg,
    registrationTrendAgg,
    activityOverviewAgg,
    roadmapOverviewAgg,
    interviewOverviewAgg,
    topCareersAgg,
    topGapsAgg,
    recentRegistrations,
    recentActivities,
  ] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'student', status: 'active' }),
    Domain.countDocuments({ isPublished: true }),
    LearningResource.countDocuments({ isPublished: true }),
    Question.countDocuments({ status: 'active' }),
    InterviewSession.countDocuments({ status: 'completed' }),
    StudentProfile.aggregate([
      {
        $match: {
          college: { $nin: ['', null] },
          branch: { $nin: ['', null] },
          desiredCareer: { $nin: ['', null] },
        },
      },
      { $count: 'count' },
    ]),
    User.aggregate([
      { $match: { role: 'student' } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 14 },
    ]),
    ProgressEvent.aggregate([
      {
        $group: {
          _id: '$eventType',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]),
    Roadmap.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]),
    InterviewSession.aggregate([
      {
        $group: {
          _id: '$interviewType',
          total: { $sum: 1 },
          completed: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
          },
        },
      },
    ]),
    StudentProfile.aggregate([
      { $match: { desiredCareer: { $nin: ['', null] } } },
      { $group: { _id: '$desiredCareer', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]),
    SkillGapReport.aggregate([
      { $unwind: '$highPrioritySkills' },
      { $group: { _id: '$highPrioritySkills', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 6 },
    ]),
    User.find({ role: 'student' })
      .select('name email status createdAt')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    ProgressEvent.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
  ]);

  return {
    stats: {
      totalStudents,
      activeStudents,
      totalDomains,
      publishedResources,
      totalQuestions,
      completedInterviews,
      completedProfiles: completedProfilesAgg[0]?.count || 0,
    },
    registrationTrend: registrationTrendAgg.map((r) => ({
      date: r._id,
      registrations: r.count,
    })),
    studentActivityOverview: activityOverviewAgg.map((a) => ({
      activity: (a._id || '').replace(/_/g, ' '),
      count: a.count,
    })),
    learningProgressOverview: roadmapOverviewAgg.map((r) => ({
      status: r._id || 'unknown',
      count: r.count,
    })),
    interviewActivityOverview: interviewOverviewAgg.map((i) => ({
      type: i._id || 'technical',
      total: i.total,
      completed: i.completed,
    })),
    mostSelectedCareers: topCareersAgg.map((c) => ({ career: c._id, count: c.count })),
    mostCommonSkillGaps: topGapsAgg.map((g) => ({ skill: g._id, count: g.count })),
    recentRegistrations,
    recentActivities: recentActivities.map((ev) => ({
      id: ev._id,
      studentName: ev.userId?.name || 'Student',
      eventType: (ev.eventType || '').replace(/_/g, ' '),
      label: ev.metadata?.taskTitle || ev.metadata?.title || ev.eventType,
      createdAt: ev.createdAt,
    })),
  };
};

export const getAdminActivityFeed = async (limit = 20) => {
  const [recentRegistrations, recentEvents] = await Promise.all([
    User.find({ role: 'student' })
      .select('name email status createdAt')
      .sort({ createdAt: -1 })
      .limit(10)
      .lean(),
    ProgressEvent.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(Math.min(50, Number(limit) || 20))
      .lean(),
  ]);

  return {
    recentRegistrations,
    recentEvents: recentEvents.map((ev) => ({
      id: ev._id,
      studentName: ev.userId?.name || 'Student',
      eventType: (ev.eventType || '').replace(/_/g, ' '),
      label: ev.metadata?.taskTitle || ev.metadata?.title || ev.eventType,
      createdAt: ev.createdAt,
    })),
  };
};

// ==========================================
// 2. STUDENT MANAGEMENT (Privacy-restricted)
// ==========================================
export const listStudents = async ({ search, semester, career, page = 1, limit = 20 }) => {
  const userFilter = { role: 'student' };
  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    userFilter.$or = [{ name: regex }, { email: regex }];
  }

  const users = await User.find(userFilter).select('name email status createdAt').sort({ createdAt: -1 }).lean();
  const userIds = users.map((u) => u._id);

  const profiles = await StudentProfile.find({ userId: { $in: userIds } })
    .select('userId college degree branch semester graduationYear desiredCareer completedTopicIds skills')
    .lean();

  const profileMap = new Map(profiles.map((p) => [p.userId.toString(), p]));

  let combined = users.map((u) => {
    const p = profileMap.get(u._id.toString());
    return {
      id: u._id,
      name: u.name,
      email: u.email,
      status: u.status,
      createdAt: u.createdAt,
      college: p?.college || '',
      branch: p?.branch || '',
      semester: p?.semester || null,
      desiredCareer: p?.desiredCareer || '',
      completedTopicsCount: p?.completedTopicIds?.length || 0,
      skillsCount: p?.skills?.length || 0,
    };
  });

  if (semester && semester !== 'all') {
    combined = combined.filter((s) => String(s.semester) === String(semester));
  }
  if (career && career !== 'all') {
    combined = combined.filter(
      (s) => s.desiredCareer.toLowerCase() === career.toLowerCase()
    );
  }

  const total = combined.length;
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 20));
  const paged = combined.slice((pageNum - 1) * limitNum, pageNum * limitNum);

  return { students: paged, total, page: pageNum, limit: limitNum };
};

export const getStudentAuthorizedDetail = async (studentId) => {
  const user = await User.findOne({ _id: studentId, role: 'student' })
    .select('name email status createdAt')
    .lean();
  if (!user) throw new ApiError(404, 'Student not found.');

  // Privacy: never expose MentorConversation messages or raw InterviewResponse transcripts by default
  const [profile, activeRoadmap, assessments] = await Promise.all([
    StudentProfile.findOne({ userId: studentId })
      .select('college location degree branch semester graduationYear desiredCareer programmingLanguages skills interests completedTopicIds')
      .lean(),
    Roadmap.findOne({ userId: studentId, status: { $in: ['active', 'completed'] } })
      .select('title careerTitle version status tasks.status')
      .lean(),
    AssessmentAttempt.find({ userId: studentId })
      .populate('subjectId', 'name')
      .select('attemptType score totalQuestions submittedAt subjectId')
      .sort({ submittedAt: -1 })
      .limit(5)
      .lean(),
  ]);

  return {
    student: user,
    profile,
    roadmapSummary: activeRoadmap
      ? {
          title: activeRoadmap.title,
          version: activeRoadmap.version,
          completedTasks: (activeRoadmap.tasks || []).filter((t) => t.status === 'completed').length,
          totalTasks: (activeRoadmap.tasks || []).length,
        }
      : null,
    recentAssessments: assessments,
  };
};

export const updateStudentStatus = async (studentId, status) => {
  if (!['active', 'suspended', 'pending'].includes(status)) {
    throw new ApiError(400, 'Invalid account status.');
  }
  const user = await User.findOneAndUpdate(
    { _id: studentId, role: 'student' },
    { $set: { status } },
    { new: true }
  ).select('name email status');
  if (!user) throw new ApiError(404, 'Student not found.');
  return user;
};

// ==========================================
// 3. CS KNOWLEDGE BASE CRUD (with reference protection)
// ==========================================
export const createDomain = async (data) => {
  return Domain.create({
    ...data,
    slug: data.slug || slugify(data.name),
  });
};

export const updateDomain = async (id, data) => {
  const updated = await Domain.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true });
  if (!updated) throw new ApiError(404, 'Domain not found.');
  return updated;
};

export const deleteDomain = async (id) => {
  const childCount = await Subject.countDocuments({ domainId: id });
  if (childCount > 0) {
    throw new ApiError(409, 'Cannot delete domain with existing subjects. Unpublish it instead.');
  }
  const deleted = await Domain.findByIdAndDelete(id);
  if (!deleted) throw new ApiError(404, 'Domain not found.');
  return deleted;
};

export const createSubject = async (data) => {
  return Subject.create({
    ...data,
    slug: data.slug || slugify(data.name),
  });
};

export const updateSubject = async (id, data) => {
  const updated = await Subject.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true });
  if (!updated) throw new ApiError(404, 'Subject not found.');
  return updated;
};

export const deleteSubject = async (id) => {
  const childCount = await Chapter.countDocuments({ subjectId: id });
  if (childCount > 0) {
    throw new ApiError(409, 'Cannot delete subject with existing chapters. Unpublish it instead.');
  }
  const deleted = await Subject.findByIdAndDelete(id);
  if (!deleted) throw new ApiError(404, 'Subject not found.');
  return deleted;
};

export const createChapter = async (data) => {
  return Chapter.create({
    ...data,
    slug: data.slug || slugify(data.title),
  });
};

export const updateChapter = async (id, data) => {
  const updated = await Chapter.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true });
  if (!updated) throw new ApiError(404, 'Chapter not found.');
  return updated;
};

export const deleteChapter = async (id) => {
  const childCount = await Topic.countDocuments({ chapterId: id });
  if (childCount > 0) {
    throw new ApiError(409, 'Cannot delete chapter with existing topics.');
  }
  const deleted = await Chapter.findByIdAndDelete(id);
  if (!deleted) throw new ApiError(404, 'Chapter not found.');
  return deleted;
};

export const createTopic = async (data) => {
  return Topic.create({
    ...data,
    slug: data.slug || slugify(data.title),
  });
};

export const updateTopic = async (id, data) => {
  const updated = await Topic.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true });
  if (!updated) throw new ApiError(404, 'Topic not found.');
  return updated;
};

export const deleteTopic = async (id) => {
  const usedInProgress = await StudentProfile.exists({ completedTopicIds: id });
  if (usedInProgress) {
    throw new ApiError(409, 'Cannot delete topic referenced by student learning progress.');
  }
  const deleted = await Topic.findByIdAndDelete(id);
  if (!deleted) throw new ApiError(404, 'Topic not found.');
  return deleted;
};

// ==========================================
// 4. CAREERS, SKILLS & INDUSTRY INTELLIGENCE
// ==========================================
export const createCareer = async (data) => {
  return Career.create({
    ...data,
    slug: data.slug || slugify(data.title),
  });
};

export const updateCareer = async (id, data) => {
  const updated = await Career.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true });
  if (!updated) throw new ApiError(404, 'Career not found.');
  return updated;
};

export const deleteCareer = async (id) => {
  const referenced = await Roadmap.exists({ careerId: id });
  if (referenced) {
    throw new ApiError(409, 'Cannot delete career referenced by student roadmaps. Deactivate it instead.');
  }
  const deleted = await Career.findByIdAndDelete(id);
  if (!deleted) throw new ApiError(404, 'Career not found.');
  return deleted;
};

export const listSkills = async () => Skill.find().sort({ name: 1 }).lean();
export const createSkill = async (data) =>
  Skill.create({ ...data, slug: data.slug || slugify(data.name) });
export const updateSkill = async (id, data) =>
  Skill.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true });
export const deleteSkill = async (id) => Skill.findByIdAndDelete(id);

export const listCareerRequirements = async () =>
  CareerRequirement.find().populate('careerId', 'title').populate('skillId', 'name').lean();
export const upsertCareerRequirement = async (data) =>
  CareerRequirement.findOneAndUpdate(
    { careerId: data.careerId, skillId: data.skillId },
    { $set: data },
    { upsert: true, new: true }
  );
export const deleteCareerRequirement = async (id) => CareerRequirement.findByIdAndDelete(id);

export const listIndustrySnapshots = async () => {
  return JobMarketSnapshot.find()
    .populate('careerId', 'title domainCategory')
    .sort({ fetchedAt: -1 })
    .lean();
};

export const refreshIndustryDataForCareer = async (careerId) => {
  if (!careerId) throw new ApiError(400, 'Please select a career to refresh.');
  return getCareerMarketInsights(careerId, { allowRefresh: true });
};

// ==========================================
// 5. QUESTION BANK & AI DRAFT GENERATION
// ==========================================
export const adminListQuestions = async (query = {}) => {
  const filter = {};
  if (query.questionType && query.questionType !== 'all') filter.questionType = query.questionType;
  if (query.status && query.status !== 'all') filter.status = query.status;
  if (query.difficulty && query.difficulty !== 'all') filter.difficulty = query.difficulty;
  if (query.subjectId) filter.subjectId = query.subjectId;
  if (query.search && query.search.trim()) {
    const regex = new RegExp(query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ question: regex }, { title: regex }];
  }

  return Question.find(filter)
    .select('+correctAnswer')
    .populate('domainId', 'name')
    .populate('subjectId', 'name')
    .populate('topicId', 'title')
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();
};

export const adminCreateQuestion = async (data) => Question.create(data);
export const adminUpdateQuestion = async (id, data) => {
  const updated = await Question.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true });
  if (!updated) throw new ApiError(404, 'Question not found.');
  return updated;
};
export const adminDeleteQuestion = async (id) => {
  // Archive to draft instead of hard-deleting if referenced in attempts
  const used = await AssessmentAttempt.exists({ 'answers.questionId': id });
  if (used) {
    return Question.findByIdAndUpdate(id, { $set: { status: 'draft' } }, { new: true });
  }
  return Question.findByIdAndDelete(id);
};

export const generateAiQuestionDraft = async ({ subjectName, topicTitle, questionType = 'mcq', difficulty = 'medium', subjectId = null, topicId = null }) => {
  if (!config.groqApiKey || config.groqApiKey === 'your_groq_api_key' || !config.groqChatModel) {
    throw new ApiError(503, 'GROQ_API_KEY and GROQ_CHAT_MODEL are required to generate AI question drafts.');
  }

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.groqApiKey}`,
    },
    body: JSON.stringify({
      model: config.groqChatModel,
      temperature: 0.3,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content:
            'Generate 1 CS educational question as valid JSON with keys: "question", "options" (4 strings if mcq else []), "correctAnswer" (string), "explanation" (string), "shortAnswer" (string).',
        },
        {
          role: 'user',
          content: `Subject: ${subjectName || 'Computer Science'}. Topic: ${topicTitle || 'Core CS'}. Type: ${questionType}. Difficulty: ${difficulty}.`,
        },
      ],
    }),
    signal: AbortSignal.timeout(20000),
  });

  if (!res.ok) {
    throw new ApiError(502, `Groq API returned ${res.status}`);
  }
  const json = await res.json();
  const parsed = JSON.parse(json.choices?.[0]?.message?.content || '{}');

  // Always save AI-generated questions as 'draft' until admin verifies and publishes
  return Question.create({
    subjectId: subjectId || null,
    topicId: topicId || null,
    questionType,
    difficulty,
    question: parsed.question || 'Draft question',
    options: Array.isArray(parsed.options) ? parsed.options : [],
    correctAnswer: parsed.correctAnswer || '',
    shortAnswer: parsed.shortAnswer || '',
    explanation: parsed.explanation || '',
    source: 'AI Draft (Needs Admin Review)',
    status: 'draft',
  });
};

// ==========================================
// 6. RESOURCES, ROADMAP TEMPLATES & INTERVIEW TEMPLATES
// ==========================================
export const adminListResources = async () =>
  LearningResource.find().populate('topicId', 'title').sort({ createdAt: -1 }).lean();
export const adminCreateResource = async (data) => LearningResource.create(data);
export const adminUpdateResource = async (id, data) =>
  LearningResource.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true });
export const adminDeleteResource = async (id) => LearningResource.findByIdAndDelete(id);

export const listRoadmapTemplates = async () =>
  RoadmapTemplate.find().populate('careerId', 'title').sort({ updatedAt: -1 }).lean();
export const createRoadmapTemplate = async (data) => RoadmapTemplate.create(data);
export const updateRoadmapTemplate = async (id, data) =>
  RoadmapTemplate.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true });
export const deleteRoadmapTemplate = async (id) => RoadmapTemplate.findByIdAndDelete(id);

export const listInterviewTemplates = async () =>
  InterviewTemplate.find().sort({ title: 1 }).lean();
export const createInterviewTemplate = async (data) => InterviewTemplate.create(data);
export const updateInterviewTemplate = async (id, data) =>
  InterviewTemplate.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true });
export const deleteInterviewTemplate = async (id) => InterviewTemplate.findByIdAndDelete(id);

// ==========================================
// 7. ANALYTICS (Aggregated Only)
// ==========================================
export const getAdminAnalytics = async () => {
  const [
    popularCareers,
    commonSkillGaps,
    assessmentStats,
    interviewTrends,
    roadmapCompletionAgg,
    practicedSubjectsAgg,
  ] = await Promise.all([
    StudentProfile.aggregate([
      { $match: { desiredCareer: { $nin: ['', null] } } },
      { $group: { _id: '$desiredCareer', students: { $sum: 1 } } },
      { $sort: { students: -1 } },
      { $limit: 8 },
    ]),
    SkillGapReport.aggregate([
      { $unwind: '$highPrioritySkills' },
      { $group: { _id: '$highPrioritySkills', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
    AssessmentAttempt.aggregate([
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
      { $match: { status: 'completed' } },
      {
        $group: {
          _id: '$careerTitle',
          sessions: { $sum: 1 },
          avgScore: { $avg: '$overallScore' },
        },
      },
      { $sort: { sessions: -1 } },
      { $limit: 8 },
    ]),
    Roadmap.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]),
    AssessmentAttempt.aggregate([
      { $match: { subjectId: { $ne: null } } },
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
  ]);

  return {
    popularCareers: popularCareers.map((c) => ({ name: c._id, students: c.students })),
    commonSkillGaps: commonSkillGaps.map((g) => ({ skill: g._id, count: g.count })),
    assessmentStats: assessmentStats.map((a) => ({
      type: a._id,
      attempts: a.attempts,
      avgScore: Math.round(a.avgScore || 0),
    })),
    interviewTrends: interviewTrends.map((i) => ({
      career: i._id,
      sessions: i.sessions,
      avgScore: Math.round(i.avgScore || 0),
    })),
    roadmapStatuses: roadmapCompletionAgg.map((r) => ({ status: r._id, count: r.count })),
    studiedSubjects: practicedSubjectsAgg.map((s) => ({
      subject: s.subject?.name || 'Subject',
      attempts: s.attempts,
    })),
  };
};
