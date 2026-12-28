import { clamp } from '../utils/pixel.js';
import { FOOD_SPRITES } from '../sprites/itemsSprites.js';

export function createLayout() {
  return {
    win: { x: 0, y: 0, w: 44, h: 46 },
    clock: { x: 0, y: 0, w: 46, h: 28 },
    shelf: { x: 0, y: 0, w: 42, h: 4 },
    shelfRight: { x: 0, y: 0, w: 46, h: 4 },
    camera: { x: 0, y: 0, w: 16, h: 15 },
    album: { x: 0, y: 0, w: 12, h: 14 },
    wallArt: { x: 0, y: 0, w: 16, h: 18 },
    fridge: { x: 0, y: 0, w: 28, h: 44 },
    radio: { x: 0, y: 0, w: 26, h: 17 },
    litter: { x: 0, y: 0, w: 30, h: 12 },
    lamp: { x: 0, y: 0, w: 14, h: 52 },
    plant: { x: 0, y: 0 },
    cushion: { x: 0, y: 0, w: 32, h: 11 },
    bowl: { x: 0, y: 0, w: 22, h: 11 },
    toyDock: { cx: 66, cy: 262, arrowOffset: 26 },
    fridgeMenu: {
      x: 0, y: 0, w: 0, h: 0,
      selectedFoodId: null,
      qty: 1,
      slots: [],
      ctrlCard: { x: 0, y: 0, w: 0, h: 0 },
      qtyBox: { x: 0, y: 0, w: 0, h: 0 },
      arrows: { left: { x: 0, y: 0, w: 0, h: 0 }, right: { x: 0, y: 0, w: 0, h: 0 } },
      buyBtn: { x: 0, y: 0, w: 0, h: 0 },
      qtyMinus: { x: 0, y: 0, w: 0, h: 0 },
      qtyPlus: { x: 0, y: 0, w: 0, h: 0 },
      hintY: 0,
      qtyMinusBounce: 0,
      qtyPlusBounce: 0,
      qtyPulse: 0
    },
    wakeBtn: { x: 0, y: 0, w: 54, h: 14 },
    danceBadge: { x: 0, y: 0, w: 54, h: 12 }
  };
}

function computeFridgeMenu(layout, VW, isPortrait) {
  const m = layout.fridgeMenu;
  const foodIds = Object.keys(FOOD_SPRITES);
  const cols = 5;
  const slotW = 17;
  const slotH = 17;
  const gap = 1;
  const pad = 4;
  const rows = Math.ceil(foodIds.length / cols);

  const ctrlH = 22;
  const ctrlGap = 3;

  m.w = pad * 2 + cols * slotW + (cols - 1) * gap;
  m.h = pad * 2 + rows * slotH + (rows - 1) * gap + 6 + ctrlH + ctrlGap;
  m.x = clamp(Math.round(VW * 0.5 - m.w / 2), 4, VW - m.w - 4);
  m.y = Math.max(isPortrait ? 36 : 24, layout.fridge.y - m.h - 6);

  m.slots = [];
  const gridX = m.x + pad;
  const gridY = m.y + pad + 2;
  for (let i = 0; i < foodIds.length; i++) {
    const foodId = foodIds[i];
    const col = i % cols;
    const row = Math.floor(i / cols);
    m.slots.push({
      foodId,
      x: gridX + col * (slotW + gap),
      y: gridY + row * (slotH + gap),
      w: slotW,
      h: slotH
    });
  }

  const ctrlCardY = gridY + rows * slotH + (rows - 1) * gap + ctrlGap;
  const ctrlCardX = m.x + pad;
  const ctrlCardW = m.w - pad * 2;
  m.ctrlCard = { x: ctrlCardX, y: ctrlCardY, w: ctrlCardW, h: ctrlH };

  const btnPad = 3;
  const btnW = 13;
  const btnH = 12;
  const btnY = ctrlCardY + btnPad;
  const qtyW = 16;

  const innerW = ctrlCardW - btnPad * 2;
  const gapBetween = 2;
  const buyW = Math.max(22, innerW - btnW * 2 - qtyW - gapBetween * 3);
  const totalW = btnW * 2 + qtyW + buyW + gapBetween * 3;
  let cursorX = ctrlCardX + Math.round((ctrlCardW - totalW) / 2);

  m.qtyMinus = { x: cursorX, y: btnY, w: btnW, h: btnH };
  cursorX += btnW + gapBetween;
  m.qtyBox = { x: cursorX, y: btnY, w: qtyW, h: btnH };
  cursorX += qtyW + gapBetween;
  m.qtyPlus = { x: cursorX, y: btnY, w: btnW, h: btnH };
  cursorX += btnW + gapBetween;
  m.buyBtn = { x: cursorX, y: btnY, w: buyW, h: btnH };

  m.arrows.left = { x: 0, y: 0, w: 0, h: 0 };
  m.arrows.right = { x: 0, y: 0, w: 0, h: 0 };
  m.hintY = ctrlCardY;
  m.qtyMinusBounce = 0;
  m.qtyPlusBounce = 0;
  m.qtyPulse = 0;
  return m;
}

