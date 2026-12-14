import LearningResource from '../../models/LearningResource.js';
import {
  findDuplicateResource,
  validateYouTubeCandidate,
} from './resourceVerificationService.js';
import { ApiError } from '../../utils/apiError.js';

export const upsertDiscoveredYouTubeResource = async ({
  domainId,
  subjectId,
  chapterId,
  topicId,
  candidate,
  evaluation,
  queryUsed,
  autoApproveThreshold = null,
}) => {
  const validation = validateYouTubeCandidate(candidate);
  if (!validation.valid) {
    return { skipped: true, reason: validation.reason };
  }

  const existing = await findDuplicateResource({
    chapterId,
    videoId: validation.videoId,
    url: validation.canonicalUrl,
  });

  const score = evaluation?.aiRelevanceScore ?? null;
  const shouldAutoApprove =
    typeof autoApproveThreshold === 'number' &&
    score !== null &&
    score >= autoApproveThreshold &&
    evaluation?.aiCategory !== 'Not Relevant';

  const approvalStatus = shouldAutoApprove ? 'approved' : 'under_review';
  const status = shouldAutoApprove ? 'published' : 'draft';

  const payload = {
    domainId,
    subjectId,
    chapterId,
    topicId: topicId || null,
    title: candidate.title,
    description: candidate.description || '',
    provider: candidate.channelName || 'YouTube',
    author: candidate.channelName || '',
    url: validation.canonicalUrl,
    resourceType: validation.isPlaylist ? 'youtube_playlist' : 'youtube_video',
    videoId: validation.videoId,
    channelName: candidate.channelName || '',
    channelUrl: candidate.channelUrl || '',
    thumbnailUrl: candidate.thumbnailUrl || '',
    duration: candidate.duration || '',
    viewCount: candidate.viewCount ?? null,
    publishedAt: candidate.publishedAt || null,
    videoChapters: candidate.videoChapters || [],
    difficulty: evaluation?.difficulty || 'beginner',
    isFree: true,
    isOfficial: false,
    isVerified: true,
    verificationStatus: 'verified',
    verificationSource: candidate.provider || 'youtube_discovery',
    discoveryProvider: candidate.provider || '',
    searchQueryUsed: queryUsed || '',
    aiRelevanceScore: score,
    aiCategory: evaluation?.aiCategory || '',
    aiEvaluationDetails: evaluation?.aiEvaluationDetails || null,
    verifiedAt: new Date(),
    lastRefreshedAt: new Date(),
  };

  if (existing) {
    // Preserve admin-approved status if already approved/rejected
    const updated = await LearningResource.findByIdAndUpdate(
      existing._id,
      { $set: payload },
      { new: true }
    ).lean();
    return { resource: updated, created: false };
  }

  const created = await LearningResource.create({
    ...payload,
    approvalStatus,
    status,
    isPublished: shouldAutoApprove,
  });
  return { resource: created.toObject(), created: true };
};

export const setResourceApprovalStatus = async (
  resourceId,
  nextApprovalStatus,
  { reason = '', adminId = null } = {}
) => {
  const allowed = ['approved', 'rejected', 'under_review', 'unavailable', 'archived'];
  if (!allowed.includes(nextApprovalStatus)) {
    throw new ApiError(400, `Invalid approval status: ${nextApprovalStatus}`);
  }

  const isApproved = nextApprovalStatus === 'approved';
  const isArchived = nextApprovalStatus === 'archived';
  const isRejected = nextApprovalStatus === 'rejected';
  const update = {
    approvalStatus: nextApprovalStatus,
    status: isApproved ? 'published' : isArchived ? 'archived' : 'draft',
    isPublished: isApproved,
    ...(isApproved
      ? { isVerified: true, verificationStatus: 'verified', verifiedAt: new Date(), rejectionReason: '' }
      : {}),
    ...(isRejected ? { rejectionReason: reason.trim() || 'Rejected by admin' } : {}),
  };

  const doc = await LearningResource.findByIdAndUpdate(
    resourceId,
    {
      $set: update,
      $push: {
        reviewHistory: {
          action: nextApprovalStatus,
          reason: reason.trim(),
          adminId,
          at: new Date(),
        },
      },
    },
    { new: true }
  ).lean();
  if (!doc) throw new ApiError(404, 'Learning resource not found.');
  return doc;
};
