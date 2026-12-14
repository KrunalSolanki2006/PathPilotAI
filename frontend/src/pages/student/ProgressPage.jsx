import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  FolderGit2,
  Award,
  Mic,
  BookOpen,
  Clock,
  AlertCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
} from 'recharts';
import { Badge, Button, Card, CardSkeleton, EmptyState, StatCard } from '../../components/ui';
import { studentService } from '../../services/studentService';

export function ProgressPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [overview, setOverview] = useState(null);
  const [skillsData, setSkillsData] = useState(null);
  const [history, setHistory] = useState([]);

  const loadProgress = async () => {
    setLoading(true);
    setError('');
    try {
      const [ovRes, skRes, histRes] = await Promise.all([
        studentService.getProgressOverview(),
        studentService.getProgressSkills(),
        studentService.getProgressHistory(),
      ]);
      setOverview(ovRes.data);
      setSkillsData(skRes.data);
      setHistory(histRes.data.events || []);
    } catch (err) {
      setError(err.message || 'Unable to load progress analytics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProgress();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <CardSkeleton />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <CardSkeleton />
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
        title="Unable to load My Progress"
        description={error}
        action={<Button onClick={loadProgress}>Retry</Button>}
      />
    );
  }

  const m = overview?.metrics || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172554]">My Progress</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Measured strictly from completed roadmap tasks, topics, submitted projects, and
            assessments.
          </p>
        </div>
        <Link to="/app/roadmap">
          <Button variant="primary" size="sm">
            Continue Roadmap
          </Button>
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          label="Roadmap Completion"
          value={`${m.roadmapCompletionPercent || 0}%`}
          subtitle={`${m.completedTasksCount || 0} of ${m.totalRoadmapTasks || 0} tasks completed`}
          icon={CheckCircle2}
          tone="blue"
        />
        <StatCard
          label="Skills & Topics"
          value={`${m.skillsImprovedCount || 0} Skills`}
          subtitle={`${m.completedTopicsCount || 0} Learning Hub topics`}
          icon={BookOpen}
          tone="indigo"
        />
        <StatCard
          label="Completed Projects"
          value={`${m.submittedProjectsCount || 0} Projects`}
          subtitle="Submitted with URLs"
          icon={FolderGit2}
          tone="emerald"
        />
        <StatCard
          label="MCQ Average"
          value={m.averageMcqScore !== null ? `${m.averageMcqScore}%` : 'No attempts'}
          subtitle="Subject-wise practice"
          icon={Award}
          tone="amber"
        />
        <StatCard
          label="Mock Interview Avg"
          value={m.averageInterviewScore !== null ? `${m.averageInterviewScore}/100` : 'No mocks'}
          subtitle="Voice & technical mocks"
          icon={Mic}
          tone="blue"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-6 p-6">
          <h2 className="text-base font-bold text-[#172554] mb-1">Weekly Learning Activity</h2>
          <p className="text-xs text-[#64748B] mb-4">
            Verified task completions, topic finishes, and project submissions (last 7 days)
          </p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={overview?.weeklyActivity || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip />
                <Bar
                  dataKey="completedActivities"
                  name="Completed Activities"
                  fill="#2555E8"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-6 p-6">
          <h2 className="text-base font-bold text-[#172554] mb-1">Assessment Score Trend</h2>
          <p className="text-xs text-[#64748B] mb-4">
            Percentage accuracy across recent MCQ assessments
          </p>
          {(overview?.mcqTrend || []).length > 0 ? (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={overview.mcqTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748B' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748B' }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="scorePercent"
                    stroke="#2555E8"
                    strokeWidth={3}
                    dot={{ fill: '#FFD84D', stroke: '#172554', r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              title="No assessment attempts yet"
              description="Subject-wise MCQ and coding practice trends will appear here once you complete assessments."
            />
          )}
        </Card>
      </div>

      {/* Skills Progress & Learning History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 p-6 space-y-4">
          <h2 className="text-base font-bold text-[#172554]">Target Skill Status</h2>
          {(skillsData?.latestGapItems || []).length === 0 ? (
            <p className="text-xs text-[#64748B]">
              Run a Skill Gap Analysis or generate a Roadmap to track skill-by-skill progress.
            </p>
          ) : (
            <div className="space-y-2.5">
              {skillsData.latestGapItems.map((item) => (
                <div
                  key={item.skillName}
                  className="p-3 rounded-xl bg-[#F6F8FF] border border-[#E2E8F0] flex items-center justify-between text-xs"
                >
                  <span className="font-bold text-[#172554]">{item.skillName}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[#64748B]">
                      {item.currentProficiency}/{item.requiredProficiency}
                    </span>
                    {item.roadmapTaskCompleted && <Badge variant="success">Task Done</Badge>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="lg:col-span-7 p-6 space-y-4">
          <h2 className="text-base font-bold text-[#172554]">Recent Learning History</h2>
          {history.length === 0 ? (
            <p className="text-xs text-[#64748B]">
              Your completed topics, roadmap tasks, and submitted projects will be logged here.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {history.map((ev) => (
                <div
                  key={ev._id}
                  className="p-3.5 rounded-xl bg-[#F6F8FF] border border-[#E2E8F0] flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Clock className="w-4 h-4 text-[#2555E8] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#172554] truncate">
                        {ev.metadata?.taskTitle ||
                          ev.metadata?.title ||
                          ev.eventType.replace(/_/g, ' ')}
                      </p>
                      <p className="text-[11px] text-[#64748B] capitalize">
                        {ev.eventType.replace(/_/g, ' ')}
                      </p>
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
