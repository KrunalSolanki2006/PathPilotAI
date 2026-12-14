import LearningResource from '../../models/LearningResource.js';
import { getVideoMetadata } from './youtubeMetadataService.js';
import { verifyResourceAvailability } from './resourceVerificationService.js';

export const refreshStaleYouTubeResources = async ({ limit = 10, resourceIds = [] } = {}) => {
  const staleCutoff = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);

  const filter = resourceIds.length
    ? { _id: { $in: resourceIds }, videoId: { $ne: '' } }
    : {
        resourceType: { $in: ['youtube_video', 'video'] },
        videoId: { $ne: '' },
        approvalStatus: { $nin: ['archived', 'rejected'] },
        $or: [{ lastRefreshedAt: null }, { lastRefreshedAt: { $lt: staleCutoff } }],
      };

  const targets = await LearningResource.find(filter).limit(limit).lean();
  const results = [];

  for (const res of targets) {
    const meta = await getVideoMetadata({
      videoId: res.videoId,
      domainId: res.domainId,
      subjectId: res.subjectId,
      chapterId: res.chapterId,
      forceRefresh: true,
    });
    const updated = await verifyResourceAvailability(res._id, meta);
    results.push({
      resourceId: res._id,
      title: res.title,
      available: Boolean(meta.available),
      verificationStatus: updated?.verificationStatus,
    });
  }

  return { refreshedCount: results.length, results };
};
