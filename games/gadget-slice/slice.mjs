import * as T from './three.mjs'

const V = T.Vector3

function arrays() {
  return {
    p: [],
    n: [],
    i: [],
  }
}

function build({ p, n, i }) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3))
  g.setIndex(i)
  return g
}

export function assemble(parts, angle = 0.199, offset = 0, spread = !1, solid = !1) {
  let dir = new V(Math.cos(angle), Math.sin(angle), 0),
    north = new V(-dir.y, dir.x, 0)
  const stats = {
      rings: 0,
      unclosed: 0,
      faces: 0,
      parts: 0,
      cut: new Set(),
    },
    root = new T.Group()
  root.name = solid ? 'G01 · whole' : 'G01 · opened'
  const sides = []
  for (let k of solid ? [0] : [1, -1]) {
    let side = new T.Group()
    side.name = k > 0 ? 'Upper' : k < 0 ? 'Lower' : 'Body'
    root.add(side)
    sides.push(side)
    const batches = new Map()
    function batch(m, name) {
      let id = m.name
      batches.has(id) ||
        batches.set(id, {
          m,
          name,
          ...arrays(),
        })
      return batches.get(id)
    }
    for (let part of parts) {
      let { g, m, cut, label, section } = part
      if ('art' === section && (solid || !spread)) {
        continue
      }
      if (!solid && spread && ('Basket hub' === label || 'Rear lid' === label)) {
        continue
      }
      const slope =
        !spread || solid
          ? 0
          : 'outer' === section
            ? 'Glass' == label
              ? 0.173
              : 'Dial' == label
                ? 0.072
                : 0.272
            : 'liner' === section
              ? 0.061
              : 'barrel' === section
                ? 0.024
                : 0
      const normal = north.clone().multiplyScalar(k)
      normal.z = -slope
      const reveal = !solid && part.trim ? Math.min(0.19, 0.31 * Math.max(0, g.boundingBox.max.z)) : 0
      const d0 = k * offset + reveal + 0.85 * slope + ('Aperture' === label ? 0.115 : 0),
        pa = g.attributes.position.array,
        no = g.attributes.normal.array,
        ii = g.index.array
      g.boundingBox || g.computeBoundingBox()
      const box = g.boundingBox
      if (!solid) {
        const dot = (a, b) =>
          normal.x * (normal.x < 0 ? a.x : b.x) +
          normal.y * (normal.y < 0 ? a.y : b.y) +
          normal.z * (normal.z < 0 ? a.z : b.z) -
          d0
        if (dot(box.min, box.max) < 0) {
          continue
        }
        if (dot(box.max, box.min) < 0) {
          const dist = new Float64Array(pa.length / 3)
          for (let j = 0; j < dist.length; j++) {
            const d = pa[3 * j] * normal.x + pa[3 * j + 1] * normal.y + pa[3 * j + 2] * normal.z - d0
            dist[j] = Math.abs(d) < 1e-7 ? 1e-7 : d
          }
          const out = batch(m, label)
          const id = new Int32Array(dist.length),
            edges = new Map(),
            graph = new Map()
          function add(i) {
            if (id[i]) {
              return id[i] - 1
            }
            let q = out.p.length / 3,
              j = 3 * i
            out.p.push(pa[j], pa[j + 1], pa[j + 2])
            out.n.push(no[j], no[j + 1], no[j + 2])
            id[i] = q + 1
            return q
          }
          function meet(a, b) {
            let key = a > b ? a * dist.length + b : b * dist.length + a
            if (edges.has(key)) {
              return edges.get(key)
            }
            let t = dist[a] / (dist[a] - dist[b]),
              u = 1 - t,
              r = out.p.length / 3
            a *= 3
            b *= 3
            let x = u * pa[a] + t * pa[b],
              y = u * pa[a + 1] + t * pa[b + 1],
              z = u * pa[a + 2] + t * pa[b + 2]
            out.p.push(x, y, z)
            let nx = u * no[a] + t * no[b],
              ny = u * no[a + 1] + t * no[b + 1],
              nz = u * no[a + 2] + t * no[b + 2],
              l = Math.hypot(nx, ny, nz) || 1
            out.n.push(nx / l, ny / l, nz / l)
            let token = [x, y, z].map((v) => Math.round(1e6 * v)).join('_')
            graph.has(token) ||
              graph.set(token, {
                v: new V(x, y, z),
                q: [],
              })
            const entry = {
              r,
              node: graph.get(token),
            }
            edges.set(key, entry)
            return entry
          }
          for (let q = 0; q < ii.length; q += 3) {
            let a = ii[q],
              b = ii[q + 1],
              c = ii[q + 2],
              A = dist[a] > 0,
              B = dist[b] > 0,
              C = dist[c] > 0
            if (!A && !B && !C) {
              continue
            }
            if (A && B && C) {
              out.i.push(add(a), add(b), add(c))
              continue
            }
            A === B ? ([a, b, c] = [c, a, b]) : A === C && ([a, b, c] = [b, c, a])
            let u = meet(a, b),
              v = meet(a, c)
            if (u.node !== v.node) {
              u.node.q.push(v.node)
              v.node.q.push(u.node)
            }
            dist[a] > 0 ? out.i.push(add(a), u.r, v.r) : out.i.push(u.r, add(b), add(c), u.r, add(c), v.r)
          }
          let w = normal.clone().normalize().negate(),
            axis = new V().crossVectors(w, dir),
            rings = []
          for (let a of graph.values()) {
            if (a.used || !a.q.length) {
              continue
            }
            let last,
              seq = [],
              p = a
            while (p && !p.used) {
              last = p
              p.used = !0
              seq.push(p.v)
              p = p.q.find((x) => !x.used)
            }
            if (seq.length < 3) {
              continue
            }
            last.q.includes(a) || stats.unclosed++
            let points = seq.map((v) => new T.Vector2(v.dot(dir), v.dot(axis)))
            rings.push({
              seq,
              points,
              size: Math.abs(T.ShapeUtils.area(points)),
            })
            stats.rings++
          }
          function contains(poly, p) {
            let c = !1
            for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
              let a = poly[i],
                b = poly[j]
              a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x && (c = !c)
            }
            return c
          }
          rings.sort((a, b) => b.size - a.size)
          for (let i = 0; i < rings.length; i++) {
            let r = rings[i]
            r.holes = []
            for (let j = i - 1; j >= 0; j--) {
              let a = rings[j]
              if (contains(a.points, r.points[0])) {
                if (!a.inner) {
                  a.holes.push(r)
                  r.inner = !0
                }
                break
              }
            }
          }
          for (let r of rings) {
            if (r.inner || r.size < 1e-11) {
              continue
            }
            let f = T.ShapeUtils.triangulateShape(
              r.points,
              r.holes.map((h) => h.points),
            )
            const cap = batch(cut, label + ' · face'),
              base = cap.p.length / 3
            for (let ring of [r, ...r.holes]) {
              for (let v of ring.seq) {
                cap.p.push(v.x, v.y, v.z)
                cap.n.push(w.x, w.y, w.z)
              }
            }
            for (let [a, b, c] of f) {
              cap.i.push(base + a, base + b, base + c)
            }
            stats.faces += f.length
            stats.cut.add(label)
          }
          continue
        }
      }
      let out = batch(m, label),
        base = out.p.length / 3
      for (let q = 0; q < pa.length; q++) {
        out.p.push(pa[q])
        out.n.push(no[q])
      }
      for (let q = 0; q < ii.length; q++) {
        out.i.push(ii[q] + base)
      }
    }
    for (let pack of batches.values()) {
      if (!pack.i.length) {
        continue
      }
      let mesh = new T.Mesh(build(pack), pack.m)
      mesh.name = pack.name + ' / ' + pack.m.name
      side.add(mesh)
      stats.parts++
    }
  }
  return {
    root,
    sides,
    stats,
    dir,
    north,
    offset,
    spread,
  }
}

export function setOpen(model, amount, fall = 0) {
  const { sides, dir, north, offset } = model
  let pivot = north.clone().multiplyScalar(offset)
  sides.forEach((obj, j) => {
    let sign = j ? -1 : 1
    obj.quaternion.setFromAxisAngle(
      dir,
      -sign * (amount * (model.spread ? (j ? 0.15 : 0.138) : 0.48) + 0.52 * fall),
    )
    obj.position
      .copy(pivot)
      .sub(pivot.clone().applyQuaternion(obj.quaternion))
      .addScaledVector(north, sign * (amount * (model.spread ? 0.137 : 0.273) + 0.35 * fall))
    obj.position.x += sign * fall * 0.31
    obj.position.y -= fall * fall * 2.3
  })
}
