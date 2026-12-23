// Calls the server: api('/events') or api('/flags', { method: 'POST', body: { … } }).
// Requests go to /api. In development Vite forwards them to the server.
let token = null;

export function setToken(value) {
  token = value;
}

export async function api(path, { method = 'GET', body } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`/api${path}`, { method, headers, body: body && JSON.stringify(body) });
  } catch {
    throw new Error("We couldn't reach the server. Check your connection and try again.");
  }

  const data = await res.json().catch(() => ({}));
  if (res.ok) return data;

  // The session expired: AuthProvider listens for this and signs the person out.
  if (res.status === 401 && token) window.dispatchEvent(new Event('session-expired'));
  throw new Error(data.message ?? 'Something went wrong. Please try again.');
}
