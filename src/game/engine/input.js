import { clamp } from '../utils/pixel.js';
import { sfx, ensureAudio, stopMusic } from '../audio/audioEngine.js';
import { TOYS, getFoodDef } from '../sprites/itemsSprites.js';
import { saveProgress } from './state.js';

export function createPointer() {
  return {
    active: false, id: null, mode: null,
    startX: 0, startY: 0, x: 0, y: 0, vx: 0, vy: 0,
    downTime: 0, strokeDist: 0, lastTapTime: 0, lastTapTarget: null,
    heartAccum: 0, selectedFood: null
  };
}

function hitRect(px, py, r, pad = 2) {
  return px >= r.x - pad && px <= r.x + r.w + pad &&
    py >= r.y - pad && py <= r.y + r.h + pad;
}

export class InputHandler {
  constructor(scene) {
    this.scene = scene;
    this.ptr = createPointer();
    scene.ptr = this.ptr;
  }

  get state() { return this.scene.state; }
  get pet() { return this.scene.state.pet; }
  get layout() { return this.scene.layout; }
  get view() { return this.scene.view; }
  get sim() { return this.scene.sim; }

  hitPet(x, y) {
    const pet = this.pet;
    const top = pet.state === 'sleep' ? pet.y - pet.z - 17 : pet.y - pet.z - 31;
    const bottom = pet.y - pet.z + 4;
    const halfW = pet.state === 'sleep' ? 15 : 14;
    return x >= pet.x - halfW && x <= pet.x + halfW && y >= top && y <= bottom;
  }

  hitToy(x, y) {
    const toy = this.state.toy;
    const dx = x - toy.x;
    const dy = y - (toy.y - toy.z - 6);
    return dx * dx + dy * dy <= 13 * 13;
  }

  hitToyArrow(x, y) {
    const cy = this.layout.toyDock.cy - 6;
    const lx = this.layout.toyDock.cx - this.layout.toyDock.arrowOffset;
    const rx = this.layout.toyDock.cx + this.layout.toyDock.arrowOffset;
    if (Math.abs(x - lx) <= 11 && Math.abs(y - cy) <= 11) return -1;
    if (Math.abs(x - rx) <= 11 && Math.abs(y - cy) <= 11) return 1;
    return 0;
  }

  hitBowl(x, y) {
    return x >= this.layout.bowl.x - 4 && x <= this.layout.bowl.x + this.layout.bowl.w + 4 &&
      y >= this.layout.bowl.y - 12 && y <= this.layout.bowl.y + 8;
  }

  hitCushion(x, y) {
    return x >= this.layout.cushion.x - 2 && x <= this.layout.cushion.x + this.layout.cushion.w + 2 &&
      y >= this.layout.cushion.y - 8 && y <= this.layout.cushion.y + 10;
  }

  hitCamera(x, y) {
    const cam = this.layout.camera;
    return x >= cam.x - 2 && x <= cam.x + cam.w + 2 &&
      y >= cam.y - 4 && y <= cam.y + cam.h + 2;
  }

  hitAlbum(x, y) {
    const a = this.layout.album;
    return x >= a.x - 2 && x <= a.x + a.w + 2 &&
      y >= a.y - 2 && y <= a.y + a.h + 2;
  }

  hitLamp(x, y) {
    const lamp = this.layout.lamp;
    return x >= lamp.x && x <= lamp.x + lamp.w &&
      y >= lamp.y && y <= lamp.y + lamp.h;
  }

  hitBowlArrow(x, y) {
    const owned = this.sim.getOwnedFoods();
    if (owned.length < 2) return 0;
    const cx = this.layout.bowl.x + 11;
    const cy = this.layout.bowl.y - 3;
    const dl = Math.hypot(x - (cx - 18), y - cy);
    const dr = Math.hypot(x - (cx + 18), y - cy);
    if (dl <= 10) return -1;
    if (dr <= 10) return 1;
    return 0;
  }

