import { getToken, request, setToken } from './api.js';

export async function register(username, password) {
  const data = await request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  setToken(data.token);
  return data.user;
}

export async function login(username, password) {
  const data = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  setToken(data.token);
  return data.user;
}

export async function logout() {
  try {
    await request('/auth/logout', { method: 'POST' });
  } catch (_) {
    // diamkan
  }
  setToken(null);
}

export async function getCurrentUser() {
  if (!getToken()) return null;
  try {
    const data = await request('/auth/me');
    return data.user;
  } catch (_) {
    setToken(null);
    return null;
  }
}

export async function updateUserPet(petId) {
  const data = await request('/auth/me/pet', {
    method: 'PUT',
    body: JSON.stringify({ petId }),
  });
  return data.user;
}

export function onAuthChange() {
  return () => {};
}