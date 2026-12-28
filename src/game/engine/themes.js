// Tema ruangan (siang / sore / malam) — sama persis dengan game HTML5 asli.

export const THEMES = {
  day: {
    wallTop: '#f6e4cb', wallBot: '#edd2b0', stripe: '#e6c59d', trim: '#c99b6d',
    baseboard: '#9b6b46', baseTop: '#b78257', floor1: '#d9a46c', floor2: '#c99159', floorLine: '#a36e3e',
    skyTop: '#6ec6f2', skyBot: '#c7efff', sunCol: '#fff2a6', cloudCol: '#ffffff',
    ray: 'rgba(255, 248, 200, 0.14)', nightDim: null, lampGlow: false
  },
  sunset: {
    wallTop: '#f2c3a4', wallBot: '#e3a582', stripe: '#da9873', trim: '#b36b4f',
    baseboard: '#7f4938', baseTop: '#9c5c46', floor1: '#be7d52', floor2: '#ac6d45', floorLine: '#844e30',
    skyTop: '#e06b7f', skyBot: '#ffcf86', sunCol: '#ffefb0', cloudCol: '#ffd1c2',
    ray: 'rgba(255, 200, 120, 0.18)', nightDim: 'rgba(80, 28, 18, 0.08)', lampGlow: true
  },
  night: {
    wallTop: '#3e3d57', wallBot: '#323147', stripe: '#36354d', trim: '#554761',
    baseboard: '#2e2438', baseTop: '#453652', floor1: '#594238', floor2: '#4d372e', floorLine: '#38261f',
    skyTop: '#161b33', skyBot: '#2e3966', sunCol: '#fff4c4', cloudCol: '#596394',
    ray: 'rgba(180, 205, 255, 0.09)', nightDim: 'rgba(18, 16, 36, 0.16)', lampGlow: true
  }
};
