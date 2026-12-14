import Career from '../models/Career.js';
import Subject from '../models/Subject.js';
import Chapter from '../models/Chapter.js';
import Topic from '../models/Topic.js';
import LearningResource from '../models/LearningResource.js';
import { ApiError } from '../utils/apiError.js';

const normalize = (s) => (s || '').toString().trim().toLowerCase();

const SKILL_SUBJECT_ALIASES = {
  'data structures & algorithms': ['dsa', 'data structures'],
  'data structures and algorithms': ['dsa', 'data structures'],
  'dsa': ['dsa'],
  'dbms': ['dbms', 'databases'],
  'sql': ['dbms', 'databases'],
  'databases': ['databases', 'dbms'],
  'object-oriented programming': ['oop'],
  'oop': ['oop'],
  'rest apis': ['rest apis', 'express', 'node.js'],
  'rest api': ['rest apis', 'express', 'node.js'],
  'git': ['git and github'],
  'git & github': ['git and github'],
  'machine learning': ['machine learning algorithms'],
  'mlops': ['docker', 'deployment', 'ci/cd'],
  'statistics & probability': ['statistics', 'mathematics for ml'],
  'cybersecurity': ['security fundamentals', 'network security', 'threat awareness'],
};

const isYouTubeResource = (r) =>
  r.resourceType === 'youtube_video' ||
  r.resourceType === 'youtube_playlist' ||
  r.resourceType === 'video' ||
  /youtube\.com|youtu\.be/i.test(r.url || '');

export const getResourcesForCareerSkill = async (careerId, skillName) => {
  const career = await Career.findById(careerId).select('title requiredSkills').lean();
  if (!career) throw new ApiError(404, 'Career not found.');

  const key = normalize(skillName);
  if (!key) throw new ApiError(400, 'Skill name is required.');

  const searchTerms = [key, ...(SKILL_SUBJECT_ALIASES[key] || [])];
  const subjects = await Subject.find({ isPublished: true, isArchived: { $ne: true } })
    .populate('domainId', 'name slug')
    .lean();

  const matchedSubject =
    subjects.find((s) => searchTerms.includes(normalize(s.name))) ||
    subjects.find((s) =>
      searchTerms.some(
        (term) =>
          normalize(s.name).includes(term) ||
          (normalize(s.name).length > 2 && term.includes(normalize(s.name)))
      )
    ) ||
    null;

  if (!matchedSubject) {
    return {
      careerTitle: career.title,
      skillName,
      matchedSubject: null,
      chapters: [],
      documentation: [],
      youtubeTutorials: [],
      message: 'No exact CS Learning Hub subject match found for this skill yet.',
    };
  }

  const chapters = await Chapter.find({
    subjectId: matchedSubject._id,
    isPublished: { $ne: false },
    isArchived: { $ne: true },
  })
    .sort({ order: 1 })
    .limit(6)
    .lean();

  const chapterIds = chapters.map((c) => c._id);
  const [topics, resources] = await Promise.all([
    Topic.find({ chapterId: { $in: chapterIds }, isPublished: { $ne: false } })
      .select('title chapterId')
      .lean(),
    LearningResource.find({
      $or: [{ chapterId: { $in: chapterIds } }, { subjectId: matchedSubject._id }],
      isPublished: true,
      status: { $ne: 'archived' },
      approvalStatus: { $in: ['approved', null] },
    })
      .sort({ aiRelevanceScore: -1, displayOrder: 1 })
      .limit(24)
      .lean(),
  ]);

  const topicByChapter = new Map();
  topics.forEach((t) => {
    const cid = t.chapterId?.toString();
    if (cid && !topicByChapter.has(cid)) topicByChapter.set(cid, t._id);
  });

  const documentation = resources
    .filter((r) => !isYouTubeResource(r) && ['documentation', 'article', 'course'].includes(r.resourceType))
    .slice(0, 6);
  const youtubeTutorials = resources.filter(isYouTubeResource).slice(0, 6);

  return {
    careerTitle: career.title,
    skillName,
    matchedSubject: {
      _id: matchedSubject._id,
      name: matchedSubject.name,
      domainName: matchedSubject.domainId?.name || '',
    },
    chapters: chapters.map((c) => ({
      _id: c._id,
      title: c.title,
      primaryTopicId: topicByChapter.get(c._id.toString()) || null,
    })),
    documentation,
    youtubeTutorials,
  };
};