  buySelectedFood() {
    const st = this.state;
    const layout = this.layout;
    const sim = this.sim;
    const pet = this.pet;
    const m = layout.fridgeMenu;
    const selected = m.selectedFoodId || st.bowl.foodId;
    if (!selected) return false;
    const qty = Math.max(1, Math.min(99, m.qty || 1));
    const ok = sim.purchaseFood(selected, qty);
    if (!ok) return false;
    st.bowl.foodId = selected;
    st.bowl.portions = sim.getFoodCount(selected);
    st.bowl.bounce = 1.0;
    st.fridgeOpen = false;
    st.fridgeHoveredFoodId = null;
    m.selectedFoodId = null;
    m.qty = 1;
    sfx.fridgeClose();
    sfx.pop(480);
    const fDef = getFoodDef(selected);
    for (let i = 0; i < 4; i++) {
      sim.spawnParticle('crumb', layout.bowl.x + 11 + (Math.random() - 0.5) * 8, layout.bowl.y - 8, { vy: -20 - Math.random() * 14, color: fDef.crumb });
    }
    if (pet.state !== 'sleep' && pet.state !== 'grabbed') {
      sim.showThought('fish', 1.4);
      sim.walkPetTo(layout.bowl.x - 4, layout.bowl.y + 2, 'bowl');
    }
    return true;
  }

