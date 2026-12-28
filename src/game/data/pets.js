// =========================================================================
// KATALOG PETS — setiap pet memakai gaya pixel 2D yang sama seperti kucing
// asli (grid 24x28 berdiri), hanya berbeda bentuk & palet warnanya.
// Suara panggilan (call) memakai nada berbeda per pet di audio/sfx.js.
// =========================================================================

export const PET_IDS = ['cat', 'dog', 'wolf', 'rabbit', 'panda', 'fox', 'penguin', 'hamster'];

export const PETS = {
  cat: {
    id: 'cat',
    name: 'Kucing',
    species: 'Kucing Oren',
    emoji: '🐱',
    tagline: 'Pet asli dari game pertamamu — lincah, manja, dan suka ikan.',
    // Palet dasar (huruf yang sama dengan sprite asli)
    palette: {
      '.': null,
      O: '#2e1b17',
      F: '#f3983e', L: '#ffca7a', S: '#c4601e',
      W: '#fff4e0', C: '#ebd2b0',
      P: '#f48fa1', B: '#f8a5a5',
      E: '#241414', H: '#ffffff',
      R: '#d64b4b', r: '#a33232',
      G: '#ffd84d', g: '#d99e26',
      M: '#e05d72', T: '#6db4d4', D: '#4a332c'
    },
    // Warna ekor (dipakai drawCatTail)
    tail: { tip: '#fff4e0', mid: '#c4601e', base: '#f3983e' },
    // Nada suara panggilan (meow) — pitch pengali
    callPitch: 1.0
  },

  dog: {
    id: 'dog',
    name: 'Anjing',
    species: 'Anjing Cokelat',
    emoji: '🐶',
    tagline: 'Setia dan ceria! Suka mengejar bola dan digendong tinggi-tinggi.',
    palette: {
      '.': null,
      O: '#2e1b17',
      F: '#b97a45', L: '#d9a76e', S: '#8a5a2e',
      W: '#fff4e0', C: '#ebd2b0',
      P: '#f48fa1', B: '#f8a5a5',
      E: '#241414', H: '#ffffff',
      R: '#d64b4b', r: '#a33232',
      G: '#ffd84d', g: '#d99e26',
      M: '#e05d72', T: '#6db4d4', D: '#4a332c'
    },
    tail: { tip: '#fff4e0', mid: '#8a5a2e', base: '#b97a45' },
    callPitch: 0.72
  },

  wolf: {
    id: 'wolf',
    name: 'Serigala',
    species: 'Serigala Abu',
    emoji: '🐺',
    tagline: 'Tenang dan gagah di malam hari. Suka melolong ke bulan purnama.',
    palette: {
      '.': null,
      O: '#2e1b17',
      F: '#8d97a8', L: '#c3ccd9', S: '#5f6b7d',
      W: '#ffffff', C: '#d7dde6',
      P: '#f48fa1', B: '#f8a5a5',
      E: '#241414', H: '#ffffff',
      R: '#d64b4b', r: '#a33232',
      G: '#ffd84d', g: '#d99e26',
      M: '#e05d72', T: '#6db4d4', D: '#4a332c'
    },
    tail: { tip: '#ffffff', mid: '#5f6b7d', base: '#8d97a8' },
    callPitch: 0.55
  },

  rabbit: {
    id: 'rabbit',
    name: 'Kelinci',
    species: 'Kelinci Salju',
    emoji: '🐰',
    tagline: 'Telinganya panjang dan lompatannya tinggi! Suka wortel dan susu.',
    palette: {
      '.': null,
      O: '#2e1b17',
      F: '#f2ede4', L: '#ffffff', S: '#cbb9a0',
      W: '#ffffff', C: '#f5d7d7',
      P: '#f48fa1', B: '#f8a5a5',
      E: '#241414', H: '#ffffff',
      R: '#d64b4b', r: '#a33232',
      G: '#ffd84d', g: '#d99e26',
      M: '#e05d72', T: '#6db4d4', D: '#4a332c'
    },
    tail: { tip: '#ffffff', mid: '#cbb9a0', base: '#f2ede4' },
    callPitch: 1.35
  },

  panda: {
    id: 'panda',
    name: 'Panda',
    species: 'Panda Gemas',
    emoji: '🐼',
    tagline: 'Bulatan hitam-putih paling santai. Juara tidur siang di bantal!',
    palette: {
      '.': null,
      O: '#2e1b17',
      F: '#f7f5ef', L: '#ffffff', S: '#3a3a42',
      W: '#3a3a42', C: '#d7dde6',
      P: '#f48fa1', B: '#f8a5a5',
      E: '#241414', H: '#ffffff',
      R: '#d64b4b', r: '#a33232',
      G: '#ffd84d', g: '#d99e26',
      M: '#e05d72', T: '#6db4d4', D: '#4a332c'
    },
    tail: { tip: '#f7f5ef', mid: '#3a3a42', base: '#f7f5ef' },
    callPitch: 0.62
  },

  fox: {
    id: 'fox',
    name: 'Rubah',
    species: 'Rubah Jingga',
    emoji: '🦊',
    tagline: 'Cerdik dan gesit! Ekornya lebat dan selalu siap bermain kejaran.',
    palette: {
      '.': null,
      O: '#2e1b17',
      F: '#f2762e', L: '#ffb37a', S: '#c44e1e',
      W: '#fff4e0', C: '#ffd9b0',
      P: '#f48fa1', B: '#f8a5a5',
      E: '#241414', H: '#ffffff',
      R: '#d64b4b', r: '#a33232',
      G: '#ffd84d', g: '#d99e26',
      M: '#e05d72', T: '#6db4d4', D: '#4a332c'
    },
    tail: { tip: '#fff4e0', mid: '#c44e1e', base: '#f2762e' },
    callPitch: 1.12
  },

  penguin: {
    id: 'penguin',
    name: 'Penguin',
    species: 'Penguin Kecil',
    emoji: '🐧',
    tagline: 'Jalan miringnya lucu banget! Suka ikan dan udara malam yang dingin.',
    palette: {
      '.': null,
      O: '#2e1b17',
      F: '#3d4a63', L: '#6d80a3', S: '#2b3549',
      W: '#ffffff', C: '#eef3fa',
      P: '#f48fa1', B: '#f8a5a5',
      E: '#241414', H: '#ffffff',
      R: '#f2992e', r: '#c46a1e',
      G: '#ffd84d', g: '#d99e26',
      M: '#f2992e', T: '#6db4d4', D: '#4a332c'
    },
    tail: { tip: '#6d80a3', mid: '#2b3549', base: '#3d4a63' },
    callPitch: 1.25
  },

  hamster: {
    id: 'hamster',
    name: 'Hamster',
    species: 'Hamster Emas',
    emoji: '🐹',
    tagline: 'Kecil, bulat, dan pipinya selalu penuh camilan. Lompatannya imut!',
    palette: {
      '.': null,
      O: '#2e1b17',
      F: '#e8b25e', L: '#ffd98f', S: '#bd842f',
      W: '#fff6e0', C: '#ffe9bf',
      P: '#f48fa1', B: '#f8a5a5',
      E: '#241414', H: '#ffffff',
      R: '#d64b4b', r: '#a33232',
      G: '#ffd84d', g: '#d99e26',
      M: '#e05d72', T: '#6db4d4', D: '#4a332c'
    },
    tail: { tip: '#ffd98f', mid: '#bd842f', base: '#e8b25e' },
    callPitch: 1.5
  }
};

export function getPetDef(id) {
  return PETS[id] || PETS.cat;
}
