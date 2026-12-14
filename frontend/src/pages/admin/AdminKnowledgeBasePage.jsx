import { useEffect, useState } from 'react';
import {
  Plus,
  Archive,
  RotateCcw,
  Eye,
  Edit3,
  Search,
} from 'lucide-react';
import { Badge, Button, Card, Dropdown, Input, Modal } from '../../components/ui';
import { adminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';

export function AdminKnowledgeBasePage() {
  const toast = useToast();
  const [domains, setDomains] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [topics, setTopics] = useState([]);

  const [selectedDomainId, setSelectedDomainId] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [selectedChapterId, setSelectedChapterId] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [newDomain, setNewDomain] = useState({ name: '', description: '' });
  const [newSubject, setNewSubject] = useState({ name: '', description: '' });
  const [newChapter, setNewChapter] = useState({ title: '', description: '' });
  const [newTopic, setNewTopic] = useState({
    title: '',
    description: '',
    difficulty: 'beginner',
    estimatedMinutes: 25,
  });

  // Modals
  const [archiveConfirm, setArchiveConfirm] = useState(null); // { type, item }
  const [editModal, setEditModal] = useState(null); // { type, item, nameOrTitle, description, order }
  const [previewTopic, setPreviewTopic] = useState(null);

  const loadDomains = async () => {
    try {
      const res = await adminService.getDomains();
      let list = res.data.domains || [];
      if (statusFilter === 'published') list = list.filter((d) => d.isPublished && !d.isArchived);
      if (statusFilter === 'archived') list = list.filter((d) => d.isArchived);
      if (statusFilter === 'draft') list = list.filter((d) => !d.isPublished && !d.isArchived);
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        list = list.filter((d) => d.name.toLowerCase().includes(q));
      }
      setDomains(list);
      if (!selectedDomainId && list[0]) setSelectedDomainId(list[0]._id);
    } catch (err) {
      toast.error(err.message);
    }
  };

  useEffect(() => {
    loadDomains();
  }, [statusFilter]);

  useEffect(() => {
    if (!selectedDomainId) {
      setSubjects([]);
      setSelectedSubjectId('');
      return;
    }
    adminService.getSubjects(selectedDomainId).then((res) => {
      const list = res.data.subjects || [];
      setSubjects(list);
      setSelectedSubjectId(list[0]?._id || '');
    });
  }, [selectedDomainId]);

  useEffect(() => {
    if (!selectedSubjectId) {
      setChapters([]);
      setSelectedChapterId('');
      return;
    }
    adminService.getChapters(selectedSubjectId).then((res) => {
      const list = res.data.chapters || [];
      setChapters(list);
      setSelectedChapterId(list[0]?._id || '');
    });
  }, [selectedSubjectId]);

  useEffect(() => {
    if (!selectedChapterId) {
      setTopics([]);
      return;
    }
    adminService.getTopics(selectedChapterId).then((res) => {
      setTopics(res.data.topics || []);
    });
  }, [selectedChapterId]);

  const handleCreateDomain = async (e) => {
    e.preventDefault();
    if (!newDomain.name.trim()) return;
    try {
      await adminService.createDomain(newDomain);
      setNewDomain({ name: '', description: '' });
      toast.success('Domain created.');
      loadDomains();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleCreateSubject = async (e) => {
    e.preventDefault();
    if (!selectedDomainId || !newSubject.name.trim()) return;
    try {
      await adminService.createSubject({ domainId: selectedDomainId, ...newSubject });
      setNewSubject({ name: '', description: '' });
      toast.success('Subject created.');
      const res = await adminService.getSubjects(selectedDomainId);
      setSubjects(res.data.subjects || []);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleCreateChapter = async (e) => {
    e.preventDefault();
    if (!selectedSubjectId || !newChapter.title.trim()) return;
    try {
      await adminService.createChapter({ subjectId: selectedSubjectId, ...newChapter });
      setNewChapter({ title: '', description: '' });
      toast.success('Chapter created.');
      const res = await adminService.getChapters(selectedSubjectId);
      setChapters(res.data.chapters || []);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleCreateTopic = async (e) => {
    e.preventDefault();
    if (!selectedChapterId || !newTopic.title.trim()) return;
    try {
      await adminService.createTopic({
        chapterId: selectedChapterId,
        ...newTopic,
        estimatedMinutes: Number(newTopic.estimatedMinutes) || 25,
      });
      setNewTopic({ title: '', description: '', difficulty: 'beginner', estimatedMinutes: 25 });
      toast.success('Topic created.');
      const res = await adminService.getTopics(selectedChapterId);
      setTopics(res.data.topics || []);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleConfirmArchive = async () => {
    if (!archiveConfirm) return;
    const { type, item } = archiveConfirm;
    const nextArchived = !item.isArchived;
    const payload = { isArchived: nextArchived, isPublished: !nextArchived };

    try {
      if (type === 'domain') await adminService.updateDomain(item._id, payload);
      if (type === 'subject') await adminService.updateSubject(item._id, payload);
      if (type === 'chapter') await adminService.updateChapter(item._id, payload);
      if (type === 'topic') await adminService.updateTopic(item._id, payload);
      toast.success(`${type} ${nextArchived ? 'archived' : 'restored'}.`);
      setArchiveConfirm(null);
      loadDomains();
      if (selectedDomainId) {
        const s = await adminService.getSubjects(selectedDomainId);
        setSubjects(s.data.subjects || []);
      }
      if (selectedSubjectId) {
        const c = await adminService.getChapters(selectedSubjectId);
        setChapters(c.data.chapters || []);
      }
      if (selectedChapterId) {
        const t = await adminService.getTopics(selectedChapterId);
        setTopics(t.data.topics || []);
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleSaveEdit = async () => {
    if (!editModal) return;
    const { type, item, nameOrTitle, description, order } = editModal;
    try {
      const numOrder = Number(order) || 0;
      if (type === 'domain')
        await adminService.updateDomain(item._id, { name: nameOrTitle, description, order: numOrder });
      if (type === 'subject')
        await adminService.updateSubject(item._id, { name: nameOrTitle, description, order: numOrder });
      if (type === 'chapter')
        await adminService.updateChapter(item._id, { title: nameOrTitle, description, order: numOrder });
      if (type === 'topic')
        await adminService.updateTopic(item._id, { title: nameOrTitle, description, order: numOrder });
      toast.success('Updated successfully.');
      setEditModal(null);
      loadDomains();
      if (selectedChapterId) {
        const t = await adminService.getTopics(selectedChapterId);
        setTopics(t.data.topics || []);
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172554]">
          CS Knowledge Base CMS
        </h1>
        <p className="text-sm text-[#64748B] mt-1">
          Manage Domain → Subject → Chapter → Topic. Archiving safely hides content from new
          browsing without breaking existing student progress.
        </p>
      </div>

      {/* Search & Status Filter */}
      <Card className="p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadDomains();
          }}
          className="flex gap-2 flex-1"
        >
          <Input
            icon={Search}
            placeholder="Search domains..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Button type="submit" variant="primary" size="sm">
            Search
          </Button>
        </form>
        <div className="sm:w-52">
          <Dropdown
            label="Publication Status"
            options={[
              { label: 'All Statuses', value: 'all' },
              { label: 'Published', value: 'published' },
              { label: 'Draft / Hidden', value: 'draft' },
              { label: 'Archived', value: 'archived' },
            ]}
            value={statusFilter}
            onChange={setStatusFilter}
          />
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Domains */}
        <Card className="p-5 space-y-4">
          <h2 className="text-base font-bold text-[#172554]">1. Domains</h2>
          <form onSubmit={handleCreateDomain} className="flex gap-2">
            <Input
              placeholder="New domain name"
              value={newDomain.name}
              onChange={(e) => setNewDomain((p) => ({ ...p, name: e.target.value }))}
            />
            <Button type="submit" variant="primary" size="sm" className="shrink-0">
              <Plus className="w-4 h-4" />
              Add
            </Button>
          </form>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {domains.map((d) => (
              <div
                key={d._id}
                onClick={() => setSelectedDomainId(d._id)}
                className={`p-3 rounded-xl border flex items-center justify-between gap-2 cursor-pointer text-xs ${
                  selectedDomainId === d._id
                    ? 'bg-[#2555E8]/10 border-[#2555E8]'
                    : 'bg-[#F6F8FF] border-[#E2E8F0]'
                }`}
              >
                <span className="font-bold text-[#172554] truncate">{d.name}</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Badge variant={d.isArchived ? 'yellow' : d.isPublished ? 'success' : 'neutral'}>
                    {d.isArchived ? 'Archived' : d.isPublished ? 'Published' : 'Draft'}
                  </Badge>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditModal({
                        type: 'domain',
                        item: d,
                        nameOrTitle: d.name,
                        description: d.description || '',
                        order: d.order || 0,
                      });
                    }}
                    className="text-[#2555E8] p-1 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setArchiveConfirm({ type: 'domain', item: d });
                    }}
                    className="text-amber-700 p-1 cursor-pointer"
                  >
                    {d.isArchived ? <RotateCcw className="w-3.5 h-3.5" /> : <Archive className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* 2. Subjects */}
        <Card className="p-5 space-y-4">
          <h2 className="text-base font-bold text-[#172554]">2. Subjects (in selected domain)</h2>
          <form onSubmit={handleCreateSubject} className="flex gap-2">
            <Input
              placeholder="New subject name"
              value={newSubject.name}
              onChange={(e) => setNewSubject((p) => ({ ...p, name: e.target.value }))}
            />
            <Button type="submit" variant="primary" size="sm" className="shrink-0">
              <Plus className="w-4 h-4" />
              Add
            </Button>
          </form>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {subjects.map((s) => (
              <div
                key={s._id}
                onClick={() => setSelectedSubjectId(s._id)}
                className={`p-3 rounded-xl border flex items-center justify-between gap-2 cursor-pointer text-xs ${
                  selectedSubjectId === s._id
                    ? 'bg-[#2555E8]/10 border-[#2555E8]'
                    : 'bg-[#F6F8FF] border-[#E2E8F0]'
                }`}
              >
                <span className="font-bold text-[#172554] truncate">{s.name}</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Badge variant={s.isArchived ? 'yellow' : 'success'}>
                    {s.isArchived ? 'Archived' : 'Published'}
                  </Badge>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditModal({
                        type: 'subject',
                        item: s,
                        nameOrTitle: s.name,
                        description: s.description || '',
                        order: s.order || 0,
                      });
                    }}
                    className="text-[#2555E8] p-1 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setArchiveConfirm({ type: 'subject', item: s });
                    }}
                    className="text-amber-700 p-1 cursor-pointer"
                  >
                    <Archive className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* 3. Chapters */}
        <Card className="p-5 space-y-4">
          <h2 className="text-base font-bold text-[#172554]">3. Chapters (in selected subject)</h2>
          <form onSubmit={handleCreateChapter} className="flex gap-2">
            <Input
              placeholder="New chapter title"
              value={newChapter.title}
              onChange={(e) => setNewChapter((p) => ({ ...p, title: e.target.value }))}
            />
            <Button type="submit" variant="primary" size="sm" className="shrink-0">
              <Plus className="w-4 h-4" />
              Add
            </Button>
          </form>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {chapters.map((c) => (
              <div
                key={c._id}
                onClick={() => setSelectedChapterId(c._id)}
                className={`p-3 rounded-xl border flex items-center justify-between gap-2 cursor-pointer text-xs ${
                  selectedChapterId === c._id
                    ? 'bg-[#2555E8]/10 border-[#2555E8]'
                    : 'bg-[#F6F8FF] border-[#E2E8F0]'
                }`}
              >
                <span className="font-bold text-[#172554] truncate">{c.title}</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditModal({
                        type: 'chapter',
                        item: c,
                        nameOrTitle: c.title,
                        description: c.description || '',
                        order: c.order || 0,
                      });
                    }}
                    className="text-[#2555E8] p-1 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setArchiveConfirm({ type: 'chapter', item: c });
                    }}
                    className="text-amber-700 p-1 cursor-pointer"
                  >
                    <Archive className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* 4. Topics */}
        <Card className="p-5 space-y-4">
          <h2 className="text-base font-bold text-[#172554]">4. Topics (in selected chapter)</h2>
          <form onSubmit={handleCreateTopic} className="space-y-2.5">
            <Input
              placeholder="Topic title"
              value={newTopic.title}
              onChange={(e) => setNewTopic((p) => ({ ...p, title: e.target.value }))}
            />
            <div className="grid grid-cols-2 gap-2">
              <Dropdown
                options={[
                  { label: 'Beginner', value: 'beginner' },
                  { label: 'Intermediate', value: 'intermediate' },
                  { label: 'Advanced', value: 'advanced' },
                ]}
                value={newTopic.difficulty}
                onChange={(val) => setNewTopic((p) => ({ ...p, difficulty: val }))}
              />
              <Button type="submit" variant="primary" size="sm">
                <Plus className="w-4 h-4" />
                Add Topic
              </Button>
            </div>
          </form>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {topics.map((t) => (
              <div
                key={t._id}
                className="p-3 rounded-xl bg-[#F6F8FF] border border-[#E2E8F0] flex items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-bold text-[#172554] truncate">{t.title}</p>
                  <p className="text-[#64748B] capitalize">
                    {t.difficulty} • {t.isArchived ? 'Archived' : 'Published'}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPreviewTopic(t)}
                    title="Preview student view"
                    className="text-[#2555E8] p-1 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setEditModal({
                        type: 'topic',
                        item: t,
                        nameOrTitle: t.title,
                        description: t.description || '',
                        order: t.order || 0,
                      })
                    }
                    className="text-[#2555E8] p-1 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setArchiveConfirm({ type: 'topic', item: t })}
                    className="text-amber-700 p-1 cursor-pointer"
                  >
                    <Archive className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Edit Modal */}
      <Modal
        open={Boolean(editModal)}
        onClose={() => setEditModal(null)}
        title={`Edit ${editModal?.type || ''}`}
      >
        {editModal && (
          <div className="space-y-4">
            <Input
              label="Title / Name"
              value={editModal.nameOrTitle}
              onChange={(e) =>
                setEditModal((m) => ({ ...m, nameOrTitle: e.target.value }))
              }
            />
            <Input
              label="Description"
              value={editModal.description}
              onChange={(e) =>
                setEditModal((m) => ({ ...m, description: e.target.value }))
              }
            />
            <Input
              label="Display Order"
              type="number"
              value={editModal.order}
              onChange={(e) => setEditModal((m) => ({ ...m, order: e.target.value }))}
            />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setEditModal(null)}>
                Cancel
              </Button>
              <Button variant="primary" onClick={handleSaveEdit}>
                Save Changes
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Archive Confirmation Modal */}
      <Modal
        open={Boolean(archiveConfirm)}
        onClose={() => setArchiveConfirm(null)}
        title={archiveConfirm?.item?.isArchived ? 'Restore Content?' : 'Archive Content?'}
      >
        <div className="space-y-4">
          <p className="text-sm text-[#475569]">
            {archiveConfirm?.item?.isArchived
              ? 'Restoring this item will make it visible again in the Student Learning Hub.'
              : 'Archiving safely hides this item from new browsing while preserving existing student progress records.'}
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setArchiveConfirm(null)}>
              Cancel
            </Button>
            <Button variant="navy" onClick={handleConfirmArchive}>
              Confirm
            </Button>
          </div>
        </div>
      </Modal>

      {/* Student Preview Modal */}
      <Modal
        open={Boolean(previewTopic)}
        onClose={() => setPreviewTopic(null)}
        title="Student-Facing Topic Preview"
      >
        {previewTopic && (
          <div className="space-y-3 text-sm">
            <Badge variant="blue" className="capitalize">
              {previewTopic.difficulty} • {previewTopic.estimatedMinutes} min
            </Badge>
            <h3 className="text-lg font-extrabold text-[#172554]">{previewTopic.title}</h3>
            <p className="text-xs text-[#475569] leading-relaxed">
              {previewTopic.description || 'No description provided yet.'}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
