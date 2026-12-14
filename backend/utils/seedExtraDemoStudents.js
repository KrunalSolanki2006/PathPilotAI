import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import StudentProfile from '../models/StudentProfile.js';
import Career from '../models/Career.js';
import Subject from '../models/Subject.js';
import '../models/Chapter.js';
import Topic from '../models/Topic.js';
import Question from '../models/Question.js';
import SkillGapReport from '../models/SkillGapReport.js';
import Roadmap from '../models/Roadmap.js';
import AssessmentAttempt from '../models/AssessmentAttempt.js';
import InterviewSession from '../models/InterviewSession.js';
import ProgressEvent from '../models/ProgressEvent.js';

const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

const DEMO_STUDENTS = [
  {
    name: 'Parshwa Dasadiya',
    email: 'parshwa.dasadiya@pathpilot.demo',
    semester: 6,
    graduationYear: 2027,
    careerMatch: /full stack/i,
    careerFallback: 'Full Stack Developer',
    languages: ['JavaScript', 'TypeScript', 'Python', 'SQL'],
    skills: [
      { name: 'React', proficiency: 'advanced' },
      { name: 'Node.js', proficiency: 'intermediate' },
      { name: 'Express.js', proficiency: 'intermediate' },
      { name: 'MongoDB', proficiency: 'intermediate' },
      { name: 'REST APIs', proficiency: 'intermediate' },
    ],
    interests: ['Software Development', 'Web Development'],
    highGaps: ['Docker', 'System Design'],
    mediumGaps: ['TypeScript', 'Testing'],
    readiness: 76,
    interviewScore: 84,
    interviewType: 'technical',
    mcqCorrect: [4, 5],
    daysOffset: 2,
  },
  {
    name: 'Deep Chovatiya',
    email: 'deep.chovatiya@pathpilot.demo',
    semester: 6,
    graduationYear: 2027,
    careerMatch: /backend/i,
    careerFallback: 'Backend Developer',
    languages: ['Java', 'JavaScript', 'SQL', 'Go'],
    skills: [
      { name: 'Node.js', proficiency: 'advanced' },
      { name: 'DBMS', proficiency: 'intermediate' },
      { name: 'REST APIs', proficiency: 'advanced' },
      { name: 'DSA', proficiency: 'intermediate' },
    ],
    interests: ['Software Development', 'Cloud and DevOps'],
    highGaps: ['Kubernetes', 'Caching & Redis'],
    mediumGaps: ['Docker', 'System Design'],
    readiness: 79,
    interviewScore: 81,
    interviewType: 'technical',
    mcqCorrect: [4, 4],
    daysOffset: 4,
  },
  {
    name: 'Krishna Solanki',
    email: 'krishna.solanki@pathpilot.demo',
    semester: 4,
    graduationYear: 2028,
    careerMatch: /data analyst/i,
    careerFallback: 'Data Analyst',
    languages: ['Python', 'SQL'],
    skills: [
      { name: 'Python', proficiency: 'intermediate' },
      { name: 'Pandas', proficiency: 'intermediate' },
      { name: 'SQL', proficiency: 'intermediate' },
      { name: 'Statistics', proficiency: 'beginner' },
    ],
    interests: ['Data Analytics', 'AI/ML'],
    highGaps: ['Statistics', 'Power BI / Visualization'],
    mediumGaps: ['NumPy', 'SQL Optimization'],
    readiness: 68,
    interviewScore: 76,
    interviewType: 'hr',
    mcqCorrect: [3, 4],
    daysOffset: 5,
  },
  {
    name: 'Harshil Bhayani',
    email: 'harshil.bhayani@pathpilot.demo',
    semester: 8,
    graduationYear: 2026,
    careerMatch: /cloud|devops/i,
    careerFallback: 'Cloud/DevOps Engineer',
    languages: ['Python', 'Bash', 'Go'],
    skills: [
      { name: 'Linux', proficiency: 'advanced' },
      { name: 'Docker', proficiency: 'advanced' },
      { name: 'AWS', proficiency: 'intermediate' },
      { name: 'CI/CD', proficiency: 'intermediate' },
    ],
    interests: ['Cloud and DevOps', 'Networking and Cybersecurity'],
    highGaps: ['Kubernetes', 'Terraform'],
    mediumGaps: ['Monitoring & Observability'],
    readiness: 82,
    interviewScore: 88,
    interviewType: 'technical',
    mcqCorrect: [5, 4],
    daysOffset: 1,
  },
];

