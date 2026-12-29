import * as T from 'three'
// Model-space vertices are baked into batches. Rebase each batch around its own
// joint once, leaving geometry and all other users of the pool untouched.
const joints = new WeakMap()
function rig(o) {
  const parts = []
  for (const part of o.children) {
    const label = part.name.split('_').slice(2).join(' ')
    if (!part.children.length) continue
    const box = new T.Box3()
    for (const mesh of part.children) {
      const g = mesh.geometry
      if (!g.boundingBox) g.computeBoundingBox()
      box.union(g.boundingBox)
    }
    const p = box.getCenter(new T.Vector3())
    if (/arm|leg|sleeve|flipper|paw|foot|Sock|hand/i.test(label)) p.y = T.MathUtils.lerp(p.y, box.max.y, 0.73)
    if (/ear|horn|Periscope|Star|staff|antennae/i.test(label)) p.y = box.min.y
    if (/tail/i.test(label)) p.z = box.max.z
    part.position.copy(p)
    for (const mesh of part.children) mesh.position.copy(p).negate()
    parts.push([label, part, p, p.x < 0 ? -1 : 1])
  }
  const data = { parts, base: o.scale.x }
  joints.set(o, data)
  return data
}
// gait rate, vertical travel in body lengths, bank, anticipation, active time, strike reach
export const profiles = [
  [13, 0.023, 0.12, 1.26, 0.26, 0.74],
  [6, 0.026, 0.085, 1.57, 0.39, 0.31],
  [8, 0.08, 0.14, 1, 1, 0],
  [11, 0.032, 0.065, 1.42, 0.33, 0.56],
  [7, 0.056, 0.057, 1.62, 0.33, 0.33],
  [10, 0.072, 0.1, 1.3, 0.29, 0.8],
  [8, 0.055, 0.139, 1.55, 0.36, 0.41],
  [5, 0.115, 0.078, 1.78, 0.46, 0.52],
  [5, 0.038, 0.084, 1.86, 0.41, 0.49],
  [5, 0.023, 0.061, 1, 1, 0],
  [9, 0.102, 0.15, 1.34, 0.36, 0.54],
  [12, 0.049, 0.123, 1.51, 0.3, 0.29],
  [7, 0.193, 0.058, 1.25, 0.36, 0.92],
  [9, 0.031, 0.14, 1.61, 0.42, 0.24],
  [9, 0.08, 0.077, 1.46, 0.32, 0.87],
  [5, 0.051, 0.062, 1.8, 0.43, 0.74],
  [6, 0.06, 0.076, 1, 1, 0],
  [6, 0.024, 0.056, 1.69, 0.3, 0.96],
  [4, 0.012, 0.051, 1, 1, 0],
  [12, 0.059, 0.12, 1.39, 0.42, 0.86],
]
const { sin, cos, PI } = Math
export function pose(o, id, t, m) {
  const { parts, base } = joints.get(o) || rig(o)
  const [rate, bounce, roll] = profiles[id]
  const wind = m?.wind > 0 ? Math.max(0, 1 - m.wind / (m.duration || 1.48)) : 0
  const strike = m?.phase === 'strike' ? Math.min(1, m.age / profiles[id][4]) : 0
  const flee = m?.phase === 'away' ? Math.min(1, m.age / 0.54) : 0
  const stagger = m?.stun > 0 ? Math.min(1, m.stun * 2) : 0
  const load = wind > 0 ? Math.sin(wind * 1.57) : strike ? Math.max(0, 1 - strike * 2) : 0
  const smash = Math.sin(strike * PI),
    sway = t * rate + id,
    walk = (1 - load) * (1 - smash) * (1 - stagger)
  const foot = sin(sway) * walk,
    bob = Math.abs(foot),
    wr = load * sin(32 * t)
  const nod = sin(t * 3.7 + id),
    hop = bounce * bob,
    breath = 0.018 * nod
  const size = base * (1 - flee ** 3)
  let dip = 1 + breath - 0.14 * load + 0.069 * smash - 0.16 * stagger,
    tilt = -0.17 * load + 0.31 * smash
  const height = o.userData.height
  o.position.y += height * base * (hop + 0.29 * sin(PI * flee) + 0.042 * stagger)
  if (id === 17 || id === 14) tilt = 0.35 * load + 0.19 * smash
  if (id === 19 || id === 12) o.position.y += 0.36 * smash
  if (id === 19) tilt += strike * 2 * PI
  if (id === 7 || id === 10) o.position.y += 0.076 + 0.052 * nod
  if (id === 1 || id === 13) dip += 0.21 * load
  o.rotation.set(
    tilt + (id === 12 ? 0.15 * foot : 0),
    (m?.yaw ?? 0.51) + 0.06 * foot + flee * 2.52,
    roll * foot + 0.056 * wr + 0.14 * stagger * sin(t * 28),
    'YXZ',
  )
  o.scale.set(size / Math.sqrt(dip), size * dip, size / Math.sqrt(dip))
  for (const [name, g, p, d] of parts) {
    g.position.copy(p)
    g.rotation.set(0, 0, 0)
    g.scale.setScalar(1)
    const swing = d * foot
    if (/leg|foot|Sock|Paw|Boot/.test(name)) {
      g.rotation.x = 0.32 * swing
      g.position.y += Math.max(0, swing) * height * 0.047
    }
    switch (id) {
      case 0:
        if (name === 'Spiral antennae') {
          g.rotation.z = 0.16 * foot + 0.23 * wr
          g.rotation.x = -load * 0.45 + smash * 0.66
          g.scale.z += smash * 0.56
        }
        if (name === 'Brow') g.rotation.z = d * (0.55 * load - 0.19 * smash)
        if (name === 'Wide smile') g.scale.x += 0.15 * smash
        break
      case 1:
        if (name === 'Vine arm') g.rotation.z = d * (0.32 * foot - 0.77 * load + smash * 0.67)
        if (name === 'Violet petals') g.scale.setScalar(1 + 0.06 * nod - 0.26 * load + 0.19 * smash)
        if (name === 'Golden eye') g.scale.y = 1 - 0.77 * load + 0.08 * smash
        break
      case 2:
        if (name === 'Honey mask') g.rotation.z = 0.19 * nod
        break
      case 3:
        if (name === 'Turned head') {
          g.rotation.y = 0.53 + 0.23 * nod
          g.scale.x += 0.48 * load
          g.position.z += 0.23 * height * smash
        }
        break
      case 4:
        if (name === 'Tricolour sleeve') g.rotation.x = -0.56 * swing - 1.05 * load
        if (name === 'Branching horns') g.rotation.z = 0.098 * foot + 0.17 * wr
        if (name === 'Peach snout') g.rotation.z = 0.08 * wr
        break
      case 5:
        if (name === 'Clawed hand') g.rotation.x = 0.61 * swing - 0.94 * load - 1.37 * smash
        if (name === 'Hook tail') g.rotation.y = 0.48 * cos(sway) + 0.64 * load
        if (name === 'Pointed ear') g.rotation.z = d * 0.52 * load
        if (name === 'Silly grin') g.scale.y += 0.19 * smash
        break
      case 6:
        if (name === 'Arm') g.rotation.z = d * (0.27 + 0.19 * foot + 1.27 * load - 0.28 * smash)
        if (name === 'Tiled blue fur') g.scale.setScalar(1 + 0.1 * load + 0.035 * wr)
        if (name === 'Spade tail') g.rotation.y = 0.56 * nod
        break
      case 7:
        if (name === 'Star') {
          g.rotation.y = t * 3
          g.scale.setScalar(1 + 0.31 * nod + 0.77 * load - 0.56 * smash)
        }
        if (name === 'Cupped hands') g.rotation.x = -0.66 * load + 0.36 * smash
        if (name === 'Moss mantle') g.rotation.z = 0.11 * nod
        break
      case 8:
        if (name === 'Ivy staff') {
          g.rotation.x = -0.26 * load + 0.66 * smash
          g.position.y += height * (0.22 * load + 0.044 * bob)
        }
        if (name === 'Stone fists') g.position.y += height * 0.12 * load
        if (name === 'Crooked horns') g.rotation.z = 0.13 * nod
        break
      case 9:
        if (/Fuzzy arm|Heart fingers/.test(name)) g.position.y += 0.063 * height * (1 + nod)
        break
      case 10:
        if (name === 'Fin' || name === 'Long flipper')
          g.rotation.z = d * (0.51 * sin(sway * 1.85) + 0.53 * load)
        if (name === 'Coral lips') g.scale.setScalar(1 + 0.51 * load - 0.24 * smash)
        if (name === 'Mint globe') g.scale.x += 0.16 * load
        break
      case 11:
        if (name === 'Periscope') {
          g.rotation.z = d * (0.26 * foot - 0.31 * load)
          g.scale.y += 0.42 * load
        }
        if (name === 'Peach lips') {
          g.position.z += height * 0.13 * smash
          g.scale.x -= 0.32 * load
        }
        break
      case 12:
        if (name === 'Long ear') g.rotation.x = -0.47 * bob - 0.96 * load + 0.56 * smash
        if (name === 'Paw') g.rotation.x = -0.51 * bob - 1.14 * smash
        if (name === 'Milk teeth') g.position.y -= 0.027 * height * load
        break
      case 13:
        if (name === 'Pink folds') g.scale.setScalar(1 + 0.36 * load + 0.065 * wr - 0.17 * smash)
        if (name === 'Raised hand') g.rotation.z = d * (0.23 * nod + 0.46 * load)
        break
      case 14:
        if (name === 'Citrus bill') g.rotation.x = 0.24 * foot - 0.26 * load + 0.41 * smash
        if (name === 'Mulberry sleeve') g.rotation.z = d * (0.62 * bob + 1.21 * load + 0.21 * wr)
        if (name === 'Swimming trunks') g.rotation.x = 0.58 * swing
        break
      case 15:
        if (name === 'Heavy paw') g.rotation.x = 0.44 * swing - 1.34 * load - 0.32 * smash
        if (name === 'Storm brow') g.rotation.x = 0.13 * load
        if (name === 'Snow coat') g.scale.x += 0.097 * load
        break
      case 16:
        if (name === 'Golden drop') g.rotation.z = 0.27 * nod
        if (name === 'Chest bell') g.rotation.x = 0.24 * foot
        break
      case 17:
        if (name === 'Ox horn') g.rotation.x = 0.4 * load + 0.16 * smash
        if (name === 'Windblown forelock') g.rotation.x = -0.16 * foot - 0.48 * smash
        if (name === 'Folded arm') g.position.y += height * 0.05 * load
        break
      case 18:
        if (name === 'Woven heart') g.scale.setScalar(1 + 0.11 * nod)
        if (name === 'Ridge tail') g.rotation.y = 0.31 * nod
        break
      case 19:
        if (name === 'Rainbow quills') g.scale.setScalar(1 + 0.15 * load + 0.027 * wr)
        if (name === 'Salmon paw') g.scale.setScalar(1 - 0.55 * load)
        if (name === 'Button nose') g.position.z -= height * 0.083 * load
        break
    }
  }
  return parts.length
}
