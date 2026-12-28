import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { createGameConfig } from '../game/config.js';
import '../styles/game.css';

export default function PhaserCanvas({ petId, user }) {
  const mountRef = useRef(null);
  const gameRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;
    if (gameRef.current) return undefined;

    const parentId = `phaser-game-${Math.random().toString(36).slice(2, 9)}`;
    container.id = parentId;

    const config = createGameConfig(parentId, petId);
    config.user = user;
    config.callbacks = config.callbacks || {};

    const prevPreBoot = config.callbacks.preBoot;
    config.callbacks.preBoot = (game) => {
      if (prevPreBoot) prevPreBoot(game);
      game.registry.set('petId', petId);
      game.registry.set('user', user);
    };

    const prevPostBoot = config.callbacks.postBoot;
    config.callbacks.postBoot = (game) => {
      if (prevPostBoot) prevPostBoot(game);
      if (!game.registry.get('petId')) game.registry.set('petId', petId);
      game.registry.set('user', user);
    };

    const game = new Phaser.Game(config);
    gameRef.current = game;

    const onResize = () => {
      if (!gameRef.current || !container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      if (w > 0 && h > 0) {
        gameRef.current.scale.resize(w, h);
      }
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
      game.destroy(true);
      gameRef.current = null;
    };
  }, [petId]);

  useEffect(() => {
    const game = gameRef.current;
    if (!game) return;
    game.registry.set('petId', petId);
    game.registry.set('user', user);
  }, [petId, user]);

  return (
    <div
      ref={mountRef}
      className="phaser-mount absolute inset-0 w-full h-full"
      style={{ touchAction: 'none' }}
      aria-label="Area permainan Pixel Pet"
    />
  );
}