import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Circle,
  ExternalLink,
} from 'lucide-react';
import { Badge, Button, Card } from '../ui';
import { SUBJECT_MCQ_HUB } from '../../data/interviewResourcesData';

const STORAGE_KEY = 'pathpilot_mcq_hub_completed';

const DIFFICULTY_VARIANT = {
  Easy: 'success',
  Medium: 'blue',
  Hard: 'yellow',
};

export function SubjectMcqHub() {
  const [selectedSubjectId, setSelectedSubjectId] = useState(null);
  const [completedChapters, setCompletedChapters] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completedChapters));
    } catch {
      // ignore storage errors
    }
  }, [completedChapters]);

  const toggleChapterDone = (chapterId) => {
    setCompletedChapters((prev) =>
      prev.includes(chapterId)
        ? prev.filter((id) => id !== chapterId)
        : [...prev, chapterId]
    );
  };

  const selectedSubject = SUBJECT_MCQ_HUB.find((s) => s.id === selectedSubjectId);

  if (selectedSubject) {
    const doneCount = selectedSubject.chapters.filter((ch) =>
      completedChapters.includes(ch.id)
    ).length;

    return (
      <div className="space-y-5">
        <Card className={`p-5 sm:p-6 ${selectedSubject.cardClass}`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className={`text-xs font-bold uppercase tracking-wider ${selectedSubject.accentText}`}>
                Subject MCQ Hub
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#172554] mt-1">
                {selectedSubject.name}
              </h2>
              <p className="text-xs sm:text-sm text-[#64748B] mt-1">
                {selectedSubject.shortDesc}
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="text-xs font-semibold text-[#172554] bg-white px-3 py-1.5 rounded-xl border border-slate-200">
                {doneCount} / {selectedSubject.chapters.length} Practiced
              </span>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSelectedSubjectId(null)}
              >
                <ArrowLeft className="w-4 h-4" />
                All Subjects
              </Button>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {selectedSubject.chapters.map((chapter, idx) => {
            const isDone = completedChapters.includes(chapter.id);
            return (
              <Card
                key={chapter.id}
                className="p-5 flex flex-col justify-between gap-4 bg-white border-slate-200/90"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#64748B]">
                      Chapter {idx + 1}
                    </span>
                    <Badge variant={DIFFICULTY_VARIANT[chapter.difficulty] || 'blue'}>
                      {chapter.difficulty}
                    </Badge>
                  </div>
                  <h3 className="text-base font-bold text-[#172554]">
                    {chapter.title}
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    Recommended Platform: <strong>{chapter.platform}</strong>
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => toggleChapterDone(chapter.id)}
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                      isDone
                        ? 'text-emerald-700'
                        : 'text-[#64748B] hover:text-[#172554]'
                    }`}
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Circle className="w-4 h-4" />
                    )}
                    {isDone ? 'Practiced' : 'Mark Practiced'}
                  </button>

                  <a
                    href={chapter.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2555E8]/10 text-[#2555E8] text-xs font-bold hover:bg-[#2555E8] hover:text-white transition-colors"
                  >
                    Practice MCQs
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {SUBJECT_MCQ_HUB.map((subject) => {
        const doneCount = subject.chapters.filter((ch) =>
          completedChapters.includes(ch.id)
        ).length;
        return (
          <Card
            key={subject.id}
            hover
            className={`p-6 flex flex-col justify-between gap-4 cursor-pointer ${subject.cardClass}`}
            onClick={() => setSelectedSubjectId(subject.id)}
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#64748B] bg-white/90 px-2.5 py-0.5 rounded-full border border-slate-200/80">
                  {subject.chapters.length} Chapters
                </span>
                {doneCount > 0 && (
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                    {doneCount}/{subject.chapters.length} Done
                  </span>
                )}
              </div>
              <h2 className="text-lg font-bold text-[#172554]">{subject.name}</h2>
              <p className="text-xs text-[#64748B] leading-relaxed">
                {subject.shortDesc}
              </p>
            </div>

            <span className={`inline-flex items-center gap-1 text-xs font-bold ${subject.accentText}`}>
              Explore Chapters <ChevronRight className="w-4 h-4" />
            </span>
          </Card>
        );
      })}
    </div>
  );
}
