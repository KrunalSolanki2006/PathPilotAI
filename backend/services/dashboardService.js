import User from '../models/User.js';
import StudentProfile from '../models/StudentProfile.js';
import Roadmap from '../models/Roadmap.js';
import AssessmentAttempt from '../models/AssessmentAttempt.js';
import InterviewSession from '../models/InterviewSession.js';
import Topic from '../models/Topic.js';
import { computeProfileCompletion } from './profileService.js';

const buildRecommendedNextStep = ({
  profileCompletion,
  profile,
  activeRoadmap,
  completedTopicsCount,
}) => {
  if (profileCompletion < 50) {
    return {
      title: 'Complete your student profile',
      description:
        'Add your branch, semester, programming languages, and desired career so PathPilot AI can personalize your learning direction.',
      actionLabel: 'Complete Profile',
      actionPath: '/app/profile',
    };
  }

  if (!profile?.desiredCareer) {
    return {
      title: 'Set your target Computer Science career',
      description:
        'Choose a desired career path in your profile to align your learning roadmap and skill-gap tracking.',
      actionLabel: 'Set Career Goal',
      actionPath: '/app/profile',
    };
  }

  if (activeRoadmap) {
    const nextTask = (activeRoadmap.tasks || []).find((t) => t.status !== 'completed');
    if (nextTask) {
      return {
        title: `Continue roadmap task: ${nextTask.title}`,
        description:
          nextTask.description || 'Keep building momentum on your active career roadmap.',
        actionLabel: 'View Roadmap',
        actionPath: '/app/roadmap',
      };
    }
  }

  if (completedTopicsCount === 0) {
    return {
      title: 'Start your first CS Learning Hub topic',
      description:
        'Explore Core Computer Science or Web Development topics and mark your first topic completed.',
      actionLabel: 'Open Learning Hub',
      actionPath: '/app/learning',
    };
  }

  return {
    title: 'Continue building in the CS Learning Hub',
    description: `You have completed ${completedTopicsCount} topic${
      completedTopicsCount === 1 ? '' : 's'
    } toward your ${profile.desiredCareer} goal. Keep your daily ${
      profile.preferredStudyHours || 2
    }h study streak going.`,
    actionLabel: 'Explore Next Topic',
    actionPath: '/app/learning',
  };
};

export const getDashboardSummary = async (userId) => {
  const [user, profile, activeRoadmap, recentAssessments, recentInterviews, totalTopics] =
    await Promise.all([
      User.findById(userId).select('name email').lean(),
      StudentProfile.findOne({ userId }).populate('targetCareers', 'title slug').lean(),
      Roadmap.findOne({ userId, status: 'active' }).populate('careerId', 'title').lean(),
      AssessmentAttempt.find({ userId }).sort({ submittedAt: -1, createdAt: -1 }).limit(6).lean(),
      InterviewSession.find({ userId, status: 'completed' }).sort({ completedAt: -1, endedAt: -1 }).limit(5).lean(),
      Topic.countDocuments(),
    ]);

  const profileCompletion = computeProfileCompletion(user, profile);
  const isOnboarded = profileCompletion >= 50;

  const skills = profile?.skills || [];
  const skillSummary = {
    totalSkills: skills.length,
    languagesCount: profile?.programmingLanguages?.length || 0,
    byProficiency: [
      { level: 'Beginner', count: skills.filter((s) => s.proficiency === 'beginner').length },
      {
        level: 'Intermediate',
        count: skills.filter((s) => s.proficiency === 'intermediate').length,
      },
      { level: 'Advanced', count: skills.filter((s) => s.proficiency === 'advanced').length },
    ],
  };

  const completedTopicsCount = profile?.completedTopicIds?.length || 0;
  const bookmarkedTopicsCount = profile?.bookmarkedTopicIds?.length || 0;

  const upcomingMilestones = activeRoadmap
    ? (activeRoadmap.tasks || []).filter((t) => t.status !== 'completed').slice(0, 4)
    : [];

  const recentMcqPerformance = recentAssessments
    .slice()
    .reverse()
    .map((attempt, idx) => ({
      label: `Attempt ${idx + 1}`,
      scorePercent:
        attempt.totalQuestions > 0
          ? attempt.score > attempt.totalQuestions && attempt.score <= 100
            ? Math.round(attempt.score)
            : Math.min(100, Math.round((attempt.score / attempt.totalQuestions) * 100))
          : 0,
      date: attempt.submittedAt || attempt.completedAt || attempt.createdAt,
    }));

  const recentInterviewPerformance = recentInterviews
    .slice()
    .reverse()
    .map((session, idx) => ({
      label: `Mock ${idx + 1}`,
      score: session.overallScore ?? 0,
      mode: session.mode,
      date: session.completedAt || session.endedAt,
    }));

  // Career compatibility only computed when student has skills & a desired career
  let careerCompatibilityScore = null;
  if (profile?.desiredCareer && (skills.length > 0 || skillSummary.languagesCount > 0)) {
    const weightedPoints =
      skills.reduce((acc, s) => {
        if (s.proficiency === 'advanced') return acc + 15;
        if (s.proficiency === 'intermediate') return acc + 10;
        return acc + 6;
      }, 0) +
      skillSummary.languagesCount * 8;
    careerCompatibilityScore = Math.min(95, Math.max(20, weightedPoints));
  }

  const recommendedNextStep = buildRecommendedNextStep({
    profileCompletion,
    profile,
    activeRoadmap,
    completedTopicsCount,
  });

  return {
    studentName: user?.name || 'Student',
    profileCompletion,
    isOnboarded,
    selectedCareer:
      profile?.desiredCareer || profile?.targetCareers?.[0]?.title || null,
    careerCompatibilityScore,
    skillSummary,
    activeRoadmap: activeRoadmap
      ? {
          id: activeRoadmap._id,
          title: activeRoadmap.title,
          careerTitle: activeRoadmap.careerId?.title || profile?.desiredCareer || '',
          totalMilestones: activeRoadmap.tasks?.length || 0,
          completedMilestones: (activeRoadmap.tasks || []).filter(
            (t) => t.status === 'completed'
          ).length,
        }
      : null,
    learningStats: {
      completedTopicsCount,
      bookmarkedTopicsCount,
      totalTopicsAvailable: totalTopics,
    },
    upcomingMilestones,
    recentMcqPerformance,
    recentInterviewPerformance,
    recommendedNextStep,
  };
};
