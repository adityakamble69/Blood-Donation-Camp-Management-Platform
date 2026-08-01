// Regenerates docs/email-preview.html from the REAL template function in
// notifyService.js — run this after editing buildEmailHtml() so the preview
// never drifts out of sync with the actual email code.
//
// Usage (from backend/):
//   node scripts/generate-email-preview.js

import { writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';
import { buildEmailHtml } from '../src/services/notifyService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const sampleRequest = {
  patient_name: 'ankit kamble',
  blood_group: 'A+',
  units_needed: 1,
  hospital_name: 'DBASI',
  city: 'Nagpur',
  contact_phone: '+91 7798195165',
};

const html = buildEmailHtml(sampleRequest);
const outPath = path.join(__dirname, '../../docs/email-preview.html');

writeFileSync(outPath, html);
console.log(`Preview written to ${outPath}`);