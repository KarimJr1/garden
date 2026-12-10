// config.js - all game settings in one place.
// This file runs first. It creates "Garden", the one shared object
// that every other file attaches its parts to.

window.Garden = {};

Garden.config = {
  tileSize: 16,          // size of one map square, in game pixels
  shortSideTarget: 180,  // the shorter side of the screen shows about this many game pixels
  playerSpeed: 60,       // how fast Maryam walks, in game pixels per second
  showFps: true,         // show the frames-per-second label while testing
  touchDeadZone: 0.3,    // D-pad: how far from its centre a finger must be to count (0 to 1)

  colors: {
    grassLight: '#5fa84f',
    grassDark: '#559c46'
  },

  // Maryam's look and animation (Milestone 3). Her pictures live in js/character.js;
  // the colors for each letter in those pictures are here, so you can recolor her.
  character: {
    width: 24,                // her picture is 24 x 32 game pixels
    height: 32,
    walkFrameSeconds: 0.11,   // time each walking picture is shown (smaller = faster legs)
    idleFrameSeconds: 0.7,    // time between the two standing "breathing" pictures
    blinkEvery: 3.6,          // she blinks once in this many seconds while standing
    blinkSeconds: 0.14,       // how long a blink lasts
    shadowColor: 'rgba(25, 70, 25, 0.28)',  // soft shadow on the grass under her feet

    palette: {
      // hijab (olive green): outline, base, light, highlight, shadow, deep shadow
      o: '#2f381d', G: '#8d9868', g: '#a8b384', h: '#c3cca4', d: '#6e7a4e', D: '#4e5a35',
      // skin: base, shadow, blush, lips, lip shine, outline
      S: '#f1c6ac', s: '#d79e86', p: '#ea9690', L: '#c9606a', l: '#e08a91', k: '#7a4a3d',
      // hair, hair shine
      K: '#1d1819', j: '#3d3236',
      // eyes and brows: lashes, iris, iris shine, eyebrow
      E: '#171112', Y: '#4b2e29', y: '#8c5e52', B: '#3a2a28',
      // nose shade
      n: '#e0ab90',
      // black outfit: outline, base, light, deep shadow
      x: '#0f0e12', A: '#2f2f33', a: '#47474e', z: '#19191d',
      // white top under the abaya: base, shadow
      W: '#f2eee6', v: '#cbc6ba',
      // gold: button and bracelet, gold shadow
      Q: '#e0b650', q: '#a67c2c',
      // shoes: base, shine
      F: '#1b1b20', f: '#3c3c45'
    }
  }
};
