import { Router } from 'express';
import { getMyProfile } from '../controllers/patientController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

// Phase 7A — patient dashboard data source: own profile + own emergency
// requests. No public/anonymous route on this path (unlike /api/hospitals,
// which has a public directory endpoint) — a patient's data is private.
router.get('/me', requireAuth, requireRole('patient'), getMyProfile);

export default router;
