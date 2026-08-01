import { Router } from 'express';
import { createCampHandler, listCamps, getCamp, registerForCamp } from '../controllers/campController.js';
import { validateCampCreation, validateCampRegistration, validateIdParam } from '../middleware/validateRequest.js';
import { optionalAuth } from '../middleware/auth.js';

const router = Router();

// Phase 6d: optionalAuth attributes the camp to a signed-in hospital via
// created_by_user_id when a token is sent, but never blocks the anonymous
// path — same route, same validation, as Phase 2.
router.post('/', optionalAuth, validateCampCreation, createCampHandler);
router.get('/', listCamps);
router.get('/:id', validateIdParam, getCamp);
router.post('/:id/register', validateIdParam, validateCampRegistration, registerForCamp);

export default router;