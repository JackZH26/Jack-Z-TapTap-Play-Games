import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { MeshBVH, acceleratedRaycast } from 'three-mesh-bvh'
import { mega } from './mega'
import { electric } from './coachwork'
const black = '#11151a',
  trim = '#242930',
  tyre = '#161619',
  alloy = '#bbc3cc',
  glass = '#1d3744',
  led = '#eefbff',
  red = '#e60414',
  gold = '#dc9c49',
  plate = '#12141b',
  rubber = '#101014',
  badge = '#11141d'
export function model(c, material) {
  const pieces = [],
    shell = []
  // Interpolate normals across unequal panel tessellations on a 75 mm lattice.
  // A separate field keeps the hard trim, wheels and lamps out of the filter.
  function smoothShell() {
    const grid = new Map(),
      cells = []
    for (const [g, dir] of shell) {
      const p = g.attributes.position.array,
        n = g.attributes.normal.array
      for (let j = 0; j < p.length; j += 3) {
        const x = p[j] * 13 + 0.38,
          y = p[j + 1] * 13 + 0.373,
          z = p[j + 2] * 13 + 0.17
        const i = Math.floor(x),
          k = Math.floor(y),
          l = Math.floor(z)
        const dx = x - i,
          dy = y - k,
          dz = z - l,
          base = i + k * 64 + l * 4096
        const influence = Math.abs(n[j]) + Math.abs(n[j + 1]) + Math.abs(n[j + 2])
        if (influence < 0.001) continue
        cells.push([n, j, dir, base, dx, dy, dz, Math.abs(p[j + 2]), p[j + 1]])
        for (let q = 0; q < 8; q++) {
          const key = base + (q & 1 ? 1 : 0) + (q & 2 ? 64 : 0) + (q & 4 ? 4096 : 0)
          const a = (q & 1 ? dx : 1 - dx) * (q & 2 ? dy : 1 - dy) * (q & 4 ? dz : 1 - dz) * dir
          let acc = grid.get(key)
          if (!acc) {
            acc = [0, 0, 0]
            grid.set(key, acc)
          }
          acc[0] += a * n[j]
          acc[1] += a * n[j + 1]
          acc[2] += a * n[j + 2]
        }
      }
    }
    for (let q of grid.values()) {
      const a = 1 / (Math.hypot(...q) || 1)
      q[0] *= a
      q[1] *= a
      q[2] *= a
    }
    for (const [n, j, dir, base, dx, dy, dz, z, y] of cells) {
      let X = 0,
        H = 0,
        Z = 0
      for (let q = 0; q < 8; q++) {
        const key = base + (q & 1 ? 1 : 0) + (q & 2 ? 64 : 0) + (q & 4 ? 4096 : 0)
        const a = (q & 1 ? dx : 1 - dx) * (q & 2 ? dy : 1 - dy) * (q & 4 ? dz : 1 - dz) * dir
        const b = grid.get(key)
        X += a * b[0]
        H += a * b[1]
        Z += a * b[2]
      }
      const w = Math.max(0.37, Math.min(0.97, (z - c.L * 0.289) * 1.69 + (y > 0.67 ? 0.45 : 0.11)))
      const gain = w / (Math.hypot(X, H, Z) || 1)
      n[j] = n[j] * (1 - w) + gain * X
      n[j + 1] = n[j + 1] * (1 - w) + gain * H
      n[j + 2] = n[j + 2] * (1 - w) + gain * Z
    }
    for (let [g, , color] of shell) part(g, color)
  }
  const finishes = new Map([
    ['#fefdfc', 7],
    [plate, 8],
    [badge, 9],
    [glass, 1],
    [tyre, 2],
    [led, 3],
    [red, 4],
    [alloy, 5],
    [gold, 5],
    [trim, 6],
    [black, 6],
    [rubber, 6],
    ['#fff6e8', 0.25],
  ])
  for (const c of [
    '#080d13',
    '#15191d',
    '#14151b',
    '#11121d',
    '#161925',
    '#0b0d10',
    '#07080b',
    '#12151b',
    '#0c1018',
    '#161621',
    '#202229',
    '#24262c',
    '#303238',
    '#393d43',
    '#121317',
    '#262b35',
    '#292b33',
  ])
    finishes.set(c, 6)
  for (const c of ['#172431', '#162331', '#142739', '#410910', '#142339', '#283038', '#43596c'])
    finishes.set(c, 5.377)
  finishes.set('#a2f5ff', 3)
  const rgb = new Map()
  function part(g, color, x = 0, Y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    if (g.index) g = g.toNonIndexed()
    if (!g.attributes.uv)
      g.setAttribute('uv', new T.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2))
    if (rx || ry || rz) g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz)))
    if (x || Y || z) g.translate(x, Y, z)
    const n = g.attributes.position.count,
      a = new Float32Array(n * 3),
      m = new Float32Array(n)
    let v = rgb.get(color)
    if (!v) {
      v = new T.Color(color)
      rgb.set(color, v)
    }
    m.fill(finishes.get(color) ?? 0)
    for (let i = 0; i < a.length; i += 3) {
      a[i] = v.r
      a[i + 1] = v.g
      a[i + 2] = v.b
    }
    g.setAttribute('color', new T.BufferAttribute(a, 3))
    g.setAttribute('finish', new T.BufferAttribute(m, 1))
    pieces.push(g)
  }
  function box(color, x, Y, z, a, d, e, radius = 0, rx = 0, ry = 0, rz = 0) {
    part(
      radius ? new RoundedBoxGeometry(a, d, e, 1, radius) : new T.BoxGeometry(a, d, e),
      color,
      x,
      Y,
      z,
      rx,
      ry,
      rz,
    )
  }
  function cyl(col, x, Y, z, R, D, rx = 0, rz = 0, n = 32) {
    part(new T.CylinderGeometry(R, R, D, n), col, x, Y, z, rx, 0, rz)
  }
  function line(col, R, points, step = 0) {
    if (points.length < 2) return
    const path = new T.CatmullRomCurve3(
      points.map((q) => new T.Vector3(...q)),
      false,
      'catmullrom',
      0.38,
    )
    const n = step || Math.max(2, Math.round(points.length * (c.id === 1 ? 1.6 : 1.17)))
    part(new T.TubeGeometry(path, n, R, R > 0.012 ? 7 : 5, false), col)
  }
  function patch(col, N, M, fn, dir = 0) {
    const positions = new Float32Array((M + 1) * (N + 1) * 3),
      indices = new Uint32Array(N * M * 6)
    let p = 0,
      k = 0
    for (let j = 0; j <= M; j++)
      for (let i = 0; i <= N; i++) {
        let v = fn(i / N, j / M)
        positions[p++] = v[0]
        positions[p++] = v[1]
        positions[p++] = v[2]
        if (i * j) {
          const a = j * (N + 1) + i
          indices[k++] = a - N - 2
          indices[k++] = a - N - 1
          indices[k++] = a
          indices[k++] = a - N - 2
          indices[k++] = a
          indices[k++] = a - 1
        }
      }
    let g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(positions, 3))
    g.setIndex(new T.BufferAttribute(indices, 1))
    g.computeVertexNormals()
    if (dir) shell.push([g, dir, col])
    else part(g, col)
  }
  const tools = {
    patch,
    box,
    cyl,
    line,
    part,
    alloy,
    glass,
    black,
    red,
    trim,
    tyre,
    led,
    gold,
    plate,
    rubber,
    badge,
  }
  if (c.type === 'mega') mega(tools)
  else electric(c, tools)
  smoothShell()
  const geo = mergeGeometries(pieces)
  geo.boundsTree = new MeshBVH(geo, { maxLeafTris: 10 })
  const mesh = new T.Mesh(geo, material)
  mesh.raycast = acceleratedRaycast
  return mesh
}
