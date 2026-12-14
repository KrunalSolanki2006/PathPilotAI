import Career from '../models/Career.js';
import StudentProfile from '../models/StudentProfile.js';
import AssessmentAttempt from '../models/AssessmentAttempt.js';

export const CAREER_MATCH_WEIGHTS = {
  interest: 0.30,
  skill: 0.30,
  education: 0.20,
  workPreference: 0.10,
  experience: 0.10,
};

const normalizeStr = (s) => (s || '').toString().trim().toLowerCase();

const clamp100 = (n) => Math.max(0, Math.min(100, Math.round(n)));

const computeInterestScore = (profile, career) => {
  const studentInterests = (profile.interests || []).map(normalizeStr);
  const careerInterests = (career.interestTags || []).map(normalizeStr);
  if (studentInterests.length === 0 || careerInterests.length === 0) return 0;

  const matches = careerInterests.filter((tag) =>
    studentInterests.some((si) => si.includes(tag) || tag.includes(si))
  );
  return clamp100((matches.length / careerInterests.length) * 100);
};

const computeSkillScore = (profile, career, assessmentBoostSet) => {
  const studentSkills = new Map();
  (profile.skills || []).forEach((s) => {
    const key = normalizeStr(s.name);
    const val = s.proficiency === 'advanced' ? 1.0 : s.proficiency === 'intermediate' ? 0.75 : 0.45;
    studentSkills.set(key, val);
  });
  (profile.programmingLanguages || []).forEach((lang) => {
    const key = normalizeStr(lang);
    if (!studentSkills.has(key)) studentSkills.set(key, 0.7);
  });
  (profile.toolsAndTechnologies || []).forEach((tool) => {
    const key = normalizeStr(tool);
    if (!studentSkills.has(key)) studentSkills.set(key, 0.65);
  });

  const required = career.requiredSkills || [];
  if (required.length === 0) return { score: 50, matchingStrengths: [], missingSkills: [] };

  let earnedWeight = 0;
  let totalWeight = 0;
  const matchingStrengths = [];
  const missingSkills = [];

  required.forEach((req) => {
    const weight = req.weight || 5;
    totalWeight += weight;
    const reqKey = normalizeStr(req.name);

    let matchFactor = 0;
    for (const [sKey, sFactor] of studentSkills.entries()) {
      if (sKey === reqKey || sKey.includes(reqKey) || reqKey.includes(sKey)) {
        matchFactor = Math.max(matchFactor, sFactor);
      }
    }
    if (assessmentBoostSet.has(reqKey)) {
      matchFactor = Math.max(matchFactor, 0.85);
    }

    if (matchFactor > 0) {
      earnedWeight += weight * matchFactor;
      matchingStrengths.push(req.name);
    } else {
      missingSkills.push(req.name);
    }
  });

  return {
    score: totalWeight > 0 ? clamp100((earnedWeight / totalWeight) * 100) : 0,
    matchingStrengths,
    missingSkills,
  };
};

const computeEducationScore = (profile, career) => {
  let score = 0;
  const degreeBranch = `${profile.degree || ''} ${profile.branch || ''}`.toLowerCase();
  if (degreeBranch.includes('computer') || degreeBranch.includes('cs') || degreeBranch.includes('it') || degreeBranch.includes('software')) {
    score += 55;
  } else if (degreeBranch.trim()) {
    score += 30;
  }

  const studied = (profile.relevantSubjects || []).map(normalizeStr);
  const careerSubjects = (career.relevantSubjects || []).map(normalizeStr);
  if (studied.length > 0 && careerSubjects.length > 0) {
    const overlap = careerSubjects.filter((cs) =>
      studied.some((st) => st.includes(cs) || cs.includes(st))
    ).length;
    score += Math.min(45, Math.round((overlap / Math.min(4, careerSubjects.length)) * 45));
  }

  return clamp100(score);
};

const computeWorkPreferenceScore = (profile, career) => {
  const prefTokens = [
    ...(profile.developmentDomains || []),
    profile.preferredTechnology || '',
    profile.desiredCareer || '',
  ]
    .map(normalizeStr)
    .filter(Boolean);

  if (prefTokens.length === 0) return 0;

  const careerTokens = [
    career.title,
    career.domainCategory,
    ...(career.workPreferences || []),
    ...(career.toolsAndTechnologies || []),
  ].map(normalizeStr);

  const hits = prefTokens.filter((pt) =>
    careerTokens.some((ct) => ct.includes(pt) || pt.includes(ct))
  );
  return clamp100((hits.length / Math.min(3, prefTokens.length)) * 100);
};

