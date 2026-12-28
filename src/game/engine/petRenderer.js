import { clamp } from '../utils/pixel.js';
import { DANCE_MOVES } from './state.js';
import { getPetSprites } from '../sprites/petSprites.js';
import { getPetDef } from '../data/pets.js';
import { FOOD_SPRITES, TOYS, TOY_SPRITES, MIC_SPRITE, HEART_SPRITE } from '../sprites/itemsSprites.js';

export class PetRenderer {
  constructor(room) {
    this.room = room;
    this.vCtx = room.vCtx;
  }

  drawCatTail(scene, originX, originY, facing) {
    const { pet } = scene.state;
    const def = getPetDef(scene.petId);
    if (!def) return;
    const sway = Math.sin(pet.tailPhase);
    const dir = -facing;
    const baseX = originX + dir * 7;
    const baseY = originY - 6;
    const pts = [];
    for (let i = 0; i < 8; i++) {
      const t = i / 7;
      pts.push([
        Math.round(baseX + dir * (t * 8 + sway * t * t * 2.5)),
        Math.round(baseY - t * 6 + Math.sin(t * 2.6) * 2.0)
      ]);
    }
    this.vCtx.fillStyle = '#2e1b17';
    for (const [tx, ty] of pts) this.vCtx.fillRect(tx - 2, ty - 2, 4, 4);
    for (let i = 0; i < pts.length; i++) {
      const [tx, ty] = pts[i];
      this.vCtx.fillStyle = i >= 6 ? def.tail.tip : (i === 2 || i === 4) ? def.tail.mid : def.tail.base;
      this.vCtx.fillRect(tx - 1, ty - 1, 2, 2);
    }
  }

