import { useEffect, useState } from 'react';
import { Plus, Map, CheckCircle2, Archive, Eye } from 'lucide-react';
import { Badge, Button, Card, Dropdown, EmptyState, Input, Modal } from '../../components/ui';
import { adminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';

const STATUS_BADGE = {
  published: 'success',
  draft: 'yellow',
  archived: 'neutral',
};

export function AdminRoadmapsPage() {
  const toast = useToast();
  const [roadmaps, setRoadmaps] = useState([]);
  const [careers, setCareers] = useState([]);
  const [previewRoadmap, setPreviewRoadmap] = useState(null);

  const [form, setForm] = useState({
    title: '',
    careerId: '',
    careerTitle: 'Backend Developer',
    description: '',
    requiredDomainsText: '',
    requiredSkillsText: '',
    prerequisitesText: '',
    difficulty: 'intermediate',
    estimatedHours: 40,
    status: 'published',
  });

  const [stages, setStages] = useState([]);
  const [stageDraft, setStageDraft] = useState({
    title: '',
    description: '',
    relatedSkill: '',
    estimatedDuration: '4 hours',
    priority: 'high',
    projectRequirement: '',
  });

  const loadData = async () => {
    try {
      const [rmRes, cRes] = await Promise.all([
        adminService.getRoadmaps(),
        adminService.getCareers(),
      ]);
      setRoadmaps(rmRes.data.templates || []);
      setCareers(cRes.data.careers || []);
    } catch (err) {
      toast.error(err.message);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const addStage = () => {
    if (!stageDraft.title.trim()) {
      toast.error('Enter a stage title.');
      return;
    }
    setStages((prev) => [...prev, { ...stageDraft, order: prev.length + 1 }]);
    setStageDraft({
      title: '',
      description: '',
      relatedSkill: '',
      estimatedDuration: '4 hours',
      priority: 'high',
      projectRequirement: '',
    });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error('Roadmap template title is required.');
      return;
    }

    try {
      const matchedCareer = careers.find((c) => c._id === form.careerId);
      await adminService.createRoadmap({
        title: form.title.trim(),
        careerId: form.careerId || null,
        careerTitle: matchedCareer?.title || form.careerTitle.trim(),
        description: form.description.trim(),
        requiredDomains: form.requiredDomainsText.split(',').map((s) => s.trim()).filter(Boolean),
        requiredSkills: form.requiredSkillsText.split(',').map((s) => s.trim()).filter(Boolean),
        prerequisites: form.prerequisitesText.split(',').map((s) => s.trim()).filter(Boolean),
        difficulty: form.difficulty,
        estimatedHours: Number(form.estimatedHours) || 40,
        status: form.status,
        stages,
      });

      setForm((p) => ({ ...p, title: '', description: '' }));
      setStages([]);
      toast.success('Roadmap template saved.');
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await adminService.updateRoadmapStatus(id, status);
      toast.success(`Roadmap template marked as ${status}.`);
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172554]">
          Learning Roadmap Management
        </h1>
        <p className="text-sm text-[#64748B] mt-1">
          Create shared career roadmap templates consumed by the Student Roadmap Generator without
          overwriting existing student progress.
        </p>
      </div>

      {/* Create Roadmap Template */}
      <Card className="p-6 space-y-5">
        <h2 className="text-base font-bold text-[#172554]">Create Career Roadmap Template</h2>
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <Input
              label="Template Title"
              placeholder="e.g. Backend Developer Core Pathway"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            />
            <Dropdown
              label="Target Career"
              options={[
                { label: 'Select Career (optional)', value: '' },
                ...careers.map((c) => ({ label: c.title, value: c._id })),
              ]}
              value={form.careerId}
              onChange={(v) => setForm((p) => ({ ...p, careerId: v }))}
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
            <Input
              label="Required Domains (comma-separated)"
              placeholder="e.g. Core CS, Web Development"
              value={form.requiredDomainsText}
              onChange={(e) => setForm((p) => ({ ...p, requiredDomainsText: e.target.value }))}
            />
            <Input
              label="Required Skills (comma-separated)"
              placeholder="e.g. Node.js, Express.js, SQL"
              value={form.requiredSkillsText}
              onChange={(e) => setForm((p) => ({ ...p, requiredSkillsText: e.target.value }))}
            />
            <Input
              label="Estimated Hours"
              type="number"
              min={1}
              value={form.estimatedHours}
              onChange={(e) => setForm((p) => ({ ...p, estimatedHours: e.target.value }))}
            />
            <div className="sm:col-span-2">
              <Input
                label="Description"
                placeholder="Overview of this career pathway"
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              />
            </div>
            <Dropdown
              label="Publication Status"
              options={[
                { label: 'Published', value: 'published' },
                { label: 'Draft', value: 'draft' },
              ]}
              value={form.status}
              onChange={(v) => setForm((p) => ({ ...p, status: v }))}
            />
          </div>

          {/* Ordered Learning Stages Builder */}
          <div className="p-4 rounded-2xl bg-[#F6F8FF] border border-[#E2E8F0] space-y-3">
            <h3 className="text-sm font-bold text-[#172554]">Ordered Learning Stages</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <Input
                placeholder="Stage title (e.g. REST API Security)"
                value={stageDraft.title}
                onChange={(e) => setStageDraft((s) => ({ ...s, title: e.target.value }))}
              />
              <Input
                placeholder="Related skill (e.g. REST APIs)"
                value={stageDraft.relatedSkill}
                onChange={(e) => setStageDraft((s) => ({ ...s, relatedSkill: e.target.value }))}
              />
              <Input
                placeholder="Project requirement (optional)"
                value={stageDraft.projectRequirement}
                onChange={(e) =>
                  setStageDraft((s) => ({ ...s, projectRequirement: e.target.value }))
                }
              />
            </div>
            <div className="flex justify-end">
              <Button type="button" variant="secondary" size="sm" onClick={addStage}>
                <Plus className="w-4 h-4" />
                Add Stage
              </Button>
            </div>

            {stages.length > 0 && (
              <div className="space-y-1.5 pt-2">
                {stages.map((st, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-white border border-[#E2E8F0] text-xs flex justify-between"
                  >
                    <span className="font-semibold text-[#172554]">
                      {idx + 1}. {st.title} {st.relatedSkill ? `(${st.relatedSkill})` : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => setStages((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-rose-600 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <Button type="submit" variant="primary">
              <Plus className="w-4 h-4" />
              Save Roadmap Template
            </Button>
          </div>
        </form>
      </Card>

      {/* Templates List */}
      {roadmaps.length === 0 ? (
        <EmptyState
          icon={Map}
          title="No roadmap templates yet"
          description="Create a career roadmap template above so newly generated student roadmaps incorporate your curated stages."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {roadmaps.map((rm) => (
            <Card key={rm._id} className="p-5 space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant={STATUS_BADGE[rm.status || 'published'] || 'success'}>
                    {rm.status || 'published'}
                  </Badge>
                  <Badge variant="blue">{rm.careerTitle || rm.careerId?.title || 'General'}</Badge>
                </div>
                <span className="text-[#64748B]">{rm.stages?.length || 0} stages</span>
              </div>
              <p className="font-bold text-sm text-[#172554]">{rm.title}</p>
              {rm.description && <p className="text-[#64748B]">{rm.description}</p>}

              <div className="flex items-center gap-2 pt-2 border-t border-[#E2E8F0]">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setPreviewRoadmap(rm)}
                >
                  <Eye className="w-3.5 h-3.5" />
                  Preview
                </Button>
                {rm.status !== 'published' && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleStatusChange(rm._id, 'published')}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Publish
                  </Button>
                )}
                {rm.status !== 'archived' && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleStatusChange(rm._id, 'archived')}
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

      {/* Student Roadmap Preview Modal */}
      <Modal
        open={Boolean(previewRoadmap)}
        onClose={() => setPreviewRoadmap(null)}
        title={previewRoadmap?.title || 'Roadmap Preview'}
      >
        {previewRoadmap && (
          <div className="space-y-3 text-xs">
            <div className="flex flex-wrap gap-1.5">
              <Badge variant="blue">{previewRoadmap.careerTitle || 'General'}</Badge>
              <Badge variant="neutral" className="capitalize">{previewRoadmap.difficulty}</Badge>
              <Badge variant="yellow">{previewRoadmap.estimatedHours} hrs</Badge>
            </div>
            {previewRoadmap.description && (
              <p className="text-[#475569]">{previewRoadmap.description}</p>
            )}
            <div className="space-y-2">
              <p className="font-bold text-[#172554]">Stages ({previewRoadmap.stages?.length || 0})</p>
              {(previewRoadmap.stages || []).map((st, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-[#F6F8FF] border border-slate-200 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#172554]">
                      Step {idx + 1}: {st.title}
                    </span>
                    <Badge variant="blue">{st.estimatedDuration}</Badge>
                  </div>
                  {st.relatedSkill && (
                    <p className="text-[#64748B]">Skill: <strong>{st.relatedSkill}</strong></p>
                  )}
                  {st.description && <p className="text-[#475569]">{st.description}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
