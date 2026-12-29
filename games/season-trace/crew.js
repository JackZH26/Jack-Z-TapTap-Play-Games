import * as T from './vendor/three.module.js'

export const cuts = [
  [1, 0.93, 0.24, 'fedora', 'smoke', '#171c26', '#384155', '#832032'],
  [0.18, 0, 0.86, 'ivory', 'jade', '#eee5ca', '#4e4038', '#214a58'],
  [1.13, 1, 0.72, 'flat', 'none', '#245742', '#142421', '#ecbb72'],
  [0.74, 0.58, 0.04, 'slick', 'blue', '#174984', '#101e35', '#78bbd8'],
  [0.08, 0, 0.38, 'wide', 'cat', '#cf8b22', '#241e25', '#853520'],
  [0.03, 0, 0.74, 'bob', 'plum', '#683976', '#271d36', '#bc7d96'],
  [1.22, 0.97, 0.26, 'brown', 'amber', '#543427', '#2f2323', '#c38241'],
  [0.66, 0.3, 0.01, 'orange', 'visor', '#be491d', '#281b1b', '#963921'],
  [0.02, 0, 0.02, 'bob', 'cat', '#b34a70', '#331e31', '#edbabc'],
  [1.26, 1, 0.8, 'fedora', 'none', '#1d2024', '#393640', '#deb672'],
  [0.33, 0, 0.15, 'flat', 'jade', '#107b79', '#102d35', '#48ab9d'],
  [0.87, 0.76, 0.95, 'slick', 'smoke', '#656971', '#222934', '#c6cbce'],
]

const { sin, cos, PI, abs, pow } = Math

function sweep(rows, shape, gap = 0) {
  const p = [],
    uv = [],
    ix = [],
    n = 40
  rows.forEach(([y, w, d, z = 0], j) => {
    for (let i = 0; i <= n; i++) {
      const u = i / n,
        angle = gap + u * (2 * PI - 2 * gap)
      const x = sin(angle),
        f = cos(angle)
      p.push(...shape(x * w, y, z + d * f, x, f, j))
      uv.push(u, j / (rows.length - 1))
      if (i < n && j) {
        const a = 41 * (j - 1) + i
        ix.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1)
      }
    }
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3))
  g.setAttribute('uv', new T.BufferAttribute(new Float32Array(uv), 2))
  g.setIndex(ix)
  g.computeVertexNormals()
  return g
}

export const tailoring = {
  brim: sweep(
    [
      [-0.004, 0.061, 0.076],
      [-0.004, 0.112, 0.134],
      [-0.002, 0.115, 0.137],
      [0.002, 0.114, 0.136],
      [0.003, 0.067, 0.085],
    ],
    (x, y, z, s, c) => [x, y + 0.81 * x * x - 0.01 * c - 0.003 * s, z - 0.013],
  ),
  felt: sweep(
    [
      [0, 0.075, 0.091],
      [0.009, 0.076, 0.092],
      [0.055, 0.07, 0.084],
      [0.07, 0.067, 0.08],
      [0.075, 0.06, 0.075],
      [0.063, 0.043, 0.065],
      [0.059, 0.001, 0.001],
    ],
    (x, y, z, s, c) => [x * (1 - 2.2 * y * Math.max(0, c)), y - 0.006 * c, z - 0.014],
  ),
  lapel: sweep(
    [
      [0.565, 0.005, 0.003, 0.079],
      [0.68, 0.022, 0.006, 0.078],
      [0.747, 0.028, 0.006, 0.067],
      [0.766, 0.012, 0.004, 0.055],
      [0.775, 0.029, 0.005, 0.046],
      [0.807, 0.019, 0.006, 0.036],
      [0.821, 0.007, 0.004, 0.028],
    ],
    (x, y, z) => [x + 0.013 + 0.23 * (y - 0.565), y, z - 0.29 * x],
  ),
  skirt: sweep(
    [
      [0.56, 0.103, 0.082],
      [0.494, 0.124, 0.093],
      [0.387, 0.133, 0.11, -0.008],
      [0.308, 0.151, 0.144, -0.016],
      [0.303, 0.152, 0.145, -0.017],
    ],
    (x, y, z, s, c) => [x + 0.003 * sin(19 * c), y + 0.051 * c, z + 0.008 * cos(18 * s) * (2 - 3 * y)],
    0.81,
  ),
  shades: sweep(
    [
      [-0.017, 0.008, 0.004],
      [-0.014, 0.021, 0.005],
      [-0.002, 0.027, 0.006],
      [0.012, 0.03, 0.005],
      [0.014, 0.026, 0.004],
      [0.015, 0.001, 0.001],
    ],
    (x, y, z) => [x, y + 0.18 * x, z - 0.18 * x],
  ),
  chain: sweep(
    Array.from(
      {
        length: 8,
      },
      (_, i) => [(i * PI) / 4, 0.0035, 0.0035],
    ),
    (x, y, z, s, c) => [
      0.076 * s + x * cos(y),
      0.777 - 0.091 * pow(Math.max(0, c), 2) + x * sin(y),
      0.083 * c + z + 0.008,
    ],
  ),
}

