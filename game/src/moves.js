// Move data and fighter stats. Every time is in frames at 60 frames a second.
// Ember is the fast fox: quicker starts, shorter reach, lighter hits.
// Slate is the heavy golem: slow starts, longer reach, harder hits.

export const MAX_HP = 100;
export const MAX_METER = 100;
export const SPECIAL_COST = 50;
export const BLOCK_CHIP = 1;
// Meter for landing a hit that gets blocked: less than a clean hit earns.
export const METER_GAIN_ON_BLOCK = 3;
export const ROUND_SECONDS = 60;
export const ROUNDS_TO_WIN = 2;

export const FIGHTER_STATS = {
  ember: {
    name: 'EMBER',
    title: 'the Ember Fox',
    color: '#ff7a1a',
    dark: '#c24e00',
    light: '#ffe0b3',
    walk: 4.4,
    jump: -13.5,
    height: 185,
    width: 64,
  },
  slate: {
    name: 'SLATE',
    title: 'the Stoneback',
    color: '#7fa8c9',
    dark: '#4a6b8a',
    light: '#d7e6f2',
    walk: 3.0,
    jump: -12.0,
    height: 200,
    width: 84,
  },
};

// startup: frames before the hitbox appears; active: frames it stays out;
// recovery: frames before the fighter can act again; reach: pixels in front;
// launch: upward speed given to a hit opponent (0 = stays grounded).
export const MOVE_DATA = {
  ember: {
    light: {
      name: 'Ember Jab', startup: 4, active: 4, recovery: 7, reach: 78,
      damage: 5, hitstop: 4, hitstun: 11, blockstun: 7, knockback: 2,
      launch: 0, meterCost: 0, meterGain: 7,
    },
    heavy: {
      name: 'Fox Roundhouse', startup: 9, active: 5, recovery: 15, reach: 100,
      damage: 11, hitstop: 7, hitstun: 17, blockstun: 11, knockback: 6,
      launch: 0, meterCost: 0, meterGain: 11,
    },
    special: {
      name: 'Rising Flame', startup: 7, active: 6, recovery: 22, reach: 86,
      damage: 17, hitstop: 10, hitstun: 22, blockstun: 12, knockback: 8,
      launch: -11, meterCost: 50, meterGain: 0,
    },
  },
  slate: {
    light: {
      name: 'Stone Jab', startup: 6, active: 4, recovery: 10, reach: 84,
      damage: 7, hitstop: 5, hitstun: 12, blockstun: 8, knockback: 3,
      launch: 0, meterCost: 0, meterGain: 7,
    },
    heavy: {
      name: 'Boulder Slam', startup: 13, active: 6, recovery: 20, reach: 112,
      damage: 14, hitstop: 9, hitstun: 19, blockstun: 13, knockback: 9,
      launch: 0, meterCost: 0, meterGain: 12,
    },
    special: {
      name: 'Quake Uppercut', startup: 10, active: 6, recovery: 26, reach: 92,
      damage: 20, hitstop: 11, hitstun: 24, blockstun: 14, knockback: 10,
      launch: -12, meterCost: 50, meterGain: 0,
    },
  },
};

export function moveTotal(move) {
  return move.startup + move.active + move.recovery;
}
