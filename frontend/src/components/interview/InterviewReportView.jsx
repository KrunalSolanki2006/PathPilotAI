import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  CheckCircle2,
  BookOpen,
  RotateCcw,
  Download,
  FileText,
  ArrowLeft,
  Sparkles,
  TrendingUp,
  AlertCircle,
} from 'lucide-react';
import { Badge, Button, Card, Modal } from '../ui';

export function InterviewReportView({
  session,
  responses = [],
  onRetake,
  onReturnDashboard,
}) {
  const [transcriptOpen, setTranscriptOpen] = useState(false);

  if (!session) return null;

  const report = session.report || {};
  const criteria = report.criterionScores || {};

  const chartData = [
    { name: 'Technical', score: criteria.technicalKnowledge ?? report.technicalPerformance ?? 0 },
    { name: 'Communication', score: criteria.communication ?? report.answerQuality ?? 0 },
    { name: 'Reasoning', score: criteria.problemSolving ?? 0 },
    { name: 'Structure', score: criteria.structure ?? 0 },
    { name: 'Clarity', score: criteria.clarity ?? report.answerQuality ?? 0 },
    { name: 'Adaptability', score: criteria.adaptability ?? 0 },
  ].filter((d) => !( (session.interviewType === 'hr' || session.interviewType === 'behavioural') && d.name === 'Technical' ));

  const durationMins =
    session.startedAt && session.completedAt
      ? Math.max(
          1,
          Math.round(
            (new Date(session.completedAt).getTime() -
              new Date(session.startedAt).getTime()) /
              60000
          )
        )
      : session.durationMinutes || 15;

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="space-y-6 print:space-y-4">
      {/* A. Overall Performance Banner */}
      <Card className="p-6 sm:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="success">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Interview Evaluation Report
              </Badge>
              {report.performanceClassification && (
                <Badge variant="blue">{report.performanceClassification}</Badge>
              )}
              <Badge variant="neutral" className="capitalize">
                {session.interviewType} • {session.careerTitle}
              </Badge>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#172554]">
              Overall Score: {session.overallScore ?? 0} / 100
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] max-w-2xl leading-relaxed">
              {report.summaryFeedback || session.summaryFeedback}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0 print:hidden">
            {onRetake && (
              <Button variant="primary" size="sm" onClick={onRetake}>
                <RotateCcw className="w-4 h-4" />
                Try Again
              </Button>
            )}
            <Button variant="secondary" size="sm" onClick={handlePrintPdf}>
              <Download className="w-4 h-4" />
              Download PDF
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setTranscriptOpen(true)}>
              <FileText className="w-4 h-4" />
              Full Transcript
            </Button>
            {onReturnDashboard && (
              <Button variant="ghost" size="sm" onClick={onReturnDashboard}>
                <ArrowLeft className="w-4 h-4" />
                Back to Dashboard
              </Button>
            )}
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="p-4 rounded-2xl bg-[#F6F8FF] border border-[#E2E8F0]">
            <p className="text-xs text-[#64748B]">Questions Answered</p>
            <p className="text-xl font-extrabold text-[#172554] mt-0.5">
              {responses.length}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-[#F6F8FF] border border-[#E2E8F0]">
            <p className="text-xs text-[#64748B]">Session Duration</p>
            <p className="text-xl font-extrabold text-[#172554] mt-0.5">
              {durationMins} min
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
            <p className="text-xs text-emerald-700">Strong Answers</p>
            <p className="text-xl font-extrabold text-emerald-700 mt-0.5">
              {report.correctlyAnswered ?? 0}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
            <p className="text-xs text-amber-800">Needs Improvement</p>
            <p className="text-xl font-extrabold text-amber-800 mt-0.5">
              {report.needsImprovement ?? 0}
            </p>
          </div>
        </div>
      </Card>

      {/* B. Evaluation Breakdown Chart + Strengths & Weaknesses */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#172554]">
                Evaluation Criteria Breakdown
              </h3>
              <p className="text-xs text-[#64748B]">
                Dimension scores out of 100 based on transcript evidence
              </p>
            </div>
            <TrendingUp className="w-4 h-4 text-[#2555E8]" />
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="score" fill="#2555E8" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-5 p-6 space-y-4">
          <h3 className="text-base font-bold text-[#172554]">
            Strengths &amp; Areas to Improve
          </h3>

          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80 space-y-1.5">
              <p className="font-bold text-emerald-800">Observed Strengths</p>
              {report.strengths?.length > 0 ? (
                <ul className="list-disc pl-4 space-y-1 text-emerald-900">
                  {report.strengths.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-emerald-800/80">
                  Complete more questions to build a detailed strengths profile.
                </p>
              )}
            </div>

            <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 space-y-1.5">
              <p className="font-bold text-amber-900">Areas Requiring Improvement</p>
              {report.weaknesses?.length > 0 ? (
                <ul className="list-disc pl-4 space-y-1 text-amber-950">
                  {report.weaknesses.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-amber-900/80">No major gaps flagged in this session.</p>
              )}
            </div>
          </div>

          <div className="pt-1 print:hidden">
            <Link to="/app/learning">
              <Button variant="secondary" size="sm" className="w-full">
                <BookOpen className="w-4 h-4" />
                Practice Weak Areas in Learning Hub
              </Button>
            </Link>
          </div>
        </Card>
      </div>

      {/* E. Actionable Improvement Recommendations */}
      {report.improvementRecommendations?.length > 0 && (
        <Card className="p-6 space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#2555E8]" />
            <h3 className="text-base font-bold text-[#172554]">
              Actionable Improvement Recommendations
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {report.improvementRecommendations.map((rec, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-[#F6F8FF] border border-[#E2E8F0] space-y-1 text-xs"
              >
                <p className="font-bold text-[#172554] flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  {rec.weakness}
                </p>
                <p className="text-[#475569] leading-relaxed">{rec.recommendation}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* C. Question-by-Question Analysis */}
      <div className="space-y-3">
        <h3 className="text-base font-bold text-[#172554]">
          Question-by-Question Analysis
        </h3>
        {responses.length === 0 ? (
          <Card className="p-6 text-xs text-[#64748B]">
            No questions were answered in this session.
          </Card>
        ) : (
          responses.map((r, i) => (
            <Card key={r._id || i} className="p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#2555E8]">
                    Question {i + 1}
                  </span>
                  {r.stage && <Badge variant="neutral">{r.stage}</Badge>}
                  {r.isFollowUp && <Badge variant="yellow">Follow-up</Badge>}
                </div>
                <Badge variant={r.evaluation?.score >= 7 ? 'success' : 'yellow'}>
                  Score: {r.evaluation?.score ?? 0} / 10
                </Badge>
              </div>

              <p className="text-sm font-bold text-[#172554]">{r.questionText}</p>

              <div className="p-3.5 rounded-xl bg-[#F6F8FF] border border-[#E2E8F0] text-xs text-[#475569]">
                <strong className="text-[#172554]">Your Answer:</strong> {r.transcript}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {r.evaluation?.strengths?.length > 0 && (
                  <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200/70">
                    <p className="font-bold text-emerald-800 mb-1">What Was Good</p>
                    <p className="text-emerald-900">{r.evaluation.strengths.join(' • ')}</p>
                  </div>
                )}
                {r.evaluation?.missingConcepts?.length > 0 && (
                  <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-200/70">
                    <p className="font-bold text-amber-900 mb-1">What Was Missing</p>
                    <p className="text-amber-950">
                      {r.evaluation.missingConcepts.join(' • ')}
                    </p>
                  </div>
                )}
              </div>

              {r.evaluation?.improvedSampleAnswer && (
                <div className="text-xs text-[#475569] pt-1">
                  <strong className="text-[#172554]">Suggested Improved Answer:</strong>{' '}
                  {r.evaluation.improvedSampleAnswer}
                </div>
              )}
            </Card>
          ))
        )}
      </div>

      {/* Full Transcript Modal */}
      <Modal
        open={transcriptOpen}
        onClose={() => setTranscriptOpen(false)}
        title="Full Interview Transcript"
        maxWidth="max-w-2xl"
      >
        <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-1 text-xs">
          {responses.map((r, i) => (
            <div key={r._id || i} className="space-y-2 pb-3 border-b border-slate-100">
              <p className="font-bold text-[#172554]">
                {session.interviewerName || 'Interviewer'} (Q{i + 1}): {r.questionText}
              </p>
              <p className="text-[#475569] bg-[#F6F8FF] p-3 rounded-xl">
                <strong>Candidate:</strong> {r.transcript}
              </p>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
}
