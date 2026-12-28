const KEY = 'pixelPetPhotos';
export function listPhotos() { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (_) { return []; } }
export function savePhoto(dataUrl) { const photos = [{ id: Date.now(), dataUrl, createdAt: new Date().toISOString() }, ...listPhotos()].slice(0, 50); localStorage.setItem(KEY, JSON.stringify(photos)); return photos[0]; }
export function deletePhoto(id) { localStorage.setItem(KEY, JSON.stringify(listPhotos().filter((photo) => photo.id !== id))); }
