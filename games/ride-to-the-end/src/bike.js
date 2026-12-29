import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
const { sin, cos, PI } = Math,
  V = (...x) => new T.Vector3(...x),
  X = [1, 0, 0],
  Z = [0, 0, 1],
  Y = [0, 1, 0]
const tire = 0x252433,
  iron = 0x404055,
  black = 0x171723,
  grey = 0x716f77,
  silver = 0xb1a89c,
  brass = 0xd6a055,
  gold = 0xf8cc82,
  ivory = 0xffe1a4,
  milk = 0xffedc2,
  brown = 0x702e2b,
  orange = 0xed7839,
  red = 0xfd3025,
  chrome = 0xece6de
export function bike() {
  let root = new T.Group(),
    pack = [],
    wheels = [],
    lights
  function draw(g, c, p = [0, 0, 0], dir, rot) {
    if (g.index) g = g.toNonIndexed()
    g.deleteAttribute('uv')
    if (dir) g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), V(...dir).normalize()))
    if (rot) g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot)))
    g.translate(...p)
    let color = new T.Color(c),
      buf = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < buf.length; i += 3) color.toArray(buf, i)
    g.setAttribute('color', new T.BufferAttribute(buf, 3))
    g.userData.finish = [chrome, silver, 0xbcedeb].includes(c)
      ? 1
      : [brass, gold].includes(c)
        ? 2
        : [iron, grey].includes(c)
          ? 3
          : [ivory, milk].includes(c)
            ? 4
            : 0
    pack.push(g)
  }
  const env = {
    horizon: { value: new T.Color(0.96, 0.85, 0.73) },
    skyTint: { value: new T.Color(0.22, 0.58, 0.72) },
    darkness: { value: 0 },
    rain: { value: 0 },
    moonLight: { value: 0 },
    lunarDirection: { value: V(0, 0, -1) },
  }
  const finishes = [
    ['Rubber and leather', 0.035, 0.72],
    ['Polished nickel', 0.94, 0.19],
    ['Burnished brass', 0.87, 0.28],
    ['Gunmetal', 0.78, 0.34],
    ['Enamel', 0.17, 0.255],
  ].map(([name, metalness, roughness], kind) => {
    let m = new T.MeshStandardMaterial({ name, vertexColors: true, side: T.DoubleSide, metalness, roughness })
    if (!kind) return m
    m.customProgramCacheKey = () => 'roadChrome'
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, env)
      s.fragmentShader =
        'uniform vec3 horizon,skyTint;uniform float darkness,rain,moonLight;uniform vec3 lunarDirection;\n' +
        s.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
    // Analytic sky & desert reflection. The moving horizon is in world space.
    vec3 E=isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition);
    vec3 R=inverseTransformDirection(reflect(-E,normal),viewMatrix);
    float facing=clamp(dot(normal,E),0.,1.),F=pow(1.-facing,4.);
    float h=R.y+.021*cos(12.*R.x+5.*R.z)+.019*sin(23.*R.z);
    vec3 zen=skyTint*skyTint;
    vec3 sand=mix(vec3(.45,.246,.145),vec3(.026,.023,.047),darkness);
    vec3 world=mix(sand*(.23+.83*smoothstep(-.8,-.18,h)),mix(horizon*horizon,zen,smoothstep(.04,.79,h)),smoothstep(-.02,.084,h));
    float roll=clamp(1.1-roughnessFactor*1.37,.36,.96);
    world*=.23+.71*smoothstep(.015,.14,abs(h+.045));
    float flash=exp(-abs(h-.13)*29.)+.58*exp(-abs(h+.44)*39.)+.44*exp(-abs(h-.73)*17.);
    vec3 strip=mix(vec3(1.,.91,.79),vec3(.57,.76,1.)*.62,darkness);
    vec3 key=normalize(vec3(-.66,.7,.32));
    float peak=pow(max(0.,dot(key,R)),mix(63.,176.,roll));
    world+=strip*(flash*(1.93+.49*rain)+3.2*peak)*roll;
    world+=vec3(1.2,1.34,1.63)*moonLight*smoothstep(.89,.976,dot(R,normalize(lunarDirection+vec3(0.,.16,0.))));
    vec3 response=mix(vec3(.045),diffuseColor.rgb,metalnessFactor);
    outgoingLight+=world*mix(response,vec3(.68),F*.74)*(.82+rain*.22);
    #include <opaque_fragment>`,
        )
    }
    return m
  })
  function finish(name, metal = 0.15, p = [0, 0, 0]) {
    pack.sort((a, b) => a.userData.finish - b.userData.finish)
    let g = mergeGeometries(pack),
      mats = [],
      at = 0
    for (let j = 0; j < finishes.length; j++) {
      let size = 0
      for (let piece of pack) if (piece.userData.finish === j) size += piece.attributes.position.count
      if (size) {
        g.addGroup(at, size, mats.length)
        at += size
        mats.push(finishes[j])
      }
    }
    pack = []
    g.translate(...p.map((a) => -a))
    let m = new T.Mesh(g, mats.length === 1 ? mats[0].clone() : mats)
    m.name = name
    m.position.set(...p)
    root.add(m)
    return m
  }
  function box(c, p, dim, r = 0.003, x = 0, z = 0) {
    draw(r ? new RoundedBoxGeometry(...dim, 1, r) : new T.BoxGeometry(...dim), c, p, null, [x, 0, z])
  }
  function oval(c, p, r) {
    draw(new T.SphereGeometry(1, 24, 14).scale(...r), c, p)
  }
  function rod(c, a, b, r, R = r, n = 12) {
    let d = V(...b).sub(V(...a))
    draw(
      new T.CylinderGeometry(R, r, d.length(), n),
      c,
      V(...a)
        .addScaledVector(d, 0.5)
        .toArray(),
      d.toArray(),
    )
  }
  function disk(c, p, axis, r, h, n = 32) {
    rod(
      c,
      p.map((a, i) => a - axis[i] * h * 0.5),
      p.map((a, i) => a + axis[i] * h * 0.5),
      r,
      r,
      n,
    )
  }
  function ring(c, p, r, h, n = 48, m = 8, rx = 0, ry = PI / 2) {
    draw(new T.TorusGeometry(r, h, m, n), c, p, null, [rx, ry, 0])
  }
  function pipe(c, pts, r, n = 18, m = 7) {
    draw(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => V(...p))), n, r, m), c)
  }
  function profile(c, rows) {
    let v = [],
      f = [],
      N = 32
    for (let [z, y, w, h] of rows)
      for (let j = 0; j < N; j++) {
        let u = (PI * 2 * j) / N,
          l = v.length / 3,
          q = j == N - 1 ? l - N + 1 : l + 1
        v.push(
          Math.sign(cos(u)) * Math.abs(cos(u)) ** 0.8 * w,
          y + Math.sign(sin(u)) * Math.abs(sin(u)) ** 0.8 * h,
          z,
        )
        if (l >= N) f.push(l - N, q - N, l, q - N, q, l)
      }
    let g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3))
    g.setIndex(f)
    g.computeVertexNormals()
    draw(g, c)
  }
  for (let z of [-0.72, 0.72]) {
    let h = 0.354,
      p = [0, h, z],
      fw = z < 0,
      w = fw ? 0.069 : 0.094
    function pt(x, r, a) {
      return [x, h + cos(a) * r, z + sin(a) * r]
    }
    draw(new T.TorusGeometry(0.286, 0.061, 16, 72).scale(1, 1, w / 0.061), tire, p, null, [0, PI / 2, 0])
    for (let i = 0; i < 40; i++)
      for (let s of [-1, 1]) {
        let a = ((i + s * 0.16) * PI) / 20
        box(i % 2 ? 0x333342 : 0x303041, pt(s * w * 0.38, 0.344, a), [w * 0.75, 0.02, 0.039], 0, a, s * 0.09)
        box(tire, pt(s * w * 0.79, 0.324, a + 0.03), [w * 0.36, 0.033, 0.035], 0, a, s * -0.67)
      }
    for (let s of [-1, 1]) {
      ring(black, pt(w * s, 0, 0), 0.277, 0.003)
      ring(grey, pt(w * 0.92 * s, 0, 0), 0.302, 0.002)
      ring(gold, pt(0.035 * s, 0, 0), 0.234, 0.012, 64)
      ring(chrome, pt(0.04 * s, 0, 0), 0.233, 0.003, 64)
      for (let i = 0; i < 20; i++) {
        let a = (i * PI) / 10 + s * 0.037
        rod(
          s < 0 ? silver : chrome,
          pt(s * 0.034, 0.05, a + (i % 2 ? 0.47 : -0.47)),
          pt(-s * 0.018, 0.229, a),
          0.0026,
          0.002,
          5,
        )
        rod(grey, pt(-s * 0.017, 0.213, a), pt(-s * 0.017, 0.23, a), 0.004, 0.005, 6)
      }
      disk(iron, pt(0.056 * s, 0, 0), X, 0.073, 0.025)
      disk(silver, pt(0.069 * s, 0, 0), X, 0.061, 0.019)
      disk(black, pt(0.08 * s, 0, 0), X, 0.044, 0.01)
    }
    disk(iron, p, X, 0.056, 0.154)
    let k = fw ? 0.149 : 0.126
    for (let s of fw ? [-1, 1] : [1]) {
      disk(silver, pt(0.087 * s, 0, 0), X, k, 0.009, 56)
      disk(iron, pt(0.093 * s, 0, 0), X, k * 0.66, 0.007)
      ring(grey, pt(0.094 * s, 0, 0), k * 0.8, 0.002)
      for (let i = 0; i < 30; i++) {
        disk(black, pt(0.092 * s, k * (i % 2 ? 0.9 : 0.74), (i * PI) / 15), X, 0.006, 0.003, 7)
        if (!(i % 5)) disk(gold, pt(0.098 * s, 0.075, (i * PI) / 15), X, 0.009, 0.01, 6)
      }
    }
    if (!fw) {
      disk(brass, pt(-0.097, 0, 0), X, 0.119, 0.014)
      disk(iron, pt(-0.105, 0, 0), X, 0.089, 0.01)
      for (let i = 0; i < 40; i++)
        box(gold, pt(-0.106, 0.116, (i * PI) / 20), [0.02, 0.014, 0.011], 0, (i * PI) / 20)
    }
    wheels.push(finish(fw ? 'Front wheel' : 'Driven wheel', 0.09, p))
  }
  for (let s of [-1, 1]) {
    const a = [s * 0.124, 0.33, -0.735],
      b = [s * 0.124, 1.109, -0.44]
    let on = (t) =>
      V(...a)
        .lerp(V(...b), t)
        .toArray()
    rod(silver, a, b, 0.026)
    for (let [l, t, r, c] of [
      [0, 0.36, 0.039, grey],
      [0.05, 0.32, 0.04, silver],
      [0.35, 0.38, 0.044, iron],
      [0.38, 0.63, 0.035, black],
      [0.65, 0.9, 0.034, iron],
      [0.9, 1, 0.038, silver],
    ])
      rod(c, on(l), on(t), r)
    for (let j = 0; j < 10; j++) rod(tire, on(0.38 + j * 0.024), on(0.391 + j * 0.024), 0.042)
    box(orange, [s * 0.164, 0.515, -0.67], [0.016, 0.095, 0.031], 0.005, 0.36)
    pipe(
      iron,
      [
        [s * 0.13, 0.45, -0.63],
        [s * 0.152, 0.71, -0.52],
        [s * 0.17, 0.96, -0.47],
        [s * 0.25, 1.144, -0.448],
      ],
      0.005,
    )
    box(iron, [s * 0.112, 0.412, -0.62], [0.059, 0.104, 0.068], 0.012, 0.38)
    for (let z of [-0.72, 0.72]) {
      disk(iron, [s * 0.143, 0.354, z], X, 0.033, 0.037)
      disk(chrome, [s * 0.166, 0.354, z], X, 0.023, 0.014, 6)
    }
    rod(silver, [s * 0.127, 0.417, 0.015], [s * 0.127, 0.354, 0.74], 0.051, 0.035, 8)
    rod(iron, [s * 0.132, 0.395, 0.1], [s * 0.132, 0.347, 0.707], 0.02)
    rod(iron, [s * 0.127, 0.354, 0.617], [s * 0.127, 0.754, 0.414], 0.031)
    let spring = []
    for (let i = 0; i < 107; i++) {
      let u = i / 106
      spring.push([
        s * 0.127 + 0.04 * sin(53 * u),
        0.41 + 0.306 * u + 0.019 * cos(53 * u),
        0.59 - 0.154 * u + 0.036 * cos(53 * u),
      ])
    }
    pipe(gold, spring, 0.009, 108, 6)
    for (let [y, z] of [
      [0.418, 0.59],
      [0.716, 0.437],
    ])
      disk(iron, [s * 0.13, y, z], X, 0.043, 0.075)
    pipe(
      iron,
      [
        [s * 0.088, 0.913, -0.392],
        [s * 0.127, 0.351, -0.235],
        [s * 0.112, 0.277, -0.106],
        [s * 0.119, 0.33, 0.106],
        [s * 0.142, 0.765, 0.34],
        [s * 0.128, 0.833, 0.74],
      ],
      0.026,
    )
    rod(iron, [s * 0.122, 0.69, -0.33], [s * 0.126, 0.33, 0.148], 0.025)
    rod(iron, [s * 0.127, 0.386, 0.06], [s * 0.132, 0.728, 0.51], 0.024)
    for (let [x, y, z] of [
      [0.142, 0.41, 0.02],
      [0.16, 0.743, 0.367],
      [0.121, 0.326, -0.17],
      [0.148, 0.443, 0.542],
    ])
      disk(chrome, [x * s, y, z], X, 0.016, 0.022, 6)
    rod(black, [s * 0.114, 0.205, 0.141], [s * 0.268, 0.205, 0.141], 0.02)
    for (let i = 0; i < 7; i++) disk(grey, [s * (0.175 + 0.013 * i), 0.205, 0.141], X, 0.022, 0.005)
    rod(iron, [s * 0.116, 0.37, 0.085], [s * 0.17, 0.201, 0.148], 0.019)
  }
  for (let y of [0.366, 0.123 + 0.354])
    rod(brass, [-0.108, y - 0.026, 0.08], [-0.108, y + 0.004, 0.72], 0.009)
  rod(black, [-0.108, 0.235, 0.718], [-0.108, 0.326, 0.04], 0.008)
  for (let y of [0.848, 1.033]) box(iron, [0, y, -0.475], [0.321, 0.044, 0.09])
  finish('Duplex chassis and suspension', 0.31)
  for (let i = 0; i < 2; i++) {
    let x = (i - 0.5) * 0.112
    rod(iron, [x, 0.43, -0.115], [x, 0.721, -0.18], 0.107)
    for (let j = 0; j < 11; j++)
      disk(j % 2 ? silver : grey, [x, 0.526 + j * 0.016, -0.14 - j * 0.004], Y, 0.114, 0.009, 12)
    box(silver, [x, 0.706, -0.175], [0.16, 0.053, 0.199], 0.018, -0.17)
    pipe(
      i ? brass : grey,
      [
        [x, 0.688, -0.23],
        [x, 0.565, -0.31],
        [x, 0.276, -0.23],
        [x, 0.232, 0.06],
        [0.164, 0.316, 0.327],
        [0.186, 0.578, 0.461],
      ],
      0.027,
    )
  }
  for (let s of [-1, 1]) {
    for (let [z, r] of [
      [-0.121, 0.125],
      [0.015, 0.081],
    ]) {
      disk(iron, [s * 0.081, 0.436, z], X, r, 0.159)
      disk(silver, [s * 0.163, 0.436, z], X, r * 0.92, 0.026)
      ring(grey, [s * 0.178, 0.436, z], r * 0.78, 0.005)
      disk(grey, [s * 0.181, 0.436, z], X, r * 0.48, 0.016, 12)
      disk(silver, [s * 0.19, 0.436, z], X, r * 0.38, 0.008)
      for (let j = 0; j < 8; j++)
        disk(
          black,
          [s * 0.177, 0.436 + r * 0.82 * cos((j * PI) / 4), z + r * 0.82 * sin((j * PI) / 4)],
          X,
          0.007,
          0.012,
          6,
        )
    }
    pipe(
      grey,
      [
        [0.16 * s, 0.654, -0.208],
        [0.18 * s, 0.613, -0.271],
        [0.177 * s, 0.408, -0.25],
        [0.14 * s, 0.314, -0.15],
      ],
      0.012,
    )
  }
  finish('Twin and headers', 0.38)
  profile(ivory, [
    [-0.426, 0.86, 0.019, 0.024],
    [-0.396, 0.867, 0.107, 0.093],
    [-0.341, 0.877, 0.167, 0.13],
    [-0.262, 0.865, 0.186, 0.151],
    [-0.13, 0.85, 0.173, 0.155],
    [-0.04, 0.829, 0.128, 0.128],
    [0.081, 0.779, 0.097, 0.083],
    [0.105, 0.766, 0.025, 0.008],
  ])
  for (let s of [-1, 1]) {
    oval(iron, [s * 0.168, 0.837, -0.15], [0.026, 0.073, 0.101])
    for (let i = 0; i < 6; i++)
      box(grey, [s * 0.194, 0.797 + i * 0.014, -0.15], [0.003, 0.005, 0.13 - 0.009 * Math.abs(i - 3)], 0)
    pipe(
      iron,
      [
        [s * 0.11, 0.858, -0.401],
        [s * 0.173, 0.869, -0.337],
        [s * 0.188, 0.867, -0.26],
        [s * 0.178, 0.862, -0.194],
      ],
      0.016,
    )
    box(ivory, [s * 0.104, 0.684, 0.242], [0.055, 0.15, 0.282], 0.026, -0.215)
    disk(grey, [s * 0.137, 0.662, 0.157], X, 0.019, 0.008)
    pipe(
      grey,
      [
        [s * 0.147, 0.799, 0.423],
        [s * 0.177, 0.923, 0.626],
        [s * 0.174, 0.939, 0.802],
        [s * 0.148, 0.815, 0.831],
      ],
      0.016,
    )
  }
  disk(iron, [0, 1.012, -0.22], Y, 0.064, 0.015)
  disk(chrome, [0, 1.025, -0.22], Y, 0.048, 0.012)
  profile(brown, [
    [0.026, 0.789, 0.088, 0.04],
    [0.179, 0.76, 0.136, 0.055],
    [0.369, 0.759, 0.148, 0.05],
    [0.614, 0.824, 0.146, 0.058],
    [0.76, 0.836, 0.11, 0.052],
  ])
  profile(orange, [
    [0.017, 0.818, 0.055, 0.025],
    [0.061, 0.792, 0.107, 0.047],
    [0.179, 0.789, 0.138, 0.049],
    [0.365, 0.791, 0.15, 0.05],
    [0.614, 0.856, 0.147, 0.058],
    [0.76, 0.86, 0.116, 0.043],
    [0.778, 0.865, 0.02, 0.022],
  ])
  for (let j = 0; j < 11; j++) {
    let z = 0.108 + j * 0.055,
      y = 0.834 + Math.max(0, Math.min(0.08, (z - 0.326) * 0.284)),
      w = 0.123 + 0.027 * Math.min(1, (z - 0.09) * 4)
    pipe(
      brown,
      [
        [-w, y - 0.049, z],
        [-w * 0.78, y - 0.012, z],
        [0, y + 0.005, z],
        [w * 0.78, y - 0.012, z],
        [w, y - 0.049, z],
      ],
      0.003,
    )
  }
  for (let z of [-0.72, 0.72]) {
    let pts = []
    for (let j = -15; j <= 15; j++) {
      let a = j * 0.039
      pts.push([0, 0.354 + 0.396 * cos(a), z + 0.396 * sin(a)])
    }
    for (let j = -5; j <= 5; j++)
      pipe(
        z < 0 ? ivory : iron,
        pts.map(([x, y, z]) => [x + j * 0.016, y - 0.001 * j * j, z]),
        0.013,
        28,
        6,
      )
  }
  finish('Tank saddle and mudguards', 0.09)
  const exhaust = [0.215, 0.756, 0.921],
    A = [0.186, 0.538, 0.376],
    at = (t) =>
      V(...A)
        .lerp(V(...exhaust), t)
        .toArray()
  for (let [l, t, r, R, c] of [
    [0, 0.18, 0.033, 0.071, grey],
    [0.18, 0.94, 0.071, 0.076, silver],
    [0.19, 0.212, 0.075, 0.075, iron],
    [0.83, 0.85, 0.078, 0.078, grey],
    [0.93, 0.97, 0.08, 0.08, chrome],
    [0.97, 1, 0.08, 0.051, grey],
    [1, 1.04, 0.049, 0.049, chrome],
    [1.04, 1.043, 0.039, 0.039, black],
  ])
    rod(c, at(l), at(t), r, R, 32)
  for (let i = 0; i < 7; i++)
    for (let j = -1; j <= 1; j++) {
      let p = at(0.265 + 0.074 * i)
      disk(iron, [p[0] + 0.072, p[1] + j * 0.027, p[2]], X, 0.009, 0.004, 10)
    }
  box(iron, [0, 0.762, 0.84], [0.259, 0.127, 0.177], 0.027)
  box(black, [0, 0.62, 0.939], [0.225, 0.237, 0.022], 0.009, -0.37)
  box(milk, [0, 0.632, 0.966], [0.226, 0.112, 0.014], 0.009, -0.37)
  const letters = [
    '11111/00100/00100/00100/00100/10100/01100',
    '01110/11011/10001/11111/10001/10001/10001',
    '01111/10000/10000/10000/10000/10000/01111',
    '10001/10010/10100/11000/10100/10010/10001',
    '11111/00001/00010/00100/01000/10000/11111',
  ]
  letters.forEach((str, i) =>
    str.split('/').forEach((row, j) =>
      [...row].forEach((bit, k) => {
        if (+bit) {
          let y = (3 - j) * 0.0096 - 0.004
          box(
            black,
            [(i - 2) * 0.042 + (k - 2) * 0.0069, 0.636 + y * 0.932, 0.977 - y * 0.362],
            [0.0073, 0.0099, 0.003],
            0,
            -0.37,
          )
        }
      }),
    ),
  )
  for (let s of [-1, 1]) disk(grey, [s * 0.094, 0.672, 0.961], Z, 0.007, 0.02, 7)
  box(red, [0, 0.545, 1], [0.106, 0.03, 0.014])
  for (let s of [-1, 1])
    for (let [y, z] of [
      [0.725, 0.866],
      [0.934, -0.574],
    ]) {
      rod(black, [0, y, z], [0.213 * s, y, z], 0.012)
      disk(iron, [s * 0.192, y, z], Z, 0.04, 0.067)
      disk(0xff8f25, [s * 0.192, y, z + Math.sign(z) * 0.034], Z, 0.033, 0.028)
    }
  disk(iron, [0, 0.96, -0.568], Z, 0.131, 0.106)
  disk(silver, [0, 0.96, -0.631], Z, 0.134, 0.028)
  disk(milk, [0, 0.96, -0.651], Z, 0.119, 0.017)
  for (let i = -2; i <= 2; i++)
    rod(
      grey,
      [i * 0.036, 0.96 - Math.sqrt(0.014 - (i * 0.036) ** 2), -0.664],
      [i * 0.036, 0.96 + Math.sqrt(0.014 - (i * 0.036) ** 2), -0.664],
      0.003,
    )
  for (let s of [-1, 1]) {
    pipe(
      silver,
      [
        [0, 1.071, -0.469],
        [s * 0.146, 1.081, -0.457],
        [s * 0.219, 1.139, -0.457],
        [s * 0.397, 1.139, -0.457],
      ],
      0.016,
    )
    rod(tire, [s * 0.25, 1.139, -0.457], [s * 0.425, 1.139, -0.457], 0.025)
    disk(iron, [s * 0.257, 1.139, -0.457], X, 0.046, 0.05)
    box(red, [s * 0.257, 1.161, -0.425], [0.019, 0.02, 0.011])
    pipe(
      silver,
      [
        [s * 0.241, 1.133, -0.468],
        [s * 0.267, 1.132, -0.513],
        [s * 0.411, 1.129, -0.518],
      ],
      0.009,
    )
    pipe(
      iron,
      [
        [s * 0.255, 1.15, -0.456],
        [s * 0.26, 1.228, -0.459],
        [s * 0.349, 1.314, -0.47],
      ],
      0.009,
    )
    disk(iron, [s * 0.368, 1.341, -0.47], Z, 0.068, 0.032)
    disk(0xbcedeb, [s * 0.368, 1.341, -0.451], Z, 0.057, 0.007)
    disk(black, [s * 0.067, 1.124, -0.523], Y, 0.062, 0.092)
    disk(chrome, [s * 0.067, 1.17, -0.523], Y, 0.058, 0.012)
  }
  finish('Mirrors controls lights exhaust', 0.23)
  box(0xe92226, [0, 0.814, 0.912], [0.232, 0.099, 0.071], 0.022)
  box(0xff5652, [0, 0.832, 0.949], [0.189, 0.019, 0.005], 0.002)
  for (let i = -7; i < 8; i++) box(0xcf1528, [i * 0.013, 0.803, 0.949], [0.006, 0.038, 0.004], 0)
  lights = finish('Stop lamp', 0)
  lights.material.emissive.setHex(0xff0000)
  return {
    root,
    exhaust: V(...at(1.04)),
    tick(distance, brake, U, view) {
      if (U) {
        env.horizon.value.copy(U.lowC.value)
        env.skyTint.value.copy(U.midC.value)
        env.rain.value = view.wet
        env.darkness.value = view.night
        env.lunarDirection.value.copy(U.moonDir.value)
        env.moonLight.value = view.moon
      }
      for (let w of wheels) w.rotation.x = -distance / 0.354
      lights.material.emissiveIntensity = brake ? 1.85 : 0.14
    },
  }
}
