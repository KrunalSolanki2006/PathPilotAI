import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ShieldAlert,
  CheckCircle2,
  User,
  BookOpen,
  Mic,
  Clock,
  AlertCircle,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardSkeleton,
  EmptyState,
  Modal,
} from '../../components/ui';
import { adminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';

export function AdminStudentDetailPage() {
  const { studentId } = useParams();
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [profileData, setProfileData] = useState(null);
  const [learningData, setLearningData] = useState(null);
  const [interviewData, setInterviewData] = useState(null);
  const [activityData, setActivityData] = useState(null);

  const [actionModal, setActionModal] = useState(null);
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [pRes, lRes, iRes, aRes] = await Promise.all([
        adminService.getStudentDetail(studentId),
        adminService.getStudentLearningSummary(studentId),
        adminService.getStudentInterviewSummary(studentId),
        adminService.getStudentActivity(studentId),
      ]);
      setProfileData(pRes.data);
      setLearningData(lRes.data);
      setInterviewData(iRes.data);
      setActivityData(aRes.data);
    } catch (err) {
      setError(err.message || 'Unable to load student details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [studentId]);

  const handleStatusConfirm = async () => {
    if (!actionModal) return;
    if (actionModal === 'suspended' && reason.trim().length < 5) {
      toast.error('Please enter a suspension reason (at least 5 characters).');
      return;
    }
    setSubmitting(true);
    try {
      const res = await adminService.updateStudentStatus(studentId, actionModal, reason.trim());
      toast.success(res.message);
      setActionModal(null);
      setReason('');
      loadAll();
    } catch (err) {
      toast.error(err.message || 'Could not update status.');
    } finally {
      setSubmitting(false);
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

  if (error || !profileData?.student) {
    return (
      <EmptyState
        icon={AlertCircle}
        title="Student not found"
        description={error || 'Unable to load student record.'}
        action={
          <Link to="/admin/students">
            <Button variant="primary">Back to Students</Button>
          </Link>
        }
      />
    );
  }

  const { student, profile } = profileData;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            to="/admin/students"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2555E8] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Student Management
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-extrabold text-[#172554]">{student.name}</h1>
            <Badge variant={student.status === 'active' ? 'success' : 'yellow'}>
              {student.status}
            </Badge>
          </div>
          <p className="text-xs text-[#64748B]">{student.email}</p>
        </div>

        <div>
          {student.status === 'active' ? (
            <Button
              variant="navy"
              size="sm"
              onClick={() => {
                setReason('');
                setActionModal('suspended');
              }}
            >
              <ShieldAlert className="w-4 h-4" />
              Suspend Account
            </Button>
          ) : (
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setReason('');
                setActionModal('active');
              }}
            >
              <CheckCircle2 className="w-4 h-4" />
              Reactivate Account
            </Button>
          )}
        </div>
      </div>

      {student.status === 'suspended' && student.suspensionReason && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
          <strong>Suspended:</strong> {student.suspensionReason}
          {student.suspendedAt && ` (${new Date(student.suspendedAt).toLocaleString()})`}
        </div>
      )}

      {/* Personal Information */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2">
          <User className="w-5 h-5 text-[#2555E8]" />
          <h2 className="text-base font-bold text-[#172554]">Personal &amp; Academic Profile</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div>
            <p className="text-[#64748B]">Registration Date</p>
            <p className="font-bold text-[#172554] mt-0.5">
              {new Date(student.createdAt).toLocaleDateString()}
            </p>
          </div>
          <div>
            <p className="text-[#64748B]">Last Active</p>
            <p className="font-bold text-[#172554] mt-0.5">
              {student.lastActiveAt
                ? new Date(student.lastActiveAt).toLocaleString()
                : 'Not recorded yet'}
            </p>
          </div>
          <div>
            <p className="text-[#64748B]">College &amp; Location</p>
            <p className="font-bold text-[#172554] mt-0.5">
              {profile?.college || 'Not provided'}
              {profile?.location ? ` (${profile.location})` : ''}
            </p>
          </div>
          <div>
            <p className="text-[#64748B]">Degree / Branch / Sem</p>
            <p className="font-bold text-[#172554] mt-0.5">
              {[profile?.degree, profile?.branch, profile?.semester ? `Sem ${profile.semester}` : '']
                .filter(Boolean)
                .join(' • ') || 'Not provided'}
            </p>
          </div>
        </div>
      </Card>

      {/* Learning & Interview Summaries */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#2555E8]" />
            <h2 className="text-base font-bold text-[#172554]">Learning Information</h2>
          </div>

          <div className="text-xs space-y-3">
            <div>
              <p className="text-[#64748B]">Target Career &amp; Interests</p>
              <p className="font-bold text-[#172554] mt-0.5">
                {learningData?.desiredCareer || 'Not selected'}
              </p>
              {learningData?.interests?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {learningData.interests.map((i) => (
                    <Badge key={i} variant="blue">{i}</Badge>
                  ))}
                </div>
              )}
            </div>

            <div>
              <p className="text-[#64748B]">
                Completed Topics ({learningData?.completedTopicsCount || 0})
              </p>
              {(learningData?.completedTopics || []).length === 0 ? (
                <p className="text-[#64748B] italic mt-0.5">No topics completed yet.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {learningData.completedTopics.map((t) => (
                    <Badge key={t.id} variant="success">{t.title}</Badge>
                  ))}
                </div>
              )}
            </div>

            <div>
              <p className="text-[#64748B]">Learning Roadmaps</p>
              {(learningData?.roadmaps || []).length === 0 ? (
                <p className="text-[#64748B] italic mt-0.5">No roadmaps generated yet.</p>
              ) : (
                <div className="space-y-1.5 mt-1">
                  {learningData.roadmaps.map((r) => (
                    <div
                      key={r.id}
                      className="p-2.5 rounded-xl bg-[#F6F8FF] border border-[#E2E8F0] flex justify-between"
                    >
                      <span className="font-semibold text-[#172554]">
                        {r.title} (v{r.version})
                      </span>
                      <span className="text-[#64748B]">
                        {r.completedTasks}/{r.totalTasks} tasks
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <p className="text-[#64748B]">Skill Gap Assessment History</p>
              {(learningData?.skillGapHistory || []).length === 0 ? (
                <p className="text-[#64748B] italic mt-0.5">No skill gap reports yet.</p>
              ) : (
                <div className="space-y-1.5 mt-1">
                  {learningData.skillGapHistory.map((g) => (
                    <div
                      key={g._id}
                      className="p-2.5 rounded-xl bg-[#F6F8FF] border border-[#E2E8F0] flex justify-between"
                    >
                      <span className="font-semibold text-[#172554]">{g.careerTitle}</span>
                      <span className="text-[#2555E8] font-bold">
                        {g.overallReadinessPercent}% readiness
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Mic className="w-5 h-5 text-[#2555E8]" />
            <h2 className="text-base font-bold text-[#172554]">
              Interview &amp; Assessment Information
            </h2>
          </div>

          <div className="text-xs space-y-3">
            <div>
              <p className="text-[#64748B]">
                Completed Mock Interviews ({interviewData?.completedInterviews?.length || 0})
              </p>
              {(interviewData?.completedInterviews || []).length === 0 ? (
                <p className="text-[#64748B] italic mt-0.5">No completed mock interviews yet.</p>
              ) : (
                <div className="space-y-2 mt-1">
                  {interviewData.completedInterviews.map((iv) => (
                    <div
                      key={iv._id}
                      className="p-3 rounded-xl bg-[#F6F8FF] border border-[#E2E8F0] space-y-1"
                    >
                      <div className="flex justify-between font-bold text-[#172554]">
                        <span>
                          {iv.careerTitle} ({iv.mode})
                        </span>
                        <span>{iv.overallScore ?? 0}/100</span>
                      </div>
                      {iv.summaryFeedback && (
                        <p className="text-[#64748B]">{iv.summaryFeedback}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <p className="text-[#64748B]">
                MCQ &amp; Aptitude Assessments ({interviewData?.mcqAttempts?.length || 0})
              </p>
              {(interviewData?.mcqAttempts || []).length === 0 ? (
                <p className="text-[#64748B] italic mt-0.5">No MCQ or aptitude attempts yet.</p>
              ) : (
                <div className="space-y-1.5 mt-1">
                  {interviewData.mcqAttempts.slice(0, 5).map((a) => (
                    <div
                      key={a.id}
                      className="p-2.5 rounded-xl bg-[#F6F8FF] border border-[#E2E8F0] flex justify-between"
                    >
                      <span className="font-semibold text-[#172554]">
                        {a.subject} ({a.type})
                      </span>
                      <span className="text-[#2555E8] font-bold">
                        {a.score}/{a.totalQuestions} ({a.scorePercent}%)
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <p className="text-[#64748B]">Coding Practice Submissions</p>
              <p className="font-semibold text-[#172554] mt-0.5">
                {interviewData?.codingSubmissionsCount || 0} saved coding practice submission(s)
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Activity History & Admin Audit Log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 space-y-3">
          <h2 className="text-base font-bold text-[#172554]">Platform Activity History</h2>
          {(activityData?.events || []).length === 0 ? (
            <p className="text-xs text-[#64748B]">No platform activity recorded for this student.</p>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {activityData.events.map((ev) => (
                <div
                  key={ev.id}
                  className="p-3 rounded-xl bg-[#F6F8FF] border border-[#E2E8F0] flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Clock className="w-3.5 h-3.5 text-[#2555E8] shrink-0" />
                    <span className="font-semibold text-[#172554] truncate">{ev.label}</span>
                  </div>
                  <span className="text-[#64748B] shrink-0">
                    {new Date(ev.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-6 space-y-3">
          <h2 className="text-base font-bold text-[#172554]">Admin Audit Trail</h2>
          {(activityData?.auditLogs || []).length === 0 ? (
            <p className="text-xs text-[#64748B]">No administrative actions logged yet.</p>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {activityData.auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-xl bg-[#F6F8FF] border border-[#E2E8F0] text-xs space-y-0.5"
                >
                  <div className="flex justify-between font-bold text-[#172554]">
                    <span className="capitalize">{log.action}</span>
                    <span className="text-[#64748B] font-normal">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-[#64748B]">By: {log.adminName}</p>
                  {log.reason && <p className="text-amber-800">Reason: {log.reason}</p>}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Confirmation Modal */}
      <Modal
        open={Boolean(actionModal)}
        onClose={() => setActionModal(null)}
        title={actionModal === 'suspended' ? 'Suspend Student Account' : 'Reactivate Student Account'}
      >
        <div className="space-y-4">
          <p className="text-sm text-[#475569]">
            {actionModal === 'suspended'
              ? `Suspending ${student.name} will prevent them from accessing protected student APIs.`
              : `Reactivating ${student.name} will restore normal student access.`}
          </p>
          {actionModal === 'suspended' && (
            <div>
              <label className="block text-sm font-semibold text-[#172554] mb-1.5">
                Suspension Reason (Required)
              </label>
              <textarea
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Enter reason for suspension..."
                className="w-full rounded-xl border border-[#CBD5E1] p-3 text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#2555E8]/20 focus:border-[#2555E8]"
              />
            </div>
          )}
          <div className="flex justify-end gap-2.5">
            <Button variant="secondary" onClick={() => setActionModal(null)}>
              Cancel
            </Button>
            <Button
              variant={actionModal === 'suspended' ? 'navy' : 'primary'}
              loading={submitting}
              onClick={handleStatusConfirm}
            >
              Confirm
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
