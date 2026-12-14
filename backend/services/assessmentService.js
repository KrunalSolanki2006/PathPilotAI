import Question from '../models/Question.js';
import AssessmentAttempt from '../models/AssessmentAttempt.js';
import ProgressEvent from '../models/ProgressEvent.js';
import { ApiError } from '../utils/apiError.js';

export const submitAssessmentAttempt = async (
  userId,
  { subjectId = null, chapterId = null, topicId = null, attemptType = 'mcq', answers = [], startedAt }
) => {
  if (!Array.isArray(answers) || answers.length === 0) {
    throw new ApiError(400, 'Please answer or submit at least one question.');
  }

  if (startedAt) {
    const duplicate = await AssessmentAttempt.findOne({
      userId,
      attemptType,
      startedAt: new Date(startedAt),
    }).lean();
    if (duplicate) {
      throw new ApiError(409, 'This assessment attempt has already been submitted.');
    }
  }

  const questionIds = answers.map((a) => a.questionId);
  const questions = await Question.find({ _id: { $in: questionIds } })
    .select('+correctAnswer')
    .populate('topicId', 'title')
    .populate('subjectId', 'name')
    .lean();

  const questionMap = new Map(questions.map((q) => [q._id.toString(), q]));

  let correctCount = 0;
  let incorrectCount = 0;
  let unattemptedCount = 0;
  const weakTopicSet = new Set();
  const detailedResults = [];

  const savedAnswers = answers.map((ans) => {
    const q = questionMap.get(String(ans.questionId));
    if (!q) {
      throw new ApiError(404, `Question ${ans.questionId} not found.`);
    }

    if (attemptType === 'coding' || q.questionType === 'coding') {
      const hasSubmission = Boolean(ans.codeSubmission?.trim() || ans.githubUrl?.trim());
      if (!hasSubmission) unattemptedCount += 1;
      detailedResults.push({
        questionId: q._id,
        title: q.title || q.question,
        codeSubmission: ans.codeSubmission || '',
        githubUrl: ans.githubUrl || '',
        expectedComplexity: q.expectedComplexity,
        referenceSolution: q.referenceSolution,
        explanation: q.explanation,
        note: 'Code & GitHub submissions are saved for your portfolio. Automated hidden test-case execution is not claimed.',
      });
      return {
        questionId: q._id,
        codeSubmission: ans.codeSubmission || '',
        githubUrl: ans.githubUrl || '',
        isCorrect: false,
      };
    }

    const selected = (ans.selectedAnswer || '').trim();
    const isUnattempted = !selected;
    const isCorrect = !isUnattempted && selected === (q.correctAnswer || '').trim();

    if (isUnattempted) {
      unattemptedCount += 1;
    } else if (isCorrect) {
      correctCount += 1;
    } else {
      incorrectCount += 1;
      const topicLabel = q.topicId?.title || q.subjectId?.name || q.aptitudeCategory;
      if (topicLabel) weakTopicSet.add(topicLabel);
    }

    detailedResults.push({
      questionId: q._id,
      question: q.question,
      selectedAnswer: selected,
      correctAnswer: q.correctAnswer,
      isCorrect,
      explanation: q.explanation,
      topicTitle: q.topicId?.title || q.subjectId?.name || '',
      topicId: q.topicId?._id || null,
    });

    return {
      questionId: q._id,
      selectedAnswer: selected,
      isCorrect,
    };
  });

  const weakTopics = Array.from(weakTopicSet);
  const totalQuestions = savedAnswers.length;
  const score = correctCount;

  const attempt = await AssessmentAttempt.create({
    userId,
    subjectId: subjectId || null,
    chapterId: chapterId || null,
    topicId: topicId || null,
    attemptType,
    answers: savedAnswers,
    score,
    totalQuestions,
    correctCount,
    incorrectCount,
    unattemptedCount,
    weakTopics,
    startedAt: startedAt ? new Date(startedAt) : new Date(),
    submittedAt: new Date(),
  });

  await ProgressEvent.create({
    userId,
    eventType: 'assessment_completed',
    refModel: 'AssessmentAttempt',
    refId: attempt._id,
    score: totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0,
    completionStatus: 'completed',
    metadata: { attemptType, score, totalQuestions },
  });

  return {
    attempt,
    summary: {
      totalQuestions,
      correctCount,
      incorrectCount,
      unattemptedCount,
      scorePercent: totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0,
      weakTopics,
      recommendedRevision:
        weakTopics.length > 0
          ? `Review ${weakTopics.join(', ')} in the CS Learning Hub before retaking.`
          : 'Great accuracy! Move on to the next difficulty level or try an AI Mock Interview.',
    },
    detailedResults,
  };
};

export const getAssessmentAttemptById = async (userId, attemptId) => {
  const attempt = await AssessmentAttempt.findOne({ _id: attemptId, userId })
    .populate('subjectId', 'name')
    .lean();
  if (!attempt) throw new ApiError(404, 'Assessment attempt not found.');
  return attempt;
};

export const listAssessmentAttempts = async (userId) => {
  return AssessmentAttempt.find({ userId })
    .populate('subjectId', 'name')
    .sort({ submittedAt: -1 })
    .limit(20)
    .lean();
};
