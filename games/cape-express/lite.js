import { warningIcon, warningSize } from './warning.js'

import { renderScale } from './resolution.mjs'

import { SPAN, GAUGE, center, section, impact } from './route.mjs'

import { paintSwitch } from './switch.mjs'

const skies = [
  ['#80c5ef', '#fff4d4', '#65bfca', '#a2e8d6', '#65959d'],
  ['#928ac7', '#ffd793', '#8d9aba', '#f8ae99', '#806c91'],
  ['#222c65', '#7b8abc', '#374d84', '#317e96', '#364468'],
]

export class LiteRailway {
  constructor(canvas) {
    this.ctx = canvas.getContext('2d', {
      alpha: !1,
    })
  }
  resize(safe) {
    const ctx = this.ctx
    this.w = Math.max(1, innerWidth)
    this.h = Math.max(1, innerHeight)
    this.cx = (this.w + (safe.left || 0) - (safe.right || 0)) / 2
    const ratio = renderScale(this.w, this.h, devicePixelRatio, 1)
    ctx.canvas.width = Math.ceil(this.w * ratio)
    ctx.canvas.height = Math.ceil(this.h * ratio)
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
  }
  bay(theme, s, time) {
    const { ctx, w, h } = this,
      [zenith, haze, far, near, hill] = skies[theme]
    const shore = 0.27 * h
    const gradient = ctx.createLinearGradient(0, 0, 0, h)
    gradient.addColorStop(0, zenith)
    gradient.addColorStop(0.269, haze)
    gradient.addColorStop(0.27, far)
    gradient.addColorStop(1, near)
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = 2 === theme ? '#fffde5' : '#fff9d7'
    ctx.beginPath()
    ctx.arc(0.7 * w, 0.62 * shore, 0.062 * Math.min(w, h), 0, 2 * Math.PI)
    ctx.fill()
    for (let i = 0; i < 2; i++) {
      ctx.fillStyle = hill
      ctx.globalAlpha = i ? 0.87 : 0.44
      ctx.beginPath()
      ctx.moveTo(0, shore)
      for (let x = 0; x <= w + 5; x += 5) {
        const a = 0.017 * x + 0.001 * s * (1 + i) + 2 * i
        ctx.lineTo(x, shore - (0.05 - 0.018 * i + 0.016 * Math.cos(a) + 0.012 * Math.sin(2.3 * a)) * h)
      }
      ctx.lineTo(w, shore)
      ctx.fill()
    }
    ctx.globalAlpha = 1
    const scroll = (0.055 * s) % (w + 20)
    for (let j = 0; j < 38; j++) {
      const x = (((j / 38 + 1) * (w + 20) - scroll) % (w + 20)) - 10
      const y = shore - h * (0.018 + 0.012 * Math.sin(5.7 * j) + (j % 3) * 0.009)
      const width = w / 39
      ctx.fillStyle = j % 4 ? '#fff0d59e' : hill
      ctx.fillRect(x, y, width, shore - y)
      ctx.fillStyle = 2 === theme ? '#ffe698' : '#587b9780'
      for (let row = y + 3; row < shore - 2; row += 5) {
        ctx.fillRect(x + 0.2 * width, row, 0.5 * width, 2)
      }
    }
    for (let j = 0; j < 100; j++) {
      const f = ((0.731 * j + 0.004 * s) % 1) ** 2,
        x = w * ((0.617 * j) % 1) + 4 * Math.sin(72 * j + time)
      ctx.fillStyle = Math.abs(x - 0.7 * w) < 0.08 * w ? '#ffe6ba99' : '#ffffff4a'
      ctx.fillRect(x, shore + (h - shore) * f, 6 + 20 * f, 1 + 2 * f)
    }
  }
  render(seed, s, laneAt, order, time) {
    const { ctx, w, h, cx } = this
    const i = Math.floor(s / SPAN),
      here = section(seed, i)
    this.bay(here.theme, s, time)
    const origin = center(seed, s),
      tangent = (center(seed, s + 8) - origin) / 8
    const focus = laneAt(s - 6),
      unit = 0.208 * Math.min(w, 0.64 * h)
    const project = (d, lane) => {
      const z = d - s,
        k = 50 / (z + 50)
      const bend = center(seed, d) - origin - z * tangent
      return [cx + (lane - focus + 3 * Math.tanh(bend / (3 * GAUGE))) * unit * k, h * (0.24 + 0.39 * k), unit * k]
    }
    const poly = (color, ...pts) => {
      ctx.fillStyle = color
      ctx.beginPath()
      for (const [x, y] of pts) {
        ctx.lineTo(x, y)
      }
      ctx.closePath()
      ctx.fill()
    }
    const line = (color, width, ...pts) => {
      ctx.strokeStyle = color
      ctx.lineWidth = width
      ctx.beginPath()
      for (const [x, y] of pts) {
        ctx.lineTo(x, y)
      }
      ctx.stroke()
    }
    const edge = ([x, y, u], side, rise = 0) => [x + side * u, y - rise * u]
    const band = (a, b, l, r, color, rise = 0) =>
      poly(color, edge(a, l, rise), edge(a, r, rise), edge(b, r, rise), edge(b, l, rise))
    const track = (a, b, bed) => {
      if (bed) {
        band(a, b, -0.47, 0.47, '#55798c', -0.09)
        band(a, b, -0.46, 0.46, '#b39285')
        line('#ebc4a1', 0.094 * a[2], edge(a, -0.39), edge(a, 0.39))
      }
      for (const x of [-0.22, 0.22]) {
        band(a, b, x - 0.036, x + 0.036, '#576579')
        band(a, b, x - 0.012, x + 0.015, '#fff3d7')
      }
    }
    const car = (d, lane, traffic) => {
      if (d < s - 29 || d > s + 245) {
        return
      }
      const a = project(d - 4.65, lane(d - 4.65)),
        b = project(d + 4.65, lane(d + 4.65))
      if (!traffic && d === s && order.warning) {
        const [x, y] = edge(b, 0, 0.43)
        const size = warningSize(h)
        ctx.drawImage(warningIcon(), x - size / 2, y - 1.1 * size, size, size)
      }
      if (!traffic && order.crash) {
        const hit = impact(order.crash, (s - d) / 9.8)
        const [x, y, u] = project(d, lane(d))
        ctx.save()
        ctx.translate(x + (hit.shove * u) / GAUGE, y - (hit.lift * u) / GAUGE)
        ctx.rotate(0.84 * hit.roll)
        ctx.translate(-x, -y)
      }
      const trim = traffic ? '#346695' : '#eb7952'
      band(a, b, -0.38, 0.38, '#37445a66')
      band(a, b, -0.345, 0.345, trim, 0.16)
      band(a, b, -0.345, 0.345, traffic ? '#a2d9e2' : '#fff1d4', 0.43)
      for (const x of [-0.31, 0.26]) {
        band(a, b, x, x + 0.05, trim, 0.43)
      }
      const near = project(d - 2.2, lane(d - 2.2)),
        far = project(d + 2.6, lane(d + 2.6))
      band(near, far, -0.18, 0.18, '#587289', 0.44)
      band(near, far, -0.12, -0.08, '#a7cbd6', 0.44)
      poly(trim, edge(a, -0.345, 0.43), edge(a, 0.345, 0.43), edge(a, 0.32, 0.06), edge(a, -0.32, 0.06))
      poly('#273d58', edge(a, -0.28, 0.38), edge(a, 0.28, 0.38), edge(a, 0.24, 0.22), edge(a, -0.24, 0.22))
      for (const x of [-0.24, 0.24]) {
        line('#fff4be', 0.04 * a[2], edge(a, x - 0.025, 0.14), edge(a, x + 0.025, 0.14))
      }
      !traffic && order.crash && ctx.restore()
    }
    for (let k = i + 2; k >= Math.max(0, i - 1); k--) {
      const q = section(seed, k),
        base = k * SPAN
      const lo = Math.max(s - 30, 0 === k ? -30 : base),
        hi = Math.min(s + 250, base + SPAN)
      if (!(hi <= lo)) {
        for (let lane = 0; lane < q.count; lane++) {
          const stop = !q.train && lane === q.blocked
          const limit = stop ? Math.min(base + q.barrier, hi) : hi
          for (let d = 4 * Math.ceil(limit / 4); d > lo; d -= 4) {
            track(project(Math.max(lo, d - 4), lane), project(Math.min(d, limit), lane), !0)
          }
          if (stop && base + q.barrier >= lo && base + q.barrier <= hi) {
            const a = project(base + q.barrier, lane)
            line('#bd3f43', 0.2 * a[2], edge(a, -0.4, 0.1), edge(a, 0.4, 0.1))
            line('#ffe6ba', 0.07 * a[2], edge(a, -0.37, 0.1), edge(a, 0.37, 0.1))
          }
          if (q.station && (0 === lane || lane === q.count - 1)) {
            const side = 0 === lane ? -1 : 1
            const a = project(Math.max(lo, base + 64), lane),
              b = project(base + 140, lane)
            base + 140 > lo && band(a, b, 0.47 * side, 0.88 * side, '#fae8c0')
          }
        }
        if (k === i && order.local < q.barrier + 5) {
          paintSwitch(order, 4.65, (a, l, r, b, m, n, color, alpha) => {
            if (!(Math.max(a, b) < order.local - 27)) {
              ctx.globalAlpha = alpha
              poly(
                '#' + color.toString(16).padStart(6, '0'),
                project(base + a, l),
                project(base + a, r),
                project(base + b, n),
                project(base + b, m),
              )
            }
          })
          ctx.globalAlpha = 1
        }
        if (k === i && q.train) {
          for (let j = 2; j >= 0; j--) {
            car(2 * base + 2 * q.barrier - s + 9.8 * j, () => q.blocked, !0)
          }
        }
      }
    }
    const mist = ctx.createLinearGradient(0, 0.27 * h, 0, 0.36 * h)
    mist.addColorStop(0, skies[here.theme][1])
    mist.addColorStop(0.41, skies[here.theme][2])
    mist.addColorStop(1, skies[here.theme][2] + '00')
    ctx.fillStyle = mist
    ctx.fillRect(0, 0.27 * h, w, 0.09 * h)
    for (let j = 0; j < 3; j++) {
      car(s - 9.8 * j, laneAt, !1)
    }
  }
}
