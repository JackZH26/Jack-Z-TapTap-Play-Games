import { random } from './mountains.js'

const { sin, cos, PI } = Math

const tau = 2 * PI

const seed = random(811)

const grains = Array.from(
  {
    length: 410,
  },
  (_, i) => ({
    u: seed(),
    v: seed(),
    depth: ((i % 5) + seed()) / 5,
    phase: seed() * tau,
    spin: seed() - 0.5,
    pace: 0.76 + 0.46 * seed(),
  }),
)

const wrap = (f) => f - Math.floor(f)

const colors = [
  ['#ffda61', '#eb630d'],
  ['#ff6c29', '#912716'],
  ['#e74721', '#821a12'],
  ['#fd8c31', '#c64110'],
]

function tile(paint) {
  const image = document.createElement('canvas')
  image.width = image.height = 64
  const c = image.getContext('2d')
  c.translate(32, 32)
  paint(c)
  return image
}

function makeLeaves() {
  const leaf = new Path2D(
    'M0 -30 L5 -19 L10 -22 L8 -6 L15 -14 L16 -9 L27 -11 L24 -2 L29 0 L14 11 L17 16 L2 14 L0 26 L-2 26 L-1 14 L-17 16 L-14 11 L-29 0 L-24 -2 L-27 -11 L-16 -9 L-15 -14 L-8 -6 L-10 -22 L-5 -19 Z',
  )
  return colors.map(([warm, dark]) =>
    tile((c) => {
      const grade = c.createLinearGradient(-9, -19, 9, 20)
      grade.addColorStop(0, warm)
      grade.addColorStop(1, dark)
      c.fillStyle = grade
      c.fill(leaf)
      c.clip(leaf)
      c.fillStyle = '#ffe88648'
      c.fillRect(-32, -32, 32, 64)
      c.lineWidth = 1.4
      c.strokeStyle = '#ffdf8aab'
      c.stroke(new Path2D('M0 27 L0 -28 M0 10 L24 -8 M0 10 L-24 -8 M0 3 L15 -11 M0 3 L-15 -11'))
    }),
  )
}

function makeSnow() {
  return [0.24, 0.56, 0.85].map((focus) =>
    tile((c) => {
      const haze = c.createRadialGradient(0, 0, 0, 0, 0, 32)
      haze.addColorStop(0, '#ffffff')
      haze.addColorStop(0.54 * focus, '#f1f8ffd0')
      haze.addColorStop(focus, '#e6f3ff70')
      haze.addColorStop(1, '#cbe9ff00')
      c.fillStyle = haze
      c.fillRect(-32, -32, 64, 64)
    }),
  )
}

function veil(c, A, s, t, zoom) {
  const warm = 2 === s || 3 === s
  const spread = Math.hypot(A.w, A.h)
  const x = A.x + A.w * (0.14 + 0.036 * sin(0.22 * t)),
    y = A.y + 0.08 * A.h
  const g = c.createRadialGradient(x, y, 0, x, y, 0.55 * spread)
  const tint = warm ? '#ffe4ae' : '#c9dced'
  g.addColorStop(0, tint + (1 === s ? '50' : '36'))
  g.addColorStop(0.5, tint + '0d')
  g.addColorStop(1, tint + '00')
  c.fillStyle = g
  c.fillRect(A.x, A.y, A.w, A.h)
  if (warm && !(zoom > 1.3)) {
    c.save()
    c.translate(x, y)
    c.globalCompositeOperation = 'screen'
    c.rotate(0.026 * sin(0.44 * t) - 0.48)
    for (let j = 0; j < 5; j++) {
      const h = spread * (0.46 + 0.05 * sin(0.2 * t + j))
      c.rotate(-0.11 - 0.025 * cos(j))
      const fog = c.createLinearGradient(0, 0, 0, h)
      fog.addColorStop(0, '#ffdf9e0e')
      fog.addColorStop(0.42, '#ffdf9e07')
      fog.addColorStop(1, '#ffe4aa00')
      c.fillStyle = fog
      c.beginPath()
      c.moveTo(-8, 0)
      c.lineTo(-0.06 * h, h)
      c.lineTo(0.085 * h, h)
      c.lineTo(6, 0)
      c.fill()
    }
    c.restore()
  }
}

let leaves, flakes

