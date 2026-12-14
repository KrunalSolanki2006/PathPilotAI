import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  AlertTriangle,
  CheckCircle2,
  BookOpen,
  UserCheck,
  PlayCircle,
  AlertCircle,
  Info,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { Badge, Button, Card, CardSkeleton, Dropdown, EmptyState, StatCard } from '../../components/ui';
import { studentService } from '../../services/studentService';
import { useToast } from '../../context/ToastContext';

const PRIORITY_BADGE = {
  high: 'yellow',
  medium: 'blue',
  low: 'success',
};

export function SkillGapPage() {
  const toast = useToast();

  const [careers, setCareers] = useState([]);
  const [selectedCareerId, setSelectedCareerId] = useState('');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');

  const loadInitial = async () => {
    setLoading(true);
    setError('');
    try {
      const [careersRes, latestRes, profileRes] = await Promise.all([
        studentService.getCareers(),
        studentService.getLatestSkillGap(),
        studentService.getProfile(),
      ]);

      const careerList = careersRes.data.careers || [];
      setCareers(careerList);

      const latest = latestRes.data.report;
      setReport(latest);

      if (latest?.careerId) {
        setSelectedCareerId(latest.careerId);
      } else {
        const desired = profileRes.data.profile?.desiredCareer || '';
        const matched = careerList.find(
          (c) => c.title.toLowerCase() === desired.toLowerCase()
        );
        setSelectedCareerId(matched?._id || careerList[0]?._id || '');
      }
    } catch (err) {
      setError(err.message || 'Unable to load Skill Gap Analyzer.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInitial();
  }, []);

  const handleAnalyze = async () => {
    if (!selectedCareerId) {
      toast.error('Please select a target career first.');
      return;
    }
    setAnalyzing(true);
    try {
      const res = await studentService.analyzeSkillGap(selectedCareerId);
      setReport(res.data.report);
      toast.success('Skill gap analysis updated and saved.');
    } catch (err) {
      toast.error(err.message || 'Failed to run skill gap analysis.');
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        icon={AlertCircle}
        title="Unable to load Skill Gap Analyzer"
        description={error}
        action={<Button onClick={loadInitial}>Retry</Button>}
      />
    );
  }

  const careerOptions = careers.map((c) => ({ label: c.title, value: c._id }));

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172554]">
            Skill Gap Analyzer
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Compare your current 0–5 proficiency against career requirements and industry signals.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3 w-full lg:w-auto">
          <div className="sm:w-64">
            <Dropdown
              label="Target Career"
              options={careerOptions}
              value={selectedCareerId}
              onChange={setSelectedCareerId}
              placeholder="Select a career"
            />
          </div>
          <Button variant="primary" onClick={handleAnalyze} loading={analyzing}>
            <BarChart3 className="w-4 h-4" />
            Analyze Skill Gap
          </Button>
        </div>
      </div>

      {!report ? (
        <EmptyState
          icon={BarChart3}
          title="No skill gap analysis yet"
          description="Select a target career above and click Analyze Skill Gap to compute and save your personalized 0–5 proficiency comparison."
          action={
            <Button variant="primary" onClick={handleAnalyze} loading={analyzing}>
              Run First Analysis
            </Button>
          }
        />
      ) : (
        <div className="space-y-6">
          {/* Missing Profile Notice (honest transparency) */}
          {report.profileNotice && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-900">
              <div className="flex items-start gap-2.5">
                <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>{report.profileNotice}</span>
              </div>
              <Link to="/app/profile" className="shrink-0">
                <Button variant="secondary" size="sm">
                  <UserCheck className="w-3.5 h-3.5" />
                  Update Profile
                </Button>
              </Link>
            </div>
          )}

          {/* Summary Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Target Role"
              value={report.careerTitle}
              subtitle={`Readiness: ${report.overallReadinessPercent}%`}
              icon={UserCheck}
              tone="blue"
              compactValue
            />
            <StatCard
              label="Missing Skills"
              value={report.missingSkills?.length || 0}
              subtitle="Not yet recorded or assessed"
              icon={AlertCircle}
              tone="rose"
            />
            <StatCard
              label="High-Priority Gaps"
              value={report.highPrioritySkills?.length || 0}
              subtitle="Must-have role requirements"
              icon={AlertTriangle}
              tone="amber"
              valueClassName="text-amber-600"
            />
            <StatCard
              label="Medium-Priority Gaps"
              value={report.mediumPrioritySkills?.length || 0}
              subtitle="Room to strengthen"
              icon={BarChart3}
              tone="indigo"
              valueClassName="text-[#2555E8]"
            />
          </div>

          {/* Skill Comparison Chart (0-5 Scale) */}
          <Card className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-base font-bold text-[#172554]">
                  Current vs Required Skill Levels (0–5 Scale)
                </h2>
                <p className="text-xs text-[#64748B]">
                  Validate self-reported skills by completing subject assessments.
                </p>
              </div>
              <Link to="/app/interview-prep">
                <Button variant="secondary" size="sm">
                  <PlayCircle className="w-4 h-4" />
                  Validate via Assessment
                </Button>
              </Link>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={report.items || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="skillName" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis domain={[0, 5]} ticks={[0, 1, 2, 3, 4, 5]} tick={{ fontSize: 12, fill: '#64748B' }} />
                  <Tooltip />
                  <Legend />
                  <Bar
                    dataKey="currentProficiency"
                    name="Current Level"
                    fill="#FFD84D"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="requiredProficiency"
                    name="Required Level"
                    fill="#2555E8"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Prioritized Skill Breakdown & Suggested Actions */}
          <Card className="p-6 space-y-4">
            <h2 className="text-base font-bold text-[#172554]">
              Prioritized Skills &amp; Suggested Learning Actions
            </h2>

            <div className="space-y-3">
              {(report.items || []).map((item) => (
                <div
                  key={item.skillName}
                  className="p-4 rounded-2xl bg-[#F6F8FF] border border-[#E2E8F0] flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-[#172554]">{item.skillName}</span>
                      <Badge variant={PRIORITY_BADGE[item.priority] || 'blue'} className="capitalize">
                        {item.priority} priority
                      </Badge>
                      <Badge variant="neutral">{item.importance}</Badge>
                      {item.isAssessmentValidated && (
                        <Badge variant="success">
                          <CheckCircle2 className="w-3 h-3" />
                          Assessment Validated
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-[#475569]">{item.suggestedAction}</p>
                  </div>

                  <div className="flex items-center gap-4 shrink-0 text-xs">
                    <div className="text-right">
                      <p className="text-[#64748B]">Current / Target</p>
                      <p className="font-extrabold text-[#172554]">
                        {item.currentProficiency} / {item.requiredProficiency}
                        {item.gap > 0 && (
                          <span className="text-amber-600 ml-1.5">(Gap: {item.gap})</span>
                        )}
                      </p>
                    </div>
                    <Link to="/app/learning">
                      <Button variant="secondary" size="sm">
                        <BookOpen className="w-3.5 h-3.5" />
                        Learn
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
