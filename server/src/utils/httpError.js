// throw httpError(404, 'Event not found.') and the error handler sends that response.
export function httpError(status, message) {
  return Object.assign(new Error(message), { status });
}
