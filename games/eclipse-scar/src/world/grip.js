import { Matrix4, Quaternion, Vector3 } from 'three'
import { clamp } from '../game/dungeon.js'
const q = () => new Quaternion(),
  v = () => new Vector3()
const frame = new Matrix4(),
  local = q(),
  joint = q(),
  orient = q()
const x = v(),
  y = v(),
  z = v(),
  axis = v(),
  side = v(),
  upper = v(),
  lower = v(),
  normal = v()
function aim(delta, n) {
  x.copy(delta).normalize()
  y.crossVectors(n, x).normalize()
  z.crossVectors(x, y)
  return orient.setFromRotationMatrix(frame.makeBasis(x, y, z))
}
// Capture each bone's own twist, plus the true distance into the curled
// fingers. Both hands are solved from the grip, independently of past frames.
export function fingers(chain, pivot, sign) {
  const [arm, forearm, hand, finger] = chain
  const point = (b) => pivot.worldToLocal(b.getWorldPosition(v()))
  const a = point(arm),
    b = point(forearm),
    c = point(hand),
    f = point(finger)
  const d = b.sub(a),
    e = c.sub(point(forearm)),
    h = f.sub(point(hand))
  const limb = d.length(),
    reach = e.length() + h.length() * 0.41
  const n = v().crossVectors(d, e).normalize()
  const offset = [d, e, h].map((x, i) => {
    const inv = pivot.getWorldQuaternion(q()).invert()
    return aim(x, n).invert().multiply(inv).multiply(chain[i].getWorldQuaternion(q())).clone()
  })
  const forward = v()
    .set(sign * 0.52, -0.31, 0.82)
    .normalize()
  const pole = v().set(sign * 0.69, -0.81, -0.91)
  pole.addScaledVector(forward, -pole.dot(forward)).normalize()
  const start = v()
  function apply(i, tangent) {
    const parent = chain[i].parent.getWorldQuaternion(local).invert()
    joint.copy(parent).multiply(pivot.getWorldQuaternion(orient))
    chain[i].quaternion.copy(joint).multiply(aim(tangent, normal)).multiply(offset[i]).normalize()
  }
  return (target, openness = 0) => {
    pivot.worldToLocal(arm.getWorldPosition(start))
    axis.subVectors(target, start)
    const distance = clamp(axis.length(), Math.abs(limb - reach) + 0.007, limb + reach - 0.003)
    axis.normalize()
    const projection = (limb * limb + distance * distance - reach * reach) / (2 * distance)
    // Swing the complete elbow plane, including the pole. Projecting a
    // nearly straight elbow into the swing plane can flip the entire wrist.
    side.copy(pole).applyQuaternion(orient.setFromUnitVectors(forward, axis))
    normal.crossVectors(side, axis).normalize()
    upper
      .copy(axis)
      .multiplyScalar(projection)
      .addScaledVector(side, Math.sqrt(Math.max(0, limb * limb - projection * projection)))
    lower.copy(axis).multiplyScalar(distance).sub(upper)
    apply(0, upper)
    apply(1, lower)
    if (openness) lower.applyAxisAngle(normal, -0.225 * openness)
    apply(2, lower)
  }
}
