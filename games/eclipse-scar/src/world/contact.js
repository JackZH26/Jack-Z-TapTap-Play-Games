import { Vector3 } from 'three'
import { clamp } from '../game/dungeon.js'

// Contact marks are purely visual. Damage still follows the deterministic
// three-shadow release, including enemies off the direct path of the blade.
const gap = new Vector3(),
  tip = new Vector3(),
  hilt = new Vector3(),
  tmp = new Vector3()
const point = new Vector3(),
  center = new Vector3(),
  speed = new Vector3(),
  arm = new Vector3()
const sky = [0x69c4ff, 0xc0f1ff, 0xffd595, 0xd198ff]
const { min, max, sin, cos, PI } = Math

// Closest point on a blade to a hollow cuirass, measured in ellipsoid space.
// Protects against poles passing over the head and under the lifted boots.
export function contactPoint(a, b, core, r, h, out) {
  const rx = 1 / (r * r),
    ry = 1 / (h * h)
  gap.subVectors(b, a)
  tmp.subVectors(core, a)
  const along = clamp(
    ((tmp.x * gap.x + tmp.z * gap.z) * rx + tmp.y * gap.y * ry) /
      max(0.00001, (gap.x * gap.x + gap.z * gap.z) * rx + gap.y * gap.y * ry),
    0,
    1,
  )
  out.copy(a).addScaledVector(gap, along)
  tmp.subVectors(out, core)
  const d = (tmp.x * tmp.x + tmp.z * tmp.z) * rx + tmp.y * tmp.y * ry
  if (d > 1.11) return false
  // When the edge is just inside the breastplate, start sparks on the
  // visible surface. An almost dead-centre hit uses the hilt direction.
  if (d < 0.102) tmp.subVectors(a, core)
  if (tmp.lengthSq() < 0.001) tmp.set(0, 0, 1)
  const n = Math.sqrt((tmp.x * tmp.x + tmp.z * tmp.z) * rx + tmp.y * tmp.y * ry)
  out.copy(core).addScaledVector(tmp, 1.014 / n)
  return true
}
function slip(squall, clock, step, tag) {
  const k = squall.rate,
    R = squall.rand
  const dust = sky[tag]
  // A flash travels along the sharpened edge and breaks up in its wake.
  for (let i = 0; i < Math.min(step * 167, 17) * k; i++) {
    const u = R()
    point.copy(hilt).lerp(tip, 0.43 + 0.57 * Math.sqrt(u))
    const p = R() * 0.092
    const d = R() * PI * 2
    const c = 0.34 + R() * 0.66
    squall.spark.write(
      clock + step * R(),
      point.x,
      point.y,
      point.z,
      sin(d) * c + speed.x * p,
      speed.y * p + 0.14 + R() * 0.78,
      cos(d) * c + speed.z * p,
      0.014 + u * 0.039,
      0.092 + 0.175 * R(),
      R() > 0.86 ? 0xeaffff : dust,
      R(),
      1,
      1.56,
      0.008 + R() * 0.027,
    )
  }
}
function shear(fx, t, pos, tag, down) {
  const bank = fx.particles,
    R = bank.rand
  const normal = arm.subVectors(pos, center).normalize()
  const a = Math.atan2(normal.x, normal.z)
  const e = tag === 2 ? 1 : 0.74
  const solar = down ? 0xffa028 : 0x6daaff
  bank.spray(t, pos.x, pos.y, pos.z, a + 1.39, down ? 49 : 29, down ? 11.2 : 7.7, solar, 1.173, 0.26)
  for (let j = 0; j < (down ? 58 : 29) * bank.rate; j++) {
    const dir = a + (R() - 0.5) * 2.87
    const kick = e * (0.321 + R() ** 2) * 6.8
    const v = (0.37 + 0.64 * R()) * (down ? -11 : 12.76)
    bank.spark.write(
      t + 0.048 * R(),
      pos.x,
      pos.y,
      pos.z,
      sin(dir) * kick,
      v,
      cos(dir) * kick,
      0.019 + 0.069 * R(),
      0.13 + 0.424 * R(),
      j % 5 === 0 ? sky[tag] : j % 3 ? solar : 0xffdf93,
      R(),
      0,
      2.03,
      0.017 + 0.033 * R(),
    )
  }
  if (down) {
    bank.gravel(t, pos.x, pos.z, a, 17, 3.18, 0xff9034, 2.83, pos.y)
    bank.dust(t + 0.026, pos.x, pos.y, pos.z, a, 1.75, 2.06, 0.49)
  }
}
export class Glance {
  constructor() {
    this.hit = [false, false]
    this.prev = null
    this.count = 0
    this.sample = -1
    this.handle = new Vector3()
    this.end = new Vector3()
    this.flare = new Vector3()
    this.hot = -1
  }
  frame(s, fx) {
    const m = s.p.motion,
      b = s.boss,
      t = s.clock
    const weapon = fx.stage.activeCast?.rows.get(s.p)?.held
    if (t - this.hot < 0.152) {
      const k = 1 - (t - this.hot) / 0.152
      fx.glow(this.flare, this.flare.y, 1.35 + 1.13 * k, this.tint, 0.63 * k * k)
    }
    if (m?.name !== 'vault' || !weapon?.visible || !s.save.motion || !b || b.hp <= 0 || s.final || s.failed)
      return
    const u = (s.time - m.start) / m.wind
    if (u < 0.031 || u > 1.032 || (this.prev === m && this.sample >= s.time)) return
    const size = weapon.scale.x
    weapon.updateWorldMatrix(true, false)
    weapon.localToWorld(tip.set(0, weapon.userData.end / size, 0))
    weapon.localToWorld(hilt.set(0, weapon.userData.start / size, 0))
    const dt = s.time - this.sample
    if (this.prev !== m || dt > 0.132) {
      this.prev = m
      this.hit.fill(false)
    } else {
      speed.subVectors(tip, this.end).multiplyScalar(1 / dt)
      if (speed.lengthSq() > 18) slip(fx.particles, t, dt, m.tag)
      const phase = u < 0.555 ? 0 : 1
      if (!this.hit[phase] && (u < 0.555 || u > 0.67)) {
        center.set(b.x, (b.elevation || 0) + b.height * 0.539, b.z)
        const n = min(6, max(1, Math.ceil(dt * 109)))
        for (let i = 1; i <= n; i++) {
          const k = 1 / (n - i + 1)
          this.handle.lerp(hilt, k)
          this.end.lerp(tip, k)
          if (contactPoint(this.handle, this.end, center, b.radius * 1.27, b.height * 0.438, point)) {
            this.hit[phase] = true
            this.count++
            this.flare.copy(point)
            this.hot = t
            this.tint = phase ? 0xffbc44 : 0x75c8ff
            shear(fx, t, point, m.tag, phase)
            break
          }
        }
      }
    }
    this.sample = s.time
    this.handle.copy(hilt)
    this.end.copy(tip)
  }
}
