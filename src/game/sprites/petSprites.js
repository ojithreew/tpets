// =========================================================================
// SPRITE BUILDER — kucing asli dipertahankan 100% dari game HTML5.
// Pet lain digambar di grid yang sama (24x28 berdiri, 26x18 tidur) dengan
// gaya pixel yang sama: telinga/bentuk kepala berbeda + palet berbeda.
// Fungsi buildCatRows memakai logika mata/tangan/kaki yang sama persis.
// =========================================================================

import { bakeSprite, mirrorSprite } from '../utils/pixel.js';
import { getPetDef } from '../data/pets.js';

// --- KUCING ASLI (CAT_BASE_HALF + buildCatRows dari game HTML5, apa adanya) ---
const CAT_BASE_HALF = [
  '............', '....OO......', '...OFOO.....', '...OFPFO....',
  '...OFPPFOOOO', '...OFPFLFFSF', '..OFLFFFFFSF', '..OFFFFFFFLF',
  '.OFFFFFFFFWF', '.OFFFFEEEFFF', '.OFFFFEEEFFF', '.OFSFFEEEWWW',
  '.OFSFFFWWWPP', '..OFFFFWWWWW', '...OFFFFWWWW', '....OOORRRRR',
  '.....OFWrRGG', '....OFFFWWgG', '..OOOFFSWWWW', '..OWOFFSWWWW',
  '..OOOFFWWWWW', '....OFSWWWWW', '....OFCWWWWC', '....OFFFFFCO',
  '....OFFFFO..', '....OFWFFO..', '....OWWWWO..', '.....OOOO...'
];

const CAT_SLEEP_0 = [
  '..........................', '..........................', '..........................', '..........................',
  '......OO........OO........', '.....OFOO......OOFO.......', '.....OFPFOOOOOOFPFO.......', '.....OFPLFFFFSLFPFO.......',
  '....OFLFFFFSFFFFLFFOO.....', '....OFFFFFFFFFFSFFFFSOOO..', '...OFSFFFOOFFFFOOFFFSFFFO.', '...OFSFFFFWWWPPFSFFFSFFFO.',
  '...OFFFFFFWWOWWFFFFFFWFFO.', '....OFFRRRWWWWWWFFSSOWWFO.', '....OFRGGRWWWWWWFFFOOWFO..', '.....OFFFFWWWWFFFFO..OO...',
  '......OOOOOOOOOOOO........', '..........................'
];
const CAT_SLEEP_1 = [
  '..........................', '..........................', '..........................', '..........................',
  '..........................', '......OO........OO........', '.....OFOO......OOFO.......', '.....OFPFOOOOOOFPFO.......',
  '.....OFPLFFFFSLFPFO.......', '....OFLFFFFSFFFFLFFOO.....', '....OFFFFFFFFFFSFFFFSOOO..', '...OFSFFFOOFFFFOOFFFSFFFO.',
  '...OFSFFFFWWWPPFSFFFSFFFO.', '...OFFFFFFWWOWWFFFFFFWFFO.', '....OFFRRRWWWWWWFFSSOWWFO.', '....OFRGGRWWWWWWFFFOOWFO..',
  '.....OFFFFWWWWFFFFO..OO...', '......OOOOOOOOOOOO........'
];

