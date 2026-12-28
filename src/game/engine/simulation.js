import { clamp } from '../utils/pixel.js';
import { sfx, startMusic, stopMusic, TRACKS } from '../audio/audioEngine.js';
import { FOODS, TOYS, getFoodDef } from '../sprites/itemsSprites.js';
import { DANCE_MOVES, timeModes, syncTimeFromClock, saveProgress, xpNeeded } from './state.js';
import { queueSaveProgression } from '../../db/pets.js';

export class Simulation {
  constructor(scene) {
    this.scene = scene;
    this.lastPersisted = '';
    this.snackLandedAt = 0;
    this.snackLanded = false;
    this.pottyCooldown = 0;
    this.pottyDayCount = 0;
    this.pottyDayKey = '';
  }

  get state() { return this.scene.state; }
  get pet() { return this.scene.state.pet; }
  get layout() { return this.scene.layout; }
  get view() { return this.scene.view; }

  todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }

  pottyAvailable() {
    const key = this.todayKey();
    if (key !== this.pottyDayKey) {
      this.pottyDayKey = key;
      this.pottyDayCount = 0;
    }
    return this.pottyDayCount < 2;
  }

  consumePotty() {
    const key = this.todayKey();
    if (key !== this.pottyDayKey) {
      this.pottyDayKey = key;
      this.pottyDayCount = 0;
    }
    this.pottyDayCount++;
    this.pottyCooldown = 30 * 60;
  }

  showToast(text, dur = 1.4) {
    this.state.toastText = text;
    this.state.toastTimer = dur;
  }

  spawnParticle(type, x, y, opts = {}) {
    this.state.particles.push({
      type, x, y,
      vx: opts.vx !== undefined ? opts.vx : (Math.random() - 0.5) * 14,
      vy: opts.vy !== undefined ? opts.vy : -14 - Math.random() * 12,
      life: 0,
      maxLife: opts.maxLife || 1.0,
      color: opts.color || '#ff6b8b',
      phase: Math.random() * Math.PI * 2
    });
  }

  showThought(kind, duration = 1.8) {
    this.pet.thought = kind;
    this.pet.thoughtTimer = duration;
  }

  setPetState(next, duration = 2.0) {
    this.pet.state = next;
    this.pet.stateTimer = duration;
    this.pet.animTime = 0;
  }

  triggerJump(power = 96, happy = true) {
    const pet = this.pet;
    if (pet.z <= 0.5) {
      pet.vz = power;
      pet.squashX = 0.86;
      pet.squashY = 1.18;
      sfx.jump();
      if (happy) {
        this.setPetState('jump', 0.65);
        this.spawnParticle('sparkle', pet.x - 8, pet.y - 24, { color: '#ffe57f' });
        this.spawnParticle('sparkle', pet.x + 8, pet.y - 22, { color: '#ffffff' });
      }
    }
  }

  addXP(amount, reward = 0) {
    const st = this.state;
    st.progression.xp += amount;
    st.progression.coins += reward;
    while (st.progression.xp >= xpNeeded(st)) {
      st.progression.xp -= xpNeeded(st);
      st.progression.level++;
      st.progression.coins += 12 + Math.min(38, st.progression.level * 2);
      this.showToast(`Naik Level ${st.progression.level}!`, 1.5);
      this.spawnParticle('sparkle', this.pet.x, this.pet.y - 27, { color: '#ffe57f', maxLife: 1.0 });
    }
    saveProgress(st);
  }

  returnToyToDock() {
    const layout = this.layout;
    const t = this.state.toy;
    t.docked = true;
    t.grabbed = false;
    t.x = layout.toyDock.cx;
    t.y = layout.toyDock.cy;
    t.z = 0;
    t.vx = 0; t.vy = 0; t.vz = 0;
    t.windUpTimer = 0;
    t.idleRestTimer = 0;
    t.swapBounce = 1.0;
  }

  cycleToy(dir) {
    const st = this.state;
    st.selectedToyIdx = (st.selectedToyIdx + dir + TOYS.length) % TOYS.length;
    this.returnToyToDock();
    sfx.click(dir > 0 ? 560 : 440);
    this.spawnParticle('sparkle', this.layout.toyDock.cx, this.layout.toyDock.cy - 8, { color: '#fff3a8', maxLife: 0.45 });
  }

  getFoodInventory() {
    const st = this.state;
    if (!st.inventory || typeof st.inventory !== 'object' || Array.isArray(st.inventory)) {
      st.inventory = {};
    }
    return st.inventory;
  }

  getOwnedFoods() {
    const inv = this.getFoodInventory();
    return FOODS.filter((f) => (inv[f.id] || 0) > 0);
  }

  getSelectedFoodId() {
    const st = this.state;
    const inv = this.getFoodInventory();
    const owned = this.getOwnedFoods();
    if (!owned.length) return null;
    if (st.bowl.foodId && (inv[st.bowl.foodId] || 0) > 0) return st.bowl.foodId;
    st.bowl.foodId = owned[0].id;
    return st.bowl.foodId;
  }

  getFoodCount(foodId) {
    const inv = this.getFoodInventory();
    return inv[foodId] || 0;
  }

  addFood(foodId, qty = 1) {
    const inv = this.getFoodInventory();
    inv[foodId] = (inv[foodId] || 0) + qty;
    if (this.state.bowl.foodId === foodId) {
      this.state.bowl.portions = inv[foodId];
    }
    this.persistFood();
  }

  removeFood(foodId, qty = 1) {
    const inv = this.getFoodInventory();
    inv[foodId] = Math.max(0, (inv[foodId] || 0) - qty);
    if (inv[foodId] <= 0) delete inv[foodId];
    if (this.state.bowl.foodId === foodId) {
      this.state.bowl.portions = inv[foodId] || 0;
    }
    this.persistFood();
  }

  setSelectedFood(foodId) {
    const inv = this.getFoodInventory();
    if ((inv[foodId] || 0) <= 0) return;
    this.state.bowl.foodId = foodId;
    this.state.bowl.portions = inv[foodId];
    this.persistFood();
    sfx.click?.(520);
  }

  swapFood(dir) {
    const owned = this.getOwnedFoods();
    if (owned.length < 2) return;
    const cur = this.getSelectedFoodId();
    let idx = owned.findIndex((f) => f.id === cur);
    if (idx < 0) idx = 0;
    idx = (idx + dir + owned.length) % owned.length;
    this.setSelectedFood(owned[idx].id);
  }

  purchaseFood(foodId, qty = 1) {
    const st = this.state;
    const f = getFoodDef(foodId);
    if (!f) return false;
    const total = f.price * qty;
    if (st.progression.coins < total) {
      this.showToast(`Koin kurang · perlu ${total}`, 1.2);
      sfx.shh();
      return false;
    }
    st.progression.coins -= total;
    this.addFood(foodId, qty);
    this.showToast(`${f.name} x${qty} · -${total} koin`, 1.2);
    sfx.pop(480);
    return true;
  }

  persistFood() {
    if (!this.scene.user) return;
    if (!this.scene._loaded) return;
    const st = this.state;
    const inv = this.getFoodInventory();
    const invKey = Object.keys(inv).sort().map((k) => `${k}:${inv[k]}`).join(',');
    const p = [
      st.progression.level,
      st.progression.xp.toFixed(2),
      st.progression.coins,
      st.pet.hunger.toFixed(2),
      st.pet.happiness.toFixed(2),
      st.pet.energy.toFixed(2),
      st.pet.hp.toFixed(2),
      st.litter.poops,
      st.litter.pees,
      st.bowl.foodId,
      st.bowl.portions,
      invKey,
    ].join('|');
    this.lastPersisted = p;
    queueSaveProgression(this.scene.user.id, this.scene.user.username, this.scene.petId, st);
  }

  cycleDanceMove() {
    const pet = this.pet;
    pet.danceIdx = (pet.danceIdx + 1) % DANCE_MOVES.length;
    sfx.danceSwitch();
    this.spawnParticle('note', pet.x + 10, pet.y - 28, { color: '#ffd84d', maxLife: 0.9 });
    this.spawnParticle('sparkle', pet.x - 8, pet.y - 26, { color: '#ff8aa8', maxLife: 0.7 });
    pet.squashX = 0.88;
    pet.squashY = 1.15;
  }

  toggleRadioAtDevice() {
    const st = this.state;
    const pet = this.pet;
    sfx.radioClick();
    if (!st.radio.on) {
      st.radio.on = true;
      st.radio.trackIdx = 0;
      startMusic(st.radio.trackIdx);
      this.showToast(`♪ ${TRACKS[st.radio.trackIdx].name}`, 1.4);
      if (pet.state !== 'sleep' && pet.state !== 'grabbed') {
        this.setPetState('dance', 999);
        pet.happiness = clamp(pet.happiness + 4, 0, 100);
      }
    } else {
      st.radio.trackIdx++;
      if (st.radio.trackIdx >= TRACKS.length) {
        st.radio.on = false;
        st.radio.trackIdx = 0;
        stopMusic();
        this.showToast('Radio Mati', 1.0);
        if (pet.state === 'dance') this.setPetState('idle', 1.8);
      } else {
        startMusic(st.radio.trackIdx);
        this.showToast(`♪ ${TRACKS[st.radio.trackIdx].name}`, 1.4);
        if (pet.state !== 'sleep' && pet.state !== 'grabbed') this.setPetState('dance', 999);
      }
    }
  }

  wakeUpPet() {
    const pet = this.pet;
    if (pet.state !== 'sleep') return;
    sfx.yawn();
    this.setPetState('happy', 1.1);
    pet.vz = 48;
    pet.squashX = 0.88;
    pet.squashY = 1.14;
    this.showThought(null);
    this.spawnParticle('sparkle', pet.x - 8, pet.y - 24, { color: '#fff4a3' });
    this.spawnParticle('sparkle', pet.x + 8, pet.y - 22, { color: '#ffffff' });
    this.showToast('Bangun!', 1.0);
  }

  walkPetTo(tx, ty, purpose) {
    const pet = this.pet;
    const { VW, groundY } = this.view;
    if (pet.state === 'sleep') {
      sfx.shh();
      this.showToast('Klik Bangunkan dulu!', 1.1);
      return false;
    }
    pet.targetX = clamp(tx, 16, VW - 16);
    pet.targetY = clamp(ty, groundY + 8, this.layout.toyDock.cy - 18);
    pet.targetPurpose = purpose;
    this.setPetState('walk', 6.5);
    return true;
  }

  toggleTimeMode(source) {
    const st = this.state;
    if (st.autoTimeMode) {
      st.autoTimeMode = false;
      st.timeModeIdx = (st.timeModeIdx + 1) % timeModes.length;
    } else {
      st.timeModeIdx++;
      if (st.timeModeIdx >= timeModes.length) {
        st.autoTimeMode = true;
        syncTimeFromClock(st);
      }
    }
    if (source === 'clock') st.clockFlash = 1.0;
    else st.windowFlash = 1.0;
    sfx.chimeTime(timeModes[st.timeModeIdx]);
    const modeName = st.autoTimeMode ? 'AUTO (Jam)' : timeModes[st.timeModeIdx] === 'day' ? 'Pagi/Siang' : timeModes[st.timeModeIdx] === 'sunset' ? 'Sore' : 'Malam';
    this.showToast(modeName, 1.1);
    const box = source === 'clock' ? this.layout.clock : this.layout.win;
    for (let i = 0; i < 4; i++) {
      this.spawnParticle('sparkle', box.x + 6 + Math.random() * (box.w - 12), box.y + 6 + Math.random() * (box.h - 12), {
        color: st.timeModeIdx === 2 ? '#fff4a3' : '#ffffff', maxLife: 0.7
      });
    }
  }

  feedPetWith(foodId, fx, fy) {
    const f = getFoodDef(foodId);
    const pet = this.pet;
    pet.hunger = clamp(pet.hunger + f.hunger, 0, 100);
    pet.happiness = clamp(pet.happiness + f.happy, 0, 100);
    pet.hp = clamp(pet.hp + f.hp, 0, 100);
    this.addXP(12, 3);
    this.setPetState('eat', 1.4);
    if (f.liquid) sfx.slurp();
    else sfx.munch();
    sfx.call(this.scene.petCallPitch);
    for (let i = 0; i < 4; i++) this.spawnParticle('crumb', fx + (Math.random() - 0.5) * 8, fy, { color: f.crumb });
    this.spawnParticle('heart', pet.x, pet.y - pet.z - 28, { maxLife: 1.15 });
  }

  dropSnack(foodId, vx, vy) {
    if (this.getFoodCount(foodId) <= 0) {
      this.showToast('Makanan habis!', 1.2);
      return false;
    }
    const pet = this.pet;
    const { VW, VH, groundY } = this.view;
    const cx = clamp(pet.x + vx, 10, VW - 10);
    const cy = clamp(pet.y + vy, groundY + 6, VH - 16);
    this.state.droppedSnack = {
      x: cx,
      y: cy,
      z: 18,
      vz: 0,
      foodId,
      dragged: false,
      landedAt: 0,
    };
    this.snackLanded = false;
    this.snackLandedAt = 0;
    this.removeFood(foodId, 1);
    return true;
  }

  startMicListening() {
    const pet = this.pet;
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      this.showToast('Mikrofon suara perlu Chrome/HTTPS', 1.8);
      return;
    }
    const recognition = new Recognition();
    recognition.lang = 'id-ID';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    this.showToast('Mendengarkan…', 1.0);
    recognition.onresult = (event) => {
      const words = event.results?.[0]?.[0]?.transcript?.trim();
      if (!words) return;
      pet.facing = 1;
      this.setPetState('happy', 1.5);
      pet.happiness = clamp(pet.happiness + 5, 0, 100);
      this.addXP(4, 1);
      this.showThought('!', 1.3);
      this.showToast(`Pet menirukan: ${words.slice(0, 24)}`, 2.0);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(words.slice(0, 120));
        utterance.lang = 'id-ID';
        utterance.pitch = 2.0;
        utterance.rate = 1.22;
        utterance.volume = 0.85;
        window.speechSynthesis.speak(utterance);
      }
      sfx.call(this.scene.petCallPitch * 1.35);
    };
    recognition.onerror = (event) => this.showToast(event.error === 'not-allowed' ? 'Izin mikrofon ditolak' : 'Suara belum tertangkap', 1.5);
    recognition.onend = () => {};
    try { recognition.start(); } catch (_) { this.showToast('Mikrofon sedang dipakai', 1.3); }
  }

  update(dt) {
    const st = this.state;

    if (this.scene.user && this.scene._loaded) {
      const inv = this.getFoodInventory();
      const invKey = Object.keys(inv).sort().map((k) => `${k}:${inv[k]}`).join(',');
      const p = [
        st.progression.level,
        st.progression.xp.toFixed(2),
        st.progression.coins,
        st.pet.hunger.toFixed(2),
        st.pet.happiness.toFixed(2),
        st.pet.energy.toFixed(2),
        st.pet.hp.toFixed(2),
        st.litter.poops,
        st.litter.pees,
        st.bowl.foodId,
        st.bowl.portions,
        invKey,
      ].join('|');
      if (p !== this.lastPersisted) {
        this.lastPersisted = p;
        queueSaveProgression(this.scene.user.id, this.scene.user.username, this.scene.petId, st);
      }
    }

    const pet = this.pet;
    const layout = this.layout;
    const { VW, VH, groundY } = this.view;
    const toy = st.toy;

    st.worldTime += dt;
    st.clockSyncTimer += dt;
    if (st.autoTimeMode && st.clockSyncTimer > 2.0) {
      st.clockSyncTimer = 0;
      syncTimeFromClock(st);
    }

    if (this.pottyCooldown > 0) this.pottyCooldown = Math.max(0, this.pottyCooldown - dt);

    st.fridgeDoorAnim += ((st.fridgeOpen ? 1 : 0) - st.fridgeDoorAnim) * Math.min(1, dt * 13);
    if (st.plantWiggle > 0) st.plantWiggle = Math.max(0, st.plantWiggle - dt * 2.2);
    if (st.bowl.bounce > 0) st.bowl.bounce = Math.max(0, st.bowl.bounce - dt * 4.5);
    if (st.litter.bounce > 0) st.litter.bounce = Math.max(0, st.litter.bounce - dt * 4.5);
    if (st.windowFlash > 0) st.windowFlash = Math.max(0, st.windowFlash - dt * 3.0);
    if (st.clockFlash > 0) st.clockFlash = Math.max(0, st.clockFlash - dt * 3.0);
    if (st.cameraFlash > 0) st.cameraFlash = Math.max(0, st.cameraFlash - dt * 3.0);
    if (st.cameraZoom > 0) st.cameraZoom = Math.max(0, st.cameraZoom - dt * 1.5);
    if (toy.swapBounce > 0) toy.swapBounce = Math.max(0, toy.swapBounce - dt * 4.8);
    if (toy.squeakBounce > 0) toy.squeakBounce = Math.max(0, toy.squeakBounce - dt * 5.2);
    if (toy.hitFlash > 0) toy.hitFlash = Math.max(0, toy.hitFlash - dt * 6.0);
    if (st.toastTimer > 0) st.toastTimer = Math.max(0, st.toastTimer - dt);

    const needEase = Math.max(0.58, 1 - st.progression.level * 0.025);
    pet.hunger = clamp(pet.hunger - dt * 0.45 * needEase, 10, 100);
    if (pet.state === 'sleep') pet.energy = clamp(pet.energy + dt * 4.2, 0, 100);
    else if (pet.state === 'dance') pet.energy = clamp(pet.energy - dt * 0.55 * Math.max(0.72, 1 - st.progression.level * 0.012), 15, 100);
    else pet.energy = clamp(pet.energy - dt * 0.30 * Math.max(0.72, 1 - st.progression.level * 0.012), 15, 100);

    const dirtyPenalty = (st.litter.poops + st.litter.pees) > 0 ? 0.35 : 0;
    pet.happiness = clamp(pet.happiness - dt * (0.18 * needEase + dirtyPenalty * Math.max(0.65, needEase)), 15, 100);

    const targetHP = clamp(Math.round((pet.hunger * 0.4 + pet.energy * 0.35 + pet.happiness * 0.25) - (st.litter.poops * 4)), 25, 100);
    pet.hp += (targetHP - pet.hp) * Math.min(1, dt * 0.25);

    pet.squashX += (1 - pet.squashX) * Math.min(1, dt * 11);
    pet.squashY += (1 - pet.squashY) * Math.min(1, dt * 11);

    const tailSpeed = (pet.state === 'happy' || pet.state === 'pet' || pet.state === 'chase' || pet.state === 'dance') ? 10 :
      (pet.state === 'sleep') ? 1.5 : 3.2;
    pet.tailPhase += dt * tailSpeed;

    pet.blinkTimer -= dt;
    if (pet.blinkTimer <= 0) {
      pet.isBlinking = !pet.isBlinking;
      pet.blinkTimer = pet.isBlinking ? 0.14 : (2.4 + Math.random() * 3.4);
    }

    if (pet.thoughtTimer > 0) {
      pet.thoughtTimer -= dt;
      if (pet.thoughtTimer <= 0) pet.thought = null;
    }

    if (pet.state !== 'sleep' && pet.state !== 'potty' && pet.state !== 'grabbed') {
      pet.pottyTimer -= dt;
      if (pet.pottyTimer <= 0) {
        pet.pottyTimer = 42 + Math.min(38, st.progression.level * 2.2) + Math.random() * 24;
        if (this.pottyCooldown <= 0 && this.pottyAvailable()) {
          pet.pottyKind = Math.random() < 0.5 ? 'poop' : 'pee';
          this.showThought('potty', 1.8);
          this.walkPetTo(layout.litter.x + 14, layout.litter.y + 5, 'litter');
        }
      }
    }

    if (st.radio.on) {
      st.radio.noteTimer += dt;
      if (st.radio.noteTimer > 0.65) {
        st.radio.noteTimer = 0;
        this.spawnParticle('note', layout.radio.x + 12 + (Math.random() - 0.5) * 10, layout.radio.y - 10, {
          vx: (Math.random() - 0.5) * 12, vy: -14, color: Math.random() > 0.5 ? '#ffe57f' : '#ff8aa8', maxLife: 1.2
        });
      }
    }

    if (pet.state !== 'grabbed') {
      if (pet.z > 0 || pet.vz > 0) {
        pet.vz -= 340 * dt;
        pet.z += pet.vz * dt;
        if (pet.z <= 0) {
          pet.z = 0;
          const impact = Math.abs(pet.vz);
          pet.vz = 0;
          if (impact > 42) {
            pet.squashX = 1.22;
            pet.squashY = 0.80;
            sfx.land();
            this.spawnParticle('dust', pet.x - 6, pet.y, { vx: -12, vy: -4, maxLife: 0.4 });
            this.spawnParticle('dust', pet.x + 6, pet.y, { vx: 12, vy: -4, maxLife: 0.4 });
          }
          if (pet.state === 'jump') this.setPetState(st.radio.on ? 'dance' : 'happy', st.radio.on ? 999 : 0.45);
        }
      }
    }

    const toyDef = TOYS[st.selectedToyIdx];
    if (!toy.grabbed && !toy.docked) {
      if (toyDef.id === 'mouse' && toy.windUpTimer > 0) {
        toy.windUpTimer -= dt;
        toy.vx = toy.facing * 72;
        toy.vy = Math.sin(st.worldTime * 11) * 24;
        if (Math.random() < dt * 1.4) sfx.squeak();
        if (toy.x < 12) toy.facing = 1;
        if (toy.x > VW - 12) toy.facing = -1;
      }

      toy.x += toy.vx * dt;
      toy.y += toy.vy * dt;

      toy.rollDist += toy.vx * dt;
      if (Math.abs(toy.rollDist) > 5) { toy.rollFrame = (toy.rollFrame + 1) % 2; toy.rollDist = 0; }
      if (Math.abs(toy.vx) > 6 && toyDef.id !== 'mouse') toy.facing = toy.vx > 0 ? 1 : -1;

      if (toy.z > 0 || toy.vz > 0) {
        toy.vz -= toyDef.gravity * dt;
        toy.z += toy.vz * dt;
        if (toy.z <= 0) {
          toy.z = 0;
          const impact = Math.abs(toy.vz);
          if (impact > 36) {
            toy.vz = impact * toyDef.bounce;
            toy.vx *= (toyDef.id === 'ball' ? 0.90 : 0.84);
            toy.hitFlash = 0.7;
            if (toyDef.id === 'ball') sfx.ballBounce(clamp(impact / 150, 0.25, 0.95));
            else if (toyDef.id === 'duck') sfx.duckQuack();
            else if (toyDef.id === 'mouse') sfx.squeak();
            else sfx.yarnBounce(clamp(impact / 140, 0.2, 0.8));
            this.spawnParticle('dust', toy.x, toy.y + 1, { vx: -8, vy: -5, maxLife: 0.3 });
            this.spawnParticle('dust', toy.x, toy.y + 1, { vx: 8, vy: -5, maxLife: 0.3 });
          } else {
            toy.vz = 0;
          }
        }
      }

      const dragPow = toy.z <= 0.1 ? toyDef.drag : 0.76;
      if (!(toyDef.id === 'mouse' && toy.windUpTimer > 0)) {
        toy.vx *= Math.pow(dragPow, dt);
        toy.vy *= Math.pow(dragPow, dt);
        if (Math.abs(toy.vx) < 2.2) toy.vx = 0;
        if (Math.abs(toy.vy) < 2.2) toy.vy = 0;
      }

      if (toy.x < 8) { toy.x = 8; toy.vx = Math.abs(toy.vx) * 0.7; toy.facing = 1; }
      if (toy.x > VW - 8) { toy.x = VW - 8; toy.vx = -Math.abs(toy.vx) * 0.7; toy.facing = -1; }
      if (toy.y < groundY + 6) { toy.y = groundY + 6; toy.vy = Math.abs(toy.vy) * 0.6; }
      if (toy.y > VH - 12) { toy.y = VH - 12; toy.vy = -Math.abs(toy.vy) * 0.6; }

      if (toy.vx === 0 && toy.vy === 0 && toy.z === 0 && toy.windUpTimer <= 0 && pet.state !== 'chase') {
        toy.idleRestTimer += dt;
        if (toy.idleRestTimer > 3.2) {
          const dx = layout.toyDock.cx - toy.x;
          const dy = layout.toyDock.cy - toy.y;
          if (Math.hypot(dx, dy) < 3) this.returnToyToDock();
          else { toy.x += dx * Math.min(1, dt * 6); toy.y += dy * Math.min(1, dt * 6); }
        }
      } else {
        toy.idleRestTimer = 0;
      }
    }

    if (st.droppedSnack && !st.droppedSnack.dragged) {
      const snack = st.droppedSnack;
      snack.x = clamp(snack.x, 10, VW - 10);
      snack.y = clamp(snack.y, groundY + 6, VH - 16);

      if (snack.z > 0 || snack.vz > 0) {
        snack.vz -= 420 * dt;
        snack.z += snack.vz * dt;
        if (snack.z <= 0) {
          snack.z = 0;
          const impact = Math.abs(snack.vz);
          if (impact > 35) {
            snack.vz = impact * 0.25;
            sfx.land?.();
            this.spawnParticle('dust', snack.x, snack.y, { vx: -6, vy: -4, maxLife: 0.3 });
            this.spawnParticle('dust', snack.x, snack.y, { vx: 6, vy: -4, maxLife: 0.3 });
          } else {
            snack.vz = 0;
            if (!this.snackLanded) {
              this.snackLanded = true;
              this.snackLandedAt = st.worldTime;
              if (pet.state !== 'sleep' && pet.state !== 'grabbed' && pet.state !== 'eat' && pet.state !== 'walk') {
                this.walkPetTo(snack.x, snack.y, 'snack');
                this.showThought(snack.foodId, 1.8);
              }
            }
          }
        }
      }

      if (this.snackLanded && st.worldTime - this.snackLandedAt > 18 && pet.state !== 'walk' && pet.state !== 'eat') {
        st.droppedSnack = null;
        this.snackLanded = false;
        this.snackLandedAt = 0;
      }
    } else if (!st.droppedSnack) {
      this.snackLanded = false;
      this.snackLandedAt = 0;
    }

    pet.animTime += dt;
    pet.stateTimer -= dt;

    if (pet.state === 'walk') {
      const dx = pet.targetX - pet.x;
      const dy = pet.targetY - pet.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 3) {
        const speed = (pet.targetPurpose === 'snack' || pet.targetPurpose === 'bowl') ? 45 : 34;
        pet.x += (dx / dist) * speed * dt;
        pet.y += (dy / dist) * speed * dt;
        pet.facing = dx >= 0 ? 1 : -1;
        sfx.step();
      } else {
        pet.x = pet.targetX;
        pet.y = pet.targetY;
        const p = pet.targetPurpose;
        pet.targetPurpose = null;
        if (p === 'bowl' && st.bowl.portions > 0 && pet.hunger < 95) {
          pet.facing = 1;
          this.setPetState('eat', 2.2);
          pet.eatTicks = 0;
          this.showThought(st.bowl.foodId, 2.2);
        } else if (p === 'bowl' && st.bowl.portions > 0 && pet.hunger >= 95) {
          this.showToast('Kenyang!', 1.0);
          this.setPetState('idle', 1.5);
        } else if (p === 'snack' && st.droppedSnack) {
          this.feedPetWith(st.droppedSnack.foodId, st.droppedSnack.x, st.droppedSnack.y - 4);
          st.droppedSnack = null;
          this.snackLanded = false;
          this.snackLandedAt = 0;
        } else if (p === 'cushion') {
          this.setPetState('sleep', 999);
          sfx.yawn();
          this.showThought('zzz', 1.6);
          if (st.radio.on) { st.radio.on = false; stopMusic(); }
        } else if (p === 'litter') {
          if (this.pottyCooldown > 0 || !this.pottyAvailable()) {
            this.showToast('Belum waktunya berak', 1.2);
            this.setPetState('idle', 1.5);
          } else {
            this.setPetState('potty', 2.4);
            sfx.dig();
            this.spawnParticle('dust', pet.x, pet.y, { vx: -10, vy: -8, maxLife: 0.45 });
            this.spawnParticle('dust', pet.x, pet.y, { vx: 10, vy: -8, maxLife: 0.45 });
          }
        } else if (p === 'radio') {
          pet.facing = -1;
          if (st.radio.pendingToggle) {
            st.radio.pendingToggle = false;
            this.toggleRadioAtDevice();
          } else {
            this.setPetState(st.radio.on ? 'dance' : 'idle', st.radio.on ? 999 : 1.8);
          }
        } else {
          this.setPetState(st.radio.on ? 'dance' : 'idle', st.radio.on ? 999 : 1.8 + Math.random() * 2.2);
        }
      }
    } else if (pet.state === 'potty') {
      if (Math.random() < dt * 2.5) {
        this.spawnParticle('dust', pet.x + (Math.random() - 0.5) * 10, pet.y - 1, { vx: (Math.random() - 0.5) * 14, vy: -6, maxLife: 0.4 });
      }
      if (pet.stateTimer <= 0) {
        if (pet.pottyKind === 'poop') st.litter.poops = Math.min(3, st.litter.poops + 1);
        else st.litter.pees = Math.min(3, st.litter.pees + 1);
        st.litter.bounce = 0.8;
        sfx.plop();
        pet.happiness = clamp(pet.happiness + 5, 0, 100);
        this.consumePotty();
        this.showToast(pet.pottyKind === 'poop' ? 'BAB selesai!' : 'Pipis selesai!', 1.2);
        this.setPetState(st.radio.on ? 'dance' : 'happy', st.radio.on ? 999 : 0.9);
        this.spawnParticle('sparkle', pet.x, pet.y - 24, { color: '#cde8ff' });
      }
    } else if (pet.state === 'chase') {
      if (toy.docked) this.setPetState(st.radio.on ? 'dance' : 'idle', st.radio.on ? 999 : 1.8);
      else {
        const dx = toy.x - pet.x;
        const dy = toy.y - pet.y;
        const dist = Math.hypot(dx, dy);
        pet.facing = dx >= 0 ? 1 : -1;
        if (dist > 12) {
          const speed = 58;
          pet.x += (dx / dist) * speed * dt;
          pet.y = clamp(pet.y + (dy / dist) * speed * dt, groundY + 8, layout.toyDock.cy - 6);
          sfx.step();
        } else {
          const batDir = pet.x < VW * 0.5 ? 1 : -1;
          toy.vx = batDir * (toyDef.id === 'ball' ? 92 : 70);
          toy.vy = (Math.random() - 0.5) * 26;
          toy.vz = toyDef.id === 'ball' ? 128 : (toyDef.id === 'mouse' ? 44 : 74);
          toy.facing = batDir;
          toy.idleRestTimer = 0;
          pet.happiness = clamp(pet.happiness + 4, 0, 100);
          this.triggerJump(toyDef.id === 'ball' ? 88 : 66, false);
          if (toyDef.id === 'ball') sfx.ballBounce(0.75);
          else if (toyDef.id === 'mouse') sfx.squeak();
          else sfx.yarnBounce(0.5);
          this.spawnParticle('sparkle', toy.x, toy.y - 6, { color: '#fff3a1' });
          if (pet.stateTimer <= 0.5) this.setPetState(st.radio.on ? 'dance' : 'happy', st.radio.on ? 999 : 1.0);
        }
        if (pet.stateTimer <= 0) this.setPetState(st.radio.on ? 'dance' : 'idle', st.radio.on ? 999 : 2.0);
      }
    } else if (pet.state === 'eat') {
      const f = getFoodDef(st.bowl.foodId);
      pet.eatTicks += dt;
      if (pet.eatTicks > 0.42) {
        pet.eatTicks = 0;
        if (f.liquid) sfx.slurp();
        else sfx.munch();
        this.spawnParticle('crumb', pet.x + pet.facing * 5, pet.y - 10, { color: f.crumb });
        pet.hunger = clamp(pet.hunger + f.hunger * 0.25, 0, 100);
        pet.happiness = clamp(pet.happiness + f.happy * 0.25, 0, 100);
        pet.hp = clamp(pet.hp + f.hp * 0.25, 0, 100);
      }
      if (pet.stateTimer <= 0) {
        if (st.bowl.portions > 0) {
          this.removeFood(st.bowl.foodId, 1);
        }
        this.addXP(18, 5);
        this.setPetState(st.radio.on ? 'dance' : 'happy', st.radio.on ? 999 : 1.0);
        this.spawnParticle('heart', pet.x, pet.y - 28, { maxLife: 1.1 });
      }
    } else if (pet.state === 'sleep') {
      if (Math.random() < dt * 0.9) {
        this.spawnParticle('zzz', pet.x + 8, pet.y - 15, { vx: 4 + Math.random() * 4, vy: -11, maxLife: 1.8 });
      }
    } else if (pet.state === 'dance') {
      const move = DANCE_MOVES[pet.danceIdx];
      if (move.id === 'bounce' && Math.sin(pet.animTime * 11) > 0.96 && pet.z <= 0.1) {
        pet.vz = 42;
        sfx.step();
      } else if (move.id === 'twist' && Math.floor(pet.animTime * 4.5) !== Math.floor((pet.animTime - dt) * 4.5)) {
        pet.facing = -pet.facing;
      }
    } else if (pet.state === 'happy' || pet.state === 'pet' || pet.state === 'groom') {
      if (pet.stateTimer <= 0) this.setPetState(st.radio.on ? 'dance' : 'idle', st.radio.on ? 999 : 2.0 + Math.random() * 2.0);
    } else if (pet.state === 'idle') {
      if (pet.stateTimer <= 0) {
        const r = Math.random();
        if (st.radio.on) {
          this.setPetState('dance', 999);
        } else if (pet.hunger < 45 && st.bowl.portions > 0) {
          this.walkPetTo(layout.bowl.x - 4, layout.bowl.y + 2, 'bowl');
          this.showThought(st.bowl.foodId, 1.3);
        } else if (pet.hunger < 32 && st.bowl.portions === 0) {
          const owned = this.getOwnedFoods();
          if (owned.length) {
            this.showThought(owned[Math.floor(Math.random() * owned.length)].id, 2.2);
          }
          this.setPetState('idle', 3.0);
        } else if (pet.energy < 30 || (timeModes[st.timeModeIdx] === 'night' && r < 0.35)) {
          this.walkPetTo(layout.cushion.x + 16, layout.cushion.y + 2, 'cushion');
          this.showThought('zzz', 1.4);
        } else if (!toy.docked && r < 0.25) {
          this.setPetState('chase', 2.8);
        } else if (r < 0.36) {
          this.setPetState('groom', 2.2);
        } else if (r < 0.78) {
          const nx = 18 + Math.random() * (VW - 36);
          const ny = groundY + 12 + Math.random() * Math.max(8, layout.toyDock.cy - groundY - 30);
          this.walkPetTo(nx, ny, 'floor');
        } else {
          pet.facing = -pet.facing;
          this.setPetState('idle', 1.8 + Math.random() * 2.0);
        }
      }
    }

    for (let i = st.particles.length - 1; i >= 0; i--) {
      const pt = st.particles[i];
      pt.life += dt;
      if (pt.life >= pt.maxLife) { st.particles.splice(i, 1); continue; }
      if (pt.type === 'leaf') {
        pt.vy = 10;
        pt.x += Math.sin(pt.life * 6 + pt.phase) * 16 * dt;
        pt.y += pt.vy * dt;
      } else if (pt.type === 'crumb' || pt.type === 'dust') {
        pt.vy += 120 * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
      } else {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
      }
    }
  }
}