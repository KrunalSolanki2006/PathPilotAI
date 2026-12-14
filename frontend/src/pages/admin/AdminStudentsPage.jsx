import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  UserX,
  UserPlus,
  Search,
  Eye,
  ShieldAlert,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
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

export function AdminStudentsPage() {
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [summary, setSummary] = useState({
    totalStudents: 0,
    activeStudents: 0,
    suspendedStudents: 0,
    newRegistrations: 0,
  });
  const [students, setStudents] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Filters
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateRange, setDateRange] = useState('all');
  const [sort, setSort] = useState('newest');

  // Action Modals
  const [actionModal, setActionModal] = useState(null); // { student, targetStatus }
  const [suspendReason, setSuspendReason] = useState('');
  const [submittingAction, setSubmittingAction] = useState(false);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadStudents = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminService.getStudents({
        search: debouncedSearch,
        status: statusFilter,
        dateRange,
        sort,
        page,
        limit: 10,
      });
      setSummary(res.data.summary || summary);
      setStudents(res.data.students || []);
      setTotal(res.data.total || 0);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      setError(err.message || 'Unable to load students.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, [debouncedSearch, statusFilter, dateRange, sort, page]);

  const openSuspendModal = (student) => {
    setSuspendReason('');
    setActionModal({ student, targetStatus: 'suspended' });
  };

  const openReactivateModal = (student) => {
    setSuspendReason('');
    setActionModal({ student, targetStatus: 'active' });
  };

  const handleConfirmStatusChange = async () => {
    if (!actionModal) return;
    const { student, targetStatus } = actionModal;
    if (targetStatus === 'suspended' && suspendReason.trim().length < 5) {
      toast.error('Please enter a suspension reason (at least 5 characters).');
      return;
    }

    setSubmittingAction(true);
    try {
      const res = await adminService.updateStudentStatus(
        student.id,
        targetStatus,
        suspendReason.trim()
      );
      toast.success(res.message);
      setActionModal(null);
      loadStudents();
    } catch (err) {
      toast.error(err.message || 'Failed to update student status.');
    } finally {
      setSubmittingAction(false);
    }
  };

  const overviewCards = [
    { label: 'Total Students', value: summary.totalStudents, icon: Users },
    { label: 'Active Students', value: summary.activeStudents, icon: UserCheck },
    { label: 'Suspended Students', value: summary.suspendedStudents, icon: UserX },
    { label: 'New Registrations (30d)', value: summary.newRegistrations, icon: UserPlus },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172554]">
          Student Management
        </h1>
        <p className="text-sm text-[#64748B] mt-1">
          Search, inspect, suspend, or reactivate student accounts with full audit logging.
        </p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {overviewCards.map((c) => {
          const Icon = c.icon;
          return (
            <Card key={c.label} className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#64748B]">{c.label}</p>
                <p className="text-2xl font-extrabold text-[#172554] mt-1">{c.value}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-[#2555E8]/10 text-[#2555E8] flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
            </Card>
          );
        })}
      </div>

      {/* Search & Filters */}
      <Card className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
        <div className="lg:col-span-5">
          <Input
            label="Search Students"
            icon={Search}
            placeholder="Search by name or email..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>
        <div className="lg:col-span-2">
          <Dropdown
            label="Account Status"
            options={[
              { label: 'All Statuses', value: 'all' },
              { label: 'Active', value: 'active' },
              { label: 'Suspended', value: 'suspended' },
              { label: 'Pending', value: 'pending' },
            ]}
            value={statusFilter}
            onChange={(v) => {
              setStatusFilter(v);
              setPage(1);
            }}
          />
        </div>
        <div className="lg:col-span-3">
          <Dropdown
            label="Registration Date"
            options={[
              { label: 'All Time', value: 'all' },
              { label: 'Last 7 Days', value: '7d' },
              { label: 'Last 30 Days', value: '30d' },
              { label: 'Last 90 Days', value: '90d' },
            ]}
            value={dateRange}
            onChange={(v) => {
              setDateRange(v);
              setPage(1);
            }}
          />
        </div>
        <div className="lg:col-span-2">
          <Dropdown
            label="Sort Order"
            options={[
              { label: 'Newest First', value: 'newest' },
              { label: 'Oldest First', value: 'oldest' },
            ]}
            value={sort}
            onChange={(v) => {
              setSort(v);
              setPage(1);
            }}
          />
        </div>
      </Card>

      {/* Table */}
      {loading ? (
        <CardSkeleton />
      ) : error ? (
        <EmptyState
          icon={AlertCircle}
          title="Unable to load students"
          description={error}
          action={<Button onClick={loadStudents}>Retry</Button>}
        />
      ) : students.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching students"
          description="Try clearing your search or adjusting the status and date filters."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#F6F8FF] border-b border-[#E2E8F0] text-[#64748B]">
                <tr>
                  <th className="py-3.5 px-4 font-bold">Student</th>
                  <th className="py-3.5 px-4 font-bold">Registered</th>
                  <th className="py-3.5 px-4 font-bold">Last Active</th>
                  <th className="py-3.5 px-4 font-bold">Learning Summary</th>
                  <th className="py-3.5 px-4 font-bold">Status</th>
                  <th className="py-3.5 px-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {students.map((st) => (
                  <tr key={st.id} className="hover:bg-[#F6F8FF]/60">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-[#172554]">{st.name}</p>
                      <p className="text-[#64748B]">{st.email}</p>
                    </td>
                    <td className="py-3.5 px-4 text-[#475569] whitespace-nowrap">
                      {new Date(st.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 text-[#475569] whitespace-nowrap">
                      {st.lastActiveAt ? new Date(st.lastActiveAt).toLocaleDateString() : 'Not recorded'}
                    </td>
                    <td className="py-3.5 px-4 text-[#475569]">
                      <p className="font-semibold text-[#172554]">
                        {st.desiredCareer || 'No target career'}
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        {st.completedTopicsCount} topics • {st.skillsCount} skills •{' '}
                        {st.roadmapProgress}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={st.status === 'active' ? 'success' : 'yellow'}>
                        {st.status}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                      <Link to={`/admin/students/${st.id}`}>
                        <Button variant="secondary" size="sm">
                          <Eye className="w-3.5 h-3.5" />
                          View
                        </Button>
                      </Link>
                      {st.status === 'active' ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openSuspendModal(st)}
                          className="text-rose-600 hover:bg-rose-50"
                        >
                          <ShieldAlert className="w-3.5 h-3.5" />
                          Suspend
                        </Button>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openReactivateModal(st)}
                          className="text-emerald-700 hover:bg-emerald-50"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Reactivate
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="px-4 py-3.5 border-t border-[#E2E8F0] flex items-center justify-between text-xs text-[#64748B]">
            <span>
              Showing page <strong className="text-[#172554]">{page}</strong> of{' '}
              <strong className="text-[#172554]">{totalPages}</strong> ({total} matching students)
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="w-4 h-4" />
                Prev
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Suspend / Reactivate Confirmation Modal */}
      <Modal
        open={Boolean(actionModal)}
        onClose={() => setActionModal(null)}
        title={
          actionModal?.targetStatus === 'suspended'
            ? 'Suspend Student Account'
            : 'Reactivate Student Account'
        }
      >
        {actionModal && (
          <div className="space-y-4">
            <p className="text-sm text-[#475569]">
              {actionModal.targetStatus === 'suspended'
                ? `Suspending ${actionModal.student.name} (${actionModal.student.email}) will immediately block access to all protected student APIs.`
                : `Reactivating ${actionModal.student.name} (${actionModal.student.email}) will restore normal student access.`}
            </p>

            {actionModal.targetStatus === 'suspended' && (
              <div>
                <label className="block text-sm font-semibold text-[#172554] mb-1.5">
                  Suspension Reason (Required)
                </label>
                <textarea
                  rows={3}
                  placeholder="Provide a clear reason for suspending this account..."
                  value={suspendReason}
                  onChange={(e) => setSuspendReason(e.target.value)}
                  className="w-full rounded-xl border border-[#CBD5E1] p-3 text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#2555E8]/20 focus:border-[#2555E8]"
                />
              </div>
            )}

            <div className="flex justify-end gap-2.5">
              <Button variant="secondary" onClick={() => setActionModal(null)}>
                Cancel
              </Button>
              <Button
                variant={actionModal.targetStatus === 'suspended' ? 'navy' : 'primary'}
                loading={submittingAction}
                onClick={handleConfirmStatusChange}
              >
                {actionModal.targetStatus === 'suspended'
                  ? 'Confirm Suspension'
                  : 'Confirm Reactivation'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
