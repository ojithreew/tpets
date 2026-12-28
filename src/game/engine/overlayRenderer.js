import { clamp } from '../utils/pixel.js';
import { xpNeeded } from './state.js';
import { TOYS, getFoodDef } from '../sprites/itemsSprites.js';
import { getPetDef } from '../data/pets.js';

const PIXEL_FONT = '"Silkscreen", "Press Start 2P", monospace';

function pxFill(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function pxText(ctx, text, x, y, size, color, align, outline) {
  ctx.font = `700 ${size}px ${PIXEL_FONT}`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  const rx = Math.round(x), ry = Math.round(y);
  if (outline) {
    ctx.fillStyle = outline;
    ctx.fillText(text, rx + 1, ry);
    ctx.fillText(text, rx - 1, ry);
    ctx.fillText(text, rx, ry + 1);
    ctx.fillText(text, rx, ry - 1);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, rx, ry);
}

function pxTextBold(ctx, text, x, y, size, color, align, outline) {
  ctx.font = `800 ${size}px ${PIXEL_FONT}`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  const rx = Math.round(x), ry = Math.round(y);
  if (outline) {
    ctx.fillStyle = outline;
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        if (dx === 0 && dy === 0) continue;
        ctx.fillText(text, rx + dx, ry + dy);
      }
    }
  }
  ctx.fillStyle = color;
  ctx.fillText(text, rx, ry);
  ctx.fillText(text, rx + 0.5, ry);
}

function pxHeart(ctx, x, y, u, c) {
  ctx.fillStyle = c;
  const P = (a, b, w, h) => ctx.fillRect(x + a * u, y + b * u, w * u, h * u);
  P(1, 0, 2, 1); P(4, 0, 2, 1);
  P(0, 1, 1, 2); P(1, 2, 2, 1);
  P(6, 1, 1, 2); P(5, 2, 1, 1);
  P(2, 3, 1, 1); P(4, 3, 1, 1);
  P(3, 4, 1, 1); P(2, 4, 1, 1); P(4, 4, 1, 1);
}

function pxStar(ctx, x, y, u, c) {
  ctx.fillStyle = c;
  const P = (a, b, w, h) => ctx.fillRect(x + a * u, y + b * u, w * u, h * u);
  P(3, 0, 1, 2);
  P(2, 1, 3, 1);
  P(1, 2, 5, 1);
  P(0, 3, 7, 1);
  P(1, 4, 5, 1);
  P(2, 5, 3, 1);
  P(3, 6, 1, 1);
  P(1, 5, 1, 1); P(5, 5, 1, 1);
}

function pxFood(ctx, x, y, u, c) {
  ctx.fillStyle = c;
  const P = (a, b, w, h) => ctx.fillRect(x + a * u, y + b * u, w * u, h * u);
  P(1, 0, 1, 2); P(5, 0, 1, 2);
  P(0, 2, 7, 1);
  P(1, 3, 5, 1);
  P(2, 4, 3, 1);
  P(3, 5, 1, 1);
}

function pxBolt(ctx, x, y, u, c) {
  ctx.fillStyle = c;
  const P = (a, b, w, h) => ctx.fillRect(x + a * u, y + b * u, w * u, h * u);
  P(3, 0, 2, 1); P(2, 1, 2, 1); P(1, 2, 3, 1);
  P(1, 3, 4, 1); P(3, 4, 2, 1); P(2, 5, 2, 1);
  P(3, 6, 1, 1);
}

function pxCoin(ctx, x, y, u, c) {
  const P = (a, b, w, h) => ctx.fillRect(x + a * u, y + b * u, w * u, h * u);
  ctx.fillStyle = c;
  P(1, 0, 4, 1);
  P(0, 1, 6, 1);
  P(0, 2, 6, 1);
  P(0, 3, 6, 1);
  P(0, 4, 6, 1);
  P(0, 5, 6, 1);
  P(1, 6, 4, 1);
  ctx.fillStyle = '#b8860b';
  P(2, 2, 2, 3);
}

