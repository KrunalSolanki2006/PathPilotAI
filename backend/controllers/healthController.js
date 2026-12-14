import { getDbStatus } from '../config/db.js';
import config from '../config/env.js';

export const getHealth = (req, res) => {
  const db = getDbStatus();
  res.status(200).json({
    success: true,
    service: 'PathPilot AI API',
    environment: config.nodeEnv,
    timestamp: new Date().toISOString(),
    database: db,
  });
};
