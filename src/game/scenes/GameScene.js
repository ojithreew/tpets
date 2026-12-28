import Phaser from 'phaser';
import { clamp } from '../utils/pixel.js';
import { createLayout, computeLayout } from '../engine/layout.js';
import { createWorldState, syncTimeFromClock, timeModes, setCurrentUser } from '../engine/state.js';
import { THEMES } from '../engine/themes.js';
import { RoomRenderer } from '../engine/roomRenderer.js';
import { PetRenderer } from '../engine/petRenderer.js';
import { OverlayRenderer } from '../engine/overlayRenderer.js';
import { Simulation } from '../engine/simulation.js';
import { InputHandler } from '../engine/input.js';
import { setRadioState, ensureAudio } from '../audio/audioEngine.js';
import { getPetDef } from '../data/pets.js';
import { loadProgression } from '../../db/pets.js';

export default class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  init(data) {
    const fromRegistry = this.sys.game.registry.get('petId');
    this.petId = (data && data.petId) || fromRegistry || 'cat';
    this.user = (data && data.user) || this.sys.registry.get('user') || null;
    this._resizeTimer = null;
    this._lastW = 0;
    this._lastH = 0;
    this._lastDpr = 0;
  }

  create() {
    const canvas = this.sys.game.canvas;
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });

    this.vCanvas = document.createElement('canvas');
    this.vCtx = this.vCanvas.getContext('2d', { alpha: false });
    this.vCtx.imageSmoothingEnabled = false;

    this.state = createWorldState();
    setCurrentUser(this.user);

    this._loaded = false;
    this._progressionReady = this.loadSavedProgression();

    syncTimeFromClock(this.state);
    this.layout = createLayout();
    this.view = { VW: 132, VH: 285, groundY: 202, isPortrait: true };

    this.room = new RoomRenderer(this.vCtx);
    this.petRenderer = new PetRenderer(this.room);
    this.overlay = new OverlayRenderer(this.ctx, canvas);
    this.sim = new Simulation(this);
    this.inputHandler = new InputHandler(this);
    this.ptr = this.inputHandler.ptr;

    setRadioState(this.state.radio);

    this.resize();
    const pet = this.state.pet;
    pet.x = Math.round(this.view.VW * 0.5);
    pet.y = Math.round(this.view.groundY + 28);
    this.sim.returnToyToDock();

    this.input.setDefaultCursor('grab');
    this.input.on('pointerdown', (pointer) => {
      ensureAudio();
      const p = this.gameToVirtual(pointer.x, pointer.y);
      this.inputHandler.onDown(p, performance.now());
    });
    this.input.on('pointermove', (pointer) => {
      if (!this.inputHandler.ptr.active) return;
      ensureAudio();
      const p = this.gameToVirtual(pointer.x, pointer.y);
      this.inputHandler.onMove(p);
    });
    this.input.on('pointerup', () => {
      ensureAudio();
      this.inputHandler.onUp(performance.now());
    });
    this.input.on('pointerupoutside', () => {
      ensureAudio();
      this.inputHandler.onUp(performance.now());
    });

    const game = this.sys.game;
    const onPostRender = () => {
      if (this.sys.isActive()) this.render();
    };
    game.events.on(Phaser.Core.Events.POST_RENDER, onPostRender);
    this.events.once(Phaser.Scenes.Events.DESTROY, () => {
      game.events.off(Phaser.Core.Events.POST_RENDER, onPostRender);
      if (this._resizeTimer) {
        clearTimeout(this._resizeTimer);
        this._resizeTimer = null;
      }
    });

    const onScaleResize = () => {
      if (this._resizeTimer) clearTimeout(this._resizeTimer);
      this._resizeTimer = setTimeout(() => {
        this._resizeTimer = null;
        if (this.sys.isActive()) this.resize();
      }, 100);
    };
    this.scale.on('resize', onScaleResize);
    this.events.once(Phaser.Scenes.Events.DESTROY, () => {
      this.scale.off('resize', onScaleResize);
    });

    window.__gameScene = this;
  }

  async loadSavedProgression() {
    if (!this.user) { this._loaded = true; return; }
    try {
      const saved = await loadProgression(this.user.id, this.petId);
      if (!saved || !this.sys.isActive()) { this._loaded = true; return; }
      const st = this.state;

      const num = (v, fallback) => {
        const n = Number(v);
        return Number.isFinite(n) ? n : fallback;
      };

      st.progression.level = num(saved.level, 0);
      st.progression.xp = num(saved.xp, 0);
      st.progression.coins = num(saved.coins, 0);

      st.pet.hunger = num(saved.hunger, st.pet.hunger);
      st.pet.happiness = num(saved.happiness, st.pet.happiness);
      st.pet.energy = num(saved.energy, st.pet.energy);
      st.pet.hp = num(saved.hp, st.pet.hp);

      st.litter.poops = num(saved.litterPoops, 0);
      st.litter.pees = num(saved.litterPees, 0);

      if (typeof saved.bowlFoodId === 'string' && saved.bowlFoodId) {
        st.bowl.foodId = saved.bowlFoodId;
      }
      st.bowl.portions = num(saved.bowlPortions, st.bowl.portions);

      if (saved.inventory && typeof saved.inventory === 'object' && !Array.isArray(saved.inventory)) {
        st.inventory = { ...saved.inventory };
      }
    } catch (error) {
      console.warn('[Pixel Pet] load progression gagal:', error.message);
    } finally {
      this._loaded = true;
    }
  }

  get petCallPitch() {
    return getPetDef(this.petId).callPitch;
  }

  get timeMode() {
    return timeModes[this.state.timeModeIdx];
  }

  get toy() {
    return this.state.toy;
  }

  setCursor(c) {
    this.canvas.style.cursor = c || '';
  }

  capturePhoto(scale = 3) {
    const w = Math.round(this.vCanvas.width * scale);
    const h = Math.round(this.vCanvas.height * scale);
    const tmp = document.createElement('canvas');
    tmp.width = w;
    tmp.height = h;
    const ctx = tmp.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(this.vCanvas, 0, 0, w, h);
    return tmp.toDataURL('image/png');
  }

  gameToVirtual(gameX, gameY) {
    const rect = this.canvas.getBoundingClientRect();
    const w = rect.width || this.canvas.clientWidth || 1;
    const h = rect.height || this.canvas.clientHeight || 1;
    return {
      x: clamp((gameX / w) * this.view.VW, 0, this.view.VW),
      y: clamp((gameY / h) * this.view.VH, 0, this.view.VH)
    };
  }

  resize() {
    const parent = this.canvas.parentElement;
    const w = parent ? parent.clientWidth : window.innerWidth;
    const h = parent ? parent.clientHeight : window.innerHeight;
    if (w <= 0 || h <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const targetW = Math.round(w * dpr);
    const targetH = Math.round(h * dpr);

    if (
      this.canvas.width === targetW &&
      this.canvas.height === targetH &&
      this._lastW === w &&
      this._lastH === h &&
      this._lastDpr === dpr
    ) {
      return;
    }

    this._lastW = w;
    this._lastH = h;
    this._lastDpr = dpr;

    this.canvas.width = targetW;
    this.canvas.height = targetH;
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.ctx.imageSmoothingEnabled = false;

    this.view = computeLayout(this.view, this.layout, this.state.pet, this.state.toy, w, h);

    const nextVW = Math.max(1, Math.round(this.view.VW));
    const nextVH = Math.max(1, Math.round(this.view.VH));
    if (this.vCanvas.width !== nextVW || this.vCanvas.height !== nextVH) {
      this.vCanvas.width = nextVW;
      this.vCanvas.height = nextVH;
      this.vCtx.imageSmoothingEnabled = false;
    }

    if (this.ctx && this.vCanvas.width > 0 && this.vCanvas.height > 0) {
      this.render();
    }
  }

  update(time, delta) {
    const dt = clamp(delta / 1000, 0.001, 0.05);
    this.sim.update(dt);
  }

  render() {
    const th = { ...THEMES[this.timeMode], mode: this.timeMode };

    this.room.drawRoom(this, th);
    this.room.drawCushion(this);
    this.room.drawLitterBox(this);
    this.room.drawBowl(this);
    this.room.drawToyDock(this);

    const drawables = [
      { y: this.state.pet.y, fn: () => this.petRenderer.drawCat(this) },
      { y: this.state.toy.y, fn: () => this.petRenderer.drawToy(this) }
    ];
    if (this.state.droppedSnack) {
      drawables.push({ y: this.state.droppedSnack.y, fn: () => this.petRenderer.drawDroppedSnack(this) });
    }
    drawables.sort((a, b) => a.y - b.y);
    for (const d of drawables) d.fn();

    this.petRenderer.drawParticles(this);
    this.room.drawFridgeMenu(this);

    const zoom = 1 + (this.state.cameraZoom || 0) * 0.08;
    const cw = this.canvas.width;
    const ch = this.canvas.height;
    const dw = cw * zoom;
    const dh = ch * zoom;
    this.ctx.imageSmoothingEnabled = false;
    this.ctx.fillStyle = '#000';
    this.ctx.fillRect(0, 0, cw, ch);
    this.ctx.drawImage(
      this.vCanvas,
      Math.round((cw - dw) / 2),
      Math.round((ch - dh) / 2),
      Math.round(dw),
      Math.round(dh)
    );

    this.overlay.draw(this);
  }
}