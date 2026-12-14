import Career from '../models/Career.js';
import StudentProfile from '../models/StudentProfile.js';
import SkillGapReport from '../models/SkillGapReport.js';
import '../models/Subject.js';
import '../models/Chapter.js';
import '../models/Skill.js';
import Topic from '../models/Topic.js';
import LearningResource from '../models/LearningResource.js';
import Roadmap from '../models/Roadmap.js';
import RoadmapTemplate from '../models/RoadmapTemplate.js';
import ProgressEvent from '../models/ProgressEvent.js';
import { analyzeSkillGap } from './skillGapService.js';
import { ApiError } from '../utils/apiError.js';

const normalize = (s) => (s || '').toString().trim().toLowerCase();

const SKILL_HUB_ALIASES = {
  'statistics & probability': ['statistics', 'mathematics for ml'],
  'probability & statistics': ['statistics', 'mathematics for ml'],
  'mathematics for ml': ['mathematics for ml', 'statistics'],
  'machine learning': ['machine learning algorithms', 'machine learning'],
  'mlops': ['docker', 'deployment', 'ci/cd'],
  'mlops & deployment': ['docker', 'deployment', 'ci/cd'],
  'mlops & model deployment': ['docker', 'deployment', 'ci/cd'],
  'rest api': ['rest apis', 'express', 'node.js'],
  'rest apis': ['rest apis', 'express', 'node.js'],
  'sql': ['dbms', 'databases'],
  'databases': ['databases', 'dbms'],
  'git': ['git and github', 'git'],
  'git & github': ['git and github', 'git'],
  'data structures & algorithms': ['dsa'],
  'data structures and algorithms': ['dsa'],
  'object-oriented programming': ['oop'],
  'operating systems': ['operating systems'],
  'computer networks': ['computer networks', 'tcp/ip'],
  'python': ['python', 'numpy', 'pandas'],
  'deep learning': ['deep learning'],
  'generative ai': ['generative ai', 'nlp'],
  'nlp': ['nlp', 'generative ai'],
};

const findLearningHubTopic = (skillName, allTopics, usedTopicIds = new Set()) => {
  const key = normalize(skillName);
  if (!key) return null;

  const searchTerms = [key, ...(SKILL_HUB_ALIASES[key] || [])];

  const scoreTopic = (t) => {
    const topicTitle = normalize(t.title);
    const chapterTitle = normalize(t.chapterId?.title);
    const subjectName = normalize(t.chapterId?.subjectId?.name);
    const skillNames = (t.relatedSkillIds || []).map((s) => normalize(s.name));

    let best = 0;
    for (const term of searchTerms) {
      if (subjectName === term || chapterTitle === term || topicTitle === term) best = Math.max(best, 100);
      else if (subjectName.includes(term) || term.includes(subjectName && subjectName.length > 2 ? subjectName : '___')) best = Math.max(best, 80);
      else if (chapterTitle.includes(term)) best = Math.max(best, 70);
      else if (topicTitle.includes(term)) best = Math.max(best, 60);
      else if (skillNames.some((sn) => sn === term || sn.includes(term) || term.includes(sn))) best = Math.max(best, 50);
    }
    if (best > 0 && usedTopicIds.has(t._id.toString())) best -= 15;
    return best;
  };

  let bestTopic = null;
  let bestScore = 0;
  for (const t of allTopics) {
    const s = scoreTopic(t);
    if (s > bestScore) {
      bestScore = s;
      bestTopic = t;
    }
  }
  return bestScore > 0 ? bestTopic : null;
};

