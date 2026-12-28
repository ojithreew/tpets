import { useEffect, useRef } from 'react';
import { buildPetRows } from '../game/sprites/petSprites.js';
import { getPetDef } from '../game/data/pets.js';
import { bakeSprite } from '../game/utils/pixel.js';

export default function PetPreview({ petId, size = 56, mood = 'idle' }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const def = getPetDef(petId);
    const opts =
      mood === 'happy'
        ? { eyes: 'happy', openMouth: true, arms: 'up', blush: true }
        : mood === 'sleep'
          ? { eyes: 'blink' }
          : { eyes: 'open' };
    const sprite = bakeSprite(buildPetRows(petId, opts), def.palette);
    canvas.width = sprite.width;
    canvas.height = sprite.height;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(sprite, 0, 0);
  }, [petId, mood]);

  return (
    <canvas
      ref={ref}
      className="block shrink-0"
      style={{
        width: size,
        height: Math.round(size * (28 / 24)),
        imageRendering: 'pixelated',
      }}
      aria-hidden="true"
    />
  );
}