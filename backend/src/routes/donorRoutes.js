import { Router } from 'express';
import {
  registerDonor,
  getDonor,
  searchDonors,
  nearbyDonors,
  getMyProfile,
  updateMyAvailability,
} from '../controllers/donorController.js';
import {
  validateDonorRegistration,
  validateIdParam,
  validateNearbyQuery,
  validateAvailabilityUpdate,
} from '../middleware/validateRequest.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.post('/', validateDonorRegistration, registerDonor);
router.get('/', searchDonors);
// Must come before GET /:id — otherwise Express would treat "nearby"/"me" as an :id value.
router.get('/nearby', validateNearbyQuery, nearbyDonors);
// Phase 6c — donor dashboard: own profile + donation history, availability toggle.
router.get('/me', requireAuth, requireRole('donor'), getMyProfile);
router.patch('/me', requireAuth, requireRole('donor'), validateAvailabilityUpdate, updateMyAvailability);
router.get('/:id', validateIdParam, getDonor);

export default router;