// Empty in production (same server); set VITE_API_URL when the API is hosted elsewhere.
const BASE = import.meta.env.VITE_API_URL || '';
const KEY = 'encore.token';

export async function api(path, { token, body, method = body ? 'POST' : 'GET' } = {}) {
  const response = await fetch(`${BASE}/api${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
  return data;
}

export const saveToken = (token) => {
  try { token ? localStorage.setItem(KEY, token) : localStorage.removeItem(KEY); } catch { /* storage unavailable */ }
};
const loadToken = () => { try { return localStorage.getItem(KEY) || ''; } catch { return ''; } };

// Reads the role from the token only to decide what to show; the server enforces access.
export function readSession(token = loadToken()) {
  try {
    const { role, exp } = JSON.parse(atob(token.split('.')[1]));
    return exp * 1000 > Date.now() ? { token, role } : null;
  } catch { return null; }
}