export function buildCatRows(opts = {}) {
  const rows = mirrorSprite(CAT_BASE_HALF);
  const setPx = (x, y, ch) => {
    if (y < 0 || y >= rows.length || x < 0 || x >= 24) return;
    const r = rows[y];
    rows[y] = r.slice(0, x) + ch + r.slice(x + 1);
  };
  const setRow = (y, str) => { rows[y] = str; };

  setPx(11, 5, 'S'); setPx(12, 5, 'S'); setPx(11, 6, 'S'); setPx(12, 6, 'S');
  setPx(8, 5, 'S');  setPx(15, 5, 'S'); setPx(9, 6, 'F');  setPx(14, 6, 'F');
  setPx(10, 6, 'L'); setPx(13, 6, 'L');

  setPx(9, 12, 'W'); setPx(10, 12, 'W'); setPx(11, 12, 'P'); setPx(12, 12, 'P'); setPx(13, 12, 'W'); setPx(14, 12, 'W');
  setRow(13, '..OFFFFWWWWWOWWWWWFFO...');
  setPx(9, 13, 'W'); setPx(10, 13, 'S'); setPx(11, 13, 'W'); setPx(12, 13, 'W'); setPx(13, 13, 'S'); setPx(14, 13, 'W');
  setPx(11, 14, 'S'); setPx(12, 14, 'S');

  setPx(10, 16, 'r'); setPx(11, 16, 'G'); setPx(12, 16, 'G'); setPx(13, 16, 'r');
  setPx(11, 17, 'g'); setPx(12, 17, 'G');
  setPx(11, 18, 'W'); setPx(12, 18, 'W');
  setPx(11, 19, 'W'); setPx(12, 19, 'W');
  setPx(11, 20, 'W'); setPx(12, 20, 'W');

  const eyes = opts.eyes || 'open';
  if (eyes === 'open') {
    setPx(6, 9, 'H'); setPx(7, 9, 'E'); setPx(8, 9, 'E');
    setPx(6, 10, 'E'); setPx(7, 10, 'E'); setPx(8, 10, 'E');
    setPx(6, 11, 'E'); setPx(7, 11, 'H'); setPx(8, 11, 'E');
    setPx(15, 9, 'H'); setPx(16, 9, 'E'); setPx(17, 9, 'E');
    setPx(15, 10, 'E'); setPx(16, 10, 'E'); setPx(17, 10, 'E');
    setPx(15, 11, 'E'); setPx(16, 11, 'H'); setPx(17, 11, 'E');
  } else if (eyes === 'blink') {
    for (let x = 6; x <= 8; x++) { setPx(x, 9, 'F'); setPx(x, 10, 'O'); setPx(x, 11, 'F'); }
    for (let x = 15; x <= 17; x++) { setPx(x, 9, 'F'); setPx(x, 10, 'O'); setPx(x, 11, 'F'); }
  } else if (eyes === 'happy') {
    setPx(6, 9, 'F'); setPx(7, 9, 'O'); setPx(8, 9, 'F');
    setPx(6, 10, 'O'); setPx(7, 10, 'F'); setPx(8, 10, 'O');
    setPx(6, 11, 'F'); setPx(7, 11, 'F'); setPx(8, 11, 'F');
    setPx(15, 9, 'F'); setPx(16, 9, 'O'); setPx(17, 9, 'F');
    setPx(15, 10, 'O'); setPx(16, 10, 'F'); setPx(17, 10, 'O');
    setPx(15, 11, 'F'); setPx(16, 11, 'F'); setPx(17, 11, 'F');
    setPx(4, 12, 'B'); setPx(5, 12, 'B'); setPx(18, 12, 'B'); setPx(19, 12, 'B');
  } else if (eyes === 'surprised') {
    setPx(6, 9, 'E'); setPx(7, 9, 'H'); setPx(8, 9, 'E');
    setPx(6, 10, 'H'); setPx(7, 10, 'E'); setPx(8, 10, 'E');
    setPx(6, 11, 'E'); setPx(7, 11, 'E'); setPx(8, 11, 'E');
    setPx(15, 9, 'E'); setPx(16, 9, 'H'); setPx(17, 9, 'E');
    setPx(15, 10, 'H'); setPx(16, 10, 'E'); setPx(17, 10, 'E');
    setPx(15, 11, 'E'); setPx(16, 11, 'E'); setPx(17, 11, 'E');
    setPx(10, 13, 'W'); setPx(11, 13, 'M'); setPx(12, 13, 'M'); setPx(13, 13, 'W');
    setPx(11, 14, 'O'); setPx(12, 14, 'O');
  } else if (eyes === 'focus') {
    setPx(6, 9, 'O'); setPx(7, 9, 'F'); setPx(8, 9, 'F');
    setPx(6, 10, 'F'); setPx(7, 10, 'O'); setPx(8, 10, 'F');
    setPx(6, 11, 'O'); setPx(7, 11, 'F'); setPx(8, 11, 'F');
    setPx(15, 9, 'F'); setPx(16, 9, 'F'); setPx(17, 9, 'O');
    setPx(15, 10, 'F'); setPx(16, 10, 'O'); setPx(17, 10, 'F');
    setPx(15, 11, 'F'); setPx(16, 11, 'F'); setPx(17, 11, 'O');
    setPx(4, 12, 'B'); setPx(5, 12, 'B'); setPx(18, 12, 'B'); setPx(19, 12, 'B');
  } else if (eyes === 'look') {
    setPx(6, 9, 'E'); setPx(7, 9, 'H'); setPx(8, 9, 'E');
    setPx(6, 10, 'E'); setPx(7, 10, 'E'); setPx(8, 10, 'E');
    setPx(6, 11, 'E'); setPx(7, 11, 'E'); setPx(8, 11, 'E');
    setPx(15, 9, 'E'); setPx(16, 9, 'H'); setPx(17, 9, 'E');
    setPx(15, 10, 'E'); setPx(16, 10, 'E'); setPx(17, 10, 'E');
    setPx(15, 11, 'E'); setPx(16, 11, 'E'); setPx(17, 11, 'E');
  }

  if (opts.openMouth) {
    setPx(10, 13, 'W'); setPx(11, 13, 'M'); setPx(12, 13, 'M'); setPx(13, 13, 'W');
    setPx(11, 14, 'P'); setPx(12, 14, 'P');
  }
  if (opts.blush) {
    setPx(4, 12, 'B'); setPx(5, 12, 'B'); setPx(18, 12, 'B'); setPx(19, 12, 'B');
  }

  if (opts.arms === 'up') {
    setRow(15, '..OO.OOORRRRRRRRROO.OO..');
    setRow(16, '.OWO.OFWRRGGGGrWFO.OWO..');
    setRow(17, '.OFO.OFFFWWgGWWFFO.OFO..');
    setRow(18, '..OOOFSWWWWWWWWWSFOOO...');
    setRow(19, '....OFSWWWWWWWWWSFO.....');
    setRow(20, '....OFFWWWWWWWWWFWO.....');
  } else if (opts.arms === 'waveL') {
    setRow(15, '..OO.OOORRRRRRRRROO.....');
    setRow(16, '.OWO.OFWRRGGGGrWFO......');
    setRow(17, '.OFO.OFFFWWgGWWFFO......');
    setRow(18, '..OOOFSWWWWWWWWWSFOO....');
    setRow(19, '....OFSWWWWWWWWWSFWO....');
    setRow(20, '....OFFWWWWWWWWWFSOO....');
  } else if (opts.arms === 'waveR') {
    setRow(15, '.....OORRRRRRRRROO.OO...');
    setRow(16, '.....OFWRRGGGGrWFO.OWO..');
    setRow(17, '.....OFFFWWgGWWFFO.OFO..');
    setRow(18, '...OOFSWWWWWWWWWSFOOO...');
    setRow(19, '...OWFSWWWWWWWWWSFO.....');
    setRow(20, '...OOSFWWWWWWWWWFWO.....');
  } else if (opts.arms === 'groom') {
    setPx(16, 13, 'O'); setPx(17, 13, 'W'); setPx(18, 13, 'W'); setPx(19, 13, 'O');
    setPx(16, 14, 'O'); setPx(17, 14, 'W'); setPx(18, 14, 'F'); setPx(19, 14, 'O');
    setPx(17, 15, 'O'); setPx(18, 15, 'F'); setPx(19, 15, 'O');
    setPx(19, 18, '.'); setPx(20, 18, '.'); setPx(21, 18, '.');
    setPx(19, 19, '.'); setPx(20, 19, '.'); setPx(21, 19, '.');
    setPx(19, 20, '.'); setPx(20, 20, '.'); setPx(21, 20, '.');
  }

  if (opts.walk === 1) {
    setRow(24, '....OFFFFO....OFFFFO....');
    setRow(25, '....OWWWWO....OFWFFO....');
    setRow(26, '.....OOOO.....OWWWWO....');
    setRow(27, '...............OOOO.....');
  } else if (opts.walk === 2) {
    setRow(24, '....OFFFFO....OFFFFO....');
    setRow(25, '....OFWFFO....OWWWWO....');
    setRow(26, '....OWWWWO.....OOOO.....');
    setRow(27, '.....OOOO...............');
  } else if (opts.legs === 'dangle') {
    setRow(24, '....OFFFFO....OFFFFO....');
    setRow(25, '....OFFFFO....OFFFFO....');
    setRow(26, '.....OWWO......OWWO.....');
    setRow(27, '......OO........OO......');
  } else if (opts.legs === 'jump') {
    setRow(24, '....OFFWO......OWFFO....');
    setRow(25, '....OWWWO......OWWWO....');
    setRow(26, '.....OOO........OOO.....');
    setRow(27, '........................');
  } else if (opts.legs === 'squat') {
    setRow(24, '...OFFFFFO...OFFFFFO....');
    setRow(25, '...OWWWWWO...OWWWWWO....');
    setRow(26, '....OOOOO.....OOOOO.....');
    setRow(27, '........................');
  }

  if (opts.breathe) {
    const shifted = ['........................'];
    for (let y = 0; y < 22; y++) shifted.push(rows[y]);
    for (let y = 23; y < 28; y++) shifted.push(rows[y]);
    return shifted;
  }
  return rows;
}

