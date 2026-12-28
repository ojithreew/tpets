// Sprite makanan, mainan, hati & poop — persis dari game HTML5 asli.

import { bakeSprite } from '../utils/pixel.js';

export const FOODS = [
  { id: 'fish', name: 'Ikan', hunger: 34, happy: 10, hp: 6, crumb: '#67b7dc', liquid: false, price: 0 },
  { id: 'milk', name: 'Susu', hunger: 24, happy: 18, hp: 8, crumb: '#ffffff', liquid: true, price: 12 },
  { id: 'shrimp', name: 'Udang', hunger: 28, happy: 22, hp: 7, crumb: '#ff967d', liquid: false, price: 18 },
  { id: 'kibble', name: 'Kibble', hunger: 30, happy: 8, hp: 5, crumb: '#d99a55', liquid: false, price: 10 },
  { id: 'salmon', name: 'Salmon', hunger: 42, happy: 20, hp: 10, crumb: '#ff7f6e', liquid: false, price: 25 },
  { id: 'tuna', name: 'Tuna', hunger: 38, happy: 14, hp: 8, crumb: '#80c8de', liquid: false, price: 20 },
  { id: 'chicken', name: 'Ayam', hunger: 36, happy: 16, hp: 9, crumb: '#e8bb78', liquid: false, price: 22 },
  { id: 'cookie', name: 'Biskuit', hunger: 18, happy: 25, hp: 4, crumb: '#d9a76e', liquid: false, price: 16 },
  { id: 'cream', name: 'Krim', hunger: 20, happy: 20, hp: 7, crumb: '#fff3dc', liquid: true, price: 19 },
  { id: 'treat', name: 'Snack', hunger: 25, happy: 30, hp: 6, crumb: '#f093b2', liquid: false, price: 28 }
];

export function getFoodDef(id) {
  return FOODS.find((f) => f.id === id) || FOODS[0];
}

const FOOD_PAL = {
  '.': null, O: '#2e1b17',
  B: '#5caed6', b: '#3b7ea1', L: '#a6e1ff',
  W: '#ffffff', C: '#e3ebf2', K: '#5b9cd6', k: '#84c2f0',
  P: '#ff8b78', p: '#d65d4f', H: '#ffd1c4',
  D: '#9e6230', d: '#d6904b', Y: '#f5c07a',
  S: '#f27263', s: '#c94c42', A: '#ffcdc2'
};

export const FOOD_SPRITES = {
  fish: bakeSprite(['......OOO....', '...OOOBBBO.O.', '.OOBBBLBBBOO.', 'OBBBBLWBOBBO.', '.OOBBBBBBBBO.', '...OObbBBO.O.', '......OOO....'], FOOD_PAL),
  milk: bakeSprite(['..OOOOOOOO..', '.OWWWWWWWWO.', 'OWCWWWWWWCWO', '.OKKKKKKKKO.', '.OKkWWWWkKO.', '.OKkWKKWkKO.', '.OKkWWWWkKO.', '..OKKKKKKO..', '...OOOOOO...'], FOOD_PAL),
  shrimp: bakeSprite(['...OOOOOO...', '..OHPPPPPPO.', '.OPpPOOOOpPO', 'OPpPO....OPO', 'OPpPO...OPHO', '.OOpPO.OPpO.', '..OOpPOOPO..', '...OOppOO...'], FOOD_PAL),
  kibble: bakeSprite(['....OOOO....', '..OODYDYOO..', '.ODdYDDYdDO.', 'ODdDDYdDDdDO', 'OdYDDdDDDYdO', '.ODdDDDDdDO.', '..OOOOOOOO..'], FOOD_PAL),
  salmon: bakeSprite(['..OOOOOOOO..', '.OSSSSSSSAO.', 'OSSASSASSASO', 'OSSASSSASSSO', 'OsSSASSASSsO', '.OsSSSSSSsO.', '..OOOOOOOO..'], FOOD_PAL),
  tuna: bakeSprite(['....OOOO....', '..OOBBBBOO..', '.OBBBLBBBOO.', 'OBBBWWBBBOO.', '.OBBBBBBBO..', '..OOObbOO...', '....OO......'], FOOD_PAL),
  chicken: bakeSprite(['....OOOO....', '..OOYYYYOO..', '.OYYWWYYYO..', 'OYYYWYYWYOO.', 'OYYWYYYWWYO.', '.OYYYYYYYOO.', '..OOOOOOOO..'], FOOD_PAL),
  cookie: bakeSprite(['...OOOOOO...', '..ODYYYYDO..', '.ODdYdYdYDO.', 'ODYYYYYYYYDO', '.ODdYdYdYDO.', '..OOOOOOOO..'], FOOD_PAL),
  cream: bakeSprite(['..OOOOOOOO..', '.OWWWWWWWWO.', 'OWCWWWWWWCWO', '.OKKKKKKKKO.', '.OKkWWWWkKO.', '.OKkWKKWkKO.', '.OKkWWWWkKO.', '..OKKKKKKO..', '...OOOOOO...'], FOOD_PAL),
  treat: bakeSprite(['...OOOOOO...', '..OPPPPPPO..', '.OPPHPPPHPO.', 'OPPPPPPPPPPO', '.OPPPHPPPPPO.', '..OPPPPPPO..', '...OOOOOO...'], FOOD_PAL)
};