  drawCat(scene) {
    const { state, ptr } = scene;
    const pet = state.pet;
    const SPRITES = getPetSprites(scene.petId);
    if (!SPRITES || !SPRITES.idle0) return;

    const vCtx = this.vCtx;
    const cx = Math.round(pet.x);
    const cy = Math.round(pet.y);
    const cz = Math.round(pet.z);
    const shadowScale = clamp(1 - pet.z / 75, 0.35, 1);
    this.room.drawPixelEllipse(
      cx,
      cy + 1,
      Math.max(4, Math.round((pet.state === 'sleep' ? 13 : 9) * shadowScale)),
      Math.max(2, Math.round(3 * shadowScale)),
      'rgba(32,18,12,0.28)'
    );

    let spr = SPRITES.idle0;
    let danceRot = 0;
    let danceDX = 0;
    let danceDY = 0;

    if (pet.state === 'sleep') spr = Math.floor(pet.animTime * 1.1) % 2 === 0 ? SPRITES.sleep0 : SPRITES.sleep1;
    else if (pet.state === 'grabbed') spr = SPRITES.grabbed;
    else if (pet.state === 'potty') { spr = SPRITES.potty; danceDY = Math.round(Math.sin(pet.animTime * 14) * 0.5); }
    else if (pet.state === 'dance') {
      const mv = DANCE_MOVES[pet.danceIdx].id;
      if (mv === 'sway') {
        spr = Math.floor(pet.animTime * 4) % 2 === 0 ? SPRITES.happy : SPRITES.pet;
        danceRot = Math.sin(pet.animTime * 8) * 0.14;
        danceDX = Math.round(Math.sin(pet.animTime * 8) * 2);
      } else if (mv === 'bounce') {
        spr = Math.floor(pet.animTime * 7) % 2 === 0 ? SPRITES.happy : SPRITES.jump;
        danceDY = -Math.round(Math.abs(Math.sin(pet.animTime * 11)) * 3);
      } else if (mv === 'twist') {
        spr = Math.floor(pet.animTime * 9) % 2 === 0 ? SPRITES.walk1 : SPRITES.walk2;
        danceDX = Math.round(Math.sin(pet.animTime * 12) * 1.5);
      } else {
        spr = Math.floor(pet.animTime * 5) % 2 === 0 ? SPRITES.waveL : SPRITES.waveR;
        danceRot = Math.sin(pet.animTime * 5) * 0.08;
      }
    } else if (pet.state === 'jump' || pet.z > 8) spr = SPRITES.jump;
    else if (pet.state === 'pet') spr = SPRITES.pet;
    else if (pet.state === 'happy') spr = SPRITES.happy;
    else if (pet.state === 'eat') spr = Math.floor(pet.animTime * 6) % 2 === 0 ? SPRITES.eat0 : SPRITES.eat1;
    else if (pet.state === 'groom') spr = Math.floor(pet.animTime * 3.5) % 2 === 0 ? SPRITES.groom0 : SPRITES.groom1;
    else if (pet.state === 'walk' || pet.state === 'chase') {
      const step = Math.floor(pet.animTime * (pet.state === 'chase' ? 10 : 7)) % 4;
      spr = step === 1 ? SPRITES.walk1 : step === 3 ? SPRITES.walk2 : SPRITES.idle0;
    } else {
      spr = pet.isBlinking ? SPRITES.blink : (Math.floor(pet.animTime * 1.8) % 2 === 0 ? SPRITES.idle0 : SPRITES.idle1);
    }

    if (!spr) spr = SPRITES.idle0;
    if (!spr) return;

    if (pet.state !== 'sleep') this.drawCatTail(scene, cx + danceDX, cy - cz + danceDY, pet.facing);

    vCtx.save();
    vCtx.translate(cx + danceDX, cy - cz + danceDY);
    if (pet.state === 'grabbed') vCtx.rotate(clamp(-ptr.vx * 0.0022, -0.22, 0.22) + Math.sin(state.worldTime * 8) * 0.04);
    else if (danceRot !== 0) vCtx.rotate(danceRot);
    const kittenScale = 0.70 + Math.min(15, state.progression.level) * 0.02;
    vCtx.scale(pet.facing * pet.squashX * kittenScale, pet.squashY * kittenScale);
    const drawX = -Math.round(spr.width / 2);
    const drawY = -spr.height + 2;
    vCtx.drawImage(spr, drawX, drawY);
    if (pet.state !== 'sleep') {
      const wy = drawY + 11;
      vCtx.fillStyle = '#2e1b17';
      vCtx.fillRect(drawX - 1, wy, 2, 1);
      vCtx.fillRect(drawX - 2, wy + 2, 3, 1);
      vCtx.fillRect(drawX + 23, wy, 2, 1);
      vCtx.fillRect(drawX + 23, wy + 2, 3, 1);
    }
    vCtx.restore();

    if (pet.thought && pet.state !== 'sleep') {
      const bx = Math.round(pet.x + pet.facing * 12);
      const by = Math.round(pet.y - pet.z - 34 + Math.sin(state.worldTime * 6) * 1.5);
      this.room.pxRect(bx - 7, by - 5, 15, 10, '#2e1b17');
      this.room.pxRect(bx - 6, by - 4, 13, 8, '#fff8eb');
      this.room.pxRect(bx - 2, by + 4, 2, 2, '#fff8eb');
      const foodSpr = FOOD_SPRITES[pet.thought];
      if (foodSpr) vCtx.drawImage(foodSpr, bx - 6, by - 3);
      else if (pet.thought === 'zzz') this.room.drawPixelZ(bx - 2, by - 2, '#5a6cb8');
      else if (pet.thought === 'potty' && scene.poopSprite) vCtx.drawImage(scene.poopSprite, bx - 4, by - 4);
      else if (pet.thought === '!') { this.room.pxRect(bx, by - 3, 2, 4, '#e04f5f'); this.room.pxRect(bx, by + 2, 2, 1, '#e04f5f'); }
    }

    if (pet.wantsIntroHint && HEART_SPRITE) {
      const pulse = Math.round(Math.sin(state.worldTime * 4.5) * 1.5);
      vCtx.drawImage(HEART_SPRITE, cx - 3, Math.round(cy - 37 + pulse));
    }
  }

