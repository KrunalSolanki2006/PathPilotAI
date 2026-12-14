import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  BookOpen,
  FileText,
  HelpCircle,
  Mic,
  AlertCircle,
  ArrowRight,
  Clock,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Badge, Button, Card, CardSkeleton, EmptyState } from '../../components/ui';
import { adminService } from '../../services/adminService';

export function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOverview = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminService.getOverview();
      setData(res.data);
    } catch (err) {
      setError(err.message || 'Unable to load admin overview.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        icon={AlertCircle}
        title="Unable to load Admin Overview"
        description={error}
        action={<Button onClick={loadOverview}>Retry</Button>}
      />
    );
  }

  const s = data?.stats || {};

  const summaryCards = [
    { label: 'Total Registered Students', value: s.totalStudents ?? 0, icon: Users },
    { label: 'Active Students', value: s.activeStudents ?? 0, icon: UserCheck },
    { label: 'Total Learning Domains', value: s.totalDomains ?? 0, icon: BookOpen },
    { label: 'Published Learning Resources', value: s.publishedResources ?? 0, icon: FileText },
    { label: 'Total Interview Questions', value: s.totalQuestions ?? 0, icon: HelpCircle },
    { label: 'Completed Mock Interviews', value: s.completedInterviews ?? 0, icon: Mic },
  ];

  const quickActions = [
    { label: 'Manage Students', to: '/admin/students' },
    { label: 'Update CS Knowledge Base', to: '/admin/knowledge-base' },
    { label: 'Refresh Industry Data', to: '/admin/careers' },
    { label: 'Review Question Bank', to: '/admin/questions' },
    { label: 'Manage Resources', to: '/admin/resources' },
    { label: 'View Full Analytics', to: '/admin/analytics' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172554]">Admin Overview</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Real-time MongoDB aggregations across students, CS curriculum, and interviews.
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={loadOverview}>
          <RefreshCw className="w-4 h-4" />
          Refresh Metrics
        </Button>
      </div>

      {/* 6 Required Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {summaryCards.map((c) => {
          const Icon = c.icon;
          return (
            <Card key={c.label} className="p-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#64748B]">{c.label}</p>
                <p className="text-2xl font-extrabold text-[#172554] mt-1">{c.value}</p>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-[#2555E8]/10 text-[#2555E8] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
            </Card>
          );
        })}
      </div>

      {/* Quick Administrative Actions */}
      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <h2 className="text-sm font-bold text-[#172554] uppercase tracking-wider">
            Quick Administrative Actions
          </h2>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {quickActions.map((act) => (
            <Link key={act.to} to={act.to}>
              <Button variant="secondary" size="sm">
                {act.label}
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          ))}
        </div>
      </Card>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Student Registration Trend */}
        <Card className="p-6">
          <h2 className="text-base font-bold text-[#172554] mb-1">Student Registration Trend</h2>
          <p className="text-xs text-[#64748B] mb-4">Daily new student signups from MongoDB</p>
          {(data?.registrationTrend || []).length === 0 ? (
            <EmptyState
              title="No student registrations yet"
              description="As students sign up on /sign-up, the daily registration trend will appear here."
            />
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.registrationTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="registrations"
                    stroke="#2555E8"
                    fill="#2555E8"
                    fillOpacity={0.18}
                    strokeWidth={2.5}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        {/* Student Activity Overview */}
        <Card className="p-6">
          <h2 className="text-base font-bold text-[#172554] mb-1">Student Activity Overview</h2>
          <p className="text-xs text-[#64748B] mb-4">
            Aggregated learning, assessment, and interview events
          </p>
          {(data?.studentActivityOverview || []).length === 0 ? (
            <EmptyState
              title="No student activity recorded yet"
              description="Completed topics, roadmap tasks, assessments, and mocks will populate this chart."
            />
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.studentActivityOverview}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="activity" tick={{ fontSize: 10, fill: '#64748B' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#2555E8" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        {/* Learning Progress Overview */}
        <Card className="p-6">
          <h2 className="text-base font-bold text-[#172554] mb-1">Learning Progress Overview</h2>
          <p className="text-xs text-[#64748B] mb-4">Personalized roadmap statuses across students</p>
          {(data?.learningProgressOverview || []).length === 0 ? (
            <EmptyState
              title="No learning roadmaps generated yet"
              description="Once students generate career roadmaps, active/completed/archived counts appear here."
            />
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.learningProgressOverview}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="status" tick={{ fontSize: 12, fill: '#64748B' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#FFD84D" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        {/* Interview Activity Overview */}
        <Card className="p-6">
          <h2 className="text-base font-bold text-[#172554] mb-1">Interview Activity Overview</h2>
          <p className="text-xs text-[#64748B] mb-4">Mock interview sessions by type</p>
          {(data?.interviewActivityOverview || []).length === 0 ? (
            <EmptyState
              title="No mock interviews started yet"
              description="Voice and text mock interview volume by category will appear here."
            />
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.interviewActivityOverview}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="type" tick={{ fontSize: 12, fill: '#64748B' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                  <Tooltip />
                  <Bar dataKey="total" name="Started" fill="#2555E8" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="completed" name="Completed" fill="#172554" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      {/* Recent Registrations & Recent Platform Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#172554]">Recent Student Registrations</h2>
            <Link to="/admin/students" className="text-xs font-semibold text-[#2555E8] hover:underline">
              View All
            </Link>
          </div>
          {(data?.recentRegistrations || []).length === 0 ? (
            <p className="text-xs text-[#64748B]">No students registered yet.</p>
          ) : (
            <div className="space-y-2.5">
              {data.recentRegistrations.map((st) => (
                <div
                  key={st._id}
                  className="p-3 rounded-xl bg-[#F6F8FF] border border-[#E2E8F0] flex items-center justify-between text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-[#172554] truncate">{st.name}</p>
                    <p className="text-[#64748B] truncate">{st.email}</p>
                  </div>
                  <Badge variant={st.status === 'active' ? 'success' : 'yellow'}>
                    {st.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-6 space-y-4">
          <h2 className="text-base font-bold text-[#172554]">Recent Platform Activities</h2>
          {(data?.recentActivities || []).length === 0 ? (
            <p className="text-xs text-[#64748B]">No platform activity events recorded yet.</p>
          ) : (
            <div className="space-y-2.5">
              {data.recentActivities.map((ev) => (
                <div
                  key={ev.id}
                  className="p-3 rounded-xl bg-[#F6F8FF] border border-[#E2E8F0] flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Clock className="w-4 h-4 text-[#2555E8] shrink-0" />
                    <div className="min-w-0">
                      <p className="font-bold text-[#172554] truncate">
                        {ev.studentName} • {ev.eventType}
                      </p>
                      <p className="text-[#64748B] truncate">{ev.label}</p>
                    </div>
                  </div>
                  <span className="text-[11px] text-[#64748B] shrink-0">
                    {new Date(ev.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
