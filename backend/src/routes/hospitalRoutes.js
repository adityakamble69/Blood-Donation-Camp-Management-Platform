import { Router } from 'express';
import { getMyRequests, listPublicHospitals } from '../controllers/hospitalController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

// Public — Contact page directory (post-Phase-6 addition). No auth,
// verified hospitals only.
router.get('/', listPublicHospitals);

// Phase 6d — hospital dashboard: emergency requests + camps this hospital
// created, with notified-donor / registered-donor counts.
router.get('/me/requests', requireAuth, requireRole('hospital'), getMyRequests);

export default router;