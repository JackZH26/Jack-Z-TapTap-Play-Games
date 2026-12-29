import { drawPulse } from './parade.js'

import {
  context,
  backdrop,
  oval,
  line,
  at,
  star,
  text,
  coin,
  hand,
  saucer,
  machine,
  hop,
  ripple,
  arrow,
  ink,
  cream,
  red,
  gold,
  ice,
} from './art.js'

import { ray, opened, gate, windowSize } from './physics.js'

const game = document.getElementById('game'),
  back = document.getElementById('back'),
  main = document.querySelector('main')

const reduce = matchMedia('(prefers-reduced-motion: reduce)')

let x0 = 0,
  y0 = 0,
  k = 1,
  dpr = 1

export function fit(level, safe) {
  const w = innerWidth,
    h = innerHeight,
    style = getComputedStyle(main)
  const inset = (key) =>
    Math.max(0, Number(safe[key]) || 0, parseFloat(style.getPropertyValue('--safe-' + key[0])) || 0)
  const top = inset('top'),
    bottom = inset('bottom'),
    left = inset('left'),
    right = inset('right')
  const W = Math.max(1, w - left - right),
    H = Math.max(1, h - top - bottom)
  const wide = W > H
  const buffer = wide ? 0 : 102,
    span = level.arcade ? 650 : 624
  k = Math.max(0.1, Math.min((W - (wide ? 194 : 0)) / 390, (H - buffer) / span))
  x0 = left + (W - 390 * k) / 2
  y0 = top + H / 2 - 360 * k
  const hudWidth = Math.min(W, wide ? 390 * k + 478 : Math.max(260, Math.min(550, 410 * k)))
  main.classList.toggle('wide', wide)
  main.style.setProperty('--rail', Math.max(80, (hudWidth - 390 * k) / 2 - 5) + 'px')
  Object.assign(main.style, {
    top: top + 'px',
    left: left + (W - hudWidth) / 2 + 'px',
    width: hudWidth + 'px',
    height: H + 'px',
  })
  dpr = Math.min(devicePixelRatio || 1, 2.5, 2100 / Math.max(w, h))
  for (const el of [back, game]) {
    el.width = Math.round(w * dpr)
    el.height = Math.round(h * dpr)
  }
  backdrop(back, back.width, back.height, x0 * dpr, y0 * dpr, k * dpr, level)
}

export const point = (x, y) => [(x - x0) / k, (y - y0) / k]

function dash(c, x, y, X, Y, col) {
  c.save()
  c.setLineDash([1, 11])
  line(x, y, X, Y, 6, ink)
  line(x, y, X, Y, 3.5, col)
  c.restore()
}

