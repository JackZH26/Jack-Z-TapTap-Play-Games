import * as T from './three.module.min.js'

import { center, hash, LANES, GAUGE } from './route.mjs'

export class Shoal {
  constructor() {
    this.scene = new T.Scene()
    this.camera = new T.OrthographicCamera(-24, 24, 40, -40, 0.1, 30)
    this.camera.up.set(0, 0, -1)
    this.target = new T.WebGLRenderTarget(864, 1440)
    this.origin = new T.Vector2()
    this.parts = new T.InstancedMesh(new T.SphereGeometry(1, 12, 8), new T.MeshLambertMaterial(), 512)
    this.parts.frustumCulled = !1
    this.parts.instanceMatrix.setUsage(T.DynamicDrawUsage)
    const sun = new T.DirectionalLight(0xfff6d7, 1.9)
    sun.position.set(-5, 8, -4)
    this.scene.add(this.parts, sun, new T.HemisphereLight(0xe3feff, 0x7daec9, 1.85))
    this.local = new T.Object3D()
    this.pose = new T.Object3D()
    this.color = new T.Color()
  }
  part(color, x, y, z, w, h, length, yaw = 0, pitch = 0, bank = 0) {
    const o = this.local
    o.position.set(x, y, z)
    o.rotation.set(pitch, yaw, bank)
    o.scale.set(w, h, length)
    o.updateMatrix()
    o.matrix.premultiply(this.pose.matrix)
    const i = this.parts.count++
    this.parts.setMatrixAt(i, o.matrix)
    this.parts.setColorAt(i, this.color.setHex(color))
  }
  place(x, z, yaw, size) {
    this.pose.position.set(x, 0, z)
    this.pose.rotation.y = yaw
    this.pose.scale.setScalar(size)
    this.pose.updateMatrix()
  }
  turtle(phase) {
    const stroke = Math.sin(phase)
    for (const side of [-1, 1]) {
      this.part(
        0x518d75,
        0.84 * side,
        0,
        -0.28,
        0.24,
        0.11,
        0.8,
        side * (1.05 + 0.44 * stroke),
        0,
        0.42 * side * Math.cos(phase),
      )
      this.part(0x588d71, 0.48 * side, 0, 0.74, 0.19, 0.09, 0.37, 0.53 * side)
      this.part(0xadc982, 0.13 * side, 0.14, -1.1, 0.055, 0.04, 0.055)
    }
    this.part(0x79aa73, 0, 0.01, -1.02, 0.24, 0.2, 0.34)
    this.part(0xb7bd79, 0, 0, 0, 0.73, 0.3, 0.95)
    this.part(0x345d49, 0, 0.1, 0, 0.66, 0.31, 0.85)
    for (let j = -1; j <= 1; j++) {
      this.part(0x8c9b4e, 0, 0.39 - 0.047 * Math.abs(j), 0.37 * j, 0.22, 0.064, 0.21)
      for (const side of [-1, 1]) {
        this.part(0x698a4b, 0.34 * side, 0.32 - 0.06 * Math.abs(j), 0.37 * j, 0.141, 0.065, 0.18)
      }
    }
  }
  dolphin(phase) {
    const wave = Math.sin(phase)
    this.part(0x416c8d, 0, 0.03, -0.38, 0.44, 0.42, 1.33)
    this.part(0x6897af, 0, 0.16, -1.15, 0.33, 0.28, 0.53)
    this.part(0x47738b, 0, 0.045, -1.69, 0.145, 0.11, 0.41)
    this.part(0x254f6b, 0, 0.4, 0.09, 0.078, 0.38, 0.21, 0, 0.58)
    this.part(0x456a86, 0, 0.12 * wave, 0.92, 0.25, 0.25, 0.96, 0, -0.24 * wave)
    for (const side of [-1, 1]) {
      this.part(0x254e71, 0.5 * side, -0.08, -0.2, 0.136, 0.068, 0.58, 0.83 * side)
      this.part(0x355978, 0.35 * side, 0.34 * wave, 1.85, 0.19, 0.075, 0.52, 0.97 * side, -0.33 * wave)
      this.part(0x152f46, 0.286 * side, 0.263, -1.27, 0.047, 0.048, 0.07)
    }
  }
  render(renderer, seed, s, time) {
    const mid = center(seed, s)
    const density = this.target.width / 48
    const snappedX = Math.round(mid * density) / density
    const snappedZ = Math.round(-s * density) / density
    this.origin.set(snappedX, snappedZ)
    this.camera.position.set(snappedX, 12, snappedZ)
    this.camera.lookAt(snappedX, 0, snappedZ)
    this.parts.count = 0
    const block = Math.floor(s / 32)
    for (let j = block - 2; j <= block + 2; j++) {
      const at = 32 * j + 13
      if (at < s - 49 || at > s + 58) {
        continue
      }
      const side = j % 2 === 0 ? 1 : -1
      const phase = time * (1 === side ? 0.34 : 0.51) + 6.28 * hash(seed, j, 71)
      const right = (LANES - 2) * GAUGE
      const edge = center(seed, at) + (1 === side ? right : -GAUGE)
      const x = edge + side * (5.84 + 1.29 * Math.sin(phase))
      const z = -at + 5.6 * Math.cos(phase)
      const heading = Math.atan2(1.29 * -side * Math.cos(phase), 5.6 * Math.sin(phase))
      if (j % 2 === 0) {
        this.place(x, z, heading, 1.48)
        this.turtle(2.8 * phase)
      } else {
        for (let n = 0; n < 2; n++) {
          this.place(x - 1.82 * n, z + 3.2 * n, heading, 1.52 - 0.31 * n)
          this.dolphin(4 * time + n)
        }
      }
      for (let n = 0; n < 9; n++) {
        const angle = phase + 0.18 * n
        this.place(
          edge + side * (5.88 + 1.75 * Math.sin(angle) + 1.1 * hash(seed, j, n)),
          12 - at + 2.6 * Math.cos(angle) + 2 * hash(seed, j, n + 11),
          side * (angle - Math.PI / 2),
          1.15 + 0.65 * hash(seed, j, 40 + n),
        )
        this.part(n % 3 === 0 ? 0xffab51 : 0x286988, 0, 0, 0, 0.134, 0.12, 0.37)
        this.part(0xffd99a, 0, 0.07, -0.07, 0.128, 0.07, 0.056)
        this.part(0x397987, 0.07 * Math.sin(9 * time + n), 0, 0.36, 0.14, 0.04, 0.12)
      }
    }
    this.parts.instanceMatrix.needsUpdate = !0
    this.parts.instanceColor.needsUpdate = !0
    const alpha = renderer.getClearAlpha()
    renderer.setClearAlpha(0)
    renderer.setRenderTarget(this.target)
    renderer.render(this.scene, this.camera)
    renderer.setRenderTarget(null)
    renderer.setClearAlpha(alpha)
  }
}