const computeExperienceScore = (profile, career) => {
  const projects = profile.projects || [];
  const internships = profile.internships || [];
  const certs = profile.certifications || [];
  if (projects.length === 0 && internships.length === 0 && certs.length === 0) return 0;

  const careerKeywords = [
    ...(career.requiredSkills || []).map((s) => normalizeStr(s.name)),
    ...(career.toolsAndTechnologies || []).map(normalizeStr),
    normalizeStr(career.domainCategory),
  ];

  let score = Math.min(40, projects.length * 15 + internships.length * 25 + certs.length * 10);

  const projectText = projects
    .map((p) => `${p.title} ${p.description} ${(p.techStack || []).join(' ')}`)
    .join(' ')
    .toLowerCase();

  const relevantHits = careerKeywords.filter((kw) => kw && projectText.includes(kw)).length;
  score += Math.min(60, relevantHits * 20);

  return clamp100(score);
};

const computeDataCompleteness = (profile) => {
  const signals = [
    (profile.interests?.length || 0) > 0,
    (profile.skills?.length || 0) > 0 || (profile.programmingLanguages?.length || 0) > 0,
    Boolean(profile.branch?.trim() || profile.degree?.trim()),
    (profile.relevantSubjects?.length || 0) > 0,
    (profile.developmentDomains?.length || 0) > 0 || Boolean(profile.preferredTechnology?.trim()),
    (profile.projects?.length || 0) > 0 || (profile.internships?.length || 0) > 0,
  ];
  const filled = signals.filter(Boolean).length;
  const percent = Math.round((filled / signals.length) * 100);
  const level = percent >= 75 ? 'High' : percent >= 45 ? 'Moderate' : 'Low';
  return { percent, level };
};

export const generateCareerRecommendations = async (userId, weights = CAREER_MATCH_WEIGHTS) => {
  const [profile, careers, assessments] = await Promise.all([
    StudentProfile.findOne({ userId }).lean(),
    Career.find({ isActive: true, status: { $ne: 'archived' } }).lean(),
    AssessmentAttempt.find({ userId }).populate('subjectId', 'name').lean(),
  ]);

  const safeProfile = profile || {};
  const assessmentBoostSet = new Set(
    assessments
      .filter((a) => a.totalQuestions > 0 && a.score / a.totalQuestions >= 0.6 && a.subjectId?.name)
      .map((a) => normalizeStr(a.subjectId.name))
  );

  const completeness = computeDataCompleteness(safeProfile);

  const scored = careers.map((career) => {
    const interestScore = computeInterestScore(safeProfile, career);
    const { score: skillScore, matchingStrengths, missingSkills } = computeSkillScore(
      safeProfile,
      career,
      assessmentBoostSet
    );
    const educationScore = computeEducationScore(safeProfile, career);
    const workPreferenceScore = computeWorkPreferenceScore(safeProfile, career);
    const experienceScore = computeExperienceScore(safeProfile, career);

    const overallScore = clamp100(
      interestScore * weights.interest +
        skillScore * weights.skill +
        educationScore * weights.education +
        workPreferenceScore * weights.workPreference +
        experienceScore * weights.experience
    );

    const explanation = `Matched with ${overallScore}% compatibility based on ${interestScore}% interest alignment, ${skillScore}% skill overlap, ${educationScore}% education fit, ${workPreferenceScore}% preference fit, and ${experienceScore}% project/experience relevance.`;

    return {
      careerId: career._id,
      title: career.title,
      slug: career.slug,
      domainCategory: career.domainCategory,
      overallScore,
      breakdown: {
        interestScore,
        skillScore,
        educationScore,
        workPreferenceScore,
        experienceScore,
      },
      matchingStrengths,
      missingSkills,
      explanation,
    };
  });

  scored.sort((a, b) => b.overallScore - a.overallScore);

  return {
    guidanceNotice:
      'Career compatibility guidance — calculated transparently from your profile data, not an objective prediction of employment success.',
    weightsUsed: weights,
    confidence: completeness,
    topRecommendations: scored.slice(0, 3),
  };
};