export function draw(s, ui) {
  const { level: l, flight: f } = s,
    p = l.ports
  const { time: t, fx, fxTime, drag, demo, ghost, aimAngle } = ui
  const c = context(game),
    live = reduce.matches ? 0 : t
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.clearRect(0, 0, game.width, game.height)
  c.setTransform(k * dpr, 0, 0, k * dpr, x0 * dpr, y0 * dpr)
  if (l.arcade) {
    return drawPulse(c, s, ui, reduce.matches)
  }
  const g = gate(s),
    [x, y] = p[s.at]
  for (const [id, [a, b, dir]] of Object.entries(p)) {
    const power = fx?.key === id && fxTime < 0.29 ? Math.sin((fxTime / 0.29) * Math.PI) : 0
    if ('T' === id) {
      saucer(a, b, 1 + 0.15 * power, opened(s), live)
      const keys = [...l.required]
      for (let n = 0; n < keys.length; n++) {
        const cx = a + 16 * (n - (keys.length - 1) / 2)
        star(cx, b + 32, 7.8, s.lamps.includes(keys[n]) ? gold : cream)
      }
      if (l.turnsRequiredAtExit) {
        for (let i = 0; i < l.turnsRequiredAtExit; i++) {
          oval(a + 13 * (i - (l.turnsRequiredAtExit - 1) / 2), b + 47, 5, 5, i < s.turns ? gold : ink, 1.5, cream)
        }
      }
    } else if ('S' !== id) {
      machine(id, a, b, dir, s.lamps.includes(id), id === s.at && !f, l.required.includes(id), live, power)
      power && 'turn' === fx.type && ripple(a, b, fxTime / 0.29, cream)
    }
  }
  if (l.id >= 4) {
    const beat = reduce.matches ? 0 : 5 * Math.max(0, 1 - fxTime / 0.6)
    for (const [X, Y, col] of [
      [65, 213, ice],
      [286, 211, gold],
      [314, 210, red],
    ]) {
      Math.abs(p.T[0] - X) > 42 && hop(X, Y, beat, col)
    }
  }
  if ('ready' === s.status) {
    const a = aimAngle
    if (null !== a) {
      const r = ray(s, s.at, Math.cos(a), Math.sin(a))
      const z = r.gates[0]?.d || r.end
      const X = x + r.u * z,
        Y = y + r.v * z,
        clr = r.gates.length ? cream : red
      dash(c, x, y, X, Y, clr)
      oval(X, Y, 23, 23, null, 4, ink)
      oval(X, Y, 23, 23, null, 2.2, clr)
    } else if (1 === l.id) {
      dash(c, x, y - 38, x, y - 90, cream)
      arrow(x, y - 85 + 4 * Math.sin(4 * live), '↑', 0.8, cream)
    }
    if ('S' === s.at) {
      hand(x, y, live, drag?.length || 0, a ?? -Math.PI / 2)
    } else {
      const len = drag?.length || 0
      const px = x - len * Math.cos(a || 0),
        py = y - len * Math.sin(a || 0)
      line(x, y, px, py, 9, ink)
      line(x, y, px, py, 5, cream)
      oval(px, py, 22 + Math.sin(4 * live), 22, red, 2)
      coin(px, py - 2, 1.12, live)
    }
    if (!drag && 1 !== l.id) {
      const off = 3 * Math.sin(4 * live)
      for (const side of [-1, 1]) {
        arrow(x + (34 + off) * side, y, side < 0 ? '→' : '←', 0.6, cream)
      }
    }
  }
  if (f) {
    const next = f.gates[0]
    if (next && s.lamps.includes(next.key) && !f.used.includes(next.key) && next.d - f.t < 135) {
      const R = 25 + 0.29 * Math.max(0, next.d - f.t - windowSize(s))
      oval(next.px, next.py, R, R, null, 7, ink)
      oval(next.px, next.py, R, R, null, 4, g ? cream : gold)
      if (g) {
        const dir = p[g.key][2]
        at(
          g.px,
          g.py,
          1,
          {
            '→': 0,
            '↑': -Math.PI / 2,
            '←': Math.PI,
            '↓': Math.PI / 2,
          }[dir],
          () => arrow(42, 0, '→', 0.82, cream),
        )
      }
    }
    const d = Math.min(f.t, 38)
    line(f.x - d * f.u, f.y - d * f.v, f.x, f.y, 7, ink)
    line(f.x - d * f.u, f.y - d * f.v, f.x, f.y, 4, cream)
    coin(f.x, f.y, 1.08, live)
  }
  if (fx?.key && fxTime < 0.42) {
    const [a, b] = p[fx.key]
    for (let i = 0; i < 8; i++) {
      const q = 2.4 * i,
        r = 26 + 84 * fxTime
      star(a + Math.cos(q) * r, b + Math.sin(q) * r, 7 * (1 - fxTime / 0.42), i % 2 ? cream : gold, q + t)
    }
    'turn' === fx.type && text('×' + s.turns, a + 32, b - 35 - 34 * fxTime, 24, gold, 66, 4)
    'win' === fx.type && coin(a, b, Math.max(0, 1 - 2.6 * fxTime))
  }
  if ('miss' === fx?.type && fxTime < 0.63 && s.track.length) {
    const [a, b] = s.track.at(-1)
    line(a - 9, b - 9, a + 9, b + 9, 6, cream)
    line(a - 9, b + 9, a + 9, b - 9, 6, cream)
  }
  if (demo && ghost) {
    oval(ghost.x, ghost.y, 16, 16, '#ffffff99', 2, cream)
    oval(ghost.x, ghost.y, 8, 8, cream, 1.5)
  }
}