// --- PET LAIN: basis berdiri 24x28 (kepala berbeda, badan sama) ---
const PET_BASE_HALF = {
  dog: [
    '............', '....OOOO....', '...OFFFFO...', '...OFSSFO...',
    '...OFSSFOOOO', '...OFSLFFFSF', '..OFLFFFFFSF', '..OFFFFFFFLF',
    '.OFFFFFFFFWF', '.OFFFFEEEFFF', '.OFFFFEEEFFF', '.OFSFFEEEWWW',
    '.OFSFFFWWWPP', '..OFFFFWWWWW', '...OFFFFWWWW', '....OOORRRRR',
    '.....OFWrRGG', '....OFFFWWgG', '..OOOFFSWWWW', '..OWOFFSWWWW',
    '..OOOFFWWWWW', '....OFSWWWWW', '....OFCWWWWC', '....OFFFFFCO',
    '....OFFFFO..', '....OFWFFO..', '....OWWWWO..', '.....OOOO...'
  ],
  wolf: [
    '............', '....OO.OO...', '...OFOOFO...', '...OFPFOFO..',
    '...OFPPFOOOO', '...OFPFLFFSF', '..OFLFFFFFSF', '..OFFFFFFFLF',
    '.OFFFFFFFFWF', '.OFFFFEEEFFF', '.OFFFFEEEFFF', '.OFSFFEEEWWW',
    '.OFSFFFWWWPP', '..OFFFFWWWWW', '...OFFFFWWWW', '....OOORRRRR',
    '.....OFWrRGG', '....OFFFWWgG', '..OOOFFSWWWW', '..OWOFFSWWWW',
    '..OOOFFWWWWW', '....OFSWWWWW', '....OFCWWWWC', '....OFFFFFCO',
    '....OFFFFO..', '....OFWFFO..', '....OWWWWO..', '.....OOOO...'
  ],
  rabbit: [
    '....OO......', '...OFOO.....', '...OFPFO....', '...OFPFO....',
    '...OFPFOOOO.', '...OFPFLFFSF', '..OFLFFFFFSF', '..OFFFFFFFLF',
    '.OFFFFFFFFWF', '.OFFFFEEEFFF', '.OFFFFEEEFFF', '.OFSFFEEEWWW',
    '.OFSFFFWWWPP', '..OFFFFWWWWW', '...OFFFFWWWW', '....OOORRRRR',
    '.....OFWrRGG', '....OFFFWWgG', '..OOOFFSWWWW', '..OWOFFSWWWW',
    '..OOOFFWWWWW', '....OFSWWWWW', '....OFCWWWWC', '....OFFFFFCO',
    '....OFFFFO..', '....OFWFFO..', '....OWWWWO..', '.....OOOO...'
  ],
  panda: [
    '............', '...OOOOOO...', '..OFOOOOFO..', '..OFPFFPFO..',
    '..OFPFFFFOOO', '...OFPFLFFSF', '..OFLFFFFFSF', '..OFFFFFFFLF',
    '.OFFFFFFFFWF', '.OFFFFEEEFFF', '.OFFFFEEEFFF', '.OFSFFEEEWWW',
    '.OFSFFFWWWPP', '..OFFFFWWWWW', '...OFFFFWWWW', '....OOORRRRR',
    '.....OFWrRGG', '....OFFFWWgG', '..OOOFFSWWWW', '..OWOFFSWWWW',
    '..OOOFFWWWWW', '....OFSWWWWW', '....OFCWWWWC', '....OFFFFFCO',
    '....OFFFFO..', '....OFWFFO..', '....OWWWWO..', '.....OOOO...'
  ],
  fox: [
    '............', '....OO......', '...OFOO.....', '...OFPFO....',
    '...OFPPFOOOO', '...OFPFLFFSF', '..OFLFFFFFSF', '..OFFFFFFFLF',
    '.OFFFFFFFFWF', '.OFFFFEEEFFF', '.OFFFFEEEFFF', '.OFSFFEEEWWW',
    '.OFSFFFWWWPP', '..OFFFFWWWWW', '...OFFFFWWWW', '....OOORRRRR',
    '.....OFWrRGG', '....OFFFWWgG', '..OOOFFSWWWW', '..OWOFFSWWWW',
    '..OOOFFWWWWW', '....OFSWWWWW', '....OFCWWWWC', '....OFFFFFCO',
    '....OFFFFO..', '....OFWFFO..', '....OWWWWO..', '.....OOOO...'
  ],
  penguin: [
    '............', '....OOOO....', '...OFFFFO...', '...OFPPFO...',
    '...OFPPFOOOO', '...OFPFLFFSF', '..OFLFFFFFSF', '..OFFFFFFFLF',
    '.OFFFFFFFFWF', '.OFFFFEEEFFF', '.OFFFFEEEFFF', '.OFSFFEEEWWW',
    '.OFSFFFWWWPP', '..OFFFFWWWWW', '...OFFFFWWWW', '....OOORRRRR',
    '.....OFWrRGG', '....OFFFWWgG', '..OOOFFSWWWW', '..OWOFFSWWWW',
    '..OOOFFWWWWW', '....OFSWWWWW', '....OFCWWWWC', '....OFFFFFCO',
    '....OFFFFO..', '....OFWFFO..', '....OWWWWO..', '.....OOOO...'
  ],
  hamster: [
    '............', '...OOOOOO...', '..OFOOOOFO..', '..OFPFFPFO..',
    '..OFPFFFFOOO', '...OFPFLFFSF', '..OFLFFFFFSF', '..OFFFFFFFLF',
    '.OFFFFFFFFWF', '.OFFFFEEEFFF', '.OFFFFEEEFFF', '.OFSFFEEEWWW',
    '.OFSFFFWWWPP', '..OFFFFWWWWW', '...OFFFFWWWW', '....OOORRRRR',
    '.....OFWrRGG', '....OFFFWWgG', '..OOOFFSWWWW', '..OWOFFSWWWW',
    '..OOOFFWWWWW', '....OFSWWWWW', '....OFCWWWWC', '....OFFFFFCO',
    '....OFFFFO..', '....OFWFFO..', '....OWWWWO..', '.....OOOO...'
  ]
};

