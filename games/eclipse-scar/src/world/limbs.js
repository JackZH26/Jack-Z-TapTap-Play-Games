import { Euler, Quaternion, Vector3 } from 'three'
const rad = Math.PI / 180,
  v = () => new Vector3(),
  q = () => new Quaternion()
export const faceFrame = (pivot) => pivot.getWorldQuaternion(basis)
const angles = new Euler(),
  axis = q(),
  parent = q(),
  old = q(),
  local = q(),
  basis = q()
const down = v(),
  a = v(),
  b = v(),
  c = v(),
  pole = v(),
  dir = v(),
  end = v(),
  target = v(),
  reach = v(),
  grad = v()
const rotation = (x, y, z) => axis.setFromEuler(angles.set(rad * x, rad * y, rad * z, 'YXZ'))

// Frame-relative rotations in the actor's coordinates, not the bind axes.
// MatrixWorld is refreshed only along the chain needed by the next operation.
export function rotate(joint, x = 0, y = 0, z = 0) {
  if (!joint || !(x || y || z)) return
  joint.parent.getWorldQuaternion(parent)
  local.copy(parent).invert().multiply(basis)
  axis
    .copy(rotation(x, y, z))
    .premultiply(local)
    .multiply(local.invert())
  joint.quaternion.premultiply(axis).normalize()
}
export function translate(joint, pivot, x, y, z) {
  joint.getWorldPosition(a)
  pivot.worldToLocal(a)
  a.x += x
  a.y += y
  a.z += z
  joint.position.copy(joint.parent.worldToLocal(pivot.localToWorld(a)))
}
function steer(joint, original, desired) {
  if (original.lengthSq() < 1e-9 || desired.lengthSq() < 1e-9) return
  axis.setFromUnitVectors(original.normalize(), desired.normalize())
  joint.parent.getWorldQuaternion(parent)
  axis.premultiply(parent.invert()).multiply(parent.invert())
  joint.quaternion.premultiply(axis).normalize()
}
// Position a two-link leg. Keep the ankle in its previous world orientation,
// then lift the trailing heel. The knee points along the toe, not the spine.
export function plant(chain, pivot, goal, alpha, sign, forward = 1, lift = 0, twist = 0, rest = null) {
  const [upper, knee, foot] = chain
  if (!upper || !knee || !foot || alpha < 0.001) return
  if (rest) old.copy(basis).multiply(rest)
  else foot.getWorldQuaternion(old)
  upper.getWorldPosition(a)
  knee.getWorldPosition(b)
  foot.getWorldPosition(c)
  const thigh = a.distanceTo(b),
    shin = b.distanceTo(c)
  target.copy(c).lerp(pivot.localToWorld(end.copy(goal)), alpha)
  dir.subVectors(target, a)
  const d = Math.min(thigh + shin - 0.001, Math.max(Math.abs(thigh - shin) + 0.001, dir.length()))
  dir.normalize()
  const along = (thigh * thigh - shin * shin + d * d) / (2 * d)
  pole.set(sign * 0.32 + (rest ? Math.sin(rad * twist) : 0), 0, forward).applyQuaternion(basis)
  // Transport the knee plane along the lifted leg. Projecting a fixed
  // forward pole becomes singular when a vaulted thigh is horizontal.
  if (rest) pole.applyQuaternion(axis.setFromUnitVectors(down.set(0, -1, 0).applyQuaternion(basis), dir))
  pole.addScaledVector(dir, -pole.dot(dir)).normalize()
  reach
    .copy(dir)
    .multiplyScalar(along)
    .addScaledVector(pole, Math.sqrt(Math.max(0, thigh * thigh - along * along)))
  grad.subVectors(b, a).lerp(reach, Math.min(1, alpha * 1.6))
  steer(upper, b.sub(a), grad)
  knee.getWorldPosition(b)
  foot.getWorldPosition(c)
  steer(knee, c.sub(b), target.sub(b))
  knee.getWorldQuaternion(parent)
  foot.quaternion.copy(parent.invert()).multiply(old)
  rotate(foot, lift * alpha, twist * alpha)
}
