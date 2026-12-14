import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Bookmark,
  CheckCircle2,
  Clock,
  ChevronDown,
  ChevronUp,
  BookOpen,
} from 'lucide-react';
import { Badge, Button, Card, Dropdown, EmptyState, Input } from '../ui';
import { studentService } from '../../services/studentService';
import { useToast } from '../../context/ToastContext';

const DIFFICULTY_OPTIONS = [
  { label: 'All Difficulties', value: 'all' },
  { label: 'Easy', value: 'easy' },
  { label: 'Medium', value: 'medium' },
  { label: 'Hard', value: 'hard' },
];

const CATEGORY_OPTIONS = [
  { label: 'All Interview Types', value: 'all' },
  { label: 'Foundational', value: 'foundational' },
  { label: 'Conceptual', value: 'conceptual' },
  { label: 'Practical', value: 'practical' },
  { label: 'Scenario-Based', value: 'scenario' },
  { label: 'Advanced', value: 'advanced' },
  { label: 'HR / Behavioral', value: 'hr' },
];

export function QuestionBankTab() {
  const toast = useToast();
  const [domains, setDomains] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    domainId: 'all',
    subjectId: 'all',
    difficulty: 'all',
    interviewCategory: 'all',
    search: '',
    onlyReviewLater: false,
  });

  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    studentService.getDomains().then((res) => {
      setDomains(res.data.domains || []);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (filters.domainId !== 'all') {
      studentService.getSubjectsByDomain(filters.domainId).then((res) => {
        setSubjects(res.data.subjects || []);
      }).catch(() => setSubjects([]));
    } else {
      setSubjects([]);
    }
  }, [filters.domainId]);

  const loadQuestions = async () => {
    setLoading(true);
    try {
      const res = await studentService.getQuestions({
        questionType: 'interview',
        domainId: filters.domainId,
        subjectId: filters.subjectId,
        difficulty: filters.difficulty,
        interviewCategory: filters.interviewCategory,
        search: filters.search,
      });
      setQuestions(res.data.questions || []);
    } catch {
      setQuestions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuestions();
  }, [filters.domainId, filters.subjectId, filters.difficulty, filters.interviewCategory]);

  const handleToggleState = async (questionId, stateKey) => {
    try {
      const res = await studentService.toggleQuestionState(questionId, stateKey);
      const { active } = res.data;
      setQuestions((prev) =>
        prev.map((q) =>
          q._id === questionId
            ? { ...q, userState: { ...q.userState, [stateKey === 'bookmark' ? 'bookmarked' : stateKey]: active } }
            : q
        )
      );
    } catch (err) {
      toast.error(err.message || 'Could not update question status.');
    }
  };

  const displayed = filters.onlyReviewLater
    ? questions.filter((q) => q.userState?.reviewLater)
    : questions;

  return (
    <div className="space-y-5">
      {/* Filters */}
      <Card className="p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Dropdown
            label="Domain"
            options={[
              { label: 'All Domains', value: 'all' },
              ...domains.map((d) => ({ label: d.name, value: d._id })),
            ]}
            value={filters.domainId}
            onChange={(val) => setFilters((f) => ({ ...f, domainId: val, subjectId: 'all' }))}
          />
          <Dropdown
            label="Subject"
            options={[
              { label: 'All Subjects', value: 'all' },
              ...subjects.map((s) => ({ label: s.name, value: s._id })),
            ]}
            value={filters.subjectId}
            onChange={(val) => setFilters((f) => ({ ...f, subjectId: val }))}
          />
          <Dropdown
            label="Difficulty"
            options={DIFFICULTY_OPTIONS}
            value={filters.difficulty}
            onChange={(val) => setFilters((f) => ({ ...f, difficulty: val }))}
          />
          <Dropdown
            label="Interview Type"
            options={CATEGORY_OPTIONS}
            value={filters.interviewCategory}
            onChange={(val) => setFilters((f) => ({ ...f, interviewCategory: val }))}
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadQuestions();
            }}
            className="flex gap-2 flex-1"
          >
            <Input
              icon={Search}
              placeholder="Search interview questions or concepts..."
              value={filters.search}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
            />
            <Button type="submit" variant="primary" className="shrink-0">
              Search
            </Button>
          </form>

          <Button
            variant={filters.onlyReviewLater ? 'accent' : 'secondary'}
            size="sm"
            onClick={() => setFilters((f) => ({ ...f, onlyReviewLater: !f.onlyReviewLater }))}
          >
            <Clock className="w-4 h-4" />
            Review Later Only
          </Button>
        </div>
      </Card>

      {/* Question Cards */}
      {loading ? (
        <p className="text-sm text-[#64748B]">Loading interview questions...</p>
      ) : displayed.length === 0 ? (
        <EmptyState
          title="No interview questions match these filters"
          description="Try clearing your search or selecting All Domains / All Difficulties."
        />
      ) : (
        <div className="space-y-4">
          {displayed.map((q) => {
            const isExpanded = expandedId === q._id;
            return (
              <Card key={q._id} className="p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="blue">{q.importanceLabel || 'Core Concept'}</Badge>
                    <Badge variant="neutral" className="capitalize">
                      {q.difficulty}
                    </Badge>
                    {q.subjectId?.name && <Badge variant="yellow">{q.subjectId.name}</Badge>}
                    {q.interviewCategory !== 'none' && (
                      <Badge variant="neutral" className="capitalize">
                        {q.interviewCategory}
                      </Badge>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleToggleState(q._id, 'bookmark')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer flex items-center gap-1 ${
                        q.userState?.bookmarked
                          ? 'bg-[#FFD84D]/40 border-[#FFD84D] text-[#172554]'
                          : 'bg-white border-[#E2E8F0] text-[#64748B]'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      Bookmark
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleState(q._id, 'practiced')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                        q.userState?.practiced
                          ? 'bg-[#2555E8]/10 border-[#2555E8] text-[#2555E8]'
                          : 'bg-white border-[#E2E8F0] text-[#64748B]'
                      }`}
                    >
                      Practiced
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleState(q._id, 'understood')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer flex items-center gap-1 ${
                        q.userState?.understood
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                          : 'bg-white border-[#E2E8F0] text-[#64748B]'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Understood
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleState(q._id, 'reviewLater')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                        q.userState?.reviewLater
                          ? 'bg-amber-50 border-amber-300 text-amber-800'
                          : 'bg-white border-[#E2E8F0] text-[#64748B]'
                      }`}
                    >
                      Review Later
                    </button>
                  </div>
                </div>

                <h3 className="text-base font-bold text-[#172554]">{q.question}</h3>

                <div className="flex items-center justify-between gap-3">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setExpandedId(isExpanded ? null : q._id)}
                  >
                    {isExpanded ? (
                      <>
                        Hide Answer <ChevronUp className="w-4 h-4" />
                      </>
                    ) : (
                      <>
                        View Answer &amp; Explanation <ChevronDown className="w-4 h-4" />
                      </>
                    )}
                  </Button>

                  {q.topicId?._id && (
                    <Link
                      to={`/app/learning/topic/${q.topicId._id}`}
                      className="text-xs font-semibold text-[#2555E8] inline-flex items-center gap-1 hover:underline"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      Revise: {q.recommendedTopicTitle || q.topicId.title}
                    </Link>
                  )}
                </div>

                {isExpanded && (
                  <div className="pt-4 border-t border-[#E2E8F0] space-y-3 text-sm">
                    {q.shortAnswer && (
                      <div className="p-3.5 rounded-xl bg-[#F6F8FF] border border-[#E2E8F0]">
                        <p className="text-xs font-bold text-[#2555E8] mb-1">Short Answer</p>
                        <p className="text-[#172033]">{q.shortAnswer}</p>
                      </div>
                    )}
                    {q.explanation && (
                      <div>
                        <p className="text-xs font-bold text-[#172554] mb-1">Detailed Explanation</p>
                        <p className="text-xs text-[#475569] leading-relaxed">{q.explanation}</p>
                      </div>
                    )}
                    {q.relatedConcepts?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {q.relatedConcepts.map((c) => (
                          <Badge key={c} variant="neutral">
                            {c}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
