import { getToken, request } from './api.js';

export async function listMessages(roomId) {
  const data = await request(`/chats/${encodeURIComponent(roomId)}`);
  if (Array.isArray(data)) return data;
  return Array.isArray(data?.messages) ? data.messages : [];
}

export async function sendMessage(roomId, text) {
  const data = await request(`/chats/${encodeURIComponent(roomId)}`, {
    method: 'POST',
    body: JSON.stringify({ text }),
  });
  return data.message;
}

export function subscribeChat(roomId, handler) {
  const token = getToken();
  if (!token) return () => {};
  const url = `/api/chats/${encodeURIComponent(roomId)}/stream?token=${encodeURIComponent(token)}`;
  const es = new EventSource(url);
  es.onmessage = (event) => {
    try {
      const payload = JSON.parse(event.data);
      if (payload?.id) handler(payload);
    } catch {
      // abaikan
    }
  };
  es.onerror = () => {};
  return () => {
    es.close();
  };
}