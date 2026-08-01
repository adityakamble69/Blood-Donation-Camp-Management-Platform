import { Router } from 'express';
import {
  getAdminStats,
  listDonorsHandler,
  updateDonorHandler,
  listHospitalsHandler,
  verifyHospitalHandler,
} from '../controllers/adminController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validateIdParam, validateAvailabilityUpdate, validateHospitalVerifyUpdate } from '../middleware/validateRequest.js';

const router = Router();

// Phase 6e — Admin Dashboard. Every route here requires a signed-in admin;
// there's no public admin signup (Phase 6a decision) — accounts are seeded
// directly in the DB (see backend/scripts/seedAdmin.js).
router.use(requireAuth, requireRole('admin'));

router.get('/stats', getAdminStats);
router.get('/donors', listDonorsHandler);
router.patch('/donors/:id', validateIdParam, validateAvailabilityUpdate, updateDonorHandler);
router.get('/hospitals', listHospitalsHandler);
router.patch('/hospitals/:id/verify', validateIdParam, validateHospitalVerifyUpdate, verifyHospitalHandler);

export default router;