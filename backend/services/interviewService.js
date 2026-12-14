import config from '../config/env.js';
import Career from '../models/Career.js';
import StudentProfile from '../models/StudentProfile.js';
import SkillGapReport from '../models/SkillGapReport.js';
import InterviewSession from '../models/InterviewSession.js';
import InterviewResponse from '../models/InterviewResponse.js';
import ProgressEvent from '../models/ProgressEvent.js';
import { synthesizeSpeechChunks, transcribeAudioBuffer } from './voiceService.js';
import { ApiError } from '../utils/apiError.js';

const STAGE_HIERARCHIES = {
  hr: [
    'Introduction',
    'Personal Background',
    'Career Motivation',
    'Situational Questions',
    'Career Expectations',
    'Candidate Questions',
  ],
  technical: [
    'Technical Introduction',
    'Fundamentals',
    'Core Technical Knowledge',
    'Practical Scenarios',
    'Project Discussion',
    'Advanced Questions',
  ],
  behavioural: [
    'Teamwork & Collaboration',
    'Leadership & Ownership',
    'Conflict Resolution',
    'Problem-Solving (STAR)',
    'Adaptability & Failure',
  ],
  subject: [
    'Fundamental Definitions',
    'Conceptual Understanding',
    'Practical Applications',
    'Scenario-Based Questions',
  ],
  dsa: [
    'Programming Fundamentals',
    'Data Structures',
    'Algorithms',
    'Problem-Solving Challenge',
  ],
  mixed: [
    'Introduction',
    'Core Fundamentals',
    'Practical Scenarios',
    'Behavioural & Ownership',
  ],
};

const getStagesForType = (type) => STAGE_HIERARCHIES[type] || STAGE_HIERARCHIES.technical;

const getInterviewerIdentity = (type) => {
  if (type === 'hr' || type === 'behavioural') {
    return {
      interviewerName: 'Priya Nair',
      interviewerTitle: 'Lead Talent & HR Partner',
    };
  }
  return {
    interviewerName: 'Sarah Williams',
    interviewerTitle: 'Senior Technical Interviewer',
  };
};

const callGroqJson = async (messages) => {
  if (!config.groqApiKey || config.groqApiKey === 'your_groq_api_key') {
    return null;
  }
  if (!config.groqChatModel || config.groqChatModel === 'your_available_chat_model') {
    return null;
  }

  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.groqApiKey}`,
      },
      body: JSON.stringify({
        model: config.groqChatModel,
        temperature: 0.35,
        response_format: { type: 'json_object' },
        messages,
      }),
      signal: AbortSignal.timeout(25000),
    });

    if (!res.ok) return null;
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content;
    return content ? JSON.parse(content) : null;
  } catch {
    return null;
  }
};

const buildTypeInstructions = (sessionContext) => {
  const {
    interviewType,
    careerTitle,
    experienceLevel,
    difficulty,
    selectedSubject,
    selectedTopics,
    technicalDepth,
    programmingLanguage,
    targetCompany,
  } = sessionContext;

  const baseBehavior = `You are ${sessionContext.interviewerName}, ${sessionContext.interviewerTitle}.
Maintain a neutral, professional human interviewer demeanor:
- Ask ONE clear, spoken-friendly question at a time (under 55 words).
- Never reveal expected answers or give hints unless asked.
- Do not praise poor/incomplete answers; acknowledge briefly and probe deeper or move on.
- Never claim to measure personality, intelligence, eye contact, or body language.`;

  if (interviewType === 'hr') {
    return `${baseBehavior}
Interview Type: HR Interview for ${careerTitle} (${experienceLevel}, ${difficulty}).
${targetCompany ? `Target Company/Context: ${targetCompany}.` : ''}
Focus on background, motivation, cultural fit, teamwork, handling feedback, and expectations.`;
  }

  if (interviewType === 'behavioural') {
    return `${baseBehavior}
