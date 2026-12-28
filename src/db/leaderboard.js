import { request } from './api.js';
export async function submitScore() { return null; }
export async function topScores(limit = 50) { const data = await request(`/leaderboard?limit=${limit}`); return data.rows || []; }
export async function getUserRank() { const data = await request('/leaderboard/rank'); return data.rank; }
