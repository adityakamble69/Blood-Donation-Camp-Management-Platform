import { verifyToken } from '../services/authService.js';

/**
 * Verifies the `Authorization: Bearer <token>` header, attaches the decoded
 * payload to `req.user` ({ id, role, email }), and calls next(). Responds
 * 401 if the header is missing/malformed or the token is invalid/expired.
 */
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ success: false, data: null, message: 'Authentication required' });
  }

  try {
    req.user = verifyToken(token);
    next();
  } catch (err) {
    return res.status(401).json({ success: false, data: null, message: 'Invalid or expired session — please sign in again' });
  }
}

/**
 * Like requireAuth, but never blocks the request. If a valid
 * `Authorization: Bearer <token>` header is present, attaches req.user;
 * otherwise (missing, malformed, or invalid/expired token) just calls
 * next() with req.user left undefined. Phase 6d: used on the public
 * POST /api/camps and POST /api/emergency-requests routes so a signed-in
 * hospital's submission gets attributed (created_by_user_id) while the
 * anonymous/public path (no token at all) keeps working exactly as before.
 */
export function optionalAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme === 'Bearer' && token) {
    try {
      req.user = verifyToken(token);
    } catch {
      // Invalid/expired token on a public route — don't block, just treat as anonymous.
    }
  }
  next();
}

/**
 * Restricts a route to one or more roles. Must run after requireAuth (needs
 * req.user to already be set). Usage: requireRole('hospital'),
 * requireRole('donor', 'admin'), etc.
 */
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, data: null, message: 'You do not have access to this resource' });
    }
    next();
  };
}