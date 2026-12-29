import * as T from 'three'
const { sin, cos, PI, min, max, exp } = Math
const bound = (x) => min(1, max(-1, x))
// A short satin cape. The top seam is pinned to two brooches on the back
// of the shell. Spring lag travels from the seam to the hem. Integrate in
// small steps even on a slow phone to keep the fabric length bounded.
export function cape(body) {
  const cols = 28,
    rows = 15,
    n = cols + 1,
    g = new T.BufferGeometry()
  const pos = new T.BufferAttribute(new Float32Array(3 * n * (rows + 1)), 3).setUsage(T.DynamicDrawUsage)
  const colors = [],
    indices = []
  const silk = new T.Color(0xe40827),
    gold = new T.Color(0xffba40)
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const k = j * n + i
      if (i < cols && j < rows) indices.push(k, k + n, k + 1, k + 1, k + n, k + n + 1)
      const c = j === rows || i === 0 || i === cols ? gold : silk
      colors.push(c.r, c.g, c.b)
    }
  g.setAttribute('position', pos)
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setIndex(indices)
  const cloth = new T.Mesh(
    g,
    new T.MeshPhongMaterial({ side: T.DoubleSide, vertexColors: true, shininess: 23, specular: 0x7a4141 }),
  )
  cloth.name = 'Cape'
  cloth.frustumCulled = false
  body.add(cloth)
  for (const i of [-1, 1]) {
    const brooch = new T.Mesh(
      new T.SphereGeometry(0.061, 14, 9),
      new T.MeshPhongMaterial({ color: 0xffb320, shininess: 65 }),
    )
    brooch.position.set(i * 0.47, 0.053, 0.405)
    body.add(brooch)
  }
  const strips = Array.from({ length: rows + 1 }, () => ({ lift: 0, v: 0, drift: 0, w: 0 }))
  let lastRot,
    lastHeight,
    fall = 0,
    turn = 0
  return (dt, t, heading, y, pace, hit, windup, spin, rush, heat) => {
    const a = heading - (lastRot ?? heading),
      h = y - (lastHeight ?? y)
    lastRot = heading
    lastHeight = y
    if (dt > 0) {
      turn += (bound(-Math.atan2(sin(a), cos(a)) / (dt * 6)) - turn) * (1 - exp(-16 * dt))
      fall += (bound(-h / (dt * 4)) - fall) * (1 - exp(-14 * dt))
    }
    const top = strips[0]
    top.lift = min(
      1.35,
      0.08 +
        0.73 * pace +
        0.52 * fall +
        0.46 * hit +
        0.61 * spin +
        1.18 * rush +
        0.28 * heat +
        0.074 * sin(t * 4.6),
    )
    top.drift = 0.66 * turn + 0.2 * windup + 0.06 * sin(t * 4.4)
    for (let left = dt; left > 0; left -= 1 / 110) {
      const step = min(left, 1 / 110)
      for (let i = 1; i <= rows; i++) {
        const prev = strips[i - 1],
          r = strips[i]
        r.v += (2200 * (0.59 * top.lift + 0.41 * prev.lift - r.lift) - 71 * r.v) * step
        r.w += (1820 * (0.5 * top.drift + 0.5 * prev.drift - r.drift) - 64 * r.w) * step
        r.lift += step * r.v
        r.drift += step * r.w
      }
    }
    for (let i = 0; i <= cols; i++) {
      const u = (2 * i) / cols - 1,
        edge = Math.abs(u) ** 3
      // U-shaped neckline stays below the white W.
      let x = 0.47 * u,
        y = -0.287 + 0.34 * edge,
        z = 0.56 - 0.164 * edge
      for (let j = 0; j <= rows; j++) {
        const v = j / rows,
          q = strips[j],
          ruffle = sin(u * 8.3 + t * 4 - 4.8 * v)
        if (j) {
          const len = (0.57 + 0.235 * edge - 0.075 * u * u + 0.025 * cos(u * PI * 3)) / rows
          const angle =
            0.39 +
            q.lift * 0.8 +
            v * (0.17 * sin(5 * v - t * (5 + pace * 9) + u * 2) + 0.24 * fall) +
            0.1 * ruffle
          x += len * (q.drift * v + u * 0.275)
          y -= len * cos(angle)
          z += len * sin(angle)
        }
        pos.setXYZ(
          j * n + i,
          x,
          y + v * 0.042 * ruffle,
          z + v * (0.077 * sin(u * 11 + 2 * v + 0.3 * sin(t * 5)) + 0.036 * ruffle),
        )
      }
    }
    pos.needsUpdate = true
    g.computeVertexNormals()
  }
}
