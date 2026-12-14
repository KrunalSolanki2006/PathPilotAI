import { useEffect, useState } from 'react';
import {
  Plus,
  Sparkles,
  CheckCircle2,
  Archive,
  Eye,
  Edit3,
  Search,
  HelpCircle,
  CheckSquare,
  Copy,
  Trash2,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Dropdown,
  EmptyState,
  Input,
  Modal,
} from '../../components/ui';
import { adminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';

const STATUS_BADGE = {
  active: 'success',
  published: 'success',
  under_review: 'blue',
  draft: 'yellow',
  archived: 'neutral',
};

export function AdminQuestionsPage() {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('questions');

  // Shared taxonomy
  const [domains, setDomains] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [topics, setTopics] = useState([]);

  // Question Bank state
  const [questions, setQuestions] = useState([]);
  const [filters, setFilters] = useState({
    domainId: 'all',
    subjectId: 'all',
    questionType: 'all',
    difficulty: 'all',
    status: 'all',
    search: '',
  });

  // Modals & Bulk Selection
  const [selectedQIds, setSelectedQIds] = useState([]);
  const [qModal, setQModal] = useState(null); // { mode: 'create'|'edit', id?, data }
  const [previewQ, setPreviewQ] = useState(null);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiForm, setAiForm] = useState({
    domainId: '',
    subjectId: '',
    topicId: '',
    difficulty: 'medium',
    questionType: 'mcq',
    count: 2,
  });
  const [generatingAi, setGeneratingAi] = useState(false);

  // Assessments state
  const [assessments, setAssessments] = useState([]);
  const [assForm, setAssForm] = useState({
    title: '',
    description: '',
    domainId: '',
    subjectId: '',
    difficulty: 'medium',
    totalMarks: 10,
    timeLimitMinutes: 15,
    questionCount: 10,
    randomizeOrder: true,
    status: 'draft',
  });

  const loadTaxonomy = async () => {
    const [dRes, sRes, tRes] = await Promise.all([
      adminService.getDomains(),
      adminService.getSubjects(),
      adminService.getTopics(),
    ]);
    setDomains(dRes.data.domains || []);
    setSubjects(sRes.data.subjects || []);
    setTopics(tRes.data.topics || []);
  };

  const loadQuestions = async () => {
    try {
      const res = await adminService.getQuestions(filters);
      setQuestions(res.data.questions || []);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const loadAssessments = async () => {
    try {
      const res = await adminService.getAssessments();
      setAssessments(res.data.assessments || []);
    } catch (err) {
      toast.error(err.message);
    }
  };

  useEffect(() => {
    loadTaxonomy();
    loadAssessments();
  }, []);

  useEffect(() => {
    loadQuestions();
  }, [filters.domainId, filters.subjectId, filters.questionType, filters.difficulty, filters.status]);

  const openCreateModal = () => {
    setQModal({
      mode: 'create',
      data: {
        domainId: '',
        subjectId: '',
        topicId: '',
        questionType: 'mcq',
        difficulty: 'medium',
        importanceLabel: 'Core Concept',
        question: '',
        optionsText: '',
        correctAnswer: '',
        shortAnswer: '',
        explanation: '',
        tagsText: '',
        status: 'draft',
      },
    });
  };

  const openEditModal = (q) => {
    setQModal({
      mode: 'edit',
      id: q._id,
      data: {
        domainId: q.domainId?._id || '',
        subjectId: q.subjectId?._id || '',
        topicId: q.topicId?._id || '',
        questionType: q.questionType || 'mcq',
        difficulty: q.difficulty || 'medium',
        importanceLabel: q.importanceLabel || 'Core Concept',
        question: q.question || '',
        optionsText: (q.options || []).join(', '),
        correctAnswer: q.correctAnswer || '',
        shortAnswer: q.shortAnswer || '',
        explanation: q.explanation || '',
        tagsText: (q.tags || []).join(', '),
        status: q.status || 'draft',
      },
    });
  };

  const handleSaveQuestion = async (e) => {
    e.preventDefault();
    if (!qModal) return;
    const d = qModal.data;
    if (!d.question.trim()) {
      toast.error('Question text is required.');
      return;
    }

    const payload = {
      domainId: d.domainId || null,
      subjectId: d.subjectId || null,
      topicId: d.topicId || null,
      questionType: d.questionType,
      difficulty: d.difficulty,
      importanceLabel: d.importanceLabel,
      question: d.question.trim(),
      options: d.optionsText.split(',').map((o) => o.trim()).filter(Boolean),
      correctAnswer: d.correctAnswer.trim(),
      shortAnswer: d.shortAnswer.trim(),
      explanation: d.explanation.trim(),
      tags: d.tagsText.split(',').map((t) => t.trim()).filter(Boolean),
      status: d.status,
    };

    try {
      if (qModal.mode === 'create') {
        await adminService.createQuestion(payload);
        toast.success('Question created.');
      } else {
        await adminService.updateQuestion(qModal.id, payload);
        toast.success('Question updated.');
      }
      setQModal(null);
      loadQuestions();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleQuestionStatus = async (id, status) => {
    try {
      await adminService.updateQuestionStatus(id, status);
      toast.success(`Question marked as ${status}.`);
      loadQuestions();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleGenerateAiDrafts = async (e) => {
    e.preventDefault();
    setGeneratingAi(true);
    try {
      const sub = subjects.find((s) => s._id === aiForm.subjectId);
      const top = topics.find((t) => t._id === aiForm.topicId);
      const res = await adminService.generateAiQuestionDraft({
        domainId: aiForm.domainId || null,
        subjectId: aiForm.subjectId || null,
        topicId: aiForm.topicId || null,
        subjectName: sub?.name || 'Computer Science',
        topicTitle: top?.title || 'Core CS',
        difficulty: aiForm.difficulty,
        questionType: aiForm.questionType,
        count: Number(aiForm.count) || 2,
      });
      toast.success(res.message);
      setAiModalOpen(false);
      loadQuestions();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setGeneratingAi(false);
    }
  };

  const handleCreateAssessment = async (e) => {
    e.preventDefault();
    if (!assForm.title.trim()) {
      toast.error('Assessment title is required.');
      return;
    }
    try {
      await adminService.createAssessment({
        ...assForm,
        domainId: assForm.domainId || null,
        subjectId: assForm.subjectId || null,
        totalMarks: Number(assForm.totalMarks) || 10,
        timeLimitMinutes: Number(assForm.timeLimitMinutes) || 15,
        questionCount: Number(assForm.questionCount) || 10,
      });
      setAssForm((p) => ({ ...p, title: '', description: '' }));
      toast.success('Assessment created.');
      loadAssessments();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172554]">
            Question Bank &amp; Assessments
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Manage questions using the shared CS Knowledge Base taxonomy and build deterministic MCQ
            assessments.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Button variant="accent" size="sm" onClick={() => setAiModalOpen(true)}>
            <Sparkles className="w-4 h-4" />
            AI Draft Generator
          </Button>
          <Button variant="primary" size="sm" onClick={openCreateModal}>
            <Plus className="w-4 h-4" />
            New Question
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        <Button
          variant={activeTab === 'questions' ? 'primary' : 'secondary'}
          size="sm"
          onClick={() => setActiveTab('questions')}
        >
          <HelpCircle className="w-4 h-4" />
          Question Bank ({questions.length})
        </Button>
        <Button
          variant={activeTab === 'assessments' ? 'primary' : 'secondary'}
          size="sm"
          onClick={() => setActiveTab('assessments')}
        >
          <CheckSquare className="w-4 h-4" />
          MCQ Assessments ({assessments.length})
        </Button>
      </div>

      {/* TAB 1: QUESTION BANK */}
      {activeTab === 'questions' && (
        <div className="space-y-5">
          <Card className="p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <Dropdown
                label="Domain"
                options={[
                  { label: 'All Domains', value: 'all' },
                  ...domains.map((d) => ({ label: d.name, value: d._id })),
                ]}
                value={filters.domainId}
                onChange={(v) => setFilters((f) => ({ ...f, domainId: v }))}
              />
              <Dropdown
                label="Subject"
                options={[
                  { label: 'All Subjects', value: 'all' },
                  ...subjects.map((s) => ({ label: s.name, value: s._id })),
                ]}
                value={filters.subjectId}
                onChange={(v) => setFilters((f) => ({ ...f, subjectId: v }))}
              />
              <Dropdown
                label="Format"
                options={[
                  { label: 'All Types', value: 'all' },
                  { label: 'MCQ', value: 'mcq' },
                  { label: 'Interview', value: 'interview' },
                  { label: 'Coding', value: 'coding' },
                  { label: 'Aptitude', value: 'aptitude' },
                ]}
                value={filters.questionType}
                onChange={(v) => setFilters((f) => ({ ...f, questionType: v }))}
              />
              <Dropdown
                label="Difficulty"
                options={[
                  { label: 'All Levels', value: 'all' },
                  { label: 'Easy', value: 'easy' },
                  { label: 'Medium', value: 'medium' },
                  { label: 'Hard', value: 'hard' },
                ]}
                value={filters.difficulty}
                onChange={(v) => setFilters((f) => ({ ...f, difficulty: v }))}
              />
              <Dropdown
                label="Lifecycle Status"
                options={[
                  { label: 'All Statuses', value: 'all' },
                  { label: 'Published', value: 'published' },
                  { label: 'Under Review', value: 'under_review' },
                  { label: 'Draft', value: 'draft' },
                  { label: 'Archived', value: 'archived' },
                ]}
                value={filters.status}
                onChange={(v) => setFilters((f) => ({ ...f, status: v }))}
              />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadQuestions();
              }}
              className="flex gap-2"
            >
              <Input
                icon={Search}
                placeholder="Search question text or tags..."
                value={filters.search}
                onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
              />
              <Button type="submit" variant="secondary" size="sm">
                Search
              </Button>
            </form>

            {selectedQIds.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-100 text-xs">
                <span className="font-bold text-[#172554]">
                  {selectedQIds.length} question(s) selected
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={async () => {
                      await adminService.bulkQuestionAction({ ids: selectedQIds, action: 'publish' });
                      toast.success('Selected questions published.');
                      setSelectedQIds([]);
                      loadQuestions();
                    }}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Publish Selected
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={async () => {
                      await adminService.bulkQuestionAction({ ids: selectedQIds, action: 'archive' });
                      toast.info('Selected questions archived.');
                      setSelectedQIds([]);
                      loadQuestions();
                    }}
                  >
                    <Archive className="w-3.5 h-3.5" />
                    Archive Selected
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-rose-600"
                    onClick={async () => {
                      if (!window.confirm(`Delete ${selectedQIds.length} selected question(s)?`)) return;
                      await adminService.bulkQuestionAction({ ids: selectedQIds, action: 'delete' });
                      toast.info('Selected questions deleted.');
                      setSelectedQIds([]);
                      loadQuestions();
                    }}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete Selected
                  </Button>
                </div>
              </div>
            )}
          </Card>

          {questions.length === 0 ? (
            <EmptyState
              icon={HelpCircle}
              title="No questions match these filters"
              description="Adjust your filters or create a new question."
            />
          ) : (
            <div className="space-y-3">
              {questions.map((q) => {
                const isSelected = selectedQIds.includes(q._id);
                return (
                <Card
                  key={q._id}
                  className={`p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
                    isSelected ? 'ring-2 ring-[#2555E8]/40 border-[#2555E8]' : ''
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() =>
                          setSelectedQIds((prev) =>
                            prev.includes(q._id) ? prev.filter((id) => id !== q._id) : [...prev, q._id]
                          )
                        }
                        aria-label={`Select question ${q.question}`}
                        className="rounded border-slate-300 text-[#2555E8] mr-1 cursor-pointer"
                      />
                      <Badge variant={STATUS_BADGE[q.status] || 'neutral'}>{q.status}</Badge>
                      <Badge variant="blue">{q.questionType}</Badge>
                      <Badge variant="neutral" className="capitalize">
                        {q.difficulty}
                      </Badge>
                      {q.subjectId?.name && <Badge variant="yellow">{q.subjectId.name}</Badge>}
                      <span className="text-[11px] text-[#64748B]">{q.source}</span>
                    </div>
                    <p className="text-sm font-bold text-[#172554]">{q.question}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <Button variant="secondary" size="sm" onClick={() => setPreviewQ(q)}>
                      <Eye className="w-3.5 h-3.5" />
                      Preview
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => openEditModal(q)}>
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={async () => {
                        try {
                          await adminService.duplicateQuestion(q._id);
                          toast.success('Question duplicated as draft.');
                          loadQuestions();
                        } catch (err) {
                          toast.error(err.message);
                        }
                      }}
                    >
                      <Copy className="w-3.5 h-3.5" />
                      Duplicate
                    </Button>
                    {q.status !== 'published' && q.status !== 'active' && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleQuestionStatus(q._id, 'published')}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Publish
                      </Button>
                    )}
                    {q.status !== 'archived' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleQuestionStatus(q._id, 'archived')}
                        className="text-amber-700"
                      >
                        <Archive className="w-3.5 h-3.5" />
                        Archive
                      </Button>
                    )}
                  </div>
                </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MCQ ASSESSMENTS */}
      {activeTab === 'assessments' && (
        <div className="space-y-6">
          <Card className="p-6 space-y-4">
            <h2 className="text-base font-bold text-[#172554]">Create MCQ Assessment</h2>
            <form onSubmit={handleCreateAssessment} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input
                label="Assessment Title"
                placeholder="e.g. DBMS Normalization Quiz"
                value={assForm.title}
                onChange={(e) => setAssForm((p) => ({ ...p, title: e.target.value }))}
              />
              <Dropdown
                label="Subject"
                options={[
                  { label: 'Select Subject', value: '' },
                  ...subjects.map((s) => ({ label: s.name, value: s._id })),
                ]}
                value={assForm.subjectId}
                onChange={(v) => setAssForm((p) => ({ ...p, subjectId: v }))}
              />
              <Dropdown
                label="Difficulty"
                options={[
                  { label: 'Easy', value: 'easy' },
                  { label: 'Medium', value: 'medium' },
                  { label: 'Hard', value: 'hard' },
                ]}
                value={assForm.difficulty}
                onChange={(v) => setAssForm((p) => ({ ...p, difficulty: v }))}
              />
              <Input
                label="Time Limit (minutes)"
                type="number"
                min={1}
                value={assForm.timeLimitMinutes}
                onChange={(e) => setAssForm((p) => ({ ...p, timeLimitMinutes: e.target.value }))}
              />
              <Input
                label="Question Count"
                type="number"
                min={1}
                value={assForm.questionCount}
                onChange={(e) => setAssForm((p) => ({ ...p, questionCount: e.target.value }))}
              />
              <Input
                label="Total Marks"
                type="number"
                min={1}
                value={assForm.totalMarks}
                onChange={(e) => setAssForm((p) => ({ ...p, totalMarks: e.target.value }))}
              />
              <div className="sm:col-span-3 flex justify-end">
                <Button type="submit" variant="primary">
                  <Plus className="w-4 h-4" />
                  Save Assessment
                </Button>
              </div>
            </form>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {assessments.map((a) => (
              <Card key={a._id} className="p-5 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <Badge variant={STATUS_BADGE[a.status] || 'yellow'}>{a.status}</Badge>
                  <span className="text-[#64748B]">
                    {a.questionCount} Qs • {a.timeLimitMinutes} min • {a.totalMarks} marks
                  </span>
                </div>
                <p className="text-sm font-bold text-[#172554]">{a.title}</p>
                <div className="flex gap-2 pt-2">
                  {a.status !== 'published' && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={async () => {
                        await adminService.updateAssessmentStatus(a._id, 'published');
                        loadAssessments();
                      }}
                    >
                      Publish
                    </Button>
                  )}
                  {a.status !== 'archived' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={async () => {
                        await adminService.updateAssessmentStatus(a._id, 'archived');
                        loadAssessments();
                      }}
                    >
                      Archive
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Create / Edit Question Modal */}
      <Modal
        open={Boolean(qModal)}
        onClose={() => setQModal(null)}
        title={qModal?.mode === 'create' ? 'Create Question' : 'Edit Question'}
        maxWidth="max-w-2xl"
      >
        {qModal && (
          <form onSubmit={handleSaveQuestion} className="space-y-3 max-h-[75vh] overflow-y-auto pr-1">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Dropdown
                label="Type"
                options={[
                  { label: 'MCQ', value: 'mcq' },
                  { label: 'Interview', value: 'interview' },
                  { label: 'Coding', value: 'coding' },
                  { label: 'Aptitude', value: 'aptitude' },
                ]}
                value={qModal.data.questionType}
                onChange={(v) =>
                  setQModal((m) => ({ ...m, data: { ...m.data, questionType: v } }))
                }
              />
              <Dropdown
                label="Difficulty"
                options={[
                  { label: 'Easy', value: 'easy' },
                  { label: 'Medium', value: 'medium' },
                  { label: 'Hard', value: 'hard' },
                ]}
                value={qModal.data.difficulty}
                onChange={(v) =>
                  setQModal((m) => ({ ...m, data: { ...m.data, difficulty: v } }))
                }
              />
              <Dropdown
                label="Status"
                options={[
                  { label: 'Draft', value: 'draft' },
                  { label: 'Under Review', value: 'under_review' },
                  { label: 'Published', value: 'published' },
                  { label: 'Archived', value: 'archived' },
                ]}
                value={qModal.data.status}
                onChange={(v) => setQModal((m) => ({ ...m, data: { ...m.data, status: v } }))}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Dropdown
                label="Subject"
                options={[
                  { label: 'Select Subject', value: '' },
                  ...subjects.map((s) => ({ label: s.name, value: s._id })),
                ]}
                value={qModal.data.subjectId}
                onChange={(v) =>
                  setQModal((m) => ({ ...m, data: { ...m.data, subjectId: v } }))
                }
              />
              <Dropdown
                label="Topic"
                options={[
                  { label: 'Select Topic', value: '' },
                  ...topics.map((t) => ({ label: t.title, value: t._id })),
                ]}
                value={qModal.data.topicId}
                onChange={(v) => setQModal((m) => ({ ...m, data: { ...m.data, topicId: v } }))}
              />
            </div>

            <Input
              label="Question Text"
              value={qModal.data.question}
              onChange={(e) =>
                setQModal((m) => ({ ...m, data: { ...m.data, question: e.target.value } }))
              }
            />
            <Input
              label="Options (comma-separated, for MCQ/Aptitude)"
              value={qModal.data.optionsText}
              onChange={(e) =>
                setQModal((m) => ({ ...m, data: { ...m.data, optionsText: e.target.value } }))
              }
            />
            <Input
              label="Correct Answer / Expected Key"
              value={qModal.data.correctAnswer}
              onChange={(e) =>
                setQModal((m) => ({ ...m, data: { ...m.data, correctAnswer: e.target.value } }))
              }
            />
            <Input
              label="Explanation"
              value={qModal.data.explanation}
              onChange={(e) =>
                setQModal((m) => ({ ...m, data: { ...m.data, explanation: e.target.value } }))
              }
            />

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setQModal(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Save Question
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* AI Draft Generator Modal */}
      <Modal
        open={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        title="Generate AI Question Drafts (Saved as Draft)"
      >
        <form onSubmit={handleGenerateAiDrafts} className="space-y-3">
          <p className="text-xs text-[#64748B]">
            Generated questions are validated against a strict JSON schema, checked for duplicates,
            and saved as <strong>Draft</strong> until reviewed and published by an Admin.
          </p>
          <Dropdown
            label="Subject"
            options={[
              { label: 'General CS', value: '' },
              ...subjects.map((s) => ({ label: s.name, value: s._id })),
            ]}
            value={aiForm.subjectId}
            onChange={(v) => setAiForm((p) => ({ ...p, subjectId: v }))}
          />
          <Dropdown
            label="Topic"
            options={[
              { label: 'General Topic', value: '' },
              ...topics.map((t) => ({ label: t.title, value: t._id })),
            ]}
            value={aiForm.topicId}
            onChange={(v) => setAiForm((p) => ({ ...p, topicId: v }))}
          />
          <div className="grid grid-cols-3 gap-2">
            <Dropdown
              label="Format"
              options={[
                { label: 'MCQ', value: 'mcq' },
                { label: 'Interview', value: 'interview' },
              ]}
              value={aiForm.questionType}
              onChange={(v) => setAiForm((p) => ({ ...p, questionType: v }))}
            />
            <Dropdown
              label="Difficulty"
              options={[
                { label: 'Easy', value: 'easy' },
                { label: 'Medium', value: 'medium' },
                { label: 'Hard', value: 'hard' },
              ]}
              value={aiForm.difficulty}
              onChange={(v) => setAiForm((p) => ({ ...p, difficulty: v }))}
            />
            <Input
              label="Count (1-5)"
              type="number"
              min={1}
              max={5}
              value={aiForm.count}
              onChange={(e) => setAiForm((p) => ({ ...p, count: e.target.value }))}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setAiModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={generatingAi}>
              Generate Drafts
            </Button>
          </div>
        </form>
      </Modal>

      {/* Preview Modal */}
      <Modal
        open={Boolean(previewQ)}
        onClose={() => setPreviewQ(null)}
        title="Question Preview"
      >
        {previewQ && (
          <div className="space-y-3 text-xs">
            <Badge variant="blue">{previewQ.importanceLabel || 'Core Concept'}</Badge>
            <p className="text-sm font-bold text-[#172554]">{previewQ.question}</p>
            {previewQ.options?.length > 0 && (
              <ul className="space-y-1.5">
                {previewQ.options.map((opt) => (
                  <li
                    key={opt}
                    className={`p-2.5 rounded-xl border ${
                      opt === previewQ.correctAnswer
                        ? 'bg-emerald-50 border-emerald-300 font-bold text-emerald-800'
                        : 'bg-[#F6F8FF] border-[#E2E8F0]'
                    }`}
                  >
                    {opt}
                  </li>
                ))}
              </ul>
            )}
            {previewQ.explanation && (
              <p className="p-3 rounded-xl bg-[#F6F8FF] text-[#475569]">
                <strong>Explanation:</strong> {previewQ.explanation}
              </p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
