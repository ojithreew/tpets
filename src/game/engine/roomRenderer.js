import { clamp } from '../utils/pixel.js';
import { FOOD_SPRITES, getFoodDef, POOP_SPRITE, CAMERA_SPRITE } from '../sprites/itemsSprites.js';

const DIGITS_3x5 = {
  '0': ['111', '101', '101', '101', '111'], '1': ['010', '110', '010', '010', '111'],
  '2': ['111', '001', '111', '100', '111'], '3': ['111', '001', '111', '001', '111'],
  '4': ['101', '101', '111', '001', '001'], '5': ['111', '100', '111', '001', '111'],
  '6': ['111', '100', '111', '101', '111'], '7': ['111', '001', '001', '010', '010'],
  '8': ['111', '101', '111', '101', '111'], '9': ['111', '101', '111', '001', '111'],
  'B': ['110', '101', '110', '101', '110'],
  'E': ['111', '100', '110', '100', '111'],
  'L': ['100', '100', '100', '100', '111'],
  'I': ['111', '010', '010', '010', '111']
};

const TINY_DIGITS = {
  '0': ['11', '10', '11'], '1': ['01', '01', '01'],
  '2': ['11', '11', '01'], '3': ['11', '01', '11'],
  '4': ['10', '11', '01'], '5': ['11', '10', '11'],
  '6': ['10', '11', '11'], '7': ['11', '01', '01'],
  '8': ['11', '11', '11'], '9': ['11', '01', '11']
};

function timeModeFromClock() {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const h = Number(
    new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      hour: '2-digit',
      hourCycle: 'h23'
    }).format(new Date())
  );
  if (h >= 6 && h < 16) return 0;
  if (h >= 16 && h < 18) return 1;
  return 2;
}

export class RoomRenderer {
  constructor(ctx) {
    this.vCtx = ctx;
  }

