import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  Lightbulb,
  ListChecks,
  BookOpen,
  PlayCircle,
  AlertCircle,
  Code2,
} from 'lucide-react';
import { Badge, Button, Card, CardSkeleton, EmptyState } from '../../components/ui';
import { TopicDiagram } from '../../components/learning/TopicDiagram';
import { studentService } from '../../services/studentService';
import { useToast } from '../../context/ToastContext';

const DIFFICULTY_BADGE = {
  beginner: 'success',
  intermediate: 'blue',
  advanced: 'yellow',
};

export function TopicDetailPage() {
  const { topicId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [data, setData] = useState(null);
  const [togglingBookmark, setTogglingBookmark] = useState(false);
  const [togglingComplete, setTogglingComplete] = useState(false);
  const [resDifficultyFilter, setResDifficultyFilter] = useState('all');
  const [resSortBy, setResSortBy] = useState('relevance');

  const loadTopic = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await studentService.getTopicDetails(topicId);
      setData(res.data);
    } catch (err) {
      setError(err.message || 'Unable to load topic details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTopic();
  }, [topicId]);

  const handleBookmark = async () => {
    setTogglingBookmark(true);
    try {
      const res = await studentService.toggleTopicBookmark(topicId);
      setData((prev) => ({
        ...prev,
        topic: { ...prev.topic, isBookmarked: res.data.isBookmarked },
      }));
      toast.info(res.message);
    } catch (err) {
      toast.error(err.message || 'Could not update bookmark.');
    } finally {
      setTogglingBookmark(false);
    }
  };

  const handleComplete = async () => {
    setTogglingComplete(true);
    try {
      const res = await studentService.toggleTopicComplete(topicId);
      setData((prev) => ({
        ...prev,
        topic: { ...prev.topic, isCompleted: res.data.isCompleted },
      }));
      toast.success(res.message);
    } catch (err) {
      toast.error(err.message || 'Could not update completion status.');
    } finally {
      setTogglingComplete(false);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-5">
          <CardSkeleton />
          <CardSkeleton />
        </div>
        <div className="lg:col-span-4">
          <CardSkeleton />
        </div>
      </div>
    );
  }

  if (error || !data?.topic) {
    return (
      <EmptyState
        icon={AlertCircle}
        title="Topic not found"
        description={error || 'The requested topic could not be loaded.'}
        action={<Button onClick={() => navigate('/app/learning')}>Back to Learning Hub</Button>}
      />
    );
  }

  const { topic, resources = [], relatedQuestions = [], siblingTopics = [] } = data;
  const chapter = topic.chapterId;
  const subject = chapter?.subjectId;
  const domain = subject?.domainId;

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <Link to="/app/learning" className="text-[#64748B] hover:text-[#2555E8] font-medium">
          Learning Hub
        </Link>
        {domain && (
          <>
            <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
            <Link
              to={`/app/learning/domain/${domain._id}`}
              className="text-[#64748B] hover:text-[#2555E8] font-medium"
            >
              {domain.name}
            </Link>
          </>
        )}
        {subject && (
          <>
            <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
            <Link
              to={`/app/learning/subject/${subject._id}`}
              className="text-[#64748B] hover:text-[#2555E8] font-medium"
            >
              {subject.name}
            </Link>
          </>
        )}
        <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
        <span className="font-bold text-[#172554] truncate">{topic.title}</span>
      </div>

      {/* Main 2-column layout: Left Content + Right Contents & Chapter Navigation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* Topic Header Card */}
          <Card className="p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Badge variant={DIFFICULTY_BADGE[topic.difficulty] || 'blue'} className="capitalize">
                  {topic.difficulty}
                </Badge>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#64748B]">
                  <Clock className="w-3.5 h-3.5" />
                  {topic.estimatedMinutes} min read
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant={topic.isBookmarked ? 'accent' : 'secondary'}
                  size="sm"
                  onClick={handleBookmark}
                  loading={togglingBookmark}
                >
                  <Bookmark
                    className={`w-4 h-4 ${topic.isBookmarked ? 'fill-[#172554]' : ''}`}
                  />
                  {topic.isBookmarked ? 'Bookmarked' : 'Bookmark'}
                </Button>
                <Button
                  variant={topic.isCompleted ? 'navy' : 'primary'}
                  size="sm"
                  onClick={handleComplete}
                  loading={togglingComplete}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {topic.isCompleted ? 'Completed' : 'Mark Completed'}
                </Button>
              </div>
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172554]">{topic.title}</h1>
              <p className="text-sm sm:text-base text-[#475569] mt-2 leading-relaxed">
                {topic.description}
              </p>
            </div>

            {/* Related Technical Skills */}
            {topic.relatedSkillIds?.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <span className="text-xs font-bold text-[#64748B] uppercase tracking-wider mr-1">
                  Related Skills:
                </span>
                {topic.relatedSkillIds.map((skill) => (
                  <Badge key={skill._id} variant="blue">
                    {skill.name}
                  </Badge>
                ))}
              </div>
            )}
          </Card>

          {/* Lesson Content, Diagram & Code Example */}
          {(topic.diagram || topic.lessonContent || topic.codeExample) && (
            <Card id="section-lesson" className="p-6 space-y-5">
              <div className="flex items-center gap-2.5">
                <BookOpen className="w-5 h-5 text-[#2555E8]" />
                <h2 className="text-lg font-bold text-[#172554]">
                  Detailed Guide &amp; Visual Diagram
                </h2>
              </div>

              {topic.diagram && <TopicDiagram diagram={topic.diagram} />}

              {topic.lessonContent && (
                <div className="text-sm text-[#334155] leading-relaxed whitespace-pre-line">
                  {topic.lessonContent}
                </div>
              )}

              {topic.codeExample && (
                <div className="rounded-2xl bg-[#172554] text-white p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#FFD84D]">
                    <Code2 className="w-4 h-4" />
                    Code / Formula Example
                  </div>
                  <pre className="text-xs font-mono overflow-x-auto leading-relaxed">
                    {topic.codeExample}
                  </pre>
                </div>
              )}
            </Card>
          )}

          {/* Learning Objectives */}
          {topic.learningObjectives?.length > 0 && (
            <Card id="section-objectives" className="p-6 space-y-3">
              <div className="flex items-center gap-2.5">
                <ListChecks className="w-5 h-5 text-[#2555E8]" />
                <h2 className="text-lg font-bold text-[#172554]">Learning Objectives</h2>
              </div>
              <ul className="space-y-2.5">
                {topic.learningObjectives.map((obj) => (
                  <li key={obj} className="flex items-start gap-2.5 text-sm text-[#172033]">
                    <CheckCircle2 className="w-4 h-4 text-[#2555E8] shrink-0 mt-0.5" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {/* Important Concepts & Prerequisites */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card id="section-concepts" className="p-6 space-y-3">
              <div className="flex items-center gap-2.5">
                <Lightbulb className="w-5 h-5 text-[#2555E8]" />
                <h2 className="text-base font-bold text-[#172554]">Important Concepts</h2>
              </div>
              {topic.importantConcepts?.length > 0 ? (
                <ul className="space-y-2 text-sm text-[#475569] list-disc pl-5">
                  {topic.importantConcepts.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[#64748B]">Core concepts are covered in the linked resources.</p>
              )}
            </Card>

            <Card id="section-prerequisites" className="p-6 space-y-3">
              <div className="flex items-center gap-2.5">
                <BookOpen className="w-5 h-5 text-[#2555E8]" />
                <h2 className="text-base font-bold text-[#172554]">Prerequisites</h2>
              </div>
              {topic.prerequisites?.length > 0 ? (
                <ul className="space-y-2 text-sm text-[#475569] list-disc pl-5">
                  {topic.prerequisites.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[#64748B]">No prior prerequisites required.</p>
              )}
            </Card>
          </div>

          {/* STRICT RESOURCE SEPARATION: Documentation & YouTube Tutorials */}
          {(() => {
            const isYtResource = (r) =>
              r.resourceType === 'youtube_video' ||
              r.resourceType === 'youtube_playlist' ||
              r.resourceType === 'video' ||
              /youtube\.com|youtu\.be/i.test(r.url || '');

            const filterAndSort = (list) => {
              const filtered =
                resDifficultyFilter === 'all'
                  ? list
                  : list.filter((r) => (r.difficulty || 'beginner') === resDifficultyFilter);
              return [...filtered].sort((a, b) => {
                if (resSortBy === 'popularity') {
                  return (b.viewCount || 0) - (a.viewCount || 0);
                }
                return (b.aiRelevanceScore || 0) - (a.aiRelevanceScore || 0);
              });
            };

            const formatViews = (n) => {
              if (!n || typeof n !== 'number') return '';
              if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M views`;
              if (n >= 1_000) return `${Math.round(n / 1_000)}K views`;
              return `${n} views`;
            };

            const youtubeResources = filterAndSort(resources.filter(isYtResource));
            const docResources = filterAndSort(
              resources.filter(
                (r) =>
                  !isYtResource(r) &&
                  ['documentation', 'article'].includes(r.resourceType)
              )
            );
            const practiceResources = filterAndSort(
              resources.filter(
                (r) =>
                  !isYtResource(r) &&
                  !['documentation', 'article'].includes(r.resourceType)
              )
            );

            return (
              <div id="section-resources" className="space-y-5">
                {/* Filter & Sort Controls */}
                {resources.length > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-white border border-slate-200">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#172554]">
                      <span>Documentation: {docResources.length}</span>
                      <span className="text-slate-300">•</span>
                      <span className="text-rose-600">YouTube Tutorials: {youtubeResources.length}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={resDifficultyFilter}
                        onChange={(e) => setResDifficultyFilter(e.target.value)}
                        aria-label="Filter resources by difficulty"
                        className="text-xs font-medium rounded-lg border border-slate-200 bg-[#F8FAFF] px-2.5 py-1.5 text-[#172033]"
                      >
                        <option value="all">All Levels</option>
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                      </select>
                      <select
                        value={resSortBy}
                        onChange={(e) => setResSortBy(e.target.value)}
                        aria-label="Sort resources"
                        className="text-xs font-medium rounded-lg border border-slate-200 bg-[#F8FAFF] px-2.5 py-1.5 text-[#172033]"
                      >
                        <option value="relevance">Sort: Relevance</option>
                        <option value="popularity">Sort: Popularity</option>
                      </select>
                    </div>
                  </div>
                )}
                {/* SECTION A: Official Documentation & Reading */}
                <Card className="p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-lg bg-[#2555E8]/10 text-[#2555E8] flex items-center justify-center">
                        <BookOpen className="w-4 h-4" />
                      </span>
                      <div>
                        <h2 className="text-base sm:text-lg font-bold text-[#172554]">
                          Official Documentation &amp; Reading ({docResources.length})
                        </h2>
                        <p className="text-xs text-[#64748B]">
                          Authoritative documentation and curated reading guides
                        </p>
                      </div>
                    </div>
                  </div>

                  {docResources.length === 0 ? (
                    <p className="text-xs text-[#64748B]">
                      No documentation links attached to this chapter yet.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {docResources.map((res) => (
                        <a
                          key={res._id}
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-4 rounded-xl bg-[#F6F8FF] border border-slate-200 hover:border-[#2555E8] transition-colors flex flex-col justify-between gap-3"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                              <Badge variant="blue" className="capitalize">
                                {res.resourceType}
                              </Badge>
                              {res.isOfficial && (
                                <Badge variant="success">Official Docs</Badge>
                              )}
                              {res.difficulty && (
                                <Badge
                                  variant={DIFFICULTY_BADGE[res.difficulty] || 'neutral'}
                                  className="capitalize"
                                >
                                  {res.difficulty}
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm font-bold text-[#172554]">{res.title}</p>
                            <p className="text-[11px] font-semibold text-[#64748B] mt-0.5">
                              {res.provider}
                            </p>
                            {res.description && (
                              <p className="text-xs text-[#64748B] mt-1 leading-relaxed line-clamp-2">
                                {res.description}
                              </p>
                            )}
                          </div>
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2555E8]">
                            Open Documentation <ExternalLink className="w-3.5 h-3.5" />
                          </span>
                        </a>
                      ))}
                    </div>
                  )}
                </Card>

                {/* SECTION B: YouTube Video Tutorials */}
                <Card className="p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center">
                        <PlayCircle className="w-4 h-4" />
                      </span>
                      <div>
                        <h2 className="text-base sm:text-lg font-bold text-[#172554]">
                          YouTube Video Tutorials ({youtubeResources.length})
                        </h2>
                        <p className="text-xs text-[#64748B]">
                          Verified video lectures and playlists matching this chapter
                        </p>
                      </div>
                    </div>
                  </div>

                  {youtubeResources.length === 0 ? (
                    <div className="p-4 rounded-xl bg-[#F8FAFF] border border-slate-200/80 text-xs text-[#64748B]">
                      No verified YouTube tutorials available yet.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {youtubeResources.map((res) => (
                        <a
                          key={res._id}
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-3.5 rounded-xl bg-rose-50/40 border border-rose-200/80 hover:border-rose-400 transition-colors flex flex-col justify-between gap-3"
                        >
                          <div className="space-y-2.5">
                            {res.thumbnailUrl && (
                              <div className="relative aspect-video w-full max-h-36 rounded-lg overflow-hidden bg-slate-900/5 border border-rose-200/60">
                                <img
                                  src={res.thumbnailUrl}
                                  alt={res.title}
                                  loading="lazy"
                                  className="w-full h-full object-cover"
                                />
                                {res.duration && (
                                  <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/80 text-white text-[10px] font-semibold">
                                    {res.duration}
                                  </span>
                                )}
                              </div>
                            )}
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold">
                                <PlayCircle className="w-3 h-3" />
                                {res.resourceType === 'youtube_playlist' ||
                                (res.url || '').includes('list=')
                                  ? 'YouTube Playlist'
                                  : 'YouTube Video'}
                              </span>
                              {res.aiCategory && (
                                <Badge variant="blue">{res.aiCategory}</Badge>
                              )}
                              {!res.thumbnailUrl && res.duration && (
                                <span className="text-[11px] font-medium text-[#64748B]">
                                  {res.duration}
                                </span>
                              )}
                              {res.viewCount ? (
                                <span className="text-[11px] font-medium text-[#64748B]">
                                  • {formatViews(res.viewCount)}
                                </span>
                              ) : null}
                            </div>
                            <p className="text-sm font-bold text-[#172554] line-clamp-2">{res.title}</p>
                            <p className="text-[11px] font-semibold text-rose-700">
                              Channel: {res.channelName || res.provider}
                            </p>
                            {res.description && (
                              <p className="text-xs text-[#64748B] leading-relaxed line-clamp-2">
                                {res.description}
                              </p>
                            )}
                          </div>
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600">
                            Open Video <ExternalLink className="w-3.5 h-3.5" />
                          </span>
                        </a>
                      ))}
                    </div>
                  )}
                </Card>

                {/* SECTION C: Practical Resources & Exercises */}
                {practiceResources.length > 0 && (
                  <Card className="p-5 sm:p-6 space-y-4">
                    <h2 className="text-base sm:text-lg font-bold text-[#172554]">
                      Practical Exercises &amp; Courses ({practiceResources.length})
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {practiceResources.map((res) => (
                        <a
                          key={res._id}
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-4 rounded-xl bg-emerald-50/40 border border-emerald-200/80 hover:border-emerald-400 transition-colors flex flex-col justify-between gap-2.5"
                        >
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant="success" className="capitalize">
                                {res.resourceType}
                              </Badge>
                              <span className="text-xs font-semibold text-[#64748B]">
                                {res.provider}
                              </span>
                            </div>
                            <p className="text-sm font-bold text-[#172554]">{res.title}</p>
                            {res.description && (
                              <p className="text-xs text-[#64748B] mt-1 leading-relaxed line-clamp-2">
                                {res.description}
                              </p>
                            )}
                          </div>
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                            Open Practice <ExternalLink className="w-3.5 h-3.5" />
                          </span>
                        </a>
                      ))}
                    </div>
                  </Card>
                )}
              </div>
            );
          })()}

          {/* Practice & Related Questions */}
          <Card id="section-practice" className="p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#172554]">Related Practice &amp; Questions</h2>
                <p className="text-xs text-[#64748B]">
                  Test your understanding of {topic.title} with targeted questions.
                </p>
              </div>
              <Link to="/app/interview-prep">
                <Button variant="accent" size="sm">
                  <PlayCircle className="w-4 h-4" />
                  Practice Now
                </Button>
              </Link>
            </div>
            {relatedQuestions.length > 0 ? (
              <div className="space-y-2.5">
                {relatedQuestions.map((q) => (
                  <div
                    key={q._id}
                    className="p-3.5 rounded-xl bg-[#F6F8FF] border border-[#E2E8F0] text-sm text-[#172033]"
                  >
                    {q.prompt}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#64748B]">
                Topic-specific MCQ &amp; interview practice banks will be populated in the Practice
                &amp; Interview stage.
              </p>
            )}
          </Card>
        </div>

        {/* Right-Side Topic Navigation / Contents Panel on Desktop */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          <Card className="p-5 space-y-4">
            <h3 className="text-sm font-bold text-[#172554] uppercase tracking-wider">
              On This Topic
            </h3>
            <nav className="space-y-1.5 text-sm">
              {[
                { label: 'Guide & Visual Diagram', href: '#section-lesson' },
                { label: 'Learning Objectives', href: '#section-objectives' },
                { label: 'Important Concepts', href: '#section-concepts' },
                { label: 'Prerequisites', href: '#section-prerequisites' },
                { label: 'Recommended Resources', href: '#section-resources' },
                { label: 'Practice & Questions', href: '#section-practice' },
              ].map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="block px-3 py-1.5 rounded-lg text-[#475569] hover:bg-[#F6F8FF] hover:text-[#2555E8] transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </Card>

          {siblingTopics.length > 0 && (
            <Card className="p-5 space-y-3">
              <h3 className="text-sm font-bold text-[#172554] uppercase tracking-wider">
                In This Chapter
              </h3>
              <div className="space-y-1.5">
                {siblingTopics.map((sib) => {
                  const active = sib._id === topic._id;
                  return (
                    <Link
                      key={sib._id}
                      to={`/app/learning/topic/${sib._id}`}
                      className={`block px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[#2555E8] text-white'
                          : 'text-[#475569] hover:bg-[#F6F8FF] hover:text-[#172554]'
                      }`}
                    >
                      {sib.title}
                    </Link>
                  );
                })}
              </div>
            </Card>
          )}

          {subject && (
            <Link to={`/app/learning/subject/${subject._id}`} className="block">
              <Button variant="secondary" className="w-full">
                <ArrowLeft className="w-4 h-4" />
                Back to {subject.name}
              </Button>
            </Link>
          )}
        </aside>
      </div>
    </div>
  );
}
