import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { LEARNING_DOMAINS_SEED } from '../data/learningSeedData.js';
import { SUBJECT_CHAPTERS_PART_1 } from '../data/subjectChaptersPart1.js';
import { SUBJECT_CHAPTERS_PART_2 } from '../data/subjectChaptersPart2.js';
import { AIML_CHAPTERS_CATALOG } from '../data/aimlChaptersCatalog.js';
import { CORE_CS_CHAPTERS_CATALOG } from '../data/coreCsChaptersCatalog.js';
import { PROGRAMMING_CHAPTERS_CATALOG } from '../data/programmingChaptersCatalog.js';
import { WEB_DEV_CHAPTERS_CATALOG } from '../data/webDevChaptersCatalog.js';
import { QA_CHAPTERS_CATALOG } from '../data/qaChaptersCatalog.js';
import { CLOUD_DEVOPS_CHAPTERS_CATALOG } from '../data/cloudDevopsChaptersCatalog.js';
import { NETWORKING_CYBER_CHAPTERS_CATALOG } from '../data/networkingCyberChaptersCatalog.js';
import { APP_APTITUDE_CHAPTERS_CATALOG } from '../data/appAptitudeChaptersCatalog.js';
import { YOUTUBE_SUBJECT_ENRICHMENT } from '../data/youtubeEnrichmentMap.js';
import Domain from '../models/Domain.js';
import Subject from '../models/Subject.js';
import Chapter from '../models/Chapter.js';
import Topic from '../models/Topic.js';
import Skill from '../models/Skill.js';
import LearningResource from '../models/LearningResource.js';

const slugify = (str) =>
  String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export const seedLearningHubData = async () => {
  for (const domainData of LEARNING_DOMAINS_SEED) {
    const domain = await Domain.findOneAndUpdate(
      { slug: domainData.slug },
      {
        name: domainData.name,
        slug: domainData.slug,
        description: domainData.description,
        icon: domainData.icon,
        order: domainData.order,
        isPublished: true,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    for (let sIdx = 0; sIdx < domainData.subjects.length; sIdx += 1) {
      const subjectData = domainData.subjects[sIdx];
      const subject = await Subject.findOneAndUpdate(
        { domainId: domain._id, slug: subjectData.slug },
        {
          domainId: domain._id,
          name: subjectData.name,
          slug: subjectData.slug,
          description: subjectData.description,
          difficulty: subjectData.difficulty || 'beginner',
          order: sIdx + 1,
          isPublished: true,
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      const scopedKey = `${domainData.slug}:${subjectData.slug}`;
      const chaptersList =
        CORE_CS_CHAPTERS_CATALOG[scopedKey] ||
        PROGRAMMING_CHAPTERS_CATALOG[scopedKey] ||
        WEB_DEV_CHAPTERS_CATALOG[scopedKey] ||
        QA_CHAPTERS_CATALOG[scopedKey] ||
        CLOUD_DEVOPS_CHAPTERS_CATALOG[scopedKey] ||
        NETWORKING_CYBER_CHAPTERS_CATALOG[scopedKey] ||
        APP_APTITUDE_CHAPTERS_CATALOG[scopedKey] ||
        AIML_CHAPTERS_CATALOG[subjectData.slug] ||
        (subjectData.chapters && subjectData.chapters.length > 0
          ? subjectData.chapters
          : SUBJECT_CHAPTERS_PART_1[subjectData.slug] ||
            SUBJECT_CHAPTERS_PART_2[subjectData.slug]) ||
        [];

      for (let cIdx = 0; cIdx < chaptersList.length; cIdx += 1) {
        const chapterData = chaptersList[cIdx];
        const chapter = await Chapter.findOneAndUpdate(
          { subjectId: subject._id, slug: chapterData.slug },
          {
            subjectId: subject._id,
            title: chapterData.title,
            slug: chapterData.slug,
            description: chapterData.description,
            order: cIdx + 1,
          },
          { upsert: true, new: true, setDefaultsOnInsert: true }
        );

        for (let tIdx = 0; tIdx < (chapterData.topics || []).length; tIdx += 1) {
          const topicData = chapterData.topics[tIdx];
          const skillIds = [];

          for (const skillName of topicData.skills || []) {
            if (!skillName || typeof skillName !== 'string') continue;
            const skill = await Skill.findOneAndUpdate(
              { slug: slugify(skillName) },
              {
                name: skillName,
                slug: slugify(skillName),
                domainId: domain._id,
              },
              { upsert: true, new: true, setDefaultsOnInsert: true }
            );
            skillIds.push(skill._id);
          }

          const topic = await Topic.findOneAndUpdate(
            { chapterId: chapter._id, slug: topicData.slug },
            {
              chapterId: chapter._id,
              title: topicData.title,
              slug: topicData.slug,
              description: topicData.description,
              lessonContent: topicData.lessonContent || '',
              codeExample: topicData.codeExample || '',
              diagram: topicData.diagram || null,
              learningObjectives: topicData.learningObjectives || [],
              importantConcepts: topicData.importantConcepts || [],
              prerequisites: topicData.prerequisites || [],
              difficulty: topicData.difficulty || 'beginner',
              relatedSkillIds: skillIds,
              estimatedMinutes: topicData.estimatedMinutes || 20,
              order: tIdx + 1,
            },
            { upsert: true, new: true, setDefaultsOnInsert: true }
          );

          const ytExtra = YOUTUBE_SUBJECT_ENRICHMENT[scopedKey] || [];
          const combinedResources = [...(topicData.resources || [])];
          for (const yt of ytExtra) {
            if (!combinedResources.some((r) => r.url === yt.url)) {
              combinedResources.push(yt);
            }
          }

          for (let rIdx = 0; rIdx < combinedResources.length; rIdx += 1) {
            const resData = combinedResources[rIdx];
            const isYt = /youtube\.com|youtu\.be/i.test(resData.url || '');
            const resolvedType = isYt
              ? resData.url.includes('list=')
                ? 'youtube_playlist'
                : 'youtube_video'
              : resData.resourceType || 'documentation';

            await LearningResource.findOneAndUpdate(
              { topicId: topic._id, url: resData.url },
              {
                domainId: domain._id,
                subjectId: subject._id,
                chapterId: chapter._id,
                topicId: topic._id,
                skillId: skillIds[0] || null,
                title: resData.title,
                description: resData.description || '',
                provider: resData.provider || 'Official Docs',
                url: resData.url,
                resourceType: resolvedType,
                difficulty: resData.difficulty || 'beginner',
                language: 'English',
                isOfficial: Boolean(resData.isOfficial),
                isVerified: true,
                verificationSource: isYt ? 'YouTube Verified' : resData.isOfficial ? 'Official Docs' : 'Curated Source',
                displayOrder: rIdx + 1,
                verifiedAt: new Date(),
                isPublished: true,
              },
              { upsert: true, new: true, setDefaultsOnInsert: true }
            );
          }
        }
      }
    }
  }
};

// Allow running directly via CLI
if (process.argv[1]?.includes('seedLearningHub')) {
  (async () => {
    const connected = await connectDB();
    if (!connected) {
      console.error('[SeedLearning] Could not connect to MongoDB. Check MONGODB_URI.');
      process.exit(1);
    }
    try {
      await seedLearningHubData();
      console.log('[SeedLearning] CS Learning Hub seeded successfully.');
    } finally {
      await mongoose.disconnect();
    }
  })();
}
