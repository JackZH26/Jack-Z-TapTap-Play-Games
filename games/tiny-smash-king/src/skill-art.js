import * as T from 'three'
import { point, angleAt, flight, landing, sat } from './skills.js'

const { sin, cos, PI, min, max } = Math
const tau = 2 * PI
const candy = [0xff395e, 0xff983d, 0xffdc4c, 0x47ecd1, 0x4887ff, 0xd178ff]
function sugarStar() {
  const path = new T.Shape()
  for (let i = 0; i < 10; i++) {
    const a = PI * 0.5 + i * PI * 0.2,
      r = i % 2 ? 0.49 : 1
    path[i ? 'lineTo' : 'moveTo'](r * cos(a), r * sin(a))
  }
  path.closePath()
  return new T.ExtrudeGeometry(path, {
    depth: 0.24,
    bevelSegments: 2,
    bevelSize: 0.085,
    bevelThickness: 0.09,
  })
}
// One streamed trail mesh for the eight attacks. Opaque stars, shards and
// the collapsing core are pooled and remain in the island's depth buffer.
export function skillArt(scene) {
  const root = new T.Group()
  scene.add(root)
  const g = new T.BufferGeometry()
  const attr = (key, n) => {
    const a = new T.BufferAttribute(new Float32Array(n * 13824), n).setUsage(T.DynamicDrawUsage)
    g.setAttribute(key, a)
    return a
  }
  const xyz = attr('position', 3),
    rgba = attr('color', 4)
  const mat = new T.MeshBasicMaterial({
    vertexColors: true,
    depthWrite: false,
    transparent: true,
    side: T.DoubleSide,
  })
  mat.forceSinglePass = true
  const trails = new T.Mesh(g, mat)
  trails.frustumCulled = false
  trails.renderOrder = 4
  root.add(trails)
  const star = sugarStar(),
    crystal = new T.OctahedronGeometry(1),
    ball = new T.SphereGeometry(1, 32, 20)
  const pool = Array.from({ length: 46 }, () => {
    const mesh = new T.Mesh(star, new T.MeshStandardMaterial({ roughness: 0.23, metalness: 0.12 }))
    root.add(mesh)
    return mesh
  })
  let used = 0,
    n = 0
  function solid(geo, x, y, z, r, h, col, emission = 0.23) {
    const m = pool[used++]
    m.geometry = geo
    m.visible = true
    m.position.set(x, y, z)
    m.scale.set(r, h, r)
    m.rotation.set(0, 0, 0)
    m.material.color.setHex(col)
    m.material.emissive.setHex(col).multiplyScalar(emission)
    return m
  }
  const pigment = new T.Color()
  function vertex(p, alpha) {
    xyz.setXYZ(n, p.x, p.y, p.z)
    rgba.setXYZW(n++, pigment.r, pigment.g, pigment.b, alpha)
  }
  function band(count, color, fn) {
    pigment.setHex(color)
    let old = fn(0)
    for (let i = 1; i <= count; i++) {
      const e = fn(i / count)
      vertex(old[0], old[2])
      vertex(old[1], old[2])
      vertex(e[0], e[2])
      vertex(e[0], e[2])
      vertex(old[1], old[2])
      vertex(e[1], e[2])
      old = e
    }
  }
  const sphere = (o, a, r, h) => ({ x: o.x + sin(a) * r, y: h, z: o.z + cos(a) * r })
  function ring(o, r, y, w, color, a) {
    if (r <= 0 || a <= 0) return
    band(52, color, (t) => [sphere(o, t * tau, r, y), sphere(o, t * tau, max(0.01, r - w), y), a])
  }
  function line(a, b, w, color, alpha, jitter = 0) {
    band(jitter ? 12 : 1, color, (f) => {
      const x = a.x + (b.x - a.x) * f,
        y = a.y + (b.y - a.y) * f,
        z = a.z + (b.z - a.z) * f
      const noise = jitter * sin(f * PI)
      const q = { x: x + noise * sin(f * 77), y: y + noise * sin(137 * f), z: z + noise * cos(f * 81) }
      return [q, { x: q.x + w * 0.54, y: q.y + w, z: q.z + w * 0.32 }, alpha]
    })
  }
  function lightning(a, b, f) {
    line(a, b, 0.222, 0x4872ff, 0.94 * f, 0.396)
    line(a, b, 0.088, 0xb6fbff, 1, 0.396)
    line(a, b, 0.037, 0xffffff, 0.94, 0.396)
  }
  function hit(q, t, r, c) {
    const f = t / 0.48
    if (f < 0 || f > 1) return
    ring(q, r * (1 - (1 - f) ** 2), 0.29 + 0.12 * f, 0.31 * (1 - f), c, 1 - f)
    ring(q, r * f * 0.85, 0.187, 0.11, 0xffffff, 1 - f)
  }
  return (s, p, head, camera) => {
    root.visible = s.active
    if (!s.active) return
    const t = s.time,
      id = s.id,
      o = s.origin,
      fade = sat((s.duration - t) * 5)
    n = used = 0
    if (id === 'spin') {
      const a = angleAt(t),
        k = sat(t * 7) * fade
      for (let i = 0; i < 4; i++) {
        band(36, [0x78f6ff, 0xffae1a, 0xfff5a3, 0xffffff][i], (f) => {
          const angle = -a + i * 1.57 + f * 4.75
          const rad = (1.12 + i * 0.31 + 0.66 * f) * k,
            y = 0.26 + i * 0.36 + f * 0.61 + 0.087 * sin(angle * 2)
          return [
            sphere(p, angle, rad, y),
            sphere(p, angle, rad + 0.058, y + (0.11 + i * 0.039) * (1 - f)),
            (0.94 - f * 0.84) * k,
          ]
        })
      }
      for (let i = 0; i < 8; i++) {
        const at = sphere(p, (i * PI) / 4 - a * 0.75, 2.34 * k, 0.68 + 0.77 * (1 + sin(i * 7 + t * 9)))
        const m = solid(star, at.x, at.y, at.z, 0.098 * k, 0.104 * k, i % 2 ? 0xffd130 : 0xfff9bc)
        m.quaternion.copy(camera.quaternion)
        m.rotateZ(a + i)
      }
      ring(p, 2.47, 0.16, 0.07, 0xffed93, 0.86 * k)
    } else if (id === 'slam') {
      const q = landing(o, id)
      if (t < 0.89) {
        ring(q, 6.35, 0.16, 0.14, 0xff7d3c, 0.79)
        ring(q, 6.35 * (1 - t / 0.89), 0.19, 0.15, 0xffd149, 0.93)
        for (let i = 0; i < 8; i++) {
          const a = sphere(q, (i * PI) / 4, 1 + t, t * 5)
          line(a, { ...a, y: a.y + 1.44 }, 0.098, 0xffc25a, 0.68)
        }
      } else {
        const f = (t - 0.89) / 0.71,
          r = 6.35 * Math.sqrt(f)
        hit(q, t - 0.89, 6.35, 0xff922a)
        ring(q, r, 0.34, 0.44 * (1 - f), 0xff7c24, 1 - f)
        for (let i = 0; i < 19; i++) {
          const a = sphere(q, (i * tau) / 19, r, 0.04)
          const m = solid(
            crystal,
            a.x,
            0.32,
            a.z,
            0.26 * (1 - f),
            sin(f * PI) * 1.46,
            i % 3 ? 0xffad24 : 0xff6330,
          )
          m.rotation.set(0.59 * cos((i * tau) / 19), 0, -0.59 * sin((i * tau) / 19))
        }
      }
    } else if (id === 'boomerang') {
      const k = sat((t - 0.29) * 5) * sat((1.6 - t) * 5)
      if (k > 0) {
        for (const side of [-1, 1])
          band(36, side < 0 ? 0x37c8ff : 0xffe150, (f) => {
            const a = flight(o, t - f * 0.32),
              h = a.y + side * 0.21
            return [{ ...a, y: h }, { ...a, y: h + side * 0.21 * (1 - f) }, (1 - f) * k]
          })
        ring(head, 0.76, head.y, 0.09, 0xfffdf3, k)
      }
    } else if (id === 'dash' || id === 'fire') {
      const palette = id === 'fire' ? [0xe62208, 0xff762b, 0xffcd2e, 0xfff3b0, 0xff9121, 0xfb3603] : candy
      const distance = Math.hypot(o.x - p.x, o.z - p.z)
      for (let i = 0; i < candy.length; i++)
        band(18, palette[i], (f) => {
          const a = point(
            o,
            distance - min(distance, 9) * f,
            (i - 2.5) * 0.36,
            0.26 + 0.16 * sin(f * 8 - t * 10) + 0.17 * f,
          )
          const b = point(o, distance - min(distance, 9) * f, (i - 2.5) * 0.36 + 0.35, a.y + 0.035)
          return [a, b, (1 - f * 0.88) * fade]
        })
      for (let i = 0; i < 10; i++) {
        const a = point(o, distance + 0.25, cos(i * 2) * 1.24, 1 + 0.86 * sin(i * 4))
        line(a, point(o, distance - 3.35, cos(i * 2) * 1.44, a.y - 0.27), 0.062, palette[i % 6], fade * 0.79)
      }
    } else if (id === 'stars') {
      s.marks.forEach((m, i) => {
        const f = sat(1 + (t - m.time) / 0.66),
          c = i % 2 ? 0xffaf36 : 0xffed46
        if (f < 1) {
          ring(m, 2.05, 0.24, 0.105, c, 1)
          if (f > 0) {
            const h = 0.44 + 10 * (1 - f * f),
              x = m.x + (1 - f) * 3.37
            const a = solid(star, x, h, m.z, 0.73, 0.73, c, 0.48)
            a.quaternion.copy(camera.quaternion)
            a.rotateZ(i + f * 3.8)
            line({ x, y: h, z: m.z }, { x: x + 1, y: h + 4, z: m.z }, 0.368, 0xfff3a2, 0.84)
          }
        }
        hit(m, t - m.time, 2.18, c)
      })
    } else if (id === 'bolt') {
      s.marks.forEach((m, i) => {
        const dt = t - m.time
        if (dt < -0.13 || dt > 0.49) return
        const q = { ...m, y: 1.2 },
          a = i ? { ...s.marks[i - 1], y: 1.28 } : head
        lightning(a, q, sat(1 - dt * 2))
        lightning({ ...m, x: m.x + 0.37, y: 7.5 }, q, sat(1 - dt * 2))
        hit(m, dt, 1.68, 0x65caff)
      })
    } else if (id === 'rift') {
      for (let i = -1; i <= 1; i++) {
        const q = { ...o, yaw: o.yaw + i * 0.43 }
        for (let j = 0; j < 12; j++) {
          const f = (t - 0.49 - j * 0.069) / 0.67
          if (f < 0 || f >= 1) continue
          const a = point(q, 0.85 + j * 1.04, 0.15 * sin(j * 3), 0.25)
          const m = solid(crystal, a.x, a.y, a.z, 0.41, 1.42 * sin(f * PI), j % 2 ? 0x09c9cd : 0x70ffbf)
          m.rotation.set(-0.34 * cos(q.yaw), 0, -0.34 * sin(q.yaw))
          line(a, point(q, 1.9 + j * 1.04, 0, 0.24), 0.115, 0xa7ffdc, 1 - f)
        }
      }
    } else if (id === 'hole') {
      const q = landing(o, id),
        k = sat(t * 2) * sat((2.29 - t) * 3.5),
        r = k * (1.12 + 0.18 * sin(t * 14))
      solid(ball, q.x, 2.36, q.z, r, r, 0x280e46, 0.17)
      for (let i = 0; i < 6; i++)
        band(34, [0xbb4bff, 0x7368ff, 0xfbb4ff][i % 3], (f) => {
          const a = t * 7 + (i * tau) / 6 - f * 5,
            d = r + 4.57 * f * f
          const y = 2.36 + d * 0.24 * sin(a) - f * 0.58
          return [sphere(q, a, d, y), sphere(q, a, d + 0.157, y + (0.18 + 0.06 * i) * (1 - f)), (1 - f) * k]
        })
      hit(q, t - 2.04, 6.15, 0xef9cff)
    }
    for (let i = used; i < pool.length; i++) pool[i].visible = false
    for (const a of [xyz, rgba]) {
      a.clearUpdateRanges()
      if (n) a.addUpdateRange(0, n * a.itemSize)
      a.needsUpdate = true
    }
    g.setDrawRange(0, n)
    trails.visible = !!n
  }
}