  pxRect(x, y, w, h, color) {
    this.vCtx.fillStyle = color;
    this.vCtx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  pxRoundRect(x, y, w, h, color, r = 2) {
    const ctx = this.vCtx;
    ctx.fillStyle = color;
    const X = Math.round(x), Y = Math.round(y), W = Math.round(w), H = Math.round(h);
    for (let i = 0; i < H; i++) {
      let inset = 0;
      if (i < r) inset = r - i;
      else if (i >= H - r) inset = r - (H - 1 - i);
      ctx.fillRect(X + inset, Y + i, W - inset * 2, 1);
    }
  }

  pxRoundBorder(x, y, w, h, color, r = 2, t = 1) {
    const ctx = this.vCtx;
    ctx.fillStyle = color;
    const X = Math.round(x), Y = Math.round(y), W = Math.round(w), H = Math.round(h);
    for (let k = 0; k < t; k++) {
      const x0 = X + k, y0 = Y + k, w0 = W - k * 2, h0 = H - k * 2;
      for (let i = 0; i < h0; i++) {
        let inset = 0;
        if (i < r) inset = r - i;
        else if (i >= h0 - r) inset = r - (h0 - 1 - i);
        if (i === 0 || i === h0 - 1) {
          ctx.fillRect(x0 + inset, y0 + i, w0 - inset * 2, 1);
        } else {
          ctx.fillRect(x0 + inset, y0 + i, 1, 1);
          ctx.fillRect(x0 + w0 - 1 - inset, y0 + i, 1, 1);
        }
      }
    }
  }

  drawPixelEllipse(cx, cy, rx, ry, color) {
    const vCtx = this.vCtx;
    vCtx.fillStyle = color;
    const rx2 = rx * rx;
    const ry2 = ry * ry;
    for (let y = -ry; y <= ry; y++) {
      let minX = null;
      let maxX = null;
      for (let x = -rx; x <= rx; x++) {
        if ((x * x) / rx2 + (y * y) / ry2 <= 0.96) {
          if (minX === null) minX = x;
          maxX = x;
        }
      }
      if (minX !== null) vCtx.fillRect(Math.round(cx + minX), Math.round(cy + y), maxX - minX + 1, 1);
    }
  }

  drawPixelDigits(text, x, y, color) {
    const vCtx = this.vCtx;
    vCtx.fillStyle = color;
    let cx = Math.round(x);
    const cy = Math.round(y);
    for (const ch of text) {
      const g = DIGITS_3x5[ch];
      if (!g) { cx += 2; continue; }
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 3; c++) {
          if (g[r][c] === '1') vCtx.fillRect(cx + c, cy + r, 1, 1);
        }
      }
      cx += 4;
    }
  }

  drawTinyDigits(text, x, y, color) {
    const vCtx = this.vCtx;
    vCtx.fillStyle = color;
    let cx = Math.round(x);
    const cy = Math.round(y);
    for (const ch of text) {
      const g = TINY_DIGITS[ch];
      if (!g) { cx += 2; continue; }
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 2; c++) {
          if (g[r][c] === '1') vCtx.fillRect(cx + c, cy + r, 1, 1);
        }
      }
      cx += 3;
    }
  }

  drawPixelText(text, x, y, color, size = 5) {
    const vCtx = this.vCtx;
    vCtx.save();
    vCtx.imageSmoothingEnabled = false;
    vCtx.font = `${size}px "Press Start 2P", "Courier New", monospace`;
    vCtx.textBaseline = 'top';
    vCtx.fillStyle = color;
    vCtx.fillText(String(text), Math.round(x), Math.round(y));
    vCtx.restore();
  }

  textWidth(text, size = 5) {
    return String(text).length * (size - 0.6);
  }

  drawCloudClipped(cx, cy, w, color) {
    for (let ox = 0; ox < 12; ox++) {
      const x = Math.round(cx + ox);
      if (x < w.x || x >= w.x + w.w) continue;
      this.pxRect(x, cy + 2, 1, 3, color);
      if (ox >= 2 && ox <= 9) this.pxRect(x, cy, 1, 2, color);
      if (ox >= 4 && ox <= 7) this.pxRect(x, cy - 1, 1, 1, color);
    }
  }

  drawPixelZ(x, y, col) {
    this.pxRect(x, y, 4, 1, col);
    this.pxRect(x + 2, y + 1, 1, 1, col);
    this.pxRect(x + 1, y + 2, 1, 1, col);
    this.pxRect(x, y + 3, 4, 1, col);
  }

  drawCoinIcon(x, y) {
    this.pxRect(x, y, 5, 5, '#b8860b');
    this.pxRect(x + 1, y + 1, 3, 3, '#f5c451');
    this.pxRect(x + 2, y + 2, 1, 1, '#fff3b8');
  }

  drawRoom(scene, th) {
    const { layout, view, state } = scene;
    const { VW, VH, groundY, isPortrait } = view;
    const vCtx = this.vCtx;
    const pet = state.pet;
    const sleeping = pet.state === 'sleep';

    const modeIdx = timeModeFromClock();
    if (state.timeModeIdx !== modeIdx) state.timeModeIdx = modeIdx;
    const mode = modeIdx === 0 ? 'day' : modeIdx === 1 ? 'sunset' : 'night';

    const isNight = mode === 'night';
    const lampOn = !sleeping && !state.lampOff && (isNight || state.lampOnManual);

    const splitY = Math.round(groundY * 0.52);
    this.pxRect(0, 0, VW, splitY, th.wallTop);
    this.pxRect(0, splitY, VW, groundY - splitY, th.wallBot);
    for (let x = 4; x < VW; x += 12) this.pxRect(x, 0, 2, groundY - 8, th.stripe);

    const railY = Math.round(groundY * 0.72);
    this.pxRect(0, railY, VW, 2, th.trim);
    this.pxRect(0, railY + 2, VW, 1, 'rgba(0,0,0,0.08)');

    const w = layout.win;
    const curtainTarget = (sleeping || state.curtainClosed) ? 1 : 0;
    if (state.curtainAnim === undefined) state.curtainAnim = curtainTarget;
    state.curtainAnim += (curtainTarget - state.curtainAnim) * 0.14;
    const curtain = clamp(state.curtainAnim, 0, 1);

    this.pxRect(w.x - 3, w.y - 3, w.w + 6, w.h + 6, '#5c3c28');
    this.pxRect(w.x - 2, w.y - 2, w.w + 4, w.h + 4, '#fff2df');

    const midSky = w.y + Math.round(w.h * 0.56);
    this.pxRect(w.x, w.y, w.w, midSky - w.y, th.skyTop);
    this.pxRect(w.x, midSky, w.w, w.h - (midSky - w.y), th.skyBot);

    if (mode === 'day') {
      this.pxRect(w.x + 7, w.y + 7, 7, 7, th.sunCol);
      this.pxRect(w.x + 6, w.y + 8, 9, 5, th.sunCol);
      this.pxRect(w.x + 8, w.y + 6, 5, 9, th.sunCol);
      const cx = w.x + ((Math.floor(state.worldTime * 4) % (w.w + 18)) - 12);
      this.drawCloudClipped(cx, w.y + Math.round(w.h * 0.42), w, th.cloudCol);
      this.drawCloudClipped(cx - 24, w.y + Math.round(w.h * 0.62), w, th.cloudCol);
    } else if (mode === 'sunset') {
      const sx = w.x + 6;
      const sy = w.y + w.h - 16;
      this.pxRect(sx + 1, sy, 8, 9, '#ffda6b');
      this.pxRect(sx, sy + 1, 10, 7, '#ffda6b');
      this.pxRect(sx + 2, sy + 2, 6, 5, '#fff3b8');
      const cx = w.x + ((Math.floor(state.worldTime * 3) % (w.w + 16)) - 10);
      this.drawCloudClipped(cx, w.y + 11, w, th.cloudCol);
    } else {
      const mx0 = w.x + 7;
      const my0 = w.y + 6;
      const moonRows = ['..OOO..', '.OO....', 'OO.....', 'OO.....', 'OO.....', '.OO..O.', '..OOO..'];
      for (let ry = 0; ry < moonRows.length; ry++) {
        for (let rx = 0; rx < moonRows[ry].length; rx++) {
          if (moonRows[ry][rx] === 'O') this.pxRect(mx0 + rx, my0 + ry, 1, 1, '#fff4c4');
        }
      }
      const stars = [[6, 22], [22, 10], [31, 18], [16, 30], [35, 32], [11, 35], [28, 8], [37, 25]];
      for (let i = 0; i < stars.length; i++) {
        const tw = Math.sin(state.worldTime * 3.5 + i * 1.9) > 0.1;
        this.pxRect(w.x + stars[i][0], w.y + stars[i][1], tw ? 2 : 1, tw ? 2 : 1, tw ? '#fff9d6' : '#a8b8e8');
      }
    }

    this.pxRect(w.x, w.y + w.h - 7, 14, 7, mode === 'night' ? '#1c2038' : '#9c7864');
    this.pxRect(w.x + 18, w.y + w.h - 5, 16, 5, mode === 'night' ? '#171b30' : '#8a6856');
    this.pxRect(w.x + 34, w.y + w.h - 9, Math.max(0, w.w - 34), 9, mode === 'night' ? '#1c2038' : '#94705d');
    this.pxRect(w.x + Math.round(w.w / 2) - 1, w.y, 2, w.h, '#fff2df');
    this.pxRect(w.x, w.y + Math.round(w.h / 2) - 1, w.w, 2, '#fff2df');

    if (curtain > 0.01) {
      const curtainCol = '#3a2a3a';
      const curtainHi = '#4a3648';
      const curtainShadow = '#2a1e2a';
      const drawW = Math.round(w.w * curtain);
      const leftW = Math.ceil(drawW / 2);
      const rightW = Math.floor(drawW / 2);
      this.pxRect(w.x, w.y, leftW, w.h, curtainCol);
      this.pxRect(w.x + w.w - rightW, w.y, rightW, w.h, curtainCol);
      for (let i = 0; i < w.h; i += 4) {
        if (leftW > 4) this.pxRect(w.x + 2, w.y + i, leftW - 4, 2, curtainHi);
        if (rightW > 4) this.pxRect(w.x + w.w - rightW + 2, w.y + i, rightW - 4, 2, curtainHi);
      }
      this.pxRect(w.x + leftW - 1, w.y, 1, w.h, curtainShadow);
      this.pxRect(w.x + w.w - rightW, w.y, 1, w.h, curtainShadow);
      if (curtain >= 0.98) {
        this.pxRect(w.x + Math.round(w.w / 2) - 1, w.y, 2, w.h, curtainShadow);
      }
      const railCol = '#6b4730';
      this.pxRect(w.x - 2, w.y - 4, w.w + 4, 2, railCol);
      this.pxRect(w.x - 2, w.y - 4, 2, 4, railCol);
      this.pxRect(w.x + w.w, w.y - 4, 2, 4, railCol);
    }

    this.pxRect(w.x - 4, w.y + w.h + 1, w.w + 8, 3, '#c79b6f');
    this.pxRect(w.x - 4, w.y + w.h + 4, w.w + 8, 1, '#5c3c28');
    this.pxRect(w.x - 4, w.y - 1, 6, w.h + 2, mode === 'night' ? '#635375' : '#f2c1a7');
    this.pxRect(w.x - 5, w.y - 1, 1, w.h + 2, mode === 'night' ? '#493c57' : '#d69c81');
    this.pxRect(w.x + w.w - 2, w.y - 1, 6, w.h + 2, mode === 'night' ? '#635375' : '#f2c1a7');
    this.pxRect(w.x + w.w + 4, w.y - 1, 1, w.h + 2, mode === 'night' ? '#493c57' : '#d69c81');
    this.pxRect(w.x - 7, w.y - 3, w.w + 14, 2, '#6b4730');
    if (state.windowFlash > 0) {
      vCtx.fillStyle = `rgba(255,255,255,${(state.windowFlash * 0.4).toFixed(2)})`;
      vCtx.fillRect(w.x, w.y, w.w, w.h);
    }

    this.drawWallClock(scene, mode);

    const sh = layout.shelf;
    this.pxRect(sh.x, sh.y, sh.w, 3, '#9a6842');
    this.pxRect(sh.x, sh.y + 3, sh.w, 1, '#5c3c28');
    this.pxRect(sh.x + 5, sh.y + 4, 2, 3, '#5c3c28');
    this.pxRect(sh.x + sh.w - 7, sh.y + 4, 2, 3, '#5c3c28');
    this.pxRect(sh.x + 5, sh.y - 8, 3, 8, '#cf5c5c');
    this.pxRect(sh.x + 9, sh.y - 10, 4, 10, '#5a9486');
    this.pxRect(sh.x + 14, sh.y - 7, 3, 7, '#e6b85c');
    this.pxRect(sh.x + sh.w - 13, sh.y - 5, 6, 5, '#d97a54');

    const shr = layout.shelfRight;
    this.pxRect(shr.x, shr.y, shr.w, 3, '#9a6842');
    this.pxRect(shr.x, shr.y + 3, shr.w, 1, '#5c3c28');
    this.pxRect(shr.x + 5, shr.y + 4, 2, 3, '#5c3c28');
    this.pxRect(shr.x + shr.w - 7, shr.y + 4, 2, 3, '#5c3c28');


    this.drawCamera(scene);
    this.drawAlbum(scene);

    
    if (isPortrait) {
      const gy0 = Math.max(30, layout.win.y - 10);
      for (let gx = 4; gx < VW - 4; gx += 2) {
        const t = (gx - VW / 2) / (VW / 2);
        const sag = Math.round((1 - t * t) * 4);
        this.pxRect(gx, gy0 + sag, 2, 1, mode === 'night' ? '#4f4663' : '#c99f77');
        if ((gx - 4) % 12 === 0) {
          this.pxRect(gx, gy0 + sag + 1, 2, 2, mode === 'night' ? (Math.sin(state.worldTime * 3 + gx) > -0.2 ? '#ffe994' : '#ffcf66') : '#fff2d6');
        }
      }
    }

    this.pxRect(0, groundY - 8, VW, 2, th.baseTop);
    this.pxRect(0, groundY - 6, VW, 6, th.baseboard);

    const floorH = VH - groundY;
    this.pxRect(0, groundY, VW, floorH, th.floor1);
    for (let y = groundY; y < VH; y += 8) {
      this.pxRect(0, y, VW, 1, th.floorLine);
      if ((Math.floor((y - groundY) / 8) % 2) === 1) this.pxRect(0, y + 1, VW, 7, th.floor2);
      const offset = (Math.floor((y - groundY) / 8) % 2) * 16;
      for (let x = offset; x < VW; x += 32) this.pxRect(x, y, 1, 8, th.floorLine);
    }

    const rayAlpha = 1 - clamp(curtain, 0, 1);
    if (rayAlpha > 0.01) {
      vCtx.save();
      vCtx.globalAlpha = rayAlpha;
      vCtx.fillStyle = th.ray;
      vCtx.beginPath();
      vCtx.moveTo(w.x, w.y + w.h + 4);
      vCtx.lineTo(w.x + w.w, w.y + w.h + 4);
      vCtx.lineTo(w.x + w.w + 18, VH);
      vCtx.lineTo(w.x - 10, VH);
      vCtx.closePath();
      vCtx.fill();
      vCtx.restore();
    }

    const rugCX = Math.round(VW * 0.5);
    const rugCY = Math.round(groundY + Math.min(30, floorH * 0.44));
    const rugRX = Math.min(44, Math.round(VW * 0.31));
    const rugRY = Math.min(13, Math.round(floorH * 0.22));
    this.drawPixelEllipse(rugCX, rugCY, rugRX + 1, rugRY + 1, mode === 'night' ? '#4f3c42' : '#c98878');
    this.drawPixelEllipse(rugCX, rugCY, rugRX - 2, rugRY - 2, mode === 'night' ? '#6d545c' : '#e6bba5');
    this.drawPixelEllipse(rugCX, rugCY, rugRX - 6, rugRY - 4, mode === 'night' ? '#5e474e' : '#d6a18c');

    const lampRect = layout.lamp;
    const lampX = lampRect.x + Math.round(lampRect.w / 2);
    const lampBase = groundY + 1;
    const lampTopY = lampBase - lampRect.h;
    this.pxRect(lampX - 4, lampBase, 8, 2, '#4a3023');
    this.pxRect(lampX - 1, lampTopY + 8, 2, lampRect.h - 8, '#5e4031');
    this.pxRect(lampX - 6, lampTopY, 12, 8, lampOn ? '#ffe28a' : '#6a5a4a');
    this.pxRect(lampX - 5, lampTopY - 2, 10, 2, lampOn ? '#ffd059' : '#4a3d30');
    this.pxRect(lampX - 6, lampTopY + 8, 12, 1, '#7a523e');
    if (lampOn) {
      const g = vCtx.createRadialGradient(lampX, lampTopY + 4, 4, lampX, lampTopY + 14, 44);
      g.addColorStop(0, 'rgba(255, 224, 130, 0.34)');
      g.addColorStop(1, 'rgba(255, 200, 90, 0)');
      vCtx.fillStyle = g;
      vCtx.fillRect(lampX - 44, lampTopY - 30, 88, 88);
    }

    this.drawPlant(scene, layout.plant.x, layout.plant.y);
    this.drawRadio(scene);
    this.drawFridge(scene);

    if (th.nightDim) {
      vCtx.fillStyle = th.nightDim;
      vCtx.fillRect(0, 0, VW, VH);
    }
  }

  drawWallClock(scene, mode) {
    const { layout, state } = scene;
    const c = layout.clock;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const colonBright = now.getSeconds() % 2 === 0;

    this.pxRect(c.x - 1, c.y - 1, c.w + 2, c.h + 2, '#2e1b17');
    this.pxRect(c.x, c.y, c.w, c.h, '#9c6e4b');
    this.pxRect(c.x + 2, c.y + 2, c.w - 4, c.h - 4, '#242938');
    this.pxRect(c.x + 3, c.y + 3, c.w - 6, 1, '#394259');
    this.pxRect(c.x + 5, c.y - 3, 5, 2, '#2e1b17');
    this.pxRect(c.x + 6, c.y - 2, 3, 2, '#9c6e4b');
    this.pxRect(c.x + c.w - 10, c.y - 3, 5, 2, '#2e1b17');
    this.pxRect(c.x + c.w - 9, c.y - 2, 3, 2, '#9c6e4b');

    const txtCol = mode === 'night' ? '#9be8ff' : mode === 'sunset' ? '#ffd980' : '#a8f0c6';
    const colonCol = colonBright ? txtCol : 'rgba(155,232,255,0.35)';
    const tx0 = c.x + Math.round((c.w - 19) / 2);
    this.drawPixelDigits(hh, tx0, c.y + 7, txtCol);
    this.pxRect(tx0 + 9, c.y + 8, 1, 1, colonCol);
    this.pxRect(tx0 + 9, c.y + 10, 1, 1, colonCol);
    this.drawPixelDigits(mm, tx0 + 11, c.y + 7, txtCol);

    const botY = c.y + c.h - 9;
    this.pxRect(c.x + 6, botY + 1, 3, 3, state.lampOff ? '#6a5a4a' : (state.lampOnManual ? '#ffcf66' : '#57e389'));
    this.pxRect(c.x + 11, botY + 1, 1, 3, '#c8d6e5');
    this.pxRect(c.x + 12, botY, 1, 1, '#c8d6e5');
    this.pxRect(c.x + 12, botY + 2, 1, 1, '#c8d6e5');
    this.pxRect(c.x + 13, botY + 1, 1, 3, '#c8d6e5');

    const ix = c.x + c.w - 11;
    if (mode === 'day') { this.pxRect(ix + 1, botY, 2, 4, '#ffe57f'); this.pxRect(ix, botY + 1, 4, 2, '#ffe57f'); }
    else if (mode === 'sunset') { this.pxRect(ix, botY + 1, 5, 3, '#ff9c6e'); this.pxRect(ix + 1, botY, 3, 1, '#ffda6b'); }
    else {
      this.pxRect(ix + 1, botY, 2, 1, '#fff4c4');
      this.pxRect(ix, botY + 1, 1, 2, '#fff4c4');
      this.pxRect(ix + 1, botY + 3, 3, 1, '#fff4c4');
      this.pxRect(ix + 3, botY + 2, 1, 1, '#fff4c4');
    }

    if (state.clockFlash > 0) {
      this.vCtx.fillStyle = `rgba(255,255,255,${(state.clockFlash * 0.4).toFixed(2)})`;
      this.vCtx.fillRect(c.x, c.y, c.w, c.h);
    }
  }

  drawCamera(scene) {
  const { layout, state } = scene;
  const cam = layout.camera;
  const flash = state.cameraFlash || 0;
  this.vCtx.imageSmoothingEnabled = false;
  this.vCtx.drawImage(CAMERA_SPRITE, cam.x, cam.y);
  if (flash > 0) {
    const r = 14 * flash;
    this.vCtx.fillStyle = `rgba(255,255,255,${(flash * 0.7).toFixed(2)})`;
    this.vCtx.beginPath();
    this.vCtx.arc(cam.x + cam.w / 2, cam.y + cam.h / 2, r, 0, Math.PI * 2);
    this.vCtx.fill();
  }
}

  drawAlbum(scene) {
    const { layout } = scene;
    const a = layout.album;
    this.pxRect(a.x - 1, a.y - 1, a.w + 2, a.h + 2, '#2e1b17');
    this.pxRect(a.x, a.y, a.w, a.h, '#7a523e');
    this.pxRect(a.x + 1, a.y + 1, a.w - 2, a.h - 2, '#a8744e');
    this.pxRect(a.x + 1, a.y + 1, a.w - 2, 1, '#c08a5e');
    this.pxRect(a.x + 2, a.y + 3, 3, 3, '#f5e6c8');
    this.pxRect(a.x + 6, a.y + 3, 3, 3, '#f5e6c8');
    this.pxRect(a.x + 2, a.y + 7, 3, 3, '#f5e6c8');
    this.pxRect(a.x + 6, a.y + 7, 3, 3, '#c45b4e');
    this.pxRect(a.x + a.w - 3, a.y + 3, 1, 5, '#2e1b17');
  }

  drawRadio(scene) {
    const { layout, state } = scene;
    const r = layout.radio;
    this.pxRect(r.x + 2, r.y + r.h, 3, 7, '#6b4730');
    this.pxRect(r.x + r.w - 5, r.y + r.h, 3, 7, '#6b4730');
    this.pxRect(r.x - 1, r.y + r.h - 2, r.w + 2, 3, '#a8744e');
    this.pxRect(r.x - 1, r.y + r.h, r.w + 2, 1, '#2e1b17');
    this.pxRect(r.x + 5, r.y - 6, 1, 6, '#5c3c28');
    this.pxRect(r.x + 5, r.y - 7, 2, 1, '#ffd84d');

    const bounce = state.radio.on ? Math.round(Math.abs(Math.sin(state.worldTime * 8)) * -1) : 0;
    const ry = r.y + bounce;
    this.pxRect(r.x, ry, r.w, r.h - 1, '#2e1b17');
    this.pxRect(r.x + 1, ry + 1, r.w - 2, r.h - 3, '#c45b4e');
    this.pxRect(r.x + 2, ry + 1, r.w - 4, 2, '#e38071');
    this.pxRect(r.x + 3, ry + 4, 7, 7, '#2e1b17');
    this.pxRect(r.x + 4, ry + 5, 5, 5, '#473632');
    this.pxRect(r.x + 5, ry + 6, 3, 3, '#2e1b17');
    this.pxRect(r.x + 12, ry + 4, 9, 5, '#242938');
    if (state.radio.on) {
      for (let i = 0; i < 4; i++) {
        const h = 1 + Math.floor((Math.sin(state.worldTime * 11 + i * 1.4) + 1) * 1.8);
        this.pxRect(r.x + 13 + i * 2, ry + 9 - h, 1, h, i % 2 === 0 ? '#ffd84d' : '#7ef0a8');
      }
    } else {
      this.pxRect(r.x + 13, ry + 6, 7, 1, '#7a8a9e');
      this.pxRect(r.x + 16, ry + 5, 1, 3, '#ff6b6b');
    }
    this.pxRect(r.x + 13, ry + 10, 2, 2, state.radio.on ? '#57e389' : '#9c8b85');
    this.pxRect(r.x + 18, ry + 10, 2, 2, '#fff0dc');
  }

  drawLitterBox(scene) {
    const { layout, state } = scene;
    const l = layout.litter;
    const ly = Math.round(l.y - Math.sin(state.litter.bounce * Math.PI) * 2);
    const cx = l.x + Math.round(l.w / 2);

    this.drawPixelEllipse(cx, l.y + l.h, 15, 3, 'rgba(0,0,0,0.22)');
    this.pxRect(l.x, ly, l.w, l.h, '#2e1b17');
    this.pxRect(l.x + 1, ly + 1, l.w - 2, l.h - 2, '#69a2c4');
    this.pxRect(l.x + 1, ly + 1, l.w - 2, 2, '#99c9e6');
    this.pxRect(l.x + 2, ly + 2, l.w - 4, 5, '#e8d7b5');
    this.pxRect(l.x + 3, ly + 3, l.w - 6, 3, '#d9c39b');

    for (let i = 0; i < state.litter.pees; i++) {
      this.pxRect(l.x + 5 + i * 7, ly + 4, 4, 2, '#b8964e');
    }
    for (let i = 0; i < state.litter.poops; i++) {
      this.vCtx.drawImage(POOP_SPRITE, l.x + 4 + i * 8, ly - 1);
    }

    if (state.litter.poops > 0 || state.litter.pees > 0) {
      const py = Math.round(ly - 5 + Math.sin(state.worldTime * 5) * 1.5);
      this.pxRect(cx - 1, py, 2, 2, '#9e6b3b');
    }
  }

  drawFridge(scene) {
    const { layout, state } = scene;
    const f = layout.fridge;
    this.drawPixelEllipse(f.x + Math.round(f.w / 2), f.y + f.h + 1, 15, 3, 'rgba(0,0,0,0.22)');
    this.pxRect(f.x, f.y + 1, f.w, f.h - 1, '#2e1b17');
    this.pxRect(f.x + 1, f.y, f.w - 2, f.h, '#2e1b17');
    if (state.fridgeDoorAnim > 0.1) {
      this.pxRect(f.x + 2, f.y + 2, f.w - 4, f.h - 4, '#fff3cc');
      this.pxRect(f.x + 3, f.y + 16, f.w - 6, 1, '#d9d0b8');
      this.pxRect(f.x + 3, f.y + 28, f.w - 6, 1, '#d9d0b8');
      this.pxRect(f.x + 6, f.y + 10, 5, 5, '#67b7dc');
      this.pxRect(f.x + 14, f.y + 22, 5, 5, '#ff8b78');
      this.pxRect(f.x + 7, f.y + 32, 6, 5, '#ffffff');
    } else {
      this.pxRect(f.x + 2, f.y + 2, f.w - 4, f.h - 4, '#9fd4cb');
      this.pxRect(f.x + 3, f.y + 3, 4, f.h - 6, '#c7ebe4');
      this.pxRect(f.x + 2, f.y + 15, f.w - 4, 2, '#5e968d');
      this.pxRect(f.x + 2, f.y + 16, f.w - 4, 1, '#2e1b17');
      this.pxRect(f.x + 5, f.y + 8, 2, 5, '#2e1b17');
      this.pxRect(f.x + 5, f.y + 8, 1, 5, '#fff4df');
      this.pxRect(f.x + 5, f.y + 20, 2, 8, '#2e1b17');
      this.pxRect(f.x + 5, f.y + 20, 1, 8, '#fff4df');
      this.pxRect(f.x + f.w - 10, f.y + 7, 4, 3, '#ff7f8f');
      this.pxRect(f.x + f.w - 6, f.y + 6, 1, 5, '#ff7f8f');
      this.pxRect(f.x + f.w - 11, f.y + 22, 3, 3, '#ffd84d');
    }
    this.pxRect(f.x + 3, f.y + f.h, 4, 2, '#4a352f');
    this.pxRect(f.x + f.w - 7, f.y + f.h, 4, 2, '#4a352f');
  }

  drawFridgeMenu(scene) {
    const { layout, state, sim } = scene;
    if (state.fridgeDoorAnim < 0.08) return;
    const m = layout.fridgeMenu;
    const vCtx = this.vCtx;
    vCtx.save();
    vCtx.globalAlpha = clamp(state.fridgeDoorAnim, 0, 1);

    this.pxRect(m.x + 2, m.y + 2, m.w, m.h, 'rgba(30,18,14,0.28)');
    this.pxRect(m.x - 1, m.y - 1, m.w + 2, m.h + 2, '#2e1b17');
    this.pxRect(m.x, m.y, m.w, m.h, '#9fd4cb');
    this.pxRect(m.x + 2, m.y + 2, m.w - 4, m.h - 4, '#fff8e8');
    this.pxRect(m.x + 3, m.y + m.h - 5, m.w - 6, 2, '#cfe6e2');

    const px = clamp(layout.fridge.x + 12, m.x + 10, m.x + m.w - 10);
    this.pxRect(px - 3, m.y + m.h + 1, 6, 2, '#2e1b17');
    this.pxRect(px - 2, m.y + m.h, 4, 2, '#9fd4cb');

    const selected = m.selectedFoodId || null;
    const qty = Math.max(1, Math.min(99, m.qty || 1));

    for (const slot of m.slots) {
      const isHeld = state.fridgeHoveredFoodId === slot.foodId;
      const isSel = selected === slot.foodId;
      this.pxRect(slot.x, slot.y, slot.w, slot.h, isHeld ? '#ffd978' : isSel ? '#ffeeb3' : '#f2e8d5');
      this.pxRect(slot.x, slot.y, slot.w, 1, isHeld ? '#b87616' : isSel ? '#d99e26' : '#d6c6ad');

      const spr = FOOD_SPRITES[slot.foodId] || FOOD_SPRITES.fish;
      const scale = Math.min(1, (slot.w - 3) / spr.width, (slot.h - 9) / spr.height);
      const sw = Math.max(1, Math.floor(spr.width * scale));
      const sh = Math.max(1, Math.floor(spr.height * scale));
      const iconY = slot.y + Math.max(1, Math.floor((slot.h - sh - 7) / 2));
      vCtx.drawImage(spr, slot.x + Math.floor((slot.w - sw) / 2), iconY, sw, sh);

      const fdef = getFoodDef(slot.foodId);
      const priceStr = String(fdef.price);
      const digitW = priceStr.length * 4 - 1;
      const totalW = digitW + 4;
      const startX = slot.x + Math.floor((slot.w - totalW) / 2);
      const priceY = slot.y + slot.h - 6;
      const canBuy = state.progression.coins >= (fdef.price * qty);
      const priceFg = canBuy ? '#2e1b17' : '#b04a4a';
      this.drawPixelDigits(priceStr, startX, priceY, priceFg);
      this.pxRect(startX + digitW + 1, priceY, 3, 3, '#b8860b');
      this.pxRect(startX + digitW + 1, priceY, 1, 1, '#f5c451');
      this.pxRect(startX + digitW + 2, priceY, 1, 1, '#fff3b8');
    }

    const cc = m.ctrlCard;
    this.pxRect(cc.x, cc.y, cc.w, cc.h, '#fff3d6');
    this.pxRect(cc.x, cc.y, cc.w, 1, '#b9a88c');
    this.pxRect(cc.x, cc.y + cc.h - 1, cc.w, 1, '#b9a88c');
    this.pxRect(cc.x, cc.y, 1, cc.h, '#b9a88c');
    this.pxRect(cc.x + cc.w - 1, cc.y, 1, cc.h, '#b9a88c');

    const qm = m.qtyMinus;
    const qp = m.qtyPlus;
    const qb = m.qtyBox;
    const bb = m.buyBtn;

    const qmPress = m.qtyMinusBounce || 0;
    const qpPress = m.qtyPlusBounce || 0;
    const qmPad = qmPress > 0 ? Math.round(Math.sin(qmPress * Math.PI) * 1.5) : 0;
    const qpPad = qpPress > 0 ? Math.round(Math.sin(qpPress * Math.PI) * 1.5) : 0;

    this.pxRect(qm.x - qmPad, qm.y - qmPad, qm.w + qmPad * 2, qm.h + qmPad * 2, qmPress > 0 ? '#c9bfa8' : '#e4d9c1');
    this.pxRect(qm.x - qmPad, qm.y - qmPad, qm.w + qmPad * 2, 1, '#8f7d5c');
    this.pxRect(qm.x + 4, qm.y + Math.round(qm.h / 2) - 1, qm.w - 8, 2, '#2e1b17');

    this.pxRect(qp.x - qpPad, qp.y - qpPad, qp.w + qpPad * 2, qp.h + qpPad * 2, qpPress > 0 ? '#c9bfa8' : '#e4d9c1');
    this.pxRect(qp.x - qpPad, qp.y - qpPad, qp.w + qpPad * 2, 1, '#8f7d5c');
    this.pxRect(qp.x + 4, qp.y + Math.round(qp.h / 2) - 1, qp.w - 8, 2, '#2e1b17');
    this.pxRect(qp.x + Math.round(qp.w / 2) - 1, qp.y + 3, 2, qp.h - 6, '#2e1b17');

    const qtyStr = String(qty);
    const qtyDigitW = qtyStr.length * 4 - 1;
    const qtyPulse = m.qtyPulse ? Math.round(Math.sin(m.qtyPulse * Math.PI) * 1.5) : 0;
    this.drawPixelDigits(qtyStr, qb.x + Math.round((qb.w - qtyDigitW) / 2), qb.y + Math.round((qb.h - 5) / 2) - qtyPulse, '#2e1b17');

    const totalStr = (() => {
      if (!selected) return '0';
      const fdef = getFoodDef(selected);
      return String(fdef.price * qty);
    })();
    const totalDigitW = totalStr.length * 4 - 1;
    const totalX = qb.x + Math.round((qb.w - totalDigitW) / 2);
    const totalY = qb.y + qb.h + 1;
    this.pxRect(qb.x - 1, totalY - 1, qb.w + 2, 9, '#fff3d6');
    this.drawPixelDigits(totalStr, totalX, totalY, '#7a3a1a');
    this.pxRect(totalX + totalDigitW + 1, totalY, 3, 3, '#b8860b');
    this.pxRect(totalX + totalDigitW + 1, totalY, 1, 1, '#f5c451');
    this.pxRect(totalX + totalDigitW + 2, totalY, 1, 1, '#fff3b8');

    const canBuyAll = (() => {
      if (!selected) return false;
      const fdef = getFoodDef(selected);
      return state.progression.coins >= (fdef.price * qty);
    })();
    const bbBg = canBuyAll ? '#4fae62' : '#9a8c7a';
    const bbTop = canBuyAll ? '#6fd482' : '#b3a58e';
    this.pxRect(bb.x - 1, bb.y - 1, bb.w + 2, bb.h + 2, '#2e1b17');
    this.pxRect(bb.x, bb.y, bb.w, bb.h, bbBg);
    this.pxRect(bb.x, bb.y, bb.w, 1, bbTop);
    const buyStr = 'BELI';
    const buyW = buyStr.length * 4 - 1;
    const buyX = bb.x + Math.round((bb.w - buyW) / 2);
    const buyY = bb.y + Math.round((bb.h - 5) / 2);
    this.drawPixelDigits(buyStr, buyX, buyY, '#ffffff');

    vCtx.restore();
  }

  drawPlant(scene, x, y) {
    const { state } = scene;
    const sway = Math.round(Math.sin(state.worldTime * 18) * state.plantWiggle * 2);
    this.drawPixelEllipse(x, y + 2, 7, 2, 'rgba(0,0,0,0.18)');
    this.pxRect(x - 5, y - 8, 10, 9, '#c46a46');
    this.pxRect(x - 4, y - 8, 3, 9, '#dc805a');
    this.pxRect(x - 6, y - 10, 12, 3, '#b55b3a');
    this.pxRect(x - 5, y - 9, 10, 1, '#e3906a');
    this.pxRect(x - 2 + sway, y - 17, 4, 7, '#4c8c4a');
    this.pxRect(x - 1 + sway, y - 19, 2, 2, '#69b366');
    this.pxRect(x - 7 + sway, y - 15, 5, 4, '#5fa35b');
    this.pxRect(x - 8 + sway, y - 16, 3, 2, '#78c274');
    this.pxRect(x + 2 + sway, y - 14, 6, 4, '#3e753c');
    this.pxRect(x + 4 + sway, y - 16, 4, 2, '#5fa35b');
    this.pxRect(x - 4 + sway, y - 22, 2, 4, '#78c274');
  }

  drawCushion(scene) {
    const { layout } = scene;
    const c = layout.cushion;
    const cx = c.x + 16;
    const cy = c.y + 1;
    this.drawPixelEllipse(cx, cy + 5, 17, 4, 'rgba(0,0,0,0.22)');
    this.drawPixelEllipse(cx, cy + 2, 16, 6, '#2e1b17');
    this.drawPixelEllipse(cx, cy + 1, 15, 5, '#568e82');
    this.drawPixelEllipse(cx, cy, 13, 4, '#72b0a2');
    this.drawPixelEllipse(cx, cy - 1, 9, 2, '#e8dfd0');
    this.pxRect(cx - 1, cy - 1, 2, 2, '#c7b8a3');
  }

  drawPouArrow(cx, cy, dir) {
    const vCtx = this.vCtx;
    vCtx.fillStyle = 'rgba(46,27,23,0.55)';
    vCtx.beginPath();
    vCtx.arc(Math.round(cx), Math.round(cy), 4.5, 0, Math.PI * 2);
    vCtx.fill();
    for (let i = -2; i <= 2; i++) {
      const ox = dir * (2 - Math.abs(i));
      this.pxRect(cx + ox - 1, cy + i, 2, 1, '#2e1b17');
      this.pxRect(cx + ox, cy + i, 1, 1, '#fff4e0');
    }
  }

  drawBowl(scene) {
    const { layout, state, sim } = scene;
    const b = layout.bowl;
    const by = Math.round(b.y - Math.sin(state.bowl.bounce * Math.PI) * 3);
    const cx = b.x + 11;
    this.drawPixelEllipse(cx, b.y + 4, 11, 3, 'rgba(0,0,0,0.24)');
    this.pxRect(cx - 9, by - 4, 18, 2, '#2e1b17');
    this.pxRect(cx - 10, by - 2, 20, 3, '#2e1b17');
    this.pxRect(cx - 11, by + 1, 22, 3, '#2e1b17');
    this.pxRect(cx - 9, by + 4, 18, 1, '#2e1b17');
    this.pxRect(cx - 9, by - 1, 18, 2, '#d65e4b');
    this.pxRect(cx - 10, by + 1, 20, 2, '#d65e4b');
    this.pxRect(cx - 8, by + 3, 16, 1, '#b5493a');
    this.pxRect(cx - 8, by - 1, 4, 3, '#eb7f6c');
    this.pxRect(cx - 9, by + 1, 3, 2, '#eb7f6c');
    this.pxRect(cx - 8, by - 3, 16, 2, '#fff0dc');
    this.pxRect(cx - 7, by - 3, 14, 1, '#5c3c2e');
    this.pxRect(cx - 1, by + 1, 2, 2, '#fff0dc');

    const inv = sim ? sim.getFoodInventory() : state.inventory || {};
    const owned = sim ? sim.getOwnedFoods() : [];
    const hasMultiple = owned.length > 1;

    if (hasMultiple) {
      this.drawPouArrow(cx - 16, by - 3, -1);
      this.drawPouArrow(cx + 16, by - 3, 1);
    }

    if (state.bowl.portions > 0) {
      const spr = FOOD_SPRITES[state.bowl.foodId];
      this.vCtx.drawImage(spr, cx - Math.round(spr.width / 2), by - spr.height - 1);
      const countStr = String(state.bowl.portions);
      const digitW = countStr.length * 4 - 1;
      this.drawPixelDigits(countStr, cx - Math.round(digitW / 2), by - spr.height - 7, '#ffffff');
    } else if (hasMultiple) {
      const sel = state.bowl.foodId;
      const cnt = inv[sel] || 0;
      if (cnt > 0) {
        const spr = FOOD_SPRITES[sel];
        this.vCtx.globalAlpha = 0.35;
        this.vCtx.drawImage(spr, cx - Math.round(spr.width / 2), by - spr.height - 1);
        this.vCtx.globalAlpha = 1;
      }
    }
  }

  drawToyDock(scene) {
    const { layout } = scene;
    const d = layout.toyDock;
    this.drawPixelEllipse(d.cx, d.cy + 1, 13, 4, 'rgba(46,27,23,0.22)');
    this.drawPouArrow(d.cx - d.arrowOffset, d.cy - 6, -1);
    this.drawPouArrow(d.cx + d.arrowOffset, d.cy - 6, 1);
  }
}