Interview Type: Behavioural Interview using the STAR framework (Situation, Task, Action, Result) for ${careerTitle} (${experienceLevel}).
${targetCompany ? `Target Company/Context: ${targetCompany}.` : ''}
Probe whether the candidate gives concrete situations, personal actions, and measurable results.`;
  }

  if (interviewType === 'subject') {
    return `${baseBehavior}
Interview Type: Subject-Based Technical Interview.
Subject: ${selectedSubject || 'Core Computer Science'}.
Topics: ${(selectedTopics || []).join(', ') || 'Core syllabus topics'}.
Depth: ${technicalDepth || difficulty}.
Generate questions strictly from the selected subject and topics, progressing from definitions to practical scenarios.`;
  }

  if (interviewType === 'dsa') {
    return `${baseBehavior}
Interview Type: DSA & Coding Interview (${difficulty}, Language: ${programmingLanguage || 'Python/C++/Java'}).
Focus Topics: ${(selectedTopics || []).join(', ') || 'Arrays, Trees, Graphs, Dynamic Programming'}.
Progress from language & complexity fundamentals to data structures, algorithms, and a clear problem-solving challenge.`;
  }

  return `${baseBehavior}
Interview Type: Technical Interview for ${careerTitle} (${experienceLevel}, ${difficulty} difficulty).
Progress naturally from technical introduction and role fundamentals to architecture, debugging scenarios, and project deep-dives.`;
};

const buildFallbackFirstQuestion = (ctx) => {
  if (ctx.interviewType === 'hr') {
    return `Hello, I am ${ctx.interviewerName}. Thank you for joining today's HR interview for the ${ctx.careerTitle} role. To begin, could you tell me about yourself and your educational background?`;
  }
  if (ctx.interviewType === 'behavioural') {
    return `Hello, I am ${ctx.interviewerName}. In this behavioural round for ${ctx.careerTitle}, we will discuss real experiences using the STAR framework. To start, tell me about a challenging team project you worked on and your specific role.`;
  }
  if (ctx.interviewType === 'subject') {
    const subj = ctx.selectedSubject || 'Database Management Systems';
    return `Hello, I am ${ctx.interviewerName}. Today we will assess your ${subj} fundamentals. To begin, can you explain the core purpose of ${subj} and one foundational concept you use most often?`;
  }
  if (ctx.interviewType === 'dsa') {
    const lang = ctx.programmingLanguage || 'your preferred language';
    return `Hello, I am ${ctx.interviewerName}. Welcome to your ${ctx.difficulty} DSA interview using ${lang}. To start, how do you analyze time and space complexity, and when would you choose a hash map over a balanced binary search tree?`;
  }
  return `Hello, I am ${ctx.interviewerName}, ${ctx.interviewerTitle}. Welcome to your ${ctx.difficulty} ${ctx.careerTitle} interview. To begin, briefly introduce your technical background and the primary stack you are most comfortable with.`;
};

