import { X, Y } from './field.js'

export const palette = [
  ['#a55234', '#d9864b', '#743b32', '#f4ad60', '#60856a', '#ffe9b1'],
  ['#5780ae', '#c1e2ec', '#263e65', '#effaff', '#246574', '#efffff'],
  ['#302539', '#594353', '#1a1c32', '#96717b', '#ef5731', '#ffb251'],
  ['#19403b', '#649050', '#183335', '#a9b653', '#33975e', '#ffe597'],
  ['#25a9ae', '#f3d097', '#7b604e', '#ffedae', '#268864', '#fff6cc'],
]

export function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export const spanX = 64,
  spanY = 96

export function paint(t, variant, map) {
  const c = document.createElement('canvas')
  c.width = 1536
  c.height = 2304
  const g = c.getContext('2d'),
    r = random(37 + 101 * t + variant),
    [base, sand, dark, light, accent, sun] = palette[t]
  g.scale(c.width / 64, c.height / 96)
  g.translate(32, 48)
  g.fillStyle = base
  g.fillRect(-32, -48, 64, 96)
  function ellipse(x, y, w, h, color) {
    g.beginPath()
    g.ellipse(x, y, w, h, 0, 0, 6.29)
    g.fillStyle = color
    g.fill()
  }
  function line(points, width, color) {
    g.beginPath()
    for (const [x, y] of points) {
      g.lineTo(x, y)
    }
    g.lineWidth = width
    g.strokeStyle = color
    g.stroke()
  }
  function pad(x, y, w, h, color, rad = 0.28) {
    g.beginPath()
    g.roundRect(x, y, w, h, rad)
    g.fillStyle = color
    g.fill()
  }
  if (4 === t || 2 === t) {
    for (let i = 0; i < 4600; i++) {
      const x = 50 * r() - 25,
        y = 94 * r() - 47
      line(
        [
          [x, y],
          [x + 0.32, y + 0.12],
          [x + 0.66, y],
        ],
        0.04 + 0.09 * r(),
        4 === t ? '#b0fff43d' : '#ff4a1844',
      )
    }
  }
  function shore(ext, color) {
    g.beginPath()
    for (const s of [1, -1]) {
      for (let y = -Y; y <= Y; y += 0.25) {
        g.lineTo(s * (X + ext + 0.25 * r() + 0.15 * Math.cos(1.71 * y)), s * y)
      }
      for (let x = X; x >= -X; x -= 0.25) {
        g.lineTo(s * x, s * (Y + ext + 0.31 * r() + 0.18 * Math.cos(2 * x)))
      }
    }
    g.closePath()
    g.fillStyle = color
    g.fill()
  }
  if (4 === t) {
    shore(1.96, '#63d9cb')
    shore(1.18, '#c3fff6')
    shore(0.73, '#e9c88c')
  } else if (2 === t) {
    shore(2.45, '#c43019')
    shore(1.63, '#ff822a')
    shore(1, '#ffa83b')
    shore(0.67, dark)
  } else {
    shore(2.8, dark)
  }
  shore(0, sand)
  g.save()
  g.clip()
  for (let i = 0; i < 520; i++) {
    const x = 28 * r() - 14,
      y = 64 * r() - 32,
      w = 2.8 * r() + 0.2
    ellipse(x, y, w, w * (0.32 + 0.73 * r()), r() > 0.55 ? dark + '0c' : light + '18')
  }
  if (2 === t || 3 === t) {
    for (let y = -32; y <= 32; y++) {
      for (let x = -14; x <= 14; x++) {
        const j = x + (y % 2) * 0.38
        g.beginPath()
        for (const [a, b] of [
          [-0.47, -0.35],
          [-0.35, -0.48],
          [0.4, -0.48],
          [0.48, -0.37],
          [0.48, 0.45],
          [-0.41, 0.49],
        ]) {
          g.lineTo(j + a + 0.04 * r(), y + b + 0.04 * r())
        }
        g.closePath()
        g.fillStyle = r() > 0.5 ? '#fff7bf0d' : '#1f122719'
        g.fill()
        line(
          [
            [j - 0.43, y - 0.33],
            [j - 0.31, y - 0.47],
            [j + 0.38, y - 0.47],
          ],
          0.044,
          '#ffebb42e',
        )
        line(
          [
            [j - 0.49, y + 0.48],
            [j + 0.51, y + 0.48],
            [j + 0.51, y - 0.45],
          ],
          0.046,
          '#23182a44',
        )
      }
    }
  }
  for (const side of [1, -1]) {
    const trail = []
    for (let i = -32; i <= 32; i += 0.25) {
      trail.push([side * (4.5 + 3.9 * Math.sin(0.21 * i + 0.6 * variant)) + Math.sin(0.33 * i), i])
    }
    line(trail, 4.2, dark + '14')
    line(trail, 3.9, light + '29')
    line(trail, 2.8, sun + '12')
    for (let i = 0; i < 200; i++) {
      const [x, y] = trail[Math.floor(r() * trail.length)]
      ellipse(
        x + 3.4 * r() - 1.7,
        y,
        0.17 * r() + 0.045,
        0.12 * r() + 0.05,
        r() > 0.5 ? dark + '24' : light + '46',
      )
    }
  }
  if (!t) {
    const track = (y) => 3.95 * Math.cos(0.25 * y + 0.76 * variant) - 0.5
    for (let y = -32; y < 32; y += 0.59) {
      const x = track(y),
        d = 10 * (track(y + 0.1) - x)
      g.save()
      g.translate(x, y)
      g.rotate(-Math.atan(d))
      g.fillStyle = '#66362596'
      g.fillRect(-1.03, 0, 2.06, 0.2)
      g.fillStyle = '#ffd49482'
      g.fillRect(-1.03, 0, 2.06, 0.05)
      g.restore()
    }
    for (const side of [-1, 1]) {
      const path = []
      for (let y = -32; y < 32; y += 0.12) {
        path.push([track(y) + 0.64 * side * Math.hypot(1, 10 * (track(y + 0.1) - track(y))), y])
      }
      line(path, 0.15, '#623c36a1')
      line(path, 0.075, '#eed4a8bc')
    }
  }
  for (let i = 0; i < 9700; i++) {
    const x = 28 * r() - 14,
      y = 64 * r() - 32,
      w = 0.045 + r() ** 4 * 0.29
    ellipse(x, y, w, w * (0.22 + 0.6 * r()), r() > 0.45 ? dark + '25' : light + '53')
  }
  for (let i = 0; i < 780; i++) {
    const x = (r() < 0.5 ? -1 : 1) * (11 + 3 * r()),
      y = 64 * r() - 32
    1 === t &&
      i % 4 === 0 &&
      line(
        [
          [x, y],
          [x - 0.24, y + 0.4],
          [x + 0.22, y + 0.7],
        ],
        0.055,
        '#6893c05c',
      )
    ellipse(x, y, 0.14, 0.084, dark + '6a')
    ellipse(x, y - 0.04, 0.1, 0.07, light + 'd3')
  }
  for (const k of map.blocks) {
    const { l, t: z, w, h } = k
    if (4 === t || 1 === t) {
      const water = 4 === t
      for (let i = 0; i < 5; i++) {
        const x = k.x + (r() - 0.5) * w * 0.8,
          y = k.y + (r() - 0.5) * h * 0.8
        for (const [size, col] of [
          [1.42, water ? '#fff4c79e' : '#96c4d658'],
          [1.27, water ? '#8be8d693' : '#69afcd44'],
          [1.08, water ? '#29b8b175' : '#90e8ff78'],
        ]) {
          ellipse(x, y, size * (0.86 + 0.24 * w), size * (0.86 + 0.24 * h), col)
        }
        water ||
          line(
            [
              [x, y],
              [x - 0.88, y + 0.51],
              [x - 1.6, y + 0.73],
              [x - 1.81, y + 1.26],
            ],
            0.054,
            '#fff9e6ce',
          )
      }
    }
    for (const n of [0.88, 0.59, 0.32]) {
      pad(l - n + 0.17, z - n + 0.24, w + 2 * n, h + 2 * n, '#27142b13', 0.7)
    }
    pad(l + 0.32, z + 0.5, w + 0.36, h + 0.2, '#15162d47')
    pad(l - 0.06, z - 0.06, w + 0.12, h + 0.12, dark)
    pad(l + 0.06, z + 0.06, w - 0.12, h - 0.12, light)
    pad(l + 0.12, z + 0.22, w - 0.24, h - 0.55, accent)
    for (let i = 0; i < 21; i++) {
      const x = l + r() * w,
        y = z + (i % 2 ? h : 0) + 0.85 * r() - 0.35
      ellipse(x, y, 0.11, 0.1, dark + '8c')
      ellipse(x - 0.04, y - 0.05, 0.09, 0.068, light)
    }
  }
  g.restore()
  return c
}
