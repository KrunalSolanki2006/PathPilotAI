import { useEffect, useState } from 'react';
import {
  Plus,
  ExternalLink,
  Archive,
  CheckCircle2,
  FileText,
  PlayCircle,
  RefreshCw,
  XCircle,
  Sparkles,
  Eye,
  RotateCcw,
} from 'lucide-react';
import { Badge, Button, Card, Dropdown, EmptyState, Input, Modal } from '../../components/ui';
import { adminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';

const RESOURCE_TYPES = [
  { label: 'Documentation', value: 'documentation' },
  { label: 'Article', value: 'article' },
  { label: 'Video', value: 'video' },
  { label: 'Tutorial', value: 'tutorial' },
  { label: 'PDF', value: 'pdf' },
  { label: 'Practice Material', value: 'practice' },
  { label: 'Coding Exercise', value: 'coding_exercise' },
];

const STATUS_BADGE = {
  published: 'success',
  draft: 'yellow',
  archived: 'neutral',
};

export function AdminResourcesPage() {
  const toast = useToast();
  const [resources, setResources] = useState([]);
  const [domains, setDomains] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [topics, setTopics] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [approvalFilter, setApprovalFilter] = useState('all');
  const [domainFilter, setDomainFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [searchFilter, setSearchFilter] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [previewRes, setPreviewRes] = useState(null);
  const [rejectModal, setRejectModal] = useState(null); // { ids: string[], singleId?: string }
  const [rejectReason, setRejectReason] = useState('');
  const [coverage, setCoverage] = useState(null);
  const [apiUsage, setApiUsage] = useState(null);
  const [ytChapterId, setYtChapterId] = useState('');
  const [ytQuery, setYtQuery] = useState('');
  const [discovering, setDiscovering] = useState(false);
  const [refreshingYt, setRefreshingYt] = useState(false);
  const [discoveredCandidates, setDiscoveredCandidates] = useState([]);

  const [form, setForm] = useState({
    title: '',
    description: '',
    url: '',
    provider: 'Official Docs',
    author: '',
    resourceType: 'documentation',
    difficulty: 'beginner',
    estimatedMinutes: 20,
    tagsText: '',
    language: 'English',
    isFree: true,
    status: 'published',
    domainId: '',
    subjectId: '',
    topicId: '',
  });

  const loadData = async () => {
    try {
      const [rRes, dRes, sRes, cRes, tRes, covRes, usageRes] = await Promise.all([
        adminService.getResources({
          status: statusFilter,
          approvalStatus: approvalFilter,
          domainId: domainFilter,
          resourceType: typeFilter,
          search: searchFilter.trim(),
        }),
        adminService.getDomains(),
        adminService.getSubjects(),
        adminService.getChapters(),
        adminService.getTopics(),
        adminService.getResourcesCoverage(),
        adminService.getResourcesApiUsage(),
      ]);
      setResources(rRes.data.resources || []);
      setDomains(dRes.data.domains || []);
      setSubjects(sRes.data.subjects || []);
      setChapters(cRes.data.chapters || []);
      setTopics(tRes.data.topics || []);
      setCoverage(covRes.data || null);
      setApiUsage(usageRes.data || null);
    } catch (err) {
      toast.error(err.message);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter, approvalFilter, domainFilter, typeFilter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.url.trim()) {
      toast.error('Title and a valid URL are required.');
      return;
    }

    try {
      await adminService.createResource({
        title: form.title.trim(),
        description: form.description.trim(),
        url: form.url.trim(),
        provider: form.provider.trim(),
        author: form.author.trim(),
        resourceType: form.resourceType,
        difficulty: form.difficulty,
        estimatedMinutes: Number(form.estimatedMinutes) || 20,
        tags: form.tagsText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        language: form.language,
        isFree: form.isFree,
        status: form.status,
        domainId: form.domainId || null,
        subjectId: form.subjectId || null,
        topicId: form.topicId || null,
      });
      setForm((p) => ({
        ...p,
        title: '',
        description: '',
        url: '',
        tagsText: '',
      }));
      toast.success('Learning resource saved.');
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleStatusChange = async (id, nextStatus) => {
    try {
      await adminService.updateResourceStatus(id, nextStatus);
      toast.success(`Resource marked as ${nextStatus}.`);
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDiscoverYouTube = async () => {
    if (!ytChapterId) {
      toast.error('Please select a chapter first.');
      return;
    }
    setDiscovering(true);
    try {
      const res = await adminService.discoverYouTubeForChapter({
        chapterId: ytChapterId,
        query: ytQuery.trim(),
      });
      setDiscoveredCandidates(res.data?.resources || []);
      toast.success(res.message || 'YouTube discovery completed.');
      loadData();
    } catch (err) {
      toast.error(err.message || 'YouTube discovery failed.');
    } finally {
      setDiscovering(false);
    }
  };

  const handleApprovalAction = async (id, action, reason = '') => {
    try {
      if (action === 'approve') await adminService.approveResource(id);
      else if (action === 'reject') await adminService.rejectResource(id, reason);
      else if (action === 'restore') await adminService.restoreResource(id);
      else await adminService.archiveResource(id);
      toast.success(`Resource ${action}d.`);
      setDiscoveredCandidates((prev) =>
        prev.map((item) =>
          item._id === id
            ? { ...item, approvalStatus: action === 'approve' ? 'approved' : action === 'reject' ? 'rejected' : 'archived' }
            : item
        )
      );
      loadData();
    } catch (err) {
      toast.error(err.message || 'Action failed.');
    }
  };

  const handleBulkAction = async (action, reason = '') => {
    if (selectedIds.length === 0) return;
    try {
      const res = await adminService.bulkResourceAction({
        ids: selectedIds,
        action,
        reason,
      });
      toast.success(res.message || `Updated ${selectedIds.length} resources.`);
      setSelectedIds([]);
      loadData();
    } catch (err) {
      toast.error(err.message || 'Bulk action failed.');
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleRefreshStale = async () => {
    setRefreshingYt(true);
    try {
      const res = await adminService.refreshYouTubeResources({ limit: 5 });
      toast.success(res.message || 'Refreshed YouTube metadata.');
      loadData();
    } catch (err) {
      toast.error(err.message || 'Refresh failed.');
    } finally {
      setRefreshingYt(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172554]">
          Learning Resources Management
        </h1>
        <p className="text-sm text-[#64748B] mt-1">
          Create, validate URLs, and manage Draft / Published / Archived resources linked to CS
          Learning Hub topics.
        </p>
      </div>

      {/* Coverage & API Usage Summary */}
      {coverage && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Card className="p-4">
            <p className="text-xs font-semibold text-[#64748B]">Curriculum Coverage</p>
            <p className="text-xl font-extrabold text-[#172554] mt-1">
              {coverage.totals?.chapters || 0} Chapters
            </p>
            <p className="text-[11px] text-[#64748B] mt-0.5">
              {coverage.totals?.domains || 0} domains • {coverage.totals?.subjects || 0} subjects
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs font-semibold text-[#64748B]">YouTube Coverage</p>
            <p className="text-xl font-extrabold text-rose-600 mt-1">
              {coverage.totals?.chaptersWithYouTube || 0} Chapters
            </p>
            <p className="text-[11px] text-[#64748B] mt-0.5">
              {coverage.totals?.chaptersWithDocs || 0} with docs • {coverage.totals?.approved || 0} approved
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs font-semibold text-[#64748B]">Pending Review</p>
            <p className="text-xl font-extrabold text-amber-600 mt-1">
              {coverage.totals?.under_review || 0}
            </p>
            <p className="text-[11px] text-[#64748B] mt-0.5">
              {coverage.totals?.unavailable || 0} unavailable • {coverage.totals?.rejected || 0} rejected
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs font-semibold text-[#64748B]">API &amp; Cache Usage</p>
            <p className="text-xl font-extrabold text-[#2555E8] mt-1">
              {apiUsage?.summary?.cacheHits || 0} Cache Hits
            </p>
            <p className="text-[11px] text-[#64748B] mt-0.5">
              {apiUsage?.summary?.liveRequests || 0} live calls ({coverage.activeProvider})
            </p>
          </Card>
        </div>
      )}

      {/* AI-Powered YouTube Resource Discovery */}
      <Card className="p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#172554] flex items-center gap-2">
              <PlayCircle className="w-4 h-4 text-rose-600" />
              AI-Powered YouTube Resource Discovery
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Discover chapter-specific educational videos, evaluate relevance with AI metadata scoring, and approve for students.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            loading={refreshingYt}
            onClick={handleRefreshStale}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh Metadata
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <Dropdown
            label="Target Chapter"
            options={[
              { label: 'Select a chapter...', value: '' },
              ...chapters.slice(0, 200).map((c) => ({
                label: c.title,
                value: c._id,
              })),
            ]}
            value={ytChapterId}
            onChange={setYtChapterId}
          />
          <Input
            label="Optional Search Query"
            placeholder="Leave blank for auto chapter query"
            value={ytQuery}
            onChange={(e) => setYtQuery(e.target.value)}
          />
          <Button
            variant="primary"
            loading={discovering}
            onClick={handleDiscoverYouTube}
            className="w-full sm:w-auto"
          >
            <Sparkles className="w-4 h-4" />
            Discover YouTube Videos
          </Button>
        </div>

        {discoveredCandidates.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
            {discoveredCandidates.map((cand) => (
              <div
                key={cand._id}
                className="p-3.5 rounded-xl border border-slate-200 bg-[#F8FAFF] flex flex-col justify-between gap-2.5 text-xs"
              >
                <div className="space-y-2">
                  {cand.thumbnailUrl && (
                    <img
                      src={cand.thumbnailUrl}
                      alt={cand.title}
                      className="w-full aspect-video object-cover rounded-lg"
                    />
                  )}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant={cand.approvalStatus === 'approved' ? 'success' : 'yellow'}>
                      {cand.approvalStatus || 'under_review'}
                    </Badge>
                    {cand.aiRelevanceScore !== null && (
                      <Badge variant="blue">
                        AI: {cand.aiRelevanceScore}/100 ({cand.aiCategory})
                      </Badge>
                    )}
                  </div>
                  <p className="font-bold text-[#172554] line-clamp-2">{cand.title}</p>
                  <p className="text-[#64748B]">
                    {cand.channelName || cand.provider} {cand.duration ? `• ${cand.duration}` : ''}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200">
                  <a
                    href={cand.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#2555E8] font-semibold hover:underline inline-flex items-center gap-1"
                  >
                    Preview <ExternalLink className="w-3 h-3" />
                  </a>
                  <div className="flex items-center gap-1">
                    {cand.approvalStatus !== 'approved' && (
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => handleApprovalAction(cand._id, 'approve')}
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        Approve
                      </Button>
                    )}
                    {cand.approvalStatus !== 'rejected' && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleApprovalAction(cand._id, 'reject')}
                        className="text-rose-600"
                      >
                        <XCircle className="w-3 h-3" />
                        Reject
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Create Resource Form */}
      <Card className="p-6 space-y-4">
        <h2 className="text-base font-bold text-[#172554]">Add Learning Resource</h2>
        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <Input
            label="Title"
            placeholder="e.g. MDN Async JavaScript Guide"
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
          />
          <Input
            label="External URL"
            placeholder="https://developer.mozilla.org/..."
            value={form.url}
            onChange={(e) => setForm((p) => ({ ...p, url: e.target.value }))}
          />
          <Input
            label="Source / Author"
            placeholder="e.g. MDN Web Docs"
            value={form.provider}
            onChange={(e) => setForm((p) => ({ ...p, provider: e.target.value }))}
          />
          <Dropdown
            label="Domain"
            options={[
              { label: 'Select Domain (optional)', value: '' },
              ...domains.map((d) => ({ label: d.name, value: d._id })),
            ]}
            value={form.domainId}
            onChange={(v) => setForm((p) => ({ ...p, domainId: v }))}
          />
          <Dropdown
            label="Subject"
            options={[
              { label: 'Select Subject (optional)', value: '' },
              ...subjects.map((s) => ({ label: s.name, value: s._id })),
            ]}
            value={form.subjectId}
            onChange={(v) => setForm((p) => ({ ...p, subjectId: v }))}
          />
          <Dropdown
            label="Topic"
            options={[
              { label: 'Select Topic (optional)', value: '' },
              ...topics.map((t) => ({ label: t.title, value: t._id })),
            ]}
            value={form.topicId}
            onChange={(v) => setForm((p) => ({ ...p, topicId: v }))}
          />
          <Dropdown
            label="Resource Type"
            options={RESOURCE_TYPES}
            value={form.resourceType}
            onChange={(v) => setForm((p) => ({ ...p, resourceType: v }))}
          />
          <Dropdown
            label="Difficulty"
            options={[
              { label: 'Beginner', value: 'beginner' },
              { label: 'Intermediate', value: 'intermediate' },
              { label: 'Advanced', value: 'advanced' },
            ]}
            value={form.difficulty}
            onChange={(v) => setForm((p) => ({ ...p, difficulty: v }))}
          />
          <Dropdown
            label="Publication Status"
            options={[
              { label: 'Published', value: 'published' },
              { label: 'Draft', value: 'draft' },
            ]}
            value={form.status}
            onChange={(v) => setForm((p) => ({ ...p, status: v }))}
          />
          <Input
            label="Estimated Minutes"
            type="number"
            min={1}
            value={form.estimatedMinutes}
            onChange={(e) => setForm((p) => ({ ...p, estimatedMinutes: e.target.value }))}
          />
          <Input
            label="Tags (comma-separated)"
            placeholder="e.g. promises, async, js"
            value={form.tagsText}
            onChange={(e) => setForm((p) => ({ ...p, tagsText: e.target.value }))}
          />
          <Input
            label="Description"
            placeholder="Short summary of what students learn"
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
          />
          <div className="sm:col-span-2 lg:col-span-3 flex justify-end pt-1">
            <Button type="submit" variant="primary">
              <Plus className="w-4 h-4" />
              Save Resource
            </Button>
          </div>
        </form>
      </Card>

      {/* Filter & Bulk Action Toolbar */}
      <Card className="p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-base font-bold text-[#172554]">
            All Learning Resources ({resources.length})
          </h2>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setStatusFilter('all');
                setApprovalFilter('all');
                setDomainFilter('all');
                setTypeFilter('all');
                setSearchFilter('');
              }}
            >
              Reset Filters
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <Dropdown
            options={[
              { label: 'All Statuses', value: 'all' },
              { label: 'Published', value: 'published' },
              { label: 'Draft', value: 'draft' },
              { label: 'Archived', value: 'archived' },
            ]}
            value={statusFilter}
            onChange={setStatusFilter}
          />
          <Dropdown
            options={[
              { label: 'All Approvals', value: 'all' },
              { label: 'Approved', value: 'approved' },
              { label: 'Under Review', value: 'under_review' },
              { label: 'Discovered', value: 'discovered' },
              { label: 'Rejected', value: 'rejected' },
              { label: 'Unavailable', value: 'unavailable' },
              { label: 'Archived', value: 'archived' },
            ]}
            value={approvalFilter}
            onChange={setApprovalFilter}
          />
          <Dropdown
            options={[
              { label: 'All Domains', value: 'all' },
              ...domains.map((d) => ({ label: d.name, value: d._id })),
            ]}
            value={domainFilter}
            onChange={setDomainFilter}
          />
          <Dropdown
            options={[
              { label: 'All Types', value: 'all' },
              { label: 'Documentation', value: 'documentation' },
              { label: 'YouTube Video', value: 'youtube_video' },
              { label: 'YouTube Playlist', value: 'youtube_playlist' },
              { label: 'Article', value: 'article' },
              { label: 'Practice', value: 'practice' },
            ]}
            value={typeFilter}
            onChange={setTypeFilter}
          />
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadData();
            }}
            className="flex gap-1.5"
          >
            <Input
              placeholder="Search title or channel..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
            />
            <Button type="submit" variant="secondary" size="sm">
              Go
            </Button>
          </form>
        </div>

        {selectedIds.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-100 text-xs">
            <span className="font-bold text-[#172554]">
              {selectedIds.length} resource(s) selected
            </span>
            <div className="flex flex-wrap gap-1.5">
              <Button size="sm" variant="primary" onClick={() => handleBulkAction('approve')}>
                <CheckCircle2 className="w-3.5 h-3.5" />
                Approve Selected
              </Button>
              <Button
                size="sm"
                variant="secondary"
                className="text-rose-600"
                onClick={() => {
                  setRejectReason('');
                  setRejectModal({ ids: selectedIds });
                }}
              >
                <XCircle className="w-3.5 h-3.5" />
                Reject Selected
              </Button>
              <Button size="sm" variant="ghost" onClick={() => handleBulkAction('archive')}>
                <Archive className="w-3.5 h-3.5" />
                Archive Selected
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setSelectedIds([])}>
                Clear
              </Button>
            </div>
          </div>
        )}
      </Card>

      {resources.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No resources match this filter"
          description="Try resetting filters or add a new verified resource above."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {resources.map((r) => {
            const isChecked = selectedIds.includes(r._id);
            const approval = r.approvalStatus || 'approved';
            return (
              <Card
                key={r._id}
                className={`p-4 flex flex-col justify-between gap-3 text-xs ${
                  isChecked ? 'ring-2 ring-[#2555E8]/40 border-[#2555E8]' : ''
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleSelect(r._id)}
                        aria-label={`Select ${r.title}`}
                        className="rounded border-slate-300 text-[#2555E8] mr-1 cursor-pointer"
                      />
                      <Badge
                        variant={
                          approval === 'approved'
                            ? 'success'
                            : approval === 'rejected' || approval === 'unavailable'
                            ? 'neutral'
                            : 'yellow'
                        }
                      >
                        {approval}
                      </Badge>
                      <Badge variant="blue">{r.resourceType}</Badge>
                      <Badge variant="neutral">{r.difficulty}</Badge>
                      {r.aiRelevanceScore !== null && r.aiRelevanceScore !== undefined && (
                        <Badge variant="yellow">AI: {r.aiRelevanceScore}/100</Badge>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setPreviewRes(r)}
                      title="Preview details"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                  <p className="font-bold text-sm text-[#172554]">{r.title}</p>
                  <p className="text-[#64748B]">
                    {r.channelName || r.provider}{' '}
                    {r.domainId?.name ? `• ${r.domainId.name}` : ''}{' '}
                    {r.chapterId?.title ? `• ${r.chapterId.title}` : r.topicId?.title ? `• ${r.topicId.title}` : ''}
                  </p>
                  {r.rejectionReason && (
                    <p className="text-[11px] text-rose-600">Reason: {r.rejectionReason}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E2E8F0]">
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#2555E8] font-semibold hover:underline"
                  >
                    Open Link <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {approval !== 'approved' && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleApprovalAction(r._id, 'approve')}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Approve
                      </Button>
                    )}
                    {approval !== 'rejected' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-rose-600"
                        onClick={() => {
                          setRejectReason('');
                          setRejectModal({ singleId: r._id });
                        }}
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Reject
                      </Button>
                    )}
                    {r.status === 'archived' ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleApprovalAction(r._id, 'restore')}
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Restore
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleApprovalAction(r._id, 'archive')}
                        className="text-amber-700"
                      >
                        <Archive className="w-3.5 h-3.5" />
                        Archive
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Resource Preview & Review History Modal */}
      <Modal
        open={Boolean(previewRes)}
        onClose={() => setPreviewRes(null)}
        title="Resource Details & Verification"
      >
        {previewRes && (
          <div className="space-y-3 text-xs">
            {previewRes.thumbnailUrl && (
              <img
                src={previewRes.thumbnailUrl}
                alt={previewRes.title}
                className="w-full max-h-48 object-cover rounded-xl"
              />
            )}
            <div className="flex flex-wrap gap-1.5">
              <Badge variant="blue">{previewRes.resourceType}</Badge>
              <Badge variant="yellow">{previewRes.approvalStatus || 'approved'}</Badge>
              <Badge variant="neutral">{previewRes.verificationStatus || 'verified'}</Badge>
            </div>
            <h3 className="text-base font-bold text-[#172554]">{previewRes.title}</h3>
            {previewRes.description && (
              <p className="text-[#475569] leading-relaxed">{previewRes.description}</p>
            )}
            <div className="p-3 rounded-xl bg-[#F6F8FF] space-y-1 text-[#475569]">
              <p><strong>Provider / Channel:</strong> {previewRes.channelName || previewRes.provider}</p>
              <p><strong>URL:</strong> <a href={previewRes.url} target="_blank" rel="noreferrer" className="text-[#2555E8] underline break-all">{previewRes.url}</a></p>
              {previewRes.verifiedAt && (
                <p><strong>Last Verified:</strong> {new Date(previewRes.verifiedAt).toLocaleString()}</p>
              )}
              {previewRes.aiEvaluationDetails?.summary && (
                <p><strong>AI Metadata Note:</strong> {previewRes.aiEvaluationDetails.summary}</p>
              )}
            </div>
            {previewRes.reviewHistory?.length > 0 && (
              <div className="space-y-1">
                <p className="font-bold text-[#172554]">Review History</p>
                {previewRes.reviewHistory.slice(-4).map((h, i) => (
                  <p key={i} className="text-[#64748B]">
                    • {h.action} {h.reason ? `(${h.reason})` : ''} — {new Date(h.at).toLocaleString()}
                  </p>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Rejection Reason Modal */}
      <Modal
        open={Boolean(rejectModal)}
        onClose={() => setRejectModal(null)}
        title="Reject Resource(s)"
      >
        <div className="space-y-3">
          <Input
            label="Rejection Reason"
            placeholder="e.g. Off-topic content, broken link, or low educational depth"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setRejectModal(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={async () => {
                if (rejectModal.singleId) {
                  await handleApprovalAction(rejectModal.singleId, 'reject', rejectReason);
                } else if (rejectModal.ids) {
                  await handleBulkAction('reject', rejectReason);
                }
                setRejectModal(null);
              }}
            >
              Confirm Rejection
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
