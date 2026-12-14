import Career from '../models/Career.js';
import StudentProfile from '../models/StudentProfile.js';
import JobMarketSnapshot from '../models/JobMarketSnapshot.js';
import AssessmentAttempt from '../models/AssessmentAttempt.js';
import '../models/Subject.js';
import SkillGapReport from '../models/SkillGapReport.js';
import { ApiError } from '../utils/apiError.js';

const normalize = (s) => (s || '').toString().trim().toLowerCase();

const PROFICIENCY_TO_SCALE = {
  beginner: 1.5,
  intermediate: 3.0,
  advanced: 4.5,
};

const buildSuggestedAction = (skillName, gap, prerequisites = []) => {
  if (gap >= 3) {
    const prereqText =
      prerequisites.length > 0 ? ` Start with ${prerequisites.join(', ')} first.` : '';
    return `High-priority foundation: study ${skillName} in the CS Learning Hub and build a small hands-on project.${prereqText}`;
  }
  if (gap >= 1.5) {
    return `Practice ${skillName} with targeted exercises and solve interview questions to move from intermediate to job-ready.`;
  }
  return `Maintain proficiency in ${skillName} through periodic mock interview review.`;
};

export const analyzeSkillGap = async (userId, careerId) => {
  const [career, profile, latestSnapshot, assessments] = await Promise.all([
    Career.findById(careerId).lean(),
    StudentProfile.findOne({ userId }).lean(),
    JobMarketSnapshot.findOne({ careerId }).sort({ fetchedAt: -1 }).lean(),
    AssessmentAttempt.find({ userId }).populate('subjectId', 'name').lean(),
  ]);

  if (!career) throw new ApiError(404, 'Selected career not found.');

  const safeProfile = profile || {};
  const hasProfileSkills =
    (safeProfile.skills?.length || 0) > 0 || (safeProfile.programmingLanguages?.length || 0) > 0;

  const profileNotice = hasProfileSkills
    ? ''
    : 'Your profile currently has no self-reported technical skills or programming languages. Missing skills below reflect unrecorded profile data rather than confirmed zero knowledge—update My Profile or take assessments for an accurate baseline.';

  // Build student skill map on 0-5 scale
  const studentSkillMap = new Map();
  (safeProfile.skills || []).forEach((s) => {
    studentSkillMap.set(normalize(s.name), PROFICIENCY_TO_SCALE[s.proficiency] || 1.5);
  });
  (safeProfile.programmingLanguages || []).forEach((lang) => {
    const key = normalize(lang);
    if (!studentSkillMap.has(key)) studentSkillMap.set(key, 2.5);
  });
  (safeProfile.toolsAndTechnologies || []).forEach((tool) => {
    const key = normalize(tool);
    if (!studentSkillMap.has(key)) studentSkillMap.set(key, 2.0);
  });

  // Assessment validation map
  const assessmentMap = new Map();
  assessments.forEach((attempt) => {
    if (attempt.subjectId?.name && attempt.totalQuestions > 0) {
      const pct =
        attempt.score > attempt.totalQuestions && attempt.score <= 100
          ? attempt.score / 100
          : Math.min(1, attempt.score / attempt.totalQuestions);
      const assessedScale = Math.round(pct * 5 * 10) / 10;
      assessmentMap.set(normalize(attempt.subjectId.name), assessedScale);
    }
  });

  // Industry observed skill frequency map
  const industryMap = new Map();
  if (latestSnapshot?.extractedSkills?.length) {
    const maxListings = Math.max(1, latestSnapshot.totalListings || 1);
    latestSnapshot.extractedSkills.forEach((es) => {
      const relevance = Math.min(100, Math.round((es.supportingListingsCount / maxListings) * 100));
      industryMap.set(normalize(es.skillName), relevance);
    });
  }

  const items = (career.requiredSkills || []).map((req) => {
    const reqKey = normalize(req.name);
    let currentProficiency = 0;

    for (const [sKey, sVal] of studentSkillMap.entries()) {
      if (sKey === reqKey || sKey.includes(reqKey) || reqKey.includes(sKey)) {
        currentProficiency = Math.max(currentProficiency, sVal);
      }
    }

    let isAssessmentValidated = false;
    for (const [aKey, aVal] of assessmentMap.entries()) {
      if (aKey === reqKey || aKey.includes(reqKey) || reqKey.includes(aKey)) {
        currentProficiency = Math.max(currentProficiency, aVal);
        isAssessmentValidated = true;
      }
    }

    const requiredProficiency = req.minProficiency || 3;
    const gap = Math.max(0, Math.round((requiredProficiency - currentProficiency) * 10) / 10);
    const industryRelevance = industryMap.get(reqKey) ?? (req.importance === 'must-have' ? 80 : 50);

    let priority = 'low';
    if (gap >= 2.5 || (req.importance === 'must-have' && gap >= 1.5)) {
      priority = 'high';
    } else if (gap > 0) {
      priority = 'medium';
    }

    const status =
      currentProficiency === 0 ? 'missing' : gap > 0 ? 'needs_improvement' : 'met';

    return {
      skillName: req.name,
      currentProficiency,
      requiredProficiency,
      gap,
      importance: req.importance,
      industryRelevance,
      priority,
      status,
      suggestedAction: buildSuggestedAction(req.name, gap, req.prerequisites || []),
      isAssessmentValidated,
    };
  });

  const totalRequired = items.reduce((acc, i) => acc + i.requiredProficiency, 0);
  const totalCovered = items.reduce(
    (acc, i) => acc + Math.min(i.currentProficiency, i.requiredProficiency),
    0
  );
  const overallReadinessPercent =
    totalRequired > 0 ? Math.round((totalCovered / totalRequired) * 100) : 0;

  const missingSkills = items.filter((i) => i.status === 'missing').map((i) => i.skillName);
  const highPrioritySkills = items.filter((i) => i.priority === 'high').map((i) => i.skillName);
  const mediumPrioritySkills = items.filter((i) => i.priority === 'medium').map((i) => i.skillName);

  const report = await SkillGapReport.create({
    userId,
    careerId: career._id,
    careerTitle: career.title,
    profileNotice,
    hasMarketSnapshot: Boolean(latestSnapshot),
    overallReadinessPercent,
    items,
    missingSkills,
    highPrioritySkills,
    mediumPrioritySkills,
    analyzedAt: new Date(),
  });

  return report;
};

export const getLatestSkillGapReport = async (userId) => {
  const report = await SkillGapReport.findOne({ userId }).sort({ analyzedAt: -1 }).lean();
  return report || null;
};