const brass = '#d9a552'

const lenses = {
  smoke: '#151825',
  blue: '#152d46',
  amber: '#4d2a15',
  jade: '#0c2f31',
  cat: '#391824',
  plum: '#291428',
}

export function dressCrew(a, part, flow) {
  const k = a.kind
  const [build, , , hat, lens, cloth, trim, lining] = cuts[k]
  const scale = 1 + 0.12 * build
  const box = (...args) => part('box', ...args)
  const ball = (...args) => part('orb', ...args)
  const metal = (...args) => part('gold', ...args)
  const head = (...args) => part('knit', ...args)
  const long = [0, 1, 2, 4, 6, 8, 9, 11].includes(k)
  if (long) {
    const tail = 1 + 0.012 * flow
    part(
      'skirt',
      a.mask || cloth,
      0,
      0.552 * (1 - tail),
      -0.011,
      1 + 0.083 * build,
      tail,
      1.03,
      -0.022 * flow,
      0.07 * flow,
      0.055 * flow - 0.1,
      0,
    )
  }
  if (5 !== k) {
    for (const s of [-1, 1]) {
      part('lapel', trim, 0, 0, 0.006, s * scale, 1, 1, 0, 0, 0, 1)
      for (let j = 0; j < 3; j++) {
        const y = 0.509 + 0.048 * j
        metal(brass, 0.039 * s, y, 0.071 + 0.005 * j, 0.015, 0.015, 0.009, 0, 0, 0, 1)
      }
      if (0 !== k) {
        box(trim, 0.057 * s, 0.802, -0.019, 0.045, 0.079, 0.119, 0.21 * -s, 0.15 * s, -0.13, 1)
        box(lining, 0.075 * s, 0.802, -0.019, 0.008, 0.063, 0.116, 0.21 * -s, 0.15 * s, -0.13, 1)
      }
    }
    if ([2, 3, 4, 7, 10, 11].includes(k)) {
      part('chain', brass, 0, 0, 0.004, 1, 1, 1, 0, 0, 0, 1)
      metal('#ffe4a1', 0, 0.679, 0.098, 0.036, 0.044, 0.011, 0, 0, 0, 1)
      ball('#110f14', 0, 0.679, 0.104, 0.021, 0.027, 0.006, 0, 0, 0, 1)
    }
    if (8 !== k) {
      box(trim, -0.076, 0.694, 0.057, 0.053, 0.015, 0.012, 0.12, -0.24, 0, 1)
      box(lining, -0.075, 0.707, 0.055, 0.038, 0.021, 0.009, 0.29, -0.28, 0, 1)
    }
  }
  for (const s of [-1, 1]) {
    box(brass, 0.054 + 0.008 * s, 0.743, 0.084, 0.021, 0.009, 0.005, 0.58 * s, 0, 0, 1)
  }
  metal('#ffe4a1', 0.054, 0.74, 0.088, 0.009, 0.018, 0.006, 0, 0, 0, 1)
  for (const s of [-1, 1]) {
    const ix = s < 0 ? 4 : 10
    part('tube', '#110f14', 0.169 * s, 0.518, -0.006, 0.055, 0.025, 0.053, 0.15 * s, 0, -0.26, ix)
    part('tube', brass, 0.169 * s, 0.524, -0.007, 0.056, 0.006, 0.055, 0.15 * s, 0, -0.26, ix)
    s < 0 && metal('#ffe4a1', -0.18, 0.519, 0.016, 0.032, 0.033, 0.015, 0, 0, 0, ix)
  }
  const top =
    'ivory' === hat
      ? '#fbefd5'
      : 'brown' === hat
        ? '#723d24'
        : 'orange' === hat
          ? a.mask || '#e7651c'
          : 'wide' === hat
            ? '#251f22'
            : trim
  const brim = 'wide' === hat ? 1.14 : 'ivory' === hat ? 0.91 : 1
  if (['fedora', 'ivory', 'wide', 'brown'].includes(hat)) {
    const color = 'fedora' === hat ? cloth : top
    part('brim', color, 0, 0.953, 0, brim, 1, brim, 0, 0, 0, 2)
    part('felt', color, 0, 0.953, 0, 1, 1, 1, 0, 0, 0, 2)
    part('tube', 1 === k ? '#a88e63' : lining, 0, 0.967, -0.014, 0.153, 0.018, 0.186, 0, 0, 0, 2)
    box(brass, -0.069, 0.969, 0.022, 0.009, 0.016, 0.018, 0, -0.43, 0, 2)
  } else if ('flat' === hat || 'orange' === hat) {
    head(top, 0, 0.967, -0.006, 0.153, 0.089, 0.189, 0, 0, 0.19, 2)
    ball('#110f14', 0, 0.947, 0.054, 0.154, 0.011, 0.109, 0, 0, 0.08, 2)
    part('tube', top, 0, 0.952, -0.01, 0.147, 0.018, 0.171, 0, 0, 0, 2)
  } else if ('bob' === hat) {
    for (const s of [-1, 1]) {
      head(8 === k ? '#461e28' : '#383044', 0.05 * s, 0.922, -0.029, 0.042, 0.16, 0.115, 0.064 * s, 0, -0.06, 2)
      part('ring', brass, 0.06 * s, 0.875, 0.016, 0.031, 0.043, 0.026, 0, 0.36 * s, 0, 2)
    }
  } else {
    head(11 === k ? '#595963' : '#241d1b', 0, 0.966, -0.019, 0.122, 0.093, 0.158, 0, 0, -0.24, 2)
  }
  if (build > 0.7) {
    for (const s of [-1, 1]) {
      head(9 === k ? '#554943' : '#312321', 0.049 * s, 0.897, 0.009, 0.013, 0.054, 0.023, 0.15 * -s, 0, -0.11, 2)
    }
  }
  if ('none' === lens || 'visor' === lens) {
    return
  }
  const rim = 3 === k || 11 === k ? '#abaeb7' : brass
  for (const s of [-1, 1]) {
    const x = 0.031 * s,
      y = 0.915,
      z = 0.066
    const wing = 'cat' === lens ? 1.2 : 'blue' === lens ? 0.66 : 'amber' === lens ? 0.78 : 0.9
    part('shades', rim, x, y, z, 1.09 * s, 1.14 * wing, 1, 0, 0, 0, 2)
    part('shades', lenses[lens], x, y, z + 0.003, 1.008 * s, wing, 1, 0, 0, 0, 2)
    box(rim, 0.056 * s, y + 0.004, 0.027, 0.004, 0.004, 0.071, 0.04, 0, -0.04, 2)
    ball('#57545a', x - 0.008 * s, y + 0.005, z + 0.009, 0.023, 0.0018, 0.003, 0.065 * -s, 0, 0, 2)
    metal('#ffe4a1', 0.056 * s, y + 0.005, z + 0.003, 0.005, 0.005, 0.005, 0, 0, 0, 2)
  }
  box(rim, 0, 0.919, 0.072, 0.017, 0.004, 0.004, 0, 0, 0, 2)
}
