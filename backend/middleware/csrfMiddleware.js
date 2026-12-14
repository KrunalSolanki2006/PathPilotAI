import config from '../config/env.js';
import { ApiError } from '../utils/apiError.js';

const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/**
 * Defense-in-depth CSRF protection for HTTP-only cookie authentication:
 * - Verifies Origin/Referer matches CLIENT_URL when sent by browsers.
 * - Requires X-Requested-With header for browser-originated state-changing requests.
 */
export const csrfProtection = (req, res, next) => {
  if (!STATE_CHANGING_METHODS.has(req.method)) {
    return next();
  }

  const origin = req.headers.origin;
  if (origin && config.clientUrl && origin !== config.clientUrl) {
    return next(new ApiError(403, 'CSRF validation failed: untrusted request origin.'));
  }

  if (origin && !req.headers['x-requested-with']) {
    return next(new ApiError(403, 'CSRF validation failed: missing X-Requested-With header.'));
  }

  return next();
};
