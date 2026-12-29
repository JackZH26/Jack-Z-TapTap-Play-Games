import * as T from 'three'
import { V, U } from '../../grove/common.js'

const smooth = (x, a = 0, b = 1) => T.MathUtils.smootherstep(x, a, b)
const up = V(0, 1, 0),
  down = V(0, -1, 0)
const lateral = V(1, 0, 0)
// The bare shaft runs from the butt to the gathered silk, below the tie.
const middle = (-0.111 + 0.55) / 2
const forearmRest = V(-0.168, 0.227, 0.211).normalize()

// The hand and the crook share a socket. All directions are in Coco's frame,
// independent of the camera, so turning cannot flip the canopy to her other side.
export function parasolRig(k, par, ground) {
  const arm = k.chest.getObjectByName('Holding forearm')
  // The upper sleeve and elbow used to be rigid parts of the jacket.
  const joint = new T.Group(),
    mid = V(-0.184, 0.064, 0).lerp(arm.position, 0.5)
  joint.name = 'Parasol shoulder'
  joint.position.set(-0.184, 0.064, 0)
  const sleeve = k.chest.children.filter(
    (o) => o.position.distanceTo(mid) < 0.001 || o.position.distanceTo(arm.position) < 0.001,
  )
  k.chest.add(joint)
  for (const o of sleeve) {
    o.position.sub(joint.position)
    joint.add(o)
  }
  const tassel = par.umbrella.getObjectByName('tassel')
  const tilt = V(),
    axis = V(),
    wrist = V()
  let gait = 0,
    lift = 1,
    first = true,
    lastAttack,
    from = 0
  function pose(s, t, dt, cut, step) {
    const a = s.attack,
      elapsed = a ? s.time - a.at : 0
    if (first) {
      lift = +s.open
      first = false
    }
    if (a && a.at !== lastAttack) {
      from = lift
      lastAttack = a.at
    }
    if (!a) lastAttack = null
    // Fold above shoulder level, then swing the shaft outside the hair.
    lift = a
      ? from * (1 - smooth(elapsed, 0, a.contact * 0.74))
      : T.MathUtils.clamp(lift + (s.open ? dt : -dt) * 2.95, 0, 1)
    const open = smooth(lift, 0.53, 1)
    const raise = smooth(lift, 0.01, 0.87)
    const tuck = Math.sin(Math.PI * raise)
    const beat = a ? elapsed / a.contact : 0
    const wind = a ? smooth(beat, 0, 0.64) : 0
    const strike = a ? smooth(beat, 0.6, 1.3) : 0
    const rest = a ? smooth(elapsed, a.contact + 0.06, a.length) : 0
    const reach = wind * (1 - rest)
    const arc = (strike * 1.75 - 0.73) * reach
    // The left sleeve counters the left leg. Ease out of the stride on
    // stopping, and cede control to the lift or attack without moving the grip.
    gait += ((s.p.moving ? 1 : 0) - gait) * (1 - Math.exp(-dt * 16))
    const carry = (1 - raise) * (1 - reach) * (1 - cut)
    const swing = Math.sin(t * 13) * gait * carry
    const lag = Math.sin(t * 13 - 0.53) * gait * carry
    k.pivot.rotation.set(
      0.014 + (s.p.moving ? 0.079 : 0) + cut * 0.12 + strike * reach * 0.1,
      arc * 0.45,
      -0.055 * reach,
    )
    // Elbow is fixed in the sleeve. Forearm rotates at constant length and the
    // grip follows via the same hand solver as the axe and pick.
    wrist.set(
      -0.081 - 0.19 * tuck - 0.126 * raise,
      -0.16 + 0.466 * raise + 0.02 * step,
      0.289 - 0.053 * raise,
    )
    wrist.applyAxisAngle(lateral, 0.48 * swing + 0.075 * carry)
    wrist.lerp(tilt.set(-0.158 + 0.18 * strike, 0.02 + 0.052 * Math.sin(Math.PI * strike), 0.346), reach)
    joint.rotation.x = -1.23 * raise * (1 - reach) - 0.39 * reach + 0.55 * swing + 0.22 * carry
    wrist.applyQuaternion(joint.quaternion.clone().invert())
    arm.quaternion.setFromUnitVectors(forearmRest, wrist.normalize())
    k.reach(k.a.localToWorld(V(0.31, 0.86 + 0.22 * cut, 0.521)), cut)

    const high = smooth(lift, 0.04, 0.71)
    axis.set(-0.43 - 0.45 * tuck + 0.032 * lag, -0.37 - 0.086 * lag, 0.84)
    axis.lerp(tilt.set(0.214 + 0.009 * Math.sin(2 * t), 1, -0.187 - 0.026 * step - 0.065 * cut), high)
    axis.x -= 0.42 * tuck
    // A short outside windup, a cross-body sweep, then a weighted return.
    const angle = -1.34 + strike * 2.51
    axis.lerp(tilt.set(Math.sin(angle), 0.24 - 0.49 * strike, Math.cos(angle)), reach).normalize()
    par.pose(t * 0.51, open)
    const u = par.umbrella
    u.quaternion.identity()
    u.scale.set(0.86, 0.93 + 0.095 * raise, 0.86)
    // Offset in the grip's local axis, including the umbrella scale. The
    // tassel, ribs and light all move with the shaft, not with the palm.
    const offset = middle * (1 - high)
    u.position.y = -offset * u.scale.y
    if (axis.y < 0) {
      // Keep the ferrule above rising terrain and the winter snow layer.
      const hand = k.grip.getWorldPosition(V()),
        dir = axis.clone().applyQuaternion(k.a.quaternion)
      const len = (par.apex + 0.042 - offset) * k.a.scale.y * u.scale.y
      const y = ground(hand.x + len * dir.x, hand.z + len * dir.z)
      const low = Math.min(0, (y + 0.046 - hand.y) / len)
      if (axis.y < low) {
        axis.y = 0
        axis.normalize().multiplyScalar(Math.sqrt(1 - low * low))
        axis.y = low
      }
    }
    k.grip.quaternion.setFromUnitVectors(up, axis)
    const weight = tilt.set(-0.06 + 0.12 * step - 0.25 * arc, -1, 0.08 * step).normalize()
    weight.applyQuaternion(k.grip.quaternion.clone().invert())
    tassel.quaternion.setFromUnitVectors(down, weight)
    const center = u.localToWorld(V(0, par.apex - 0.21, 0))
    U.shelter.value.set(center.x, center.y, center.z, 0.845 * k.a.scale.x * u.scale.x * open)
    return open
  }
  return pose
}
