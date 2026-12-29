import * as T from '../vendor/three.module.min.js'

import { clamp, teamOf } from './match.js'

export const BALL_RADIUS = 0.1

export const FLIGHT_TINT = ['#15ffe2', '#ff6c49']

const minPixels = [3.8, 2.3, 1, 0.48, 0.45]

const point = new T.Vector3(),
  tangent = new T.Vector3(),
  toCamera = new T.Vector3()

const edge = new T.Vector3(),
  white = new T.Color('#fff5b1'),
  dye = new T.Color()

export function trackingRadius(scale, power = 0, pulse = 0) {
  return Math.max(0.151 + 0.021 * power, 6 / Math.max(0.1, scale)) * (1 + 0.041 * pulse)
}

export function flightPath(ball, time, hand, reduced, points) {
  if ('pass' !== ball.kind && 'shot' !== ball.kind) {
    return 0
  }
  const age = Math.max(0, time - ball.at)
  if (age <= 0.0001) {
    return 0
  }
  const pass = 'pass' === ball.kind
  const life = (pass ? 0.114 : 0.165) * (reduced ? 0.56 : 1)
  const span = Math.min(age, life)
  const frac = pass ? clamp(age / ball.duration, 0.0001, 1) : 0
  for (let i = 0; i < points.length; i++) {
    const ago = span * (1 - i / (points.length - 1)),
      t = age - ago
    const v = points[i]
    if (pass) {
      const f = clamp(t / ball.duration, 0, 1)
      v.set(
        ball.start.x + ((ball.x - ball.start.x) * f) / frac,
        ball.start.y +
          ((ball.y - ball.start.y - 0.28 * Math.sin(Math.PI * frac)) * f) / frac +
          0.28 * Math.sin(Math.PI * f),
        ball.start.z + ((ball.z - ball.start.z) * f) / frac,
      )
    } else {
      v.set(ball.x - ball.vx * ago, ball.y - ball.vy * ago - 1.9 * ago * ago, ball.z - ball.vz * ago)
    }
    hand && t < 0.078 && v.lerp(hand, 1 - clamp(t / 0.078, 0, 1))
  }
  return points.length
}

export function makePath() {
  return Array.from(
    {
      length: 15,
    },
    () => new T.Vector3(),
  )
}

function ribbon(width, alpha, order, offset = 0) {
  const array = new T.Float32BufferAttribute(new Float32Array(90), 3)
  array.setUsage(T.DynamicDrawUsage)
  const geometry = new T.BufferGeometry(),
    index = []
  for (let i = 0; i < 14; i++) {
    const n = 2 * i
    index.push(n, n + 1, n + 2, n + 2, n + 1, n + 3)
  }
  geometry.setAttribute('position', array)
  geometry.setIndex(index)
  const mesh = new T.Mesh(
    geometry,
    new T.MeshBasicMaterial({
      side: T.DoubleSide,
      transparent: !0,
      opacity: alpha,
      depthWrite: !1,
    }),
  )
  mesh.frustumCulled = !1
  mesh.renderOrder = order
  return {
    mesh,
    array,
    width,
    offset,
  }
}

