import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Search,
  Briefcase,
  Edit3,
  Sliders,
  CheckCircle2,
  Archive,
  TrendingUp,
  Trash2,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Dropdown,
  EmptyState,
  Input,
  Modal,
} from '../../components/ui';
import { adminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';

const STATUS_BADGE = {
  published: 'success',
  draft: 'yellow',
  archived: 'neutral',
};

export function AdminCareersPage() {
  const toast = useToast();
  const [careers, setCareers] = useState([]);
  const [roadmaps, setRoadmaps] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Career Create/Edit Modal
  const [careerModal, setCareerModal] = useState(null); // null or { mode: 'create'|'edit', data }

  // Skill Requirements Modal
  const [skillsModal, setSkillsModal] = useState(null); // { careerId, title, requiredSkills, preferredSkillsText }
  const [newSkillDraft, setNewSkillDraft] = useState({
    name: '',
    minProficiency: 3,
    importance: 'must-have',
    weight: 7,
  });
  const [savingSkills, setSavingSkills] = useState(false);

  const loadData = async () => {
    try {
      const [cRes, rmRes] = await Promise.all([
        adminService.getCareers({ search, status: statusFilter }),
        adminService.getRoadmaps(),
      ]);
      setCareers(cRes.data.careers || []);
      setRoadmaps(rmRes.data.templates || []);
    } catch (err) {
      toast.error(err.message || 'Unable to load careers.');
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const openCreateModal = () => {
    setCareerModal({
      mode: 'create',
      data: {
        title: '',
        domainCategory: 'Web Development',
        description: '',
        experienceLevel: 'entry',
        recommendedLanguagesText: '',
        toolsText: '',
        fundamentalsText: '',
        prerequisitesText: '',
        roadmapTemplateId: '',
        status: 'published',
      },
    });
  };

  const openEditModal = (c) => {
    setCareerModal({
      mode: 'edit',
      id: c._id,
      data: {
        title: c.title || '',
        domainCategory: c.domainCategory || 'Web Development',
        description: c.description || '',
        experienceLevel: c.experienceLevel || 'entry',
        recommendedLanguagesText: (c.recommendedLanguages || []).join(', '),
        toolsText: (c.toolsAndTechnologies || []).join(', '),
        fundamentalsText: (c.requiredCsFundamentals || []).join(', '),
        prerequisitesText: (c.prerequisites || []).join(', '),
        roadmapTemplateId: c.roadmapTemplateId || '',
        status: c.status || 'published',
      },
    });
  };

  const handleSaveCareer = async (e) => {
    e.preventDefault();
    if (!careerModal) return;
    const d = careerModal.data;
    if (!d.title.trim() || !d.description.trim()) {
      toast.error('Career title and description are required.');
      return;
    }

    const payload = {
      title: d.title.trim(),
      domainCategory: d.domainCategory.trim(),
      description: d.description.trim(),
      experienceLevel: d.experienceLevel,
      recommendedLanguages: d.recommendedLanguagesText.split(',').map((s) => s.trim()).filter(Boolean),
      toolsAndTechnologies: d.toolsText.split(',').map((s) => s.trim()).filter(Boolean),
      requiredCsFundamentals: d.fundamentalsText.split(',').map((s) => s.trim()).filter(Boolean),
      prerequisites: d.prerequisitesText.split(',').map((s) => s.trim()).filter(Boolean),
      roadmapTemplateId: d.roadmapTemplateId || null,
      status: d.status,
    };

    try {
      if (careerModal.mode === 'create') {
        await adminService.createCareer(payload);
        toast.success('Career profile created.');
      } else {
        await adminService.updateCareer(careerModal.id, payload);
        toast.success('Career profile updated.');
      }
      setCareerModal(null);
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await adminService.updateCareerStatus(id, status);
      toast.success(`Career marked as ${status}.`);
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const openSkillsEditor = async (careerId) => {
    try {
      const res = await adminService.getCareerSkills(careerId);
      const c = res.data.career;
      setSkillsModal({
        careerId: c._id,
        title: c.title,
        requiredSkills: c.requiredSkills || [],
        preferredSkillsText: (c.preferredSkills || []).join(', '),
      });
    } catch (err) {
      toast.error(err.message);
    }
  };

  const addSkillRequirement = () => {
    if (!newSkillDraft.name.trim()) return;
    setSkillsModal((prev) => ({
      ...prev,
      requiredSkills: [
        ...prev.requiredSkills,
        {
          name: newSkillDraft.name.trim(),
          minProficiency: Number(newSkillDraft.minProficiency) || 3,
          importance: newSkillDraft.importance,
          weight: Number(newSkillDraft.weight) || 7,
        },
      ],
    }));
    setNewSkillDraft({ name: '', minProficiency: 3, importance: 'must-have', weight: 7 });
  };

  const handleSaveSkills = async () => {
    if (!skillsModal) return;
    setSavingSkills(true);
    try {
      await adminService.updateCareerSkills(skillsModal.careerId, {
        requiredSkills: skillsModal.requiredSkills,
        preferredSkills: skillsModal.preferredSkillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      toast.success('Career skill requirements saved and connected to Skill Gap Analyzer.');
      setSkillsModal(null);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingSkills(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172554]">Career Management</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Manage career profiles, skill requirements (0–5 scale), and publication status.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/admin/industry">
            <Button variant="secondary" size="sm">
              <TrendingUp className="w-4 h-4" />
              Industry Intelligence
            </Button>
          </Link>
          <Button variant="primary" size="sm" onClick={openCreateModal}>
            <Plus className="w-4 h-4" />
            New Career Profile
          </Button>
        </div>
      </div>

      {/* Search & Filter */}
      <Card className="p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadData();
          }}
          className="flex gap-2 flex-1"
        >
          <Input
            icon={Search}
            placeholder="Search career titles..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Button type="submit" variant="primary" size="sm">
            Search
          </Button>
        </form>
        <div className="sm:w-48">
          <Dropdown
            label="Status"
            options={[
              { label: 'All Statuses', value: 'all' },
              { label: 'Published', value: 'published' },
              { label: 'Draft', value: 'draft' },
              { label: 'Archived', value: 'archived' },
            ]}
            value={statusFilter}
            onChange={setStatusFilter}
          />
        </div>
      </Card>

      {/* Careers Grid */}
      {careers.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No career profiles found"
          description="Try clearing your filters or create a new career profile."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {careers.map((c) => (
            <Card key={c._id} className="p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="blue">{c.domainCategory}</Badge>
                  <Badge variant={STATUS_BADGE[c.status || 'published'] || 'success'}>
                    {c.status || 'published'}
                  </Badge>
                </div>
                <h2 className="text-base font-extrabold text-[#172554]">{c.title}</h2>
                <p className="text-xs text-[#64748B] line-clamp-2">{c.description}</p>
                <p className="text-[11px] font-semibold text-[#172554]">
                  {c.requiredSkills?.length || 0} required skills configured
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-[#E2E8F0]">
                <Button variant="secondary" size="sm" onClick={() => openEditModal(c)}>
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit
                </Button>
                <Button variant="secondary" size="sm" onClick={() => openSkillsEditor(c._id)}>
                  <Sliders className="w-3.5 h-3.5" />
                  Skills
                </Button>
                {c.status !== 'published' ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleStatusChange(c._id, 'published')}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Publish
                  </Button>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleStatusChange(c._id, 'archived')}
                    className="text-amber-700"
                  >
                    <Archive className="w-3.5 h-3.5" />
                    Archive
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Career Create / Edit Modal */}
      <Modal
        open={Boolean(careerModal)}
        onClose={() => setCareerModal(null)}
        title={careerModal?.mode === 'create' ? 'Create Career Profile' : 'Edit Career Profile'}
        maxWidth="max-w-2xl"
      >
        {careerModal && (
          <form onSubmit={handleSaveCareer} className="space-y-3 max-h-[75vh] overflow-y-auto pr-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Career Title"
                value={careerModal.data.title}
                onChange={(e) =>
                  setCareerModal((m) => ({ ...m, data: { ...m.data, title: e.target.value } }))
                }
              />
              <Input
                label="Category / Domain"
                value={careerModal.data.domainCategory}
                onChange={(e) =>
                  setCareerModal((m) => ({
                    ...m,
                    data: { ...m.data, domainCategory: e.target.value },
                  }))
                }
              />
            </div>
            <Input
              label="Description"
              value={careerModal.data.description}
              onChange={(e) =>
                setCareerModal((m) => ({ ...m, data: { ...m.data, description: e.target.value } }))
              }
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Dropdown
                label="Experience Level"
                options={[
                  { label: 'Entry Level', value: 'entry' },
                  { label: 'Mid Level', value: 'mid' },
                  { label: 'Senior Level', value: 'senior' },
                ]}
                value={careerModal.data.experienceLevel}
                onChange={(v) =>
                  setCareerModal((m) => ({ ...m, data: { ...m.data, experienceLevel: v } }))
                }
              />
              <Dropdown
                label="Linked Roadmap Template"
                options={[
                  { label: 'None', value: '' },
                  ...roadmaps.map((r) => ({ label: r.title, value: r._id })),
                ]}
                value={careerModal.data.roadmapTemplateId}
                onChange={(v) =>
                  setCareerModal((m) => ({ ...m, data: { ...m.data, roadmapTemplateId: v } }))
                }
              />
            </div>
            <Input
              label="Recommended Programming Languages (comma-separated)"
              value={careerModal.data.recommendedLanguagesText}
              onChange={(e) =>
                setCareerModal((m) => ({
                  ...m,
                  data: { ...m.data, recommendedLanguagesText: e.target.value },
                }))
              }
            />
            <Input
              label="Tools & Technologies (comma-separated)"
              value={careerModal.data.toolsText}
              onChange={(e) =>
                setCareerModal((m) => ({ ...m, data: { ...m.data, toolsText: e.target.value } }))
              }
            />
            <Input
              label="Required CS Fundamentals (comma-separated)"
              value={careerModal.data.fundamentalsText}
              onChange={(e) =>
                setCareerModal((m) => ({
                  ...m,
                  data: { ...m.data, fundamentalsText: e.target.value },
                }))
              }
            />
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setCareerModal(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Save Career
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Skill Requirements Editor Modal */}
      <Modal
        open={Boolean(skillsModal)}
        onClose={() => setSkillsModal(null)}
        title={`Skill Requirements: ${skillsModal?.title || ''}`}
        maxWidth="max-w-2xl"
      >
        {skillsModal && (
          <div className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
            <div className="p-3.5 rounded-xl bg-[#F6F8FF] border border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
              <div className="sm:col-span-5">
                <Input
                  label="Skill Name"
                  placeholder="e.g. REST APIs"
                  value={newSkillDraft.name}
                  onChange={(e) => setNewSkillDraft((s) => ({ ...s, name: e.target.value }))}
                />
              </div>
              <div className="sm:col-span-2">
                <Input
                  label="Level (1-5)"
                  type="number"
                  min={1}
                  max={5}
                  value={newSkillDraft.minProficiency}
                  onChange={(e) =>
                    setNewSkillDraft((s) => ({ ...s, minProficiency: e.target.value }))
                  }
                />
              </div>
              <div className="sm:col-span-3">
                <Dropdown
                  label="Importance"
                  options={[
                    { label: 'Must-Have', value: 'must-have' },
                    { label: 'Good-to-Have', value: 'good-to-have' },
                  ]}
                  value={newSkillDraft.importance}
                  onChange={(v) => setNewSkillDraft((s) => ({ ...s, importance: v }))}
                />
              </div>
              <div className="sm:col-span-2">
                <Button type="button" variant="secondary" onClick={addSkillRequirement} className="w-full">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              {skillsModal.requiredSkills.map((sk, idx) => (
                <div
                  key={`${sk.name}-${idx}`}
                  className="p-3 rounded-xl border border-[#E2E8F0] flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-bold text-[#172554]">{sk.name}</span>
                    <span className="text-[#64748B] ml-2">
                      Target: {sk.minProficiency}/5 • {sk.importance} • Weight: {sk.weight}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setSkillsModal((prev) => ({
                        ...prev,
                        requiredSkills: prev.requiredSkills.filter((_, i) => i !== idx),
                      }))
                    }
                    className="text-rose-600 p-1 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <Input
              label="Preferred Skills (comma-separated)"
              value={skillsModal.preferredSkillsText}
              onChange={(e) =>
                setSkillsModal((prev) => ({ ...prev, preferredSkillsText: e.target.value }))
              }
            />

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => setSkillsModal(null)}>
                Cancel
              </Button>
              <Button variant="primary" loading={savingSkills} onClick={handleSaveSkills}>
                Save Requirements
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
