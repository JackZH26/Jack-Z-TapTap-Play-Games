// Leaves in the flooded train station use the same right-handed air camera
// as the diving shoals. A few folded surfaces share one indexed mesh.
import * as T from 'three'
import { smooth } from './journey'

function bloom() {
  const vertices = [],
    index = [],
    tones = []
  const pt = (x, y, z, c) => {
    vertices.push(x, y, z)
    tones.push(...c.toArray())
  }
  const quad = (i, n) => index.push(i - n - 1, i - n, i, i - n - 1, i, i - 1)
  for (let k = 0; k < 4; k++) {
    const radius = [1, 0.65, 0.42, 0.33][k]
    const cx = [0, -0.93, 1.08, 0.75][k],
      cz = [0, -0.38, 0.11, -0.53][k]
    for (let j = 0; j < 5; j++) {
      const r = 0.001 + 0.25 * j
      for (let i = 0; i <= 56; i++) {
        const a = (i / 56) * 5.97 + k * 1.75
        const f = r * radius * (1 + 0.05 * Math.sin(9 * a) + 0.025 * Math.cos(17 * a))
        const c = new T.Color(0x14422b).lerp(new T.Color(0x8cbb40), r * 0.64 + 0.12 * Math.sin(a + k))
        if (i % 4 === 0) c.lerp(new T.Color(0xd6dc5b), 0.22)
        pt(
          cx + f * Math.sin(a),
          0.045 * Math.sin(a * 7) * r + 0.086 * r ** 5 - 0.08 * k,
          cz + f * Math.cos(a),
          c,
        )
        if (i && j) quad(vertices.length / 3 - 1, 57)
      }
    }
  }
  for (let k = 0; k < 23; k++) {
    const a = 2.39996 * k,
      layer = k / 23
    const petal = 0.58 - 0.31 * layer
    for (let j = 0; j <= 8; j++) {
      const u = j / 8,
        l = 0.034 + u * petal
      for (let i = 0; i < 5; i++) {
        const v = (i - 2) * 0.5
        const x = v * Math.pow(Math.sin(u * Math.PI), 0.71) * 0.158
        const c = new T.Color(0xffbb24).lerp(new T.Color(0xffebe6), smooth(0.02, 0.42, u))
        c.lerp(new T.Color(0xee5c9f), 0.72 * u * u + 0.14 * v * v)
        pt(
          l * Math.sin(a) + x * Math.cos(a),
          0.12 + layer * 0.42 * u + 0.18 * u * u + 0.047 * v * v,
          l * Math.cos(a) - x * Math.sin(a),
          c,
        )
        if (j && i) quad(vertices.length / 3 - 1, 5)
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(tones, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

export function lagoon(scene) {
  const pos = [
    [0.171, 0.8, 0.091],
    [0.289, 0.749, 0.042],
    [0.901, 0.777, 0.064],
    [0.786, 0.641, 0.036],
    [0.44, 0.623, 0.025],
  ]
  const lilies = new T.InstancedMesh(
    bloom(),
    new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.51 }),
    pos.length,
  )
  const shade = new T.InstancedMesh(
    new T.CircleGeometry(1, 32),
    new T.MeshBasicMaterial({ color: 0x0a332b, transparent: true, opacity: 0.34, depthWrite: false }),
    pos.length,
  )
  const halo = new T.InstancedMesh(
    new T.RingGeometry(0.978, 1, 64),
    new T.MeshBasicMaterial({ color: 0xfffbd8, transparent: true, opacity: 0.43, depthWrite: false }),
    2 * pos.length,
  )
  const o = new T.Object3D()
  for (const mesh of [lilies, shade, halo]) {
    scene.add(mesh)
    mesh.frustumCulled = false
  }
  return (d, t, ar) => {
    const level = d.c === 1 ? smooth(0.68, 0.99, d.age) * (1 - smooth(0.14, 0.41, d.transition)) : 0
    lilies.visible = shade.visible = halo.visible = level > 0.003
    if (!lilies.visible) return
    pos.forEach(([x, y, r], i) => {
      const l = r * level * Math.min(1, ar)
      const sway = Math.sin(t * 0.94 + i)
      const dx = x + 0.006 * sway + (x - 0.57) * d.transition * d.transition
      const dy = y + 0.0027 * Math.sin(i + t * 1.58) + 0.17 * d.transition
      const place = (z) => o.position.set((dx - 0.5) * ar * (10 - z), (0.5 - dy) * (10 - z), z)
      place(3)
      o.scale.set(l * 7, l * (i % 2 ? 3.6 : 7.4), l * (i === 1 ? 5 : 7))
      o.rotation.set(0.29 + 0.023 * sway, 2.08 * i + 0.12 * sway, 0.026 * sway)
      o.updateMatrix()
      lilies.setMatrixAt(i, o.matrix)
      place(2.36)
      o.position.y -= 0.036
      o.rotation.set(0, 0, 0)
      o.scale.set(l * 9.3, l * 3.55, 1)
      o.updateMatrix()
      shade.setMatrixAt(i, o.matrix)
      place(2.21)
      for (let j = 0; j < 2; j++) {
        const radius = 7.79 * l * (1.32 + j * 0.37 + 0.11 * Math.sin(i + 1.2 * t + j * 0.76))
        o.scale.set(radius, radius * 0.295, 1)
        o.updateMatrix()
        halo.setMatrixAt(i * 2 + j, o.matrix)
      }
    })
    for (const mesh of [lilies, shade, halo]) mesh.instanceMatrix.needsUpdate = true
  }
}
