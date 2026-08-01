import { getPlatformStats } from '../models/Stats.js';

// GET /api/stats
export async function getStatsHandler(req, res, next) {
  try {
    const stats = await getPlatformStats();
    res.json({ success: true, data: stats, message: 'Stats fetched successfully' });
  } catch (err) {
    next(err);
  }
}