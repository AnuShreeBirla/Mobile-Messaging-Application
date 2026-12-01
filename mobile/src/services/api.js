let customServerUrl = '';

function normalizeUrl(url) {
  return typeof url === 'string' ? url.trim().replace(/\/+$/, '').replace(/\/api$/i, '') : '';
}

export function getDefaultServerUrl() {
  return normalizeUrl(process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001');
}

export function getServerUrl() {
  return normalizeUrl(customServerUrl || getDefaultServerUrl());
}

export function setCustomServerUrl(url) {
  customServerUrl = normalizeUrl(url);
}

async function request(endpoint, options = {}) {
  const response = await fetch(`${getServerUrl()}${endpoint}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
  return data;
}

export function loginUser(email, password) {
  return request('/api/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function fetchChats(userId) {
  const query = userId ? `?userId=${encodeURIComponent(userId)}` : '';
  return request(`/api/chats${query}`);
}

export function markChatAsRead(chatId, userId) {
  return request(`/api/chats/${encodeURIComponent(chatId)}/read`, {
    method: 'POST',
    body: JSON.stringify({ userId }),
  });
}

export function fetchMessages(chatId) {
  return request(`/api/messages/${encodeURIComponent(chatId)}`);
}

export function sendMessageRest(payload) {
  return request('/api/messages', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function resolveImageUrl(imagePath) {
  if (!imagePath) return null;
  if (/^(https?:|file:)/i.test(imagePath)) return imagePath;
  return `${getServerUrl()}${imagePath}`;
}

export function uploadImageAttachment(base64, mimeType) {
  return request('/api/upload', {
    method: 'POST',
    body: JSON.stringify({ base64, mimeType }),
  });
}
