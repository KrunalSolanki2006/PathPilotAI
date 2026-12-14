import { useEffect, useState } from 'react';
import {
  User,
  GraduationCap,
  Code2,
  Sparkles,
  Briefcase,
  Target,
  Plus,
  Trash2,
  Save,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';
import { Badge, Button, Card, CardSkeleton, Dropdown, EmptyState, Input } from '../../components/ui';
import { studentService } from '../../services/studentService';
import { useToast } from '../../context/ToastContext';

const STEPS = [
  { id: 'personal', label: 'Personal Info', icon: User },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'technical', label: 'Technical Skills', icon: Code2 },
  { id: 'interests', label: 'Interests', icon: Sparkles },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'goals', label: 'Career Goals', icon: Target },
];

const INTEREST_OPTIONS = [
  'Software Development',
  'AI/ML',
  'Data Analytics',
  'Cloud and DevOps',
  'Cybersecurity',
  'QA',
  'Mobile Development',
  'Other CS domains',
];

const PROFICIENCY_OPTIONS = [
  { label: 'Beginner', value: 'beginner' },
  { label: 'Intermediate', value: 'intermediate' },
  { label: 'Advanced', value: 'advanced' },
];

const CAREER_OPTIONS = [
  { label: 'Full Stack Developer', value: 'Full Stack Developer' },
  { label: 'Backend Engineer', value: 'Backend Engineer' },
  { label: 'Frontend Engineer', value: 'Frontend Engineer' },
  { label: 'AI / Machine Learning Engineer', value: 'AI / Machine Learning Engineer' },
  { label: 'Data Scientist / Analyst', value: 'Data Scientist / Analyst' },
  { label: 'Cloud & DevOps Engineer', value: 'Cloud & DevOps Engineer' },
  { label: 'Cybersecurity Analyst', value: 'Cybersecurity Analyst' },
  { label: 'QA Automation Engineer', value: 'QA Automation Engineer' },
  { label: 'Mobile App Developer', value: 'Mobile App Developer' },
];

