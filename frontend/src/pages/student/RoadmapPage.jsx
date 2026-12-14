import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Map,
  Sparkles,
  CheckCircle2,
  Clock,
  ExternalLink,
  FolderGit2,
  BookOpen,
  AlertCircle,
  Send,
  Layers,
  ChevronRight,
  ChevronLeft,
  Target,
  Search,
  ArrowUpRight,
  PlayCircle,
  FileText,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardSkeleton,
  Dropdown,
  EmptyState,
  Input,
} from '../../components/ui';
import { RoadmapOverviewRoad } from '../../components/roadmap/RoadmapOverviewRoad';
import { studentService } from '../../services/studentService';
import { useToast } from '../../context/ToastContext';

const STATUS_OPTIONS = [
  { label: 'Not Started', value: 'not_started' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Completed', value: 'completed' },
  { label: 'Needs Revision', value: 'needs_revision' },
];

const STATUS_BADGE = {
  not_started: 'neutral',
  in_progress: 'blue',
  completed: 'success',
  needs_revision: 'yellow',
};

const PRIORITY_BADGE = {
  high: 'yellow',
  medium: 'blue',
  low: 'neutral',
};

export function RoadmapPage() {
  const toast = useToast();
  const shouldReduceMotion = useReducedMotion();

  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const [careers, setCareers] = useState([]);
  const [selectedCareerId, setSelectedCareerId] = useState('');
  const [roadmap, setRoadmap] = useState(null);
  const [selectedTaskId, setSelectedTaskId] = useState('');
  const [taskFilter, setTaskFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [mapCollapsed, setMapCollapsed] = useState(false);
  const [submissionDrafts, setSubmissionDrafts] = useState({});
  const [updatingTaskId, setUpdatingTaskId] = useState('');

  const syncDraftsAndSelection = (rm) => {
    if (!rm?.tasks?.length) {
      setSelectedTaskId('');
      return;
    }

    const drafts = {};
    rm.tasks.forEach((task) => {
      drafts[task._id] = task.practiceAssignment?.submissionUrl || '';
    });
    setSubmissionDrafts(drafts);

    const firstActive =
      rm.tasks.find((t) => t.status === 'in_progress') ||
      rm.tasks.find((t) => t.status !== 'completed') ||
      rm.tasks[0];

    setSelectedTaskId((prev) =>
      prev && rm.tasks.some((t) => t._id === prev) ? prev : firstActive._id
    );
  };

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [careersRes, currentRes, profileRes] = await Promise.all([
        studentService.getCareers(),
        studentService.getCurrentRoadmap(),
        studentService.getProfile(),
      ]);

      const careerList = careersRes.data?.careers || [];
      setCareers(careerList);

      const currentRm = currentRes.data?.roadmap || null;
      setRoadmap(currentRm);
      syncDraftsAndSelection(currentRm);

      const defaultCareer =
        currentRm?.careerId ||
        profileRes.data?.profile?.desiredCareerId ||
        careerList[0]?._id ||
        '';
      setSelectedCareerId(defaultCareer);
    } catch (err) {
      setError(err.message || 'Failed to load learning roadmap');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleGenerate = async () => {
    if (!selectedCareerId) {
      toast.error('Please select a target career first');
      return;
    }

    setGenerating(true);
    try {
      const res = await studentService.generateRoadmap(selectedCareerId);
      const newRm = res.data?.roadmap;
      setRoadmap(newRm);
      syncDraftsAndSelection(newRm);

      toast.success(res.message || 'Personalized roadmap generated');
    } catch (err) {
      toast.error(err.message || 'Failed to generate roadmap');
    } finally {
      setGenerating(false);
    }
  };

  const handleTaskStatus = async (taskId, status) => {
    if (!roadmap?._id) return;
    setUpdatingTaskId(taskId);
    try {
      const res = await studentService.updateRoadmapTask(roadmap._id, taskId, {
        status,
      });
      setRoadmap(res.data?.roadmap);
      toast.success('Milestone status updated');
    } catch (err) {
      toast.error(err.message || 'Failed to update task');
    } finally {
      setUpdatingTaskId('');
    }
  };

  const handleProjectSubmit = async (taskId) => {
    if (!roadmap?._id) return;
    const url = (submissionDrafts[taskId] || '').trim();
    if (!url) {
      toast.error('Enter a GitHub or project URL before submitting');
      return;
    }

    setUpdatingTaskId(taskId);
    try {
      const res = await studentService.updateRoadmapTask(roadmap._id, taskId, {
        submissionUrl: url,
      });
      setRoadmap(res.data?.roadmap);
      toast.success('Project URL saved');
    } catch (err) {
      toast.error(err.message || 'Failed to save project URL');
    } finally {
      setUpdatingTaskId('');
    }
  };

  const tasks = roadmap?.tasks || [];

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'completed').length;
    const active = tasks.filter((t) => t.status === 'in_progress').length;
    const withProject = tasks.filter((t) => Boolean(t.practiceAssignment));
    const submittedProjects = withProject.filter((t) =>
      Boolean(t.practiceAssignment?.submissionUrl)
    ).length;
    const pct = total ? Math.round((completed / total) * 100) : 0;

    return {
      total,
      completed,
      active,
      todoCount: total - completed,
      totalProjects: withProject.length,
      submittedProjects,
      pct,
    };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((t) => {
      if (taskFilter === 'completed' && t.status !== 'completed') return false;
      if (taskFilter === 'active' && t.status === 'completed') return false;
      if (!q) return true;
      return (
        t.title?.toLowerCase().includes(q) ||
        t.relatedSkill?.toLowerCase().includes(q) ||
        t.relatedTopicTitle?.toLowerCase().includes(q)
      );
    });
  }, [tasks, taskFilter, searchQuery]);

  const selectedTaskIndex = tasks.findIndex((t) => t._id === selectedTaskId);
  const selectedTask =
    selectedTaskIndex >= 0 ? tasks[selectedTaskIndex] : tasks[0] || null;

  const handleStepNav = (delta) => {
    if (!tasks.length || selectedTaskIndex < 0) return;
    const nextIdx = selectedTaskIndex + delta;
    if (nextIdx >= 0 && nextIdx < tasks.length) {
      setSelectedTaskId(tasks[nextIdx]._id);
    }
  };

  const careerOptions = careers.map((c) => ({
    label: c.title,
    value: c._id,
  }));

  if (loading) {
    return (
      <div className="space-y-5">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* SaaS Command Header */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 sm:p-6">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#2555E8]/10 text-[#2555E8] text-xs font-semibold">
              <Map className="w-3.5 h-3.5" />
              Career Learning Workspace
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-[#172554] font-heading tracking-tight">
              My Learning Roadmap
            </h1>
            <p className="mt-1 text-sm text-[#64748B] max-w-2xl">
              Adaptive milestone sequence tailored to your skill gaps, target career, and practical project goals.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-end gap-3">
            <div className="w-full sm:w-52">
              <Dropdown
                label="Target Career"
                options={careerOptions}
                value={selectedCareerId}
                onChange={(e) => setSelectedCareerId(e.target.value)}
              />
            </div>

            <Button
              onClick={handleGenerate}
              isLoading={generating}
              className="sm:mb-[1px]"
            >
              <Sparkles className="w-4 h-4" />
              {roadmap ? 'Regenerate Roadmap' : 'Generate Roadmap'}
            </Button>
          </div>
        </div>
      </div>

      {error && (
        <Card className="border-red-200 bg-red-50/70">
          <div className="flex items-center gap-2 text-red-700 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        </Card>
      )}

      {!roadmap ? (
        <EmptyState
          icon={Map}
          title="No personalized roadmap yet"
          description="Select your target career above and click Generate Roadmap to build an adaptive step-by-step learning journey."
          action={
            <Button onClick={handleGenerate} isLoading={generating}>
              <Sparkles className="w-4 h-4" />
              Generate My Roadmap
            </Button>
          }
        />
      ) : (
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="space-y-5"
        >
          {/* Interactive Winding-Road Overview Canvas */}
          <RoadmapOverviewRoad
            roadmap={roadmap}
            selectedTaskId={selectedTask?._id || ''}
            onSelectTask={(id) => {
              setSelectedTaskId(id);
              setTaskFilter('all');
              setSearchQuery('');
            }}
            collapsed={mapCollapsed}
            onToggleCollapse={() => setMapCollapsed((v) => !v)}
          />

          {/* Pro Master-Detail Split Workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Pane: Searchable & Filterable Milestone List */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
              <div className="p-4 border-b border-slate-100 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-[#2555E8]/10 text-[#2555E8] flex items-center justify-center">
                      <Layers className="w-4 h-4" />
                    </span>
                    <h2 className="text-sm font-bold text-[#172554]">
                      Roadmap Milestones
                    </h2>
                  </div>
                  <span className="text-[11px] font-semibold text-[#475569] bg-[#F6F8FF] border border-slate-200/80 px-2.5 py-0.5 rounded-full tabular-nums">
                    {filteredTasks.length} shown
                  </span>
                </div>

                {/* Search Input */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter by step, skill, or topic..."
                    className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-[#F8FAFF] text-[#172033] placeholder:text-[#64748B] focus:outline-none focus:border-[#2555E8] focus:bg-white transition-colors"
                  />
                </div>

                {/* Segmented Tabs */}
                <div className="grid grid-cols-3 p-1 rounded-xl bg-[#F6F8FF] border border-slate-200/70 text-xs font-semibold">
                  {[
                    { id: 'all', label: `All (${stats.total})` },
                    { id: 'active', label: `Active (${stats.todoCount})` },
                    { id: 'completed', label: `Done (${stats.completed})` },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setTaskFilter(tab.id)}
                      className={`py-1.5 px-2 rounded-lg transition-colors text-center ${
                        taskFilter === tab.id
                          ? 'bg-white text-[#2555E8] shadow-xs'
                          : 'text-[#64748B] hover:text-[#172033]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="divide-y divide-slate-100 max-h-[680px] overflow-y-auto">
                {filteredTasks.length === 0 ? (
                  <div className="p-8 text-center text-xs text-[#64748B]">
                    No milestones match your search or filter.
                  </div>
                ) : (
                  filteredTasks.map((task) => {
                    const realIdx = tasks.findIndex((t) => t._id === task._id);
                    const isSelected = selectedTask?._id === task._id;
                    const isCompleted = task.status === 'completed';

                    return (
                      <button
                        key={task._id}
                        type="button"
                        onClick={() => setSelectedTaskId(task._id)}
                        className={`w-full text-left px-4 py-3.5 transition-all flex items-start gap-3 cursor-pointer ${
                          isSelected
                            ? 'bg-gradient-to-r from-[#EEF3FF] to-[#F8FAFF] border-l-[3px] border-l-[#2555E8]'
                            : 'hover:bg-slate-50/80 border-l-[3px] border-l-transparent'
                        }`}
                      >
                        <div
                          className={`mt-0.5 w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
                            isCompleted
                              ? 'bg-emerald-500 text-white shadow-xs'
                              : task.status === 'in_progress'
                              ? 'bg-[#2555E8] text-white ring-4 ring-[#2555E8]/15'
                              : task.status === 'needs_revision'
                              ? 'bg-[#FFD84D] text-[#172554]'
                              : 'bg-slate-100 text-[#64748B]'
                          }`}
                        >
                          {isCompleted ? (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          ) : (
                            realIdx + 1
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p
                              className={`text-xs sm:text-sm font-semibold truncate ${
                                isSelected ? 'text-[#172554]' : 'text-[#172033]'
                              }`}
                            >
                              {task.title}
                            </p>
                            <ChevronRight
                              className={`w-4 h-4 shrink-0 transition-transform ${
                                isSelected
                                  ? 'text-[#2555E8] translate-x-0.5'
                                  : 'text-slate-300'
                              }`}
                            />
                          </div>

                          <div className="mt-2 flex flex-wrap items-center gap-1.5">
                            <Badge variant={STATUS_BADGE[task.status] || 'neutral'}>
                              {task.status === 'in_progress'
                                ? 'In Progress'
                                : task.status === 'not_started'
                                ? 'Not Started'
                                : task.status === 'needs_revision'
                                ? 'Needs Revision'
                                : 'Completed'}
                            </Badge>
                            {task.relatedSkill && (
                              <span className="text-[11px] font-medium text-[#2555E8] bg-[#2555E8]/8 px-2 py-0.5 rounded-md">
                                {task.relatedSkill}
                              </span>
                            )}
                            {task.practiceAssignment && (
                              <span
                                title="Includes practical project"
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#475569] bg-slate-100 px-1.5 py-0.5 rounded-md"
                              >
                                <FolderGit2 className="w-3 h-3" />
                                Project
                              </span>
                            )}
                            {task.estimatedDuration && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#64748B] ml-auto">
                                <Clock className="w-3 h-3 text-[#94A3B8]" />
                                {task.estimatedDuration}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right Pane: Focused Milestone Detail Workspace */}
            <div className="lg:col-span-7 lg:sticky lg:top-6">
              {selectedTask ? (
                <Card className="overflow-hidden border-slate-200/90 shadow-sm rounded-2xl">
                  {/* Top Bar with Step Nav & Status */}
                  <div className="p-5 sm:px-6 sm:py-5 bg-gradient-to-r from-[#F6F8FF] via-white to-white border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-[#172554] text-[#FFD84D]">
                          Step {selectedTaskIndex + 1} of {tasks.length}
                        </span>
                        <Badge variant={PRIORITY_BADGE[selectedTask.priority] || 'neutral'}>
                          {selectedTask.priority} priority
                        </Badge>
                        {selectedTask.difficulty && (
                          <Badge variant="neutral">{selectedTask.difficulty}</Badge>
                        )}
                        {selectedTask.estimatedDuration && (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B] bg-white border border-slate-200/80 px-2 py-0.5 rounded-full">
                            <Clock className="w-3.5 h-3.5 text-[#2555E8]" />
                            {selectedTask.estimatedDuration}
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg sm:text-xl font-extrabold text-[#172554] font-heading tracking-tight">
                        {selectedTask.title}
                      </h3>
                    </div>

                    <div className="w-full sm:w-44 shrink-0">
                      <Dropdown
                        label="Milestone Status"
                        options={STATUS_OPTIONS}
                        value={selectedTask.status}
                        disabled={updatingTaskId === selectedTask._id}
                        onChange={(e) =>
                          handleTaskStatus(selectedTask._id, e.target.value)
                        }
                      />
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 space-y-5">
                  {/* Description & Objective */}
                  <div className="space-y-3.5">
                    <p className="text-sm text-[#334155] leading-relaxed">
                      {selectedTask.description}
                    </p>

                    {selectedTask.learningObjective && (
                      <div className="flex items-start gap-3 p-4 rounded-xl bg-[#F6F8FF]/80 border border-[#2555E8]/15 border-l-[3px] border-l-[#2555E8]">
                        <div className="w-7 h-7 rounded-lg bg-[#2555E8]/10 text-[#2555E8] flex items-center justify-center shrink-0 mt-0.5">
                          <Target className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-[#172554]">
                            Learning Objective
                          </div>
                          <p className="mt-0.5 text-xs sm:text-sm text-[#475569] leading-relaxed">
                            {selectedTask.learningObjective}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Linked Learning Hub Topic Card + Primary Completion CTA */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
                    {selectedTask.relatedTopicId ? (
                      <Link
                        to={`/app/learning/topic/${selectedTask.relatedTopicId}`}
                        className="min-w-0 flex-1 flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-white border border-slate-200 hover:border-[#2555E8] hover:bg-[#F6F8FF]/70 hover:shadow-xs transition-all group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-[#2555E8]/10 text-[#2555E8] flex items-center justify-center shrink-0">
                            <BookOpen className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[11px] font-medium text-[#64748B]">
                              Study in CS Learning Hub
                            </div>
                            <div className="text-xs sm:text-sm font-bold text-[#172033] group-hover:text-[#2555E8] transition-colors truncate">
                              {selectedTask.relatedTopicTitle || 'Open Linked Topic'}
                            </div>
                          </div>
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-[#64748B] group-hover:text-[#2555E8] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                      </Link>
                    ) : (
                      <div />
                    )}

                    {selectedTask.status !== 'completed' ? (
                      <Button
                        size="md"
                        isLoading={updatingTaskId === selectedTask._id}
                        onClick={() =>
                          handleTaskStatus(selectedTask._id, 'completed')
                        }
                        className="shrink-0 shadow-xs"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Mark Completed
                      </Button>
                    ) : (
                      <span className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-4 py-2.5 rounded-xl shrink-0">
                        <CheckCircle2 className="w-4 h-4" />
                        Completed
                      </span>
                    )}
                  </div>

                  {/* Curated Learning Resources */}
                  {selectedTask.learningResources?.length > 0 && (
                    <div className="pt-1">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] mb-2.5">
                        Curated Resources
                      </p>
                      <div
                        className={`grid grid-cols-1 gap-2.5 ${
                          selectedTask.learningResources.length > 1 ? 'sm:grid-cols-2' : ''
                        }`}
                      >
                        {selectedTask.learningResources.map((res, rIdx) => {
                          const isVideo =
                            res.resourceType === 'video' ||
                            res.resourceType === 'youtube_playlist' ||
                            /youtube\.com|youtu\.be/i.test(res.url || '');
                          return (
                            <a
                              key={rIdx}
                              href={res.url}
                              target="_blank"
                              rel="noreferrer"
                              className={`group flex items-center justify-between gap-3 p-3.5 rounded-xl bg-white border transition-all ${
                                isVideo
                                  ? 'border-rose-200/80 hover:border-rose-400 hover:bg-rose-50/40'
                                  : 'border-slate-200 hover:border-[#2555E8] hover:bg-[#F6F8FF]/60'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span
                                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                    isVideo
                                      ? 'bg-rose-50 text-rose-600'
                                      : 'bg-[#2555E8]/8 text-[#2555E8]'
                                  }`}
                                >
                                  {isVideo ? (
                                    <PlayCircle className="w-4 h-4" />
                                  ) : (
                                    <FileText className="w-4 h-4" />
                                  )}
                                </span>
                                <div className="min-w-0">
                                  <p className="text-xs sm:text-sm font-semibold text-[#172033] group-hover:text-[#2555E8] transition-colors truncate">
                                    {res.title}
                                  </p>
                                  <p className="text-[11px] text-[#64748B] truncate mt-0.5">
                                    {res.provider} • {isVideo ? 'YouTube Video' : res.resourceType}
                                  </p>
                                </div>
                              </div>
                              <span
                                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                                  isVideo
                                    ? 'bg-rose-50 text-rose-600 group-hover:bg-rose-600 group-hover:text-white'
                                    : 'bg-[#2555E8]/8 text-[#2555E8] group-hover:bg-[#2555E8] group-hover:text-white'
                                }`}
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </span>
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Practical Project Assignment */}
                  {selectedTask.practiceAssignment && (
                    <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-b from-[#F8FAFF] to-white border border-[#DCE4FF] space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-xl bg-[#2555E8]/10 text-[#2555E8] flex items-center justify-center shrink-0">
                            <FolderGit2 className="w-4 h-4" />
                          </div>
                          <span className="text-sm font-bold text-[#172554] truncate">
                            Project: {selectedTask.practiceAssignment.title}
                          </span>
                        </div>
                        <Badge
                          variant={
                            selectedTask.practiceAssignment.submissionUrl
                              ? 'success'
                              : 'neutral'
                          }
                        >
                          {selectedTask.practiceAssignment.submissionUrl
                            ? 'Submitted'
                            : 'Pending'}
                        </Badge>
                      </div>

                      <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                        {selectedTask.practiceAssignment.objective ||
                          selectedTask.practiceAssignment.description}
                      </p>

                      {selectedTask.practiceAssignment.requiredTechnologies?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {selectedTask.practiceAssignment.requiredTechnologies.map(
                            (tech) => (
                              <Badge key={tech} variant="blue">
                                {tech}
                              </Badge>
                            )
                          )}
                        </div>
                      )}

                      {selectedTask.practiceAssignment.expectedDeliverable && (
                        <p className="text-xs text-[#172033]">
                          <strong>Deliverable:</strong>{' '}
                          {selectedTask.practiceAssignment.expectedDeliverable}
                        </p>
                      )}

                      {selectedTask.practiceAssignment.evaluationCriteria?.length > 0 && (
                        <p className="text-xs text-[#64748B]">
                          <strong>Evaluation:</strong>{' '}
                          {selectedTask.practiceAssignment.evaluationCriteria.join(' • ')}
                        </p>
                      )}

                      <div className="flex flex-col sm:flex-row gap-2 pt-1">
                        <div className="flex-1">
                          <Input
                            placeholder="https://github.com/username/project-repo"
                            value={submissionDrafts[selectedTask._id] || ''}
                            onChange={(e) =>
                              setSubmissionDrafts((prev) => ({
                                ...prev,
                                [selectedTask._id]: e.target.value,
                              }))
                            }
                          />
                        </div>
                        <Button
                          variant="secondary"
                          size="sm"
                          isLoading={updatingTaskId === selectedTask._id}
                          onClick={() => handleProjectSubmit(selectedTask._id)}
                        >
                          <Send className="w-3.5 h-3.5" />
                          Submit URL
                        </Button>
                      </div>

                      {selectedTask.practiceAssignment.submissionUrl && (
                        <p className="text-xs text-emerald-700 flex items-center gap-1.5 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <a
                            href={selectedTask.practiceAssignment.submissionUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="underline hover:text-[#2555E8] truncate"
                          >
                            {selectedTask.practiceAssignment.submissionUrl}
                          </a>
                        </p>
                      )}
                    </div>
                  )}

                  {/* Footer Previous / Next Step Navigation */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      disabled={selectedTaskIndex <= 0}
                      onClick={() => handleStepNav(-1)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#64748B] hover:text-[#172033] hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Previous Step
                    </button>

                    <span className="text-xs font-medium text-[#64748B] tabular-nums">
                      {selectedTaskIndex + 1} / {tasks.length}
                    </span>

                    <button
                      type="button"
                      disabled={selectedTaskIndex >= tasks.length - 1}
                      onClick={() => handleStepNav(1)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#2555E8] hover:bg-[#2555E8]/8 disabled:opacity-40 disabled:pointer-events-none transition-colors"
                    >
                      Next Step
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                  </div>
                </Card>
              ) : (
                <Card className="p-8 text-center text-sm text-[#64748B]">
                  Select a milestone from the road or list to view details.
                </Card>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
