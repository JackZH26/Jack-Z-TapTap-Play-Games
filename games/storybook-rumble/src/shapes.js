import * as T from './vendor/three.module.min.js'

export { T }

export function group(parent, x = 0, y = 0, z = 0) {
  let g = new T.Group()
  parent?.add(g)
  g.position.set(x, y, z)
  return g
}

const mats = new Map(),
  geos = new Map()

export function paint(c) {
  if (c.isMaterial) {
    return c
  }
  mats.has(c) ||
    mats.set(
      c,
      new T.MeshStandardMaterial({
        color: c,
        roughness: 0.84,
      }),
    )
  return mats.get(c)
}

export function mesh(g, geo, color, x = 0, y = 0, z = 0) {
  let m = new T.Mesh(geo, paint(color))
  m.position.set(x, y, z)
  g.add(m)
  return m
}

function shared(k, fn) {
  geos.has(k) || geos.set(k, fn())
  return geos.get(k)
}

export function ball(g, c, x, y, z, w, h = w, d = w, n = 12) {
  const m = mesh(
    g,
    shared('s' + n, () => new T.SphereGeometry(1, n, Math.max(3, ((2 * n) / 3) | 0))),
    c,
    x,
    y,
    z,
  )
  m.scale.set(w, h, d)
  return m
}

export function box(g, c, x, y, z, w, h, d, b = 0) {
  let geo = shared(['b', w, h, d, b].join(), () => {
    let s = b ? 4 : 1,
      geo = new T.BoxGeometry(w, h, d, s, s, s)
    if (b) {
      let a = geo.attributes.position,
        n = geo.attributes.normal,
        v = new T.Vector3(),
        p = new T.Vector3(),
        f = new T.Vector3(0.5 * w - b, 0.5 * h - b, 0.5 * d - b)
      for (let i = 0; i < a.count; i++) {
        v.fromBufferAttribute(a, i)
        for (let k of ['x', 'y', 'z']) {
          Math.abs(v[k]) > 0.0001 && Math.abs(v[k]) < f[k] + b - 0.0001 && (v[k] = Math.sign(v[k]) * f[k])
        }
        p.copy(v).clamp(f.clone().negate(), f)
        v.sub(p).normalize()
        n.setXYZ(i, v.x, v.y, v.z)
        p.addScaledVector(v, b)
        a.setXYZ(i, p.x, p.y, p.z)
      }
    }
    return geo
  })
  return mesh(g, geo, c, x, y, z)
}

export function cyl(g, c, x, y, z, top, bot, h, n = 12) {
  return mesh(
    g,
    shared(['c', top, bot, h, n].join(), () => new T.CylinderGeometry(top, bot, h, n)),
    c,
    x,
    y,
    z,
  )
}

export function hoop(g, c, x, y, z, r, w, n = 32) {
  return mesh(
    g,
    shared(['h', r, w, n].join(), () => new T.TorusGeometry(r, w, n > 17 ? 6 : 4, n)),
    c,
    x,
    y,
    z,
  )
}

export function rod(g, c, a, b, r, R = r, n = 8) {
  let v = new T.Vector3(...b).sub(new T.Vector3(...a)),
    o = cyl(g, c, ...a, R, r, v.length(), n)
  o.position.addScaledVector(v, 0.5)
  o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize())
  return o
}

export function curl(g, c, pts, n = 9) {
  let path = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))),
    m = 3 * (pts.length - 1),
    F = path.computeFrenetFrames(m, !1),
    v = [],
    ids = []
  for (let j = 0; j <= m; j++) {
    let a = j / 3,
      l = Math.min(pts.length - 2, Math.floor(a)),
      r = pts[l][3] + (a - l) * (pts[l + 1][3] - pts[l][3])
    for (let i = 0; i < n; i++) {
      let t = (i / n) * 2 * Math.PI,
        q = path
          .getPoint(j / m)
          .addScaledVector(F.normals[j], r * Math.cos(t))
          .addScaledVector(F.binormals[j], r * Math.sin(t))
      v.push(...q.toArray())
      if (j < m) {
        let k = j * n + i,
          u = j * n + ((i + 1) % n)
        ids.push(k, u, u + n, k, u + n, k + n)
      }
    }
  }
  let geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  geo.setIndex(ids)
  geo.computeVertexNormals()
  return mesh(g, geo, c)
}

export function merge(root, mat = solid) {
  let lite = [],
    surface = [],
    uv = [],
    xyz = [],
    col = [],
    nor = [],
    idx = [],
    normal = new T.Matrix3(),
    p = new T.Vector3()
  root.updateWorldMatrix(!0, !0)
  let inv = root.matrixWorld.clone().invert(),
    transform = new T.Matrix4()
  root.traverse((o) => {
    if (!o.isMesh) {
      return
    }
    let g = mat.geometryFor?.(o) ?? o.geometry,
      a = g.attributes.position,
      b = g.attributes.normal,
      k = xyz.length / 3,
      c = o.material.color
    const id = mat.classify?.(o, c.getHex()) ?? 0
    transform.multiplyMatrices(inv, o.matrixWorld)
    normal.getNormalMatrix(transform)
    for (let i = 0; i < a.count; i++) {
      p.fromBufferAttribute(a, i).applyMatrix4(transform)
      xyz.push(p.x, p.y, p.z)
      p.fromBufferAttribute(b, i).applyNormalMatrix(normal)
      nor.push(p.x, p.y, p.z)
      mat.classify && surface.push(id)
      if (mat.map) {
        let u = g.attributes.paintUV
        uv.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0)
      }
      if (g.attributes.color) {
        p.fromBufferAttribute(g.attributes.color, i)
        col.push(p.x * c.r, p.y * c.g, p.z * c.b)
      } else {
        col.push(c.r, c.g, c.b)
      }
    }
    if (mat.gameIndices) {
      let indices = mat.gameIndices(g) ?? g.index?.array
      if (indices) {
        for (let i of indices) {
          lite.push(k + i)
        }
      } else {
        for (let i = 0; i < a.count; i++) {
          lite.push(k + i)
        }
      }
    }
    if (g.index) {
      for (let i of g.index.array) {
        idx.push(k + i)
      }
    } else {
      for (let i = 0; i < a.count; i++) {
        idx.push(k + i)
      }
    }
  })
  if (!xyz.length) {
    return
  }
  let g = new T.BufferGeometry()
  for (let [k, a] of [
    ['position', xyz],
    ['normal', nor],
    ['color', col],
  ]) {
    g.setAttribute(k, new T.Float32BufferAttribute(a, 3))
  }
  surface.length && g.setAttribute('finishID', new T.Uint8BufferAttribute(surface, 1))
  uv.length && g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  root.clear()
  let obj = mesh(root, g, mat)
  obj.castShadow = !0
  obj.receiveShadow = !0
  if (lite.length && lite.length < idx.length) {
    const Attribute = xyz.length / 3 >= 65535 ? T.Uint32BufferAttribute : T.Uint16BufferAttribute
    obj.gameIndex = new Attribute(lite, 1)
  }
  return obj
}

export const solid = new T.MeshStandardMaterial({
  vertexColors: !0,
  roughness: 0.84,
})