  onDown(p, now) {
    const st = this.state;
    const pet = this.pet;
    const layout = this.layout;
    const sim = this.sim;
    const ptr = this.ptr;

    ensureAudio();
    pet.wantsIntroHint = false;

    ptr.active = true;
    ptr.id = 1;
    ptr.startX = ptr.x = p.x;
    ptr.startY = ptr.y = p.y;
    ptr.vx = 0; ptr.vy = 0;
    ptr.downTime = now;
    ptr.strokeDist = 0;
    ptr.heartAccum = 0;
    this.scene.setCursor('grabbing');

    if (st.fridgeOpen) {
      const m = layout.fridgeMenu;

      if (hitRect(p.x, p.y, m.buyBtn, 1)) {
        this.buySelectedFood();
        ptr.mode = 'none';
        return;
      }

      if (hitRect(p.x, p.y, m.qtyMinus, 1)) {
        m.qty = Math.max(1, (m.qty || 1) - 1);
        m.qtyMinusBounce = 0.001;
        m.qtyPulse = 0.001;
        sfx.click(540);
        ptr.mode = 'none';
        return;
      }
      if (hitRect(p.x, p.y, m.qtyPlus, 1)) {
        m.qty = Math.min(99, (m.qty || 1) + 1);
        m.qtyPlusBounce = 0.001;
        m.qtyPulse = 0.001;
        sfx.click(580);
        ptr.mode = 'none';
        return;
      }

      for (const slot of m.slots) {
        if (hitRect(p.x, p.y, slot, 1)) {
          ptr.mode = 'fridge_slot';
          ptr.selectedFood = slot.foodId;
          st.fridgeHoveredFoodId = slot.foodId;
          m.selectedFoodId = slot.foodId;
          sfx.click(620);
          return;
        }
      }
      if (!hitRect(p.x, p.y, m, 2)) {
        st.fridgeOpen = false;
        st.fridgeHoveredFoodId = null;
        m.selectedFoodId = null;
        sfx.fridgeClose();
        ptr.mode = 'none';
        return;
      }
      ptr.mode = 'none';
      return;
    }

    if (pet.state === 'sleep' && hitRect(p.x, p.y, layout.wakeBtn, 3)) {
      sim.wakeUpPet();
      ptr.mode = 'none';
      return;
    }

    const arrowDir = this.hitToyArrow(p.x, p.y);
    if (arrowDir !== 0) {
      sim.cycleToy(arrowDir);
      ptr.mode = 'none';
      return;
    }

    const bowlArrow = this.hitBowlArrow(p.x, p.y);
    if (bowlArrow !== 0) {
      sim.swapFood(bowlArrow);
      sfx.click(560);
      ptr.mode = 'none';
      return;
    }

    if (st.droppedSnack && Math.hypot(p.x - st.droppedSnack.x, p.y - (st.droppedSnack.y - st.droppedSnack.z - 4)) <= 12) {
      ptr.mode = 'snack';
      st.droppedSnack.dragged = true;
      sfx.pop(460);
      this.scene.setCursor('grabbing');
      return;
    }

    if (hitRect(p.x, p.y, layout.radio, 3)) {
      if (pet.state === 'sleep') {
        if (st.radio.on) {
          sim.toggleRadioAtDevice();
        } else {
          sfx.shh();
          sim.showToast('Klik Bangunkan dulu!', 1.1);
        }
      } else {
        const nearRadio = Math.hypot(pet.x - (layout.radio.x + 22), pet.y - (layout.radio.y + 18)) < 24;
        if (nearRadio) {
          sim.toggleRadioAtDevice();
        } else {
          sfx.click(480);
          st.radio.pendingToggle = true;
          sim.walkPetTo(layout.radio.x + 22, this.view.groundY + 12, 'radio');
        }
      }
      ptr.mode = 'none';
      return;
    }

    if (hitRect(p.x, p.y, layout.litter, 3)) {
      if (st.litter.poops > 0 || st.litter.pees > 0) {
        st.litter.poops = 0;
        st.litter.pees = 0;
        st.litter.bounce = 1.0;
        sfx.cleanChime();
        pet.happiness = clamp(pet.happiness + 6, 0, 100);
        pet.hp = clamp(pet.hp + 4, 0, 100);
        sim.addXP(5, 2);
        sim.showToast('Pasir Bersih!', 1.1);
        for (let i = 0; i < 5; i++) {
          sim.spawnParticle('sparkle', layout.litter.x + 4 + Math.random() * 20, layout.litter.y + 2, { color: '#9effc8', maxLife: 0.7 });
        }
      } else if (pet.state === 'sleep') {
        sfx.shh();
        sim.showToast('Klik Bangunkan dulu!', 1.1);
      } else {
        sfx.dig();
        pet.pottyKind = Math.random() < 0.5 ? 'poop' : 'pee';
        sim.walkPetTo(layout.litter.x + 14, layout.litter.y + 5, 'litter');
      }
      ptr.mode = 'none';
      return;
    }

    if (this.hitToy(p.x, p.y)) {
      const toyDef = TOYS[st.selectedToyIdx];
      const toy = st.toy;
      ptr.mode = 'toy';
      toy.grabbed = true;
      toy.docked = false;
      toy.idleRestTimer = 0;
      toy.vx = 0; toy.vy = 0; toy.vz = 0;
      if (toyDef.id === 'duck') sfx.duckQuack();
      else if (toyDef.id === 'mouse') sfx.click(720);
      else sfx.pop(420);
      this.scene.setCursor('grabbing');
      return;
    }

    if (hitRect(p.x, p.y, layout.fridge, 2)) {
      st.fridgeOpen = true;
      st.fridgeHoveredFoodId = null;
      layout.fridgeMenu.selectedFoodId = null;
      layout.fridgeMenu.qty = 1;
      sfx.fridgeOpen();
      sim.spawnParticle('sparkle', layout.fridge.x + 14, layout.fridge.y + 12, { color: '#fff8d1' });
      ptr.mode = 'none';
      return;
    }

    if (this.hitPet(p.x, p.y)) {
      if (pet.state === 'sleep') {
        sfx.shh();
        sim.spawnParticle('zzz', pet.x + 8, pet.y - 16, { vx: 4, vy: -10, maxLife: 1.2 });
        sim.showToast('Klik Bangunkan dulu!', 1.1);
        ptr.mode = 'none';
        return;
      }
      ptr.mode = 'cat_pending';
      this.scene.setCursor('pointer');
      return;
    }

    if (this.hitBowl(p.x, p.y)) {
      ptr.mode = 'bowl_down';
      return;
    }

    if (this.hitCushion(p.x, p.y)) {
      if (pet.state === 'sleep') {
        sfx.shh();
        sim.showToast('Klik Bangunkan dulu!', 1.1);
      } else {
        sfx.pop(280);
        sim.spawnParticle('sparkle', layout.cushion.x + 16, layout.cushion.y - 4, { color: '#cde8c9' });
        sim.walkPetTo(layout.cushion.x + 16, layout.cushion.y + 2, 'cushion');
        sim.showThought('zzz', 1.4);
      }
      ptr.mode = 'none';
      return;
    }

    if (this.hitLamp(p.x, p.y)) {
      st.lampOff = !st.lampOff;
      st.lampOnManual = st.lampOff ? false : true;
      sfx.click(st.lampOff ? 380 : 620);
      ptr.mode = 'none';
      return;
    }

    if (hitRect(p.x, p.y, layout.win, 2)) {
      st.curtainClosed = !st.curtainClosed;
      sfx.click(st.curtainClosed ? 380 : 620);
      ptr.mode = 'none';
      return;
    }

    if (this.hitCamera(p.x, p.y)) {
      sfx.click(620);
      st.cameraZoom = 0.001;
      setTimeout(() => {
        const photo = this.scene.capturePhoto();
        window.dispatchEvent(new CustomEvent('open-camera', { detail: { photo } }));
      }, 420);
      ptr.mode = 'none';
      return;
    }

    if (this.hitAlbum(p.x, p.y)) {
      sfx.click(620);
      window.dispatchEvent(new CustomEvent('open-album'));
      ptr.mode = 'none';
      return;
    }

    if (Math.abs(p.x - layout.plant.x) <= 10 && p.y >= layout.plant.y - 24 && p.y <= layout.plant.y + 4) {
      st.plantWiggle = 1.0;
      sfx.leaf();
      sim.spawnParticle('leaf', layout.plant.x + (Math.random() - 0.5) * 6, layout.plant.y - 16, { vx: (Math.random() - 0.5) * 14, vy: -8, maxLife: 1.7 });
      if (pet.state !== 'sleep') pet.facing = layout.plant.x >= pet.x ? 1 : -1;
      ptr.mode = 'none';
      return;
    }

    if (pet.state === 'sleep') {
      sfx.shh();
      sim.showToast('Klik Bangunkan dulu!', 1.1);
      ptr.mode = 'none';
      return;
    }
    const { VW, groundY } = this.view;
    const tx = clamp(p.x, 16, VW - 16);
    const ty = clamp(p.y, groundY + 8, layout.toyDock.cy - 18);
    sim.spawnParticle('ripple', tx, ty, { vy: 0, vx: 0, maxLife: 0.55 });
    if (p.y < groundY - 4) {
      pet.facing = tx >= pet.x ? 1 : -1;
      sim.walkPetTo(tx, pet.y, 'floor');
      if (Math.abs(tx - pet.x) < 28) { sim.triggerJump(92, true); sfx.chirp(); }
    } else {
      sim.walkPetTo(tx, ty, 'floor');
      sfx.pop(310);
    }
    ptr.mode = 'none';
  }