export const TOYS = [
  { id: 'yarn', label: 'Bola Benang', bounce: 0.42, gravity: 520, drag: 0.14 },
  { id: 'ball', label: 'Bola Karet', bounce: 0.72, gravity: 520, drag: 0.25 },
  { id: 'mouse', label: 'Tikus Putar', bounce: 0.26, gravity: 580, drag: 0.10 },
  { id: 'duck', label: 'Bebek Karet', bounce: 0.36, gravity: 530, drag: 0.12 },
  { id: 'mic', label: 'Mikrofon', bounce: 0, gravity: 0, drag: 0 }
];

const TOY_PAL = {
  '.': null, O: '#2e1b17',
  Y: '#e0587a', y: '#b03556', P: '#ff8aa8', H: '#ffd9e3',
  T: '#36a8b8', t: '#227585', W: '#fff5e0', R: '#e85d56', r: '#b33834', G: '#ffd452',
  M: '#9ea7b8', m: '#6f788a', L: '#cdd5e3', E: '#1f161a',
  U: '#ffd447', u: '#d99e1e', V: '#fff0a6', N: '#f27835'
};

export const TOY_SPRITES = {
  yarn0: bakeSprite(['....OOOOOO....', '..OOPPPPPPOO..', '.OPPHHPyYYYOO.', '.OPPPyYYYYyyO.', 'OOPPyYYYYyYYYO', 'OPPyYYYYyYYyYO', 'OyyYYYYyYYyYYO', 'OYYYYyYYYYyYyO', 'OYYyyYYYYyYyyO', 'OyyYYYYyyYYyyO', '.OYYYYyyYYyyO.', '.OyyYyyYYYYyO.', '..OOyyyyyyOO..', '....OOOOOO....'], TOY_PAL),
  yarn1: bakeSprite(['....OOOOOO....', '..OOYYYYYYOO..', '.OyYPHHYYYYyO.', '.OyyYPPYYYyyO.', 'OYYYYyPPYyYYYO', 'OYyyYYyPPYYyyO', 'OyyYYYYyPPyyYO', 'OYYYYyyYYyyYYO', 'OyYYYYyyYYYYyO', 'OyyYYYYyyYYyyO', '.OyyyyYYYYyyO.', '.OyyYYyyYYyyO.', '..OOyyyyyyOO..', '....OOOOOO....'], TOY_PAL),
  ball0: bakeSprite(['....OOOOOO....', '..OOWWWWRROO..', '.OWWHWRRRRRRO.', '.OOWWWRRRRRrO.', 'OTTTTTGGGGRrRO', 'OTTTTGGGGGGRRO', 'OTTTGGWWWGGrrO', 'OtTTGGWWWGGtTO', 'OtTTRRGGGTTttO', 'ORRRRGGGGTTtTO', '.ORrRRRTTTttO.', '.OrrRRRTTTTtO.', '..OOrrttttOO..', '....OOOOOO....'], TOY_PAL),
  ball1: bakeSprite(['....OOOOOO....', '..OOTTTTGGOO..', '.OTTHHTGGGGGO.', '.OTTTTGGGGgRO.', 'ORRRTTGGGRRRRO', 'ORRRRGGGGRRrRO', 'OWWWRRGGGRRrrO', 'OWWWWRWWWRRRrO', 'OOWWWRWWWTTttO', 'OTWWWRRTTTTtTO', '.OTTTTTTTTttO.', '.OtttttttttTO.', '..OOttttttOO..', '....OOOOOO....'], TOY_PAL),
  mouse: bakeSprite(['.....OO..OO.....', '....OPO.OPO.....', '....OPLOLPO.....', '...OOMMMMMMOO...', '..OLLMMMMMMMMO..', '.OMLEMMMMMMMMmO.', 'OPMMMLMMMMMMMmOO', '.OMMMMMMMMMmmO.O', '..OmmmmmmmmOO.O.', '...OOOOOOOO..OO.'], TOY_PAL),
  duck: bakeSprite(['....OOOOO.....', '...OVVVUUO....', '..OVVUUUEUO...', '.ONNUUUUUUO...', 'ONNNUUUUUuO...', '.OOOUUUuuO.OO.', '..OOVUUUOOOOO.', '.OVVUUUVVVUUO.', '.OUUUUUVVVUuO.', '.OUuUUUUUUuuO.', '..OUuUUUuuuO..', '...OOOOOOOO...'], TOY_PAL)
};

