import * as T from './three.module.min.js'

import { stairs } from './course.js'

const V = (...v) => new T.Vector3(...v)

export function cockpit() {
  const rig = new T.Scene(),
    view = new T.PerspectiveCamera(66, 1, 0.02, 5)
  const bars = new T.Group(),
    wheel = new T.Group()
  rig.add(bars)
  bars.add(wheel)
  const dark = 0x111723,
    tyre = 0x141619,
    brass = 0xc98b43,
    red = 0xde311f,
    chrome = 0xa7a6aa
  const mats = new Map()
  const grain = new Uint8Array(262144)
  for (let i = 0; i < grain.length; i += 4) {
    const x = (i >> 2) % 256,
      y = i >> 10
    const k = 150 + 65 * Math.random() + 28 * Math.sin(1.57 * (x + y)) + 12 * Math.cos(1.57 * (x - y))
    grain.set([k, k, k, 255], i)
  }
  const cloth = new T.DataTexture(grain, 256, 256)
  cloth.wrapS = cloth.wrapT = T.RepeatWrapping
  cloth.repeat.set(3, 1)
  cloth.needsUpdate = !0
  function mesh(group, geo, col, x, y, z) {
    mats.has(col) ||
      mats.set(
        col,
        new T.MeshStandardMaterial({
          color: col,
          roughness: col === tyre ? 0.89 : 0.39,
          metalness: col === brass || col === chrome ? 0.68 : 0.14,
        }),
      )
    ;[brass, chrome].includes(col) || (mats.get(col).map = cloth)
    let obj = new T.Mesh(geo, mats.get(col))
    obj.position.set(x, y, z)
    group.add(obj)
    return obj
  }
  function rod(g, a, b, r, c, r2 = r, N = 14) {
    let p = V(...a),
      q = V(...b),
      v = q.clone().sub(p)
    let o = mesh(g, new T.CylinderGeometry(r2, r, v.length(), N), c, ...p.lerp(q, 0.5).toArray())
    o.quaternion.setFromUnitVectors(V(0, 1, 0), v.normalize())
    return o
  }
  function cable(g, pts, r, c) {
    return mesh(g, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => V(...p))), 22, r, 7), c, 0, 0, 0)
  }
  function oval(g, p, s, c) {
    const obj = mesh(g, new T.SphereGeometry(1, 18, 12), c, ...p)
    obj.scale.set(...s)
    return obj
  }
  wheel.position.set(0, -0.576, -1.01)
  for (const [r, w, c] of [
    [0.337, 0.033, tyre],
    [0.296, 0.018, dark],
    [0.308, 0.003, 0x977b4b],
    [0.081, 0.005, chrome],
  ]) {
    mesh(wheel, new T.TorusGeometry(r, w, 12, 80), c, 0, 0, 0).rotation.y = Math.PI / 2
  }
  const lug = new T.InstancedMesh(new T.BoxGeometry(0.017, 0.011, 0.017), mats.get(tyre), 192),
    tmp = new T.Object3D()
  for (let i = 0; i < 192; i++) {
    const k = (i % 3) - 1,
      a = ((Math.floor(i / 3) + 0.35 * k) * Math.PI) / 32,
      r = 0.369 - k * k * 0.007
    tmp.position.set(0.021 * k, Math.cos(a) * r, Math.sin(a) * r)
    tmp.rotation.set(a, 0.29 * k, 0.34 * -k)
    tmp.updateMatrix()
    lug.setMatrixAt(i, tmp.matrix)
  }
  wheel.add(lug)
  for (let i = 0; i < 28; i++) {
    const a = (i * Math.PI) / 14
    rod(
      wheel,
      [0.075 * ((i % 2) - 0.5), 0, 0],
      [0, 0.29 * Math.cos(a), 0.29 * Math.sin(a)],
      0.0014,
      chrome,
      0.0014,
      5,
    )
  }
  rod(bars, [0, -0.47, -0.37], [0, -0.296, -0.655], 0.036, red, 0.042)
  rod(bars, [0, -0.33, -0.68], [0, -0.222, -0.578], 0.033, red, 0.029)
  rod(bars, [0, -0.25, -0.61], [0, -0.213, -0.546], 0.023, dark)
  rod(bars, [0, -0.235, -0.56], [0, -0.194, -0.56], 0.022, dark)
  rod(bars, [0, -0.197, -0.56], [0, -0.192, -0.56], 0.011, chrome)
  rod(bars, [0, -0.193, -0.56], [0, -0.19, -0.56], 0.0065, dark, 0.0065, 6)
  for (const s of [-1, 1]) {
    rod(bars, [0.06 * s, -0.57, -1], [0.06 * s, -0.376, -0.795], 0.026, red)
    rod(bars, [0.06 * s, -0.392, -0.81], [0.06 * s, -0.267, -0.663], 0.017, brass)
    rod(bars, [0.06 * s, -0.29, -0.68], [0, -0.29, -0.68], 0.023, dark)
    rod(bars, [0.06 * s, -0.29, -0.68], [0.06 * s, -0.252, -0.655], 0.02, dark)
    rod(bars, [0.06 * s, -0.255, -0.656], [0.06 * s, -0.247, -0.65], 0.016, s > 0 ? 0x1672dd : red, 0.016, 8)
    cable(
      bars,
      [
        [0, -0.216, -0.575],
        [0.09 * s, -0.217, -0.577],
        [0.18 * s, -0.2, -0.566],
        [0.37 * s, -0.195, -0.534],
      ],
      0.014,
      dark,
    )
    for (let i = 0; i < 2; i++) {
      cable(
        bars,
        [
          [s * (0.23 - 0.04 * i), -0.204, -0.604],
          [0.129 * s, -0.186 - 0.025 * i, -0.714 - 0.055 * i],
          [0.051 * -s, -0.229, -0.782 - 0.06 * i],
          [0.078 * -s, -0.34, -0.704],
        ],
        0.0026,
        tyre,
      )
    }
    const grip = (x, l, r, col) =>
      rod(
        bars,
        [s * x, -0.199, 0.16 * (x - 0.21) - 0.56],
        [s * (x + l), -0.199, 0.16 * (x + l - 0.21) - 0.56],
        r,
        col,
      )
    grip(0.255, 0.121, 0.019, tyre)
    grip(0.365, 0.012, 0.021, brass)
    grip(0.247, 0.009, 0.019, brass)
    for (let n = 0; n < 6; n++) {
      rod(
        bars,
        [s * (0.048 + 0.0045 * n), -0.218, -0.578],
        [s * (0.05 + 0.0045 * n), -0.218, -0.578],
        0.0148,
        n < 4 ? chrome : red,
      )
    }
    grip(0.192, 0.021, 0.021, dark)
    grip(0.216, 0.004, 0.017, chrome)
    grip(0.017, 0.018, 0.022, dark)
    for (let k of [-1, 1]) {
      rod(
        bars,
        [0.026 * s, -0.218, 0.016 * k - 0.575],
        [0.026 * s, -0.197, 0.016 * k - 0.575],
        0.0042,
        chrome,
        0.0042,
        6,
      )
    }
    rod(bars, [0.202 * s, -0.203, -0.568], [0.206 * s, -0.2, -0.632], 0.014, dark)
    cable(
      bars,
      [
        [0.2 * s, -0.205, -0.626],
        [0.23 * s, -0.2, -0.623],
        [0.316 * s, -0.204, -0.601],
        [0.323 * s, -0.205, -0.608],
      ],
      0.0058,
      chrome,
    )
    const cap = mesh(bars, new T.BoxGeometry(0.036, 0.014, 0.045), dark, 0.203 * s, -0.183, -0.584)
    cap.rotation.y = 0.14 * -s
    for (const dx of [-0.01, 0.01]) {
      const x = s * (0.203 + dx)
      rod(bars, [x, -0.177, -0.58], [x, -0.174, -0.58], 0.0027, chrome, 0.0027, 6)
    }
    grip(0.228, 0.008, 0.0195, brass)
    for (let i = 0; i < 5; i++) {
      grip(0.236 + 0.002 * i, 0.001, 0.0188, tyre)
    }
    rod(bars, [0.224 * s, -0.203, -0.603], [0.207 * s, -0.199, -0.628], 0.0058, brass)
    const arm = (t) => [s * (0.32 + 0.232 * t), -0.192 - 0.166 * t, 0.27 * t - 0.511]
    oval(bars, arm(0.025), [0.042, 0.036, 0.04], tyre)
    rod(bars, arm(0.04), arm(1.15), 0.042, 0x173449, 0.086)
    for (const [t, l, c] of [
      [0.05, 0.17, tyre],
      [0.22, 0.053, 16768171],
      [0.28, 0.165, red],
      [0.46, 0.03, 16768171],
      [0.55, 0.08, 0x0a1b2b],
    ]) {
      rod(bars, arm(t), arm(t + l), 0.04 + 0.048 * t, c, 0.04 + 0.048 * (t + l))
    }
    const bands = [
      [0.333, -0.193, -0.489, 0.039, 0.034],
      [0.324, -0.181, -0.512, 0.0395, 0.03],
      [0.312, -0.175, -0.535, 0.043, 0.024],
      [0.306, -0.173, -0.554, 0.045, 0.023],
      [0.305, -0.176, -0.566, 0.043, 0.018],
      [0.304, -0.182, -0.573, 0.038, 0.011],
    ]
    const shape = new T.BufferGeometry(),
      p = [],
      idx = [],
      uv = []
    for (let j = 0; j < bands.length; j++) {
      const [x, y, z, w, h] = bands[j]
      for (let n = 0; n <= 24; n++) {
        const a = (n * Math.PI) / 12,
          c = Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 0.74),
          sn = Math.sin(a)
        p.push(s * (x + w * c), y + h * sn - 0.006 * c * c, z + 0.009 * c)
        uv.push(n / 24, 0.16 * j)
        if (n < 24 && j > 0) {
          const k = 25 * j + n
          1 === s ? idx.push(k - 25, k - 24, k, k, k - 24, k + 1) : idx.push(k - 25, k, k - 24, k, k + 1, k - 24)
        }
      }
    }
    shape.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    shape.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    shape.setIndex(idx)
    shape.computeVertexNormals()
    const hand = mesh(bars, shape, 0xad231b, 0, 0, 0)
    hand.material.side = T.DoubleSide
    hand.material.roughness = 0.76
    for (let j = 0; j < 4; j++) {
      const u = 0.274 + 0.021 * j,
        h = -0.1515 - (j - 1.5) ** 2 * 0.0028
      oval(bars, [s * u, h, 0.004 * j - 0.565], [0.0105, 0.0075, 0.013], 0x212635).rotation.y = 0.21 * -s
      cable(
        bars,
        [
          [s * (u + 0.001), h, 0.004 * j - 0.57],
          [s * (u + 0.005), h + 0.0005, 0.003 * j - 0.55],
          [s * (u + 0.014), h - 0.005, -0.524],
        ],
        0.0012,
        tyre,
      )
    }
    for (let j = 0; j < 2; j++) {
      cable(
        bars,
        [
          [0.277 * s, -0.169, 0.003 * j - 0.53],
          [0.319 * s, -0.15, 0.003 * j - 0.521],
          [0.35 * s, -0.169, 0.003 * j - 0.514],
        ],
        0.00128,
        tyre,
      )
    }
    for (let j = 0; j < 4; j++) {
      rod(bars, arm(0.12 + 0.019 * j), arm(0.128 + 0.019 * j), 0.05 + 0.0007 * j, 3 === j ? red : dark)
    }
    for (let j = 0; j < 3; j++) {
      rod(bars, arm(0.33 + 0.035 * j), arm(0.346 + 0.035 * j), 0.059 + 0.0017 * j, 16768171)
    }
    rod(bars, arm(0.073), arm(0.12), 0.047, 0x36363b)
    for (let k = 0; k < 3; k++) {
      const a = s * (0.318 - 0.008 * k)
      rod(bars, [a, -0.148, -0.55], [a + 0.009 * s, -0.15, -0.535], 0.0019, 16768171)
    }
    for (let k = 0; k < 4; k++) {
      const x = 0.273 + 0.021 * k,
        z = 0.004 * k - 0.56
      cable(
        bars,
        [
          [s * (x + 0.007), -0.168, z + 0.021],
          [s * x, -0.168, z - 0.012],
          [s * (x - 0.005), -0.184, 0 === k ? -0.608 : z - 0.023],
          [s * x, -0.211, 0 === k ? -0.62 : z - 0.019],
        ],
        0.0125,
        0 === k ? tyre : 0x262832,
      )
      oval(bars, [s * x, -0.163, z - 0.005], [0.009, 0.009, 0.016], dark)
    }
    cable(
      bars,
      [
        [0.303 * s, -0.179, -0.505],
        [0.285 * s, -0.195, -0.517],
        [0.269 * s, -0.206, -0.529],
        [0.269 * s, -0.224, -0.554],
        [0.274 * s, -0.221, -0.568],
      ],
      0.0129,
      tyre,
    )
    oval(bars, [0.27 * s, -0.225, -0.557], [0.013, 0.009, 0.014], dark)
  }
  rig.add(new T.HemisphereLight(0xc4e5ff, 0xff5a23, 1.5))
  const key = new T.DirectionalLight(0xffdac1, 2.35),
    rim = new T.DirectionalLight(0x42caff, 3.1)
  key.position.set(-2, 3, 1)
  rim.position.set(1, 2, -2)
  rig.add(key, rim)
  for (const mat of mats.values()) {
    mat.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <colorspace_fragment>',
        'gl_FragColor.rgb=pow(gl_FragColor.rgb / (gl_FragColor.rgb+vec3(1.)),vec3(.48));',
      )
    }
  }
  let a = 0
  return {
    rig,
    view,
    pose: function pose(s, aspect, dt) {
      const portrait = aspect < 1
      view.aspect = aspect
      view.fov = (2 * Math.atan(Math.max(0.54, (portrait ? 0.97 : 1.06) / aspect)) * 180) / Math.PI
      view.rotation.x = portrait ? 0.395 : Math.max(-0.04, 0.29 * (1.63 - aspect))
      view.updateProjectionMatrix()
      a += (s.v * dt) / 0.37
      wheel.rotation.x = -a
      bars.position.set(
        0,
        0.047 * s.kick - 0.014 * s.j + (!s.j && stairs(s.d) ? 0.006 * Math.sin(12.566 * s.d) : 0),
        0,
      )
      bars.rotation.set(0.089 * s.j, 0.142 * -s.steer, 0.48 * s.tilt + 0.064 * s.j)
      const open = (s.d >= 432 && s.d < 864) || (s.d >= 1296 && s.d < 1668)
      rim.color.setHex(open || Math.cos(0.22 * s.d) > 0 ? 0x42caff : 0xff4113)
      key.color.setHex(open ? 0xadceee : 0xffdac1)
      key.intensity = 1.84 + 0.89 * Math.sin(0.53 * s.d)
    },
  }
}
