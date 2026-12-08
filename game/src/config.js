// Emerald Cup Clash — configuration.
// A fast 6-a-side soccer game: two real minutes on the pitch clock are
// presented as a full 90-minute football match.

export const CONFIG = {
  pitchWidth: 960,
  pitchHeight: 600,
  wallTop: 64,          // scoreboard band across the top of the canvas
  goalWidth: 132,       // opening in each end wall
  goalDepth: 26,
  matchSeconds: 120,    // real seconds from kick-off to full time
  displayMinutes: 90,   // the clock face runs 00:00 -> 90:00
  playerRadius: 13,
  ballRadius: 8,
  playerSpeed: 218,
  aiSpeed: 196,
  keeperSpeed: 235,
  ballFriction: 0.42,   // fraction of velocity kept per second is exp(-this*dt) style damping below
  ballDampPerSecond: 1.15,
  kickPower: 560,
  passPower: 430,
  tackleRange: 20,
  goalCelebrationSeconds: 2.4,
  countdownSeconds: 3,
};

export const TEAMS = {
  home: {
    name: 'EMERALD',
    short: 'EME',
    kit: '#0e9f6e',
    kitDark: '#067a52',
    trim: '#ffffff',
    skin: '#8d5524',
  },
  away: {
    name: 'CRIMSON',
    short: 'CRI',
    kit: '#e0393e',
    kitDark: '#b02025',
    trim: '#ffd23f',
    skin: '#c68642',
  },
};

// Formation spots as fractions of pitch width/height (x from own goal).
export const FORMATION = [
  { role: 'GK',  x: 0.045, y: 0.50 },
  { role: 'DEF', x: 0.24,  y: 0.30 },
  { role: 'DEF', x: 0.24,  y: 0.70 },
  { role: 'MID', x: 0.44,  y: 0.50 },
  { role: 'FWD', x: 0.62,  y: 0.38 },
  { role: 'FWD', x: 0.62,  y: 0.64 },
];
