import Chapter from '../../models/Chapter.js';
import Topic from '../../models/Topic.js';
import ResourceSearchCache from '../../models/ResourceSearchCache.js';
import ApiUsageLog from '../../models/ApiUsageLog.js';
import {
  getActiveYouTubeProvider,
  searchVideosViaProvider,
} from './youtubeProviderAdapter.js';
import { ApiError } from '../../utils/apiError.js';

const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

export const buildChapterQueries = ({ subjectName, chapterTitle, subtopics = [] }) => {
  const cleanSubject = (subjectName || '').trim();
  const cleanChapter = (chapterTitle || '').trim();
  const q1 = `${cleanSubject} ${cleanChapter} tutorial explained`.trim();
  const q2 = subtopics.length > 0
    ? `${cleanChapter} ${subtopics.slice(0, 2).join(' ')} practical examples`.trim()
    : `${cleanChapter} complete lecture`.trim();
  return [q1, q2];
};

const isShortOrNoise = (candidate) => {
  const title = (candidate.title || '').toLowerCase();
  if (title.includes('#shorts') || (candidate.url || '').includes('/shorts/')) return true;
  // Filter ultra-short clips like 0:35 if duration is parsed
  if (/^0:[0-5]\d$/.test(candidate.duration || '')) return true;
  return false;
};

export const discoverVideosForChapter = async ({
  chapterId,
  customQuery = '',
  forceRefresh = false,
  maxCandidates = 6,
}) => {
  const chapter = await Chapter.findById(chapterId)
    .populate({
      path: 'subjectId',
      select: 'name domainId',
      populate: { path: 'domainId', select: 'name' },
    })
    .lean();

  if (!chapter) throw new ApiError(404, 'Chapter not found.');

  const topics = await Topic.find({ chapterId }).select('title importantConcepts').lean();
  const subtopics = topics.flatMap((t) => [t.title, ...(t.importantConcepts || []).slice(0, 2)]).slice(0, 4);

  const queries = customQuery.trim()
    ? [customQuery.trim()]
    : buildChapterQueries({
        subjectName: chapter.subjectId?.name,
        chapterTitle: chapter.title,
        subtopics,
      });

  const primaryQuery = queries[0];
  const provider = getActiveYouTubeProvider();
  const cacheKey = `yt_search:${provider}:${chapterId}:${primaryQuery.toLowerCase()}`;

  if (!forceRefresh) {
    const cached = await ResourceSearchCache.findOne({
      cacheKey,
      expiresAt: { $gt: new Date() },
    });
    if (cached) {
      cached.hitCount += 1;
      await cached.save();
      await ApiUsageLog.create({
        provider,
        operation: 'youtube_search',
        query: primaryQuery,
        success: true,
        cachedHit: true,
        requestCount: 0,
        domainId: chapter.subjectId?.domainId?._id || null,
        subjectId: chapter.subjectId?._id || null,
        chapterId: chapter._id,
      });
      return {
        chapter,
        topics,
        queryUsed: primaryQuery,
        fromCache: true,
        candidates: cached.results || [],
      };
    }
  }

  let searchResult;
  try {
    searchResult = await searchVideosViaProvider(primaryQuery, maxCandidates + 3);
    await ApiUsageLog.create({
      provider: searchResult.provider,
      operation: 'youtube_search',
      query: primaryQuery,
      success: true,
      cachedHit: false,
      requestCount: 1,
      domainId: chapter.subjectId?.domainId?._id || null,
      subjectId: chapter.subjectId?._id || null,
      chapterId: chapter._id,
    });
  } catch (err) {
    await ApiUsageLog.create({
      provider,
      operation: 'youtube_search',
      query: primaryQuery,
      success: false,
      statusCode: err.statusCode || 500,
      errorMessage: err.message,
      cachedHit: false,
      requestCount: 1,
      domainId: chapter.subjectId?.domainId?._id || null,
      subjectId: chapter.subjectId?._id || null,
      chapterId: chapter._id,
    });
    throw err;
  }

  // Deduplicate & filter Shorts/noise
  const seenIds = new Set();
  const filtered = [];
  for (const cand of searchResult.candidates || []) {
    if (!cand.videoId || seenIds.has(cand.videoId) || isShortOrNoise(cand)) continue;
    seenIds.add(cand.videoId);
    filtered.push(cand);
    if (filtered.length >= maxCandidates) break;
  }

  await ResourceSearchCache.findOneAndUpdate(
    { cacheKey },
    {
      $set: {
        provider: searchResult.provider,
        operation: 'youtube_search',
        query: primaryQuery,
        chapterId: chapter._id,
        results: filtered,
        expiresAt: new Date(Date.now() + CACHE_TTL_MS),
      },
    },
    { upsert: true, new: true }
  );

  return {
    chapter,
    topics,
    queryUsed: primaryQuery,
    fromCache: false,
    candidates: filtered,
  };
};
