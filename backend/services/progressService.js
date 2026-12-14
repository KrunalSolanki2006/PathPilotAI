import Roadmap from '../models/Roadmap.js';
import StudentProfile from '../models/StudentProfile.js';
import AssessmentAttempt from '../models/AssessmentAttempt.js';
import '../models/Subject.js';
import InterviewSession from '../models/InterviewSession.js';
import SkillGapReport from '../models/SkillGapReport.js';
import ProgressEvent from '../models/ProgressEvent.js';

export const getProgressOverview = async (userId) => {
  const [profile, activeRoadmap, assessments, interviews, latestGap, events] = await Promise.all([
    StudentProfile.findOne({ userId }).lean(),
    Roadmap.findOne({ userId, status: { $in: ['active', 'completed'] } })
      .sort({ version: -1 })
      .lean(),
    AssessmentAttempt.find({ userId }).populate('subjectId', 'name').sort({ completedAt: -1 }).lean(),
    InterviewSession.find({ userId, status: 'completed' }).sort({ endedAt: -1 }).lean(),
    SkillGapReport.findOne({ userId }).sort({ analyzedAt: -1 }).lean(),
    ProgressEvent.find({ userId }).sort({ createdAt: -1 }).limit(100).lean(),
  ]);

  const tasks = activeRoadmap?.tasks || [];
  const completedTasksCount = tasks.filter((t) => t.status === 'completed').length;
  const roadmapCompletionPercent =
    tasks.length > 0 ? Math.round((completedTasksCount / tasks.length) * 100) : 0;

  const submittedProjectsCount = tasks.filter(
    (t) => Boolean(t.practiceAssignment?.submissionUrl?.trim())
  ).length;

  const completedTopicsCount = profile?.completedTopicIds?.length || 0;

  const mcqScores = assessments
    .filter((a) => a.totalQuestions > 0)
    .map((a) => ({
      label: a.subjectId?.name || 'Quiz',
      scorePercent:
        a.score > a.totalQuestions && a.score <= 100
          ? Math.round(a.score)
          : Math.min(100, Math.round((a.score / a.totalQuestions) * 100)),
      date: a.submittedAt || a.completedAt || a.createdAt,
    }));
  const averageMcqScore =
    mcqScores.length > 0
      ? Math.round(mcqScores.reduce((acc, a) => acc + a.scorePercent, 0) / mcqScores.length)
      : null;

  const interviewScores = interviews.map((i, idx) => ({
    label: `Mock #${idx + 1}`,
    score: i.overallScore ?? 0,
    mode: i.mode,
    date: i.endedAt,
  }));
  const averageInterviewScore =
    interviewScores.length > 0
      ? Math.round(interviewScores.reduce((acc, i) => acc + i.score, 0) / interviewScores.length)
      : null;

  // Weekly learning activity (last 7 days from actual ProgressEvents)
  const weeklyMap = new Map();
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-US', { weekday: 'short' });
    weeklyMap.set(key, { date: key, day: label, completedActivities: 0 });
  }
  events.forEach((ev) => {
    const key = new Date(ev.createdAt).toISOString().slice(0, 10);
    if (weeklyMap.has(key)) {
      weeklyMap.get(key).completedActivities += 1;
    }
  });

  // Explainable career readiness indicator
  const readinessSignals = [
    { label: 'Roadmap Tasks', value: roadmapCompletionPercent, weight: 0.4 },
    {
      label: 'Skill Coverage',
      value: latestGap?.overallReadinessPercent ?? 0,
      weight: 0.3,
    },
    { label: 'Assessments', value: averageMcqScore ?? 0, weight: 0.15 },
    { label: 'Mock Interviews', value: averageInterviewScore ?? 0, weight: 0.15 },
  ];
  const readinessScore = Math.round(
    readinessSignals.reduce((acc, s) => acc + s.value * s.weight, 0)
  );

  return {
    metrics: {
      completedTasksCount,
      totalRoadmapTasks: tasks.length,
      roadmapCompletionPercent,
      completedTopicsCount,
      submittedProjectsCount,
      skillsImprovedCount: tasks.filter(
        (t) => t.status === 'completed' && t.relatedSkill
      ).length,
      averageMcqScore,
      averageInterviewScore,
    },
    weeklyActivity: Array.from(weeklyMap.values()),
    mcqTrend: mcqScores.slice(0, 8).reverse(),
    interviewTrend: interviewScores.slice(0, 8),
    readiness: {
      score: readinessScore,
      signals: readinessSignals,
      disclaimer:
        'Career readiness reflects your completed tasks, projects, and assessment performance — completing a roadmap does not guarantee employment.',
    },
  };
};

export const getProgressSkills = async (userId) => {
  const [profile, latestGap, activeRoadmap] = await Promise.all([
    StudentProfile.findOne({ userId }).lean(),
    SkillGapReport.findOne({ userId }).sort({ analyzedAt: -1 }).lean(),
    Roadmap.findOne({ userId, status: { $in: ['active', 'completed'] } })
      .sort({ version: -1 })
      .lean(),
  ]);

  const completedSkills = new Set(
    (activeRoadmap?.tasks || [])
      .filter((t) => t.status === 'completed' && t.relatedSkill)
      .map((t) => t.relatedSkill.toLowerCase())
  );

  return {
    recordedSkills: profile?.skills || [],
    latestGapItems: (latestGap?.items || []).map((item) => ({
      ...item,
      roadmapTaskCompleted: completedSkills.has(item.skillName.toLowerCase()),
    })),
  };
};

export const getProgressHistory = async (userId) => {
  const events = await ProgressEvent.find({ userId })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  return events;
};
