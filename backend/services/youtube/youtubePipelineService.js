import Domain from '../../models/Domain.js';
import Subject from '../../models/Subject.js';
import Chapter from '../../models/Chapter.js';
import LearningResource from '../../models/LearningResource.js';
import ApiUsageLog from '../../models/ApiUsageLog.js';
import { discoverVideosForChapter } from './youtubeDiscoveryService.js';
import { getVideoMetadata } from './youtubeMetadataService.js';
import { evaluateVideoCandidate } from './aiResourceEvaluationService.js';
import { upsertDiscoveredYouTubeResource } from './resourceStorageService.js';
import { getActiveYouTubeProvider } from './youtubeProviderAdapter.js';

export const runChapterYouTubeDiscovery = async ({
  chapterId,
  customQuery = '',
  forceRefresh = false,
  autoApproveThreshold = null,
}) => {
  const discovery = await discoverVideosForChapter({
    chapterId,
    customQuery,
    forceRefresh,
    maxCandidates: 6,
  });

  const { chapter, topics, queryUsed, fromCache, candidates } = discovery;
  const domainId = chapter.subjectId?.domainId?._id || null;
  const domainName = chapter.subjectId?.domainId?.name || 'Computer Science';
  const subjectId = chapter.subjectId?._id || null;
  const subjectName = chapter.subjectId?.name || '';
  const primaryTopicId = topics[0]?._id || null;
  const subtopics = topics.flatMap((t) => [t.title, ...(t.importantConcepts || []).slice(0, 2)]).slice(0, 6);

  // Evaluate candidates first, then fetch expensive detailed metadata only for top 3 shortlisted
  const evaluatedList = [];
  for (const cand of candidates) {
    const evaluation = await evaluateVideoCandidate({
      candidate: cand,
      domainName,
      subjectName,
      chapterTitle: chapter.title,
      subtopics,
    });
    evaluatedList.push({ cand, evaluation });
  }

  evaluatedList.sort(
    (a, b) => (b.evaluation.aiRelevanceScore || 0) - (a.evaluation.aiRelevanceScore || 0)
  );

  const shortlisted = evaluatedList.slice(0, 3);
  const stored = [];

  for (const item of shortlisted) {
    let enrichedCandidate = { ...item.cand };
    if (enrichedCandidate.resourceType === 'youtube_video' && enrichedCandidate.videoId) {
      const details = await getVideoMetadata({
        videoId: enrichedCandidate.videoId,
        domainId,
        subjectId,
        chapterId: chapter._id,
      });
      if (details?.available) {
        enrichedCandidate = {
          ...enrichedCandidate,
          description: details.description || enrichedCandidate.description,
          duration: details.duration || enrichedCandidate.duration,
          viewCount: details.viewCount ?? enrichedCandidate.viewCount,
          publishedAt: details.publishedAt || enrichedCandidate.publishedAt,
          videoChapters: details.videoChapters || [],
          thumbnailUrl: details.thumbnailUrl || enrichedCandidate.thumbnailUrl,
        };
      }
    }

    const res = await upsertDiscoveredYouTubeResource({
      domainId,
      subjectId,
      chapterId: chapter._id,
      topicId: primaryTopicId,
      candidate: enrichedCandidate,
      evaluation: item.evaluation,
      queryUsed,
      autoApproveThreshold,
    });

    if (!res.skipped && res.resource) {
      stored.push(res);
    }
  }

  return {
    chapterId: chapter._id,
    chapterTitle: chapter.title,
    subjectName,
    domainName,
    queryUsed,
    fromCache,
    discoveredCount: candidates.length,
    shortlistedCount: stored.length,
    resources: stored.map((s) => s.resource),
  };
};