// Pemetaan baris dasar per pet (kucing memakai CAT_BASE_HALF asli)
function baseHalfFor(petId) {
  if (petId === 'cat') return CAT_BASE_HALF;
  return PET_BASE_HALF[petId] || CAT_BASE_HALF;
}

// Perbaikan khusus per pet pada baris dasar (sebelum varian mata/tangan)
function applyPetTweaks(rows, petId) {
  const setPx = (x, y, ch) => {
    if (y < 0 || y >= rows.length || x < 0 || x >= 24) return;
    const r = rows[y];
    rows[y] = r.slice(0, x) + ch + r.slice(x + 1);
  };
  if (petId === 'dog') {
    // moncong cokelat muda + hidung besar
    setPx(10, 12, 'C'); setPx(13, 12, 'C');
    setPx(11, 12, 'O'); setPx(12, 12, 'O');
    setPx(10, 13, 'C'); setPx(13, 13, 'C');
    setPx(11, 13, 'O'); setPx(12, 13, 'O');
    setPx(11, 14, 'O'); setPx(12, 14, 'O');
  } else if (petId === 'wolf') {
    // moncong abu muda + hidung gelap
    setPx(10, 12, 'C'); setPx(13, 12, 'C');
    setPx(11, 12, 'O'); setPx(12, 12, 'O');
    setPx(10, 13, 'C'); setPx(13, 13, 'C');
    setPx(11, 13, 'O'); setPx(12, 13, 'O');
    setPx(11, 14, 'O'); setPx(12, 14, 'O');
  } else if (petId === 'rabbit') {
    // gigi kelinci
    setPx(11, 14, 'H'); setPx(12, 14, 'H');
    setPx(11, 15, 'H'); setPx(12, 15, 'H');
  } else if (petId === 'penguin') {
    // paruh oranye
    setPx(10, 12, 'R'); setPx(11, 12, 'R'); setPx(12, 12, 'R'); setPx(13, 12, 'R');
    setPx(11, 13, 'r'); setPx(12, 13, 'r');
    // kaki oranye (baris bawah kaki)
    rows[26] = '....OFFFFO....OFFFFO....';
    rows[27] = '.....ORRO......ORRO.....';
  } else if (petId === 'hamster') {
    // pipi tembem dengan biji
    setPx(5, 13, 'G'); setPx(18, 13, 'G');
    setPx(5, 14, 'G'); setPx(18, 14, 'G');
  }
  return rows;
}