export function computeLayout(view, layout, pet, toy, viewW, viewH) {
  const aspect = viewW / viewH;
  const isPortrait = aspect < 0.78;
  let VW;
  let VH;
  if (isPortrait) {
    VW = 132;
    VH = Math.max(214, Math.min(286, Math.round(VW / aspect)));
  } else if (aspect < 1.25) {
    VH = 190;
    VW = Math.max(150, Math.min(238, Math.round(VH * aspect)));
  } else {
    VH = 178;
    VW = Math.max(220, Math.min(316, Math.round(VH * aspect)));
  }

  const floorBand = Math.round(Math.max(62, Math.min(82, VH * 0.285)));
  const groundY = VH - floorBand;

  if (isPortrait) {
    layout.win.w = 46; layout.win.h = 46;
    layout.win.x = 12;
    layout.win.y = Math.max(40, Math.round(groundY * 0.22));

    layout.clock.w = 46; layout.clock.h = 28;
    layout.clock.x = VW - layout.clock.w - 10;
    layout.clock.y = layout.win.y + 8;

    layout.shelf.w = 42;
    layout.shelf.x = 14;
    layout.shelf.y = Math.min(groundY - 46, layout.win.y + layout.win.h + 24);

    layout.shelfRight.w = 46;
    layout.shelfRight.x = VW - layout.shelfRight.w - 14;
    layout.shelfRight.y = Math.min(groundY - 46, layout.win.y + layout.win.h + 24) + 12;

    layout.camera.w = 16; layout.camera.h = 15;
    layout.camera.x = layout.shelfRight.x;
    layout.camera.y = layout.shelfRight.y - 15;

    layout.album.w = 12; layout.album.h = 14;
    layout.album.x = layout.shelfRight.x + 26;
    layout.album.y = layout.shelfRight.y - 15;

    layout.wallArt.x = 74;
    layout.wallArt.y = Math.min(groundY - 58, layout.win.y + layout.win.h + 15);

    layout.lamp.w = 14; layout.lamp.h = 52;
    layout.lamp.x = 6;
    layout.lamp.y = groundY - 50;

    layout.radio.w = 24; layout.radio.h = 15;
    layout.radio.x = 5;
    layout.radio.y = groundY - 12;

    layout.litter.w = 28; layout.litter.h = 11;
    layout.litter.x = 38;
    layout.litter.y = groundY + 3;

    layout.plant.x = 80;
    layout.plant.y = groundY - 2;

    layout.fridge.w = 28; layout.fridge.h = 44;
    layout.fridge.x = VW - layout.fridge.w - 6;
    layout.fridge.y = groundY + 4 - layout.fridge.h;

    layout.cushion.w = 32; layout.cushion.h = 11;
    layout.cushion.x = 5;
    layout.cushion.y = groundY + 23;

    layout.bowl.w = 22; layout.bowl.h = 11;
    layout.bowl.x = layout.fridge.x - 2;
    layout.bowl.y = groundY + 23;

    layout.toyDock.cx = Math.round(VW * 0.5);
    layout.toyDock.cy = Math.min(VH - 18, groundY + Math.round(floorBand * 0.72));
    layout.toyDock.arrowOffset = 26;
  } else {
    layout.win.w = 44; layout.win.h = 42;
    layout.win.x = Math.round(VW * 0.42);
    layout.win.y = Math.max(24, Math.round(groundY * 0.22));

    layout.clock.w = 46; layout.clock.h = 26;
    layout.clock.x = Math.min(VW - layout.clock.w - 14, layout.win.x + layout.win.w + 14);
    layout.clock.y = layout.win.y + 6;

    layout.shelf.w = 36;
    layout.shelf.x = Math.max(12, layout.win.x - 48);
    layout.shelf.y = layout.win.y + 10;

    layout.shelfRight.w = 44;
    layout.shelfRight.x = layout.clock.x + layout.clock.w + 8;
    layout.shelfRight.y = layout.win.y + 12 + 12;

    layout.camera.w = 16; layout.camera.h = 15;
    layout.camera.x = layout.shelfRight.x;
    layout.camera.y = layout.shelfRight.y - 15;

    layout.album.w = 12; layout.album.h = 14;
    layout.album.x = layout.shelfRight.x + 26;
    layout.album.y = layout.shelfRight.y - 15;

    layout.wallArt.x = Math.max(18, layout.shelf.x + 10);
    layout.wallArt.y = layout.shelf.y + 14;

    layout.lamp.w = 14; layout.lamp.h = 52;
    layout.lamp.x = 10;
    layout.lamp.y = groundY - 50;

    layout.radio.w = 24; layout.radio.h = 15;
    layout.radio.x = 30;
    layout.radio.y = groundY - 12;

    layout.cushion.w = 32; layout.cushion.h = 11;
    layout.cushion.x = 60;
    layout.cushion.y = groundY + 18;

    layout.litter.w = 28; layout.litter.h = 11;
    layout.litter.x = 94;
    layout.litter.y = groundY + 2;

    layout.plant.x = Math.min(VW - 68, layout.win.x + layout.win.w + 30);
    layout.plant.y = groundY - 2;

    layout.fridge.w = 28; layout.fridge.h = 44;
    layout.fridge.x = VW - layout.fridge.w - 12;
    layout.fridge.y = groundY + 4 - layout.fridge.h;

    layout.bowl.w = 22; layout.bowl.h = 11;
    layout.bowl.x = layout.fridge.x - 28;
    layout.bowl.y = groundY + 20;

    layout.toyDock.cx = Math.round(VW * 0.5);
    layout.toyDock.cy = VH - 17;
    layout.toyDock.arrowOffset = 28;
  }

  computeFridgeMenu(layout, VW, isPortrait);

  if (pet) {
    pet.x = clamp(pet.x, 16, VW - 16);
    if (pet.z <= 0) {
      pet.y = clamp(pet.y, groundY + 10, layout.toyDock.cy - 20);
    }
    if (pet.state === 'sleep') {
      pet.x = layout.cushion.x + Math.round(layout.cushion.w / 2);
      pet.y = layout.cushion.y + 2;
    }
  }
  if (toy && toy.docked) {
    toy.x = layout.toyDock.cx;
    toy.y = layout.toyDock.cy;
    toy.z = 0;
  }

  return { VW, VH, groundY, isPortrait };
}