export const createInterviewSession = async (
  userId,
  {
    careerId = null,
    careerTitle = 'Software Engineer',
    interviewType = 'technical',
    experienceLevel = 'fresher',
    mode = 'voice',
    difficulty = 'medium',
    durationMinutes = 15,
    selectedSubject = '',
    selectedTopics = [],
    technicalDepth = '',
    programmingLanguage = '',
    targetCompany = '',
  }
) => {
  const [career, profile, latestGap] = await Promise.all([
    careerId ? Career.findById(careerId).lean() : null,
    StudentProfile.findOne({ userId }).lean(),
    SkillGapReport.findOne({ userId }).sort({ analyzedAt: -1 }).lean(),
  ]);

  const resolvedTitle = career?.title || careerTitle || 'Software Engineer';
  const stages = getStagesForType(interviewType);
  const openingStage = stages[0];
  const { interviewerName, interviewerTitle } = getInterviewerIdentity(interviewType);

  const sessionContext = {
    careerTitle: resolvedTitle,
    interviewType,
    experienceLevel,
    difficulty,
    selectedSubject,
    selectedTopics,
    technicalDepth,
    programmingLanguage,
    targetCompany,
    interviewerName,
    interviewerTitle,
  };

  const weakSkills = latestGap?.highPrioritySkills?.slice(0, 3) || [];

  const aiStart = await callGroqJson([
    {
      role: 'system',
      content: `${buildTypeInstructions(sessionContext)}
Return ONLY valid JSON with keys:
- "question" (string: brief professional greeting + opening question for stage "${openingStage}", under 55 words)
- "questionCategory" (string)`,
    },
    {
      role: 'user',
      content: `Candidate skills: ${(profile?.skills || []).map((s) => s.name).join(', ') || 'CS undergraduate'}. Weak areas: ${weakSkills.join(', ') || 'none specified'}. Opening stage: ${openingStage}. Generate the greeting and first question.`,
    },
  ]);

  const firstQuestion =
    aiStart?.question?.trim() || buildFallbackFirstQuestion(sessionContext);

  const session = await InterviewSession.create({
    userId,
    careerId: career?._id || null,
    careerTitle: resolvedTitle,
    interviewType,
    experienceLevel,
    mode,
    difficulty,
    durationMinutes,
    selectedSubject,
    selectedTopics,
    technicalDepth,
    programmingLanguage,
    targetCompany,
    interviewerName,
    interviewerTitle,
    currentStage: openingStage,
    stageIndex: 0,
    currentQuestionText: firstQuestion,
    questionHistory: [firstQuestion],
    status: 'in_progress',
    startedAt: new Date(),
  });

  const tts =
    mode === 'voice'
      ? await synthesizeSpeechChunks(firstQuestion)
      : { audioAvailable: false, chunks: [] };

  return {
    session,
    currentQuestion: firstQuestion,
    currentStage: openingStage,
    totalStages: stages.length,
    tts,
  };
};