function spring(c, A, t, count) {
  const w = A.w + 44,
    h = A.h + 48
  c.lineCap = 'round'
  for (let band = 0; band < 3; band++) {
    c.strokeStyle = ['#cfedff50', '#d7f1ff78', '#f2fbffb0'][band]
    c.lineWidth = 0.48 + 0.24 * band
    c.beginPath()
    for (let i = band; i < count; i += 3) {
      const { u, v, pace, phase } = grains[i]
      const speed = (275 + 154 * band) * pace
      const y = A.y - 24 + wrap(v + (t * speed) / h) * h
      const x = A.x - 22 + wrap(u - (t * speed * 0.115 + 6 * sin(1.16 * t + phase)) / w) * w
      const length = (7 + 6 * band) * pace
      c.moveTo(x, y)
      c.lineTo(x - 0.115 * length, y + length)
    }
    c.stroke()
  }
  for (let i = 0; i < count / 14; i++) {
    const { u, v, pace } = grains[i]
    const time = t * pace + v,
      f = wrap(time)
    if (f > 0.51) {
      continue
    }
    const round = Math.floor(time)
    const x = A.x + wrap(u + 0.382 * round) * A.w
    const y = A.y + (0.44 + 0.41 * wrap(v + 0.618 * round)) * A.h
    const r = 1 + 14 * f
    c.lineWidth = 0.87
    c.strokeStyle = '#d1f2ff'
    c.globalAlpha = 0.66 * (1 - f / 0.51)
    c.beginPath()
    c.ellipse(x, y, r, 0.37 * r, 0, 0, tau)
    c.stroke()
  }
}

export function weather(c, A, s, t, low, zoom) {
  const density = Math.min(1.85, Math.max(0.76, Math.sqrt((A.w * A.h) / 337000)))
  const count = Math.round([201, 189, 77, 82][s] * density * (low ? 0.33 : 1))
  c.save()
  veil(c, A, s, t, zoom)
  if (1 === s) {
    spring(c, A, t, count)
    c.restore()
    return
  }
  ;(0 !== s && 2 !== s) || (flakes ??= makeSnow())
  3 === s && (leaves ??= makeLeaves())
  const w = A.w + 116,
    h = A.h + 86
  const breeze = 12 * sin(0.61 * t) + 7 * sin(1.02 * t)
  for (let i = 0; i < count; i++) {
    const { u, v, depth: d, phase, spin, pace } = grains[i]
    const fall = pace * (3 === s ? 36 + 66 * d : 0 === s ? 24 + 67 * d : 10 + 19 * d)
    const wave = t * pace + phase
    const x = A.x - 58 + w * wrap(u + (t * (8 + 15 * d)) / w) + d * breeze + (3 === s ? 20 : 9) * sin(1.37 * wave)
    const y = A.y - 43 + h * wrap(v + (t * fall) / h) + (3 === s ? 7 : 4) * sin(2 * wave)
    const dist = Math.hypot(x - A.x - 0.5 * A.w, y - A.y - 0.5 * A.h) / Math.min(A.w, A.h)
    const clarity = Math.min(1, 0.22 + dist * (zoom > 1.2 ? 2.1 : 3.85))
    c.globalAlpha = (0.61 + 0.37 * d) * clarity
    if (2 === s) {
      const radius = 0.6 + 3 * d * d
      c.globalAlpha *= 0.44 + 0.37 * sin(phase + 2 * t)
      c.drawImage(flakes[1], x - radius, y - radius, 2 * radius, 2 * radius)
    } else if (3 === s) {
      const size = 5 + 21 * d * d * d
      c.save()
      c.translate(x, y)
      c.rotate(phase + spin * t * 2.7 + 0.93 * sin(wave))
      const fold = cos(1.76 * wave)
      c.globalAlpha *= 0.61 + 0.37 * fold * fold
      c.transform(0.15 + 0.85 * Math.abs(fold), 0.24 * sin(1.32 * wave), 0, 1, 0, 0)
      c.drawImage(leaves[d > 0.87 && i % 2 ? 0 : i % 4], 0.5 * -size, 0.5 * -size, size, size)
      c.restore()
    } else {
      const size = 2.7 + 8.1 * d * d + (d > 0.946 ? 10 : 0)
      d > 0.946 && (c.globalAlpha *= 0.38)
      c.drawImage(flakes[d > 0.946 ? 1 : d > 0.66 ? 0 : 2], x - 0.5 * size, y - 0.5 * size, size, size)
    }
  }
  c.restore()
}