function arcs(parts, start, sweep, width, color, alpha) {
  const vertices = [],
    index = []
  for (let p = 0; p < parts; p++) {
    const base = vertices.length / 3
    for (let i = 0; i <= 20; i++) {
      const a = start + (2 * p * Math.PI) / parts + (sweep * i) / 20
      for (const r of [1 - width, 1]) {
        vertices.push(Math.cos(a) * r, Math.sin(a) * r, 0)
      }
      if (i < 20) {
        const n = base + 2 * i
        index.push(n, n + 1, n + 2, n + 2, n + 1, n + 3)
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setIndex(index)
  const mesh = new T.Mesh(
    geo,
    new T.MeshBasicMaterial({
      color,
      transparent: !0,
      opacity: alpha,
      side: T.DoubleSide,
      depthWrite: !1,
    }),
  )
  mesh.frustumCulled = !1
  return mesh
}

function flare() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d'),
    g = ctx.createRadialGradient(64, 64, 9, 64, 64, 64)
  g.addColorStop(0, '#ffffeb')
  g.addColorStop(0.31, '#fff9a3a8')
  g.addColorStop(1, '#ffba2800')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  const sprite = new T.Sprite(
    new T.SpriteMaterial({
      map,
      transparent: !0,
      depthWrite: !1,
      blending: T.AdditiveBlending,
    }),
  )
  sprite.renderOrder = 3
  return sprite
}

function burst() {
  const pos = []
  for (let i = 0; i < 13; i++) {
    const a = (2 * i * Math.PI) / 13,
      length = i % 3 === 0 ? 1.65 : 1.1
    for (const [angle, r] of [
      [a - 0.08, 0.62],
      [a + 0.06, 0.57],
      [a + 0.095, length],
    ]) {
      pos.push(r * Math.cos(angle), r * Math.sin(angle), 0)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  const mesh = new T.Mesh(
    geo,
    new T.MeshBasicMaterial({
      transparent: !0,
      depthWrite: !1,
      side: T.DoubleSide,
    }),
  )
  mesh.renderOrder = 6
  return mesh
}

export class BallEffects {
  constructor(scene) {
    this.points = makePath()
    this.layers = [
      ribbon(0.137, 0.3, 3),
      ribbon(0.078, 0.91, 4),
      ribbon(0.029, 1, 5),
      ribbon(0.01, 0.86, 5, 1),
      ribbon(0.012, 0.65, 5, -1),
    ]
    this.ring = new T.Group()
    this.border = arcs(3, 0, 1.53, 0.155, '#122341', 0.9)
    this.glint = arcs(3, 0.1, 1.29, 0.082, '#fff2a5', 1)
    this.halo = flare()
    this.rays = burst()
    this.ring.add(this.border, this.glint, this.halo)
    this.border.renderOrder = 5
    this.glint.renderOrder = 6
    this.impact = arcs(5, 0.2, 0.95, 0.074, '#fff8d5', 1)
    this.impact.renderOrder = 5
    this.impact.add(this.rays)
    scene.add(this.ring, this.impact, ...this.layers.map((l) => l.mesh))
    this.start = new T.Vector3()
    this.held = new T.Vector3()
    this.owner = -1
    this.at = -1
    this.from = -1
  }
  update(s, view, center, hand, reduced, power) {
    const b = s.ball,
      flight = 'pass' === b.kind || 'shot' === b.kind,
      live = 'dead' !== b.kind
    if (!flight && live) {
      this.held.copy(center)
      this.owner = b.owner
    }
    if (flight && (this.at !== b.at || this.from !== b.from)) {
      this.start.copy(this.owner === b.from ? this.held : hand)
      this.at = b.at
      this.from = b.from
      this.owner = -1
    }
    const count = flightPath(b, s.t, this.start, reduced, this.points)
    count && center.copy(this.points[count - 1])
    const projected = view.project(center.x, center.y, center.z),
      radius = trackingRadius(projected.scale, power, reduced ? 0 : Math.sin(7 * s.t))
    const camera = view.camera
    this.ring.visible = live
    this.ring.position.copy(center)
    this.ring.quaternion.copy(camera.quaternion)
    const phase = reduced ? 0 : s.t * (flight ? 5.5 : 2.4)
    this.glint.rotation.z = this.border.rotation.z = phase
    this.ring.scale.setScalar(radius)
    this.halo.scale.setScalar(flight ? 4.3 : 3.1 + 0.7 * power)
    this.halo.material.opacity = flight ? 0.84 : 0.45 + 0.35 * power
    view.ball.scale.setScalar(Math.max(1, 3.9 / (0.1 * projected.scale)))
    const tint = FLIGHT_TINT[teamOf(flight ? b.from : Math.max(0, b.owner))]
    this.glint.material.color.copy(white).lerp(dye.set(tint), flight ? 0.27 : 0.13)
    for (const [i, layer] of this.layers.entries()) {
      layer.mesh.visible = count > 0
      if (count) {
        layer.mesh.material.color.set(i < 2 ? tint : '#fffcca')
        for (let j = 0; j < count; j++) {
          point.copy(this.points[j])
          tangent.subVectors(this.points[Math.min(count - 1, j + 1)], this.points[Math.max(0, j - 1)])
          toCamera.subVectors(camera.position, point)
          edge.crossVectors(tangent, toCamera)
          edge.lengthSq() < 0.000001 && edge.setFromMatrixColumn(camera.matrixWorld, 0)
          const t = j / (count - 1),
            pass = 'pass' === b.kind
          const width = Math.max(layer.width, minPixels[i] / projected.scale) * (pass ? 0.72 : 1)
          edge.normalize()
          if (layer.offset) {
            const bow = Math.sin(Math.PI * t) * layer.offset * Math.max(0.155, 4.1 / projected.scale)
            point.addScaledVector(edge, bow * (pass ? 0.74 : 1))
          }
          edge.multiplyScalar(width * (layer.offset ? Math.sin(Math.PI * t) : Math.pow(t, 0.66)))
          layer.array.setXYZ(2 * j, point.x - edge.x, point.y - edge.y, point.z - edge.z)
          layer.array.setXYZ(2 * j + 1, point.x + edge.x, point.y + edge.y, point.z + edge.z)
        }
        layer.array.needsUpdate = !0
      }
    }
    const event = s.events.findLast(
      (e) =>
        'catch' === e.type ||
        'rescue' === e.type ||
        'hit' === e.type ||
        'receive' === e.type ||
        'dash' === e.type ||
        'throw' === e.type,
    )
    const age = event ? s.t - event.at : 1
    this.impact.visible = !reduced && age >= 0 && age < 0.25
    if (this.impact.visible) {
      const p = s.players['hit' === event.type ? event.other : event.actor]
      const dash = 'dash' === event.type,
        throwing = 'throw' === event.type
      this.impact.position.set(p.x, dash ? 0.24 : 1.26, p.z)
      throwing && this.impact.position.copy(this.start)
      this.impact.quaternion.copy(camera.quaternion)
      this.rays.material.color.set('hit' === event.type ? '#ff603e' : dash ? '#9bfffa' : '#fff9c9')
      this.rays.material.opacity = Math.max(0, 1 - age / 0.2)
      this.rays.scale.set(1, dash ? 0.32 : 1, 1)
      this.impact.material.opacity = dash ? 0 : 1 - age / 0.25
      const px = view.project(p.x, 1.26, p.z).scale
      this.impact.scale.setScalar((Math.max(0.22, 8 / px) + 2.2 * age) * (throwing ? 0.64 : 1))
    }
    this.count = count
  }
}
