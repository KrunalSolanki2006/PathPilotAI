import LearningResource from '../../models/LearningResource.js';
import {
  extractYouTubePlaylistId,
  extractYouTubeVideoId,
} from './youtubeProviderAdapter.js';

export const validateYouTubeCandidate = (candidate) => {
  const url = String(candidate.url || '').trim();
  if (!url) return { valid: false, reason: 'Missing URL' };

  const isPlaylist =
    candidate.resourceType === 'youtube_playlist' || /youtube\.com\/playlist/i.test(url);
  const extractedId = isPlaylist
    ? candidate.videoId || extractYouTubePlaylistId(url)
    : candidate.videoId || extractYouTubeVideoId(url);

  if (!extractedId) {
    return { valid: false, reason: 'Invalid YouTube video or playlist identifier' };
  }

  const canonicalUrl = isPlaylist
    ? `https://www.youtube.com/playlist?list=${extractedId}`
    : `https://www.youtube.com/watch?v=${extractedId}`;

  return {
    valid: true,
    isPlaylist,
    videoId: extractedId,
    canonicalUrl,
  };
};

export const findDuplicateResource = async ({ chapterId, videoId, url }) => {
  const orConditions = [];
  if (videoId) orConditions.push({ chapterId, videoId });
  if (url) orConditions.push({ chapterId, url });
  if (orConditions.length === 0) return null;

  return LearningResource.findOne({ $or: orConditions }).lean();
};

export const verifyResourceAvailability = async (resourceId, metadataResult) => {
  const update = metadataResult?.available
    ? {
        isVerified: true,
        verificationStatus: 'verified',
        verifiedAt: new Date(),
        lastRefreshedAt: new Date(),
        ...(metadataResult.duration ? { duration: metadataResult.duration } : {}),
        ...(metadataResult.viewCount !== null ? { viewCount: metadataResult.viewCount } : {}),
        ...(metadataResult.thumbnailUrl ? { thumbnailUrl: metadataResult.thumbnailUrl } : {}),
        ...(metadataResult.videoChapters?.length
          ? { videoChapters: metadataResult.videoChapters }
          : {}),
      }
    : {
        isVerified: false,
        verificationStatus: 'unavailable',
        approvalStatus: 'unavailable',
        isPublished: false,
        lastRefreshedAt: new Date(),
      };

  return LearningResource.findByIdAndUpdate(resourceId, { $set: update }, { new: true }).lean();
};