const PROJECT_TEMPLATES = [
  {
    match: ['sql', 'dbms', 'database'],
    title: 'Student Database & Sales Analytics SQL Project',
    description: 'Design normalized relational tables and write analytical queries with joins, CTEs, and window functions.',
    objective: 'Demonstrate schema normalization (3NF) and query optimization.',
    requiredTechnologies: ['SQL', 'PostgreSQL / MySQL'],
    expectedDeliverable: 'SQL schema + 15 documented analytical queries in a GitHub repo',
    evaluationCriteria: [
      'Tables normalized without redundant anomalies',
      'Queries use proper indexes, joins, and aggregations',
      'Clear README explaining schema decisions',
    ],
  },
  {
    match: ['node.js', 'express', 'rest api', 'backend'],
    title: 'RESTful Authentication & Student Management API',
    description: 'Build an MVC Express API with JWT HTTP-only cookie auth, Zod validation, and MongoDB persistence.',
    objective: 'Demonstrate production-grade API structure, error handling, and security.',
    requiredTechnologies: ['Node.js', 'Express.js', 'MongoDB', 'JWT'],
    expectedDeliverable: 'GitHub repository with Postman/OpenAPI collection and README',
    evaluationCriteria: [
      'Clean MVC separation (routes, controllers, services, models)',
      'Input validation and centralized error handling',
      'Secure password hashing and HTTP-only cookie auth',
    ],
  },
  {
    match: ['react', 'javascript', 'html', 'frontend'],
    title: 'Interactive Task & Analytics Web Application',
    description: 'Build a responsive React application with reusable components, filtering, and API integration.',
    objective: 'Demonstrate component architecture, state management, and responsive UI.',
    requiredTechnologies: ['React', 'JavaScript', 'Tailwind CSS'],
    expectedDeliverable: 'Deployed web app URL + GitHub source repository',
    evaluationCriteria: [
      'Responsive layout across mobile and desktop viewports',
      'Clean loading, empty, and error states',
      'Accessible keyboard and form interactions',
    ],
  },
  {
    match: ['machine learning', 'python', 'pandas', 'deep learning', 'ai'],
    title: 'End-to-End Classification & Model Evaluation Pipeline',
    description: 'Preprocess a real tabular dataset, compare multiple classifiers using cross-validation, and report metrics.',
    objective: 'Demonstrate data cleaning, feature engineering, and rigorous evaluation.',
    requiredTechnologies: ['Python', 'Pandas', 'scikit-learn'],
    expectedDeliverable: 'Jupyter Notebook + model evaluation report on GitHub',
    evaluationCriteria: [
      'No data leakage between train and test splits',
      'Cross-validation and precision/recall/F1 comparison',
      'Clear interpretation of feature importance and errors',
    ],
  },
  {
    match: ['docker', 'ci/cd', 'aws', 'linux'],
    title: 'Containerized App with Automated CI/CD Pipeline',
    description: 'Write a multi-stage Dockerfile and configure GitHub Actions to test and build on every push.',
    objective: 'Demonstrate reproducible builds and automated quality gates.',
    requiredTechnologies: ['Docker', 'GitHub Actions', 'Linux'],
    expectedDeliverable: 'Repository with Dockerfile, Compose file, and passing CI workflow',
    evaluationCriteria: [
      'Minimal multi-stage Docker image running as non-root',
      'CI pipeline runs automated checks on pull requests',
      'Environment variables externalized cleanly',
    ],
  },
];

const findProjectTemplate = (skillName, careerTitle) => {
  const key = normalize(skillName);
  const found = PROJECT_TEMPLATES.find((tpl) =>
    tpl.match.some((m) => key.includes(m) || m.includes(key))
  );
  if (found) return found;

  return {
    title: `Applied ${skillName} Portfolio Mini-Project`,
    description: `Build a focused hands-on project applying ${skillName} in the context of a ${careerTitle} role.`,
    objective: `Demonstrate practical proficiency in ${skillName}.`,
    requiredTechnologies: [skillName, 'Git & GitHub'],
    expectedDeliverable: 'Public GitHub repository with documentation and test cases',
    evaluationCriteria: [
      'Clean code structure and README',
      'Demonstrates core concepts of the skill',
      'Includes reproducible setup instructions',
    ],
  };
};

