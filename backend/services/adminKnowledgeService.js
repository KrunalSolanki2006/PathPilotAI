import Domain from '../models/Domain.js';
import Subject from '../models/Subject.js';
import Chapter from '../models/Chapter.js';
import Topic from '../models/Topic.js';
import LearningResource from '../models/LearningResource.js';
import RoadmapTemplate from '../models/RoadmapTemplate.js';
import { ApiError } from '../utils/apiError.js';

const isValidHttpUrl = (str) => {
  try {
    const parsed = new URL(str);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export const getKnowledgeBaseOverview = async ({ domainId, status, search }) => {
  const domainFilter = {};
  if (domainId && domainId !== 'all') domainFilter._id = domainId;
  if (status === 'published') {
    domainFilter.isPublished = true;
    domainFilter.isArchived = { $ne: true };
  } else if (status === 'archived') {
    domainFilter.isArchived = true;
  } else if (status === 'draft') {
    domainFilter.isPublished = false;
    domainFilter.isArchived = { $ne: true };
  }

  const [domains, subjects, chapters, topics] = await Promise.all([
    Domain.find(domainFilter).sort({ order: 1, name: 1 }).lean(),
    Subject.find().sort({ order: 1, name: 1 }).lean(),
    Chapter.find().sort({ order: 1, title: 1 }).lean(),
    Topic.find().sort({ order: 1, title: 1 }).lean(),
  ]);

  const q = (search || '').trim().toLowerCase();
  const filterBySearch = (text) => !q || (text || '').toLowerCase().includes(q);

  return {
    domains: domains.filter((d) => filterBySearch(d.name) || subjects.some((s) => s.domainId.toString() === d._id.toString() && filterBySearch(s.name))),
    subjects: subjects.filter((s) => filterBySearch(s.name) || filterBySearch(s.description)),
    chapters: chapters.filter((c) => filterBySearch(c.title)),
    topics: topics.filter((t) => filterBySearch(t.title) || filterBySearch(t.description)),
  };
};

export const listAdminResourcesFiltered = async ({
  status,
  resourceType,
  domainId,
  subjectId,
  chapterId,
  approvalStatus,
  verificationStatus,
  search,
  limit = 80,
}) => {
  const filter = {};
  if (status && status !== 'all') filter.status = status;
  if (resourceType && resourceType !== 'all') filter.resourceType = resourceType;
  if (domainId && domainId !== 'all') filter.domainId = domainId;
  if (subjectId && subjectId !== 'all') filter.subjectId = subjectId;
  if (chapterId && chapterId !== 'all') filter.chapterId = chapterId;
  if (approvalStatus && approvalStatus !== 'all') filter.approvalStatus = approvalStatus;
  if (verificationStatus && verificationStatus !== 'all') {
    filter.verificationStatus = verificationStatus;
  }
  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: regex }, { provider: regex }, { channelName: regex }, { description: regex }];
  }

  return LearningResource.find(filter)
    .populate('domainId', 'name')
    .populate('subjectId', 'name')
    .populate('chapterId', 'title')
    .populate('topicId', 'title')
    .sort({ createdAt: -1 })
    .limit(Math.min(200, Number(limit) || 80))
    .lean();
};

export const createValidatedResource = async (data) => {
  if (!data.title || !data.title.trim()) {
    throw new ApiError(400, 'Resource title is required.');
  }
  if (!isValidHttpUrl(data.url)) {
    throw new ApiError(400, 'Please provide a valid http:// or https:// resource URL.');
  }

  const status = ['draft', 'published', 'archived'].includes(data.status)
    ? data.status
    : 'published';

  return LearningResource.create({
    ...data,
    status,
    isPublished: status === 'published',
    verifiedAt: status === 'published' ? new Date() : null,
  });
};

export const updateValidatedResource = async (id, data) => {
  if (data.url !== undefined && !isValidHttpUrl(data.url)) {
    throw new ApiError(400, 'Please provide a valid http:// or https:// resource URL.');
  }
  const update = { ...data };
  if (update.status) {
    update.isPublished = update.status === 'published';
  }
  const updated = await LearningResource.findByIdAndUpdate(
    id,
    { $set: update },
    { new: true, runValidators: true }
  );
  if (!updated) throw new ApiError(404, 'Learning resource not found.');
  return updated;
};

export const updateResourceStatus = async (id, status) => {
  if (!['draft', 'published', 'archived'].includes(status)) {
    throw new ApiError(400, 'Invalid resource status.');
  }
  const updated = await LearningResource.findByIdAndUpdate(
    id,
    {
      $set: {
        status,
        isPublished: status === 'published',
        ...(status === 'published' ? { verifiedAt: new Date() } : {}),
      },
    },
    { new: true }
  );
  if (!updated) throw new ApiError(404, 'Learning resource not found.');
  return updated;
};

export const listAdminRoadmapTemplates = async () => {
  return RoadmapTemplate.find()
    .populate('careerId', 'title')
    .sort({ updatedAt: -1 })
    .lean();
};

export const getAdminRoadmapTemplateById = async (id) => {
  const tpl = await RoadmapTemplate.findById(id)
    .populate('careerId', 'title')
    .populate('stages.topicIds', 'title')
    .populate('stages.resourceIds', 'title url')
    .lean();
  if (!tpl) throw new ApiError(404, 'Roadmap template not found.');
  return tpl;
};

export const createAdminRoadmapTemplate = async (data) => {
  if (!data.title || !data.title.trim()) {
    throw new ApiError(400, 'Roadmap template title is required.');
  }
  const status = ['draft', 'published', 'archived'].includes(data.status)
    ? data.status
    : 'published';

  return RoadmapTemplate.create({
    ...data,
    status,
    isActive: status === 'published',
  });
};

export const updateAdminRoadmapTemplate = async (id, data) => {
  const update = { ...data };
  if (update.status) {
    update.isActive = update.status === 'published';
  }
  const updated = await RoadmapTemplate.findByIdAndUpdate(
    id,
    { $set: update },
    { new: true, runValidators: true }
  );
  if (!updated) throw new ApiError(404, 'Roadmap template not found.');
  return updated;
};

export const updateRoadmapTemplateStatus = async (id, status) => {
  if (!['draft', 'published', 'archived'].includes(status)) {
    throw new ApiError(400, 'Invalid roadmap template status.');
  }
  const updated = await RoadmapTemplate.findByIdAndUpdate(
    id,
    { $set: { status, isActive: status === 'published' } },
    { new: true }
  );
  if (!updated) throw new ApiError(404, 'Roadmap template not found.');
  return updated;
};