async function seedExtraDemoStudents() {
  const connected = await connectDB();
  if (!connected) {
    console.error('[SeedExtra] Could not connect to MongoDB.');
    process.exit(1);
  }

  const [careers, subjects, allTopics, mcqQuestions] = await Promise.all([
    Career.find({ isActive: true }).lean(),
    Subject.find().lean(),
    Topic.find({ isPublished: { $ne: false } })
      .populate({
        path: 'chapterId',
        select: 'title subjectId',
        populate: { path: 'subjectId', select: 'name' },
      })
      .lean(),
    Question.find({ questionType: 'mcq', isPublished: true }).limit(10).lean(),
  ]);

  const passwordHash = await bcrypt.hash('DemoUser@123', 10);

  for (const cfg of DEMO_STUDENTS) {
    let user = await User.findOne({ email: cfg.email });
    if (!user) {
      user = await User.create({
        name: cfg.name,
        email: cfg.email,
        passwordHash,
        role: 'student',
        status: 'active',
        isVerified: true,
        lastLoginAt: daysAgo(cfg.daysOffset),
        createdAt: daysAgo(cfg.daysOffset + 12),
      });
    } else {
      user.name = cfg.name;
      user.status = 'active';
      user.lastLoginAt = daysAgo(cfg.daysOffset);
      await user.save();
    }

    const userId = user._id;
    const career = careers.find((c) => cfg.careerMatch.test(c.title)) || careers[0];
    const careerTitle = career?.title || cfg.careerFallback;

    const matchedTopics = allTopics
      .filter((t) =>
        cfg.skills.some((s) =>
          (t.chapterId?.subjectId?.name || '').toLowerCase().includes(s.name.toLowerCase().split(' ')[0])
        )
      )
      .slice(0, 4);
    const topicList = matchedTopics.length ? matchedTopics : allTopics.slice(0, 4);

    await StudentProfile.findOneAndUpdate(
      { userId },
      {
        $set: {
          userId,
          college: 'Vishwakarma Government Engineering College',
          location: 'Ahmedabad, Gujarat, India',
          degree: 'B.E. Computer Engineering',
          branch: 'Computer Engineering',
          semester: cfg.semester,
          graduationYear: cfg.graduationYear,
          programmingLanguages: cfg.languages,
          skills: cfg.skills,
          interests: cfg.interests,
          desiredCareer: careerTitle,
          targetCareers: career ? [career._id] : [],
          preferredStudyHours: 2,
          completedTopicIds: topicList.slice(0, 2).map((t) => t._id),
          bookmarkedTopicIds: topicList.slice(2, 4).map((t) => t._id),
        },
      },
      { upsert: true, new: true }
    );

    await SkillGapReport.deleteMany({ userId });
    await SkillGapReport.create({
      userId,
      careerId: career?._id || null,
      careerTitle,
      overallReadinessPercent: cfg.readiness,
      items: cfg.skills.map((s) => ({
        skillName: s.name,
        currentProficiency: s.proficiency === 'advanced' ? 4.5 : s.proficiency === 'intermediate' ? 3.0 : 1.5,
        requiredProficiency: 4.0,
        gap: s.proficiency === 'advanced' ? 0 : s.proficiency === 'intermediate' ? 1.0 : 2.5,
        importance: 'must-have',
        industryRelevance: 85,
        priority: s.proficiency === 'beginner' ? 'high' : s.proficiency === 'intermediate' ? 'medium' : 'low',
        status: s.proficiency === 'advanced' ? 'met' : 'needs_improvement',
        suggestedAction: `Strengthen ${s.name} through CS Learning Hub chapters.`,
      })),
      missingSkills: cfg.highGaps.slice(0, 1),
      highPrioritySkills: cfg.highGaps,
      mediumPrioritySkills: cfg.mediumGaps,
      analyzedAt: daysAgo(cfg.daysOffset),
    });

    await Roadmap.deleteMany({ userId });
    if (career) {
      await Roadmap.create({
        userId,
        careerId: career._id,
        careerTitle,
        title: `${careerTitle} Personalized Roadmap`,
        version: 1,
        status: 'active',
        generatedAt: daysAgo(cfg.daysOffset + 3),
        tasks: topicList.map((t, idx) => ({
          title: `Master ${t.chapterId?.subjectId?.name || t.title}`,
          description: `Complete ${t.title} in CS Learning Hub.`,
          learningObjective: `Build proficiency in ${t.title}.`,
          relatedSkill: t.chapterId?.subjectId?.name || cfg.skills[0]?.name || 'CS Core',
          relatedTopicId: t._id,
          relatedTopicTitle: t.chapterId?.subjectId?.name
            ? `${t.chapterId.subjectId.name} • ${t.title}`
            : t.title,
          difficulty: idx === 0 ? 'beginner' : 'intermediate',
          priority: idx < 2 ? 'high' : 'medium',
          estimatedDuration: '6 hours',
          status: idx === 0 ? 'completed' : idx === 1 ? 'in_progress' : 'not_started',
          order: idx + 1,
          ...(idx === 0 ? { completedAt: daysAgo(cfg.daysOffset) } : {}),
        })),
      });
    }

    await AssessmentAttempt.deleteMany({ userId });
    if (mcqQuestions.length >= 5) {
      await AssessmentAttempt.insertMany(
        cfg.mcqCorrect.map((correct, i) => ({
          userId,
          subjectId: subjects[i % subjects.length]?._id || null,
          topicId: topicList[0]?._id || null,
          attemptType: 'mcq',
          answers: mcqQuestions.slice(0, 5).map((q, qi) => ({
            questionId: q._id,
            selectedAnswer: q.options?.[0] || 'A',
            isCorrect: qi < correct,
          })),
          score: correct,
          totalQuestions: 5,
          correctCount: correct,
          incorrectCount: 5 - correct,
          unattemptedCount: 0,
          startedAt: daysAgo(cfg.daysOffset + i * 2),
          submittedAt: daysAgo(cfg.daysOffset + i * 2),
        }))
      );
    }

    await InterviewSession.deleteMany({ userId });
    await InterviewSession.create({
      userId,
      careerId: career?._id || null,
      careerTitle,
      interviewType: cfg.interviewType,
      mode: 'voice',
      difficulty: 'medium',
      durationMinutes: 15,
      status: 'completed',
      overallScore: cfg.interviewScore,
      summaryFeedback: `Strong ${careerTitle} fundamentals demonstrated during mock interview.`,
      startedAt: daysAgo(cfg.daysOffset),
      completedAt: daysAgo(cfg.daysOffset),
    });

    await ProgressEvent.deleteMany({ userId });
    await ProgressEvent.insertMany([
      {
        userId,
        eventType: 'topic_completed',
        refModel: 'Topic',
        refId: topicList[0]?._id || null,
        metadata: { title: topicList[0]?.title || 'Core CS' },
        createdAt: daysAgo(cfg.daysOffset),
      },
      {
        userId,
        eventType: 'interview_completed',
        refModel: 'InterviewSession',
        score: cfg.interviewScore,
        metadata: { title: `${careerTitle} Mock` },
        createdAt: daysAgo(cfg.daysOffset),
      },
    ]);

    console.log(`[SeedExtra] Seeded ${cfg.name} (${careerTitle}, Sem ${cfg.semester})`);
  }

  await mongoose.disconnect();
  console.log('[SeedExtra] Done seeding 4 additional demo students.');
}

seedExtraDemoStudents().catch((err) => {
  console.error('[SeedExtra] Error:', err);
  process.exit(1);
});
