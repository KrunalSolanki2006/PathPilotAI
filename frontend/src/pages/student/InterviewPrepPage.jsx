import { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckSquare,
  Code2,
  Calculator,
  Mic,
  FileText,
  Award,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Clock,
  ChevronRight,
  Target,
} from 'lucide-react';
import { Badge, Button, Card, EmptyState, StatCard } from '../../components/ui';
import { ImportantQuestionsHub } from '../../components/interview/ImportantQuestionsHub';
import { SubjectMcqHub } from '../../components/interview/SubjectMcqHub';
import { DsaPracticeHub } from '../../components/interview/DsaPracticeHub';
import { AptitudeReasoningHub } from '../../components/interview/AptitudeReasoningHub';
import { VoiceMockInterviewTab } from '../../components/interview/VoiceMockInterviewTab';
import { InterviewReportView } from '../../components/interview/InterviewReportView';
import { studentService } from '../../services/studentService';

const MODULE_LABELS = {
  mock: 'AI Voice Mock Interviewer',
  questions: 'Important Interview Questions',
  mcq: 'Subject & Chapter MCQs',
  coding: 'DSA & Coding Practice',
  aptitude: 'Aptitude & Reasoning',
  reports: 'Interview History & Reports',
  report_detail: 'Interview Performance Report',
};

const SECONDARY_MODULES = [
  {
    id: 'questions',
    icon: BookOpen,
    title: 'Important Interview Questions',
    desc: 'Curated HR, Technical, Company-wise, System Design, and Programming Language guides.',
    badge: 'Resource Hub',
    cta: 'Explore Guides',
    cardClass: 'bg-white border-indigo-200/90 hover:border-indigo-400',
    boxShadow:
      'inset 0 -32px 34px -14px rgba(79, 70, 229, 0.11), inset 0 -10px 16px -6px rgba(79, 70, 229, 0.06), 0 8px 20px -10px rgba(79, 70, 229, 0.07)',
    iconClass: 'bg-indigo-600/12 text-indigo-700',
    badgeClass: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    ctaClass: 'text-indigo-700',
  },
  {
    id: 'mcq',
    icon: CheckSquare,
    title: 'Subject & Chapter MCQs',
    desc: 'Chapter-wise DSA, DBMS, OS, Networks, OOP, and Software Engineering quiz hubs.',
    badge: '6 CS Subjects',
    cta: 'Browse Chapters',
    cardClass: 'bg-white border-blue-200/90 hover:border-[#2555E8]',
    boxShadow:
      'inset 0 -32px 34px -14px rgba(37, 85, 232, 0.11), inset 0 -10px 16px -6px rgba(37, 85, 232, 0.06), 0 8px 20px -10px rgba(37, 85, 232, 0.07)',
    iconClass: 'bg-[#2555E8]/12 text-[#2555E8]',
    badgeClass: 'bg-blue-100 text-[#1E40AF] border-blue-200',
    ctaClass: 'text-[#2555E8]',
  },
  {
    id: 'coding',
    icon: Code2,
    title: 'DSA & Coding Practice',
    desc: 'Structured topic roadmap linking directly to LeetCode, GeeksforGeeks, and HackerRank.',
    badge: '9 Core Topics',
    cta: 'Open DSA Hub',
    cardClass: 'bg-white border-violet-200/90 hover:border-violet-400',
    boxShadow:
      'inset 0 -32px 34px -14px rgba(124, 58, 237, 0.11), inset 0 -10px 16px -6px rgba(124, 58, 237, 0.06), 0 8px 20px -10px rgba(124, 58, 237, 0.07)',
    iconClass: 'bg-violet-600/12 text-violet-700',
    badgeClass: 'bg-violet-100 text-violet-800 border-violet-200',
    ctaClass: 'text-violet-700',
  },
  {
    id: 'aptitude',
    icon: Calculator,
    title: 'Aptitude & Reasoning',
    desc: 'Quantitative Aptitude, Logical Reasoning, and Verbal Ability sets via IndiaBIX & GFG.',
    badge: 'Placement Prep',
    cta: 'Practice Aptitude',
    cardClass: 'bg-white border-emerald-200/90 hover:border-emerald-400',
    boxShadow:
      'inset 0 -32px 34px -14px rgba(5, 150, 105, 0.11), inset 0 -10px 16px -6px rgba(5, 150, 105, 0.06), 0 8px 20px -10px rgba(5, 150, 105, 0.07)',
    iconClass: 'bg-emerald-600/12 text-emerald-700',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    ctaClass: 'text-emerald-700',
  },
];

