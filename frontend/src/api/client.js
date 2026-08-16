const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api';
const TOKEN_KEY = 'leagueinfo.token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/** Fired when the API rejects our token, so AuthContext can log the user out. */
const UNAUTHORIZED_EVENT = 'leagueinfo:unauthorized';

export function onUnauthorized(handler) {
  window.addEventListener(UNAUTHORIZED_EVENT, handler);
  return () => window.removeEventListener(UNAUTHORIZED_EVENT, handler);
}

export async function apiFetch(path, { method = 'GET', body, auth = true } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const token = getToken();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 401 && auth && token) {
    window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
  }

  if (response.status === 204) return null;

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(response.status, payload?.message || `Erreur ${response.status}`);
  }
  return payload;
}

export const api = {
  register: (email, password) =>
    apiFetch('/auth/register', { method: 'POST', body: { email, password }, auth: false }),
  login: (email, password) =>
    apiFetch('/auth/login', { method: 'POST', body: { email, password }, auth: false }),
  me: () => apiFetch('/me'),
  listSelectedChampions: () => apiFetch('/me/champions'),
  selectChampion: (championId) => apiFetch(`/me/champions/${championId}`, { method: 'PUT' }),
  deselectChampion: (championId) => apiFetch(`/me/champions/${championId}`, { method: 'DELETE' }),
};
