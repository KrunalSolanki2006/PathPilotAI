import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { QUESTIONS_SEED_DATA } from '../data/questionsSeedData.js';
import Subject from '../models/Subject.js';
import Topic from '../models/Topic.js';
import Question from '../models/Question.js';

export const seedQuestionsData = async () => {
  const [subjects, topics] = await Promise.all([
    Subject.find().select('_id slug domainId').lean(),
    Topic.find().select('_id slug chapterId').lean(),
  ]);

  const subjectMap = new Map(subjects.map((s) => [s.slug, s]));
  const topicMap = new Map(topics.map((t) => [t.slug, t]));

  for (const item of QUESTIONS_SEED_DATA) {
    const subject = item.subjectSlug ? subjectMap.get(item.subjectSlug) : null;
    const topic = item.topicSlug ? topicMap.get(item.topicSlug) : null;

    const { subjectSlug, topicSlug, ...rest } = item;

    await Question.findOneAndUpdate(
      { question: rest.question, questionType: rest.questionType },
      {
        ...rest,
        domainId: subject?.domainId || null,
        subjectId: subject?._id || null,
        chapterId: topic?.chapterId || null,
        topicId: topic?._id || null,
        status: 'active',
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }
};

if (process.argv[1]?.includes('seedQuestions')) {
  (async () => {
    const connected = await connectDB();
    if (!connected) {
      console.error('[SeedQuestions] Could not connect to MongoDB. Check MONGODB_URI.');
      process.exit(1);
    }
    try {
      await seedQuestionsData();
      console.log('[SeedQuestions] Question Bank seeded successfully.');
    } finally {
      await mongoose.disconnect();
    }
  })();
}
