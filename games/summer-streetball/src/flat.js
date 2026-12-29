import { base, ground, ink, milk } from './ground.js'

import { MID } from './match.js'

import { Sideline } from './sideline.js'

export class FlatCourt {
  constructor(canvas) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.framing = new Sideline()
    const image = (name) => {
      const i = new Image()
      i.src = base + name
      return i
    }
    this.roster = image('lineup.webp')
    this.bay = image('dawn.webp')
    this.floor = document.createElement('canvas')
    this.floor.width = 1350
    this.floor.height = 1980
    ground(this.floor.getContext('2d'), !1)
    this.ready = Promise.allSettled([this.roster.decode(), this.bay.decode()])
  }
  resize(w, h, insets) {
    const d = Math.min(devicePixelRatio || 1, 2)
    this.canvas.width = Math.round(w * d)
    this.canvas.height = Math.round(h * d)
    this.ctx.setTransform(d, 0, 0, d, 0, 0)
    this.framing.resize(w, h, insets)
  }
  draw(s, dt, t, reduced) {
    const c = this.ctx,
      f = this.framing
    f.update(s, dt, reduced)
    const { w, h } = f,
      at = (x, y, z) => f.project(x, y, z)
    c.fillStyle = '#284b62'
    c.fillRect(0, 0, w, h)
    const size = Math.max(1.22 * w, 1.82 * h)
    this.bay.naturalWidth && c.drawImage(this.bay, (w - size) / 2 - 0.008 * f.u * size, 0, size, size / 3)
    const line = (a, b, width, color) => {
      c.beginPath()
      c.moveTo(a.x, a.y)
      c.lineTo(b.x, b.y)
      c.lineWidth = width
      c.strokeStyle = color
      c.stroke()
    }
    const dot = (a, r, color) => {
      c.beginPath()
      c.arc(a.x, a.y, r, 0, 7)
      c.fillStyle = color
      c.fill()
    }
    const avatar = (p) => {
      const a = at(p.x, p.jump, p.z),
        l = Math.max(1, a.y - at(p.x, p.jump + 2.02, p.z).y)
      this.roster.naturalWidth &&
        c.drawImage(
          this.roster,
          (p.id % 3) * 96,
          p.id < 3 ? 0 : 150,
          96,
          150,
          a.x - 0.32 * l,
          a.y - l,
          0.64 * l,
          l,
        )
    }
    if (f.close) {
      avatar(s.players[s.goal.id])
      return
    }
    const l = at(-9.4, 0, 36),
      r = at(-9.4, 0, -16)
    c.fillStyle = '#285869'
    c.beginPath()
    c.moveTo(l.x, l.y)
    c.lineTo(r.x, r.y)
    c.lineTo(r.x, h)
    c.lineTo(l.x, h)
    c.fill()
    line(l, r, 4, ink)
    line(at(-9.4, 2, 36), at(-9.4, 2, -16), 2, ink)
    for (let i = -15; i < 34; i += 3) {
      line(at(-9.4, 0, i), at(-9.4, 2, i), 2, ink)
    }
    for (let i = 0; i < 30; i++) {
      for (let j = 0; j < 22; j++) {
        const x = 0.5 * i - 7.5,
          z = 2 * MID + 1.45 - j
        const a = at(x, 0, z),
          b = at(x + 0.5, 0, z),
          d = at(x, 0, z - 1)
        if (!(a.y > h + 100 || a.x > w + 100 || a.x < -180)) {
          c.save()
          c.transform((b.x - a.x) / 45, (b.y - a.y) / 45, (a.x - d.x) / 90, (a.y - d.y) / 90, d.x, d.y)
          c.drawImage(this.floor, 45 * i, 90 * (21 - j), 45, 90, 0, 0, 46, 91)
          c.restore()
        }
      }
    }
    for (const k of [-1, 1]) {
      const z = MID + MID * k,
        a = at(0, 3.05, z)
      line(at(0, 0, z + 1.9 * k), at(0, 3.2, z + 1.9 * k), 6, ink)
      line(at(0, 3.2, z + 1.9 * k), a, 5, ink)
      line(at(-1, 3.66, z + 0.43 * k), at(1, 3.66, z + 0.43 * k), 18, milk)
      line(at(0, 3.05, z - 0.35), at(0, 3.05, z + 0.35), 4, '#ff5b23')
    }
    for (const p of [...s.players].sort((a, b) => a.x - b.x)) {
      dot(at(p.x, 0, p.z), 10, p.id === s.local ? '#ffda35' : '#15365788')
      avatar(p)
    }
    dot(at(s.ball.x, s.ball.y, s.ball.z), 8, ink)
    dot(at(s.ball.x, s.ball.y, s.ball.z), 6, '#ff8a29')
  }
  dispose() {}
}