const evaluateAnswerAndGenerateNext = async (session, transcript) => {
  const stages = getStagesForType(session.interviewType);
  const currentIdx = Math.min(session.stageIndex || 0, stages.length - 1);
  const currentStage = stages[currentIdx];
  const nextStage = stages[Math.min(currentIdx + 1, stages.length - 1)];

  const elapsedMinutes = session.startedAt
    ? Math.round((Date.now() - new Date(session.startedAt).getTime()) / 60000)
    : 0;
  const remainingMinutes = Math.max(0, (session.durationMinutes || 15) - elapsedMinutes);

  const aiResult = await callGroqJson([
    {
      role: 'system',
      content: `${buildTypeInstructions(session)}
Evaluate the candidate's response strictly on this 0-10 rubric:
- technicalCorrectness (0-10)
- conceptualUnderstanding (0-10)
- communication (0-10)
- problemSolving (0-10)
- relevance (0-10)
- completeness (0-10)
- explanationClarity (0-10)
- adaptability (0-10)

Decide whether a follow-up question is needed in the current stage ("${currentStage}") to clarify an incomplete/incorrect point, OR advance naturally to the next stage ("${nextStage}").
Never repeat a previously asked question.

Return ONLY valid JSON with keys:
- "score" (0-10 overall)
- "technicalCorrectness" (0-10)
- "conceptualUnderstanding" (0-10)
- "communication" (0-10)
- "problemSolving" (0-10)
- "relevance" (0-10)
- "completeness" (0-10)
- "explanationClarity" (0-10)
- "adaptability" (0-10)
- "strengths" (string[])
- "missingConcepts" (string[])
- "feedback" (string: 1-2 sentence objective feedback)
- "improvedSampleAnswer" (string)
- "suggestedRevisionTopics" (string[])
- "followUpNeeded" (boolean)
- "nextStage" (string: either "${currentStage}" or "${nextStage}")
- "nextQuestion" (string: natural spoken-friendly next question under 55 words)
- "interviewCompleted" (boolean: true only if all stages are done or remainingMinutes <= 1)`,
    },
    {
      role: 'user',
      content: `Current Stage: ${currentStage} (${currentIdx + 1}/${stages.length}).
Remaining time: ~${remainingMinutes} minutes.
Question asked: ${session.currentQuestionText}
Candidate transcript: ${transcript}
Questions already asked: ${session.questionHistory.join(' | ')}`,
    },
  ]);

  if (aiResult && typeof aiResult.score === 'number') {
    const clamp10 = (v, fallback = 6) =>
      Math.max(0, Math.min(10, Math.round(Number(v ?? fallback))));

    const followUpNeeded = Boolean(aiResult.followUpNeeded);
    const resolvedStageIndex = followUpNeeded
      ? currentIdx
      : Math.min(currentIdx + 1, stages.length - 1);
    const resolvedStage = stages[resolvedStageIndex];

    return {
      evaluation: {
        score: clamp10(aiResult.score),
        technicalCorrectness: clamp10(aiResult.technicalCorrectness),
        conceptualUnderstanding: clamp10(aiResult.conceptualUnderstanding),
        communication: clamp10(aiResult.communication, aiResult.explanationClarity),
        problemSolving: clamp10(aiResult.problemSolving, aiResult.conceptualUnderstanding),
        relevance: clamp10(aiResult.relevance),
        completeness: clamp10(aiResult.completeness),
        explanationClarity: clamp10(aiResult.explanationClarity),
        adaptability: clamp10(aiResult.adaptability, 7),
        strengths: Array.isArray(aiResult.strengths) ? aiResult.strengths : [],
        missingConcepts: Array.isArray(aiResult.missingConcepts) ? aiResult.missingConcepts : [],
        feedback: aiResult.feedback || '',
        improvedSampleAnswer: aiResult.improvedSampleAnswer || '',
        suggestedRevisionTopics: Array.isArray(aiResult.suggestedRevisionTopics)
          ? aiResult.suggestedRevisionTopics
          : [],
      },
      followUpNeeded,
      nextStageIndex: resolvedStageIndex,
      nextStage: resolvedStage,
      interviewCompleted: Boolean(aiResult.interviewCompleted),
      nextQuestion:
        aiResult.nextQuestion?.trim() ||
        `Thank you. Moving to ${resolvedStage}: can you walk through a practical example from your experience?`,
    };
  }

  // Deterministic fallback when GROQ_API_KEY is unavailable
  const wordCount = transcript.split(/\s+/).filter(Boolean).length;
  const baseScore = wordCount >= 35 ? 7 : wordCount >= 15 ? 5 : 3;
  const nextIdx = Math.min(currentIdx + 1, stages.length - 1);
  const resolvedStage = stages[nextIdx];

  return {
    evaluation: {
      score: baseScore,
      technicalCorrectness: baseScore,
      conceptualUnderstanding: baseScore,
      communication: baseScore,
      problemSolving: baseScore,
      relevance: baseScore,
      completeness: Math.max(2, baseScore - 1),
      explanationClarity: baseScore,
      adaptability: baseScore,
      strengths: wordCount >= 15 ? ['Provided a structured spoken response'] : [],
      missingConcepts: ['Provide concrete examples and deeper technical reasoning.'],
      feedback: 'Evaluated with deterministic fallback criteria.',
      improvedSampleAnswer:
        'A strong response states the core concept clearly, walks through a concrete example, and explains trade-offs.',
      suggestedRevisionTopics: [session.selectedSubject || session.careerTitle],
    },
    followUpNeeded: false,
    nextStageIndex: nextIdx,
    nextStage: resolvedStage,
    interviewCompleted: false,
    nextQuestion: `Moving to ${resolvedStage}: how would you apply this concept to a real-world ${session.careerTitle} scenario?`,
  };
};

