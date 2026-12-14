import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Search,
  CheckCircle2,
  Scale,
  ExternalLink,
  AlertCircle,
  TrendingUp,
  Info,
  ArrowRight,
  RefreshCw,
  BookOpen,
  PlayCircle,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardSkeleton,
  Dropdown,
  EmptyState,
  Input,
  Modal,
} from '../../components/ui';
import { studentService } from '../../services/studentService';
import { useToast } from '../../context/ToastContext';
import { getDomainTheme } from '../../utils/domainColors';

const DOMAIN_FILTERS = [
  { label: 'All Domains', value: 'all' },
  { label: 'Core Computer Science', value: 'Core Computer Science' },
  { label: 'Web Development', value: 'Web Development' },
  { label: 'AI and Machine Learning', value: 'AI and Machine Learning' },
  { label: 'QA Engineering', value: 'QA Engineering' },
  { label: 'Cloud and DevOps', value: 'Cloud and DevOps' },
  { label: 'Networking and Cybersecurity', value: 'Networking and Cybersecurity' },
  { label: 'App Development and Aptitude', value: 'App Development and Aptitude' },
];

export function CareerExplorerPage() {
  const toast = useToast();

  const [careers, setCareers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [domainFilter, setDomainFilter] = useState('all');
  const [targetCareerTitle, setTargetCareerTitle] = useState('');

  // Recommendations
  const [recLoading, setRecLoading] = useState(false);
  const [recommendations, setRecommendations] = useState(null);

  // Detail modal + Industry insights
  const [selectedCareer, setSelectedCareer] = useState(null);
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [marketInsights, setMarketInsights] = useState(null);
  const [selectingId, setSelectingId] = useState('');
  const [activeSkillName, setActiveSkillName] = useState('');
  const [skillResLoading, setSkillResLoading] = useState(false);
  const [skillResources, setSkillResources] = useState(null);

  // Compare modal
  const [compareIds, setCompareIds] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [careersRes, profileRes] = await Promise.all([
        studentService.getCareers(),
        studentService.getProfile(),
      ]);
      setCareers(careersRes.data.careers || []);
      setTargetCareerTitle(profileRes.data.profile?.desiredCareer || '');
    } catch (err) {
      setError(err.message || 'Unable to load careers.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredCareers = useMemo(() => {
    return careers.filter((c) => {
      const matchesDomain = domainFilter === 'all' || c.domainCategory === domainFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q);
      return matchesDomain && matchesSearch;
    });
  }, [careers, domainFilter, search]);

  const handleRunRecommendations = async () => {
    setRecLoading(true);
    try {
      const res = await studentService.getCareerRecommendations();
      setRecommendations(res.data);
      toast.success('Generated your top 3 rule-based career matches.');
    } catch (err) {
      toast.error(err.message || 'Failed to calculate recommendations.');
    } finally {
      setRecLoading(false);
    }
  };

  const openCareerDetail = async (career) => {
    setSelectedCareer(career);
    setMarketInsights(null);
    setInsightsLoading(true);
    try {
      const res = await studentService.getCareerMarketInsights(career._id, false);
      setMarketInsights(res.data);
    } catch (err) {
      setMarketInsights({
        status: 'error',
        message: err.message || 'Could not load cached industry insights.',
        snapshot: null,
      });
    } finally {
      setInsightsLoading(false);
    }
  };

  const handleRefreshInsights = async () => {
    if (!selectedCareer) return;
    setInsightsLoading(true);
    try {
      const res = await studentService.getCareerMarketInsights(selectedCareer._id, true);
      setMarketInsights(res.data);
      toast.success(res.data.message);
    } catch (err) {
      toast.error(err.message || 'Unable to refresh SerpAPI insights.');
    } finally {
      setInsightsLoading(false);
    }
  };

  const handleSelectCareer = async (career) => {
    setSelectingId(career._id);
    try {
      const res = await studentService.selectTargetCareer(career._id);
      setTargetCareerTitle(res.data.desiredCareer);
      toast.success(res.message, 'Target Career Updated');
    } catch (err) {
      toast.error(err.message || 'Could not select target career.');
    } finally {
      setSelectingId('');
    }
  };

  const toggleCompare = (careerId) => {
    setCompareIds((prev) => {
      if (prev.includes(careerId)) return prev.filter((id) => id !== careerId);
      if (prev.length >= 3) {
        toast.info('You can compare up to 3 careers side by side.');
        return prev;
      }
      return [...prev, careerId];
    });
  };

  const comparedCareers = useMemo(
    () => careers.filter((c) => compareIds.includes(c._id)),
    [careers, compareIds]
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <CardSkeleton />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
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
        title="Unable to load Career Explorer"
        description={error}
        action={<Button onClick={loadData}>Retry</Button>}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172554]">Career Explorer</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Explore 12 Computer Science career tracks, compare requirements, and view rule-based
            compatibility guidance.
          </p>
        </div>
        {compareIds.length >= 2 && (
          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="secondary" onClick={() => setCompareOpen(true)}>
              <Scale className="w-4 h-4" />
              Compare ({compareIds.length})
            </Button>
          </div>
        )}
      </div>

      {/* Recommendations Panel */}
      {recommendations && (
        <Card className="p-6 sm:p-7 border-[#2555E8]/30 bg-white space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="yellow">Rule-Based Matching Engine</Badge>
                <Badge variant="blue">
                  Data Confidence: {recommendations.confidence?.level} (
                  {recommendations.confidence?.percent}%)
                </Badge>
              </div>
              <h2 className="text-lg font-extrabold text-[#172554]">
                Your Top 3 Career Compatibility Matches
              </h2>
            </div>
            <Link to="/app/skills">
              <Button variant="secondary" size="sm">
                Analyze Skill Gaps
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F6F8FF] border border-[#E2E8F0] flex items-start gap-2.5 text-xs text-[#475569]">
            <Info className="w-4 h-4 text-[#2555E8] shrink-0 mt-0.5" />
            <span>{recommendations.guidanceNotice}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {recommendations.topRecommendations.map((rec, idx) => (
              <div
                key={rec.careerId}
                className="p-5 rounded-2xl bg-[#F6F8FF] border border-[#E2E8F0] space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant={idx === 0 ? 'navy' : 'blue'}>#{idx + 1} Match</Badge>
                    <span className="text-xl font-extrabold text-[#2555E8]">
                      {rec.overallScore}%
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#172554]">{rec.title}</h3>
                  <p className="text-xs text-[#64748B] leading-relaxed">{rec.explanation}</p>

                  {rec.matchingStrengths.length > 0 && (
                    <div>
                      <p className="text-[11px] font-bold text-emerald-700 mb-1">Strengths:</p>
                      <div className="flex flex-wrap gap-1">
                        {rec.matchingStrengths.slice(0, 4).map((s) => (
                          <span
                            key={s}
                            className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[11px] font-semibold"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {rec.missingSkills.length > 0 && (
                    <div>
                      <p className="text-[11px] font-bold text-amber-700 mb-1">To Build:</p>
                      <div className="flex flex-wrap gap-1">
                        {rec.missingSkills.slice(0, 4).map((s) => (
                          <span
                            key={s}
                            className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 text-[11px] font-semibold"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    const found = careers.find((c) => c._id === rec.careerId);
                    if (found) openCareerDetail(found);
                  }}
                >
                  Inspect Career Details
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Search & Domain Filter */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-7">
          <Input
            icon={Search}
            placeholder="Search career titles (e.g. Backend, AI/ML, Cybersecurity)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="md:col-span-5">
          <Dropdown
            options={DOMAIN_FILTERS}
            value={domainFilter}
            onChange={setDomainFilter}
            placeholder="Filter by domain"
          />
        </div>
      </div>

      {/* Career Cards Grid */}
      {filteredCareers.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No matching careers"
          description="Try clearing your search or selecting another domain filter."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setSearch('');
                setDomainFilter('all');
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCareers.map((career) => {
            const isTarget =
              targetCareerTitle &&
              targetCareerTitle.toLowerCase() === career.title.toLowerCase();
            const isCompared = compareIds.includes(career._id);
            const domainTheme = getDomainTheme(career.domainCategory);

            return (
              <Card
                key={career._id}
                hover
                className={`p-6 flex flex-col justify-between gap-4 ${domainTheme.cardBg}`}
                style={{ boxShadow: domainTheme.boxShadow }}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${domainTheme.badgeBg}`}>
                      {career.domainCategory}
                    </span>
                    {isTarget && (
                      <Badge variant="success">
                        <CheckCircle2 className="w-3 h-3" />
                        Target
                      </Badge>
                    )}
                  </div>

                  <h2 className="text-lg font-extrabold text-[#172554]">{career.title}</h2>
                  <p className="text-xs text-[#64748B] leading-relaxed line-clamp-3">
                    {career.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {(career.requiredSkills || []).slice(0, 4).map((s) => (
                      <span
                        key={s.name}
                        className="px-2.5 py-1 rounded-lg bg-[#F6F8FF] border border-[#E2E8F0] text-[11px] font-semibold text-[#172554]"
                      >
                        {s.name}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => toggleCompare(career._id)}
                    className={isCompared ? 'border-[#2555E8] text-[#2555E8]' : ''}
                  >
                    <Scale className="w-3.5 h-3.5" />
                    {isCompared ? 'Added' : 'Compare'}
                  </Button>

                  <Button variant="primary" size="sm" onClick={() => openCareerDetail(career)}>
                    Explore Role
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Career Detail + SerpAPI Industry Insights Modal */}
      <Modal
        open={Boolean(selectedCareer)}
        onClose={() => setSelectedCareer(null)}
        title={selectedCareer?.title || 'Career Details'}
        maxWidth="max-w-3xl"
      >
        {selectedCareer && (
          <div className="space-y-6 max-h-[75vh] overflow-y-auto pr-1">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Badge variant="blue">{selectedCareer.domainCategory}</Badge>
              <Button
                variant="accent"
                size="sm"
                loading={selectingId === selectedCareer._id}
                onClick={() => handleSelectCareer(selectedCareer)}
              >
                <CheckCircle2 className="w-4 h-4" />
                {targetCareerTitle?.toLowerCase() === selectedCareer.title.toLowerCase()
                  ? 'Selected Target Career'
                  : 'Select as Target Career'}
              </Button>
            </div>

            <p className="text-sm text-[#475569] leading-relaxed">{selectedCareer.description}</p>

            {/* Responsibilities */}
            <div>
              <h4 className="text-sm font-bold text-[#172554] mb-2">Key Responsibilities</h4>
              <ul className="list-disc pl-5 space-y-1 text-xs text-[#475569]">
                {selectedCareer.responsibilities?.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>

            {/* Required & Preferred Skills */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-[#F6F8FF] border border-[#E2E8F0]">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#172554] mb-2">
                  Required Skills (Click to view resources)
                </h4>
                <div className="space-y-1.5">
                  {selectedCareer.requiredSkills?.map((s) => {
                    const isSelectedSkill = activeSkillName === s.name;
                    return (
                      <button
                        key={s.name}
                        type="button"
                        onClick={async () => {
                          setActiveSkillName(s.name);
                          setSkillResLoading(true);
                          try {
                            const res = await studentService.getCareerSkillResources(
                              selectedCareer._id,
                              s.name
                            );
                            setSkillResources(res.data);
                          } catch (err) {
                            toast.error(err.message || 'Unable to load skill resources.');
                            setSkillResources(null);
                          } finally {
                            setSkillResLoading(false);
                          }
                        }}
                        className={`w-full flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                          isSelectedSkill
                            ? 'bg-[#2555E8] text-white border-[#2555E8]'
                            : 'bg-white text-[#172033] border-slate-200/80 hover:border-[#2555E8]/50'
                        }`}
                      >
                        <span className="font-semibold">{s.name}</span>
                        <Badge variant={isSelectedSkill ? 'yellow' : s.importance === 'must-have' ? 'blue' : 'neutral'}>
                          Level {s.minProficiency}/5
                        </Badge>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F6F8FF] border border-[#E2E8F0]">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#172554] mb-2">
                  Preferred Skills &amp; Tools
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    ...(selectedCareer.preferredSkills || []),
                    ...(selectedCareer.toolsAndTechnologies || []),
                  ].map((item) => (
                    <span
                      key={item}
                      className="px-2 py-0.5 rounded-md bg-white border border-[#E2E8F0] text-[11px] font-medium text-[#475569]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Education, Subjects, Projects */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#475569]">
              <div>
                <h4 className="font-bold text-[#172554] mb-1.5">Relevant CS Subjects</h4>
                <p>{selectedCareer.relevantSubjects?.join(', ')}</p>
              </div>
              <div>
                <h4 className="font-bold text-[#172554] mb-1.5">Example Projects</h4>
                <p>{selectedCareer.exampleProjects?.join(' • ')}</p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              <strong>Typical Entry-Level Requirements:</strong>{' '}
              {selectedCareer.typicalEntryRequirements}
            </div>

            {/* Skill-Linked CS Learning Hub Resources */}
            {activeSkillName && (
              <div className="p-4 rounded-2xl bg-[#F8FAFF] border border-[#DCE4FF] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-[#172554]">
                      Learning Resources for &ldquo;{activeSkillName}&rdquo;
                    </h4>
                    {skillResources?.matchedSubject && (
                      <p className="text-xs text-[#64748B]">
                        CS Learning Hub Subject: <strong>{skillResources.matchedSubject.name}</strong> ({skillResources.matchedSubject.domainName})
                      </p>
                    )}
                  </div>
                  {skillResources?.chapters?.[0]?.primaryTopicId && (
                    <Link
                      to={`/app/learning/topic/${skillResources.chapters[0].primaryTopicId}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#2555E8] hover:underline"
                    >
                      Open in CS Learning Hub <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>

                {skillResLoading ? (
                  <p className="text-xs text-[#64748B]">Loading curated documentation &amp; YouTube tutorials...</p>
                ) : !skillResources?.matchedSubject ? (
                  <p className="text-xs text-[#64748B]">
                    {skillResources?.message || 'No exact Learning Hub subject match yet.'}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#2555E8] flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5" />
                        Documentation ({skillResources.documentation?.length || 0})
                      </p>
                      {(skillResources.documentation || []).slice(0, 3).map((doc) => (
                        <a
                          key={doc._id}
                          href={doc.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block p-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#2555E8] text-xs"
                        >
                          <p className="font-semibold text-[#172554] truncate">{doc.title}</p>
                          <p className="text-[11px] text-[#64748B] truncate">{doc.provider}</p>
                        </a>
                      ))}
                    </div>
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-rose-600 flex items-center gap-1.5">
                        <PlayCircle className="w-3.5 h-3.5" />
                        YouTube Tutorials ({skillResources.youtubeTutorials?.length || 0})
                      </p>
                      {(skillResources.youtubeTutorials || []).slice(0, 3).map((yt) => (
                        <a
                          key={yt._id}
                          href={yt.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block p-2.5 rounded-xl bg-white border border-rose-200/80 hover:border-rose-400 text-xs"
                        >
                          <p className="font-semibold text-[#172554] truncate">{yt.title}</p>
                          <p className="text-[11px] text-rose-700 truncate">
                            {yt.channelName || yt.provider} {yt.duration ? `• ${yt.duration}` : ''}
                          </p>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Cached Industry Job Intelligence (SerpAPI) */}
            <div className="pt-4 border-t border-[#E2E8F0] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#2555E8]" />
                  <h4 className="text-sm font-bold text-[#172554]">
                    Industry Job Market Insights (India)
                  </h4>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  loading={insightsLoading}
                  onClick={handleRefreshInsights}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Refresh Snapshot
                </Button>
              </div>

              {insightsLoading ? (
                <p className="text-xs text-[#64748B]">Loading industry intelligence...</p>
              ) : marketInsights?.snapshot ? (
                <div className="space-y-3">
                  <p className="text-xs text-[#64748B]">
                    {marketInsights.message} • Query: &ldquo;{marketInsights.snapshot.searchQuery}
                    &rdquo; ({marketInsights.snapshot.totalListings} listings)
                  </p>

                  {marketInsights.snapshot.extractedSkills?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {marketInsights.snapshot.extractedSkills.slice(0, 10).map((es) => (
                        <Badge key={es.skillName} variant="yellow">
                          {es.skillName} ({es.supportingListingsCount})
                        </Badge>
                      ))}
                    </div>
                  )}

                  <div className="space-y-2">
                    {marketInsights.snapshot.jobs?.slice(0, 4).map((job, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-[#F6F8FF] border border-[#E2E8F0] flex items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-xs font-bold text-[#172554]">{job.title}</p>
                          <p className="text-[11px] text-[#64748B]">
                            {job.company} • {job.location}
                          </p>
                        </div>
                        {job.jobLink && (
                          <a
                            href={job.jobLink}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs font-semibold text-[#2555E8] inline-flex items-center gap-1 shrink-0 hover:underline"
                          >
                            Source <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#64748B]">
                  {marketInsights?.message ||
                    'No cached SerpAPI job snapshot is available for this role yet.'}
                </p>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Compare Careers Modal */}
      <Modal
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        title="Compare Careers Side by Side"
        maxWidth="max-w-4xl"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0]">
                <th className="py-3 pr-4 font-bold text-[#64748B]">Attribute</th>
                {comparedCareers.map((c) => (
                  <th key={c._id} className="py-3 px-3 font-extrabold text-[#172554] text-sm">
                    {c.title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              <tr>
                <td className="py-3 pr-4 font-semibold text-[#64748B]">Domain</td>
                {comparedCareers.map((c) => (
                  <td key={c._id} className="py-3 px-3 text-[#172033]">
                    {c.domainCategory}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-[#64748B]">Required Skills</td>
                {comparedCareers.map((c) => (
                  <td key={c._id} className="py-3 px-3 text-[#172033]">
                    {c.requiredSkills?.map((s) => `${s.name} (${s.minProficiency}/5)`).join(', ')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-[#64748B]">CS Subjects</td>
                {comparedCareers.map((c) => (
                  <td key={c._id} className="py-3 px-3 text-[#172033]">
                    {c.relevantSubjects?.join(', ')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-[#64748B]">Tools</td>
                {comparedCareers.map((c) => (
                  <td key={c._id} className="py-3 px-3 text-[#172033]">
                    {c.toolsAndTechnologies?.join(', ')}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </Modal>
    </div>
  );
}
