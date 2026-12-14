import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { CAREERS_SEED_DATA } from '../data/careersSeedData.js';
import Career from '../models/Career.js';
import Domain from '../models/Domain.js';

export const seedCareersData = async () => {
  const domains = await Domain.find().select('_id name').lean();
  const domainMap = new Map(domains.map((d) => [d.name.toLowerCase(), d._id]));

  for (const item of CAREERS_SEED_DATA) {
    const domainId = domainMap.get(item.domainCategory.toLowerCase()) || null;
    await Career.findOneAndUpdate(
      { slug: item.slug },
      {
        ...item,
        domainId,
        isActive: true,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }
};

if (process.argv[1]?.includes('seedCareers')) {
  (async () => {
    const connected = await connectDB();
    if (!connected) {
      console.error('[SeedCareers] Could not connect to MongoDB. Check MONGODB_URI.');
      process.exit(1);
    }
    try {
      await seedCareersData();
      console.log('[SeedCareers] 12 CS careers seeded successfully.');
    } finally {
      await mongoose.disconnect();
    }
  })();
}