export function buildPetRows(petId, opts = {}) {
  if (petId === 'cat') return buildCatRows(opts);
  // Mulai dari basis pet lalu terapkan logika mata/tangan/kaki yang sama
  // dengan cara menjalankan builder kucing pada basis yang sudah diganti:
  // trik sederhana — buat rows dari basis pet, lalu tempel varian dari
  // buildCatRows hanya untuk area mata/mulut/tangan/kaki.
  const base = applyPetTweaks(mirrorSprite(baseHalfFor(petId)), petId);
  const catRows = buildCatRows(opts);
  const out = base.slice();
  const patchRow = (y) => { out[y] = catRows[y]; };
  // Area mata (baris 9-11) & pipi blush (12) & mulut (13-14)
  [9, 10, 11, 13, 14].forEach(patchRow);
  // Mulut khusus pet (jangan tertimpa patch kucing untuk hidung/paruh)
  if (petId === 'dog' || petId === 'wolf') {
    // pertahankan moncong: hanya patch mata
    out[13] = base[13]; out[14] = base[14];
  }
  if (petId === 'penguin') {
    out[13] = base[13]; out[14] = base[14];
  }
  if (petId === 'rabbit') {
    out[14] = base[14];
  }
  // Blush pada pipi saat happy/pet/focus
  if (opts.blush || opts.eyes === 'happy' || opts.eyes === 'focus') {
    const setPx = (x, y, ch) => { out[y] = out[y].slice(0, x) + ch + out[y].slice(x + 1); };
    setPx(4, 12, 'B'); setPx(5, 12, 'B'); setPx(18, 12, 'B'); setPx(19, 12, 'B');
  }
  // Tangan & kaki dari varian kucing
  if (opts.arms || opts.walk || opts.legs) {
    [15, 16, 17, 18, 19, 20, 24, 25, 26, 27].forEach(patchRow);
    if (petId === 'penguin' && !opts.walk && !opts.legs) {
      out[26] = base[26]; out[27] = base[27];
    }
  }
  if (opts.breathe) {
    const shifted = ['........................'];
    for (let y = 0; y < 22; y++) shifted.push(out[y]);
    for (let y = 23; y < 28; y++) shifted.push(out[y]);
    return shifted;
  }
  return out;
}