  onMove(p) {
    const st = this.state;
    const pet = this.pet;
    const layout = this.layout;
    const sim = this.sim;
    const ptr = this.ptr;
    const { VW, VH, groundY } = this.view;
    if (!ptr.active) return;

    const dx = p.x - ptr.x;
    const dy = p.y - ptr.y;
    ptr.vx = dx * 26;
    ptr.vy = dy * 26;
    ptr.x = p.x;
    ptr.y = p.y;
    const distFromStart = Math.hypot(p.x - ptr.startX, p.y - ptr.startY);

    if (ptr.mode === 'fridge_slot') {
      let overSlot = null;
      for (const slot of layout.fridgeMenu.slots) {
        if (hitRect(p.x, p.y, slot, 2)) { overSlot = slot; break; }
      }
      if (overSlot) {
        if (st.fridgeHoveredFoodId !== overSlot.foodId) sfx.click(640);
        st.fridgeHoveredFoodId = overSlot.foodId;
        ptr.selectedFood = overSlot.foodId;
        layout.fridgeMenu.selectedFoodId = overSlot.foodId;
      }
      return;
    }

    if (ptr.mode === 'bowl_down' && distFromStart > 8 && st.bowl.portions > 0) {
      st.droppedSnack = {
        x: p.x, y: Math.max(groundY + 10, p.y), z: Math.max(0, groundY + 12 - p.y),
        vz: 0, foodId: st.bowl.foodId, dragged: true
      };
      st.bowl.bounce = 1;
      ptr.mode = 'snack';
      sfx.pop(500);
      this.scene.setCursor('grabbing');
      return;
    }

    if (ptr.mode === 'snack' && st.droppedSnack) {
      st.droppedSnack.x = clamp(p.x, 8, VW - 8);
      st.droppedSnack.y = clamp(Math.max(p.y, groundY + 10), groundY + 10, VH - 12);
      st.droppedSnack.z = Math.max(0, groundY + 14 - p.y);
      if (pet.state !== 'sleep' && Math.hypot(p.x - pet.x, p.y - (pet.y - pet.z - 16)) < 16) {
        sim.feedPetWith(st.droppedSnack.foodId, pet.x, pet.y - pet.z - 16);
        st.droppedSnack = null;
        ptr.mode = 'none';
        this.scene.setCursor('');
      }
      return;
    }

    if (ptr.mode === 'toy') {
      const toy = st.toy;
      toy.x = clamp(p.x, 8, VW - 8);
      if (p.y < groundY + 2) {
        toy.y = groundY + 18;
        toy.z = clamp((groundY + 10) - p.y, 0, groundY - 12);
      } else {
        toy.y = clamp(p.y + 4, groundY + 6, VH - 8);
        toy.z = 0;
      }
      toy.rollDist += dx;
      if (Math.abs(toy.rollDist) > 4) { toy.rollFrame = (toy.rollFrame + 1) % 2; toy.rollDist = 0; }
      if (Math.abs(dx) > 0.6) toy.facing = dx > 0 ? 1 : -1;
      return;
    }

    if (ptr.mode === 'cat_pending') {
      const upDrag = ptr.startY - p.y;
      ptr.strokeDist += Math.hypot(dx, dy);
      if (upDrag > 14) {
        ptr.mode = 'cat_drag';
        sim.setPetState('grabbed', 99);
        pet.z = Math.max(0, upDrag - 4);
        pet.vz = 0;
        pet.squashX = 0.90;
        pet.squashY = 1.14;
        sfx.chirp();
        this.scene.setCursor('grabbing');
      } else if (ptr.strokeDist > 10 && Math.abs(p.x - ptr.startX) < 28 && Math.abs(upDrag) <= 14) {
        ptr.mode = 'cat_pet';
        sim.setPetState('pet', 0.8);
        sfx.purr();
      }
    }

    if (ptr.mode === 'cat_pet') {
      ptr.heartAccum += Math.hypot(dx, dy);
      sim.setPetState('pet', 0.7);
      pet.happiness = clamp(pet.happiness + 0.12, 0, 100);
      pet.squashX = 1.04 + Math.sin(performance.now() * 0.025) * 0.03;
      pet.squashY = 0.96 - Math.sin(performance.now() * 0.025) * 0.03;
      sfx.purr();
      if (ptr.heartAccum > 14) {
        ptr.heartAccum = 0;
        sim.spawnParticle('heart', pet.x + (Math.random() - 0.5) * 14, pet.y - pet.z - 26, { maxLife: 1.1 });
      }
      if (ptr.startY - p.y > 22) {
        ptr.mode = 'cat_drag';
        sim.setPetState('grabbed', 99);
        this.scene.setCursor('grabbing');
      }
    }

    if (ptr.mode === 'cat_drag') {
      pet.x = clamp(p.x, 14, VW - 14);
      if (p.y < groundY - 2) {
        pet.y = groundY + 18;
        pet.z = clamp(groundY + 14 - (p.y + 18), 0, groundY - 12);
      } else {
        pet.y = clamp(p.y + 18, groundY + 8, layout.toyDock.cy - 12);
        pet.z = 0;
      }
      pet.facing = dx > 0.6 ? 1 : dx < -0.6 ? -1 : pet.facing;
    }
  }

