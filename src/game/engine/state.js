export const DANCE_MOVES = [
  { id: 'sway', name: 'Goyang' },
  { id: 'bounce', name: 'Loncat' },
  { id: 'twist', name: 'Putar' },
  { id: 'wave', name: 'Ombak' }
];

export const timeModes = ['day', 'sunset', 'night'];

export function syncTimeFromClock(state) {
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const h = Number(
    new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      hour: '2-digit',
      hourCycle: 'h23'
    }).format(new Date())
  );

  if (h >= 6 && h < 16) state.timeModeIdx = 0;
  else if (h >= 16 && h < 18) state.timeModeIdx = 1;
  else state.timeModeIdx = 2;
}

export function createPetState() {
  return {
    x: 66, y: 230, z: 0, vz: 0, facing: 1, state: 'idle', stateTimer: 1.8,
    targetX: 66, targetY: 230, targetPurpose: null, animTime: 0, blinkTimer: 2.8,
    isBlinking: false, tailPhase: 0, squashX: 1, squashY: 1, hp: 100,
    happiness: 80, hunger: 72, energy: 88, eatTicks: 0, pottyTimer: 24,
    pottyKind: 'poop', danceIdx: 0, thought: null, thoughtTimer: 0, wantsIntroHint: true
  };
}

let currentUser = null;
export function setCurrentUser(user) { currentUser = user || null; }
export function getCurrentUser() { return currentUser; }

export function createWorldState() {
  const progression = { level: 0, xp: 0, coins: 60 };
  return {
    autoTimeMode: true, timeModeIdx: 0, worldTime: 0, clockSyncTimer: 0,
    pet: createPetState(),
    radio: { on: false, trackIdx: 0, pendingToggle: false, noteTimer: 0 },
    litter: { poops: 0, pees: 0, bounce: 0 },
    progression,
    selectedToyIdx: 0,
    toy: {
      x: 66, y: 262, z: 0, vx: 0, vy: 0, vz: 0, rollFrame: 0, rollDist: 0,
      facing: 1, grabbed: false, docked: true, idleRestTimer: 0, swapBounce: 0,
      hitFlash: 0, windUpTimer: 0, squeakBounce: 0
    },
    bowl: { foodId: 'fish', portions: 3, maxPortions: 3, bounce: 0 },
    inventory: {},
    lampOff: false,
    lampOnManual: false,
    curtainClosed: false,
    curtainAnim: 0,
    fridgeOpen: false,
    fridgeDoorAnim: 0, fridgeHoveredFoodId: null, droppedSnack: null,
    plantWiggle: 0, windowFlash: 0, clockFlash: 0, cameraZoom: 0, cameraFlash: 0,
    toastText: '', toastTimer: 0, particles: []
  };
}

export function saveProgress() {}

export function xpNeeded(state, level = state.progression.level) {
  return level < 10 ? 85 + level * 22 : 285 + (level - 10) * 72;
}