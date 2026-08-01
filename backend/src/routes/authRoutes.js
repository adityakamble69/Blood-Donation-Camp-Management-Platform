import { Router } from 'express';
import { donorSignup, hospitalSignup, signin, me } from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { validateDonorSignup, validateHospitalSignup, validateSignin } from '../middleware/validateRequest.js';

const router = Router();

// No public admin signup route — per Phase6 auth doc, admin accounts are
// seeded directly in the DB by Aditya, never created through the UI/API.
router.post('/donor/signup', validateDonorSignup, donorSignup);
router.post('/hospital/signup', validateHospitalSignup, hospitalSignup);
router.post('/signin', validateSignin, signin);
router.get('/me', requireAuth, me);

export default router;