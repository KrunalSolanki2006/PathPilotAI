import mongoose from 'mongoose';
import app from './app.js';
import config from './config/env.js';
import { connectDB } from './config/db.js';
import Domain from './models/Domain.js';
import Career from './models/Career.js';
import Question from './models/Question.js';
import { seedLearningHubData } from './utils/seedLearningHub.js';
import { seedCareersData } from './utils/seedCareers.js';
import { seedQuestionsData } from './utils/seedQuestions.js';

const startServer = async () => {
  const connected = await connectDB();

  if (connected) {
    try {
      const domainCount = await Domain.countDocuments();
      if (domainCount === 0) {
        console.log('[SeedLearning] Empty learning catalog detected. Seeding CS domains...');
        await seedLearningHubData();
        console.log('[SeedLearning] CS Learning Hub seeded.');
      }
      const careerCount = await Career.countDocuments();
      if (careerCount === 0) {
        console.log('[SeedCareers] Empty career catalog detected. Seeding 12 CS careers...');
        await seedCareersData();
        console.log('[SeedCareers] Careers seeded.');
      }
      const questionCount = await Question.countDocuments();
      if (questionCount === 0) {
        console.log('[SeedQuestions] Empty question bank detected. Seeding CS questions...');
        await seedQuestionsData();
        console.log('[SeedQuestions] Question bank seeded.');
      }
    } catch (err) {
      console.warn('[AutoSeed] Auto-seed skipped:', err.message);
    }
  }

  const server = app.listen(config.port, () => {
    console.log(`[Server] PathPilot AI API running on port ${config.port} (${config.nodeEnv})`);
  });

  const gracefulShutdown = (signal) => {
    console.log(`[Server] ${signal} received. Closing HTTP server and MongoDB connection...`);
    server.close(async () => {
      try {
        await mongoose.disconnect();
        console.log('[DB] MongoDB disconnected cleanly.');
      } finally {
        process.exit(0);
      }
    });
  };

  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
};

startServer();
