import { tr } from './language.js'

export const stages = [
  {
    key: 'canyon',
    size: 544,
    par: 17.8,
    gold: 17.5,
    grip: 1,
    color: '#ff9359',
    cans: [
      [38, -1.4],
      [142, -2.2],
      [350, 1.8],
    ],
    bends: [
      [29, 103, 0.64],
      [126, 204, -0.76],
      [230, 320, -2.4],
      [351, 407, 0.7],
      [463, 538, 1.12],
    ],
    test: (m) => m.passes >= 1,
    live: (m) =>
      tr('passes', {
        n: m.passes,
      }),
  },
  {
    key: 'dunes',
    size: 480,
    par: 15.8,
    gold: 15.3,
    grip: 0.94,
    color: '#ffca5a',
    island: 204,
    side: -1,
    cans: [
      [41, -1.4],
      [139, -2.6],
      [344, 2.5],
    ],
    bends: [
      [12, 97, 1.28],
      [123, 189, -0.74],
      [263, 361, -1.57],
      [379, 458, 0.89],
    ],
    test: (m) => -1 === m.side && !m.hits,
    live: (m) =>
      1 === m.side
        ? tr('missedLeft')
        : m.hits
          ? tr('crashes', {
              n: m.hits,
            })
          : tr('takeLeft'),
  },
  {
    key: 'marsh',
    size: 480,
    par: 17,
    gold: 16.9,
    grip: 0.97,
    color: '#a4d287',
    cans: [
      [39, -1.4],
      [155, -3.7],
      [347, -2.8],
    ],
    bends: [
      [10, 82, 1.13],
      [102, 200, -1.47],
      [223, 300, -0.66],
      [319, 435, 1.94],
    ],
    test: (m) => m.deep <= 105,
    live: (m) =>
      tr('water', {
        n: Math.ceil(m.deep),
      }),
  },
  {
    key: 'maple',
    size: 480,
    par: 15.6,
    gold: 15.35,
    grip: 1.19,
    color: '#ff755f',
    island: 212,
    cans: [
      [38, -0.45],
      [134, 2.6],
      [352, -1.8],
    ],
    bends: [
      [6, 104, -1.54],
      [128, 195, 0.59],
      [264, 362, 1.77],
      [378, 456, -0.92],
    ],
    test: (m) => m.longest >= 30,
    live: (m) =>
      tr('chain', {
        n: Math.floor(m.longest),
      }),
  },
  {
    key: 'snow',
    size: 512,
    par: 17.5,
    gold: 17.2,
    grip: 0.81,
    color: '#b7dcff',
    cans: [
      [40, -1.4],
      [152, 2.4],
      [367, -2.2],
    ],
    bends: [
      [32, 118, -1.29],
      [136, 232, 1.58],
      [262, 356, -1.77],
      [366, 451, 1.21],
    ],
    test: (m) => !m.hits,
    live: (m) =>
      m.hits
        ? tr('crashes', {
            n: m.hits,
          })
        : tr('noCrashes'),
  },
  {
    key: 'rain',
    size: 480,
    par: 16.4,
    gold: 16.15,
    grip: 0.905,
    color: '#73dbff',
    cans: [
      [37, -1.4],
      [149, -2.4],
      [334, 2.5],
    ],
    bends: [
      [19, 104, -1.31],
      [122, 200, 1.18],
      [228, 330, 1.91],
      [350, 438, -1.54],
    ],
    test: (m) => m.edge <= 12,
    live: (m) =>
      tr('edge', {
        n: Math.ceil(m.edge),
      }),
  },
  {
    key: 'coast',
    size: 480,
    par: 15.0,
    gold: 15,
    grip: 1.16,
    color: '#54e4d8',
    cans: [
      [42, -1.4],
      [156, 2.8],
      [337, -2.6],
    ],
    bends: [
      [16, 92, -0.83],
      [104, 225, 1.64],
      [252, 331, -1.23],
      [358, 446, 0.71],
    ],
    targets: [
      [108, -2.5],
      [240, 2.5],
      [392, -2.5],
    ],
    test: (m) => 3 === m.marks,
    live: (m) =>
      tr('blue', {
        n: m.marks,
      }),
  },
  {
    key: 'lava',
    size: 480,
    par: 15.8,
    gold: 15.8,
    grip: 1.01,
    color: '#ff6c3d',
    cans: [
      [40, -1.4],
      [144, 2.5],
      [367, -2.1],
    ],
    bends: [
      [18, 89, 0.82],
      [118, 213, -1.93],
      [242, 315, 1.24],
      [331, 460, -1.6],
    ],
    targets: [
      [86, 2.3],
      [200, -2.3],
      [318, 2.3],
      [411, -2.3],
    ],
    test: (m) => !m.hot && !m.hits,
    live: (m) =>
      m.hits
        ? tr('crashes', {
            n: m.hits,
          })
        : tr('lava', {
            n: m.hot,
          }),
  },
  {
    key: 'sakura',
    size: 512,
    par: 17.2,
    gold: 17,
    grip: 1.11,
    color: '#ffa3ce',
    cans: [
      [39, -1.4],
      [152, -2.5],
      [353, 2.2],
    ],
    bends: [
      [20, 133, -2.07],
      [149, 260, 1.9],
      [281, 353, -1.44],
      [373, 486, 1.86],
    ],
    test: (m) => m.drift >= 80,
    live: (m) =>
      tr('total', {
        n: Math.floor(m.drift),
      }),
  },
  {
    key: 'port',
    size: 480,
    par: 15,
    gold: 15,
    grip: 1.18,
    color: '#ab9bff',
    cans: [
      [35, -1.4],
      [127, -2.6],
      [353, 2.7],
    ],
    bends: [
      [31, 100, 1.11],
      [128, 194, -1.29],
      [226, 310, 0.95],
      [340, 449, -1.32],
    ],
    targets: [
      [62, 2.5],
      [180, -2.5],
      [292, 2.5],
      [405, -2.5],
    ],
    test: (m) => m.marks >= 3,
    live: (m) =>
      tr('pads', {
        n: m.marks,
      }),
  },
]

