const API_BASE = 'https://pixelpet-backend.vercel.app';
const TOKEN_KEY = '8f2c9a7e4d1b6f03c5a8e2d9f7b4c1a6e0d3f8b5a2c9e1d7f4b6a0c3e8d5f219';

let accessToken = null;

try {
  accessToken = localStorage.getItem(TOKEN_KEY) || null;
} catch (_) {}

export function setToken(token) {
  accessToken = token || null;
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch (_) {}
}

export function getToken() {
  return accessToken;
}

export async function request(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  const apiPath = path.startsWith('/api/') ? path : `/api${path}`;
  const response = await fetch(`${API_BASE}${apiPath}`, { ...options, headers });
  let body = null;
  try {
    body = await response.json();
  } catch (_) {}
  if (!response.ok)
    throw new Error(body?.error || `Request gagal (${response.status})`);
  return body;
}