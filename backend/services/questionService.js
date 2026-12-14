import Question from '../models/Question.js';
import StudentProfile from '../models/StudentProfile.js';
import { ApiError } from '../utils/apiError.js';

export const listQuestions = async (userId, query = {}) => {
  const {
    domainId,
    subjectId,
    chapterId,
    topicId,
    difficulty,
    questionType,
    interviewCategory,
    dsaCategory,
    aptitudeCategory,
    search,
    limit = 60,
  } = query;

  const filter = { status: { $in: ['active', 'published'] } };
  if (domainId) filter.domainId = domainId;
  if (subjectId) filter.subjectId = subjectId;
  if (chapterId) filter.chapterId = chapterId;
  if (topicId) filter.topicId = topicId;
  if (difficulty && difficulty !== 'all') filter.difficulty = difficulty;
  if (questionType && questionType !== 'all') filter.questionType = questionType;
  if (interviewCategory && interviewCategory !== 'all') filter.interviewCategory = interviewCategory;
  if (dsaCategory && dsaCategory !== 'all') filter.dsaCategory = dsaCategory;
  if (aptitudeCategory && aptitudeCategory !== 'all') filter.aptitudeCategory = aptitudeCategory;

  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ question: regex }, { title: regex }, { relatedConcepts: regex }];
  }

  // Never select correctAnswer for pre-submission listing; for coding/interview, shortAnswer/referenceSolution are fine
  const [questions, profile] = await Promise.all([
    Question.find(filter)
      .select('-correctAnswer')
      .populate('domainId', 'name slug')
      .populate('subjectId', 'name slug')
      .populate('chapterId', 'title slug')
      .populate('topicId', 'title slug')
      .sort({ createdAt: 1 })
      .limit(Math.min(100, Number(limit) || 60))
      .lean(),
    StudentProfile.findOne({ userId })
      .select('bookmarkedQuestionIds practicedQuestionIds understoodQuestionIds reviewLaterQuestionIds')
      .lean(),
  ]);

  const bSet = new Set((profile?.bookmarkedQuestionIds || []).map((id) => id.toString()));
  const pSet = new Set((profile?.practicedQuestionIds || []).map((id) => id.toString()));
  const uSet = new Set((profile?.understoodQuestionIds || []).map((id) => id.toString()));
  const rSet = new Set((profile?.reviewLaterQuestionIds || []).map((id) => id.toString()));

  return questions.map((q) => {
    const idStr = q._id.toString();
    return {
      ...q,
      userState: {
        bookmarked: bSet.has(idStr),
        practiced: pSet.has(idStr),
        understood: uSet.has(idStr),
        reviewLater: rSet.has(idStr),
      },
    };
  });
};

export const getQuestionById = async (questionId) => {
  const q = await Question.findOne({ _id: questionId, status: { $in: ['active', 'published'] } })
    .select('-correctAnswer')
    .populate('domainId', 'name slug')
    .populate('subjectId', 'name slug')
    .populate('chapterId', 'title slug')
    .populate('topicId', 'title slug')
    .lean();
  if (!q) throw new ApiError(404, 'Question not found.');
  return q;
};

const STATE_FIELD_MAP = {
  bookmark: 'bookmarkedQuestionIds',
  practiced: 'practicedQuestionIds',
  understood: 'understoodQuestionIds',
  reviewLater: 'reviewLaterQuestionIds',
};

export const toggleQuestionUserState = async (userId, questionId, stateKey) => {
  const field = STATE_FIELD_MAP[stateKey];
  if (!field) throw new ApiError(400, 'Invalid question state action.');

  const exists = await Question.exists({ _id: questionId, status: { $in: ['active', 'published'] } });
  if (!exists) throw new ApiError(404, 'Question not found.');

  let profile = await StudentProfile.findOne({ userId });
  if (!profile) profile = await StudentProfile.create({ userId });

  const list = profile[field] || [];
  const idx = list.findIndex((id) => id.toString() === questionId);
  let active;
  if (idx >= 0) {
    list.splice(idx, 1);
    active = false;
  } else {
    list.push(questionId);
    active = true;
  }
  profile[field] = list;
  await profile.save();

  return { questionId, stateKey, active };
};