function drawIcon(ctx, kind, x, y, u, c) {
  if (kind === 'hp') pxHeart(ctx, x, y, u, c);
  else if (kind === 'hap') pxStar(ctx, x, y, u, c);
  else if (kind === 'fd') pxFood(ctx, x, y, u, c);
  else if (kind === 'en') pxBolt(ctx, x, y, u, c);
  else if (kind === 'coin') pxCoin(ctx, x, y, u, c);
}

function drawPetPortrait(ctx, petDef, cx, cy, u) {
  const pal = petDef.palette;
  const id = petDef.id;
  const P = (a, b, w, h, c) => {
    if (!c) return;
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(cx + a * u), Math.round(cy + b * u),
      Math.round(w * u), Math.round(h * u));
  };
  const O = pal.O, F = pal.F, L = pal.L, S = pal.S;
  const W = pal.W, E = pal.E, Pk = pal.P;

  P(2, 3, 12, 1, O);
  P(1, 4, 14, 1, O);
  P(0, 5, 16, 7, O);
  P(1, 12, 14, 1, O);
  P(2, 13, 12, 1, O);
  P(2, 4, 12, 8, F);
  P(2, 4, 12, 2, L);
  P(3, 11, 10, 1, S);

  if (id === 'cat' || id === 'fox' || id === 'wolf') {
    P(2, 0, 2, 1, O); P(3, 1, 2, 2, O);
    P(2, 1, 1, 1, F); P(4, 2, 1, 1, F); P(3, 2, 1, 1, Pk);
    P(12, 0, 2, 1, O); P(11, 1, 2, 2, O);
    P(13, 1, 1, 1, F); P(11, 2, 1, 1, F); P(12, 2, 1, 1, Pk);
  } else if (id === 'dog') {
    P(1, 3, 2, 4, O); P(1, 4, 2, 3, S);
    P(13, 3, 2, 4, O); P(13, 4, 2, 3, S);
  } else if (id === 'rabbit') {
    P(4, 0, 2, 4, O); P(4, 1, 2, 3, F); P(5, 1, 1, 2, Pk);
    P(10, 0, 2, 4, O); P(10, 1, 2, 3, F); P(10, 1, 1, 2, Pk);
  } else if (id === 'panda') {
    P(1, 1, 3, 2, O); P(2, 2, 2, 1, S);
    P(12, 1, 3, 2, O); P(12, 2, 2, 1, S);
  } else if (id === 'hamster') {
    P(2, 2, 2, 2, O); P(2, 2, 2, 1, F);
    P(12, 2, 2, 2, O); P(12, 2, 2, 1, F);
  }

  P(4, 7, 2, 2, O);
  P(10, 7, 2, 2, O);
  P(4, 7, 1, 1, '#ffffff');
  P(10, 7, 1, 1, '#ffffff');
  P(6, 10, 4, 2, W);
  P(7, 10, 2, 1, E);
  P(3, 10, 1, 1, Pk);
  P(12, 10, 1, 1, Pk);
}

function drawXpRing(ctx, cx, cy, r, thickness, fill, fillColor, bg) {
  const steps = 96;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2 - Math.PI / 2;
    const x = Math.round(cx + Math.cos(a) * r);
    const y = Math.round(cy + Math.sin(a) * r);
    const on = i / steps <= fill;
    ctx.fillStyle = on ? fillColor : bg;
    ctx.fillRect(x - thickness / 2, y - thickness / 2, thickness, thickness);
  }
}

function dynamicTextColors(hour) {
  if (hour >= 5 && hour < 11) {
    return { name: '#ff9e3d', outline: '#3a1a08', xp: '#ffd447', level: '#ffb347', panel: '#3a1a08', panelEdge: '#ff9e3d', accent: '#ffd447', barBg: '#1a0a02' };
  }
  if (hour >= 11 && hour < 15) {
    return { name: '#fff4a8', outline: '#3a2408', xp: '#ffe066', level: '#ffd447', panel: '#3a2408', panelEdge: '#ffd447', accent: '#ffe066', barBg: '#1a1402' };
  }
  if (hour >= 15 && hour < 18) {
    return { name: '#ff7a5c', outline: '#2a0f08', xp: '#ffb066', level: '#ffd0a0', panel: '#2a0f08', panelEdge: '#ff7a5c', accent: '#ffb066', barBg: '#140702' };
  }
  return { name: '#a9d8ff', outline: '#0d1620', xp: '#7fe7ff', level: '#c7d4e6', panel: '#0d1620', panelEdge: '#7fe7ff', accent: '#a9d8ff', barBg: '#050a10' };
}