export const paints = [
  {
    at: 0,
    key: 'orange',
    color: 0xfa5814,
  },
  {
    at: 6,
    key: 'tide',
    color: 0x21dfd3,
  },
  {
    at: 15,
    key: 'cherry',
    color: 0xff5893,
  },
  {
    at: 24,
    key: 'violet',
    color: 0x9372ff,
  },
  {
    at: 30,
    key: 'sun',
    color: 0xffcb31,
  },
]

export function shuffle(previous = [], rng = Math.random) {
  const bag = stages.map((_, i) => i),
    order = []
  for (let i = 0; i < 6; i++) {
    const pool = i ? bag : bag.filter((id) => id !== previous[0])
    const id = pool[Math.floor(rng() * pool.length)]
    order.push(id)
    bag.splice(bag.indexOf(id), 1)
  }
  return order
}

export function metrics() {
  return {
    hits: 0,
    passes: 0,
    longest: 0,
    drift: 0,
    deep: 0,
    edge: 0,
    side: 0,
    marks: 0,
    hot: 0,
  }
}

export function goldGap(stage, seconds) {
  return Math.max(0, Math.ceil(100 * (seconds - (stage.gold + 1e-7)))) / 100
}

export function grade(stage, m, seconds) {
  return 1 + Number(stage.test(m)) * (1 + Number(!m.hits && 0 === goldGap(stage, seconds)))
}

export const stars = (n) => '★'.repeat(n) + '☆'.repeat(3 - n)

export const total = (book) => stages.reduce((s, t) => s + (book[t.key]?.stars || 0), 0)

export function podium(count) {
  return [
    [tr('bronze'), Math.ceil((8 * count) / 6)],
    [tr('silver'), 2 * count],
    [tr('gold'), Math.ceil((16 * count) / 6)],
  ]
}
