// One continuous in-engine portrait before combat. Cut to the tracking view
// on the first movement, without changing the heading used to sample input.
import * as T from 'three'
const { sin, cos } = Math
const focus = new T.Vector3()
const smooth = T.MathUtils.smoothstep
export const approach = [
  // horizontal arc, height of the eye, distance as a fraction of body height
  [0.479, 0.19, 1.92], // shrine light falls across the moving crozier
  [-0.446, 0.08, 1.749], // look into the bell
  [0.388, 0.17, 1.767],
  [-0.519, 0.04, 1.857],
  [0.334, -0.037, 2.055],
]
export function meet(stage, s, C) {
  const e = stage.activeCast?.portrait
  if (
    !e ||
    s.started !== false ||
    s.clock >= 2.15 ||
    s.won ||
    s.save.motion < 0.78 ||
    s.save.fails ||
    s.warp ||
    stage.manual > 0
  )
    return false
  const i = [4, 8, 11, 13, 16].indexOf(s.room.id)
  if (i < 0) return false
  const t = s.clock,
    u = smooth(t, 0, 2.26)
  const [arc, pitch, range] = approach[i]
  const w = C.aspect,
    port = w < 0.95
  const degrees = port ? 47 : 37.5,
    k = Math.tan((degrees * Math.PI) / 360)
  const h = e.height
  const along = e.a + arc * (1.18 - u * 0.89)
  const slope = pitch + 0.07 - 0.17 * u
  const distance = Math.max(range * (1.055 - 0.18 * u), (0.579 - 0.021 * u) / k / w) * h
  const side = port ? 0.003 : 0.093 * arc
  const X = e.x + h * side * cos(along),
    Z = e.z - h * side * sin(along)
  const Y = h * (port ? 0.645 : 0.771) + h * 0.066 * u
  focus.set(X, Y, Z)
  C.fov = degrees
  C.position.set(
    X + sin(along) * cos(slope) * distance,
    Y + sin(slope) * distance,
    Z + cos(along) * cos(slope) * distance,
  )
  C.lookAt(focus)
  C.updateMatrixWorld()
  C.updateProjectionMatrix()
  return true
}
// The fingers, shoulders and weapon return to their normal pose during the
// first part of the approach, well before the opening attack locks on.
export function hail(e, s) {
  if (
    !e.portrait ||
    !s.clock ||
    s.clock > 2.68 ||
    s.save.motion < 0.78 ||
    s.won ||
    s.save.fails ||
    s.started === undefined
  )
    return 0
  const fade = (1 - smooth(s.clock, 1.62, 2.68)) * (1 - smooth(s.time, 0, 0.19))
  return fade * smooth(s.clock, 0, 0.35)
}
export function beckon(actor, weight, now) {
  const { spine, e } = actor
  const rise = smooth(now, 0.38, 1.54)
  const h = weight * (1 - rise)
  const tilt = e.model === 'mother' ? -0.22 : e.model === 'demon' ? 0.29 : 0.147
  if (spine) {
    spine.rotateX(0.19 * h - 0.049 * weight * rise)
    spine.rotateY(tilt * (h - 0.426 * weight * rise))
  }
  if (actor.visage) {
    actor.visage.rotateX(0.19 * h - 0.083 * weight * rise)
    actor.visage.rotateY(-tilt * weight * 0.31)
  }
}
export function presentArms(d, tag, weight, t) {
  const k = smooth(t, 0.61, 1.59),
    slow = smooth(t, 0.32, 1.75)
  const aim =
    tag === 'demon'
      ? [-1 + 0.28 * k, 0.22 + 0.49 * k, 0.281 + 0.32 * k]
      : tag === 'king'
        ? [-0.514 - 0.31 * k, 0.95 - 0.35 * k, 0.51 + 0.31 * k]
        : tag === 'bell'
          ? [-0.935, 0.256 + 0.6 * k, 0.46]
          : tag === 'mother'
            ? [-0.6 + 0.48 * slow, 0.91, 0.237]
            : [-0.536 + 0.42 * k, 1, 0.031]
  d.x += weight * (aim[0] - d.x)
  d.y += weight * (aim[1] - d.y)
  d.z += weight * (aim[2] - d.z)
  d.normalize()
}
