import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import StudentProfile from '../models/StudentProfile.js';
import Career from '../models/Career.js';
import Subject from '../models/Subject.js';
import Chapter from '../models/Chapter.js';
import Topic from '../models/Topic.js';
import LearningResource from '../models/LearningResource.js';
import Question from '../models/Question.js';
import SkillGapReport from '../models/SkillGapReport.js';
import Roadmap from '../models/Roadmap.js';
import AssessmentAttempt from '../models/AssessmentAttempt.js';
import InterviewSession from '../models/InterviewSession.js';
import InterviewResponse from '../models/InterviewResponse.js';
import ProgressEvent from '../models/ProgressEvent.js';
import MentorConversation from '../models/MentorConversation.js';

const TARGET_EMAIL = 'krunalsolanki7139@gmail.com';

const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

async function seedDemoStudent() {
  const connected = await connectDB();
  if (!connected) {
    console.error('[SeedDemo] Could not connect to MongoDB.');
    process.exit(1);
  }

  // 1. Find or create user
  let user = await User.findOne({ email: TARGET_EMAIL });
  if (!user) {
    const passwordHash = await bcrypt.hash('DemoUser@123', 10);
    user = await User.create({
      fullName: 'Krunal Solanki',
      email: TARGET_EMAIL,
      passwordHash,
      role: 'student',
      status: 'active',
      isVerified: true,
    });
    console.log(`[SeedDemo] Created student user: ${TARGET_EMAIL} (password: DemoUser@123)`);
  } else {
    user.fullName = user.fullName || 'Krunal Solanki';
    user.role = 'student';
    user.status = 'active';
    user.isVerified = true;
    await user.save();
    console.log(`[SeedDemo] Found existing user: ${TARGET_EMAIL} (${user._id})`);
  }

  const userId = user._id;

  // 2. Fetch real Careers, Subjects, Topics, Questions from DB
  const careers = await Career.find({ isActive: true }).lean();
  const aimlCareer =
    careers.find((c) => /ai\/ml|machine learning/i.test(c.title)) || careers[0];
  const fullStackCareer = careers.find((c) => /full stack/i.test(c.title));
  const sweCareer = careers.find((c) => /software engineer/i.test(c.title));

  const targetCareers = [aimlCareer, fullStackCareer, sweCareer]
    .filter(Boolean)
    .map((c) => c._id);

  const allTopics = await Topic.find({ isPublished: { $ne: false }, isArchived: { $ne: true } })
    .populate({
      path: 'chapterId',
      select: 'title slug subjectId',
      populate: { path: 'subjectId', select: 'name slug' },
    })
    .lean();
  const subjects = await Subject.find().lean();
  const findTopicBySubject = (...names) => {
    const lowerNames = names.map((n) => n.toLowerCase());
    return (
      allTopics.find((t) => lowerNames.includes((t.chapterId?.subjectId?.name || '').toLowerCase())) ||
      allTopics.find((t) =>
        lowerNames.some((n) => (t.chapterId?.subjectId?.name || '').toLowerCase().includes(n))
      ) ||
      allTopics[0] ||
      null
    );
  };
  const findSubjectByName = (...names) => {
    const lowerNames = names.map((n) => n.toLowerCase());
    return (
      subjects.find((s) => lowerNames.includes((s.name || '').toLowerCase())) ||
      subjects.find((s) => lowerNames.some((n) => (s.name || '').toLowerCase().includes(n))) ||
      subjects[0] ||
      null
    );
  };

  const mlTopics = [
    findTopicBySubject('NumPy', 'Python'),
    findTopicBySubject('Mathematics for ML', 'Statistics'),
    findTopicBySubject('Machine Learning Algorithms'),
    findTopicBySubject('Deep Learning'),
    findTopicBySubject('Generative AI', 'NLP'),
    findTopicBySubject('Docker', 'Deployment'),
  ].filter(Boolean);

  const mcqQuestions = await Question.find({ questionType: 'mcq', isPublished: true })
    .limit(15)
    .lean();
  const allQuestions = await Question.find({ isPublished: true }).limit(12).lean();

  const completedTopicIds = mlTopics.slice(0, 4).map((t) => t._id);
  const bookmarkedTopicIds = mlTopics.slice(4, 6).map((t) => t._id);

  // 3. Upsert rich StudentProfile
  await StudentProfile.findOneAndUpdate(
    { userId },
    {
      $set: {
        userId,
        college: 'Vishwakarma Government Engineering College',
        location: 'Ahmedabad, Gujarat, India',
        degree: 'B.E. Computer Engineering',
        branch: 'Computer Engineering',
        semester: 6,
        graduationYear: 2027,
        relevantSubjects: [
          'Data Structures & Algorithms',
          'Database Management Systems',
          'Operating Systems',
          'Computer Networks',
          'Machine Learning',
          'Web Technologies',
        ],
        programmingLanguages: ['Python', 'JavaScript', 'Java', 'SQL', 'C++'],
        skills: [
          { name: 'Python', proficiency: 'advanced' },
          { name: 'JavaScript', proficiency: 'intermediate' },
          { name: 'React', proficiency: 'intermediate' },
          { name: 'Node.js', proficiency: 'intermediate' },
          { name: 'SQL', proficiency: 'intermediate' },
          { name: 'Machine Learning', proficiency: 'intermediate' },
          { name: 'Data Structures & Algorithms', proficiency: 'intermediate' },
          { name: 'Git & GitHub', proficiency: 'intermediate' },
        ],
        developmentDomains: [
          'AI and Machine Learning',
          'Full Stack Development',
          'Backend Engineering',
        ],
        toolsAndTechnologies: [
          'Scikit-learn',
          'Pandas',
          'NumPy',
          'PyTorch',
          'MongoDB',
          'Express.js',
          'Docker',
          'Git',
        ],
        interests: [
          'AI/ML',
          'Software Development',
          'Data Analytics',
          'Cloud and DevOps',
        ],
        projects: [
          {
            title: 'Smart Resume & Skill Gap Analyzer',
            projectType: 'academic',
            description:
              'NLP-powered resume parser using Python, spaCy, and Scikit-learn to match student resumes against job descriptions.',
            techStack: ['Python', 'Scikit-learn', 'FastAPI', 'React'],
            repoUrl: 'https://github.com/krunalsolanki/resume-skill-analyzer',
          },
          {
            title: 'Campus Placement Prep Portal',
            projectType: 'personal',
            description:
              'MERN stack platform with timed CS MCQ quizzes, leaderboard analytics, and chapter-wise revision notes.',
            techStack: ['MongoDB', 'Express.js', 'React', 'Node.js'],
            repoUrl: 'https://github.com/krunalsolanki/campus-prep-portal',
          },
        ],
        internships: [
          {
            company: 'TechNova Solutions',
            role: 'AI/ML & Python Intern',
            duration: 'May 2026 - Jul 2026',
            description:
              'Built data preprocessing pipelines in Pandas and evaluated classification models for customer churn prediction.',
          },
        ],
        certifications: [
          {
            name: 'Machine Learning Specialization',
            issuer: 'DeepLearning.AI / Coursera',
            year: '2026',
          },
          {
            name: 'Full-Stack Web Development',
            issuer: 'freeCodeCamp',
            year: '2025',
          },
        ],
        desiredCareer: aimlCareer?.title || 'AI/ML Engineer',
        targetCareers,
        preferredTechnology: 'Python, PyTorch & MERN Stack',
        preferredStudyHours: 2.5,
        completedTopicIds,
        bookmarkedTopicIds,
        practicedQuestionIds: allQuestions.slice(0, 6).map((q) => q._id),
        understoodQuestionIds: allQuestions.slice(0, 4).map((q) => q._id),
        reviewLaterQuestionIds: allQuestions.slice(6, 8).map((q) => q._id),
      },
    },
    { upsert: true, new: true }
  );
  console.log('[SeedDemo] Upserted StudentProfile');

  // 4. SkillGapReport
  if (aimlCareer) {
    await SkillGapReport.deleteMany({ userId });
    await SkillGapReport.create({
      userId,
      careerId: aimlCareer._id,
      careerTitle: aimlCareer.title,
      profileNotice: 'Evaluated using your recorded skills, projects, and recent assessments.',
      hasMarketSnapshot: true,
      overallReadinessPercent: 72,
      items: [
        {
          skillName: 'Python',
          currentProficiency: 4,
          requiredProficiency: 4,
          gap: 0,
          importance: 'must-have',
          industryRelevance: 96,
          priority: 'low',
          status: 'met',
          suggestedAction: 'Maintain mastery with async & production Python patterns.',
          isAssessmentValidated: true,
        },
        {
          skillName: 'Machine Learning Algorithms',
          currentProficiency: 3,
          requiredProficiency: 4,
          gap: 1,
          importance: 'must-have',
          industryRelevance: 92,
          priority: 'medium',
          status: 'needs_improvement',
          suggestedAction: 'Practice ensemble methods, regularization, and hyperparameter tuning.',
          isAssessmentValidated: true,
        },
        {
          skillName: 'Deep Learning',
          currentProficiency: 1,
          requiredProficiency: 4,
          gap: 3,
          importance: 'must-have',
          industryRelevance: 88,
          priority: 'high',
          status: 'needs_improvement',
          suggestedAction: 'Complete CNNs, backpropagation, and PyTorch training loop modules.',
          isAssessmentValidated: false,
        },
        {
          skillName: 'Statistics & Probability',
          currentProficiency: 3,
          requiredProficiency: 4,
          gap: 1,
          importance: 'must-have',
          industryRelevance: 84,
          priority: 'medium',
          status: 'needs_improvement',
          suggestedAction: 'Revise hypothesis testing, Bayes theorem, and distributions.',
          isAssessmentValidated: true,
        },
        {
          skillName: 'MLOps & Model Deployment',
          currentProficiency: 0,
          requiredProficiency: 3,
          gap: 3,
          importance: 'good-to-have',
          industryRelevance: 81,
          priority: 'high',
          status: 'missing',
          suggestedAction: 'Deploy a trained model behind FastAPI + Docker container.',
          isAssessmentValidated: false,
        },
        {
          skillName: 'SQL',
          currentProficiency: 3,
          requiredProficiency: 3,
          gap: 0,
          importance: 'must-have',
          industryRelevance: 79,
          priority: 'low',
          status: 'met',
          suggestedAction: 'Ready for analytical SQL queries and feature extraction.',
          isAssessmentValidated: true,
        },
      ],
      missingSkills: ['MLOps & Model Deployment'],
      highPrioritySkills: ['Deep Learning', 'MLOps & Model Deployment'],
      mediumPrioritySkills: ['Machine Learning Algorithms', 'Statistics & Probability'],
      analyzedAt: daysAgo(1),
    });
    console.log('[SeedDemo] Created SkillGapReport');
  }

  // 5. Personalized Roadmap (replace existing demo roadmaps for clean showcase)
  if (aimlCareer) {
    await Roadmap.deleteMany({ userId });
    const topicLabel = (t, fallback) =>
      t?.chapterId?.subjectId?.name
        ? `${t.chapterId.subjectId.name} • ${t.title}`
        : t?.title || fallback;
    const t0 = findTopicBySubject('NumPy', 'Python');
    const t1 = findTopicBySubject('Mathematics for ML', 'Statistics');
    const t2 = findTopicBySubject('Machine Learning Algorithms');
    const t3 = findTopicBySubject('Deep Learning');
    const t4 = findTopicBySubject('Generative AI', 'NLP');
    const t5 = findTopicBySubject('Docker', 'Deployment');

    const selectedTopics = [t0, t1, t2, t3, t4, t5].filter(Boolean);
    const subjectTopicIds = allTopics
      .filter((t) =>
        selectedTopics.some(
          (st) => st.chapterId?.subjectId?._id?.toString() === t.chapterId?.subjectId?._id?.toString()
        )
      )
      .map((t) => t._id);

    const dbResources = await LearningResource.find({
      topicId: { $in: subjectTopicIds },
      isPublished: true,
    }).lean();

    const resourcesForTopic = (topic, fallback = []) => {
      if (!topic) return fallback;
      const tid = topic._id.toString();
      const sid = topic.chapterId?.subjectId?._id?.toString();
      const sameSubjectTopicIds = new Set(
        allTopics
          .filter((t) => t.chapterId?.subjectId?._id?.toString() === sid)
          .map((t) => t._id.toString())
      );

      const direct = dbResources.filter((r) => r.topicId?.toString() === tid);
      const subjectVideos = dbResources.filter(
        (r) =>
          sameSubjectTopicIds.has(r.topicId?.toString()) &&
          (r.resourceType === 'youtube_playlist' ||
            r.resourceType === 'video' ||
            /youtube\.com|youtu\.be/i.test(r.url || ''))
      );

      const toEntry = (r) => ({
        title: r.title,
        url: r.url,
        provider:
          r.provider ||
          (r.resourceType === 'youtube_playlist' || r.resourceType === 'video'
            ? 'YouTube'
            : 'Official Docs'),
        resourceType: r.resourceType || 'documentation',
      });

      const directEntries = direct.map(toEntry);
      const hasDirectVideo = directEntries.some(
        (item) =>
          item.resourceType === 'youtube_playlist' ||
          item.resourceType === 'youtube_video' ||
          item.resourceType === 'video' ||
          /youtube\.com|youtu\.be/i.test(item.url || '')
      );
      const extraVideos = hasDirectVideo ? [] : subjectVideos.slice(0, 1).map(toEntry);
      const sourceList =
        directEntries.length > 0 || extraVideos.length > 0
          ? [...directEntries, ...extraVideos]
          : fallback;

      const seenUrls = new Set();
      const combined = [];
      for (const item of sourceList) {
        if (!item?.url || seenUrls.has(item.url)) continue;
        seenUrls.add(item.url);
        combined.push(item);
      }
      return combined.slice(0, 4);
    };

    await Roadmap.create({
      userId,
      careerId: aimlCareer._id,
      careerTitle: aimlCareer.title,
      title: `${aimlCareer.title} Mastery Roadmap`,
      version: 1,
      status: 'active',
      adaptationSummary: '',
      generatedAt: daysAgo(9),
      tasks: [
        {
          title: 'Python & NumPy Data Foundations',
          description:
            'Solidify vectorized array computing, Pandas DataFrames, and clean data preprocessing pipelines for ML workflows.',
          learningObjective: 'Manipulate structured datasets cleanly with NumPy and Pandas.',
          relatedSkill: 'Python',
          relatedTopicId: t0?._id || null,
          relatedTopicTitle: topicLabel(t0, 'NumPy • Array Foundations'),
          difficulty: 'beginner',
          priority: 'high',
          estimatedDuration: '8 hours',
          learningResources: resourcesForTopic(t0, [
            {
              title: 'NumPy Quickstart Documentation',
              url: 'https://numpy.org/doc/stable/user/quickstart.html',
              provider: 'NumPy Docs',
              resourceType: 'documentation',
            },
            {
              title: 'Pandas 10 Minutes Guide',
              url: 'https://pandas.pydata.org/docs/user_guide/10min.html',
              provider: 'Pandas Docs',
              resourceType: 'documentation',
            },
          ]),
          practiceAssignment: {
            title: 'Exploratory Data Analysis Pipeline',
            description: 'Clean and analyze a multi-column student placement dataset.',
            objective: 'Handle missing values, outliers, and feature correlations.',
            requiredTechnologies: ['Python', 'NumPy', 'Pandas'],
            expectedDeliverable: 'Jupyter Notebook with visual EDA summary',
            evaluationCriteria: ['Clean preprocessing', 'Accurate aggregations', 'Clear charts'],
            submissionUrl: 'https://github.com/krunalsolanki/eda-placement-pipeline',
            submittedAt: daysAgo(6),
          },
          status: 'completed',
          order: 1,
          completedAt: daysAgo(6),
        },
        {
          title: 'Mathematics & Statistics for ML',
          description:
            'Master linear algebra transformations, gradient calculus, probability distributions, and hypothesis testing.',
          learningObjective: 'Understand the mathematical intuition behind optimization and loss functions.',
          relatedSkill: 'Statistics & Probability',
          relatedTopicId: t1?._id || null,
          relatedTopicTitle: topicLabel(t1, 'Mathematics for ML'),
          difficulty: 'intermediate',
          priority: 'high',
          estimatedDuration: '10 hours',
          learningResources: resourcesForTopic(t1, [
            {
              title: 'Essence of Linear Algebra',
              url: 'https://www.3blue1brown.com/topics/linear-algebra',
              provider: '3Blue1Brown',
              resourceType: 'video',
            },
          ]),
          practiceAssignment: {
            title: 'Gradient Descent from Scratch',
            description: 'Implement batch and stochastic gradient descent in pure NumPy.',
            objective: 'Visualize loss convergence across learning rates.',
            requiredTechnologies: ['Python', 'NumPy', 'Matplotlib'],
            expectedDeliverable: 'Python script + convergence plot',
            evaluationCriteria: ['Correct partial derivatives', 'Stable convergence'],
            submissionUrl: 'https://github.com/krunalsolanki/gradient-descent-numpy',
            submittedAt: daysAgo(4),
          },
          status: 'completed',
          order: 2,
          completedAt: daysAgo(4),
        },
        {
          title: 'Supervised & Ensemble ML Algorithms',
          description:
            'Build and evaluate regression, decision trees, Random Forests, XGBoost, and cross-validation pipelines.',
          learningObjective: 'Select, tune, and validate classical ML models without data leakage.',
          relatedSkill: 'Machine Learning',
          relatedTopicId: t2?._id || null,
          relatedTopicTitle: topicLabel(t2, 'Machine Learning Algorithms'),
          difficulty: 'intermediate',
          priority: 'high',
          estimatedDuration: '12 hours',
          learningResources: resourcesForTopic(t2, [
            {
              title: 'Scikit-Learn Supervised Learning Guide',
              url: 'https://scikit-learn.org/stable/supervised_learning.html',
              provider: 'Scikit-Learn',
              resourceType: 'documentation',
            },
          ]),
          practiceAssignment: {
            title: 'Customer Churn Prediction Benchmark',
            description: 'Compare Logistic Regression, Random Forest, and Gradient Boosting.',
            objective: 'Achieve F1 > 0.82 using Stratified K-Fold CV.',
            requiredTechnologies: ['Python', 'Scikit-learn', 'Pandas'],
            expectedDeliverable: 'Model comparison notebook + confusion matrix',
            evaluationCriteria: ['No leakage', 'Proper F1/ROC-AUC metrics'],
          },
          status: 'in_progress',
          order: 3,
        },
        {
          title: 'Deep Learning & Neural Networks',
          description:
            'Learn backpropagation, activation functions, regularization (Dropout/BatchNorm), and PyTorch training loops.',
          learningObjective: 'Train and debug multi-layer neural networks and CNNs in PyTorch.',
          relatedSkill: 'Deep Learning',
          relatedTopicId: t3?._id || null,
          relatedTopicTitle: topicLabel(t3, 'Deep Learning'),
          difficulty: 'intermediate',
          priority: 'high',
          estimatedDuration: '14 hours',
          learningResources: resourcesForTopic(t3, [
            {
              title: 'PyTorch 60-Minute Blitz',
              url: 'https://pytorch.org/tutorials/beginner/deep_learning_60min_blitz.html',
              provider: 'PyTorch',
              resourceType: 'tutorial',
            },
          ]),
          practiceAssignment: {
            title: 'Image Classifier with CNN',
            description: 'Train a convolutional neural network on CIFAR-10 with data augmentation.',
            objective: 'Reach >80% validation accuracy with clean training logs.',
            requiredTechnologies: ['Python', 'PyTorch'],
            expectedDeliverable: 'GitHub repo with training script and metrics',
            evaluationCriteria: ['Modular Dataset/DataLoader', 'Validation tracking'],
          },
          status: 'not_started',
          order: 4,
        },
        {
          title: 'NLP & Generative AI Systems',
          description:
            'Explore tokenization, embeddings, Transformer attention, RAG pipelines, and LLM prompt evaluation.',
          learningObjective: 'Build a retrieval-augmented question-answering system.',
          relatedSkill: 'Generative AI',
          relatedTopicId: t4?._id || null,
          relatedTopicTitle: topicLabel(t4, 'Generative AI'),
          difficulty: 'advanced',
          priority: 'medium',
          estimatedDuration: '10 hours',
          learningResources: resourcesForTopic(t4, [
            {
              title: 'Hugging Face NLP Course',
              url: 'https://huggingface.co/learn/nlp-course',
              provider: 'Hugging Face',
              resourceType: 'tutorial',
            },
          ]),
          practiceAssignment: null,
          status: 'not_started',
          order: 5,
        },
        {
          title: 'MLOps & Production Model Deployment',
          description:
            'Package trained models with FastAPI, containerize with Docker, and add inference logging and health checks.',
          learningObjective: 'Ship a reproducible ML inference microservice.',
          relatedSkill: 'MLOps & Deployment',
          relatedTopicId: t5?._id || null,
          relatedTopicTitle: topicLabel(t5, 'Docker & Deployment'),
          difficulty: 'advanced',
          priority: 'high',
          estimatedDuration: '8 hours',
          learningResources: resourcesForTopic(t5, [
            {
              title: 'FastAPI Official User Guide',
              url: 'https://fastapi.tiangolo.com/tutorial/',
              provider: 'FastAPI',
              resourceType: 'documentation',
            },
          ]),
          practiceAssignment: {
            title: 'Containerized ML Prediction API',
            description: 'Wrap your Churn Prediction model in FastAPI + Dockerfile.',
            objective: 'Expose /predict and /health endpoints with Pydantic validation.',
            requiredTechnologies: ['FastAPI', 'Docker', 'Python'],
            expectedDeliverable: 'GitHub repo with Dockerfile and API tests',
            evaluationCriteria: ['Input validation', 'Clean Docker image'],
          },
          status: 'not_started',
          order: 6,
        },
      ],
    });
    console.log('[SeedDemo] Created 6-step AI/ML Roadmap');
  }

  // 6. Assessment Attempts (spread across recent days)
  await AssessmentAttempt.deleteMany({ userId });
  const buildAnswers = (qs, correctCount) =>
    qs.map((q, idx) => ({
      questionId: q._id,
      selectedAnswer: q.options?.[0] || 'A',
      isCorrect: idx < correctCount,
    }));

  if (mcqQuestions.length >= 5) {
    const s0 = findSubjectByName('Python', 'NumPy');
    const s1 = findSubjectByName('Statistics', 'Mathematics for ML');
    const s2 = findSubjectByName('Machine Learning Algorithms', 'DSA');
    const t0 = findTopicBySubject('NumPy', 'Python');
    const t1 = findTopicBySubject('Mathematics for ML', 'Statistics');
    const t2 = findTopicBySubject('Machine Learning Algorithms');

    await AssessmentAttempt.insertMany([
      {
        userId,
        subjectId: s0?._id || null,
        topicId: t0?._id || null,
        attemptType: 'mcq',
        answers: buildAnswers(mcqQuestions.slice(0, 5), 4),
        score: 4,
        totalQuestions: 5,
        correctCount: 4,
        incorrectCount: 1,
        unattemptedCount: 0,
        weakTopics: ['Time Complexity of Tree Traversals'],
        startedAt: daysAgo(6),
        submittedAt: daysAgo(6),
      },
      {
        userId,
        subjectId: s1?._id || null,
        topicId: t1?._id || null,
        attemptType: 'aptitude',
        answers: buildAnswers(mcqQuestions.slice(0, 5), 3),
        score: 3,
        totalQuestions: 5,
        correctCount: 3,
        incorrectCount: 2,
        unattemptedCount: 0,
        weakTopics: ['Conditional Probability', 'Permutations'],
        startedAt: daysAgo(3),
        submittedAt: daysAgo(3),
      },
      {
        userId,
        subjectId: s2?._id || null,
        topicId: t2?._id || null,
        attemptType: 'mcq',
        answers: buildAnswers(mcqQuestions.slice(0, 5), 5),
        score: 5,
        totalQuestions: 5,
        correctCount: 5,
        incorrectCount: 0,
        unattemptedCount: 0,
        weakTopics: [],
        startedAt: daysAgo(1),
        submittedAt: daysAgo(1),
      },
    ]);
    console.log('[SeedDemo] Created 3 AssessmentAttempts');
  }

  // 7. Interview Sessions & Responses
  await InterviewResponse.deleteMany({ userId });
  await InterviewSession.deleteMany({ userId });

  const session1 = await InterviewSession.create({
    userId,
    careerId: aimlCareer?._id || null,
    careerTitle: aimlCareer?.title || 'AI/ML Engineer',
    interviewType: 'technical',
    mode: 'voice',
    difficulty: 'medium',
    durationMinutes: 15,
    currentQuestionText:
      'How do L1 and L2 regularization differ in preventing overfitting, and when would you choose one over the other?',
    questionHistory: [
      'Explain the bias-variance tradeoff in supervised machine learning.',
      'How do L1 and L2 regularization differ in preventing overfitting, and when would you choose one over the other?',
    ],
    status: 'completed',
    overallScore: 79,
    summaryFeedback:
      'Strong conceptual grasp of overfitting and linear model regularization. Add concrete mathematical intuition and feature-selection examples to push answers to 90+.',
    report: {
      technicalPerformance: 81,
      answerQuality: 77,
      correctlyAnswered: 4,
      needsImprovement: 1,
      weakTopics: ['Gradient Boosting Hyperparameters'],
      recommendedStudyMaterial: [
        { title: 'Supervised Learning & Ensembles', path: '/app/learning' },
      ],
      suggestedNextInterview: 'AI/ML Engineer — Hard Technical Mock',
      summaryFeedback:
        'Good clarity and practical examples from your internship project. Practice explaining XGBoost shrinkage and max_depth trade-offs.',
    },
    startedAt: daysAgo(4),
    completedAt: daysAgo(4),
  });

  await InterviewResponse.insertMany([
    {
      sessionId: session1._id,
      userId,
      questionText: 'Explain the bias-variance tradeoff in supervised machine learning.',
      transcript:
        'High bias happens when a model is too simple and underfits the training data, while high variance happens when a model memorizes noise and overfits. Cross-validation helps us balance both.',
      evaluation: {
        score: 8,
        technicalCorrectness: 8,
        conceptualUnderstanding: 9,
        relevance: 9,
        completeness: 7,
        explanationClarity: 8,
        strengths: ['Clear distinction between underfitting and overfitting', 'Mentioned cross-validation'],
        missingConcepts: ['Irreducible error term'],
        improvedSampleAnswer:
          'Total expected error decomposes into Bias^2 + Variance + Irreducible Error. Simple models have high bias/low variance; complex models have low bias/high variance.',
        suggestedRevisionTopics: ['Model Evaluation & Validation'],
      },
      order: 1,
    },
    {
      sessionId: session1._id,
      userId,
      questionText:
        'How do L1 and L2 regularization differ in preventing overfitting, and when would you choose one over the other?',
      transcript:
        'L1 adds absolute weight penalties and drives unimportant weights to zero for feature selection, whereas L2 adds squared penalties and shrinks weights smoothly.',
      evaluation: {
        score: 8,
        technicalCorrectness: 8,
        conceptualUnderstanding: 8,
        relevance: 9,
        completeness: 8,
        explanationClarity: 8,
        strengths: ['Identified sparsity in L1 vs weight decay in L2'],
        missingConcepts: ['Correlated features behavior in ElasticNet'],
        improvedSampleAnswer:
          'Use L1 (Lasso) for sparse feature selection and L2 (Ridge) when many correlated features contribute small effects; combine both with ElasticNet.',
        suggestedRevisionTopics: ['Regularization & Optimization'],
      },
      order: 2,
    },
  ]);

  const session2 = await InterviewSession.create({
    userId,
    careerId: sweCareer?._id || null,
    careerTitle: sweCareer?.title || 'Software Engineer',
    interviewType: 'dsa',
    mode: 'text',
    difficulty: 'medium',
    durationMinutes: 15,
    currentQuestionText:
      'How would you detect a cycle in a linked list in O(1) extra space?',
    questionHistory: [
      'How would you detect a cycle in a linked list in O(1) extra space?',
    ],
    status: 'completed',
    overallScore: 85,
    summaryFeedback:
      'Accurate explanation of Floyd’s Tortoise and Hare algorithm with O(n) time and O(1) space complexity.',
    report: {
      technicalPerformance: 86,
      answerQuality: 84,
      correctlyAnswered: 3,
      needsImprovement: 0,
      weakTopics: [],
      recommendedStudyMaterial: [
        { title: 'Data Structures & Algorithms', path: '/app/learning' },
      ],
      suggestedNextInterview: 'Full Stack Developer — Mixed Mock',
      summaryFeedback: 'Solid DSA fundamentals and clean complexity analysis.',
    },
    startedAt: daysAgo(2),
    completedAt: daysAgo(2),
  });

  await InterviewResponse.create({
    sessionId: session2._id,
    userId,
    questionText: 'How would you detect a cycle in a linked list in O(1) extra space?',
    transcript:
      'Use two pointers: slow moves 1 step and fast moves 2 steps. If they meet, a cycle exists. Time complexity is O(n) and space is O(1).',
    evaluation: {
      score: 9,
      technicalCorrectness: 9,
      conceptualUnderstanding: 9,
      relevance: 9,
      completeness: 8,
      explanationClarity: 9,
      strengths: ['Correct algorithm and Big-O bounds'],
      missingConcepts: ['Finding the cycle entry node by resetting one pointer to head'],
      improvedSampleAnswer:
        'Use Floyd’s cycle detection (slow/fast pointers). Once they meet, reset one pointer to head and advance both by 1 step to find the cycle start.',
      suggestedRevisionTopics: ['Linked Lists'],
    },
    order: 1,
  });
  console.log('[SeedDemo] Created 2 InterviewSessions + InterviewResponses');

  // 8. Progress Events (spread across last 7 days)
  await ProgressEvent.deleteMany({ userId });
  await ProgressEvent.insertMany([
    { userId, eventType: 'roadmap_generated', score: null, completionStatus: 'active', createdAt: daysAgo(9) },
    { userId, eventType: 'topic_completed', completionStatus: 'completed', createdAt: daysAgo(7) },
    { userId, eventType: 'task_completed', completionStatus: 'completed', createdAt: daysAgo(6) },
    { userId, eventType: 'project_submitted', completionStatus: 'submitted', createdAt: daysAgo(6) },
    { userId, eventType: 'assessment_completed', score: 80, completionStatus: 'completed', createdAt: daysAgo(6) },
    { userId, eventType: 'task_completed', completionStatus: 'completed', createdAt: daysAgo(4) },
    { userId, eventType: 'project_submitted', completionStatus: 'submitted', createdAt: daysAgo(4) },
    { userId, eventType: 'interview_completed', score: 79, completionStatus: 'completed', createdAt: daysAgo(4) },
    { userId, eventType: 'assessment_completed', score: 60, completionStatus: 'completed', createdAt: daysAgo(3) },
    { userId, eventType: 'interview_completed', score: 85, completionStatus: 'completed', createdAt: daysAgo(2) },
    { userId, eventType: 'assessment_completed', score: 100, completionStatus: 'completed', createdAt: daysAgo(1) },
    { userId, eventType: 'skill_improved', completionStatus: 'updated', createdAt: daysAgo(1) },
  ]);
  console.log('[SeedDemo] Created 12 ProgressEvents');

  // 9. Mentor Conversation
  await MentorConversation.deleteMany({ userId });
  await MentorConversation.create({
    userId,
    title: 'AI/ML Engineer Interview & Deep Learning Plan',
    careerId: aimlCareer?._id || null,
    messages: [
      {
        role: 'user',
        content:
          'I finished my Python and Math milestones on my AI/ML roadmap. What should I focus on this week before my next mock interview?',
        createdAt: daysAgo(2),
      },
      {
        role: 'assistant',
        content:
          'Great momentum, Krunal! Since you scored 79% on your AI/ML technical mock and already completed your EDA and Gradient Descent projects, focus this week on:\n\n1. **Supervised & Ensemble ML (Step 03)**: Practice Stratified K-Fold CV and XGBoost hyperparameter tuning.\n2. **Bias-Variance & Regularization**: Review L1/L2 vs ElasticNet trade-offs.\n3. **Next Step**: Start your Customer Churn Prediction Benchmark repo and submit the GitHub URL on Step 03.',
        createdAt: daysAgo(2),
      },
    ],
  });
  console.log('[SeedDemo] Created MentorConversation');

  console.log(`[SeedDemo] Successfully seeded all demo data for ${TARGET_EMAIL}`);
  await mongoose.disconnect();
  process.exit(0);
}

seedDemoStudent().catch((err) => {
  console.error('[SeedDemo] Error:', err);
  process.exit(1);
});
