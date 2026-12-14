import { useEffect, useState } from 'react';
import {
  Plus,
  Mic,
  FileText,
  CheckCircle2,
  Archive,
  Search,
  Eye,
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
  published: 'success',
  completed: 'success',
  in_progress: 'blue',
  draft: 'yellow',
  archived: 'neutral',
  abandoned: 'neutral',
};

export function AdminInterviewsPage() {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('templates');

  // Templates
  const [templates, setTemplates] = useState([]);
  const [form, setForm] = useState({
    title: '',
    careerRole: 'Backend Developer',
    interviewType: 'technical',
    difficulty: 'medium',
    durationMinutes: 20,
    questionCount: 5,
    questionDistribution: '60% Core Concepts, 40% Scenario',
    evaluationRubric:
      'Technical correctness, conceptual understanding, relevance, completeness, explanation clarity.',
    status: 'published',
  });

  // History
  const [interviews, setInterviews] = useState([]);
  const [historyFilters, setHistoryFilters] = useState({
    interviewType: 'all',
    status: 'all',
    search: '',
  });
  const [reportModal, setReportModal] = useState(null);

  const loadTemplates = async () => {
    try {
      const res = await adminService.getInterviewTemplates();
      setTemplates(res.data.templates || []);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const loadHistory = async () => {
    try {
      const res = await adminService.getAdminInterviews(historyFilters);
      setInterviews(res.data.interviews || []);
    } catch (err) {
      toast.error(err.message);
    }
  };

  useEffect(() => {
    loadTemplates();
  }, []);

  useEffect(() => {
    if (activeTab === 'history') loadHistory();
  }, [activeTab, historyFilters.interviewType, historyFilters.status]);

  const handleCreateTemplate = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error('Template title is required.');
      return;
    }
    try {
      await adminService.createInterviewTemplate({
        ...form,
        durationMinutes: Number(form.durationMinutes) || 20,
        questionCount: Number(form.questionCount) || 5,
      });
      setForm((p) => ({ ...p, title: '' }));
      toast.success('Interview template created.');
      loadTemplates();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleTemplateStatus = async (id, status) => {
    try {
      await adminService.updateInterviewTemplateStatus(id, status);
      toast.success(`Template marked as ${status}.`);
      loadTemplates();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const openReport = async (id) => {
    try {
      const res = await adminService.getAdminInterviewReport(id);
      setReportModal(res.data);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172554]">
          Interview Management
        </h1>
        <p className="text-sm text-[#64748B] mt-1">
          Configure role-specific interview templates and inspect completed interview reports.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        <Button
          variant={activeTab === 'templates' ? 'primary' : 'secondary'}
          size="sm"
          onClick={() => setActiveTab('templates')}
        >
          <Mic className="w-4 h-4" />
          Interview Templates ({templates.length})
        </Button>
        <Button
          variant={activeTab === 'history' ? 'primary' : 'secondary'}
          size="sm"
          onClick={() => setActiveTab('history')}
        >
          <FileText className="w-4 h-4" />
          Interview History &amp; Reports
        </Button>
      </div>

      {/* TAB 1: INTERVIEW TEMPLATES */}
      {activeTab === 'templates' && (
        <div className="space-y-6">
          <Card className="p-6 space-y-4">
            <h2 className="text-base font-bold text-[#172554]">Create Interview Template</h2>
            <form onSubmit={handleCreateTemplate} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <Input
                label="Template Title"
                placeholder="e.g. Backend Developer Standard"
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              />
              <Input
                label="Career Role"
                placeholder="e.g. Backend Developer"
                value={form.careerRole}
                onChange={(e) => setForm((p) => ({ ...p, careerRole: e.target.value }))}
              />
              <Dropdown
                label="Interview Type"
                options={[
                  { label: 'Technical', value: 'technical' },
                  { label: 'Subject-based', value: 'subject' },
                  { label: 'DSA', value: 'dsa' },
                  { label: 'HR', value: 'hr' },
                  { label: 'Mixed', value: 'mixed' },
                ]}
                value={form.interviewType}
                onChange={(v) => setForm((p) => ({ ...p, interviewType: v }))}
              />
              <Dropdown
                label="Difficulty"
                options={[
                  { label: 'Easy', value: 'easy' },
                  { label: 'Medium', value: 'medium' },
                  { label: 'Hard', value: 'hard' },
                ]}
                value={form.difficulty}
                onChange={(v) => setForm((p) => ({ ...p, difficulty: v }))}
              />
              <Input
                label="Duration (minutes)"
                type="number"
                min={5}
                max={90}
                value={form.durationMinutes}
                onChange={(e) => setForm((p) => ({ ...p, durationMinutes: e.target.value }))}
              />
              <Input
                label="Number of Questions"
                type="number"
                min={1}
                max={30}
                value={form.questionCount}
                onChange={(e) => setForm((p) => ({ ...p, questionCount: e.target.value }))}
              />
              <div className="sm:col-span-2">
                <Input
                  label="Evaluation Rubric"
                  value={form.evaluationRubric}
                  onChange={(e) => setForm((p) => ({ ...p, evaluationRubric: e.target.value }))}
                />
              </div>
              <Dropdown
                label="Publication Status"
                options={[
                  { label: 'Published', value: 'published' },
                  { label: 'Draft', value: 'draft' },
                ]}
                value={form.status}
                onChange={(v) => setForm((p) => ({ ...p, status: v }))}
              />
              <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
                <Button type="submit" variant="primary">
                  <Plus className="w-4 h-4" />
                  Save Interview Template
                </Button>
              </div>
            </form>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {templates.map((tpl) => (
              <Card key={tpl._id} className="p-5 space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-[#172554]">{tpl.title}</span>
                  <Badge variant={STATUS_BADGE[tpl.status || 'published'] || 'success'}>
                    {tpl.status || 'published'}
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <Badge variant="blue">{tpl.careerRole}</Badge>
                  <Badge variant="yellow" className="capitalize">{tpl.difficulty}</Badge>
                  <Badge variant="neutral">
                    {tpl.durationMinutes} min • {tpl.questionCount || 5} Qs
                  </Badge>
                </div>
                <p className="text-[#64748B]">{tpl.evaluationRubric}</p>
                <div className="flex gap-2 pt-2 border-t border-[#E2E8F0]">
                  {tpl.status !== 'published' && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleTemplateStatus(tpl._id, 'published')}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Publish
                    </Button>
                  )}
                  {tpl.status !== 'archived' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleTemplateStatus(tpl._id, 'archived')}
                      className="text-amber-700"
                    >
                      <Archive className="w-3.5 h-3.5" />
                      Archive
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: INTERVIEW HISTORY & REPORTS */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          <Card className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadHistory();
              }}
              className="flex gap-2"
            >
              <Input
                label="Search Student or Role"
                icon={Search}
                placeholder="Name, email, or role..."
                value={historyFilters.search}
                onChange={(e) => setHistoryFilters((f) => ({ ...f, search: e.target.value }))}
              />
              <Button type="submit" variant="secondary" size="sm" className="self-end">
                Go
              </Button>
            </form>
            <Dropdown
              label="Interview Type"
              options={[
                { label: 'All Types', value: 'all' },
                { label: 'Technical', value: 'technical' },
                { label: 'Subject-based', value: 'subject' },
                { label: 'DSA', value: 'dsa' },
                { label: 'HR', value: 'hr' },
                { label: 'Mixed', value: 'mixed' },
              ]}
              value={historyFilters.interviewType}
              onChange={(v) => setHistoryFilters((f) => ({ ...f, interviewType: v }))}
            />
            <Dropdown
              label="Completion Status"
              options={[
                { label: 'All Statuses', value: 'all' },
                { label: 'Completed', value: 'completed' },
                { label: 'In Progress', value: 'in_progress' },
                { label: 'Abandoned', value: 'abandoned' },
              ]}
              value={historyFilters.status}
              onChange={(v) => setHistoryFilters((f) => ({ ...f, status: v }))}
            />
          </Card>

          {interviews.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No interview sessions found"
              description="Student mock interview sessions and evaluation reports will appear here."
            />
          ) : (
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-[#F6F8FF] border-b border-[#E2E8F0] text-[#64748B]">
                    <tr>
                      <th className="py-3 px-4 font-bold">Student</th>
                      <th className="py-3 px-4 font-bold">Role &amp; Type</th>
                      <th className="py-3 px-4 font-bold">Date</th>
                      <th className="py-3 px-4 font-bold">Score</th>
                      <th className="py-3 px-4 font-bold">Status</th>
                      <th className="py-3 px-4 font-bold text-right">Report</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {interviews.map((iv) => (
                      <tr key={iv.id} className="hover:bg-[#F6F8FF]/60">
                        <td className="py-3 px-4">
                          <p className="font-bold text-[#172554]">{iv.studentName}</p>
                          <p className="text-[#64748B]">{iv.studentEmail}</p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-[#172554]">{iv.careerTitle}</p>
                          <p className="text-[#64748B] capitalize">
                            {iv.interviewType} • {iv.mode} • {iv.durationMinutes}m
                          </p>
                        </td>
                        <td className="py-3 px-4 text-[#475569]">
                          {new Date(iv.startedAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4 font-bold text-[#172554]">
                          {iv.overallScore !== null ? `${iv.overallScore}/100` : '—'}
                        </td>
                        <td className="py-3 px-4">
                          <Badge variant={STATUS_BADGE[iv.status] || 'neutral'}>
                            {iv.status}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => openReport(iv.id)}
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Inspect
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Interview Report Modal */}
      <Modal
        open={Boolean(reportModal)}
        onClose={() => setReportModal(null)}
        title={`Interview Report — ${reportModal?.session?.careerTitle || ''}`}
        maxWidth="max-w-2xl"
      >
        {reportModal && (
          <div className="space-y-4 max-h-[75vh] overflow-y-auto pr-1 text-xs">
            <div className="p-4 rounded-xl bg-[#F6F8FF] border border-[#E2E8F0] space-y-1">
              <p className="font-bold text-sm text-[#172554]">
                Student: {reportModal.session.userId?.name} ({reportModal.session.userId?.email})
              </p>
              <p className="text-[#475569]">
                Score: <strong>{reportModal.session.overallScore ?? 'N/A'}/100</strong> • Status:{' '}
                {reportModal.session.status}
              </p>
              {reportModal.session.summaryFeedback && (
                <p className="text-[#64748B] pt-1">{reportModal.session.summaryFeedback}</p>
              )}
            </div>

            {(reportModal.responses || []).length === 0 ? (
              <p className="text-[#64748B]">No answers recorded in this session.</p>
            ) : (
              reportModal.responses.map((r, i) => (
                <div key={r._id} className="p-3.5 rounded-xl border border-[#E2E8F0] space-y-1.5">
                  <div className="flex justify-between font-bold text-[#172554]">
                    <span>Q{i + 1}: {r.questionText}</span>
                    <Badge variant="blue">{r.evaluation?.score ?? 0}/10</Badge>
                  </div>
                  <p className="text-[#475569]">
                    <strong>Transcript:</strong> {r.transcript}
                  </p>
                </div>
              ))
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
