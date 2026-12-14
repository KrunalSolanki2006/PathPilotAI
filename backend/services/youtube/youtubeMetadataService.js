import ResourceSearchCache from '../../models/ResourceSearchCache.js';
import ApiUsageLog from '../../models/ApiUsageLog.js';
import {
  fetchVideoDetailsViaProvider,
  getActiveYouTubeProvider,
} from './youtubeProviderAdapter.js';

const DETAILS_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export const getVideoMetadata = async ({
  videoId,
  domainId = null,
  subjectId = null,
  chapterId = null,
  forceRefresh = false,
}) => {
  if (!videoId) return { available: false, error: 'Missing videoId' };

  const provider = getActiveYouTubeProvider();
  const cacheKey = `yt_video:${provider}:${videoId}`;

  if (!forceRefresh) {
    const cached = await ResourceSearchCache.findOne({
      cacheKey,
      expiresAt: { $gt: new Date() },
    });
    if (cached?.results) {
      cached.hitCount += 1;
      await cached.save();
      return { ...cached.results, fromCache: true };
    }
  }

  try {
    const details = await fetchVideoDetailsViaProvider(videoId);
    await ApiUsageLog.create({
      provider,
      operation: 'youtube_video_details',
      query: videoId,
      success: Boolean(details.available),
      errorMessage: details.available ? '' : details.error || 'Unavailable',
      cachedHit: false,
      requestCount: 1,
      domainId,
      subjectId,
      chapterId,
    });

    if (details.available) {
      await ResourceSearchCache.findOneAndUpdate(
        { cacheKey },
        {
          $set: {
            provider,
            operation: 'youtube_video_details',
            query: videoId,
            chapterId,
            results: details,
            expiresAt: new Date(Date.now() + DETAILS_TTL_MS),
          },
        },
        { upsert: true, new: true }
      );
    }

    return { ...details, fromCache: false };
  } catch (err) {
    await ApiUsageLog.create({
      provider,
      operation: 'youtube_video_details',
      query: videoId,
      success: false,
      statusCode: err.statusCode || 500,
      errorMessage: err.message,
      cachedHit: false,
      requestCount: 1,
      domainId,
      subjectId,
      chapterId,
    });
    return { available: false, error: err.message };
  }
};
