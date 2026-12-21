import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { httpError } from '../utils/httpError.js';

export function createToken(user) {
  return jwt.sign({ id: String(user._id), name: user.name, role: user.role }, env.jwtSecret, {
    expiresIn: '7d',
  });
}

// Runs on every request: sets req.user when the request carries a valid token.
export function identify(req, _res, next) {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme === 'Bearer' && token) {
    try {
      req.user = jwt.verify(token, env.jwtSecret);
    } catch {
      // An expired or invalid token means the person is not signed in.
    }
  }
  next();
}

// Protects a route: requireRole('organizer') or requireRole('attendee', 'organizer').
export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) throw httpError(401, 'Sign in first.');
    if (!roles.includes(req.user.role)) {
      throw httpError(403, `Only ${roles.join(' or ')} accounts can do this.`);
    }
    next();
  };
}
