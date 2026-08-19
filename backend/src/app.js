import express from 'express';
import cors from 'cors';
import donorRoutes from './routes/donorRoutes.js';
import campRoutes from './routes/campRoutes.js';
import emergencyRoutes from './routes/emergencyRoutes.js';
import statsRoutes from './routes/statsRoutes.js';
import authRoutes from './routes/authRoutes.js';
import hospitalRoutes from './routes/hospitalRoutes.js';
import patientRoutes from './routes/patientRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

const app = express();

app.use(cors());
app.use(express.json());

// Health check — used by Phase 0 exit criteria
app.get('/api/health', (req, res) => {
  res.json({ success: true, data: { status: 'ok' }, message: 'lifeline backend is running' });
});

// Phase 1 — Core Data + Donor Registration
app.use('/api/donors', donorRoutes);

// Phase 2 — Camp Management
app.use('/api/camps', campRoutes);

// Phase 4 — Emergency Requests + Notifications
app.use('/api/emergency-requests', emergencyRoutes);

// Landing page live stats
app.use('/api/stats', statsRoutes);

// Phase 6a — Auth (Donor/Hospital signup, signin, /me)
app.use('/api/auth', authRoutes);

// Phase 6d — Hospital dashboard (requests + camps this hospital created)
app.use('/api/hospitals', hospitalRoutes);

// Phase 7A — Patient signup/profile (emergency requests this patient submitted)
app.use('/api/patients', patientRoutes);

// Phase 6e — Admin dashboard (platform stats, donor + hospital management)
app.use('/api/admin', adminRoutes);

// Central error handler (keep last)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, data: null, message: 'Internal server error' });
});

export default app;