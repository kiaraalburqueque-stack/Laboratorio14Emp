const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
const TOKEN_KEY = 'auth';

export function getStoredAuth() {
  try {
    return JSON.parse(localStorage.getItem(TOKEN_KEY));
  } catch {
    return null;
  }
}

// Generic request: sends the token in the Authorization header when present
export async function apiRequest(path, { method = 'GET', body, auth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const stored = getStoredAuth();
  if (auth && stored?.token) headers.Authorization = `Token ${stored.token}`;
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    const message = data?.detail || 'Error en la petición';
    throw new Error(Array.isArray(message) ? message.join(' ') : message);
  }
  return data;
}
