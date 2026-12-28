import Phaser from 'phaser';
import GameScene from './scenes/GameScene.js';

export function createGameConfig(parentId, petId) {
  return {
    type: Phaser.CANVAS,
    parent: parentId,
    backgroundColor: '#2d1e1a',
    banner: false,
    disableRightClickMenu: true,
    render: {
      pixelArt: true,
      antialias: false,
      roundPixels: true
    },
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH
    },
    scene: [GameScene],
    callbacks: {
      postBoot: (game) => {
        const canvas = game.canvas;
        if (canvas) {
          canvas.style.touchAction = 'none';
          canvas.style.imageRendering = 'pixelated';
        }
      }
    },
    _petId: petId
  };
}