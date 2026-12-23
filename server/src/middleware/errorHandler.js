export function notFound(req, res) {
  res.status(404).json({ message: `Not found: ${req.method} ${req.originalUrl}` });
}

// Turns known database errors into a status and a message the user can act on.
function translate(err) {
  if (err.name === 'ValidationError') {
    return [400, Object.values(err.errors)[0].message];
  }
  if (err.name === 'CastError') return [400, `Invalid ${err.path}.`];
  if (err.name === 'VersionError') {
    return [409, 'This event changed while you were editing. Reload the page and try again.'];
  }
  if (typeof err.status === 'number') return [err.status, err.message];
  return [500, 'Something went wrong on our side. Please try again.'];
}

// Express 5 forwards errors thrown in async handlers here automatically.
// Express recognizes error handlers by their 4 parameters, so keep `_next` even though it's unused.
export function errorHandler(err, _req, res, _next) {
  const [status, message] = translate(err);
  if (status >= 500) console.error(err);
  res.status(status).json({ message });
}
