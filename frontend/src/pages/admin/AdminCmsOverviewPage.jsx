import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  HelpCircle,
  FolderKanban,
  Map,
  Mic,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Search,
  Plus,
  ArrowRight,
  ExternalLink,
  XCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Badge, Button, Card, CardSkeleton, Input, StatCard } from '../../components/ui';
import { adminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';

export function AdminCmsOverviewPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState(null);

  const loadOverview = async () => {
    setLoading(true);
    try {
      const res = await adminService.getCmsOverview();
      setData(res.data);
    } catch (err) {
      toast.error(err.message || 'Unable to load CMS overview.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const handleGlobalSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      setSearchResults(null);
      return;
    }
    setSearching(true);
    try {
      const res = await adminService.globalCmsSearch(searchQuery.trim());
      setSearchResults(res.data);
    } catch (err) {
      toast.error(err.message || 'Search failed.');
    } finally {
      setSearching(false);
    }
  };

  const handleQuickApprove = async (id) => {
    try {
      await adminService.approveResource(id);
      toast.success('Resource approved and published to Student Dashboard.');
      loadOverview();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleQuickReject = async (id) => {
    try {
      await adminService.rejectResource(id, 'Rejected during CMS overview review');
      toast.info('Resource rejected.');
      loadOverview();
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
        <CardSkeleton />
      </div>
    );
  }

  const s = data?.summary || {};
  const charts = data?.charts || {};
  const activity = data?.activity || {};
  const suggestions = data?.smartSuggestions || [];

  return (
    <div className="space-y-6">
      {/* Header + Quick Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172554]">
            Content Management System
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Central hub controlling Questions, Learning Resources, Roadmaps, and Interview Content for students.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to="/admin/questions">
            <Button variant="secondary" size="sm">
              <Plus className="w-3.5 h-3.5" />
              Add Question
            </Button>
          </Link>
          <Link to="/admin/resources">
            <Button variant="primary" size="sm">
              <Plus className="w-3.5 h-3.5" />
              Add / Discover Resource
            </Button>
          </Link>
          <Link to="/admin/roadmaps">
            <Button variant="secondary" size="sm">
              <Map className="w-3.5 h-3.5" />
              Create Roadmap
            </Button>
          </Link>
          <Link to="/admin/interviews">
            <Button variant="secondary" size="sm">
              <Mic className="w-3.5 h-3.5" />
              Interview Content
            </Button>
          </Link>
        </div>
      </div>

      {/* Global CMS Search */}
      <Card className="p-4">
        <form onSubmit={handleGlobalSearch} className="flex flex-col sm:flex-row gap-2.5">
          <div className="flex-1">
            <Input
              icon={Search}
              placeholder="Search across questions, learning resources, roadmaps, and interview templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" variant="primary" loading={searching}>
              Search CMS
            </Button>
            {searchResults && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setSearchQuery('');
                  setSearchResults(null);
                }}
              >
                Clear
              </Button>
            )}
          </div>
        </form>

        {searchResults && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 pt-4 mt-4 border-t border-slate-100 text-xs">
            <div className="space-y-1.5">
              <p className="font-bold text-[#172554]">Questions ({searchResults.questions?.length || 0})</p>
              {(searchResults.questions || []).slice(0, 4).map((q) => (
                <Link
                  key={q._id}
                  to="/admin/questions"
                  className="block p-2 rounded-lg bg-[#F6F8FF] hover:bg-[#EEF3FF] truncate"
                >
                  {q.title || q.question}
                </Link>
              ))}
            </div>
            <div className="space-y-1.5">
              <p className="font-bold text-[#172554]">Resources ({searchResults.resources?.length || 0})</p>
              {(searchResults.resources || []).slice(0, 4).map((r) => (
                <Link
                  key={r._id}
                  to="/admin/resources"
                  className="block p-2 rounded-lg bg-[#F6F8FF] hover:bg-[#EEF3FF] truncate"
                >
                  {r.title}
                </Link>
              ))}
            </div>
            <div className="space-y-1.5">
              <p className="font-bold text-[#172554]">Roadmaps ({searchResults.roadmaps?.length || 0})</p>
              {(searchResults.roadmaps || []).slice(0, 4).map((rm) => (
                <Link
                  key={rm._id}
                  to="/admin/roadmaps"
                  className="block p-2 rounded-lg bg-[#F6F8FF] hover:bg-[#EEF3FF] truncate"
                >
                  {rm.title}
                </Link>
              ))}
            </div>
            <div className="space-y-1.5">
              <p className="font-bold text-[#172554]">Interviews ({searchResults.interviews?.length || 0})</p>
              {(searchResults.interviews || []).slice(0, 4).map((iv) => (
                <Link
                  key={iv._id}
                  to="/admin/interviews"
                  className="block p-2 rounded-lg bg-[#F6F8FF] hover:bg-[#EEF3FF] truncate"
                >
                  {iv.title}
                </Link>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3.5">
        <StatCard
          label="Total Questions"
          value={s.totalQuestions || 0}
          subtitle={`${s.publishedQuestions || 0} active`}
          icon={HelpCircle}
          tone="blue"
        />
        <StatCard
          label="Assessments"
          value={s.totalAssessments || 0}
          subtitle="Configured quizzes"
          icon={Layers}
          tone="indigo"
        />
        <StatCard
          label="Total Resources"
          value={s.totalResources || 0}
          subtitle="Docs, videos & labs"
          icon={FolderKanban}
          tone="blue"
        />
        <StatCard
          label="Approved"
          value={s.approvedResources || 0}
          subtitle="Live for students"
          icon={CheckCircle2}
          tone="emerald"
        />
        <StatCard
          label="Pending Review"
          value={s.pendingReviewResources || 0}
          subtitle={`${s.brokenResources || 0} unavailable`}
          icon={Clock}
          tone="amber"
        />
        <StatCard
          label="Roadmaps"
          value={s.totalRoadmaps || 0}
          subtitle="Career templates"
          icon={Map}
          tone="indigo"
        />
        <StatCard
          label="Interview Items"
          value={(s.totalInterviewQuestions || 0) + (s.totalInterviewTemplates || 0)}
          subtitle={`${s.totalInterviewTemplates || 0} templates`}
          icon={Mic}
          tone="rose"
        />
      </div>

      {/* 4 CMS Module Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: 'Question Bank Management',
            desc: 'Manage MCQs, coding & descriptive questions, bulk actions, and assessments.',
            to: '/admin/questions',
            icon: HelpCircle,
            stat: `${s.totalQuestions || 0} questions`,
          },
          {
            title: 'Learning Resources Management',
            desc: 'Approve, reject, discover YouTube tutorials, verify links, and inspect metadata.',
            to: '/admin/resources',
            icon: FolderKanban,
            stat: `${s.pendingReviewResources || 0} pending review`,
          },
          {
            title: 'Roadmap Management',
            desc: 'Build career roadmap stages linked to CS Learning Hub subjects and resources.',
            to: '/admin/roadmaps',
            icon: Map,
            stat: `${s.totalRoadmaps || 0} templates`,
          },
          {
            title: 'Interview Content Management',
            desc: 'Configure HR, Technical, Behavioral, and DSA interview templates & rubrics.',
            to: '/admin/interviews',
            icon: Mic,
            stat: `${s.totalInterviewTemplates || 0} templates`,
          },
        ].map((mod) => {
          const Icon = mod.icon;
          return (
            <Link
              key={mod.to}
              to={mod.to}
              className="group p-5 rounded-2xl bg-white border border-slate-200/90 hover:border-[#2555E8]/45 hover:shadow-md transition-all flex flex-col justify-between gap-3"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded-xl bg-[#2555E8]/10 text-[#2555E8] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </span>
                  <Badge variant="blue">{mod.stat}</Badge>
                </div>
                <h3 className="text-sm font-bold text-[#172554] group-hover:text-[#2555E8] transition-colors">
                  {mod.title}
                </h3>
                <p className="text-xs text-[#64748B] leading-relaxed">{mod.desc}</p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#2555E8]">
                Open Module <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          );
        })}
      </div>

      {/* Distribution Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-6 p-5">
          <h2 className="text-base font-bold text-[#172554] mb-1">Content Distribution by Module</h2>
          <p className="text-xs text-[#64748B] mb-4">Live record counts across CMS modules</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.byModule || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="module" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="count" name="Items" fill="#2555E8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-6 p-5">
          <h2 className="text-base font-bold text-[#172554] mb-1">Learning Resources by Domain</h2>
          <p className="text-xs text-[#64748B] mb-4">Active documentation &amp; YouTube coverage</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.resourcesByDomain || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="count" name="Resources" fill="#172554" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Smart Suggestions + Pending Review Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 p-5 space-y-3">
          <h2 className="text-base font-bold text-[#172554]">Smart Content Suggestions</h2>
          {suggestions.length === 0 ? (
            <p className="text-xs text-[#64748B]">All content checks look healthy.</p>
          ) : (
            <div className="space-y-2.5">
              {suggestions.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-xl bg-[#F8FAFF] border border-slate-200 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <AlertTriangle
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        item.severity === 'danger'
                          ? 'text-rose-600'
                          : item.severity === 'warning'
                          ? 'text-amber-600'
                          : 'text-[#2555E8]'
                      }`}
                    />
                    <span className="font-medium text-[#172033]">{item.title}</span>
                  </div>
                  <Link to={item.to} className="shrink-0 font-bold text-[#2555E8] hover:underline">
                    {item.actionLabel}
                  </Link>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="lg:col-span-7 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#172554]">
              Pending Approval Queue ({activity.pendingItems?.length || 0})
            </h2>
            <Link to="/admin/resources" className="text-xs font-bold text-[#2555E8] hover:underline">
              Open Full Queue
            </Link>
          </div>

          {!activity.pendingItems?.length ? (
            <p className="text-xs text-[#64748B]">No resources currently pending review.</p>
          ) : (
            <div className="space-y-2">
              {activity.pendingItems.map((item) => (
                <div
                  key={item._id}
                  className="p-3 rounded-xl bg-[#F6F8FF] border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <Badge variant="yellow">{item.resourceType}</Badge>
                      {item.aiRelevanceScore !== null && (
                        <Badge variant="blue">AI: {item.aiRelevanceScore}/100</Badge>
                      )}
                    </div>
                    <p className="font-bold text-[#172554] truncate">{item.title}</p>
                    <p className="text-[#64748B] truncate">{item.provider}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1.5 rounded-lg border border-slate-200 bg-white text-[#2555E8]"
                      title="Open resource"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <Button size="sm" variant="primary" onClick={() => handleQuickApprove(item._id)}>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-rose-600"
                      onClick={() => handleQuickReject(item._id)}
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Recent Admin Audit Activity */}
      <Card className="p-5 space-y-3">
        <h2 className="text-base font-bold text-[#172554]">Recent Content Activity &amp; Audit Log</h2>
        {!activity.auditLogs?.length ? (
          <p className="text-xs text-[#64748B]">
            Actions taken in CMS (approvals, rejections, duplications, archives) will appear here.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 text-xs">
            {activity.auditLogs.slice(0, 8).map((log) => (
              <div key={log._id} className="py-2.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="font-bold text-[#172554] capitalize">{log.module}</span>{' '}
                  <Badge variant="neutral">{log.action}</Badge>{' '}
                  <span className="text-[#475569]">{log.targetTitle}</span>
                  {log.reason && <span className="text-[#64748B]"> — {log.reason}</span>}
                </div>
                <span className="text-[11px] text-[#64748B] shrink-0">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
