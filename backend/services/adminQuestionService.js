import { z } from 'zod';
import config from '../config/env.js';
import Question from '../models/Question.js';
import Assessment from '../models/Assessment.js';
import InterviewTemplate from '../models/InterviewTemplate.js';
import InterviewSession from '../models/InterviewSession.js';
import InterviewResponse from '../models/InterviewResponse.js';
import { ApiError } from '../utils/apiError.js';

const aiQuestionItemSchema = z.object({
  question: z.string().trim().min(10),
  options: z.array(z.string().trim()).optional().default([]),
  correctAnswer: z.string().trim().optional().default(''),
  shortAnswer: z.string().trim().optional().default(''),
  explanation: z.string().trim().optional().default(''),
});

const aiQuestionsBatchSchema = z.object({
  questions: z.array(aiQuestionItemSchema).min(1).max(5),
});

export const adminListQuestionsFiltered = async (query = {}) => {
  const filter = {};
  if (query.domainId && query.domainId !== 'all') filter.domainId = query.domainId;
  if (query.subjectId && query.subjectId !== 'all') filter.subjectId = query.subjectId;
  if (query.chapterId && query.chapterId !== 'all') filter.chapterId = query.chapterId;
  if (query.topicId && query.topicId !== 'all') filter.topicId = query.topicId;
  if (query.questionType && query.questionType !== 'all') filter.questionType = query.questionType;
  if (query.difficulty && query.difficulty !== 'all') filter.difficulty = query.difficulty;
  if (query.status && query.status !== 'all') {
    if (query.status === 'published') {
      filter.status = { $in: ['active', 'published'] };
    } else {
      filter.status = query.status;
    }
  }
  if (query.search && query.search.trim()) {
    const regex = new RegExp(query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ question: regex }, { title: regex }, { tags: regex }];
  }

  return Question.find(filter)
    .select('+correctAnswer')
    .populate('domainId', 'name')
    .populate('subjectId', 'name')
    .populate('chapterId', 'title')
    .populate('topicId', 'title')
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();
};

export const adminGetQuestionById = async (id) => {
  const q = await Question.findById(id)
    .select('+correctAnswer')
    .populate('domainId', 'name')
    .populate('subjectId', 'name')
    .populate('chapterId', 'title')
    .populate('topicId', 'title')
    .lean();
  if (!q) throw new ApiError(404, 'Question not found.');
  return q;
};

export const adminCreateValidatedQuestion = async (data) => {
  if (!data.question || !data.question.trim()) {
    throw new ApiError(400, 'Question text is required.');
  }

  const normalizedRegex = new RegExp(
    `^${data.question.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
    'i'
  );
  const duplicate = await Question.findOne({ question: normalizedRegex }).lean();
  if (duplicate) {
    throw new ApiError(409, 'A question with identical text already exists in the Question Bank.');
  }

  const allowedStatus = ['draft', 'under_review', 'published', 'active', 'archived'].includes(
    data.status
  )
    ? data.status
    : 'draft';

  return Question.create({
    ...data,
    status: allowedStatus,
  });
};

export const adminUpdateQuestionStatus = async (id, status) => {
  if (!['draft', 'under_review', 'published', 'active', 'archived'].includes(status)) {
    throw new ApiError(400, 'Invalid question lifecycle status.');
  }
  const updated = await Question.findByIdAndUpdate(
    id,
    { $set: { status } },
    { new: true }
  );
  if (!updated) throw new ApiError(404, 'Question not found.');
  return updated;
};

export const generateValidatedAiQuestions = async ({
  domainId = null,
  subjectId = null,
  chapterId = null,
  topicId = null,
  subjectName = 'Computer Science',
  topicTitle = 'Core CS',
  difficulty = 'medium',
  questionType = 'mcq',
  count = 2,
}) => {
  const apiKey = config.groqApiKey;
  const model = config.groqFastModel || config.groqChatModel;
  if (!apiKey || apiKey === 'your_groq_api_key' || !model) {
    throw new ApiError(
      503,
      'GROQ_API_KEY and GROQ_FAST_MODEL/GROQ_CHAT_MODEL must be configured on the backend.'
    );
  }

  const safeCount = Math.min(5, Math.max(1, Number(count) || 2));

  let response;
  try {
    response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.3,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'You generate CS educational question drafts. Return ONLY valid JSON with key "questions": an array of objects { "question": string, "options": string[] (4 items if mcq/aptitude, else []), "correctAnswer": string, "shortAnswer": string, "explanation": string }. Do not include any markdown.',
          },
          {
            role: 'user',
            content: `Generate ${safeCount} ${difficulty} ${questionType} question(s) for Subject: ${subjectName}, Topic: ${topicTitle}.`,
          },
        ],
      }),
      signal: AbortSignal.timeout(25000),
    });
  } catch (err) {
    throw new ApiError(502, `Network error contacting Groq: ${err.message}`);
  }

  if (response.status === 429) {
    throw new ApiError(429, 'Groq API rate limit reached. Please try again shortly.');
  }
  if (!response.ok) {
    throw new ApiError(502, `Groq API returned status ${response.status}.`);
  }

  const rawJson = await response.json();
  const content = rawJson.choices?.[0]?.message?.content;
  let parsedContent;
  try {
    parsedContent = JSON.parse(content || '{}');
  } catch {
    throw new ApiError(502, 'AI returned malformed JSON output. Rejected.');
  }

  const validated = aiQuestionsBatchSchema.safeParse(parsedContent);
  if (!validated.success) {
    throw new ApiError(502, 'AI output failed schema validation. Rejected.');
  }

  const created = [];
  let skippedDuplicates = 0;

  for (const item of validated.data.questions) {
    const dup = await Question.findOne({
      question: new RegExp(`^${item.question.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
    }).lean();

    if (dup) {
      skippedDuplicates += 1;
      continue;
    }

    const doc = await Question.create({
      domainId: domainId || null,
      subjectId: subjectId || null,
      chapterId: chapterId || null,
      topicId: topicId || null,
      questionType,
      difficulty,
      question: item.question,
      options: item.options,
      correctAnswer: item.correctAnswer,
      shortAnswer: item.shortAnswer,
      explanation: item.explanation,
      importanceLabel: 'Practice Question',
      source: `AI Draft (${model}) — Requires Admin Review`,
      status: 'draft', // NEVER auto-publish
    });
    created.push(doc);
  }

  return { created, skippedDuplicates };
};

