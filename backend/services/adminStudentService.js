import User from '../models/User.js';
import StudentProfile from '../models/StudentProfile.js';
import Roadmap from '../models/Roadmap.js';
import SkillGapReport from '../models/SkillGapReport.js';
import AssessmentAttempt from '../models/AssessmentAttempt.js';
import InterviewSession from '../models/InterviewSession.js';
import ProgressEvent from '../models/ProgressEvent.js';
import AdminAuditLog from '../models/AdminAuditLog.js';
import { ApiError } from '../utils/apiError.js';

const buildDateFilter = ({ dateRange, startDate, endDate }) => {
  if (startDate || endDate) {
    const range = {};
    if (startDate) range.$gte = new Date(startDate);
    if (endDate) range.$lte = new Date(endDate);
    return range;
  }
  if (dateRange && dateRange !== 'all') {
    const days = dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : dateRange === '90d' ? 90 : 0;
    if (days > 0) {
      const since = new Date();
      since.setDate(since.getDate() - days);
      return { $gte: since };
    }
  }
  return null;
};

export const listAdminStudents = async ({
  search = '',
  status = 'all',
  dateRange = 'all',
  startDate,
  endDate,
  sort = 'newest',
  page = 1,
  limit = 10,
}) => {
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 10));
  const skip = (pageNum - 1) * limitNum;

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const filter = { role: 'student' };
  if (status && status !== 'all') {
    filter.status = status;
  }
  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { email: regex }];
  }
  const createdAtRange = buildDateFilter({ dateRange, startDate, endDate });
  if (createdAtRange) {
    filter.createdAt = createdAtRange;
  }

  const sortOrder = sort === 'oldest' ? 1 : -1;

  const [
    totalStudents,
    activeStudents,
    suspendedStudents,
    newRegistrations,
    filteredTotal,
    users,
  ] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'student', status: 'active' }),
    User.countDocuments({ role: 'student', status: 'suspended' }),
    User.countDocuments({ role: 'student', createdAt: { $gte: thirtyDaysAgo } }),
    User.countDocuments(filter),
    User.find(filter)
      .select('name email status suspensionReason suspendedAt lastActiveAt createdAt')
      .sort({ createdAt: sortOrder })
      .skip(skip)
      .limit(limitNum)
      .lean(),
  ]);

  const userIds = users.map((u) => u._id);

  const [profiles, roadmaps] = await Promise.all([
    StudentProfile.find({ userId: { $in: userIds } })
      .select('userId desiredCareer completedTopicIds skills')
      .lean(),
    Roadmap.find({ userId: { $in: userIds }, status: { $in: ['active', 'completed'] } })
      .select('userId tasks.status')
      .lean(),
  ]);

  const profileMap = new Map(profiles.map((p) => [p.userId.toString(), p]));
  const roadmapMap = new Map(roadmaps.map((r) => [r.userId.toString(), r]));

  const students = users.map((u) => {
    const idStr = u._id.toString();
    const p = profileMap.get(idStr);
    const rm = roadmapMap.get(idStr);
    const totalTasks = rm?.tasks?.length || 0;
    const doneTasks = (rm?.tasks || []).filter((t) => t.status === 'completed').length;

    return {
      id: u._id,
      name: u.name,
      email: u.email,
      status: u.status,
      suspensionReason: u.suspensionReason || '',
      lastActiveAt: u.lastActiveAt || null,
      createdAt: u.createdAt,
      desiredCareer: p?.desiredCareer || '',
      completedTopicsCount: p?.completedTopicIds?.length || 0,
      skillsCount: p?.skills?.length || 0,
      roadmapProgress: totalTasks > 0 ? `${doneTasks}/${totalTasks} tasks` : 'No roadmap',
    };
  });

  return {
    summary: {
      totalStudents,
      activeStudents,
      suspendedStudents,
      newRegistrations,
    },
    students,
    total: filteredTotal,
    page: pageNum,
    limit: limitNum,
    totalPages: Math.max(1, Math.ceil(filteredTotal / limitNum)),
  };
};

export const getAdminStudentProfile = async (adminId, studentId) => {
  const student = await User.findOne({ _id: studentId, role: 'student' })
    .select('name email status suspensionReason suspendedAt lastActiveAt createdAt updatedAt')
    .lean();
  if (!student) throw new ApiError(404, 'Student not found.');

  const profile = await StudentProfile.findOne({ userId: studentId })
    .select('-bookmarkedQuestionIds -reviewLaterQuestionIds')
    .lean();

  await AdminAuditLog.create({
    adminId,
    action: 'student_profile_accessed',
    targetStudentId: studentId,
    metadata: { studentEmail: student.email },
  });

  return { student, profile: profile || null };
};

export const updateAdminStudentStatus = async (adminId, studentId, { status, reason = '' }) => {
  if (!['active', 'suspended'].includes(status)) {
    throw new ApiError(400, 'Status must be either "active" or "suspended".');
  }

  const trimmedReason = (reason || '').trim();
  if (status === 'suspended' && trimmedReason.length < 5) {
    throw new ApiError(400, 'Please provide a clear suspension reason (at least 5 characters).');
  }

  const updateFields =
    status === 'suspended'
      ? {
          status: 'suspended',
          suspensionReason: trimmedReason,
          suspendedAt: new Date(),
        }
      : {
          status: 'active',
          suspensionReason: '',
          suspendedAt: null,
        };

  const student = await User.findOneAndUpdate(
    { _id: studentId, role: 'student' },
    { $set: updateFields },
    { new: true }
  ).select('name email status suspensionReason suspendedAt lastActiveAt createdAt');

  if (!student) throw new ApiError(404, 'Student not found.');

  await AdminAuditLog.create({
    adminId,
    action: status === 'suspended' ? 'student_suspended' : 'student_reactivated',
    targetStudentId: studentId,
    reason: trimmedReason,
  });

  return student;
};

