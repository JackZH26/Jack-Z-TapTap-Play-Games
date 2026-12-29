import * as T from '../vendor/three.module.min.js'

import { clamp } from './match.js'

const goal = new T.Vector3(),
  hip = new T.Vector3(),
  delta = new T.Vector3(),
  pole = new T.Vector3()

const knee = new T.Vector3(),
  inverse = new T.Quaternion()

const direction = new T.Vector3(),
  other = new T.Vector3()

const smooth = (n) => n * n * (3 - 2 * n)

export class Footwork {
  constructor(actor) {
    this.feet = []
    for (const [name, sign] of [
      ['Left', 1],
      ['Right', -1],
    ]) {
      const thigh = actor.bones[name + 'UpLeg'],
        shin = actor.bones[name + 'Leg'],
        foot = actor.bones[name + 'Foot']
      if (!thigh || !shin || !foot) {
        continue
      }
      const root = actor.root
      thigh.getWorldPosition(hip)
      shin.getWorldPosition(knee)
      foot.getWorldPosition(goal)
      const rest = root.worldToLocal(goal.clone())
      this.feet.push({
        name,
        sign,
        thigh,
        shin,
        foot,
        upper: hip.distanceTo(knee),
        lower: knee.distanceTo(goal),
        restSole: actor.soleBind[name],
        floor: clamp(rest.y, 0.055, 0.16),
        restZ: rest.z,
        pad: clamp(Math.abs(rest.x), 0.075, 0.24),
        point: new T.Vector3(),
        start: new T.Vector3(),
        wasSwing: !1,
      })
    }
    this.phase = 0
    this.x = NaN
    this.z = NaN
  }
  update(actor, p, dt, stance) {
    const scale = actor.root.scale.y
    const dx = p.x - this.x,
      dz = p.z - this.z,
      travel = Math.hypot(dx, dz)
    const reset = !Number.isFinite(travel) || travel > 1.3 || dt <= 0
    const moving = !reset && travel > 0.002 && stance.dash < 0.12
    moving && (this.phase += travel / (1.52 + 0.49 * actor.movement))
    const vx = moving ? dx / Math.max(0.012, dt) : 0,
      vz = moving ? dz / Math.max(0.012, dt) : 0
    inverse.copy(actor.root.quaternion).invert()
    for (const foot of this.feet) {
      const sign = foot.sign
      goal.set(
        sign * (foot.pad + 0.075 + 0.075 * stance.guard + 0.25 * stance.dash),
        0,
        foot.restZ + sign * (0.08 + 0.15 * stance.load + 0.17 * stance.throwing) + stance.dash * sign * 0.12,
      )
      goal.multiplyScalar(scale).applyQuaternion(actor.root.quaternion)
      goal.x += p.x
      goal.z += p.z
      goal.y = foot.floor * scale
      const phase = (this.phase + (sign > 0 ? 0.5 : 0)) % 1
      const swing = moving && phase >= 0.5
      if (reset || !moving) {
        const k = reset ? 1 : 1 - Math.exp(-dt * (stance.dash > 0.12 ? 25 : 12))
        foot.point.lerp(goal, k)
      } else if (swing) {
        foot.wasSwing || foot.start.copy(foot.point)
        const time = 2 * (phase - 0.5)
        goal.x += clamp(0.092 * vx, -0.39, 0.39)
        goal.z += clamp(0.092 * vz, -0.39, 0.39)
        foot.point.lerpVectors(foot.start, goal, smooth(time))
        foot.point.y += Math.sin(Math.PI * time) * (0.125 + 0.09 * actor.movement) * scale
      }
      foot.wasSwing = swing
      foot.thigh.getWorldPosition(hip)
      delta.subVectors(foot.point, hip)
      const upper = foot.upper * scale,
        lower = foot.lower * scale
      const reach = clamp(delta.length(), Math.abs(upper - lower) + 0.001, upper + lower - 0.002)
      delta.normalize()
      const along = (upper ** 2 - lower ** 2 + reach ** 2) / (2 * reach)
      const bend = Math.sqrt(Math.max(0, upper ** 2 - along ** 2))
      pole.set(0.12 * sign, 0, 1).applyQuaternion(actor.root.quaternion)
      pole.addScaledVector(delta, -pole.dot(delta)).normalize()
      direction.copy(delta).multiplyScalar(along).addScaledVector(pole, bend)
      other.copy(delta).multiplyScalar(reach).sub(direction)
      direction.applyQuaternion(inverse)
      other.applyQuaternion(inverse)
      actor.point(foot.name + 'UpLeg', direction.x, direction.y, direction.z, 1)
      actor.point(foot.name + 'Leg', other.x, other.y, other.z, 1)
      if (foot.restSole) {
        foot.shin.getWorldQuaternion(inverse).invert()
        foot.foot.quaternion.copy(inverse).multiply(actor.root.quaternion).multiply(foot.restSole)
        inverse.copy(actor.root.quaternion).invert()
      }
    }
    this.x = p.x
    this.z = p.z
  }
}
