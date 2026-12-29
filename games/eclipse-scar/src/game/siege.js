import { bosses } from './dungeon.js'

// Each array contains only the bands before the finale. Reinforcements from
// a censer or the beacon stay in their current band. They cannot skip a gate.
const D = 'dead',
  H = 'heavy',
  X = 'elite',
  A = 'archer',
  W = 'witch',
  F = 'hound'
export const bands = [
  null,
  [
    [D, D, D],
    [D, D, D, A],
    [D, H, D, A, D],
  ],
  [
    [D, H, D, A],
    [A, D, D, H],
    [H, W, D, H, D],
  ],
  [
    [D, W, A],
    [H, A, D, W],
    [A, D, H, D, A],
  ],
  [
    [D, H, D, D],
    [A, H, W, D],
    [H, X, D, A, D],
  ],
  [
    [F, D, A, A],
    [F, W, D, F],
    [A, F, H, F, A],
  ],
  [
    [D, D, H, D],
    [W, H, D, A],
    [D, W, X, D, H],
  ],
  [
    [F, F, A],
    [H, A, A, F],
    [F, A, H, A, F],
  ],
  [
    [F, D, H, D],
    [A, F, H, F, A],
    [H, W, F, D, H],
    [F, A, X, H, F],
  ],
  [
    [D, A, F],
    [F, A, D, F],
    [W, H, D, A, F],
    [F, H, X, D, F],
  ],
  [
    [F, D, H, W],
    [X, F, A, D],
    [H, W, D, H, F],
    [A, F, X, H, D, W],
  ],
  [
    [D, H, D, H],
    [A, W, D, D, A],
    [H, A, X, D, H],
    [X, D, W, D, X],
  ],
  [
    [H, W, D],
    [D, W, A, H],
    [H, A, D, X, A],
    [W, H, X, H, D],
  ],
  [
    [F, D, A, D],
    [W, F, D, H],
    [A, H, F, F, W],
    [F, W, X, H, F],
  ],
  [
    [F, W, X, A],
    [A, H, D, F, W],
    [D, X, F, H, D],
    [X, A, W, H, F],
  ],
  [
    [X, F, F, H],
    [X, W, F, A, H],
    [H, F, A, H, F],
    [A, X, F, F, X],
  ],
  [
    [H, D, D, H],
    [A, H, W, D, A],
    [X, A, D, X, W],
    [H, W, A, W, H],
    [X, H, D, X, A, H],
  ],
]
export const waveTotal = (id) => bands[id].length + 1
export const needsHound = (id) => bands[id].some((b) => b.includes(F))

// Body, title, height, metal, weapon school. The five seal and ending
// guardians keep their original rigs, mechanics, doors and loot tables.
export const wardens = {
  1: ['dead', '送葬骑士', 'Pall Knight', 3.14, 0xffbb68, X],
  2: ['dead', '守蜡人', 'Wax Keeper', 3.06, 0xff973d, W],
  3: ['dead', '风琴猎手', 'Pipe Hunter', 3.04, 0x9ddfff, A],
  5: ['dead', '溺潮弩官', 'Drowned Bow', 3.1, 0x58ebcf, A],
  6: ['dead', '熔心铁匠', 'Ash Smith', 3.39, 0xff8040, H],
  7: ['dead', '断锁侯', 'Chain Baron', 3.27, 0x89bfff, X],
  9: ['dead', '引魂祭司', 'Soul Guide', 3.16, 0x71ffe3, W],
  10: ['dead', '称骨人', 'Bone Weigher', 3.43, 0xffdc73, H],
  12: ['dead', '铸渠监军', 'Slag Marshal', 3.34, 0xff693a, X],
  14: ['dead', '焚契修女', 'Oath Scribe', 3.24, 0xdb83ff, W],
  15: ['dead', '铁棘狱长', 'Briar Warden', 3.45, 0xe67a52, H],
}
export const captain = (id) => bosses[id] || wardens[id]
export const vitality = [
  0, 1240, 1630, 1750, 2480, 1680, 1870, 1930, 2840, 1950, 2140, 2440, 2210, 2750, 2230, 2400, 5080,
]