export const getAdminStudentLearningSummary = async (studentId) => {
  const exists = await User.exists({ _id: studentId, role: 'student' });
  if (!exists) throw new ApiError(404, 'Student not found.');

  const [profile, roadmaps, skillGaps] = await Promise.all([
    StudentProfile.findOne({ userId: studentId })
      .populate({
        path: 'completedTopicIds',
        select: 'title difficulty chapterId',
        populate: {
          path: 'chapterId',
          select: 'subjectId',
          populate: {
            path: 'subjectId',
            select: 'name domainId',
            populate: { path: 'domainId', select: 'name' },
          },
        },
      })
      .lean(),
    Roadmap.find({ userId: studentId })
      .select('title careerTitle version status tasks.status generatedAt')
      .sort({ version: -1 })
      .limit(5)
      .lean(),
    SkillGapReport.find({ userId: studentId })
      .select('careerTitle overallReadinessPercent highPrioritySkills missingSkills analyzedAt')
      .sort({ analyzedAt: -1 })
      .limit(5)
      .lean(),
  ]);

  const completedTopics = profile?.completedTopicIds || [];
  const domainsStudiedSet = new Set();
  completedTopics.forEach((t) => {
    const dName = t.chapterId?.subjectId?.domainId?.name;
    if (dName) domainsStudiedSet.add(dName);
  });

  return {
    desiredCareer: profile?.desiredCareer || null,
    interests: profile?.interests || [],
    developmentDomains: profile?.developmentDomains || [],
    domainsStudied: Array.from(domainsStudiedSet),
    completedTopicsCount: completedTopics.length,
    completedTopics: completedTopics.slice(0, 10).map((t) => ({
      id: t._id,
      title: t.title,
      difficulty: t.difficulty,
    })),
    roadmaps: roadmaps.map((r) => ({
      id: r._id,
      title: r.title,
      careerTitle: r.careerTitle,
      version: r.version,
      status: r.status,
      completedTasks: (r.tasks || []).filter((t) => t.status === 'completed').length,
      totalTasks: (r.tasks || []).length,
      generatedAt: r.generatedAt,
    })),
    skillGapHistory: skillGaps,
  };
};

export const getAdminStudentInterviewSummary = async (studentId) => {
  const exists = await User.exists({ _id: studentId, role: 'student' });
  if (!exists) throw new ApiError(404, 'Student not found.');

  const [interviews, assessments] = await Promise.all([
    InterviewSession.find({ userId: studentId })
      .select('careerTitle interviewType mode difficulty status overallScore summaryFeedback startedAt completedAt')
      .sort({ createdAt: -1 })
      .limit(10)
      .lean(),
    AssessmentAttempt.find({ userId: studentId })
      .populate('subjectId', 'name')
      .select('attemptType score totalQuestions correctCount incorrectCount weakTopics submittedAt subjectId')
      .sort({ submittedAt: -1 })
      .limit(15)
      .lean(),
  ]);

  const completedInterviews = interviews.filter((i) => i.status === 'completed');
  const mcqAttempts = assessments.filter((a) => a.attemptType === 'mcq' || a.attemptType === 'aptitude');
  const codingAttempts = assessments.filter((a) => a.attemptType === 'coding');

  return {
    completedInterviews,
    totalInterviews: interviews.length,
    mcqAttempts: mcqAttempts.map((a) => ({
      id: a._id,
      type: a.attemptType,
      subject: a.subjectId?.name || 'General',
      score: a.score,
      totalQuestions: a.totalQuestions,
      scorePercent: a.totalQuestions > 0 ? Math.round((a.score / a.totalQuestions) * 100) : 0,
      submittedAt: a.submittedAt,
    })),
    codingSubmissionsCount: codingAttempts.length,
    codingAttempts: codingAttempts.map((a) => ({
      id: a._id,
      submittedAt: a.submittedAt,
      itemsCount: a.totalQuestions,
    })),
  };
};

export const getAdminStudentActivity = async (studentId) => {
  const exists = await User.exists({ _id: studentId, role: 'student' });
  if (!exists) throw new ApiError(404, 'Student not found.');

  const [events, auditLogs] = await Promise.all([
    ProgressEvent.find({ userId: studentId })
      .sort({ createdAt: -1 })
      .limit(30)
      .lean(),
    AdminAuditLog.find({ targetStudentId: studentId })
      .populate('adminId', 'name email')
      .sort({ createdAt: -1 })
      .limit(20)
      .lean(),
  ]);

  return {
    events: events.map((ev) => ({
      id: ev._id,
      eventType: (ev.eventType || '').replace(/_/g, ' '),
      label: ev.metadata?.taskTitle || ev.metadata?.title || ev.eventType,
      score: ev.score,
      createdAt: ev.createdAt,
    })),
    auditLogs: auditLogs.map((log) => ({
      id: log._id,
      action: log.action.replace(/_/g, ' '),
      reason: log.reason,
      adminName: log.adminId?.name || 'Admin',
      createdAt: log.createdAt,
    })),
  };
};