// --- Sprite tidur per pet (26x18) ---
const SLEEP_TWEAKS = {
  dog: (rows) => {
    const s = rows.map(r => r.split(''));
    // moncong cokelat muda
    const paint = (x, y, ch) => { if (s[y] && s[y][x] !== undefined) s[y][x] = ch; };
    paint(12, 12, 'C'); paint(13, 12, 'C'); paint(11, 12, 'O'); paint(14, 12, 'O');
    return s.map(r => r.join(''));
  },
  rabbit: (rows) => rows, // telinga panjang digambar di rows dasar tidur? pakai basis sama, dibedakan palet
  panda: (rows) => rows,
  hamster: (rows) => rows,
  penguin: (rows) => rows,
  fox: (rows) => rows,
  wolf: (rows) => rows
};

function buildSleepRows(petId, frame) {
  const src = frame === 0 ? CAT_SLEEP_0 : CAT_SLEEP_1;
  let rows = src.slice();
  if (petId === 'rabbit') {
    // telinga panjang ke atas pada sprite tidur
    const r = rows.map(x => x.split(''));
    const paint = (x, y, ch) => { if (r[y] && r[y][x] !== undefined) r[y][x] = ch; };
    // telinga kiri
    paint(6, 1, 'O'); paint(7, 1, 'F'); paint(8, 1, 'O');
    paint(6, 2, 'O'); paint(7, 2, 'P'); paint(8, 2, 'O');
    paint(6, 3, 'O'); paint(7, 3, 'P'); paint(8, 3, 'O');
    // telinga kanan
    paint(17, 1, 'O'); paint(18, 1, 'F'); paint(19, 1, 'O');
    paint(17, 2, 'O'); paint(18, 2, 'P'); paint(19, 2, 'O');
    paint(17, 3, 'O'); paint(18, 3, 'P'); paint(19, 3, 'O');
    rows = r.map(x => x.join(''));
  }
  const tweak = SLEEP_TWEAKS[petId];
  if (tweak) rows = tweak(rows);
  return rows;
}

