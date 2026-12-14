import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  CheckCircle2,
  Map,
  Sparkles,
  BookOpen,
  Award,
  AlertCircle,
  UserPlus,
  Clock,
  ArrowUpRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  LineChart,
  Line,
  CartesianGrid,
} from 'recharts';
import { Badge, Button, Card, CardSkeleton, EmptyState, StatCard } from '../../components/ui';
import { studentService } from '../../services/studentService';

export function OverviewPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSummary = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await studentService.getDashboardSummary();
      setSummary(res.data);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard summary.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSummary();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <CardSkeleton />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <CardSkeleton />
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
        title="Unable to load your overview"
        description={error}
        action={
          <Button variant="primary" onClick={loadSummary}>
            Retry
          </Button>
        }
      />
    );
  }

  const {
    studentName,
    profileCompletion,
    isOnboarded,
    selectedCareer,
    careerCompatibilityScore,
    skillSummary,
    activeRoadmap,
    learningStats,
    upcomingMilestones,
    recentMcqPerformance,
    recentInterviewPerformance,
    recommendedNextStep,
  } = summary;

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172554]">
            Welcome back, {studentName}
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Track your profile readiness, CS learning progress, and next recommended action.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant={profileCompletion >= 80 ? 'success' : 'yellow'}>
            Profile {profileCompletion}% complete
          </Badge>
          <Link to="/app/learning">
            <Button variant="primary" size="sm">
              <BookOpen className="w-4 h-4" />
              Open Learning Hub
            </Button>
          </Link>
        </div>
      </div>

      {/* Onboarding CTA if profile is incomplete */}
      {!isOnboarded ? (
        <Card className="p-7 sm:p-9 bg-[#172554] text-white border-none relative overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-[#2555E8]/40 blur-2xl"
          />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <Badge variant="yellow">
                <UserPlus className="w-3.5 h-3.5" />
                Complete Onboarding ({profileCompletion}%)
              </Badge>
              <h2 className="text-2xl font-extrabold text-white">
                Set Up Your Student Profile to Unlock Personalized Insights
              </h2>
              <p className="text-sm text-blue-100/85 leading-relaxed">
                Tell PathPilot AI about your degree, semester, programming languages, technical
                skills, and desired career. Once completed, your skill distribution, career
                compatibility, and personalized recommendations will appear here.
              </p>
            </div>
            <Link to="/app/profile" className="shrink-0">
              <Button variant="accent" size="lg">
                Complete My Profile
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        <>
          {/* Top KPI Cards (real MongoDB data) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Selected Career"
              value={selectedCareer || 'Not selected yet'}
              subtitle={
                careerCompatibilityScore !== null
                  ? `Compatibility score: ${careerCompatibilityScore}%`
                  : 'Add skills to compute compatibility'
              }
              icon={Compass}
              tone="blue"
              compactValue
            />
            <StatCard
              label="Skill Baseline"
              value={`${skillSummary.totalSkills} Skills`}
              subtitle={`${skillSummary.languagesCount} programming language${
                skillSummary.languagesCount === 1 ? '' : 's'
              }`}
              icon={Award}
              tone="indigo"
            />
            <StatCard
              label="Completed Learning"
              value={`${learningStats.completedTopicsCount} Topics`}
              subtitle={`${learningStats.bookmarkedTopicsCount} bookmarked for review`}
              icon={CheckCircle2}
              tone="emerald"
            />
            <StatCard
              label="Active Roadmap"
              value={activeRoadmap ? activeRoadmap.title : 'No active roadmap'}
              subtitle={
                activeRoadmap
                  ? `${activeRoadmap.completedMilestones} / ${activeRoadmap.totalMilestones} milestones`
                  : 'Generate a roadmap in Roadmap tab'
              }
              icon={Map}
              tone="amber"
              compactValue
            />
          </div>
        </>
      )}

      {/* Personalized Recommendation Card */}
      {recommendedNextStep && (
        <Card className="p-6 border-[#2555E8]/25 bg-white">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-2xl bg-[#FFD84D] text-[#172554] flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#2555E8]">
                  Your next step
                </p>
                <h2 className="text-lg font-extrabold text-[#172554] mt-0.5">
                  {recommendedNextStep.title}
                </h2>
                <p className="text-sm text-[#64748B] mt-1 max-w-2xl">
                  {recommendedNextStep.description}
                </p>
              </div>
            </div>
            <Link to={recommendedNextStep.actionPath} className="shrink-0">
              <Button variant="primary">
                {recommendedNextStep.actionLabel}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </Card>
      )}

      {/* Charts & Milestones (shown when onboarded) */}
      {isOnboarded && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Skill Development Summary Chart */}
          <Card className="lg:col-span-6 p-6">
            <div className="mb-4">
              <h3 className="text-base font-bold text-[#172554]">
                Current Skill Development Summary
              </h3>
              <p className="text-xs text-[#64748B]">
                Distribution of your recorded skills by proficiency level
              </p>
            </div>
            {skillSummary.totalSkills > 0 ? (
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={skillSummary.byProficiency}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="level" tick={{ fontSize: 12, fill: '#64748B' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#2555E8" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyState
                title="No skills recorded yet"
                description="Add your technical skills and proficiency levels in My Profile to see your breakdown."
                action={
                  <Link to="/app/profile">
                    <Button variant="secondary" size="sm">
                      Add Skills
                    </Button>
                  </Link>
                }
              />
            )}
          </Card>

          {/* Recent MCQ & Interview Performance */}
          <Card className="lg:col-span-6 p-6">
            <div className="mb-4">
              <h3 className="text-base font-bold text-[#172554]">
                Recent MCQ &amp; Interview Performance
              </h3>
              <p className="text-xs text-[#64748B]">
                Live scores from your completed assessments and mock interviews
              </p>
            </div>
            {recentMcqPerformance.length > 0 || recentInterviewPerformance.length > 0 ? (
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={
                      recentMcqPerformance.length > 0
                        ? recentMcqPerformance
                        : recentInterviewPerformance
                    }
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748B' }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748B' }} />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey={recentMcqPerformance.length > 0 ? 'scorePercent' : 'score'}
                      stroke="#2555E8"
                      strokeWidth={3}
                      dot={{ fill: '#FFD84D', stroke: '#172554', strokeWidth: 2, r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyState
                title="No assessment or interview attempts yet"
                description="Complete practice questions or a mock interview to see your real score trend here."
                action={
                  <Link to="/app/learning">
                    <Button variant="secondary" size="sm">
                      Explore Learning Hub
                    </Button>
                  </Link>
                }
              />
            )}
          </Card>

          {/* Upcoming Milestones */}
          <Card className="lg:col-span-12 p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#2555E8]/10 text-[#2555E8] flex items-center justify-center shrink-0">
                  <Map className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#172554]">Upcoming Milestones</h3>
                  <p className="text-xs text-[#64748B]">
                    Next steps from your active personalized roadmap
                  </p>
                </div>
              </div>
              <Link
                to="/app/roadmap"
                className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3.5 py-1.5 rounded-xl border border-[#E2E8F0] bg-white hover:border-[#2555E8]/40 hover:bg-[#F6F8FF] text-xs font-semibold text-[#2555E8] transition-colors"
              >
                <span>View Full Roadmap</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {upcomingMilestones.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {upcomingMilestones.map((m, idx) => {
                  const statusConfig = {
                    in_progress: {
                      label: 'In Progress',
                      pill: 'bg-[#2555E8]/10 text-[#2555E8] border-[#2555E8]/20',
                      dot: 'bg-[#2555E8]',
                      card: 'bg-gradient-to-b from-[#F6F8FF] to-white border-[#2555E8]/30 shadow-[0_8px_20px_-14px_rgba(37,85,232,0.45)]',
                    },
                    needs_revision: {
                      label: 'Needs Revision',
                      pill: 'bg-[#FFD84D]/25 text-[#172554] border-[#FFD84D]/50',
                      dot: 'bg-amber-500',
                      card: 'bg-white border-amber-200/80',
                    },
                    completed: {
                      label: 'Completed',
                      pill: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                      dot: 'bg-emerald-500',
                      card: 'bg-white border-emerald-200/80',
                    },
                    not_started: {
                      label: 'Not Started',
                      pill: 'bg-slate-100 text-[#475569] border-slate-200',
                      dot: 'bg-slate-400',
                      card: 'bg-white border-[#E2E8F0]',
                    },
                  }[m.status] || {
                    label: String(m.status || 'Not Started').replace(/_/g, ' '),
                    pill: 'bg-slate-100 text-[#475569] border-slate-200',
                    dot: 'bg-slate-400',
                    card: 'bg-white border-[#E2E8F0]',
                  };

                  return (
                    <Link
                      key={m._id}
                      to="/app/roadmap"
                      className={`group flex flex-col p-4 rounded-2xl border transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2555E8]/45 hover:shadow-md ${statusConfig.card}`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${statusConfig.pill}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${statusConfig.dot}`} />
                          {statusConfig.label}
                        </span>
                        <span className="text-[11px] font-semibold text-[#94A3B8] group-hover:text-[#2555E8] transition-colors inline-flex items-center gap-0.5">
                          <span>#{idx + 1}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </span>
                      </div>

                      <p className="text-sm font-bold text-[#172554] group-hover:text-[#2555E8] transition-colors line-clamp-2 leading-snug">
                        {m.title}
                      </p>

                      {m.description && (
                        <p className="text-xs text-[#64748B] line-clamp-2 mt-1.5 leading-relaxed">
                          {m.description}
                        </p>
                      )}

                      <div className="mt-auto pt-3.5 flex items-center justify-between gap-2 text-[11px] text-[#64748B]">
                        <span className="truncate font-medium text-[#475569]">
                          {m.relatedSkill || 'Roadmap Step'}
                        </span>
                        {m.estimatedDuration && (
                          <span className="inline-flex items-center gap-1 shrink-0 font-medium">
                            <Clock className="w-3 h-3 text-[#94A3B8]" />
                            {m.estimatedDuration}
                          </span>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-[#64748B]">
                No upcoming roadmap milestones yet. Once you generate a career roadmap, your
                milestones will appear here.
              </p>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
