import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  AlertCircle,
  BarChart3,
  MessageSquare,
  CheckCircle2,
  Eye,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardSkeleton,
  Dropdown,
  EmptyState,
  Input,
  Modal,
} from '../../components/ui';
import { adminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';

const STATUS_BADGE = {
  new: 'yellow',
  reviewed: 'blue',
  resolved: 'success',
};

export function AdminAnalyticsPage() {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('analytics');

  // Analytics state
  const [dateRange, setDateRange] = useState('30d');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Feedback state
  const [feedbackList, setFeedbackList] = useState([]);
  const [fbCategory, setFbCategory] = useState('all');
  const [fbStatus, setFbStatus] = useState('all');
  const [selectedFb, setSelectedFb] = useState(null);
  const [adminNoteDraft, setAdminNoteDraft] = useState('');
  const [fbStatusDraft, setFbStatusDraft] = useState('reviewed');
  const [savingFb, setSavingFb] = useState(false);

  const loadAnalytics = async () => {
    setLoading(true);
    setError('');
    try {
      const params =
        dateRange === 'custom'
          ? { startDate, endDate }
          : { dateRange };
      const res = await adminService.getAnalytics(params);
      setData(res.data);
    } catch (err) {
      setError(err.message || 'Unable to load analytics.');
    } finally {
      setLoading(false);
    }
  };

  const loadFeedback = async () => {
    try {
      const res = await adminService.getFeedback({
        category: fbCategory,
        status: fbStatus,
        dateRange: dateRange === 'custom' ? 'all' : dateRange,
      });
      setFeedbackList(res.data.feedback || []);
    } catch (err) {
      toast.error(err.message);
    }
  };

  useEffect(() => {
    if (dateRange !== 'custom') loadAnalytics();
  }, [dateRange]);

  useEffect(() => {
    if (activeTab === 'feedback') loadFeedback();
  }, [activeTab, fbCategory, fbStatus, dateRange]);

  const openFeedbackModal = (fb) => {
    setSelectedFb(fb);
    setAdminNoteDraft(fb.adminNote || '');
    setFbStatusDraft(fb.status === 'new' ? 'reviewed' : fb.status);
  };

  const handleSaveFeedback = async () => {
    if (!selectedFb) return;
    setSavingFb(true);
    try {
      await adminService.updateFeedback(selectedFb._id, {
        status: fbStatusDraft,
        adminNote: adminNoteDraft,
      });
      toast.success('Feedback updated.');
      setSelectedFb(null);
      loadFeedback();
      loadAnalytics();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingFb(false);
    }
  };

  const ov = data?.platformOverview || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172554]">
            Analytics &amp; Feedback
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Platform engagement, learning &amp; interview aggregations, and student feedback review.
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            variant={activeTab === 'analytics' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setActiveTab('analytics')}
          >
            <BarChart3 className="w-4 h-4" />
            Analytics
          </Button>
          <Button
            variant={activeTab === 'feedback' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setActiveTab('feedback')}
          >
            <MessageSquare className="w-4 h-4" />
            Feedback ({data?.feedbackSummary?.new || 0} New)
          </Button>
        </div>
      </div>

      {/* Date Filter Bar */}
      <Card className="p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
        <div className="sm:w-52">
          <Dropdown
            label="Date Range"
            options={[
              { label: 'Last 7 Days', value: '7d' },
              { label: 'Last 30 Days', value: '30d' },
              { label: 'Last 90 Days', value: '90d' },
              { label: 'All Time', value: 'all' },
              { label: 'Custom Range', value: 'custom' },
            ]}
            value={dateRange}
            onChange={setDateRange}
          />
        </div>
        {dateRange === 'custom' && (
          <>
            <Input
              label="Start Date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
            <Input
              label="End Date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
            <Button variant="primary" size="sm" onClick={loadAnalytics}>
              Apply
            </Button>
          </>
        )}
      </Card>

      {/* TAB 1: ANALYTICS */}
      {activeTab === 'analytics' && (
        <>
          {loading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <CardSkeleton />
              <CardSkeleton />
            </div>
          ) : error ? (
            <EmptyState
              icon={AlertCircle}
              title="Unable to load Analytics"
              description={error}
              action={<Button onClick={loadAnalytics}>Retry</Button>}
            />
          ) : (
            <div className="space-y-6">
              {/* Platform Overview KPIs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                {[
                  { label: 'Total Students', value: ov.totalStudents ?? 0 },
                  { label: 'Active Students', value: ov.activeStudents ?? 0 },
                  { label: 'New Signups', value: ov.newRegistrations ?? 0 },
                  { label: 'Resources', value: ov.publishedResources ?? 0 },
                  { label: 'Assessments', value: ov.totalAssessments ?? 0 },
                  { label: 'Attempted Mocks', value: ov.attemptedInterviews ?? 0 },
                  { label: 'Completed Mocks', value: ov.completedInterviews ?? 0 },
                ].map((k) => (
                  <Card key={k.label} className="p-4">
                    <p className="text-[11px] font-semibold text-[#64748B]">{k.label}</p>
                    <p className="text-xl font-extrabold text-[#172554] mt-1">{k.value}</p>
                  </Card>
                ))}
              </div>

              {/* Charts Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="p-6">
                  <h2 className="text-base font-bold text-[#172554] mb-1">
                    Student Registration Trend
                  </h2>
                  <p className="text-xs text-[#64748B] mb-4">Daily registrations in selected window</p>
                  {(data?.registrationTrend || []).length === 0 ? (
                    <p className="text-xs text-[#64748B]">No registrations in this date range.</p>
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
                            dataKey="count"
                            stroke="#2555E8"
                            fill="#2555E8"
                            fillOpacity={0.2}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </Card>

                <Card className="p-6">
                  <h2 className="text-base font-bold text-[#172554] mb-1">
                    Student Activity Trend
                  </h2>
                  <p className="text-xs text-[#64748B] mb-4">
                    Logged learning, assessment &amp; interview events ({ov.totalLearningActivities ?? 0} total)
                  </p>
                  {(data?.activityTrend || []).length === 0 ? (
                    <p className="text-xs text-[#64748B]">No activity events in this date range.</p>
                  ) : (
                    <div className="h-56 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data.activityTrend}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                          <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} />
                          <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                          <Tooltip />
                          <Bar dataKey="count" fill="#2555E8" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </Card>

                <Card className="p-6">
                  <h2 className="text-base font-bold text-[#172554] mb-4">Most Popular Careers</h2>
                  {(data?.popularCareers || []).length === 0 ? (
                    <p className="text-xs text-[#64748B]">No career selections recorded yet.</p>
                  ) : (
                    <div className="h-56 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data.popularCareers}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                          <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748B' }} />
                          <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                          <Tooltip />
                          <Bar dataKey="students" fill="#2555E8" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </Card>

                <Card className="p-6">
                  <h2 className="text-base font-bold text-[#172554] mb-4">
                    Interview Categories (Attempted vs Completed)
                  </h2>
                  {(data?.interviewByCategory || []).length === 0 ? (
                    <p className="text-xs text-[#64748B]">No interview sessions in this date range.</p>
                  ) : (
                    <div className="h-56 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data.interviewByCategory}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                          <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#64748B' }} />
                          <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                          <Tooltip />
                          <Bar dataKey="attempted" name="Attempted" fill="#FFD84D" radius={[6, 6, 0, 0]} />
                          <Bar dataKey="completed" name="Completed" fill="#172554" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </Card>
              </div>
            </div>
          )}
        </>
      )}

      {/* TAB 2: FEEDBACK MANAGEMENT */}
      {activeTab === 'feedback' && (
        <div className="space-y-4">
          <Card className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl">
            <Dropdown
              label="Category"
              options={[
                { label: 'All Categories', value: 'all' },
                { label: 'Learning Content', value: 'learning_content' },
                { label: 'AI Mentor', value: 'ai_mentor' },
                { label: 'Career Recommendations', value: 'career_recommendations' },
                { label: 'Interview Prep', value: 'interview_prep' },
                { label: 'General', value: 'general' },
              ]}
              value={fbCategory}
              onChange={setFbCategory}
            />
            <Dropdown
              label="Status"
              options={[
                { label: 'All Statuses', value: 'all' },
                { label: 'New', value: 'new' },
                { label: 'Reviewed', value: 'reviewed' },
                { label: 'Resolved', value: 'resolved' },
              ]}
              value={fbStatus}
              onChange={setFbStatus}
            />
          </Card>

          {feedbackList.length === 0 ? (
            <EmptyState
              icon={MessageSquare}
              title="No student feedback yet"
              description="Student feedback submitted from the workspace will appear here for review."
            />
          ) : (
            <div className="space-y-3">
              {feedbackList.map((fb) => (
                <Card
                  key={fb._id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={STATUS_BADGE[fb.status] || 'neutral'}>{fb.status}</Badge>
                      <Badge variant="blue">{fb.category.replace(/_/g, ' ')}</Badge>
                      <span className="text-[#64748B]">
                        From: {fb.userId?.name || 'Student'} ({fb.userId?.email})
                      </span>
                    </div>
                    <p className="text-sm font-bold text-[#172554]">{fb.subject}</p>
                    <p className="text-[#475569] line-clamp-2">{fb.message}</p>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => openFeedbackModal(fb)}
                    className="shrink-0"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Review
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Feedback Review Modal */}
      <Modal
        open={Boolean(selectedFb)}
        onClose={() => setSelectedFb(null)}
        title="Review Student Feedback"
      >
        {selectedFb && (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-xl bg-[#F6F8FF] border border-[#E2E8F0] space-y-1.5">
              <p className="font-bold text-sm text-[#172554]">{selectedFb.subject}</p>
              <p className="text-[#475569] leading-relaxed">{selectedFb.message}</p>
              {selectedFb.rating && (
                <p className="text-[#2555E8] font-bold">Rating: {selectedFb.rating}/5</p>
              )}
            </div>

            <Dropdown
              label="Feedback Status"
              options={[
                { label: 'New', value: 'new' },
                { label: 'Reviewed', value: 'reviewed' },
                { label: 'Resolved', value: 'resolved' },
              ]}
              value={fbStatusDraft}
              onChange={setFbStatusDraft}
            />

            <div>
              <label className="block text-sm font-semibold text-[#172554] mb-1.5">
                Internal Admin Note (Hidden from students)
              </label>
              <textarea
                rows={3}
                value={adminNoteDraft}
                onChange={(e) => setAdminNoteDraft(e.target.value)}
                placeholder="Add internal triage notes..."
                className="w-full rounded-xl border border-[#CBD5E1] p-3 text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#2555E8]/20 focus:border-[#2555E8]"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setSelectedFb(null)}>
                Cancel
              </Button>
              <Button variant="primary" loading={savingFb} onClick={handleSaveFeedback}>
                <CheckCircle2 className="w-4 h-4" />
                Save Review
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