export const submitTextAnswer = async (userId, sessionId, transcript) => {
  const session = await InterviewSession.findOne({ _id: sessionId, userId });
  if (!session) throw new ApiError(404, 'Interview session not found.');
  if (session.status !== 'in_progress') {
    throw new ApiError(400, 'This interview session has already ended.');
  }
  if (!transcript || !transcript.trim()) {
    throw new ApiError(400, 'Please provide an answer before submitting.');
  }

  const {
    evaluation,
    followUpNeeded,
    nextStageIndex,
    nextStage,
    interviewCompleted,
    nextQuestion,
  } = await evaluateAnswerAndGenerateNext(session, transcript.trim());

  const existingCount = await InterviewResponse.countDocuments({ sessionId: session._id });

  const responseDoc = await InterviewResponse.create({
    sessionId: session._id,
    userId,
    questionText: session.currentQuestionText,
    stage: session.currentStage,
    questionCategory: session.interviewType,
    isFollowUp: followUpNeeded,
    transcript: transcript.trim(),
    evaluation,
    order: existingCount + 1,
  });

  session.currentStage = nextStage;
  session.stageIndex = nextStageIndex;
  session.currentQuestionText = nextQuestion;
  session.questionHistory.push(nextQuestion);
  await session.save();

  const tts =
    session.mode === 'voice'
      ? await synthesizeSpeechChunks(nextQuestion)
      : { audioAvailable: false, chunks: [] };

  return {
    response: responseDoc,
    nextQuestion,
    currentStage: nextStage,
    stageIndex: nextStageIndex,
    totalStages: getStagesForType(session.interviewType).length,
    isFollowUp: followUpNeeded,
    interviewCompleted,
    tts,
  };
};

export const submitVoiceAnswer = async (userId, sessionId, file) => {
  if (!file || !file.buffer) {
    throw new ApiError(400, 'Audio file is required.');
  }

  const { transcript } = await transcribeAudioBuffer(
    file.buffer,
    file.originalname || 'answer.webm',
    file.mimetype || 'audio/webm'
  );

  if (!transcript) {
    throw new ApiError(
      400,
      'Could not detect clear speech in the recording. Please try speaking closer to the microphone or use text input.'
    );
  }

  const result = await submitTextAnswer(userId, sessionId, transcript);
  return {
    transcript,
    ...result,
  };
};

const getWeightsByType = (interviewType) => {
  if (interviewType === 'hr' || interviewType === 'behavioural') {
    return {
      technicalKnowledge: 0,
      communication: 0.3,
      problemSolving: 0.2,
      structure: 0.25,
      clarity: 0.15,
      adaptability: 0.1,
    };
  }
  if (interviewType === 'dsa') {
    return {
      technicalKnowledge: 0.35,
      communication: 0.15,
      problemSolving: 0.3,
      structure: 0.1,
      clarity: 0.05,
      adaptability: 0.05,
    };
  }
  return {
    technicalKnowledge: 0.3,
    communication: 0.2,
    problemSolving: 0.2,
    structure: 0.15,
    clarity: 0.1,
    adaptability: 0.05,
  };
};

