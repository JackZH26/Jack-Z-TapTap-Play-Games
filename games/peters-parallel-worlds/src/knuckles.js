import * as T from 'three'

// The original glove has separate metal shells, axles and end caps in a
// single draw. Reconstruct their links without depending on vertex order.
function parts(g) {
  const pos = g.attributes.position,
    n = pos.count,
    ix = g.index
  const ids = Array.from({ length: n }, (_, i) => i)
  function root(i) {
    while (ids[i] !== i) {
      ids[i] = ids[ids[i]]
      i = ids[i]
    }
    return i
  }
  for (let i = 0; i < ix.count; i += 3) {
    const a = root(ix.getX(i))
    ids[root(ix.getX(i + 1))] = a
    ids[root(ix.getX(i + 2))] = a
  }
  const groups = new Map()
  for (let i = 0; i < n; i++) {
    const k = root(i)
    if (!groups.has(k)) groups.set(k, [])
    groups.get(k).push(i)
  }
  const v = new T.Vector3(),
    out = []
  for (const indices of groups.values()) {
    const c = new T.Vector3()
    for (const i of indices) c.add(v.fromBufferAttribute(pos, i))
    c.divideScalar(indices.length)
    const { x, y, z } = c
    if (z > 0.4 && ((x < -0.46 && y > -0.37) || (x < -0.32 && z > 0.77 && y > -0.45))) {
      out.push({ indices, id: 4, tip: y < -0.15 })
      continue
    }
    if (y > -0.365 || indices.length < 6) continue
    const id = T.MathUtils.clamp(Math.round((z + 0.6) / 0.41), 0, 3)
    // Meshopt can weld a tube to one of its caps. Its furthest
    // point stays beyond the knuckle, even when its centroid moves.
    const tip = indices.some((i) => pos.getX(i) < -0.3)
    out.push({ indices, id, tip })
  }
  return out
}

// Sample forward kinematics into a small morph palette once. The deployed
// glove keeps its texture, wet specular, vertex colours and single draw call.
export function articulate(hand) {
  const g = hand.geometry
  const shells = parts(g),
    count = 6
  const vec = new T.Vector3(),
    zAxis = new T.Vector3(0, 0, 1)
  const pivots = [
    [
      [0.3, -0.34],
      [-0.024, -0.68],
    ],
    [
      [0.26, -0.34],
      [-0.079, -0.81],
    ],
    [
      [0.22, -0.34],
      [-0.104, -0.72],
    ],
    [
      [0.18, -0.34],
      [-0.135, -0.68],
    ],
    [
      [-0.37, 0.33],
      [-0.64, -0.086],
    ],
  ].map((pair) => pair.map(([x, y]) => new T.Vector3(x, y, 0)))
  for (const name of ['position', 'normal']) {
    const src = g.attributes[name],
      targets = (g.morphAttributes[name] = [])
    for (let k = 1; k <= count; k++) {
      const dst = new T.Float32BufferAttribute(new Float32Array(3 * src.count), 3)
      for (let i = 0; i < src.count; i++) dst.setXYZ(i, src.getX(i), src.getY(i), src.getZ(i))
      for (const { indices, id, tip } of shells) {
        const [base, end] = pivots[id]
        const u = T.MathUtils.smoothstep(k / count, Math.max(0, (3 - id) * 0.055), 1)
        const a = [0.54, 0.56, 0.62, 0.63, -0.21][id] * u
        const b = [1.57, 1.5, 1.55, 1.55, -0.82][id] * u
        function rotate(joint, theta) {
          if (name === 'position') vec.sub(joint)
          vec.applyAxisAngle(zAxis, theta)
          if (name === 'position') vec.add(joint)
        }
        for (const i of indices) {
          vec.fromBufferAttribute(src, i)
          if (tip) rotate(end, b)
          rotate(base, a)
          dst.setXYZ(i, vec.x, vec.y, vec.z)
        }
      }
      targets.push(dst)
    }
  }
  hand.updateMorphTargets()
  return (value) => {
    const w = hand.morphTargetInfluences
    const t = T.MathUtils.clamp(value, 0, 1) * count
    for (let k = 0; k < count; k++) w[k] = Math.max(0, 1 - Math.abs(t - k - 1))
  }
}
