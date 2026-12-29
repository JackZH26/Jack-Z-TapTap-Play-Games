import * as T from '../vendor/three.module.min.js'

import { clamp, side } from './match.js'

const mix = T.MathUtils.lerp

const corners = [-1, 1]

export class CourtCamera {
  constructor() {
    this.camera = new T.PerspectiveCamera(52, 1, 0.08, 230)
    this.pivot = new T.Vector3()
    this.forward = new T.Vector3()
    this.right = new T.Vector3()
    this.up = new T.Vector3()
    this.tmp = new T.Vector3()
    this.relative = new T.Vector3()
    this.seat = -1
    this.wide = 0
    this.yaw = 0
  }
  resize(width, height, inset = {}) {
    this.width = width
    this.height = height
    const left = Math.min(0.16 * width, inset.left || 0) + 0.025 * width
    const right = Math.min(0.28 * width, inset.right || 0) + 0.025 * width
    const top = Math.min(0.28 * height, Math.max(12, inset.top ?? 70)) + 3
    const bottom = Math.min(0.2 * height, Math.max(12, inset.bottom ?? 40)) + 3
    this.bounds = {
      l: (2 * left) / width - 1,
      r: 1 - (2 * right) / width,
      b: (2 * bottom) / height - 1,
      t: 1 - (2 * top) / height,
    }
    this.camera.aspect = width / height
    this.shoulderFov = width / height < 0.78 ? 54 : 48
    this.setLens(this.shoulderFov)
  }
  setLens(fov) {
    if (this.camera.fov !== fov || this.lastAspect !== this.camera.aspect) {
      this.lastAspect = this.camera.aspect
      this.camera.fov = fov
      this.camera.updateProjectionMatrix()
      this.ty = Math.tan(T.MathUtils.degToRad(0.5 * this.camera.fov))
      this.tx = this.ty * this.camera.aspect
    }
  }
  basis(sig, yaw, pitch) {
    const c = Math.cos(yaw),
      s = Math.sin(yaw),
      h = Math.cos(pitch),
      v = Math.sin(pitch)
    this.forward.set(sig * s * h, -v, -sig * c * h)
    this.right.set(sig * c, 0, sig * s)
    this.up.set(sig * s * v, h, -sig * c * v)
  }
  fitPoint(x, y, z, ax, ay) {
    const point = this.relative.set(x, y, z).sub(this.pivot)
    const depth = point.dot(this.forward),
      rx = point.dot(this.right) / this.tx,
      uy = point.dot(this.up) / this.ty
    const { l, r, b, t } = this.bounds
    return Math.max(
      0.25 - depth,
      (l * depth - rx) / (ax - l),
      (rx - r * depth) / (r - ax),
      (b * depth - uy) / (ay - b),
      (uy - t * depth) / (t - ay),
    )
  }
  update(state, id, dt, reduced = !1) {
    const p = state.players[id],
      ball = state.ball,
      sig = side(id)
    const holding = ('held' === ball.kind || 'inbound' === ball.kind) && ball.owner === id
    const target = holding ? 0 : 1
    const yaw = clamp(Math.atan2((p.shoulder - p.x) * sig * 0.36 - p.x * sig * 0.58, 10), -0.54, 0.54)
    if (this.seat !== id || state.t < this.lastTime - 0.35) {
      this.wide = target
      this.yaw = yaw
    } else {
      this.wide += clamp(target - this.wide, -dt / (reduced ? 0.36 : 0.66), dt / (reduced ? 0.36 : 0.66))
      this.yaw = mix(this.yaw, yaw, 1 - Math.exp(9 * -dt))
    }
    this.lastTime = state.t
    this.seat = id
    const w = this.wide * this.wide * (3 - 2 * this.wide)
    const { l, r, b, t } = this.bounds
    this.setLens(mix(this.shoulderFov, 26, w))
    this.playerScale = 1 + 0.27 * w
    const wideX = 0.5 * (l + r),
      wideY = mix(b, t, 0.49)
    this.pivot.set(0, 0.7, 0)
    this.basis(sig, 0, 0.765)
    let fullDistance = 1
    for (const x of corners) {
      for (const z of corners) {
        for (const y of [0, 2.1 * this.playerScale]) {
          fullDistance = Math.max(fullDistance, this.fitPoint(7.36 * x, y, 10.1 * z, wideX, wideY))
        }
      }
    }
    ;('shot' !== ball.kind && 'pass' !== ball.kind) ||
      (fullDistance = Math.max(fullDistance, this.fitPoint(ball.x, ball.y, ball.z, wideX, wideY)))
    this.pivot.set(mix(p.x, 0, w), mix(0.93, 0.7, w), mix(p.z, 0, w))
    this.basis(sig, this.yaw * (1 - w), mix(0.18, 0.765, w))
    const ax = mix(mix(l, r, 0.37), wideX, w)
    const ay = mix(mix(b, t, 0.34), wideY, w)
    let distance = 3.22 * Math.pow((1.012 * fullDistance) / 3.22, w)
    for (const x of corners) {
      for (const z of corners) {
        for (const y of [-0.08, 2.06 * this.playerScale]) {
          distance = Math.max(
            distance,
            this.fitPoint(p.x + 0.68 * x * this.playerScale, y, p.z + 0.42 * z * this.playerScale, ax, ay),
          )
        }
      }
    }
    const cam = this.camera
    cam.position
      .copy(this.pivot)
      .addScaledVector(this.forward, -distance)
      .addScaledVector(this.right, -ax * this.tx * distance)
      .addScaledVector(this.up, -ay * this.ty * distance)
    cam.up.copy(this.up)
    cam.lookAt(this.tmp.copy(cam.position).add(this.forward))
    cam.updateMatrixWorld()
  }
  project(x, y, z) {
    const a = this.tmp.set(x, y, z).applyMatrix4(this.camera.matrixWorldInverse)
    const scale = this.height / (2 * this.ty * Math.max(0.08, -a.z))
    a.applyMatrix4(this.camera.projectionMatrix)
    return {
      x: (a.x + 1) * this.width * 0.5,
      y: (1 - a.y) * this.height * 0.5,
      visible: a.z > -1 && a.z < 1,
      scale,
    }
  }
}
