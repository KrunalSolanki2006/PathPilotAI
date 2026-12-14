import { useMemo, useState } from 'react';
import {
  Play,
  Sparkles,
  Briefcase,
  UserCheck,
  Code2,
  BookOpen,
  MessageSquare,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { Badge, Button, Card, Dropdown, Input } from '../ui';
import { FullScreenInterviewRoom } from './FullScreenInterviewRoom';
import { InterviewReportView } from './InterviewReportView';
import { studentService } from '../../services/studentService';
import { useToast } from '../../context/ToastContext';

const INTERVIEW_TYPES = [
  {
    id: 'technical',
    label: 'Technical Interview',
    desc: 'Architecture, fundamentals, debugging & project deep-dive',
    icon: Briefcase,
  },
  {
    id: 'hr',
    label: 'HR Interview',
    desc: 'Background, motivation, cultural fit & situational judgment',
    icon: UserCheck,
  },
  {
    id: 'behavioural',
    label: 'Behavioural Interview',
    desc: 'STAR framework: teamwork, leadership, conflict & ownership',
    icon: MessageSquare,
  },
  {
    id: 'subject',
    label: 'Subject-Based Interview',
    desc: 'Deep-dive into DBMS, OS, Networks, OOP & core CS',
    icon: BookOpen,
  },
  {
    id: 'dsa',
    label: 'DSA & Coding Interview',
    desc: 'Data structures, algorithms, complexity & problem solving',
    icon: Code2,
  },
];

const ROLES_BY_TYPE = {
  technical: [
    'Frontend Developer',
    'Backend Developer',
    'Full Stack Developer',
    'Software Engineer',
    'Python Developer',
    'Java Developer',
    'Data Analyst',
    'AI/ML Engineer',
    'Cloud/DevOps Engineer',
  ],
  hr: [
    'Software Engineer',
    'Frontend Developer',
    'Backend Developer',
    'Full Stack Developer',
    'Data Analyst',
    'Graduate Engineer Trainee',
  ],
  behavioural: [
    'Software Engineer',
    'Full Stack Developer',
    'Backend Developer',
    'Frontend Developer',
    'Product / Engineering Intern',
  ],
  subject: [
    'Software Engineer',
    'Backend Developer',
    'Systems Engineer',
    'Database Engineer',
  ],
  dsa: [
    'Software Engineer',
    'Backend Developer',
    'Full Stack Developer',
    'Competitive / SDE-1 Candidate',
  ],
};

const EXPERIENCE_LEVELS = [
  { label: 'Fresher', value: 'fresher' },
  { label: '0–2 Years', value: '0-2_years' },
  { label: '2–5 Years', value: '2-5_years' },
  { label: '5+ Years', value: '5_plus_years' },
];

const DIFFICULTIES = [
  { label: 'Easy', value: 'easy' },
  { label: 'Medium', value: 'medium' },
  { label: 'Hard', value: 'hard' },
];

const DURATIONS = [
  { label: '10 Minutes', value: '10' },
  { label: '15 Minutes', value: '15' },
  { label: '30 Minutes', value: '30' },
  { label: '45 Minutes', value: '45' },
  { label: 'Custom Minutes (< 60)', value: 'custom' },
];

const SUBJECT_TOPICS = {
  DBMS: ['Normalization', 'SQL Queries & Joins', 'Transactions & ACID', 'Indexing & B-Trees'],
  'Operating Systems': ['Process Management', 'CPU Scheduling', 'Deadlocks', 'Memory & Paging'],
  'Computer Networks': ['OSI & TCP/IP', 'Routing & IP', 'Transport Layer (TCP/UDP)', 'HTTP & DNS'],
  OOP: ['Encapsulation', 'Inheritance', 'Polymorphism', 'Abstraction & SOLID'],
  'Software Engineering': ['SDLC & Agile', 'Testing & QA', 'System Architecture'],
};

const DSA_TOPICS = [
  'Arrays',
  'Strings',
  'Linked Lists',
  'Stacks & Queues',
  'Searching & Sorting',
  'Trees & Binary Trees',
  'Graphs',
  'Dynamic Programming',
  'Recursion & Backtracking',
];

const DSA_LANGUAGES = [
  { label: 'Python', value: 'Python' },
  { label: 'C++', value: 'C++' },
  { label: 'Java', value: 'Java' },
  { label: 'JavaScript', value: 'JavaScript' },
];

export function VoiceMockInterviewTab({
  onSessionFinished,
  completedInterviews = [],
  onOpenReport,
  onReturnDashboard,
}) {
  const toast = useToast();

  // Configuration state
  const [interviewType, setInterviewType] = useState('technical');
  const [careerTitle, setCareerTitle] = useState('Full Stack Developer');
  const [experienceLevel, setExperienceLevel] = useState('fresher');
  const [difficulty, setDifficulty] = useState('medium');
  const [durationMinutes, setDurationMinutes] = useState('15');
  const [customMinutes, setCustomMinutes] = useState('7');
  const [mode, setMode] = useState('voice');

  // Conditional config
  const [selectedSubject, setSelectedSubject] = useState('DBMS');
  const [selectedTopics, setSelectedTopics] = useState(['Normalization', 'Transactions & ACID']);
  const [technicalDepth, setTechnicalDepth] = useState('Applied');
  const [programmingLanguage, setProgrammingLanguage] = useState('Python');
  const [targetCompany, setTargetCompany] = useState('');

  // Active room / completed report state
  const [starting, setStarting] = useState(false);
  const [activeRoomData, setActiveRoomData] = useState(null);
  const [finishedReportData, setFinishedReportData] = useState(null);

  const roleOptions = useMemo(() => {
    const list = ROLES_BY_TYPE[interviewType] || ROLES_BY_TYPE.technical;
    return list.map((r) => ({ label: r, value: r }));
  }, [interviewType]);

  const handleTypeSelect = (typeId) => {
    setInterviewType(typeId);
    const validRoles = ROLES_BY_TYPE[typeId] || ROLES_BY_TYPE.technical;
    if (!validRoles.includes(careerTitle)) {
      setCareerTitle(validRoles[0]);
    }
    if (typeId === 'dsa') {
      setSelectedTopics(['Arrays', 'Trees & Binary Trees']);
    } else if (typeId === 'subject') {
      setSelectedSubject('DBMS');
      setSelectedTopics(['Normalization', 'SQL Queries & Joins']);
    }
  };

  const toggleTopic = (topic) => {
    setSelectedTopics((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
    );
  };

  const effectiveDuration =
    durationMinutes === 'custom'
      ? parseInt(customMinutes, 10)
      : Number(durationMinutes);

  const handleStart = async () => {
    if (
      durationMinutes === 'custom' &&
      (!Number.isInteger(effectiveDuration) ||
        effectiveDuration < 1 ||
        effectiveDuration >= 60)
    ) {
      toast.error('Please enter custom duration between 1 and 59 minutes (less than 60).');
      return;
    }

    setStarting(true);
    setFinishedReportData(null);
    try {
      const res = await studentService.startInterview({
        careerTitle,
        interviewType,
        experienceLevel,
        mode,
        difficulty,
        durationMinutes: effectiveDuration,
        selectedSubject: interviewType === 'subject' ? selectedSubject : '',
        selectedTopics:
          interviewType === 'subject' || interviewType === 'dsa' ? selectedTopics : [],
        technicalDepth: interviewType === 'subject' ? technicalDepth : '',
        programmingLanguage: interviewType === 'dsa' ? programmingLanguage : '',
        targetCompany:
          interviewType === 'hr' || interviewType === 'behavioural' ? targetCompany : '',
      });
      setActiveRoomData({
        session: res.data.session,
        currentQuestion: res.data.currentQuestion,
        tts: res.data.tts,
      });
    } catch (err) {
      toast.error(err.message || 'Unable to start mock interview.');
    } finally {
      setStarting(false);
    }
  };

  // Full-Screen Immersive Interview Room
  if (activeRoomData) {
    return (
      <FullScreenInterviewRoom
        initialSession={activeRoomData.session}
        initialQuestion={activeRoomData.currentQuestion}
        initialTts={activeRoomData.tts}
        onCompleted={(reportData) => {
          setActiveRoomData(null);
          setFinishedReportData(reportData);
          onSessionFinished?.();
        }}
      />
    );
  }

  // Dedicated Final Performance Report
  if (finishedReportData) {
    return (
      <InterviewReportView
        session={finishedReportData.session}
        responses={finishedReportData.responses}
        onRetake={() => setFinishedReportData(null)}
        onReturnDashboard={onReturnDashboard}
      />
    );
  }

  // Configuration Screen + History
  const subjectTopicList = SUBJECT_TOPICS[selectedSubject] || [];

  return (
    <div className="space-y-6">
      <Card className="p-6 sm:p-8 space-y-6">
        <div>
          <Badge variant="yellow" className="mb-2">
            <Sparkles className="w-3 h-3" />
            AI Voice Interview Simulation
          </Badge>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#172554]">
            Configure Your Mock Interview
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            Select your interview format, role, experience level, and focus topics. Starting opens a
            full-screen virtual interview room.
          </p>
        </div>

        {/* A. Interview Type Selector Cards */}
        <div className="space-y-2.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-[#64748B]">
            1. Select Interview Type
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {INTERVIEW_TYPES.map((type) => {
              const Icon = type.icon;
              const selected = interviewType === type.id;
              return (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => handleTypeSelect(type.id)}
                  className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                    selected
                      ? 'bg-[#2555E8]/8 border-[#2555E8] ring-2 ring-[#2555E8]/15'
                      : 'bg-[#F8FAFF] border-slate-200 hover:border-[#2555E8]/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                        selected
                          ? 'bg-[#2555E8] text-white'
                          : 'bg-white text-[#2555E8] border border-slate-200'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    {selected && <CheckCircle2 className="w-4 h-4 text-[#2555E8]" />}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#172554]">{type.label}</p>
                    <p className="text-[11px] text-[#64748B] mt-0.5 leading-snug">
                      {type.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* B-E. Role, Experience, Difficulty, Duration, Format */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Dropdown
            label="Target Job Role"
            options={roleOptions}
            value={careerTitle}
            onChange={setCareerTitle}
          />
          <Dropdown
            label="Experience Level"
            options={EXPERIENCE_LEVELS}
            value={experienceLevel}
            onChange={setExperienceLevel}
          />
          <Dropdown
            label="Difficulty"
            options={DIFFICULTIES}
            value={difficulty}
            onChange={setDifficulty}
          />
          <Dropdown
            label="Interview Duration"
            options={DURATIONS}
            value={durationMinutes}
            onChange={setDurationMinutes}
          />
          {durationMinutes === 'custom' && (
            <Input
              label="Custom Duration (1–59 mins)"
              type="number"
              min={1}
              max={59}
              placeholder="e.g. 3 or 7"
              value={customMinutes}
              onChange={(e) => {
                const val = e.target.value;
                if (val === '') {
                  setCustomMinutes('');
                  return;
                }
                const num = parseInt(val, 10);
                if (!Number.isNaN(num)) {
                  setCustomMinutes(String(Math.min(59, Math.max(1, num))));
                }
              }}
            />
          )}
          <Dropdown
            label="Interaction Format"
            options={[
              { label: 'AI Voice Interview (Mic + Voice)', value: 'voice' },
              { label: 'Text-Only Interview', value: 'text' },
            ]}
            value={mode}
            onChange={setMode}
          />
        </div>

        {/* F. Conditional Configuration */}
        {interviewType === 'subject' && (
          <div className="p-4 sm:p-5 rounded-2xl bg-[#F6F8FF] border border-slate-200 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Dropdown
                label="Select CS Subject"
                options={Object.keys(SUBJECT_TOPICS).map((s) => ({ label: s, value: s }))}
                value={selectedSubject}
                onChange={(val) => {
                  setSelectedSubject(val);
                  setSelectedTopics(SUBJECT_TOPICS[val]?.slice(0, 2) || []);
                }}
              />
              <Dropdown
                label="Technical Depth"
                options={[
                  { label: 'Conceptual (Definitions & Basics)', value: 'Conceptual' },
                  { label: 'Applied (Queries, Scenarios & Design)', value: 'Applied' },
                  { label: 'Deep Dive (Internals & Edge Cases)', value: 'Deep Dive' },
                ]}
                value={technicalDepth}
                onChange={setTechnicalDepth}
              />
            </div>

            <div>
              <p className="text-xs font-bold text-[#172554] mb-2">
                Select Chapters / Topics
              </p>
              <div className="flex flex-wrap gap-2">
                {subjectTopicList.map((t) => {
                  const active = selectedTopics.includes(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => toggleTopic(t)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#2555E8] text-white border-[#2555E8]'
                          : 'bg-white text-[#475569] border-slate-200 hover:border-[#2555E8]/50'
                      }`}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {interviewType === 'dsa' && (
          <div className="p-4 sm:p-5 rounded-2xl bg-[#F6F8FF] border border-slate-200 space-y-4">
            <div className="max-w-xs">
              <Dropdown
                label="Programming Language"
                options={DSA_LANGUAGES}
                value={programmingLanguage}
                onChange={setProgrammingLanguage}
              />
            </div>
            <div>
              <p className="text-xs font-bold text-[#172554] mb-2">Select DSA Topics</p>
              <div className="flex flex-wrap gap-2">
                {DSA_TOPICS.map((t) => {
                  const active = selectedTopics.includes(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => toggleTopic(t)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#2555E8] text-white border-[#2555E8]'
                          : 'bg-white text-[#475569] border-slate-200 hover:border-[#2555E8]/50'
                      }`}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {(interviewType === 'hr' || interviewType === 'behavioural') && (
          <div className="p-4 rounded-2xl bg-[#F6F8FF] border border-slate-200">
            <Input
              label="Target Company or Job Description (Optional)"
              placeholder="e.g. Product-based FinTech startup, Backend Intern role"
              value={targetCompany}
              onChange={(e) => setTargetCompany(e.target.value)}
            />
          </div>
        )}

        {/* Configuration Summary & Launch Button */}
        <div className="p-4 rounded-2xl bg-[#172554] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#FFD84D]">
              Session Summary
            </p>
            <p className="text-xs sm:text-sm text-blue-100">
              <strong className="text-white capitalize">{interviewType}</strong> •{' '}
              <strong className="text-white">{careerTitle}</strong> •{' '}
              <span className="capitalize">{difficulty}</span> •{' '}
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {Number.isInteger(effectiveDuration) && effectiveDuration > 0
                  ? effectiveDuration
                  : '—'}{' '}
                mins
              </span>
            </p>
          </div>

          <Button
            variant="accent"
            size="lg"
            onClick={handleStart}
            loading={starting}
            className="shrink-0"
          >
            <Play className="w-4 h-4" />
            Start Interview
          </Button>
        </div>
      </Card>

      {/* Interview History Section */}
      {completedInterviews.length > 0 && (
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-[#172554]">Interview History</h3>
              <p className="text-xs text-[#64748B]">
                Previous mock interview attempts and performance summaries
              </p>
            </div>
            <Badge variant="blue">{completedInterviews.length} Completed</Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {completedInterviews.map((item) => (
              <div
                key={item._id}
                className="p-4 rounded-xl bg-[#F6F8FF] border border-slate-200/80 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#172554] truncate">
                    {item.careerTitle}
                  </p>
                  <p className="text-xs text-[#64748B] capitalize mt-0.5">
                    {item.interviewType} • {item.mode} • {item.difficulty} •{' '}
                    {new Date(item.completedAt || item.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-extrabold text-[#2555E8]">
                    {item.overallScore ?? 0}/100
                  </span>
                  {onOpenReport && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => onOpenReport(item._id)}
                    >
                      Report
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