export class OverlayRenderer {
  constructor(ctx, canvas) {
    this.ctx = ctx;
    this.canvas = canvas;
  }

  draw(scene) {
    const ctx = this.ctx;
    const canvas = this.canvas;
    const { state, view, layout } = scene;
    const pet = state.pet;
    const { VW, VH } = view;
    const s = Math.max(1, Math.floor(canvas.width / VW));
    const px = s;
    const smallFont = Math.max(8, Math.round(px * 3.0));
    const tinyFont = Math.max(7, Math.round(px * 2.4));
    const toastFont = Math.max(12, Math.round(px * 4.2));
    const tooltipFont = Math.max(10, Math.round(px * 3.4));
    const wakeFont = Math.max(11, Math.round(px * 4.2));
    const nameFont = Math.max(12, Math.round(px * 4.8));
    const hour = new Date().getHours();
    const TC = dynamicTextColors(hour);

    ctx.imageSmoothingEnabled = false;

    const leftX = px * 5;
    const topY = px * 5;
    const petDef = getPetDef(scene.petId);

    const ringR = px * 7;
    const ringThick = Math.max(2, px * 1.2);
    const ringCx = leftX + ringR;
    const ringCy = topY + ringR;

    const xpNeed = xpNeeded(state);
    const xpFill = clamp(state.progression.xp / xpNeed, 0, 1);
    drawXpRing(ctx, ringCx, ringCy, ringR, ringThick, xpFill, TC.accent, TC.barBg);

    const petU = Math.max(1, Math.round((ringR * 1.2) / 16));
    const petW = 16 * petU;
    const petH = 14 * petU;
    drawPetPortrait(ctx, petDef, ringCx - petW / 2, ringCy - petH / 2, petU);

    const displayName = (scene.user && scene.user.username) || petDef.name;
    const nameX = ringCx + ringR + px * 3;
    const nameY = ringCy - px * 2;
    pxTextBold(ctx, displayName, nameX, nameY, nameFont, TC.name, 'left', TC.outline);
    pxText(ctx, `Lv ${state.progression.level}`, nameX, nameY + nameFont * 0.9, smallFont, TC.level, 'left', TC.outline);
    pxText(ctx, `${Math.floor(state.progression.xp)}/${xpNeed}`, nameX, nameY + nameFont * 0.9 + smallFont, smallFont, TC.xp, 'left', TC.outline);

    const stats = [
      { kind: 'hp', full: 'HP', val: pet.hp, col: '#ff5d6c' },
      { kind: 'hap', full: 'HAPPY', val: pet.happiness, col: '#ff82a9' },
      { kind: 'fd', full: 'HUNGER', val: pet.hunger, col: '#58b8e6' },
      { kind: 'en', full: 'ENERGY', val: pet.energy, col: '#ffd447' }
    ];
    const barW = Math.max(px * 30, Math.min(px * 46, Math.round(canvas.width * 0.25)));
    const barH = Math.max(px * 6, 14);
    const gap = Math.max(2, Math.round(px * 2));
    const iconU = Math.max(1, Math.round(barH / 7));
    const iconW = 7 * iconU;
    const bx = canvas.width - barW - iconW - px * 5;
    const by = px * 5;

    const hover = scene.inputHandler && scene.inputHandler.ptr;
    const hoverActive = hover && hover.active;
    const vx = hoverActive ? hover.x : -1;
    const vy = hoverActive ? hover.y : -1;
    const vxMin = (bx / canvas.width) * VW;
    const vxMax = ((bx + barW + iconW) / canvas.width) * VW;

    let hoveredStat = null;
    stats.forEach((st, i) => {
      const y = by + i * (barH + gap);
      const syV = (y / canvas.height) * VH;
      const syV2 = ((y + barH) / canvas.height) * VH;
      if (vy >= syV && vy <= syV2 && vx >= vxMin && vx <= vxMax) {
        hoveredStat = { st, y };
      }
      drawIcon(ctx, st.kind, bx + barW + px * 2, y + (barH - 7 * iconU) / 2, iconU, st.col);
      pxFill(ctx, bx, y, barW, barH, TC.barBg);
      const fw = Math.round(barW * clamp(st.val / 100, 0, 1));
      if (fw > 0) pxFill(ctx, bx, y, fw, barH, st.col);
      pxText(ctx, `${Math.round(clamp(st.val, 0, 100))}/100`,
        bx + barW / 2, y + barH / 2 + 0.5,
        tinyFont, '#ffffff', 'center', TC.outline);
    });

    const coinY = by + stats.length * (barH + gap) + px * 2;
    drawIcon(ctx, 'coin', bx + barW + px * 2, coinY + (barH - 7 * iconU) / 2, iconU, '#ffe066');
    pxText(ctx, `${state.progression.coins}`,
      bx + barW - px * 2, coinY + barH / 2 + 0.5,
      smallFont, '#ffe066', 'right', TC.outline);

    if (hoveredStat) {
      const label = `${hoveredStat.st.full} ${Math.round(clamp(hoveredStat.st.val, 0, 100))}/100`;
      pxText(ctx, label, bx - px * 4, hoveredStat.y + barH / 2, tooltipFont, TC.accent, 'right', TC.outline);
    }

    const toyDef = TOYS[state.selectedToyIdx];
    const dockPos = {
      x: (layout.toyDock.cx / VW) * canvas.width,
      y: ((layout.toyDock.cy + 8.5) / VH) * canvas.height
    };
    pxText(ctx, toyDef.label, dockPos.x, dockPos.y, tooltipFont, TC.accent, 'center', TC.outline);

    if (state.fridgeOpen && state.fridgeHoveredFoodId) {
      const slot = layout.fridgeMenu.slots.find((sl) => sl.foodId === state.fridgeHoveredFoodId);
      if (slot) {
        const fDef = getFoodDef(state.fridgeHoveredFoodId);
        const spx = ((slot.x + slot.w / 2) / VW) * canvas.width;
        const spy = ((slot.y - 8) / VH) * canvas.height;
        const label = `${fDef.name} ${fDef.price}C`;
        pxText(ctx, label, spx, clamp(spy, px * 8, canvas.height - px * 8), tooltipFont, TC.accent, 'center', TC.outline);
      }
    }

    if (pet.state === 'sleep') {
      const wbW = 54;
      const wbH = 14;
      layout.wakeBtn.w = wbW;
      layout.wakeBtn.h = wbH;
      layout.wakeBtn.x = Math.round(VW / 2 - wbW / 2);
      layout.wakeBtn.y = Math.round(VH * 0.58 - wbH / 2);
      const wpx = Math.round((layout.wakeBtn.x / VW) * canvas.width);
      const wpy = Math.round((layout.wakeBtn.y / VH) * canvas.height);
      const ww = Math.round(wbW * s);
      const wh = Math.round(wbH * s);
      pxFill(ctx, wpx, wpy, ww, wh, TC.accent);
      pxText(ctx, 'Bangunkan', wpx + ww / 2, wpy + wh / 2 + 0.5,
        wakeFont, '#ffffff', 'center', TC.outline);
    }

    if (state.toastTimer > 0 && state.toastText) {
      const alpha = clamp(state.toastTimer * 2, 0, 1);
      const tpx = Math.round(canvas.width * 0.5);
      const tpy = Math.round(canvas.height * 0.62);
      ctx.save();
      ctx.globalAlpha = alpha;
      pxText(ctx, state.toastText, tpx, tpy, toastFont, TC.accent, 'center', TC.outline);
      ctx.restore();
    }
  }
}