// Cache sprite per pet agar tidak di-bake ulang setiap frame.
const petSpriteCache = new Map();

export function getPetSprites(petId) {
  if (petSpriteCache.has(petId)) return petSpriteCache.get(petId);
  const def = getPetDef(petId);
  const pal = def.palette;
  const sprites = {
    idle0: bakeSprite(buildPetRows(petId, { eyes: 'open' }), pal),
    idle1: bakeSprite(buildPetRows(petId, { eyes: 'open', breathe: true }), pal),
    blink: bakeSprite(buildPetRows(petId, { eyes: 'blink' }), pal),
    walk1: bakeSprite(buildPetRows(petId, { eyes: 'look', walk: 1 }), pal),
    walk2: bakeSprite(buildPetRows(petId, { eyes: 'look', walk: 2 }), pal),
    happy: bakeSprite(buildPetRows(petId, { eyes: 'happy', openMouth: true, arms: 'up', blush: true }), pal),
    pet: bakeSprite(buildPetRows(petId, { eyes: 'happy', blush: true }), pal),
    eat0: bakeSprite(buildPetRows(petId, { eyes: 'happy', openMouth: true, blush: true }), pal),
    eat1: bakeSprite(buildPetRows(petId, { eyes: 'happy', blush: true, breathe: true }), pal),
    grabbed: bakeSprite(buildPetRows(petId, { eyes: 'surprised', legs: 'dangle' }), pal),
    jump: bakeSprite(buildPetRows(petId, { eyes: 'happy', arms: 'up', legs: 'jump' }), pal),
    groom0: bakeSprite(buildPetRows(petId, { eyes: 'blink', arms: 'groom' }), pal),
    groom1: bakeSprite(buildPetRows(petId, { eyes: 'open', arms: 'groom', breathe: true }), pal),
    potty: bakeSprite(buildPetRows(petId, { eyes: 'focus', legs: 'squat' }), pal),
    waveL: bakeSprite(buildPetRows(petId, { eyes: 'happy', arms: 'waveL', openMouth: true, blush: true }), pal),
    waveR: bakeSprite(buildPetRows(petId, { eyes: 'happy', arms: 'waveR', openMouth: true, blush: true }), pal),
    sleep0: bakeSprite(buildSleepRows(petId, 0), pal),
    sleep1: bakeSprite(buildSleepRows(petId, 1), pal)
  };
  petSpriteCache.set(petId, sprites);
  return sprites;
}
