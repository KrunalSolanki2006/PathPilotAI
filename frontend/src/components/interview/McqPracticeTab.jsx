import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  XCircle,
  Clock,
  ChevronLeft,
  ChevronRight,
  Play,
  BookOpen,
} from 'lucide-react';
import { Badge, Button, Card, Dropdown, EmptyState, Modal } from '../ui';
import { studentService } from '../../services/studentService';
import { useToast } from '../../context/ToastContext';

const APTITUDE_CATEGORIES = [
  { label: 'All Categories', value: 'all' },
  { label: 'Quantitative Aptitude', value: 'Quantitative Aptitude' },
  { label: 'Logical Reasoning', value: 'Logical Reasoning' },
  { label: 'Verbal Ability', value: 'Verbal Ability' },
  { label: 'Analytical Reasoning', value: 'Analytical Reasoning' },
  { label: 'Puzzles', value: 'Puzzles' },
];

export function McqPracticeTab({ mode = 'mcq' }) {
  const toast = useToast();
  const isAptitude = mode === 'aptitude';

  const [difficulty, setDifficulty] = useState('all');
  const [aptitudeCategory, setAptitudeCategory] = useState('all');
  const [timed, setTimed] = useState(true);

  const [questions, setQuestions] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [startedAt, setStartedAt] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const startTest = async () => {
    setLoading(true);
    setResult(null);
    setAnswers({});
    setActiveIndex(0);
    try {
      const res = await studentService.getQuestions({
        questionType: isAptitude ? 'aptitude' : 'mcq',
        difficulty,
        aptitudeCategory: isAptitude ? aptitudeCategory : 'all',
        limit: 15,
      });
      const list = [...(res.data.questions || [])];
      // Randomized question order
      for (let i = list.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
      setQuestions(list);
      setStartedAt(new Date().toISOString());
      setSecondsLeft(list.length * 60);
    } catch (err) {
      toast.error(err.message || 'Unable to load practice questions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    startTest();
  }, [mode]);

  useEffect(() => {
    if (!timed || result || questions.length === 0 || secondsLeft <= 0) return undefined;
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [timed, result, questions.length, secondsLeft]);

  const handleSubmit = async () => {
    setConfirmOpen(false);
    setSubmitting(true);
    try {
      const payload = {
        attemptType: isAptitude ? 'aptitude' : 'mcq',
        startedAt,
        answers: questions.map((q) => ({
          questionId: q._id,
          selectedAnswer: answers[q._id] || '',
        })),
      };
      const res = await studentService.submitAssessment(payload);
      setResult(res.data);
      toast.success('Assessment graded and saved to your progress.');
    } catch (err) {
      toast.error(err.message || 'Failed to submit assessment.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const currentQ = questions[activeIndex];

  return (
    <div className="space-y-5">
      {/* Controls */}
      <Card className="p-5 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
          <Dropdown
            label="Difficulty"
            options={[
              { label: 'All Levels', value: 'all' },
              { label: 'Easy', value: 'easy' },
              { label: 'Medium', value: 'medium' },
              { label: 'Hard', value: 'hard' },
            ]}
            value={difficulty}
            onChange={setDifficulty}
          />
          {isAptitude && (
            <Dropdown
              label="Aptitude Category"
              options={APTITUDE_CATEGORIES}
              value={aptitudeCategory}
              onChange={setAptitudeCategory}
            />
          )}
          <Dropdown
            label="Practice Mode"
            options={[
              { label: 'Timed Practice', value: 'timed' },
              { label: 'Untimed Practice', value: 'untimed' },
            ]}
            value={timed ? 'timed' : 'untimed'}
            onChange={(v) => setTimed(v === 'timed')}
          />
        </div>
        <Button variant="primary" onClick={startTest} loading={loading}>
          <Play className="w-4 h-4" />
          New Randomized Set
        </Button>
      </Card>

      {/* Result Summary View */}
      {result ? (
        <div className="space-y-5">
          <Card className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <Badge variant="yellow" className="mb-2">
                  Backend Graded Result
                </Badge>
                <h2 className="text-2xl font-extrabold text-[#172554]">
                  Score: {result.summary.correctCount} / {result.summary.totalQuestions} (
                  {result.summary.scorePercent}%)
                </h2>
                <p className="text-xs text-[#64748B] mt-1">{result.summary.recommendedRevision}</p>
              </div>
              <Button variant="primary" onClick={startTest}>
                Practice Another Set
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                <p className="text-lg font-extrabold text-emerald-700">
                  {result.summary.correctCount}
                </p>
                <p className="text-xs text-emerald-800">Correct</p>
              </div>
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200">
                <p className="text-lg font-extrabold text-rose-700">
                  {result.summary.incorrectCount}
                </p>
                <p className="text-xs text-rose-800">Incorrect</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-lg font-extrabold text-slate-700">
                  {result.summary.unattemptedCount}
                </p>
                <p className="text-xs text-slate-600">Unattempted</p>
              </div>
            </div>
          </Card>

          <div className="space-y-3">
            {result.detailedResults.map((item, idx) => (
              <Card key={item.questionId} className="p-5 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-bold text-[#172554]">
                    {idx + 1}. {item.question}
                  </p>
                  {item.isCorrect ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  )}
                </div>
                <p className="text-xs text-[#475569]">
                  <strong>Your Answer:</strong> {item.selectedAnswer || 'Unattempted'} •{' '}
                  <strong className="text-emerald-700">Correct Answer:</strong>{' '}
                  {item.correctAnswer}
                </p>
                {item.explanation && (
                  <p className="text-xs text-[#64748B] bg-[#F6F8FF] p-3 rounded-xl">
                    {item.explanation}
                  </p>
                )}
                {item.topicId && (
                  <Link
                    to={`/app/learning/topic/${item.topicId}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#2555E8] hover:underline"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Revise {item.topicTitle}
                  </Link>
                )}
              </Card>
            ))}
          </div>
        </div>
      ) : questions.length === 0 ? (
        <EmptyState
          title="No questions available for this filter"
          description="Try selecting All Levels or All Categories and click New Randomized Set."
        />
      ) : (
        /* Active Test Interface */
        <Card className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Badge variant="blue">
                Question {activeIndex + 1} of {questions.length}
              </Badge>
              <Badge variant="neutral" className="capitalize">
                {currentQ.difficulty}
              </Badge>
            </div>
            {timed && (
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#172554]">
                <Clock className="w-4 h-4 text-[#2555E8]" />
                {formatTime(secondsLeft)}
              </span>
            )}
          </div>

          <h3 className="text-lg font-bold text-[#172554]">{currentQ.question}</h3>

          <div className="space-y-2.5">
            {(currentQ.options || []).map((opt) => {
              const selected = answers[currentQ._id] === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [currentQ._id]: opt }))}
                  className={`w-full text-left p-4 rounded-2xl border text-sm font-medium transition-all cursor-pointer ${
                    selected
                      ? 'bg-[#2555E8]/10 border-[#2555E8] text-[#172554] font-semibold'
                      : 'bg-white border-[#E2E8F0] hover:border-[#2555E8]/40 text-[#172033]'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
            <Button
              variant="secondary"
              disabled={activeIndex === 0}
              onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </Button>

            <div className="flex items-center gap-2.5">
              {activeIndex < questions.length - 1 ? (
                <Button
                  variant="primary"
                  onClick={() => setActiveIndex((i) => Math.min(questions.length - 1, i + 1))}
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button variant="accent" onClick={() => setConfirmOpen(true)} loading={submitting}>
                  Submit Assessment
                </Button>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* Submit Confirmation Modal */}
      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Submit Practice Test?"
      >
        <div className="space-y-4">
          <p className="text-sm text-[#475569]">
            You have answered {Object.values(answers).filter(Boolean).length} of {questions.length}{' '}
            questions. Ready to grade and save your score?
          </p>
          <div className="flex justify-end gap-2.5">
            <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
              Continue Reviewing
            </Button>
            <Button variant="primary" onClick={handleSubmit} loading={submitting}>
              Confirm &amp; Submit
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
