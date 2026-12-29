import * as T from './three.module.min.js'

const V = T.Vector3,
  C = T.Color,
  pi = Math.PI

const mats = [
  new T.MeshPhongMaterial({
    vertexColors: !0,
    shininess: 19,
    specular: 0x24202c,
    side: T.DoubleSide,
  }),
  new T.MeshPhongMaterial({
    vertexColors: !0,
    shininess: 70,
    specular: 0x616179,
    side: T.DoubleSide,
  }),
]

for (const mat of mats) {
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      '\n float edgeSoft = pow(1.0 - max(0., dot(normal, normalize(vViewPosition))), 3.);\n outgoingLight += edgeSoft * (vec3(0.17,0.115,0.10)+diffuseColor.rgb*.14);\n #include <opaque_fragment>',
    )
  }
}

const spheres = new Map()

export function sculpt(detail = 1) {
  const verts = [],
    normals = [],
    colors = [],
    idx = []
  function vertex(p, n, tone, light) {
    verts.push(p.x, p.y, p.z)
    normals.push(n.x, n.y, n.z)
    const c = new C(tone).multiplyScalar(light)
    colors.push(c.r, c.g, c.b)
  }
  return {
    ball: function ball(x, y, z, w, h, d, tone, rot = 0, pitch = 0, segments = 14, yaw = 0) {
      const k = Math.max(5, Math.round(segments * detail))
      spheres.has(k) || spheres.set(k, new T.SphereGeometry(1, k, Math.max(4, Math.round(0.7 * k))))
      const g = spheres.get(k),
        off = verts.length / 3
      const mat = new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch, yaw, rot)).scale(new V(w, h, d))
      const nm = new T.Matrix3().getNormalMatrix(mat)
      const p = new V(),
        n = new V()
      for (let i = 0; i < g.attributes.position.count; i++) {
        p.fromBufferAttribute(g.attributes.position, i)
        const f = 0.15 * p.y + 0.95
        n.copy(p).applyMatrix3(nm).normalize()
        p.applyMatrix4(mat)
        p.x += x
        p.y += y
        p.z += z
        vertex(p, n, 'function' === typeof tone ? tone(p) : tone, f)
      }
      for (const i of g.index.array) {
        idx.push(off + i)
      }
    },
    tube: function tube(pts, radii, tone, end = tone, count = 10) {
      const curve = new T.CatmullRomCurve3(pts.map((a) => new V(...a)))
      const steps = Math.max(3, Math.round((pts.length - 1) * (count >= 13 ? 5 : 3) * detail)),
        sides = Math.max(5, Math.round(count * detail))
      const frames = curve.computeFrenetFrames(steps, !1),
        off = verts.length / 3
      for (let j = 0; j <= steps; j++) {
        const f = j / steps,
          u = f * (radii.length - 1),
          k = Math.min(radii.length - 2, Math.floor(u))
        const q = u - k
        const from = radii[k],
          to = radii[k + 1]
        const left = 0.5 * (to - radii[Math.max(0, k - 1)])
        const right = 0.5 * (radii[Math.min(k + 2, radii.length - 1)] - from)
        const r = Math.max(
          0.001,
          from + q * (left + q * (3 * (to - from) - 2 * left - right + q * (2 * (from - to) + left + right))),
        )
        const p = curve.getPointAt(f),
          c = new C(tone).lerp(new C(end), f)
        for (let i = 0; i < sides; i++) {
          const a = (i / sides) * pi * 2
          const n = frames.normals[j]
            .clone()
            .multiplyScalar(Math.cos(a))
            .addScaledVector(frames.binormals[j], Math.sin(a))
          vertex(p.clone().addScaledVector(n, r), n, c, 0.94 + 0.09 * n.y)
          const l = off + j * sides + i,
            m = off + j * sides + ((i + 1) % sides)
          j && idx.push(l - sides, m - sides, l, m - sides, m, l)
        }
      }
      for (const j of [0, steps]) {
        if (radii[j ? radii.length - 1 : 0] < 0.001) {
          continue
        }
        const start = off + j * sides
        for (let k = 1; k + 1 < sides; k++) {
          j ? idx.push(start, start + k, start + k + 1) : idx.push(start, start + k + 1, start + k)
        }
      }
    },
    mesh: function mesh(shiny = 0) {
      const g = new T.BufferGeometry()
      for (const [key, a] of [
        ['position', verts],
        ['normal', normals],
        ['color', colors],
      ]) {
        g.setAttribute(key, new T.Float32BufferAttribute(a, 3))
      }
      g.setIndex(idx)
      return new T.Mesh(g, mats[shiny])
    },
    surface: function surface(cols, rows, sample, loop = !1) {
      const n = Math.max(5, Math.round(cols * detail)),
        m = Math.max(3, Math.round(rows * detail))
      const off = verts.length / 3,
        stride = n + 1
      const grid = Array.from(
        {
          length: (m + 1) * stride,
        },
        (_, i) => sample((i % stride) / n, Math.floor(i / stride) / m),
      )
      for (let j = 0; j <= m; j++) {
        for (let i = 0; i <= n; i++) {
          const k = j * stride + i,
            at = off + k
          const [p, c, ao = 1] = grid[k]
          const du = grid[i < n ? k + 1 : loop ? k - n + 1 : k][0]
            .clone()
            .sub(grid[i > 0 ? k - 1 : loop ? k + n - 1 : k][0])
          const dv = grid[j < m ? k + stride : k][0].clone().sub(grid[j > 0 ? k - stride : k][0])
          vertex(p, du.cross(dv).normalize(), c, ao)
          i && j && idx.push(at - stride - 1, at - stride, at, at - stride - 1, at, at - 1)
        }
      }
    },
  }
}
