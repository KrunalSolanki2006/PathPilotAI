import config from '../config/env.js';
import User from '../models/User.js';
import StudentProfile from '../models/StudentProfile.js';
import Roadmap from '../models/Roadmap.js';
import SkillGapReport from '../models/SkillGapReport.js';
import AssessmentAttempt from '../models/AssessmentAttempt.js';
import InterviewSession from '../models/InterviewSession.js';
import Topic from '../models/Topic.js';
import MentorConversation from '../models/MentorConversation.js';
import { ApiError } from '../utils/apiError.js';

export const buildStudentContext = async (userId, activeTopicId = null) => {
  const [user, profile, activeRoadmap, latestGap, recentAssessments, recentInterviews, activeTopic] =
    await Promise.all([
      User.findById(userId).select('name email').lean(),
      StudentProfile.findOne({ userId }).lean(),
      Roadmap.findOne({ userId, status: { $in: ['active', 'completed'] } })
        .sort({ version: -1 })
        .lean(),
      SkillGapReport.findOne({ userId }).sort({ analyzedAt: -1 }).lean(),
      AssessmentAttempt.find({ userId }).populate('subjectId', 'name').sort({ completedAt: -1 }).limit(3).lean(),
      InterviewSession.find({ userId, status: 'completed' }).sort({ endedAt: -1 }).limit(3).lean(),
      activeTopicId ? Topic.findById(activeTopicId).select('title description difficulty').lean() : null,
    ]);

  return {
    studentName: user?.name || 'Student',
    education: {
      degree: profile?.degree || 'Not specified',
      branch: profile?.branch || 'Not specified',
      semester: profile?.semester || 'Not specified',
    },
    desiredCareer: profile?.desiredCareer || 'Not selected yet',
    preferredStudyHours: profile?.preferredStudyHours || 2,
    programmingLanguages: profile?.programmingLanguages || [],
    skills: (profile?.skills || []).map((s) => `${s.name} (${s.proficiency})`),
    highPriorityGaps: latestGap?.highPrioritySkills || [],
    missingSkills: latestGap?.missingSkills || [],
    activeRoadmapTitle: activeRoadmap?.title || null,
    nextRoadmapTasks: (activeRoadmap?.tasks || [])
      .filter((t) => t.status !== 'completed')
      .slice(0, 4)
      .map((t) => `${t.title} [${t.status}]`),
    recentAssessments: recentAssessments.map((a) => ({
      subject: a.subjectId?.name || 'Assessment',
      score: `${a.score}/${a.totalQuestions}`,
    })),
    recentInterviews: recentInterviews.map((i) => ({
      score: i.overallScore,
      feedback: i.summaryFeedback,
    })),
    activeTopic: activeTopic ? activeTopic.title : null,
  };
};

const constructSystemInstruction = (ctx) => `You are PathPilot AI Mentor, a supportive and technically accurate Computer Science career & learning mentor for undergraduate CS/CE students.
Always tailor your guidance to the student's actual saved context below when relevant—never give generic advice that ignores their career goal, skill gaps, or roadmap.

STUDENT CONTEXT:
- Name: ${ctx.studentName}
- Education: ${ctx.education.degree} in ${ctx.education.branch}, Semester ${ctx.education.semester}
- Target Career: ${ctx.desiredCareer}
- Daily Study Pace: ${ctx.preferredStudyHours} hrs/day
- Languages: ${ctx.programmingLanguages.join(', ') || 'None recorded yet'}
- Current Skills: ${ctx.skills.join(', ') || 'None recorded yet'}
- High-Priority Skill Gaps: ${ctx.highPriorityGaps.join(', ') || 'None analyzed yet'}
- Missing Skills: ${ctx.missingSkills.join(', ') || 'None'}
- Active Roadmap: ${ctx.activeRoadmapTitle || 'None generated yet'}
- Next Roadmap Tasks: ${ctx.nextRoadmapTasks.join('; ') || 'None'}
- Recent Assessments: ${JSON.stringify(ctx.recentAssessments)}
- Recent Mock Interviews: ${JSON.stringify(ctx.recentInterviews)}
- Active Topic Viewing: ${ctx.activeTopic || 'None'}

Guidelines:
- Explain CS concepts clearly with concrete examples.
- Recommend actionable study activities, projects, or practice questions aligned with their target career and roadmap.
- Be honest and encouraging; never claim that completing a roadmap guarantees a job.`;

const callGroqChat = async (messages) => {
  if (!config.groqApiKey || config.groqApiKey === 'your_groq_api_key') {
    throw new ApiError(
      503,
      'GROQ_API_KEY is not configured on the backend server. Add your Groq API key to backend/.env to chat with AI Mentor.'
    );
  }
  if (!config.groqChatModel || config.groqChatModel === 'your_available_chat_model') {
    throw new ApiError(
      503,
      'GROQ_CHAT_MODEL is not configured on the backend server. Set GROQ_CHAT_MODEL in backend/.env.'
    );
  }

  let response;
  try {
    response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.groqApiKey}`,
      },
      body: JSON.stringify({
        model: config.groqChatModel,
        temperature: 0.4,
        max_tokens: 900,
        messages,
      }),
      signal: AbortSignal.timeout(25000),
    });
  } catch (err) {
    throw new ApiError(502, `Network error contacting Groq API: ${err.message}`);
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new ApiError(
      response.status === 429 ? 429 : 502,
      `Groq API error (${response.status}): ${errText.slice(0, 200) || 'Request failed'}`
    );
  }

  const data = await response.json();
  const reply = data?.choices?.[0]?.message?.content?.trim();
  if (!reply) {
    throw new ApiError(502, 'Groq API returned an empty response.');
  }
  return reply;
};

export const sendMentorMessage = async (userId, { conversationId, message, activeTopicId }) => {
  if (!message || !message.trim()) {
    throw new ApiError(400, 'Please enter a message for the AI Mentor.');
  }

  let conversation = null;
  if (conversationId) {
    conversation = await MentorConversation.findOne({ _id: conversationId, userId });
    if (!conversation) throw new ApiError(404, 'Conversation not found.');
  } else {
    conversation = await MentorConversation.create({
      userId,
      title: message.trim().slice(0, 60),
      messages: [],
    });
  }

  const context = await buildStudentContext(userId, activeTopicId);
  const systemPrompt = constructSystemInstruction(context);

  const historyForGroq = conversation.messages.slice(-10).map((m) => ({
    role: m.role,
    content: m.content,
  }));

  const groqMessages = [
    { role: 'system', content: systemPrompt },
    ...historyForGroq,
    { role: 'user', content: message.trim() },
  ];

  const reply = await callGroqChat(groqMessages);

  conversation.messages.push(
    { role: 'user', content: message.trim(), createdAt: new Date() },
    { role: 'assistant', content: reply, createdAt: new Date() }
  );
  await conversation.save();

  return {
    conversation,
    reply,
  };
};

export const listConversations = async (userId) => {
  return MentorConversation.find({ userId })
    .select('title updatedAt createdAt')
    .sort({ updatedAt: -1 })
    .limit(20)
    .lean();
};

export const getConversationById = async (userId, conversationId) => {
  const conv = await MentorConversation.findOne({ _id: conversationId, userId }).lean();
  if (!conv) throw new ApiError(404, 'Conversation not found.');
  return conv;
};