  drawToy(scene) {
    const { state } = scene;
    const toy = state.toy;
    const def = TOYS[state.selectedToyIdx];
    if (!def) return;
    const spr = def.id === 'yarn' ? (toy.rollFrame === 0 ? TOY_SPRITES.yarn0 : TOY_SPRITES.yarn1)
      : def.id === 'ball' ? (toy.rollFrame === 0 ? TOY_SPRITES.ball0 : TOY_SPRITES.ball1)
      : def.id === 'mouse' ? TOY_SPRITES.mouse
      : def.id === 'mic' ? MIC_SPRITE : TOY_SPRITES.duck;
    if (!spr) return;

    const tx = Math.round(toy.x);
    const ty = Math.round(toy.y);
    const tz = Math.round(toy.z);
    const sScale = clamp(1 - toy.z / 80, 0.45, 1);
    this.room.drawPixelEllipse(tx, ty + 1, Math.max(3, Math.round(7 * sScale)), Math.max(1, Math.round(2.5 * sScale)), 'rgba(30,18,12,0.28)');

    const pop = 1 + Math.sin(toy.swapBounce * Math.PI) * 0.25;
    const sq = Math.sin(toy.squeakBounce * Math.PI) * 0.26;
    const sx = (def.id === 'mouse' || def.id === 'duck' ? toy.facing : 1) * pop * (1 + toy.hitFlash * 0.14 + sq);
    const sy = pop * (1 - toy.hitFlash * 0.12 - sq);

    const vCtx = this.vCtx;
    vCtx.save();
    vCtx.translate(tx, ty - tz);
    vCtx.scale(sx, sy);
    vCtx.drawImage(spr, -Math.round(spr.width / 2), -spr.height + 2);
    vCtx.restore();
  }

  drawDroppedSnack(scene) {
    const { state } = scene;
    if (!state.droppedSnack) return;
    const spr = FOOD_SPRITES[state.droppedSnack.foodId];
    if (!spr) return;
    const sx = Math.round(state.droppedSnack.x);
    const sy = Math.round(state.droppedSnack.y - state.droppedSnack.z);
    this.room.drawPixelEllipse(sx, Math.round(state.droppedSnack.y), 5, 2, 'rgba(0,0,0,0.22)');
    this.vCtx.drawImage(spr, sx - Math.round(spr.width / 2), sy - spr.height);
  }

  drawParticles(scene) {
    const { state } = scene;
    const vCtx = this.vCtx;
    for (const pt of state.particles) {
      const a = clamp(1 - pt.life / pt.maxLife, 0, 1);
      const x = Math.round(pt.x);
      const y = Math.round(pt.y);
      vCtx.save();
      vCtx.globalAlpha = a;
      if (pt.type === 'heart') {
        if (HEART_SPRITE) vCtx.drawImage(HEART_SPRITE, x - 3, y - 3);
      } else if (pt.type === 'sparkle') {
        this.room.pxRect(x, y - 2, 1, 5, pt.color);
        this.room.pxRect(x - 2, y, 5, 1, pt.color);
      } else if (pt.type === 'note') {
        this.room.pxRect(x, y, 2, 2, pt.color);
        this.room.pxRect(x + 1, y - 4, 1, 5, pt.color);
        this.room.pxRect(x + 2, y - 4, 2, 1, pt.color);
      } else if (pt.type === 'zzz') {
        this.room.drawPixelZ(x, y, scene.timeMode === 'night' ? '#c9d7ff' : '#5e6fa3');
      } else if (pt.type === 'crumb' || pt.type === 'dust') {
        this.room.pxRect(x, y, 2, 2, pt.type === 'dust' ? '#f0e2cc' : pt.color);
      } else if (pt.type === 'leaf') {
        this.room.pxRect(x, y, 3, 2, '#69b366');
        this.room.pxRect(x + 1, y - 1, 2, 1, '#84d180');
      } else if (pt.type === 'ripple') {
        const rad = Math.round(2 + (pt.life / pt.maxLife) * 8);
        this.room.drawPixelEllipse(x, y, rad, Math.max(1, Math.round(rad * 0.35)), 'rgba(255,250,235,0.7)');
      }
      vCtx.restore();
    }
  }
}