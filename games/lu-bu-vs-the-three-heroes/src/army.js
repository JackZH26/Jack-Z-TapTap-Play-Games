import * as T from 'three'
import {
  V,
  group,
  pos,
  bar,
  loft,
  bake,
  oval,
  cyl,
  box,
  leather,
  bronze,
  black,
  gold,
  pair,
  pi,
  plate,
  hair,
  steel,
} from './sculpt.js'
const skin = 0xda9767,
  ink = 0x253044,
  red = 0xb42c20
export function army(scene, camera = null) {
  const frustum = new T.Frustum(),
    vp = new T.Matrix4()
  const bounds = new T.Sphere(V(), 3.55)
  const mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  const all = []
  function batch(o, people, anchor = null, fun = null) {
    const source = bake(o, mat, true),
      mesh = new T.InstancedMesh(source.geometry, mat, people.length)
    mesh.frustumCulled = false
    mesh.castShadow = mesh.receiveShadow = true
    scene.add(mesh)
    const arm = new T.Object3D(),
      mx = new T.Matrix4()
    function pose(t) {
      let i = 0
      people.forEach(({ m, f, visible }) => {
        if (camera && !visible) return
        if (fun) {
          arm.position.set(...anchor)
          fun(arm, t + f)
          arm.updateMatrix()
          mx.multiplyMatrices(m, arm.matrix)
          mesh.setMatrixAt(i, mx)
        } else mesh.setMatrixAt(i, m)
        i++
      })
      mesh.count = i
      mesh.instanceMatrix.needsUpdate = true
    }
    pose(0)
    if (fun || camera) all.push(pose)
  }
  const rows = Array.from({ length: 6 }, () => [])
  for (let i = 0; i < 112; i++) {
    if (i % 14 === 0 || i % 14 === 1) continue
    const a = (i * pi) / 56,
      q = i % 14,
      drum = q === 4 || q === 12
    const k = drum ? 5 : q === 8 ? 4 : (i * 7 + (i % 3)) % 4
    const man = new T.Object3D(),
      radius = drum ? 25.63 : 25.12 + 0.51 * Math.sin(i * 31)
    man.position.set(radius * Math.sin(a), 0, -radius * Math.cos(a))
    man.rotation.y = pi - a + 0.11 * Math.cos(i * 2)
    man.scale.setScalar(0.96 + 0.062 * Math.sin(i * 5) + (drum ? 0.08 : 0))
    man.updateMatrix()
    rows[k].push({ m: man.matrix, f: drum ? i * 0.008 : i * 1.3 })
  }
  rows.forEach((people, k) => {
    if (!people.length) return
    const b = new T.Group(),
      c = [ink, 0x40546a, 0x3b3a40, 0x714134, ink, 0x862e20][k]
    const sash = k === 5 ? black : red
    loft(
      b,
      c,
      [
        [0, 0.48, 0, 0.32, 0.225],
        [0, 0.95, 0, 0.211, 0.16],
        [0, 1.31, 0, 0.293, 0.191],
        [0, 1.4, 0, 0.18, 0.135],
      ],
      8,
    )
    cyl(b, sash, 0, 0.952, 0, 0.223, 0.223, 0.135, 8).scale.z = 0.82
    box(b, bronze, 0, 0.95, -0.192, 0.13, 0.094, 0.02)
    cyl(b, black, 0, 1.431, 0, 0.088, 0.107, 0.136, 10)
    for (let j = 0; j < 4; j++) {
      const r = 0.224 + 0.014 * j
      cyl(b, k === 5 ? 0x462727 : 0x252833, 0, 1.066 + 0.075 * j, 0, r, r + 0.009, 0.074, 12).scale.z = 0.671
      cyl(b, j === 3 ? bronze : 0x60442f, 0, 1.03 + 0.075 * j, 0, r + 0.012, r + 0.01, 0.015, 12).scale.z =
        0.68
      for (const side of pair)
        oval(b, bronze, side * 0.079, 1.077 + 0.075 * j, -r * 0.66, 0.011, 0.01, 0.008, 5)
    }
    const face = group(b, 0, 1.582, 0)
    face.scale.set(0.572, 0.631, 0.68)
    const part = group(face, 0, -1.55, 0)
    oval(part, skin, 0, 1.532, -0.025, 0.163, 0.197, 0.165, 12)
    oval(part, hair, 0, 1.625, 0.024, 0.177, 0.167, 0.173, 8)
    if (k === 5 || k === 3) {
      cyl(part, red, 0, 1.66, 0, 0.186, 0.18, 0.082, 9)
      oval(part, black, 0, 1.81, 0.039, 0.086, 0.095, 0.091, 7)
      for (const s of pair) bar(part, red, [0, 1.68, 0.15], [s * 0.21, 1.61, 0.419], 0.046, 0.022)
    } else {
      oval(part, 0x343647, 0, 1.683, 0.005, 0.199, 0.184, 0.204, 8)
      cyl(part, k === 1 ? bronze : 0x514844, 0, 1.65, 0, 0.201, 0.223, 0.061, 9)
      cyl(part, bronze, 0, 1.879, 0, 0.041, 0.061, 0.082, 6)
      if (k === 0 || k === 4) bar(part, red, [0, 1.91, 0], [0.02, 2.06, 0.143], 0.054, 0.022)
    }
    oval(part, 0x52251e, 0, 1.466, -0.172, 0.046, 0.033, 0.012, 6)
    for (const s of pair) {
      bar(b, black, [s * 0.129, 0.67, 0], [s * 0.19, 0.104, 0], 0.119, 0.084, 7)
      oval(b, leather, s * 0.19, 0.083, -0.065, 0.11, 0.087, 0.184, 7)
      oval(part, black, s * 0.068, 1.557, -0.177, 0.033, 0.012, 0.009, 6)
      oval(b, black, s * 0.247, 1.327, 0, 0.117, 0.101, 0.162, 8)
      const hand = new T.Group(),
        holding = (k === 0 || k === 4) && s > 0
      const at = [s * 0.263, 1.305, 0]
      const end =
        k === 5
          ? [s * 0.067, -0.24, -0.49]
          : holding
            ? [s * 0.157, 0.044, -0.349]
            : k === 1
              ? [-s * 0.132, 0.178, -0.242]
              : k === 2 && s < 0
                ? [s * 0.074, -0.11, -0.36]
                : [s * 0.169, 0.464, -0.244]
      const mid = [s * 0.182, end[1] * 0.38 - 0.081, -0.205]
      bar(hand, c, [0, 0, 0], mid, 0.093, 0.079, 7)
      bar(hand, leather, mid, end, 0.076, 0.05, 7)
      oval(hand, skin, ...end, 0.062, 0.07, 0.063, 7)
      const [x, y, z] = end
      if (k === 5) {
        bar(hand, leather, [x, y - 0.06, z + 0.103], [x, y + 0.36, z - 0.472], 0.022)
        oval(hand, red, x, y + 0.36, z - 0.472, 0.06, 0.06, 0.078, 7)
      }
      if (k === 2 && s < 0) {
        cyl(hand, bronze, x, y, z - 0.112, 0.421, 0.422, 0.079, 10).rotation.x = pi * 0.5
        cyl(hand, 0x492929, x, y, z - 0.151, 0.376, 0.376, 0.065, 10).rotation.x = pi * 0.5
        oval(hand, bronze, x, y, z - 0.192, 0.098, 0.098, 0.044, 7)
      }
      if (holding) {
        const height = k === 4 ? 3.02 : 1.46
        bar(hand, leather, [x, -1.24, z], [x, height, z], 0.035)
        cyl(hand, steel, x, height + 0.09, z, 0.001, 0.093, 0.314, 5)
        cyl(hand, red, x, height - 0.164, z, 0.05, 0.092, 0.308, 6)
        if (k === 4) {
          const flag = group(hand, x, height - 0.144, z)
          flag.rotation.y = 0.46
          const p = [
            [0, 0],
            [1.26, -0.103],
            [1.01, -0.446],
            [1.33, -0.741],
            [0.94, -1.57],
            [0.431, -1.255],
            [0, -1.5],
          ]
          plate(flag, red, p, 0.016)
          for (const off of [0, 0.026]) bar(flag, gold, [0.04, -0.084, off], [1.183, -0.17, off], 0.019)
          box(flag, gold, 0.55, -0.696, 0, 0.441, 0.441, 0.036).rotation.z = pi / 4
          box(flag, 0x661e1b, 0.55, -0.696, 0, 0.274, 0.274, 0.048).rotation.z = pi / 4
        }
      }
      batch(hand, people, at, (o, t) => {
        o.rotation.x =
          k === 5
            ? 0.14 + 0.628 * Math.cos(t * 8.3 + (s > 0 ? pi : 0))
            : holding
              ? 0.056 * Math.cos(t * 2.46)
              : k === 2 && s < 0
                ? 0.028 * Math.cos(5 * t)
                : -0.111 + 0.232 * Math.sin(5 * t)
        o.rotation.z = -s * (k === 1 ? 0.144 + 0.178 * Math.sin(t * 5.3) : 0.044 * Math.cos(t * 4))
      })
    }
    if (k === 5) {
      for (const s of pair) {
        bar(b, leather, [s * 0.48, 0, -1.29], [-s * 0.47, 0.74, -1.29], 0.072)
        bar(b, leather, [s * 0.48, 0, -0.52], [-s * 0.47, 0.74, -0.52], 0.072)
      }
      const d = group(b, 0, 0.796, -0.931)
      d.rotation.x = -0.25
      cyl(d, red, 0, 0, 0, 0.627, 0.573, 0.7, 16)
      cyl(d, 0xffdda0, 0, 0.362, 0, 0.612, 0.635, 0.056, 16)
      for (const y of [0.301, -0.31]) {
        cyl(d, 0x531f1b, 0, y, 0, 0.641, 0.641, 0.086, 16)
        for (let j = 0; j < 16; j++)
          oval(
            d,
            bronze,
            0.643 * Math.sin((j * pi) / 8),
            y,
            0.643 * Math.cos((j * pi) / 8),
            0.024,
            0.032,
            0.029,
            5,
          )
      }
    }
    batch(b, people)
  })
  return (t) => {
    // With dynamic shadows off, skip every part of a spectator outside the
    // view. Cull once per person so flags, mallets and bodies stay together.
    if (camera) {
      frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
      for (const people of rows)
        for (const person of people) {
          bounds.center.setFromMatrixPosition(person.m)
          bounds.center.y = 1.98
          person.visible = frustum.intersectsSphere(bounds)
        }
    }
    all.forEach((fn) => fn(t))
  }
}