export const generatePersonalizedRoadmap = async (userId, careerId) => {
  const [profile, career, allTopics, allResources, adminTemplate] = await Promise.all([
    StudentProfile.findOne({ userId }).lean(),
    Career.findById(careerId).lean(),
    Topic.find({ isPublished: { $ne: false }, isArchived: { $ne: true } })
      .populate('relatedSkillIds', 'name')
      .populate({
        path: 'chapterId',
        select: 'title slug subjectId',
        populate: { path: 'subjectId', select: 'name slug' },
      })
      .lean(),
    LearningResource.find({ isPublished: true, status: { $ne: 'archived' } }).lean(),
    RoadmapTemplate.findOne({
      status: 'published',
      $or: [{ careerId }, { careerTitle: new RegExp(`^${careerId}$`, 'i') }],
    })
      .sort({ updatedAt: -1 })
      .lean(),
  ]);

  if (!career) throw new ApiError(404, 'Career not found.');

  // Ensure we have a fresh skill gap evaluation for this career
  const gapReport = await analyzeSkillGap(userId, careerId);
  const studyHoursPerDay = profile?.preferredStudyHours || 2;
  const semester = profile?.semester || null;

  // Build resource map by topicId and subjectId (so every milestone gets docs + YouTube video)
  const topicSubjectMap = new Map();
  allTopics.forEach((t) => {
    const sid = t.chapterId?.subjectId?._id?.toString();
    if (sid) topicSubjectMap.set(t._id.toString(), sid);
  });

  const resourcesByTopic = new Map();
  const videosBySubject = new Map();
  allResources.forEach((r) => {
    const tid = r.topicId?.toString();
    if (!tid) return;
    const item = {
      title: r.title,
      url: r.url,
      provider: r.provider || (r.resourceType === 'youtube_playlist' || r.resourceType === 'video' ? 'YouTube' : 'Official Docs'),
      resourceType: r.resourceType,
    };
    if (!resourcesByTopic.has(tid)) resourcesByTopic.set(tid, []);
    resourcesByTopic.get(tid).push(item);

    const isYt = r.resourceType === 'video' || r.resourceType === 'youtube_playlist' || /youtube\.com|youtu\.be/i.test(r.url || '');
    const sid = topicSubjectMap.get(tid);
    if (isYt && sid && !videosBySubject.has(sid)) {
      videosBySubject.set(sid, item);
    }
  });

  // Sort gap items: prerequisites / missing foundations first, then high-priority gaps, then medium, then met skills (brief revision)
  const priorityRank = { high: 0, medium: 1, low: 2 };
  const sortedItems = [...(gapReport.items || [])].sort((a, b) => {
    const pDiff = (priorityRank[a.priority] ?? 2) - (priorityRank[b.priority] ?? 2);
    if (pDiff !== 0) return pDiff;
    return b.gap - a.gap;
  });

  const tasks = [];
  const usedTopicIds = new Set();
  let order = 1;

  sortedItems.forEach((item) => {
    const matchingTopic = findLearningHubTopic(item.skillName, allTopics, usedTopicIds);
    // Only include milestones that map to an existing CS Learning Hub topic/chapter
    if (!matchingTopic) return;
    usedTopicIds.add(matchingTopic._id.toString());

    const rawTopicResources =
      resourcesByTopic.get(matchingTopic._id.toString()) || [];
    const subjectSid = matchingTopic.chapterId?.subjectId?._id?.toString();
    const hasVideo = rawTopicResources.some(
      (r) => r.resourceType === 'video' || r.resourceType === 'youtube_playlist' || /youtube\.com|youtu\.be/i.test(r.url || '')
    );
    const subjectVideo = !hasVideo && subjectSid ? videosBySubject.get(subjectSid) : null;
    const topicResources = subjectVideo
      ? [...rawTopicResources, subjectVideo].slice(0, 4)
      : rawTopicResources.slice(0, 4);

    const isAlreadyMet = item.status === 'met';
    const baseHours = isAlreadyMet ? 1.5 : Math.max(2, Math.round(item.gap * 2.5));
    const daysEstimate = Math.max(1, Math.ceil(baseHours / studyHoursPerDay));

    const project = !isAlreadyMet && item.priority === 'high'
      ? findProjectTemplate(item.skillName, career.title)
      : null;

    tasks.push({
      title: isAlreadyMet
        ? `Quick Review: ${item.skillName}`
        : `Master ${item.skillName} (Level ${item.currentProficiency} → ${item.requiredProficiency})`,
      description: isAlreadyMet
        ? `You already meet the target level (${item.currentProficiency}/${item.requiredProficiency}) for ${item.skillName}. Complete a brief refresher and interview check.`
        : item.suggestedAction,
      learningObjective: isAlreadyMet
        ? `Validate and retain ${item.skillName} readiness for ${career.title} interviews.`
        : `Close the ${item.gap}-point proficiency gap in ${item.skillName} for ${career.title}.`,
      relatedSkill: item.skillName,
      relatedTopicId: matchingTopic._id,
      relatedTopicTitle: matchingTopic.chapterId?.subjectId?.name
        ? `${matchingTopic.chapterId.subjectId.name} • ${matchingTopic.title}`
        : matchingTopic.title,
      difficulty:
        item.requiredProficiency >= 4
          ? 'advanced'
          : item.currentProficiency >= 2
          ? 'intermediate'
          : 'beginner',
      priority: item.priority,
      estimatedDuration: `${baseHours} hrs (~${daysEstimate} day${daysEstimate === 1 ? '' : 's'} at ${studyHoursPerDay}h/day)`,
      learningResources: topicResources,
      practiceAssignment: project,
      status: 'not_started',
      order: order++,
    });
  });

  // Incorporate published Admin RoadmapTemplate stages if present for this career
  const matchedTemplate =
    adminTemplate ||
    (await RoadmapTemplate.findOne({
      status: 'published',
      careerTitle: new RegExp(`^${career.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
    })
      .sort({ updatedAt: -1 })
      .lean());

  if (matchedTemplate?.stages?.length) {
    matchedTemplate.stages
      .slice()
      .sort((a, b) => (a.order || 0) - (b.order || 0))
      .forEach((stage) => {
        const alreadyCovered = tasks.some(
          (t) =>
            normalize(t.title) === normalize(stage.title) ||
            (stage.relatedSkill && normalize(t.relatedSkill) === normalize(stage.relatedSkill))
        );
        if (!alreadyCovered) {
          const stageTopic = findLearningHubTopic(
            stage.relatedSkill || stage.title,
            allTopics,
            usedTopicIds
          );
          if (!stageTopic) return;
          usedTopicIds.add(stageTopic._id.toString());

          tasks.push({
            title: stage.title,
            description: stage.description || `Admin-curated stage for ${career.title}.`,
            learningObjective: `Complete ${stage.title} as part of ${matchedTemplate.title}.`,
            relatedSkill: stage.relatedSkill || career.title,
            relatedTopicId: stageTopic._id,
            relatedTopicTitle: stageTopic.chapterId?.subjectId?.name
              ? `${stageTopic.chapterId.subjectId.name} • ${stageTopic.title}`
              : stageTopic.title,
            difficulty: matchedTemplate.difficulty || 'intermediate',
            priority: stage.priority || 'medium',
            estimatedDuration: stage.estimatedDuration || '4 hours',
            learningResources: resourcesByTopic.get(stageTopic._id.toString()) || [],
            practiceAssignment: stage.projectRequirement
              ? {
                  title: `${stage.title} Practice`,
                  description: stage.projectRequirement,
                  objective: stage.projectRequirement,
                  requiredTechnologies: matchedTemplate.requiredSkills || [],
                  expectedDeliverable: 'Public GitHub repository',
                  evaluationCriteria: ['Meets stage requirements'],
                }
              : null,
            status: 'not_started',
            order: order++,
          });
        }
      });
  }

  // Final Capstone Task tailored to the career (linked to a real Learning Hub topic)
  const capstone = findProjectTemplate(career.title, career.title);
  const capstoneTopic =
    findLearningHubTopic(
      (career.requiredSkills || [])[0]?.name || career.title,
      allTopics,
      usedTopicIds
    ) || tasks[tasks.length - 1];

  if (capstoneTopic) {
    tasks.push({
      title: `Capstone Portfolio Project: ${career.exampleProjects?.[0] || capstone.title}`,
      description: `Combine your ${career.title} skills into a complete portfolio project ready for technical interviews.`,
      learningObjective: `Demonstrate end-to-end ${career.title} competency with clean code, documentation, and live deployment.`,
      relatedSkill: career.title,
      relatedTopicId: capstoneTopic.relatedTopicId || capstoneTopic._id,
      relatedTopicTitle:
        capstoneTopic.relatedTopicTitle ||
        (capstoneTopic.chapterId?.subjectId?.name
          ? `${capstoneTopic.chapterId.subjectId.name} • ${capstoneTopic.title}`
          : capstoneTopic.title),
      difficulty: 'advanced',
      priority: 'high',
      estimatedDuration: `10 hrs (~${Math.max(2, Math.ceil(10 / studyHoursPerDay))} days)`,
      learningResources: [],
      practiceAssignment: {
        title: career.exampleProjects?.[0] || capstone.title,
        description: `Build and document a production-style ${career.title} project.`,
        objective: `Showcase job-ready skills across ${(career.toolsAndTechnologies || []).slice(0, 4).join(', ')}.`,
        requiredTechnologies: (career.toolsAndTechnologies || []).slice(0, 5),
        expectedDeliverable: 'Public GitHub repository + deployed demo URL',
        evaluationCriteria: [
          'Clean architecture and modular code',
          'Error handling, validation, and responsive UX or API tests',
          'Clear README explaining design trade-offs',
        ],
      },
      status: 'not_started',
      order: order++,
    });
  }

  // Preserve prior roadmap versions instead of silently overwriting
  const latestExisting = await Roadmap.findOne({ userId }).sort({ version: -1 }).lean();
  const nextVersion = latestExisting ? (latestExisting.version || 1) + 1 : 1;

  await Roadmap.updateMany(
    { userId, status: 'active' },
    { $set: { status: 'archived' } }
  );

  const adaptationSummary = `Adapted for ${career.title} (v${nextVersion}) using ${
    profile?.skills?.length || 0
  } recorded skills, ${gapReport.highPrioritySkills?.length || 0} high-priority gaps, ${
    semester ? `Semester ${semester}` : 'your current academic stage'
  }, and ${studyHoursPerDay} hrs/day study pace.`;

  const roadmap = await Roadmap.create({
    userId,
    careerId: career._id,
    careerTitle: career.title,
    title: `${career.title} Personalized Roadmap`,
    version: nextVersion,
    status: 'active',
    adaptationSummary,
    tasks,
    generatedAt: new Date(),
  });

  await ProgressEvent.create({
    userId,
    eventType: 'roadmap_generated',
    refModel: 'Roadmap',
    refId: roadmap._id,
    completionStatus: 'active',
    metadata: { title: roadmap.title, version: nextVersion },
  });

  return roadmap;
};

export const getCurrentRoadmap = async (userId) => {
  const [active, versions] = await Promise.all([
    Roadmap.findOne({ userId, status: { $in: ['active', 'completed'] } })
      .sort({ version: -1 })
      .lean(),
    Roadmap.find({ userId })
      .select('title careerTitle version status generatedAt')
      .sort({ version: -1 })
      .lean(),
  ]);

  return { roadmap: active || null, versions };
};

export const getRoadmapById = async (userId, roadmapId) => {
  const roadmap = await Roadmap.findOne({ _id: roadmapId, userId }).lean();
  if (!roadmap) throw new ApiError(404, 'Roadmap not found.');
  return roadmap;
};

export const updateRoadmapTask = async (userId, roadmapId, taskId, { status, submissionUrl }) => {
  const roadmap = await Roadmap.findOne({ _id: roadmapId, userId });
  if (!roadmap) throw new ApiError(404, 'Roadmap not found.');

  const task = roadmap.tasks.id(taskId);
  if (!task) throw new ApiError(404, 'Roadmap task not found.');

  const previousStatus = task.status;

  if (status) {
    task.status = status;
    task.completedAt = status === 'completed' ? new Date() : null;
  }

  if (submissionUrl !== undefined && task.practiceAssignment) {
    task.practiceAssignment.submissionUrl = submissionUrl.trim();
    if (submissionUrl.trim()) {
      task.practiceAssignment.submittedAt = new Date();
    }
  }

  const allCompleted = roadmap.tasks.length > 0 && roadmap.tasks.every((t) => t.status === 'completed');
  if (allCompleted) {
    roadmap.status = 'completed';
  } else if (roadmap.status === 'completed') {
    roadmap.status = 'active';
  }

  await roadmap.save();

  if (status === 'completed' && previousStatus !== 'completed') {
    await ProgressEvent.create({
      userId,
      eventType: 'task_completed',
      refModel: 'Roadmap',
      refId: roadmap._id,
      completionStatus: 'completed',
      metadata: { taskTitle: task.title, relatedSkill: task.relatedSkill },
    });
  } else if (status === 'in_progress' && previousStatus === 'not_started') {
    await ProgressEvent.create({
      userId,
      eventType: 'task_started',
      refModel: 'Roadmap',
      refId: roadmap._id,
      completionStatus: 'in_progress',
      metadata: { taskTitle: task.title },
    });
  }

  if (submissionUrl && submissionUrl.trim()) {
    await ProgressEvent.create({
      userId,
      eventType: 'project_submitted',
      refModel: 'Roadmap',
      refId: roadmap._id,
      completionStatus: 'submitted',
      metadata: {
        taskTitle: task.title,
        projectTitle: task.practiceAssignment?.title || task.title,
        submissionUrl: submissionUrl.trim(),
      },
    });
  }

  return roadmap;
};