// ==========================================
// ASSESSMENTS MANAGEMENT
// ==========================================
export const listAdminAssessments = async () => {
  return Assessment.find()
    .populate('domainId', 'name')
    .populate('subjectId', 'name')
    .sort({ createdAt: -1 })
    .lean();
};

export const createAdminAssessment = async (data) => {
  if (!data.title || !data.title.trim()) {
    throw new ApiError(400, 'Assessment title is required.');
  }
  return Assessment.create({
    ...data,
    status: ['draft', 'published', 'archived'].includes(data.status) ? data.status : 'draft',
  });
};

export const updateAdminAssessment = async (id, data) => {
  const updated = await Assessment.findByIdAndUpdate(
    id,
    { $set: data },
    { new: true, runValidators: true }
  );
  if (!updated) throw new ApiError(404, 'Assessment not found.');
  return updated;
};

export const updateAdminAssessmentStatus = async (id, status) => {
  if (!['draft', 'published', 'archived'].includes(status)) {
    throw new ApiError(400, 'Invalid assessment status.');
  }
  const updated = await Assessment.findByIdAndUpdate(id, { $set: { status } }, { new: true });
  if (!updated) throw new ApiError(404, 'Assessment not found.');
  return updated;
};

// ==========================================
// INTERVIEW TEMPLATES & HISTORY
// ==========================================
export const updateInterviewTemplateStatus = async (id, status) => {
  if (!['draft', 'published', 'archived'].includes(status)) {
    throw new ApiError(400, 'Invalid template status.');
  }
  const updated = await InterviewTemplate.findByIdAndUpdate(
    id,
    { $set: { status, isActive: status === 'published' } },
    { new: true }
  );
  if (!updated) throw new ApiError(404, 'Interview template not found.');
  return updated;
};

export const listAdminInterviewHistory = async ({ careerRole, interviewType, status, search }) => {
  const filter = {};
  if (careerRole && careerRole !== 'all') filter.careerTitle = careerRole;
  if (interviewType && interviewType !== 'all') filter.interviewType = interviewType;
  if (status && status !== 'all') filter.status = status;

  const sessions = await InterviewSession.find(filter)
    .populate('userId', 'name email')
    .select('userId careerTitle interviewType mode difficulty durationMinutes status overallScore summaryFeedback report startedAt completedAt createdAt')
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  const q = (search || '').trim().toLowerCase();
  const filtered = q
    ? sessions.filter(
        (s) =>
          (s.userId?.name || '').toLowerCase().includes(q) ||
          (s.userId?.email || '').toLowerCase().includes(q) ||
          (s.careerTitle || '').toLowerCase().includes(q)
      )
    : sessions;

  return filtered.map((s) => ({
    id: s._id,
    studentName: s.userId?.name || 'Student',
    studentEmail: s.userId?.email || '',
    careerTitle: s.careerTitle,
    interviewType: s.interviewType,
    mode: s.mode,
    difficulty: s.difficulty,
    durationMinutes: s.durationMinutes,
    status: s.status,
    overallScore: s.overallScore,
    hasReport: Boolean(s.status === 'completed' && s.report),
    startedAt: s.startedAt,
    completedAt: s.completedAt,
  }));
};

export const getAdminInterviewReportById = async (sessionId) => {
  const session = await InterviewSession.findById(sessionId)
    .populate('userId', 'name email')
    .lean();
  if (!session) throw new ApiError(404, 'Interview session not found.');

  // Return structured evaluation & transcript without raw audio
  const responses = await InterviewResponse.find({ sessionId })
    .select('questionText transcript evaluation order createdAt')
    .sort({ order: 1 })
    .lean();

  return { session, responses };
};
