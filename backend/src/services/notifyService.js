import nodemailer from 'nodemailer';
import { findNearbyDonors, findDonors } from '../models/Donor.js';
import { logNotification } from '../models/NotificationLog.js';

// rules.md: build the email/in-app alert path first (free, no credits
// needed) — Twilio/SMS is a stretch goal only, not built here.
//
// If SMTP env vars aren't set (nobody on the team has configured a mailbox
// yet, or it's just running locally for a demo), we don't throw — we fall
// back to an 'in_app' notifications_log row + a console.log line instead.
// That keeps the emergency-request flow fully working end to end even
// before real email creds exist, and the in_app rows are still a real,
// visible (if minimal) notification channel per rules.md.

const NEARBY_RADIUS_KM = 50; // wider net than the donor-search UI's default — this is urgent
const MAX_NOTIFY = 50; // cap per request so a bad demo run can't try to email hundreds of donors

let transporter;
let transporterChecked = false;

function getTransporter() {
  if (transporterChecked) return transporter;
  transporterChecked = true;

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    transporter = null;
    return null;
  }

  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: Number(SMTP_PORT) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  return transporter;
}

/**
 * Finds donors who match an emergency request's blood group. Uses the
 * Haversine "nearby" query when the request has coordinates (tighter, more
 * relevant match), otherwise falls back to a plain blood_group + city match
 * — same models Phase 3's donor search already uses.
 */
async function findMatchingDonors({ blood_group, latitude, longitude, city }) {
  if (latitude !== null && latitude !== undefined && longitude !== null && longitude !== undefined) {
    return findNearbyDonors({ latitude, longitude, blood_group, radius_km: NEARBY_RADIUS_KM });
  }
  return findDonors({ blood_group, city });
}

// HTML email template — inline styles throughout (email clients strip
// <style> tags / ignore external CSS, so everything has to be inline to
// render consistently in Gmail/Outlook/etc). Keeps the same info as the
// plain-text version below, just styled to match the app's branding
// (blood-red accent, "lifeline" wordmark).
export function buildEmailHtml({ patient_name, blood_group, units_needed, hospital_name, city, contact_phone }) {
  const telHref = `tel:${String(contact_phone).replace(/[^\d+]/g, '')}`;
  return `
<div style="background:#0d0505;padding:32px 16px;font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;">
  <div style="max-width:480px;margin:0 auto;background:#160a0a;border:1px solid #3a1418;border-radius:14px;overflow:hidden;">
    <div style="padding:20px 24px;border-bottom:1px solid #3a1418;display:flex;align-items:center;">
      <span style="color:#e8384f;font-size:20px;">&#128167;</span>
      <span style="color:#fff;font-size:16px;font-weight:600;margin-left:8px;">lifeline</span>
    </div>
    <div style="padding:24px;">
      <span style="display:inline-block;background:rgba(232,56,79,0.15);color:#ff6b7a;font-size:12px;font-weight:600;letter-spacing:0.04em;padding:4px 10px;border-radius:999px;">URGENT &middot; ${blood_group}</span>
      <p style="color:#fff;font-size:18px;line-height:1.5;margin:16px 0 8px;">
        <strong>${patient_name}</strong> urgently needs <strong>${units_needed} unit(s)</strong> of <strong>${blood_group}</strong> blood${hospital_name ? ` at <strong>${hospital_name}</strong>` : ''} in <strong>${city}</strong>.
      </p>
      <p style="color:rgba(255,255,255,0.65);font-size:14px;line-height:1.5;margin:0 0 24px;">
        You're receiving this because your blood group and location match this request. If you're able to help, please respond as soon as you can.
      </p>
      <a href="${telHref}" style="display:inline-block;background:#e8384f;color:#fff;font-size:14px;font-weight:600;text-decoration:none;padding:12px 20px;border-radius:8px;">
        Call ${contact_phone} now
      </a>
    </div>
    <div style="padding:16px 24px;border-top:1px solid #3a1418;">
      <p style="color:rgba(255,255,255,0.4);font-size:12px;margin:0;">
        Sent by lifeline &mdash; every drop, on time, saved.
      </p>
    </div>
  </div>
</div>`.trim();
}

async function sendEmail(to, emergencyRequest) {
  const t = getTransporter();
  if (!t) throw new Error('SMTP not configured');

  const { patient_name, blood_group, units_needed, hospital_name, city, contact_phone } = emergencyRequest;

  await t.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject: `Urgent: ${blood_group} blood needed near ${city}`,
    text:
      `${patient_name} urgently needs ${units_needed} unit(s) of ${blood_group} blood` +
      `${hospital_name ? ` at ${hospital_name}` : ''} in ${city}. ` +
      `If you're able to help, please contact ${contact_phone} directly.`,
    html: buildEmailHtml(emergencyRequest),
  });
}

/**
 * Matches donors to an emergency request and notifies each one:
 *  - email, if SMTP is configured and the donor has an email on file
 *  - otherwise (or if the send fails), an 'in_app' notifications_log row +
 *    console alert, as the lightweight fallback channel
 *
 * Every attempt is logged via notifications_log so the "only matching
 * donors get notified" exit criteria (phases.md) can actually be verified.
 * Returns { matchedCount, notifiedCount }.
 */
export async function matchAndNotifyDonors(emergencyRequest) {
  const donors = await findMatchingDonors(emergencyRequest);
  const donorsToNotify = donors.slice(0, MAX_NOTIFY);

  let notifiedCount = 0;

  for (const donor of donorsToNotify) {
    if (donor.email) {
      try {
        await sendEmail(donor.email, emergencyRequest);
        await logNotification({
          emergency_request_id: emergencyRequest.id,
          donor_id: donor.id,
          channel: 'email',
          status: 'sent',
        });
        notifiedCount += 1;
        continue;
      } catch (err) {
        console.log(`[notify] email failed for donor #${donor.id}, falling back to in_app: ${err.message}`);
        // fall through to the in_app log below instead of dropping this donor silently
      }
    }

    await logNotification({
      emergency_request_id: emergencyRequest.id,
      donor_id: donor.id,
      channel: 'in_app',
      status: 'sent',
    });
    console.log(
      `[notify] IN-APP ALERT for donor #${donor.id} (${donor.name}, ${donor.blood_group}): ` +
        `${emergencyRequest.blood_group} needed near ${emergencyRequest.city} — contact ${emergencyRequest.contact_phone}`
    );
    notifiedCount += 1;
  }

  return { matchedCount: donors.length, notifiedCount };
}