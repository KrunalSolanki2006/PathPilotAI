import Career from '../models/Career.js';
import StudentProfile from '../models/StudentProfile.js';
import { asyncHandler, ApiError } from '../utils/apiError.js';
import { generateCareerRecommendations } from '../services/careerMatchingService.js';
import { getCareerMarketInsights } from '../services/industryIntelligenceService.js';
import { getResourcesForCareerSkill } from '../services/careerResourceService.js';

export const getCareers = asyncHandler(async (req, res) => {
  const { search, domain } = req.query;
  const filter = { isActive: true, status: { $ne: 'archived' } };

  if (domain && domain !== 'all') {
    filter.domainCategory = domain;
  }
  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: regex }, { description: regex }];
  }

  const careers = await Career.find(filter).sort({ title: 1 }).lean();
  res.status(200).json({ success: true, data: { careers } });
});

export const getCareerById = asyncHandler(async (req, res) => {
  const career = await Career.findById(req.params.careerId).lean();
  if (!career) throw new ApiError(404, 'Career not found.');
  res.status(200).json({ success: true, data: { career } });
});

export const getCareerRecommendations = asyncHandler(async (req, res) => {
  const data = await generateCareerRecommendations(req.user._id);
  res.status(200).json({ success: true, data });
});

export const getMarketInsights = asyncHandler(async (req, res) => {
  const allowRefresh = req.query.refresh === 'true';
  const data = await getCareerMarketInsights(req.params.careerId, { allowRefresh });
  res.status(200).json({ success: true, data });
});

export const selectTargetCareer = asyncHandler(async (req, res) => {
  const career = await Career.findById(req.params.careerId).lean();
  if (!career) throw new ApiError(404, 'Career not found.');

  const profile = await StudentProfile.findOneAndUpdate(
    { userId: req.user._id },
    {
      $set: { desiredCareer: career.title },
      $addToSet: { targetCareers: career._id },
    },
    { new: true, upsert: true }
  );

  res.status(200).json({
    success: true,
    message: `Selected "${career.title}" as your target career.`,
    data: { desiredCareer: profile.desiredCareer, careerId: career._id },
  });
});

export const getCareerSkillResources = asyncHandler(async (req, res) => {
  const data = await getResourcesForCareerSkill(req.params.careerId, req.query.skill);
  res.status(200).json({ success: true, data });
});
