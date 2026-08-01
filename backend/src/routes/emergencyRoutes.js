import { Router } from 'express';
import {
  createEmergencyRequestHandler,
  listEmergencyRequestsHandler,
  getEmergencyRequestHandler,
  listNotificationsHandler,
} from '../controllers/emergencyController.js';
import { validateEmergencyRequest, validateIdParam } from '../middleware/validateRequest.js';
import { optionalAuth } from '../middleware/auth.js';

const router = Router();

// Phase 6d: optionalAuth attributes the request to a signed-in hospital via
// created_by_user_id when a token is sent, but never blocks the public
// path — the core "someone bleeding needs help NOW" flow stays anonymous-safe.
router.post('/', optionalAuth, validateEmergencyRequest, createEmergencyRequestHandler);
router.get('/', listEmergencyRequestsHandler);
// Must come before GET /:id — same reasoning as donorRoutes.js's /nearby route.
router.get('/:id/notifications', validateIdParam, listNotificationsHandler);
router.get('/:id', validateIdParam, getEmergencyRequestHandler);

export default router;