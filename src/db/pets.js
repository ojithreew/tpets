import { request } from './api.js';

let timer = null;
let pending = null;

function toPayload(state) {
  const payload = {
    level: state.progression?.level,
    xp: state.progression?.xp,
    coins: state.progression?.coins,
    hunger: state.pet?.hunger,
    happiness: state.pet?.happiness,
    energy: state.pet?.energy,
    hp: state.pet?.hp,
    litterPoops: state.litter?.poops,
    litterPees: state.litter?.pees,
    bowlFoodId: state.bowl?.foodId,
    bowlPortions: state.bowl?.portions,
  };
  if (state.inventory !== undefined) {
    payload.inventory = state.inventory;
  }
  for (const key of Object.keys(payload)) {
    if (payload[key] === undefined) delete payload[key];
  }
  return payload;
}

export async function loadProgression(_userId, petId) {
  const data = await request(`/pets/${encodeURIComponent(petId)}`);
  return data.progression;
}

export async function saveProgression(_userId, _username, petId, state) {
  const data = await request(`/pets/${encodeURIComponent(petId)}`, {
    method: 'PUT',
    body: JSON.stringify(toPayload(state)),
  });
  return data.progression;
}

export function queueSaveProgression(userId, username, petId, state) {
  pending = {
    userId,
    username,
    petId,
    payload: toPayload(state),
  };
  clearTimeout(timer);
  timer = setTimeout(async () => {
    const job = pending;
    pending = null;
    if (!job) return;
    try {
      const data = await request(`/pets/${encodeURIComponent(job.petId)}`, {
        method: 'PUT',
        body: JSON.stringify(job.payload),
      });
      return data.progression;
    } catch (error) {
      console.warn('[Pixel Pet] auto-save gagal:', error.message);
    }
  }, 500);
}