export const MIC_SPRITE = bakeSprite(
  ['....OOOO....', '...OWWWWO...', '...OWWWWO...', '...OWWWWO...', '....OOOO....', '.....OO.....', '....OOOO....', '...O....O...', '..O......O..', '..OOOOOOOO..'],
  { '.': null, O: '#2e1b17', W: '#fff3dc' }
);

export const HEART_SPRITE = bakeSprite(
  ['.OO.OO.', 'OPPOPPO', 'OPPPWPO', '.OPPPO.', '..OPO..', '...O...'],
  { '.': null, O: '#6b1d2f', P: '#ff6b8b', W: '#ffd6e0' }
);

export const POOP_SPRITE = bakeSprite(
  ['...OO...', '..ObbO..', '.OBbbBO.', 'OBbbBbBO', 'ObbbbbbO', '.OOOOOO.'],
  { '.': null, O: '#2e1b17', B: '#8f5f3c', b: '#6b4226' }
);

export const CAMERA_SPRITE = bakeSprite(
  [
    '.....TTTTTT.....',
    '....TTTTTTTT....',
    '....TttttTTT....',
    '..OOOOOOOOOOOO..',
    '.OBBBBBBBBBBBBO.',
    'OBBKDDDDDDDDKBBO',
    'OBKDCCCCCCCCD KBO',
    'OBKDCCBBBBCCD KBO',
    'OBKDCBWWWWBCD KBO',
    'OBKDCBWWWWBCD KBO',
    'OBKDCCBBBBCCD KBO',
    'OBKDCCCCCCCCD KBO',
    'OBBKDDDDDDDDKBBO',
    '.OBBBBBBBBBBBBO.',
    '..OOOOOOOOOOOO..'
  ],
  {
    '.': null,
    O: '#333a48',
    B: '#6f7a8f',
    T: '#4a5364',
    t: '#8089a0',
    K: '#3b4252',
    D: '#4f5a6e',
    C: '#6e7c94',
    W: '#b8f0f5'
  }
);