  onUp(now) {
    const st = this.state;
    const pet = this.pet;
    const layout = this.layout;
    const sim = this.sim;
    const ptr = this.ptr;
    const { VW } = this.view;
    if (!ptr.active) return;
    const elapsed = now - ptr.downTime;

    if (ptr.mode === 'fridge_slot' && ptr.selectedFood) {
      if (elapsed < 420) {
        layout.fridgeMenu.selectedFoodId = ptr.selectedFood;
        sfx.click(620);
      } else {
        st.fridgeHoveredFoodId = null;
      }
    } else if (ptr.mode === 'toy') {
      const toy = st.toy;
      toy.grabbed = false;
      const toyDef = TOYS[st.selectedToyIdx];
      const speed = Math.hypot(ptr.vx, ptr.vy);
      if (toyDef.id === 'mic') {
        toy.docked = true;
        toy.x = layout.toyDock.cx;
        toy.y = layout.toyDock.cy;
        if (elapsed < 500 && speed < 45) sim.startMicListening();
        else sim.showToast('Ketuk mikrofon untuk bicara', 1.0);
      } else {
        if (elapsed < 220 && speed < 35) {
          if (toyDef.id === 'mouse') {
            sfx.mouseWind();
            toy.windUpTimer = 3.2;
            toy.facing = pet.x >= toy.x ? -1 : 1;
            toy.vx = toy.facing * 76;
            toy.vy = -12;
            toy.vz = 32;
            sim.showToast('Krek-krek!', 0.9);
          } else if (toyDef.id === 'duck') {
            sfx.duckQuack();
            toy.squeakBounce = 1.0;
            toy.vz = 58;
            sim.spawnParticle('note', toy.x + 6, toy.y - 12, { color: '#ffe57f', maxLife: 0.7 });
            if (pet.state !== 'sleep' && pet.state !== 'grabbed') {
              pet.facing = toy.x >= pet.x ? 1 : -1;
              sim.triggerJump(76, true);
              pet.happiness = clamp(pet.happiness + 4, 0, 100);
            }
          } else if (toyDef.id === 'ball') {
            const dir = toy.x >= VW * 0.5 ? -1 : 1;
            toy.vx = dir * (78 + Math.random() * 28);
            toy.vy = -22;
            toy.vz = 152;
            toy.facing = dir;
            sfx.ballBounce(0.9);
          } else {
            const dir = toy.x >= VW * 0.5 ? -1 : 1;
            toy.vx = dir * (66 + Math.random() * 24);
            toy.vy = -14;
            toy.vz = 76;
            toy.facing = dir;
            sfx.yarnBounce(0.6);
          }
        } else {
          toy.vx = clamp(ptr.vx * (toyDef.id === 'ball' ? 1.3 : 1.08), -175, 175);
          toy.vy = clamp(ptr.vy * 0.55, -75, 75);
          toy.vz = clamp(Math.max(15, -ptr.vy * (toyDef.id === 'ball' ? 0.9 : 0.6)), 10, 165);
          if (Math.abs(toy.vx) > 5) toy.facing = toy.vx > 0 ? 1 : -1;
          if (toyDef.id === 'mouse') toy.windUpTimer = 2.0;
          if (toyDef.id === 'ball') sfx.ballBounce(0.75);
          else if (toyDef.id === 'duck') sfx.duckQuack();
          else sfx.yarnBounce(0.5);
        }

        if (pet.state !== 'sleep' && pet.state !== 'grabbed' && toyDef.id !== 'duck' && toyDef.id !== 'mic') {
          sim.showThought('!', 0.8);
          sim.setPetState('chase', 4.6);
        }
      }
    } else if (ptr.mode === 'snack' && st.droppedSnack) {
      st.droppedSnack.dragged = false;
      st.droppedSnack.vz = 15;
      if (pet.state !== 'sleep' && pet.state !== 'grabbed') {
        sim.walkPetTo(st.droppedSnack.x, st.droppedSnack.y, 'snack');
        sim.showThought('fish', 1.2);
      }
    } else if (ptr.mode === 'bowl_down') {
      if (st.bowl.portions <= 0) {
        st.fridgeOpen = true;
        layout.fridgeMenu.selectedFoodId = null;
        layout.fridgeMenu.qty = 1;
        sfx.fridgeOpen();
      } else if (pet.state === 'sleep') {
        sfx.shh();
        sim.showToast('Klik Bangunkan dulu!', 1.1);
      } else {
        st.bowl.bounce = 1.0;
        sfx.pop(380);
        sim.showThought('fish', 1.4);
        sim.walkPetTo(layout.bowl.x - 4, layout.bowl.y + 2, 'bowl');
      }
    } else if (ptr.mode === 'cat_pending') {
      if (pet.state === 'dance' && st.radio.on) {
        sim.cycleDanceMove();
      } else {
        const isDouble = (ptr.lastTapTarget === 'cat' && (now - ptr.lastTapTime) < 340);
        ptr.lastTapTime = now;
        ptr.lastTapTarget = 'cat';
        if (isDouble) {
          sfx.call(this.scene.petCallPitch * 1.2);
          pet.happiness = clamp(pet.happiness + 7, 0, 100);
          sim.triggerJump(128, true);
          for (let i = 0; i < 4; i++) sim.spawnParticle('heart', pet.x + (Math.random() - 0.5) * 18, pet.y - pet.z - 22);
        } else {
          sfx.call(this.scene.petCallPitch);
          pet.happiness = clamp(pet.happiness + 4, 0, 100);
          sim.setPetState('happy', 1.2);
          pet.vz = 58;
          pet.squashX = 0.88;
          pet.squashY = 1.16;
          sim.spawnParticle('heart', pet.x + (Math.random() - 0.5) * 10, pet.y - 26, { maxLife: 1.15 });
          sim.spawnParticle('sparkle', pet.x + 9, pet.y - 22, { color: '#ffe57f' });
        }
      }
    } else if (ptr.mode === 'cat_pet') {
      sim.setPetState(st.radio.on ? 'dance' : 'happy', st.radio.on ? 999 : 0.9);
      sfx.call(this.scene.petCallPitch * 1.12);
      sim.spawnParticle('heart', pet.x, pet.y - 28, { maxLife: 1.2 });
    } else if (ptr.mode === 'cat_drag') {
      if (this.hitCushion(pet.x, pet.y)) {
        pet.x = layout.cushion.x + 16;
        pet.y = layout.cushion.y + 2;
        sim.setPetState('sleep', 999);
        sfx.yawn();
        sim.showThought('zzz', 1.6);
        if (st.radio.on) { st.radio.on = false; stopMusic(); }
      } else {
        sim.setPetState(st.radio.on ? 'dance' : 'idle', st.radio.on ? 999 : 1.4);
        pet.vz = 15;
        sfx.chirp();
      }
    }

    ptr.active = false;
    ptr.id = null;
    ptr.mode = null;
    ptr.selectedFood = null;
    this.scene.setCursor('');
  }
}