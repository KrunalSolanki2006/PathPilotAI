import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Cpu,
  Code2,
  Globe,
  BrainCircuit,
  ShieldCheck,
  Cloud,
  Network,
  Smartphone,
  Search,
  ChevronRight,
  ArrowLeft,
  BookOpen,
  Clock,
  CheckCircle2,
  Bookmark,
  Layers,
  AlertCircle,
} from 'lucide-react';
import { Badge, Button, Card, CardSkeleton, EmptyState, Input } from '../../components/ui';
import { studentService } from '../../services/studentService';
import { getDomainTheme, getSubjectTheme } from '../../utils/domainColors';

const ICON_MAP = {
  Cpu,
  Code2,
  Globe,
  BrainCircuit,
  ShieldCheck,
  Cloud,
  Network,
  Smartphone,
};

const DIFFICULTY_BADGE = {
  beginner: 'success',
  intermediate: 'blue',
  advanced: 'yellow',
};

export function LearningHubPage() {
  const { domainId, subjectId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Hierarchy data
  const [domains, setDomains] = useState([]);
  const [selectedDomain, setSelectedDomain] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [topicsByChapter, setTopicsByChapter] = useState({});

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [searching, setSearching] = useState(false);

  const loadView = async () => {
    setLoading(true);
    setError('');
    try {
      if (subjectId) {
        const res = await studentService.getChaptersBySubject(subjectId);
        setSelectedSubject(res.data.subject);
        const chapterList = res.data.chapters || [];
        setChapters(chapterList);

        // Fetch topics for each chapter in parallel
        const topicResponses = await Promise.all(
          chapterList.map((ch) => studentService.getTopicsByChapter(ch._id))
        );
        const map = {};
        chapterList.forEach((ch, idx) => {
          map[ch._id] = topicResponses[idx]?.data?.topics || [];
        });
        setTopicsByChapter(map);
      } else if (domainId) {
        const res = await studentService.getSubjectsByDomain(domainId);
        setSelectedDomain(res.data.domain);
        setSubjects(res.data.subjects || []);
      } else {
        const res = await studentService.getDomains();
        setDomains(res.data.domains || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to load CS Learning Hub.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadView();
    setSearchResults(null);
  }, [domainId, subjectId]);

  const handleSearch = async (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      setSearchResults(null);
      return;
    }
    setSearching(true);
    try {
      const res = await studentService.searchLearning(q);
      setSearchResults(res.data);
    } catch {
      setSearchResults({ subjects: [], topics: [] });
    } finally {
      setSearching(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <CardSkeleton />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        icon={AlertCircle}
        title="Unable to load Learning Hub"
        description={error}
        action={<Button onClick={loadView}>Retry</Button>}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172554]">CS Learning Hub</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Structured Computer Science domains, subjects, chapters, and curated resources.
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2 w-full lg:w-96">
          <Input
            placeholder="Search subjects or topics (e.g. React, Big-O)"
            icon={Search}
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (!e.target.value.trim()) setSearchResults(null);
            }}
          />
          <Button type="submit" variant="primary" loading={searching} className="shrink-0">
            Search
          </Button>
        </form>
      </div>

      {/* Search Results Overlay Panel */}
      {searchResults && (
        <Card className="p-6 space-y-4 border-[#2555E8]/30">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#172554]">
              Search results for &ldquo;{searchQuery}&rdquo;
            </h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchQuery('');
                setSearchResults(null);
              }}
            >
              Clear
            </Button>
          </div>

          {searchResults.subjects.length === 0 && searchResults.topics.length === 0 ? (
            <p className="text-sm text-[#64748B]">No matching subjects or topics found.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {searchResults.subjects.map((sub) => (
                <Link
                  key={sub._id}
                  to={`/app/learning/subject/${sub._id}`}
                  className="p-4 rounded-xl bg-[#F6F8FF] border border-[#E2E8F0] hover:border-[#2555E8]/50 transition-colors"
                >
                  <Badge variant="blue" className="mb-1.5">
                    Subject • {sub.domainId?.name}
                  </Badge>
                  <p className="text-sm font-bold text-[#172554]">{sub.name}</p>
                  <p className="text-xs text-[#64748B] mt-1 line-clamp-2">{sub.description}</p>
                </Link>
              ))}
              {searchResults.topics.map((top) => (
                <Link
                  key={top._id}
                  to={`/app/learning/topic/${top._id}`}
                  className="p-4 rounded-xl bg-[#F6F8FF] border border-[#E2E8F0] hover:border-[#2555E8]/50 transition-colors"
                >
                  <Badge variant="yellow" className="mb-1.5">
                    Topic • {top.chapterId?.subjectId?.name}
                  </Badge>
                  <p className="text-sm font-bold text-[#172554]">{top.title}</p>
                  <p className="text-xs text-[#64748B] mt-1 line-clamp-2">{top.description}</p>
                </Link>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* VIEW 3: SUBJECT -> CHAPTERS -> TOPICS */}
      {subjectId && selectedSubject && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <Link
              to="/app/learning"
              className="text-[#64748B] hover:text-[#2555E8] font-medium"
            >
              All Domains
            </Link>
            <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
            {selectedSubject.domainId && (
              <>
                <Link
                  to={`/app/learning/domain/${selectedSubject.domainId._id}`}
                  className="text-[#64748B] hover:text-[#2555E8] font-medium"
                >
                  {selectedSubject.domainId.name}
                </Link>
                <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
              </>
            )}
            <span className="font-bold text-[#172554]">{selectedSubject.name}</span>
          </div>

          <Card className="p-6 sm:p-7">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <Badge variant={DIFFICULTY_BADGE[selectedSubject.difficulty] || 'blue'} className="mb-2 capitalize">
                  {selectedSubject.difficulty}
                </Badge>
                <h2 className="text-2xl font-extrabold text-[#172554]">{selectedSubject.name}</h2>
                <p className="text-sm text-[#64748B] mt-1">{selectedSubject.description}</p>
              </div>
              <Button variant="secondary" size="sm" onClick={() => navigate(-1)}>
                <ArrowLeft className="w-4 h-4" />
                Back
              </Button>
            </div>
          </Card>

          {/* Compact Chapter List */}
          {chapters.length === 0 ? (
            <EmptyState
              icon={Layers}
              title="Chapters coming soon for this subject"
              description="Explore other subjects in this domain while chapters are being curated."
              action={
                <Link to="/app/learning">
                  <Button variant="primary" size="sm">
                    Browse All Domains
                  </Button>
                </Link>
              }
            />
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden divide-y divide-slate-100">
              <div className="px-5 py-3.5 bg-[#F8FAFF] border-b border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                  Curriculum ({chapters.length} Chapter{chapters.length === 1 ? '' : 's'})
                </span>
                <span className="text-xs text-[#64748B]">
                  Select a chapter to open Documentation &amp; YouTube Tutorials
                </span>
              </div>

              {chapters.map((chapter, idx) => {
                const topics = topicsByChapter[chapter._id] || [];
                const primaryTopic = topics[0];
                const targetUrl = primaryTopic
                  ? `/app/learning/topic/${primaryTopic._id}`
                  : '#';

                return (
                  <div key={chapter._id} className="p-4 sm:px-5 sm:py-4 hover:bg-[#F8FAFF]/70 transition-colors">
                    {topics.length <= 1 && primaryTopic ? (
                      <Link
                        to={targetUrl}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                      >
                        <div className="flex items-start gap-3.5 min-w-0">
                          <span className="mt-0.5 px-2.5 py-1 rounded-lg bg-[#2555E8]/10 text-[#2555E8] text-[11px] font-bold tabular-nums shrink-0">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-sm font-bold text-[#172554] group-hover:text-[#2555E8] transition-colors">
                                {chapter.title}
                              </h3>
                              <Badge variant={DIFFICULTY_BADGE[primaryTopic.difficulty] || 'blue'} className="capitalize">
                                {primaryTopic.difficulty}
                              </Badge>
                              {primaryTopic.isCompleted && (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                              )}
                              {primaryTopic.isBookmarked && (
                                <Bookmark className="w-3.5 h-3.5 text-[#2555E8] fill-[#2555E8] shrink-0" />
                              )}
                            </div>
                            <p className="text-xs text-[#64748B] mt-0.5 line-clamp-1">
                              {chapter.description || primaryTopic.description}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0 pl-10 sm:pl-0">
                          <span className="inline-flex items-center gap-1 text-xs text-[#64748B]">
                            <Clock className="w-3.5 h-3.5" />
                            {primaryTopic.estimatedMinutes}m
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2555E8]">
                            Open <ChevronRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </Link>
                    ) : (
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span className="px-2.5 py-1 rounded-lg bg-[#2555E8]/10 text-[#2555E8] text-[11px] font-bold tabular-nums">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <h3 className="text-sm font-bold text-[#172554]">{chapter.title}</h3>
                          </div>
                          <Badge variant="neutral">{topics.length} Topics</Badge>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pl-0 sm:pl-10">
                          {topics.map((topic) => (
                            <Link
                              key={topic._id}
                              to={`/app/learning/topic/${topic._id}`}
                              className="p-3 rounded-xl bg-[#F6F8FF] border border-slate-200 hover:border-[#2555E8] transition-colors flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-[#172554] truncate">{topic.title}</p>
                                <p className="text-[11px] text-[#64748B] truncate">{topic.description}</p>
                              </div>
                              <ChevronRight className="w-3.5 h-3.5 text-[#2555E8] shrink-0" />
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: DOMAIN -> SUBJECTS */}
      {!subjectId && domainId && selectedDomain && (
        <div className="space-y-6">
          <div className="flex items-center gap-2 text-sm">
            <Link to="/app/learning" className="text-[#64748B] hover:text-[#2555E8] font-medium">
              All Domains
            </Link>
            <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
            <span className="font-bold text-[#172554]">{selectedDomain.name}</span>
          </div>

          <Card className={`p-6 sm:p-7 ${getDomainTheme(selectedDomain.name).cardBg}`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-extrabold text-[#172554]">{selectedDomain.name}</h2>
                <p className="text-sm text-[#64748B] mt-1">{selectedDomain.description}</p>
              </div>
              <Link to="/app/learning">
                <Button variant="secondary" size="sm">
                  <ArrowLeft className="w-4 h-4" />
                  All Domains
                </Button>
              </Link>
            </div>
          </Card>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {subjects.map((sub, idx) => {
              const subTheme = getSubjectTheme(sub.name, idx);
              return (
                <Link key={sub._id} to={`/app/learning/subject/${sub._id}`}>
                  <Card
                    hover
                    className={`p-4 sm:p-5 h-full flex flex-col justify-between gap-3 ${subTheme.cardBg}`}
                    style={{ boxShadow: subTheme.boxShadow }}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <Badge variant={DIFFICULTY_BADGE[sub.difficulty] || 'blue'} className="capitalize">
                          {sub.difficulty}
                        </Badge>
                        <span className="text-xs font-semibold text-[#64748B]">
                          {sub.chapterCount} Chapter{sub.chapterCount === 1 ? '' : 's'}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-[#172554]">{sub.name}</h3>
                      <p className="text-xs text-[#64748B] mt-1 leading-relaxed line-clamp-2">
                        {sub.description}
                      </p>
                    </div>
                    <div className={`text-xs font-semibold inline-flex items-center gap-1 ${subTheme.accentText}`}>
                      Explore Subject <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 1: ALL 8 DOMAINS */}
      {!domainId && !subjectId && (
        <>
          {domains.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="Learning catalog is empty"
              description="Run the learning seed script or connect MongoDB to populate the 8 CS domains."
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {domains.map((domain) => {
                const Icon = ICON_MAP[domain.icon] || Code2;
                const theme = getDomainTheme(domain.name);
                return (
                  <Link key={domain._id} to={`/app/learning/domain/${domain._id}`}>
                    <Card
                      hover
                      className={`p-4 sm:p-5 h-full flex flex-col justify-between gap-3 ${theme.cardBg}`}
                      style={{ boxShadow: theme.boxShadow }}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${theme.iconBox}`}>
                            <Icon className="w-5 h-5" />
                          </div>
                          <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${theme.badgeBg}`}>
                            {domain.subjectCount} Subjects
                          </span>
                        </div>
                        <h2 className="text-base font-bold text-[#172554]">{domain.name}</h2>
                        <p className="text-xs text-[#64748B] mt-1 leading-relaxed line-clamp-2">
                          {domain.description}
                        </p>
                      </div>
                      <span className={`text-xs font-semibold inline-flex items-center gap-1 ${theme.accentText}`}>
                        Browse Subjects <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </Card>
                  </Link>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
