// Utilitas pixel-art: clamp + bakeSprite (string rows -> offscreen canvas).
// Diambil apa adanya dari game HTML5 asli agar hasil pixel identik.

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function mirrorRow(half) {
  return half + half.split('').reverse().join('');
}

export function mirrorSprite(halfRows) {
  return halfRows.map(mirrorRow);
}

// Ubah baris string piksel menjadi canvas kecil (1 piksel = 1px) yang tajam.
export function bakeSprite(rows, palette) {
  const h = rows.length;
  const w = rows[0].length;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const cx = c.getContext('2d');
  cx.imageSmoothingEnabled = false;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const col = palette[rows[y][x]];
      if (col) {
        cx.fillStyle = col;
        cx.fillRect(x, y, 1, 1);
      }
    }
  }
  return c;
}