function TagInput({ label, values = [], onChange, placeholder }) {
  const [draft, setDraft] = useState('');

  const addTag = () => {
    const cleaned = draft.trim();
    if (!cleaned) return;
    if (!values.some((v) => v.toLowerCase() === cleaned.toLowerCase())) {
      onChange([...values, cleaned]);
    }
    setDraft('');
  };

  return (
    <div>
      <label className="block text-sm font-semibold text-[#172554] mb-1.5">{label}</label>
      <div className="flex gap-2">
        <Input
          placeholder={placeholder}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addTag();
            }
          }}
        />
        <Button type="button" variant="secondary" onClick={addTag} className="shrink-0">
          <Plus className="w-4 h-4" />
          Add
        </Button>
      </div>
      {values.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-2.5">
          {values.map((item) => (
            <span
              key={item}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2555E8]/10 text-[#2555E8] text-xs font-semibold"
            >
              {item}
              <button
                type="button"
                onClick={() => onChange(values.filter((v) => v !== item))}
                aria-label={`Remove ${item}`}
                className="hover:text-rose-600 cursor-pointer"
              >
                &times;
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export function ProfilePage() {
  const toast = useToast();
  const [stepIndex, setStepIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [completion, setCompletion] = useState(0);
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    name: '',
    email: '',
    college: '',
    location: '',
    degree: '',
    branch: '',
    semester: '',
    graduationYear: '',
    relevantSubjects: [],
    programmingLanguages: [],
    skills: [],
    developmentDomains: [],
    toolsAndTechnologies: [],
    interests: [],
    projects: [],
    internships: [],
    certifications: [],
    desiredCareer: '',
    preferredTechnology: '',
    preferredStudyHours: 2,
  });

  // Drafts for adding skill/project/internship/cert
  const [newSkill, setNewSkill] = useState({ name: '', proficiency: 'beginner' });
  const [newProject, setNewProject] = useState({
    title: '',
    projectType: 'academic',
    description: '',
    techStackText: '',
    repoUrl: '',
  });
  const [newInternship, setNewInternship] = useState({
    company: '',
    role: '',
    duration: '',
    description: '',
  });
  const [newCert, setNewCert] = useState({ name: '', issuer: '', year: '' });

  const fetchProfile = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await studentService.getProfile();
      const { user, profile, completionPercentage } = res.data;
      setCompletion(completionPercentage || 0);
      setForm({
        name: user?.name || '',
        email: user?.email || '',
        college: profile?.college || '',
        location: profile?.location || '',
        degree: profile?.degree || '',
        branch: profile?.branch || '',
        semester: profile?.semester ?? '',
        graduationYear: profile?.graduationYear ?? '',
        relevantSubjects: profile?.relevantSubjects || [],
        programmingLanguages: profile?.programmingLanguages || [],
        skills: profile?.skills || [],
        developmentDomains: profile?.developmentDomains || [],
        toolsAndTechnologies: profile?.toolsAndTechnologies || [],
        interests: profile?.interests || [],
        projects: profile?.projects || [],
        internships: profile?.internships || [],
        certifications: profile?.certifications || [],
        desiredCareer: profile?.desiredCareer || '',
        preferredTechnology: profile?.preferredTechnology || '',
        preferredStudyHours: profile?.preferredStudyHours ?? 2,
      });
    } catch (err) {
      setLoadError(err.message || 'Unable to load profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const validateForm = () => {
    const next = {};
    if (form.name.trim().length < 2) {
      next.name = 'Full name must be at least 2 characters.';
    }
    if (form.semester !== '' && (Number(form.semester) < 1 || Number(form.semester) > 12)) {
      next.semester = 'Semester must be between 1 and 12.';
    }
    if (
      form.graduationYear !== '' &&
      (Number(form.graduationYear) < 2020 || Number(form.graduationYear) > 2035)
    ) {
      next.graduationYear = 'Graduation year must be between 2020 and 2035.';
    }
    if (Number(form.preferredStudyHours) < 0.5 || Number(form.preferredStudyHours) > 16) {
      next.preferredStudyHours = 'Study hours per day must be between 0.5 and 16.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (!validateForm()) {
      toast.error('Please fix the highlighted validation errors.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        college: form.college.trim(),
        location: form.location.trim(),
        degree: form.degree.trim(),
        branch: form.branch.trim(),
        semester: form.semester === '' ? null : Number(form.semester),
        graduationYear: form.graduationYear === '' ? null : Number(form.graduationYear),
        relevantSubjects: form.relevantSubjects,
        programmingLanguages: form.programmingLanguages,
        skills: form.skills.map((s) => ({ name: s.name, proficiency: s.proficiency })),
        developmentDomains: form.developmentDomains,
        toolsAndTechnologies: form.toolsAndTechnologies,
        interests: form.interests,
        projects: form.projects,
        internships: form.internships,
        certifications: form.certifications,
        desiredCareer: form.desiredCareer.trim(),
        preferredTechnology: form.preferredTechnology.trim(),
        preferredStudyHours: Number(form.preferredStudyHours) || 2,
      };
      const res = await studentService.updateProfile(payload);
      setCompletion(res.data.completionPercentage || 0);
      toast.success('Your student profile has been saved.', 'Profile Updated');
    } catch (err) {
      toast.error(err.message || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const toggleInterest = (interest) => {
    setForm((prev) => {
      const exists = prev.interests.includes(interest);
      return {
        ...prev,
        interests: exists
          ? prev.interests.filter((i) => i !== interest)
          : [...prev.interests, interest],
      };
    });
  };

  const addSkill = () => {
    const name = newSkill.name.trim();
    if (!name) return;
    if (form.skills.some((s) => s.name.toLowerCase() === name.toLowerCase())) {
      toast.info('Skill already added.');
      return;
    }
    setForm((prev) => ({
      ...prev,
      skills: [...prev.skills, { name, proficiency: newSkill.proficiency }],
    }));
    setNewSkill({ name: '', proficiency: 'beginner' });
  };

  const addProject = () => {
    if (!newProject.title.trim()) {
      toast.error('Please enter a project title.');
      return;
    }
    const techStack = newProject.techStackText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    setForm((prev) => ({
      ...prev,
      projects: [
        ...prev.projects,
        {
          title: newProject.title.trim(),
          projectType: newProject.projectType,
          description: newProject.description.trim(),
          techStack,
          repoUrl: newProject.repoUrl.trim(),
        },
      ],
    }));
    setNewProject({ title: '', projectType: 'academic', description: '', techStackText: '', repoUrl: '' });
  };

  const addInternship = () => {
    if (!newInternship.company.trim() || !newInternship.role.trim()) {
      toast.error('Company and role are required for an internship.');
      return;
    }
    setForm((prev) => ({
      ...prev,
      internships: [...prev.internships, { ...newInternship }],
    }));
    setNewInternship({ company: '', role: '', duration: '', description: '' });
  };

  const addCert = () => {
    if (!newCert.name.trim()) {
      toast.error('Certification name is required.');
      return;
    }
    setForm((prev) => ({
      ...prev,
      certifications: [...prev.certifications, { ...newCert }],
    }));
    setNewCert({ name: '', issuer: '', year: '' });
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  if (loadError) {
    return (
      <EmptyState
        icon={AlertCircle}
        title="Unable to load profile"
        description={loadError}
        action={<Button onClick={fetchProfile}>Retry</Button>}
      />
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172554]">My Student Profile</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Keep your academic background, skills, projects, and career goals up to date.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant={completion >= 80 ? 'success' : 'yellow'}>
            {completion}% Complete
          </Badge>
          <Button variant="primary" onClick={handleSave} loading={saving}>
            <Save className="w-4 h-4" />
            Save Profile
          </Button>
        </div>
      </div>

      {/* Stepper Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {STEPS.map((s, idx) => {
          const Icon = s.icon;
          const active = idx === stepIndex;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setStepIndex(idx)}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                active
                  ? 'bg-[#2555E8] text-white border-[#2555E8] shadow-sm'
                  : 'bg-white text-[#475569] border-[#E2E8F0] hover:border-[#2555E8]/40 hover:text-[#172554]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{s.label}</span>
            </button>
          );
        })}
      </div>

      {/* Step Form Card */}
      <Card className="p-6 sm:p-8">
        <form onSubmit={handleSave} className="space-y-6">
          {/* Step 0: Personal Information */}
          {stepIndex === 0 && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold text-[#172554]">Personal Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  id="profile-name"
                  label="Full Name"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  error={errors.name}
                />
                <Input
                  id="profile-email"
                  label="Email Address"
                  value={form.email}
                  disabled
                  helperText="Email is tied to your account login."
                />
                <Input
                  id="profile-college"
                  label="College / University"
                  placeholder="e.g. NIT Surat / Pune Institute of Computer Technology"
                  value={form.college}
                  onChange={(e) => setForm((p) => ({ ...p, college: e.target.value }))}
                />
                <Input
                  id="profile-location"
                  label="Location (City, Country)"
                  placeholder="e.g. Bengaluru, India"
                  value={form.location}
                  onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                />
              </div>
            </div>
          )}

          {/* Step 1: Education */}
          {stepIndex === 1 && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold text-[#172554]">Education</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  id="profile-degree"
                  label="Degree"
                  placeholder="e.g. B.Tech / B.E. / B.Sc CS"
                  value={form.degree}
                  onChange={(e) => setForm((p) => ({ ...p, degree: e.target.value }))}
                />
                <Input
                  id="profile-branch"
                  label="Branch / Specialization"
                  placeholder="e.g. Computer Science & Engineering"
                  value={form.branch}
                  onChange={(e) => setForm((p) => ({ ...p, branch: e.target.value }))}
                />
                <Input
                  id="profile-semester"
                  label="Current Semester"
                  type="number"
                  min={1}
                  max={12}
                  placeholder="e.g. 5"
                  value={form.semester}
                  onChange={(e) => setForm((p) => ({ ...p, semester: e.target.value }))}
                  error={errors.semester}
                />
                <Input
                  id="profile-grad-year"
                  label="Graduation Year"
                  type="number"
                  min={2020}
                  max={2035}
                  placeholder="e.g. 2027"
                  value={form.graduationYear}
                  onChange={(e) => setForm((p) => ({ ...p, graduationYear: e.target.value }))}
                  error={errors.graduationYear}
                />
              </div>
              <TagInput
                label="Relevant Subjects Studied"
                placeholder="e.g. Data Structures, DBMS, Operating Systems (press Enter)"
                values={form.relevantSubjects}
                onChange={(val) => setForm((p) => ({ ...p, relevantSubjects: val }))}
              />
            </div>
          )}

          {/* Step 2: Technical Knowledge */}
          {stepIndex === 2 && (
            <div className="space-y-6">
              <h2 className="text-lg font-bold text-[#172554]">Technical Knowledge</h2>
              <TagInput
                label="Programming Languages"
                placeholder="e.g. Python, JavaScript, C++, Java"
                values={form.programmingLanguages}
                onChange={(val) => setForm((p) => ({ ...p, programmingLanguages: val }))}
              />

              {/* Technical Skills with Proficiency */}
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-[#172554]">
                  Technical Skills &amp; Proficiency
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <div className="sm:col-span-6">
                    <Input
                      placeholder="e.g. React, SQL, Docker, REST APIs"
                      value={newSkill.name}
                      onChange={(e) => setNewSkill((s) => ({ ...s, name: e.target.value }))}
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <Dropdown
                      options={PROFICIENCY_OPTIONS}
                      value={newSkill.proficiency}
                      onChange={(val) => setNewSkill((s) => ({ ...s, proficiency: val }))}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Button type="button" variant="secondary" onClick={addSkill} className="w-full">
                      <Plus className="w-4 h-4" />
                      Add
                    </Button>
                  </div>
                </div>
                {form.skills.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {form.skills.map((skill) => (
                      <span
                        key={skill.name}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F6F8FF] border border-[#E2E8F0] text-xs font-semibold text-[#172554]"
                      >
                        {skill.name}
                        <span className="px-1.5 py-0.5 rounded-md bg-[#FFD84D]/45 text-[10px] capitalize">
                          {skill.proficiency}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              skills: p.skills.filter((s) => s.name !== skill.name),
                            }))
                          }
                          aria-label={`Remove ${skill.name}`}
                          className="text-[#64748B] hover:text-rose-600 cursor-pointer"
                        >
                          &times;
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <TagInput
                label="Development Domains"
                placeholder="e.g. Web Development, Backend Systems, AI/ML"
                values={form.developmentDomains}
                onChange={(val) => setForm((p) => ({ ...p, developmentDomains: val }))}
              />
              <TagInput
                label="Tools and Technologies"
                placeholder="e.g. Git, GitHub, VS Code, Postman, Linux"
                values={form.toolsAndTechnologies}
                onChange={(val) => setForm((p) => ({ ...p, toolsAndTechnologies: val }))}
              />
            </div>
          )}

          {/* Step 3: Interests */}
          {stepIndex === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-bold text-[#172554]">Areas of Interest</h2>
                <p className="text-sm text-[#64748B] mt-1">
                  Select all Computer Science domains you are interested in exploring.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {INTEREST_OPTIONS.map((item) => {
                  const selected = form.interests.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleInterest(item)}
                      className={`p-4 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#2555E8]/8 border-[#2555E8] text-[#172554]'
                          : 'bg-white border-[#E2E8F0] text-[#475569] hover:border-[#2555E8]/40'
                      }`}
                    >
                      <span className="text-sm font-semibold">{item}</span>
                      <span
                        className={`w-5 h-5 rounded-full border flex items-center justify-center text-xs ${
                          selected
                            ? 'bg-[#2555E8] border-[#2555E8] text-white'
                            : 'border-[#CBD5E1]'
                        }`}
                      >
                        {selected ? '✓' : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 4: Experience */}
          {stepIndex === 4 && (
            <div className="space-y-8">
              {/* Projects (Academic & Personal) */}
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-[#172554]">
                  Academic &amp; Personal Projects
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#F6F8FF] p-4 rounded-2xl border border-[#E2E8F0]">
                  <Input
                    placeholder="Project title"
                    value={newProject.title}
                    onChange={(e) => setNewProject((p) => ({ ...p, title: e.target.value }))}
                  />
                  <Dropdown
                    options={[
                      { label: 'Academic Project', value: 'academic' },
                      { label: 'Personal Project', value: 'personal' },
                    ]}
                    value={newProject.projectType}
                    onChange={(val) => setNewProject((p) => ({ ...p, projectType: val }))}
                  />
                  <Input
                    placeholder="Tech stack (comma-separated, e.g. React, Node.js)"
                    value={newProject.techStackText}
                    onChange={(e) =>
                      setNewProject((p) => ({ ...p, techStackText: e.target.value }))
                    }
                  />
                  <Input
                    placeholder="GitHub / Demo URL (optional)"
                    value={newProject.repoUrl}
                    onChange={(e) => setNewProject((p) => ({ ...p, repoUrl: e.target.value }))}
                  />
                  <div className="sm:col-span-2">
                    <Input
                      placeholder="Short description of what you built"
                      value={newProject.description}
                      onChange={(e) =>
                        setNewProject((p) => ({ ...p, description: e.target.value }))
                      }
                    />
                  </div>
                  <div className="sm:col-span-2 flex justify-end">
                    <Button type="button" variant="secondary" size="sm" onClick={addProject}>
                      <Plus className="w-4 h-4" />
                      Add Project
                    </Button>
                  </div>
                </div>

                {form.projects.length > 0 && (
                  <div className="space-y-2.5">
                    {form.projects.map((proj, i) => (
                      <div
                        key={`${proj.title}-${i}`}
                        className="p-4 rounded-2xl border border-[#E2E8F0] flex items-start justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-bold text-[#172554]">{proj.title}</p>
                            <Badge variant="blue">{proj.projectType}</Badge>
                          </div>
                          {proj.description && (
                            <p className="text-xs text-[#64748B] mt-1">{proj.description}</p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              projects: p.projects.filter((_, idx) => idx !== i),
                            }))
                          }
                          aria-label="Remove project"
                          className="text-[#64748B] hover:text-rose-600 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Internships */}
              <div className="space-y-4">
                <h3 className="text-base font-bold text-[#172554]">Internships</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#F6F8FF] p-4 rounded-2xl border border-[#E2E8F0]">
                  <Input
                    placeholder="Company name"
                    value={newInternship.company}
                    onChange={(e) =>
                      setNewInternship((p) => ({ ...p, company: e.target.value }))
                    }
                  />
                  <Input
                    placeholder="Role (e.g. SWE Intern)"
                    value={newInternship.role}
                    onChange={(e) => setNewInternship((p) => ({ ...p, role: e.target.value }))}
                  />
                  <Input
                    placeholder="Duration (e.g. May - Jul 2025)"
                    value={newInternship.duration}
                    onChange={(e) =>
                      setNewInternship((p) => ({ ...p, duration: e.target.value }))
                    }
                  />
                  <div className="sm:col-span-3 flex justify-end">
                    <Button type="button" variant="secondary" size="sm" onClick={addInternship}>
                      <Plus className="w-4 h-4" />
                      Add Internship
                    </Button>
                  </div>
                </div>
                {form.internships.map((intern, i) => (
                  <div
                    key={`${intern.company}-${i}`}
                    className="p-3.5 rounded-xl border border-[#E2E8F0] flex items-center justify-between"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#172554]">
                        {intern.role} — {intern.company}
                      </p>
                      {intern.duration && (
                        <p className="text-xs text-[#64748B]">{intern.duration}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          internships: p.internships.filter((_, idx) => idx !== i),
                        }))
                      }
                      className="text-[#64748B] hover:text-rose-600 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Certifications */}
              <div className="space-y-4">
                <h3 className="text-base font-bold text-[#172554]">Certifications</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#F6F8FF] p-4 rounded-2xl border border-[#E2E8F0]">
                  <Input
                    placeholder="Certification name"
                    value={newCert.name}
                    onChange={(e) => setNewCert((p) => ({ ...p, name: e.target.value }))}
                  />
                  <Input
                    placeholder="Issuer (e.g. AWS, Coursera)"
                    value={newCert.issuer}
                    onChange={(e) => setNewCert((p) => ({ ...p, issuer: e.target.value }))}
                  />
                  <Input
                    placeholder="Year (e.g. 2025)"
                    value={newCert.year}
                    onChange={(e) => setNewCert((p) => ({ ...p, year: e.target.value }))}
                  />
                  <div className="sm:col-span-3 flex justify-end">
                    <Button type="button" variant="secondary" size="sm" onClick={addCert}>
                      <Plus className="w-4 h-4" />
                      Add Certification
                    </Button>
                  </div>
                </div>
                {form.certifications.map((cert, i) => (
                  <div
                    key={`${cert.name}-${i}`}
                    className="p-3.5 rounded-xl border border-[#E2E8F0] flex items-center justify-between"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#172554]">{cert.name}</p>
                      <p className="text-xs text-[#64748B]">
                        {[cert.issuer, cert.year].filter(Boolean).join(' • ')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          certifications: p.certifications.filter((_, idx) => idx !== i),
                        }))
                      }
                      className="text-[#64748B] hover:text-rose-600 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 5: Career Goals */}
          {stepIndex === 5 && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold text-[#172554]">Career Goals</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Dropdown
                  label="Desired Career"
                  options={CAREER_OPTIONS}
                  value={form.desiredCareer}
                  onChange={(val) => setForm((p) => ({ ...p, desiredCareer: val }))}
                  placeholder="Select target career role"
                />
                <Input
                  id="profile-pref-tech"
                  label="Preferred Technology Stack"
                  placeholder="e.g. MERN Stack, Python + PyTorch, Java + Spring Boot"
                  value={form.preferredTechnology}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, preferredTechnology: e.target.value }))
                  }
                />
                <Input
                  id="profile-study-hours"
                  label="Available Study Hours per Day"
                  type="number"
                  step="0.5"
                  min={0.5}
                  max={16}
                  value={form.preferredStudyHours}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, preferredStudyHours: e.target.value }))
                  }
                  error={errors.preferredStudyHours}
                />
              </div>
            </div>
          )}

          {/* Step Footer Navigation */}
          <div className="pt-6 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
            <Button
              type="button"
              variant="secondary"
              disabled={stepIndex === 0}
              onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </Button>

            <div className="flex items-center gap-3">
              {stepIndex < STEPS.length - 1 ? (
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => setStepIndex((i) => Math.min(STEPS.length - 1, i + 1))}
                >
                  Next Section
                  <ChevronRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button type="submit" variant="primary" loading={saving}>
                  <Save className="w-4 h-4" />
                  Save All Changes
                </Button>
              )}
            </div>
          </div>
        </form>
      </Card>
    </div>
  );
}