export const finishInterviewSession = async (userId, sessionId) => {
  const session = await InterviewSession.findOne({ _id: sessionId, userId });
  if (!session) throw new ApiError(404, 'Interview session not found.');

  const responses = await InterviewResponse.find({ sessionId: session._id })
    .sort({ order: 1 })
    .lean();

  const total = responses.length;
  const avgField100 = (getter) =>
    total > 0
      ? Math.round((responses.reduce((acc, r) => acc + (getter(r) || 0), 0) / total) * 10)
      : 0;

  const criterionScores = {
    technicalKnowledge: avgField100((r) => r.evaluation?.technicalCorrectness),
    communication: avgField100(
      (r) => r.evaluation?.communication ?? r.evaluation?.explanationClarity
    ),
    problemSolving: avgField100(
      (r) => r.evaluation?.problemSolving ?? r.evaluation?.conceptualUnderstanding
    ),
    structure: avgField100((r) => r.evaluation?.completeness ?? r.evaluation?.relevance),
    clarity: avgField100((r) => r.evaluation?.explanationClarity),
    adaptability: avgField100((r) => r.evaluation?.adaptability ?? 7),
  };

  const w = getWeightsByType(session.interviewType);
  const overallScore =
    total > 0
      ? Math.round(
          criterionScores.technicalKnowledge * w.technicalKnowledge +
            criterionScores.communication * w.communication +
            criterionScores.problemSolving * w.problemSolving +
            criterionScores.structure * w.structure +
            criterionScores.clarity * w.clarity +
            criterionScores.adaptability * w.adaptability
        )
      : 0;

  const performanceClassification =
    overallScore >= 85
      ? 'Strong Interview Readiness'
      : overallScore >= 70
      ? 'Good Potential'
      : overallScore >= 50
      ? 'Developing — Needs Targeted Practice'
      : 'Foundational Stage';

  const correctlyAnswered = responses.filter((r) => (r.evaluation?.score || 0) >= 7).length;
  const needsImprovement = responses.filter((r) => (r.evaluation?.score || 0) < 7).length;

  const strengthSet = new Set();
  const weaknessSet = new Set();
  const weakTopicSet = new Set();

  responses.forEach((r) => {
    (r.evaluation?.strengths || []).forEach((s) => strengthSet.add(s));
    (r.evaluation?.missingConcepts || []).forEach((m) => weaknessSet.add(m));
    if ((r.evaluation?.score || 0) < 7) {
      (r.evaluation?.suggestedRevisionTopics || []).forEach((t) => weakTopicSet.add(t));
    }
  });

  const strengths = Array.from(strengthSet).slice(0, 6);
  const weaknesses = Array.from(weaknessSet).slice(0, 6);
  const weakTopics = Array.from(weakTopicSet);

  const improvementRecommendations = weaknesses.slice(0, 4).map((weakness) => ({
    weakness,
    recommendation:
      session.interviewType === 'behavioural' || session.interviewType === 'hr'
        ? `Practice structuring your answer with the STAR framework (Situation, Task, Action, Result) to address: ${weakness}`
        : `Review core principles and practice explaining trade-offs or concrete examples around: ${weakness}`,
  }));

  const report = {
    performanceClassification,
    criterionScores,
    technicalPerformance: criterionScores.technicalKnowledge,
    answerQuality: criterionScores.clarity,
    correctlyAnswered,
    needsImprovement,
    strengths,
    weaknesses,
    improvementRecommendations,
    weakTopics,
    recommendedStudyMaterial: [
      { title: 'Review weak topics in CS Learning Hub', path: '/app/learning' },
      { title: 'Check Skill Gap Alignment', path: '/app/skills' },
      { title: 'Update your Learning Roadmap', path: '/app/roadmap' },
    ],
    suggestedNextInterview: `Try a ${session.difficulty === 'easy' ? 'medium' : 'hard'} ${session.careerTitle} mock interview after revising ${weakTopics.slice(0, 2).join(', ') || 'core concepts'}.`,
    summaryFeedback:
      total > 0
        ? `Completed ${total} question${total === 1 ? '' : 's'} in your ${session.interviewType.toUpperCase()} interview for ${session.careerTitle}, achieving ${overallScore}/100 (${performanceClassification}). AI-generated evaluations provide structured guidance and are not an objective measurement.`
        : 'Session ended before any answers were submitted.',
  };

  session.status = 'completed';
  session.overallScore = overallScore;
  session.summaryFeedback = report.summaryFeedback;
  session.report = report;
  session.completedAt = new Date();
  await session.save();

  await ProgressEvent.create({
    userId,
    eventType: 'interview_completed',
    refModel: 'InterviewSession',
    refId: session._id,
    score: overallScore,
    completionStatus: 'completed',
    metadata: {
      title: `${session.careerTitle} (${session.interviewType} ${session.mode})`,
      overallScore,
    },
  });

  return { session, responses };
};

export const listInterviewSessions = async (userId) => {
  return InterviewSession.find({ userId })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();
};

export const getInterviewSessionDetail = async (userId, sessionId) => {
  const session = await InterviewSession.findOne({ _id: sessionId, userId }).lean();
  if (!session) throw new ApiError(404, 'Interview session not found.');
  const responses = await InterviewResponse.find({ sessionId: session._id })
    .sort({ order: 1 })
    .lean();
  return { session, responses };
};
