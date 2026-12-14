import mongoose from 'mongoose';
import config from './env.js';

let isConnected = false;

export const connectDB = async () => {
  if (!config.mongodbUri || config.mongodbUri === 'your_mongodb_connection_string') {
    console.warn('[DB] MONGODB_URI is not configured. Running without database connection.');
    return false;
  }

  try {
    mongoose.set('strictQuery', true);
    const conn = await mongoose.connect(config.mongodbUri, {
      serverSelectionTimeoutMS: 8000,
    });
    isConnected = true;
    console.log(`[DB] MongoDB connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    isConnected = false;
    console.error(`[DB] MongoDB connection error: ${error.message}`);
    return false;
  }
};

export const getDbStatus = () => ({
  connected: isConnected && mongoose.connection.readyState === 1,
  readyState: mongoose.connection.readyState,
});