// Solid curled tongues with a hot core. One draw call and no screen overlay.
export function firelight(scene) {
  const g = new T.SphereGeometry(1, 9, 10),
    v = g.attributes.position
  for (let i = 0; i < v.count; i++) {
    const y = v.getY(i),
      r = 0.66 - 0.38 * y
    v.setXYZ(i, v.getX(i) * r + 0.41 * y * y, y, v.getZ(i) * r)
  }
  const mesh = new T.InstancedMesh(g, new T.MeshBasicMaterial(), 64),
    o = new T.Object3D()
  mesh.frustumCulled = false
  scene.add(mesh)
  const shades = [0xff3910, 0xff8610, 0xffc320, 0xfff3a9].map((k) => new T.Color(k))
  for (let i = 0; i < 64; i++) mesh.setColorAt(i, shades[i % 4])
  return (p, t, h) => {
    mesh.visible = h > 0.013 || t === 0
    if (!mesh.visible) return
    const amp = Math.sqrt(h)
    for (let i = 0; i < 64; i++) {
      const j = i >> 2,
        f = (t * (1.3 + (j % 5) * 0.125) + j * 0.367) % 1,
        phase = (i % 4) / 3
      const a = j * 2.4 + t * 2.1 + 0.1 * sin(t * 14 + j),
        r = 0.59 + 0.3 * f - 0.06 * phase
      const w = (1 - 0.55 * phase) * (0.088 + 0.18 * (1 - f)) * amp
      const ht = (0.215 + f * 0.36) * amp * (1 - 0.47 * phase)
      o.position.set(p.x + r * cos(a), p.y + 0.28 + f * h * 1.62 - ht * 0.12, p.z + r * sin(a))
      o.rotation.set(sin(a) * 0.27, -a, -cos(a) * 0.23)
      o.scale.set(w, ht, w)
      o.updateMatrix()
      mesh.setMatrixAt(i, o.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  }
}
