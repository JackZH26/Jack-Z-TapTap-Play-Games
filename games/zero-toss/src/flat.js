import * as T from '../vendor/three.module.min.js'

import { side, clamp, teamOf } from './match.js'

import { overlays } from './court.js'

import { CourtCamera } from './court-camera.js'

import { BALL_RADIUS, FLIGHT_TINT, trackingRadius, makePath, flightPath } from './ball-effects.js'

export class FlatCourt {
  constructor(canvas) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.framing = new CourtCamera()
    this.camera = this.framing.camera
    this.path = makePath()
    this.origin = new T.Vector3()
    this.held = new T.Vector3()
    this.sky = new Image()
    this.shore = new Image()
    this.roster = new Image()
    this.ready = new Promise((resolve) => {
      this.roster.onload = this.roster.onerror = () => {
        resolve()
        this.sky.src = './assets/summer/bay.webp'
        this.shore.src = './assets/summer/shore.webp'
      }
      this.roster.src = './assets/summer/roster.webp'
    })
  }
  resize(w, h, insets) {
    this.w = w
    this.h = h
    this.framing.resize(w, h, insets)
    const d = Math.min(devicePixelRatio || 1, 1.6)
    this.canvas.width = Math.round(w * d)
    this.canvas.height = Math.round(h * d)
    this.ctx.setTransform(d, 0, 0, d, 0, 0)
  }
  project(x, y, z) {
    return this.framing.project(x, y, z)
  }
  poly(points, fill, stroke) {
    const c = this.ctx,
      e = this.camera.matrixWorldInverse.elements
    const depth = ([x, y, z]) => -(x * e[2] + y * e[6] + z * e[10] + e[14]) - 0.1
    const clipped = []
    for (let i = 0; i < points.length; i++) {
      const a = points[(i + points.length - 1) % points.length],
        b = points[i],
        da = depth(a),
        db = depth(b)
      da > 0 !== db > 0 && clipped.push(a.map((n, j) => n + ((b[j] - n) * da) / (da - db)))
      db > 0 && clipped.push(b)
    }
    if (clipped.length) {
      c.beginPath()
      clipped.forEach((v, i) => {
        const p = this.project(...v)
        i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)
      })
      c.closePath()
      c.fillStyle = fill
      c.fill()
      if (stroke) {
        c.strokeStyle = stroke
        c.lineWidth = 2
        c.stroke()
      }
    }
  }
  render(s, id, dt, reduced = !1) {
    this.framing.update(s, id, dt, reduced)
    const b = s.ball,
      c = this.ctx,
      sig = side(id)
    c.fillStyle = '#ddc3a6'
    c.fillRect(0, 0, this.w, this.h)
    const horizon = this.project(0, 0, 1600 * -sig).y
    this.sky.naturalWidth && horizon > 0 && c.drawImage(this.sky, 0, 0, this.w, horizon + 1)
    if (this.shore.naturalWidth && horizon <= 0) {
      const edge = this.project(0, 0, -12 * sig).y
      edge > 0 && c.drawImage(this.shore, 0, 0, this.w, edge + 1)
    }
    this.poly(
      [
        [-9, 0, -12],
        [9, 0, -12],
        [9, 0, 12],
        [-9, 0, 12],
      ],
      '#14405d',
    )
    this.poly(
      [
        [-7, 0, -10],
        [7, 0, -10],
        [7, 0, 10],
        [-7, 0, 10],
      ],
      '#31b8b9',
      '#fff0d2',
    )
    this.poly(
      [
        [-7, 0.01, -0.045],
        [7, 0.01, -0.045],
        [7, 0.01, 0.045],
        [-7, 0.01, 0.045],
      ],
      '#fff5da',
    )
    for (const sign of [-1, 1]) {
      this.poly(
        [
          [-7, 0, 9.8 * sign],
          [7, 0, 9.8 * sign],
          [7, 0, 10 * sign],
          [-7, 0, 10 * sign],
        ],
        sign > 0 ? '#3ef0da' : '#ff7851',
      )
      this.poly(
        [
          [-7, 0.01, 6.58 * sign],
          [7, 0.01, 6.58 * sign],
          [7, 0.01, 6.65 * sign],
          [-7, 0.01, 6.65 * sign],
        ],
        '#fff8c48a',
      )
    }
    const mid = this.project(0, 0, 0)
    if (mid.visible) {
      c.fillStyle = '#167693'
      c.strokeStyle = '#fffae2'
      c.lineWidth = 2
      c.beginPath()
      c.ellipse(mid.x, mid.y, 1.82 * mid.scale, mid.scale * (0.42 + 0.92 * this.framing.wide), 0, 0, 2 * Math.PI)
      c.fill()
      c.stroke()
      c.save()
      c.translate(mid.x, mid.y)
      c.scale(1, 0.52 + 0.45 * this.framing.wide)
      c.fillStyle = '#fff8c4'
      c.font = 'italic 900 ' + 0.57 * mid.scale + 'px Arial'
      c.textAlign = 'center'
      c.fillText('TIDELINE', 0, 0.2 * mid.scale)
      c.restore()
    }
    let bx = b.x,
      by = b.y,
      bz = b.z
    const players = [...s.players].sort((a, b) => Number(a.id === id) - Number(b.id === id) || (a.z - b.z) * sig)
    for (const a of players) {
      const f = this.project(a.x, 0, a.z),
        top = this.project(a.x, 1.77 * this.framing.playerScale, a.z)
      if (!f.visible) {
        continue
      }
      const h = Math.max(1, f.y - top.y),
        w = 1.08 * f.scale * this.framing.playerScale
      c.fillStyle = 'rgba(29,56,67,.28)'
      c.beginPath()
      c.ellipse(f.x, f.y, 0.35 * w, 0.055 * h, 0, 0, 7)
      c.fill()
      if (a.id === id) {
        c.strokeStyle = '#ffdf69'
        c.lineWidth = 2
        c.beginPath()
        c.ellipse(f.x, f.y, 0.46 * w, Math.max(3, 0.07 * h), 0, 0, 7)
        c.stroke()
      }
      c.save()
      c.translate(f.x, f.y)
      c.rotate(-0.016 * a.vx * sig)
      if (this.roster.naturalWidth) {
        c.drawImage(this.roster, (a.id % 3) * 192, 300 * Math.floor(a.id / 3), 192, 300, -w / 2, -h, w, h)
      } else {
        c.scale(w, h)
        c.fillStyle = '#29354c'
        c.fillRect(-0.24, -0.4, 0.16, 0.4)
        c.fillRect(0.08, -0.4, 0.16, 0.4)
        c.fillStyle = a.id < 3 ? '#218875' : '#dc693a'
        c.fillRect(-0.34, -0.76, 0.68, 0.43)
        c.fillStyle = '#f2bd93'
        c.beginPath()
        c.ellipse(0, -0.87, 0.17, 0.12, 0, 0, 2 * Math.PI)
        c.fill()
        c.fillStyle = 'white'
        c.font = 'bold .25px sans-serif'
        c.textAlign = 'center'
        c.fillText(String(a.id + 1), 0, -0.46)
      }
      c.restore()
      if (('inbound' === b.kind || 'held' === b.kind) && b.owner === a.id) {
        bx = a.x + 0.3 * side(a.id)
        by = 1.37
        bz = a.z - 0.1 * side(a.id)
      }
    }
    const flying = 'shot' === b.kind || 'pass' === b.kind
    if (!flying && b.owner >= 0) {
      this.held.set(bx, by, bz)
      this.owner = b.owner
    }
    if (flying && (this.at !== b.at || this.from !== b.from)) {
      const a = s.players[b.from]
      this.origin.set(a.x + 0.3 * side(a.id), 1.37, a.z - 0.1 * side(a.id))
      this.owner === b.from && this.origin.copy(this.held)
      this.owner = -1
      this.at = b.at
      this.from = b.from
    }
    const count = flightPath(b, s.t, this.origin, reduced, this.path)
    if (count) {
      const head = this.path[count - 1]
      bx = head.x
      by = head.y
      bz = head.z
    }
    const ball = this.project(bx, by, bz)
    if ('dead' !== b.kind && ball.visible) {
      const r = clamp(ball.scale * BALL_RADIUS, 3.9, 42)
      if (count) {
        const tint = FLIGHT_TINT[teamOf(b.from)]
        let prev
        for (let i = 0; i < count; i++) {
          const v = this.path[i],
            now = this.project(v.x, v.y, v.z)
          if (i && prev.visible && now.visible) {
            c.beginPath()
            c.moveTo(prev.x, prev.y)
            c.lineTo(now.x, now.y)
            c.strokeStyle = tint
            c.lineWidth = (Math.max(0.5, 1.3 * r, 3.5) * i) / (count - 1)
            c.stroke()
          }
          prev = now
        }
      }
      c.beginPath()
      c.arc(ball.x, ball.y, r, 0, 2 * Math.PI)
      c.fillStyle = '#ffdc47'
      c.fill()
      c.strokeStyle = '#30334d'
      c.lineWidth = Math.max(0.7, 0.13 * r)
      c.stroke()
      const angle = reduced ? 0 : s.t * (flying ? 5.5 : 2.4),
        ring = trackingRadius(ball.scale) * ball.scale
      for (let i = 0; i < 2; i++) {
        const a = angle + i * Math.PI
        c.beginPath()
        c.arc(ball.x, ball.y, ring, a, a + 2.21)
        c.strokeStyle = '#30334d'
        c.lineWidth = Math.max(2, 0.26 * ring)
        c.stroke()
        c.strokeStyle = '#fff0a7'
        c.lineWidth = Math.max(1, 0.13 * ring)
        c.stroke()
      }
    }
    return overlays(this, s, id, {
      x: bx,
      y: by,
      z: bz,
    })
  }
  dispose() {}
}