export const getResourceCoverageStats = async () => {
  const [domains, subjects, chapters, resources] = await Promise.all([
    Domain.find({ isPublished: true, isArchived: { $ne: true } }).select('name slug').sort({ order: 1 }).lean(),
    Subject.find({ isPublished: true, isArchived: { $ne: true } }).select('name domainId').lean(),
    Chapter.find({ isPublished: { $ne: false }, isArchived: { $ne: true } }).select('title subjectId').lean(),
    LearningResource.find({ status: { $ne: 'archived' } })
      .select('domainId subjectId chapterId resourceType approvalStatus verificationStatus url')
      .lean(),
  ]);

  const isYt = (r) =>
    r.resourceType === 'youtube_video' ||
    r.resourceType === 'youtube_playlist' ||
    r.resourceType === 'video' ||
    /youtube\.com|youtu\.be/i.test(r.url || '');

  const chaptersWithDocs = new Set();
  const chaptersWithYt = new Set();
  const statusCounts = {
    approved: 0,
    under_review: 0,
    discovered: 0,
    rejected: 0,
    unavailable: 0,
  };

  for (const r of resources) {
    const st = r.approvalStatus || 'approved';
    if (statusCounts[st] !== undefined) statusCounts[st] += 1;
    if (!r.chapterId) continue;
    const cid = r.chapterId.toString();
    if (isYt(r) && st === 'approved') chaptersWithYt.add(cid);
    else if (!isYt(r) && st === 'approved') chaptersWithDocs.add(cid);
  }

  const subjectByDomain = new Map();
  subjects.forEach((s) => {
    const did = s.domainId?.toString();
    if (!did) return;
    if (!subjectByDomain.has(did)) subjectByDomain.set(did, []);
    subjectByDomain.get(did).push(s);
  });

  const chaptersBySubject = new Map();
  chapters.forEach((c) => {
    const sid = c.subjectId?.toString();
    if (!sid) return;
    if (!chaptersBySubject.has(sid)) chaptersBySubject.set(sid, []);
    chaptersBySubject.get(sid).push(c);
  });

  const domainBreakdown = domains.map((d) => {
    const domSubjects = subjectByDomain.get(d._id.toString()) || [];
    const domChapters = domSubjects.flatMap((s) => chaptersBySubject.get(s._id.toString()) || []);
    const docCovered = domChapters.filter((c) => chaptersWithDocs.has(c._id.toString())).length;
    const ytCovered = domChapters.filter((c) => chaptersWithYt.has(c._id.toString())).length;
    return {
      domainId: d._id,
      name: d.name,
      subjectCount: domSubjects.length,
      chapterCount: domChapters.length,
      chaptersWithDocs: docCovered,
      chaptersWithYouTube: ytCovered,
    };
  });

  return {
    activeProvider: getActiveYouTubeProvider(),
    totals: {
      domains: domains.length,
      subjects: subjects.length,
      chapters: chapters.length,
      totalResources: resources.length,
      chaptersWithDocs: chaptersWithDocs.size,
      chaptersWithYouTube: chaptersWithYt.size,
      chaptersMissingYouTube: Math.max(0, chapters.length - chaptersWithYt.size),
      ...statusCounts,
    },
    domainBreakdown,
  };
};

export const getApiUsageSummary = async () => {
  const [recentLogs, totals] = await Promise.all([
    ApiUsageLog.find().sort({ createdAt: -1 }).limit(30).lean(),
    ApiUsageLog.aggregate([
      {
        $group: {
          _id: { provider: '$provider', cachedHit: '$cachedHit', success: '$success' },
          requests: { $sum: '$requestCount' },
          events: { $sum: 1 },
        },
      },
    ]),
  ]);

  let liveRequests = 0;
  let cacheHits = 0;
  let failures = 0;

  for (const row of totals) {
    if (row._id.cachedHit) cacheHits += row.events;
    else if (row._id.success) liveRequests += row.requests;
    else failures += row.events;
  }

  return {
    activeProvider: getActiveYouTubeProvider(),
    summary: { liveRequests, cacheHits, failures },
    recentLogs,
  };
};