export function InterviewPrepPage() {
  const [activeTab, setActiveTab] = useState('home');
  const [attempts, setAttempts] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);

  const loadHistory = async () => {
    try {
      const [attRes, intRes] = await Promise.all([
        studentService.getAssessmentAttempts(),
        studentService.getInterviews(),
      ]);
      setAttempts(attRes.data.attempts || []);
      setInterviews(intRes.data.sessions || []);
    } catch {
      // Ignore transient load error
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const openReport = async (sessionId) => {
    try {
      const res = await studentService.getInterviewReport(sessionId);
      setSelectedReport(res.data);
      setActiveTab('report_detail');
    } catch {
      // ignore
    }
  };

  const completedInterviews = interviews.filter((i) => i.status === 'completed');
  const avgInterview =
    completedInterviews.length > 0
      ? Math.round(
          completedInterviews.reduce((acc, i) => acc + (i.overallScore || 0), 0) /
            completedInterviews.length
        )
      : null;

  const hasProgressData = completedInterviews.length > 0 || attempts.length > 0;

  return (
    <div className="space-y-6">
      {/* Welcome / Module Header */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            {activeTab !== 'home' ? (
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#64748B] mb-1.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('home')}
                  className="hover:text-[#2555E8] transition-colors cursor-pointer"
                >
                  Interview Preparation
                </button>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-[#2555E8]">{MODULE_LABELS[activeTab]}</span>
              </div>
            ) : (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#2555E8]/10 text-[#2555E8] text-xs font-semibold mb-2">
                <Target className="w-3.5 h-3.5" />
                Interview Preparation Dashboard
              </div>
            )}

            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172554] font-heading tracking-tight">
              {activeTab === 'home' ? 'Prepare Smarter for Tech Interviews' : MODULE_LABELS[activeTab]}
            </h1>
            <p className="text-sm text-[#64748B] mt-1 max-w-2xl">
              {activeTab === 'home'
                ? 'Practice live with our AI Voice Mock Interviewer and explore curated external hubs for CS fundamentals, DSA coding, MCQs, and aptitude.'
                : 'Focused preparation workspace. Return to the main dashboard anytime to switch modules.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {activeTab !== 'home' ? (
              <Button variant="secondary" size="sm" onClick={() => setActiveTab('home')}>
                <ArrowLeft className="w-4 h-4" />
                Back to Dashboard
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setActiveTab('mock')}
              >
                <Mic className="w-4 h-4" />
                Start AI Voice Mock
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* MAIN DASHBOARD HOME */}
      {activeTab === 'home' && (
        <div className="space-y-6">
          {/* 1. Preparation Progress KPIs (shown first when real data exists) */}
          {hasProgressData && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatCard
                label="Completed Mock Interviews"
                value={completedInterviews.length}
                subtitle="AI voice & text mock sessions"
                icon={Mic}
                tone="blue"
              />
              <StatCard
                label="Average Mock Score"
                value={avgInterview !== null ? `${avgInterview}/100` : '—'}
                subtitle="Based on completed mock reports"
                icon={Award}
                tone="amber"
              />
              <StatCard
                label="Recorded Assessments"
                value={attempts.length}
                subtitle="Saved practice submissions"
                icon={CheckSquare}
                tone="emerald"
              />
            </div>
          )}

          {/* 2. Primary Feature: Full-Width AI Voice Mock Interviewer Spotlight */}
          <div className="rounded-3xl bg-gradient-to-br from-[#172554] via-[#1E3A8A] to-[#172554] text-white p-6 sm:p-8 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFD84D] text-[#172554] text-xs font-bold">
                  <Sparkles className="w-3.5 h-3.5" />
                  Primary AI Feature
                </span>
                <span className="text-xs font-medium text-blue-200">
                  Full-Screen Virtual Room • Real-Time Voice &amp; Rubric Report
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold font-heading">
                AI Voice Mock Interviewer
              </h2>
              <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
                Practice HR, Technical, Behavioural (STAR), Subject-Based, or DSA &amp; Coding interviews in a live full-screen room with follow-up questions and a scored evaluation report.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-blue-100">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#FFD84D]" />
                  Live Voice + Camera Proctoring
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#FFD84D]" />
                  Custom Timer &amp; Auto Report
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('mock')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#FFD84D] text-[#172554] text-sm font-extrabold hover:brightness-105 transition-all cursor-pointer shadow-md"
              >
                Open AI Mock Interviewer
                <ArrowRight className="w-4 h-4" />
              </button>
              {completedInterviews.length > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveTab('reports')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  View Past Reports ({completedInterviews.length})
                </button>
              )}
            </div>
          </div>

          {/* 3. Four Secondary Preparation Resource Hubs */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#64748B]">
                Curated Preparation Hubs
              </h2>
              <span className="text-xs text-[#64748B]">
                Structured external learning &amp; practice platforms
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {SECONDARY_MODULES.map((item) => {
                const Icon = item.icon;
                return (
                  <Card
                    key={item.id}
                    hover
                    className={`p-5 flex flex-col justify-between gap-4 ${item.cardClass}`}
                    style={{ boxShadow: item.boxShadow }}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.iconClass}`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <span
                          className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${item.badgeClass}`}
                        >
                          {item.badge}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-[#172554]">
                        {item.title}
                      </h3>
                      <p className="text-xs text-[#64748B] leading-relaxed">
                        {item.desc}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`inline-flex items-center justify-between w-full pt-3 border-t border-slate-200/70 text-xs font-bold cursor-pointer ${item.ctaClass}`}
                    >
                      <span>{item.cta}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* 4. Recent Mock Interview Attempts (only when real attempts exist) */}
          {completedInterviews.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-[#2555E8]/10 text-[#2555E8] flex items-center justify-center">
                    <FileText className="w-4 h-4" />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-[#172554]">
                      Recent Mock Interview Attempts
                    </h2>
                    <p className="text-xs text-[#64748B]">
                      Click any completed session to inspect its full rubric evaluation report
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('reports')}
                  className="text-xs font-semibold text-[#2555E8] hover:underline cursor-pointer"
                >
                  View All History
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {completedInterviews.slice(0, 3).map((s) => (
                  <button
                    key={s._id}
                    type="button"
                    onClick={() => openReport(s._id)}
                    className="w-full text-left p-4 rounded-xl bg-[#F6F8FF] border border-slate-200/80 hover:border-[#2555E8] transition-colors flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#172554] truncate">
                        {s.careerTitle}
                      </p>
                      <p className="text-[11px] text-[#64748B] capitalize mt-0.5">
                        {s.interviewType} • {s.difficulty} •{' '}
                        {new Date(s.completedAt || s.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-extrabold text-[#2555E8] shrink-0 tabular-nums">
                      {s.overallScore ?? 0}/100
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODULE 1: AI VOICE MOCK INTERVIEWER */}
      {activeTab === 'mock' && (
        <VoiceMockInterviewTab
          onSessionFinished={loadHistory}
          completedInterviews={completedInterviews}
          onOpenReport={openReport}
          onReturnDashboard={() => setActiveTab('home')}
        />
      )}

      {/* MODULE 2: IMPORTANT INTERVIEW QUESTIONS HUB */}
      {activeTab === 'questions' && <ImportantQuestionsHub />}

      {/* MODULE 3: SUBJECT & CHAPTER MCQS HUB */}
      {activeTab === 'mcq' && <SubjectMcqHub />}

      {/* MODULE 4: DSA & CODING PRACTICE HUB */}
      {activeTab === 'coding' && <DsaPracticeHub />}

      {/* MODULE 5: APTITUDE & REASONING HUB */}
      {activeTab === 'aptitude' && <AptitudeReasoningHub />}

      {/* INTERVIEW HISTORY & REPORTS */}
      {activeTab === 'reports' && (
        <div className="space-y-4">
          {completedInterviews.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No completed interview reports yet"
              description="Complete an AI Voice or Text Mock Interview to view your performance reports here."
              action={
                <Button variant="primary" onClick={() => setActiveTab('mock')}>
                  Start Mock Interview
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {completedInterviews.map((s) => (
                <Card
                  key={s._id}
                  className="p-5 flex flex-col justify-between gap-4 border-slate-200/90"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="blue">{s.careerTitle}</Badge>
                      <span className="text-lg font-extrabold text-[#172554] tabular-nums">
                        {s.overallScore ?? 0}/100
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[#64748B] capitalize">
                      <span>{s.mode} Interview</span>
                      <span>•</span>
                      <span>{s.difficulty}</span>
                      <span>•</span>
                      <span>
                        {new Date(s.completedAt || s.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    {s.summaryFeedback && (
                      <p className="text-xs text-[#475569] line-clamp-2 leading-relaxed">
                        {s.summaryFeedback}
                      </p>
                    )}
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => openReport(s._id)}
                    className="w-full"
                  >
                    View Full Report
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* DEDICATED REPORT DETAIL VIEW */}
      {activeTab === 'report_detail' && selectedReport && (
        <InterviewReportView
          session={selectedReport.session}
          responses={selectedReport.responses}
          onRetake={() => setActiveTab('mock')}
          onReturnDashboard={() => {
            setSelectedReport(null);
            setActiveTab('home');
          }}
        />
      )}
    </div>
  );
}
