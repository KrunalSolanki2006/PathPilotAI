import Career from '../models/Career.js';
import JobMarketSnapshot from '../models/JobMarketSnapshot.js';
import { getCareerMarketInsights } from './industryIntelligenceService.js';
import { ApiError } from '../utils/apiError.js';

const slugify = (str) =>
  (str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export const listAdminCareers = async ({ search, domain, status }) => {
  const filter = {};
  if (domain && domain !== 'all') filter.domainCategory = domain;
  if (status && status !== 'all') filter.status = status;
  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: regex }, { description: regex }];
  }
  return Career.find(filter).sort({ title: 1 }).lean();
};

export const getAdminCareerById = async (id) => {
  const career = await Career.findById(id)
    .populate('roadmapTemplateId', 'title')
    .populate('recommendedResourceIds', 'title url')
    .lean();
  if (!career) throw new ApiError(404, 'Career not found.');
  return career;
};

export const createAdminCareer = async (data) => {
  if (!data.title || !data.description) {
    throw new ApiError(400, 'Career title and description are required.');
  }
  const status = ['draft', 'published', 'archived'].includes(data.status)
    ? data.status
    : 'published';

  return Career.create({
    ...data,
    slug: data.slug || slugify(data.title),
    status,
    isActive: status === 'published',
  });
};

export const updateAdminCareer = async (id, data) => {
  const update = { ...data };
  if (update.status) {
    update.isActive = update.status === 'published';
  }
  const updated = await Career.findByIdAndUpdate(
    id,
    { $set: update },
    { new: true, runValidators: true }
  );
  if (!updated) throw new ApiError(404, 'Career not found.');
  return updated;
};

export const updateAdminCareerStatus = async (id, status) => {
  if (!['draft', 'published', 'archived'].includes(status)) {
    throw new ApiError(400, 'Invalid career status.');
  }
  const updated = await Career.findByIdAndUpdate(
    id,
    { $set: { status, isActive: status === 'published' } },
    { new: true }
  );
  if (!updated) throw new ApiError(404, 'Career not found.');
  return updated;
};

export const getCareerSkillsConfig = async (id) => {
  const career = await Career.findById(id)
    .select('title requiredSkills preferredSkills toolsAndTechnologies relevantSubjects')
    .lean();
  if (!career) throw new ApiError(404, 'Career not found.');
  return career;
};

export const updateCareerSkillsConfig = async (
  id,
  { requiredSkills = [], preferredSkills = [] }
) => {
  const sanitized = requiredSkills
    .filter((s) => s.name && s.name.trim())
    .map((s) => ({
      name: s.name.trim(),
      minProficiency: Math.max(1, Math.min(5, Number(s.minProficiency) || 3)),
      importance: s.importance === 'good-to-have' ? 'good-to-have' : 'must-have',
      weight: Math.max(1, Math.min(10, Number(s.weight) || 7)),
      prerequisites: Array.isArray(s.prerequisites) ? s.prerequisites : [],
    }));

  const updated = await Career.findByIdAndUpdate(
    id,
    {
      $set: {
        requiredSkills: sanitized,
        preferredSkills: preferredSkills.map((p) => p.trim()).filter(Boolean),
      },
    },
    { new: true, runValidators: true }
  ).select('title requiredSkills preferredSkills');

  if (!updated) throw new ApiError(404, 'Career not found.');
  return updated;
};

// ==========================================
// INDUSTRY INTELLIGENCE ANALYTICS & REFRESH
// ==========================================
export const getAdminIndustryOverview = async () => {
  const snapshots = await JobMarketSnapshot.find({ refreshStatus: 'success' })
    .populate('careerId', 'title')
    .sort({ fetchedAt: -1 })
    .lean();

  // Deduplicate to latest snapshot per career for clean aggregation
  const latestByCareer = new Map();
  snapshots.forEach((s) => {
    const cid = s.careerId?._id?.toString() || s.searchQuery;
    if (!latestByCareer.has(cid)) latestByCareer.set(cid, s);
  });

  const activeSnaps = Array.from(latestByCareer.values());
  const listingsByCareer = activeSnaps.map((s) => ({
    career: s.careerId?.title || s.searchQuery,
    listings: s.totalListings || 0,
  }));

  const skillCounts = new Map();
  const locationCounts = new Map();
  const employmentTypeCounts = new Map();

  activeSnaps.forEach((snap) => {
    (snap.extractedSkills || []).forEach((es) => {
      skillCounts.set(
        es.skillName,
        (skillCounts.get(es.skillName) || 0) + (es.supportingListingsCount || 1)
      );
    });
    (snap.jobs || []).forEach((job) => {
      const loc = (job.location || 'India').split(',')[0].trim();
      locationCounts.set(loc, (locationCounts.get(loc) || 0) + 1);

      const emp = job.experience || 'Not specified';
      employmentTypeCounts.set(emp, (employmentTypeCounts.get(emp) || 0) + 1);
    });
  });

  return {
    disclaimer:
      'Collected job listing data from SerpAPI Google Jobs snapshots. This does not represent the entire Indian job market.',
    totalSnapshots: snapshots.length,
    totalCollectedListings: activeSnaps.reduce((acc, s) => acc + (s.totalListings || 0), 0),
    listingsByCareer,
    topDetectedSkills: Array.from(skillCounts.entries())
      .map(([skill, count]) => ({ skill, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10),
    listingsByLocation: Array.from(locationCounts.entries())
      .map(([location, count]) => ({ location, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8),
    employmentTypes: Array.from(employmentTypeCounts.entries()).map(([type, count]) => ({
      type,
      count,
    })),
  };
};

export const getAdminIndustryJobs = async ({ careerId, location, search }) => {
  const filter = { refreshStatus: 'success' };
  if (careerId && careerId !== 'all') filter.careerId = careerId;
  if (location && location !== 'all') filter.location = new RegExp(location, 'i');

  const snapshots = await JobMarketSnapshot.find(filter)
    .populate('careerId', 'title')
    .sort({ fetchedAt: -1 })
    .limit(20)
    .lean();

  const q = (search || '').trim().toLowerCase();
  const jobs = [];
  snapshots.forEach((snap) => {
    (snap.jobs || []).forEach((job) => {
      if (
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q)
      ) {
        jobs.push({
          ...job,
          careerTitle: snap.careerId?.title || snap.searchQuery,
          snapshotFetchedAt: snap.fetchedAt,
        });
      }
    });
  });

  return jobs.slice(0, 60);
};

export const triggerAdminIndustryRefresh = async ({ careerId, location = 'India', query = '' }) => {
  if (!careerId) throw new ApiError(400, 'Please select a career to refresh.');
  return getCareerMarketInsights(careerId, {
    allowRefresh: true,
    location: location || 'India',
    customQuery: query,
  });
};

export const getAdminIndustryRefreshHistory = async () => {
  return JobMarketSnapshot.find()
    .populate('careerId', 'title')
    .select('careerId searchQuery location totalListings fetchedAt expiresAt refreshStatus errorMessage')
    .sort({ fetchedAt: -1 })
    .limit(25)
    .lean();
};
