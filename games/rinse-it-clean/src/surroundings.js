import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
const { sin, cos, PI, min, max, abs, sqrt } = Math,
  TAU = 2 * PI
const V = T.Vector3,
  Y = new V(0, 1, 0)
const seq = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n))
const steel = 0x73797d,
  tire = 0x1c1d20,
  metal = 0x303337,
  silver = 0xbcc2c2,
  edge = 0x16191c,
  white = 0xe5e1cc,
  amber = 0xf5ad18,
  ochre = 0xc58231,
  scarlet = 0xa81912,
  asphalt = 0x474746
export function scenery(site) {
  const stage = new T.Group(),
    batches = [],
    signs = []
  let seed = 15789 + site * 51
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const vary = (a, b) => a + (b - a) * rand()
  const tint = (c, z) => new T.Color(c).multiplyScalar(z)
  const mat = new T.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.146,
    roughness: 0.66,
    side: T.DoubleSide,
    envMapIntensity: 0.73,
  })
  mat.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 loc;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n loc=(modelMatrix*vec4(position,1.)).xyz;',
      )
    s.fragmentShader =
      'varying vec3 loc;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
  vec3 p=fract(floor(loc*413.)*vec3(.1031,.11369,.13787));
  p+=dot(p,p.yzx+19.19);
  float d=fract((p.x+p.z)*p.y);
  diffuseColor.rgb*=(.865+.245*d)*(.51+.49*smoothstep(.0,.237,loc.y));
  diffuseColor.rgb*=.91+.09*clamp(loc.y+.11,0.,1.);`,
      )
  }
  let parts = [],
    labelGroup = null
  function add(g, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    if (g.index) g = g.toNonIndexed()
    if (rx || ry || rz) g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz)))
    if (x || y || z) g.translate(x, y, z)
    g.deleteAttribute('uv')
    const a = new Float32Array(g.attributes.position.count * 3),
      b = c?.isColor ? c : new T.Color(c)
    for (let i = 0; i < a.length; i += 3) {
      a[i] = b.r
      a[i + 1] = b.g
      a[i + 2] = b.b
    }
    g.setAttribute('color', new T.BufferAttribute(a, 3))
    parts.push(g)
  }
  const cube = (c, x, y, z, w, h, d, r = 0, a = 0, b = 0, k = 0) =>
    add(r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d), c, x, y, z, a, b, k)
  const cyl = (c, x, y, z, r, h, n = 24, tilt = 0, base = r) =>
    add(new T.CylinderGeometry(r, base, h, n), c, x, y, z, tilt)
  const ball = (c, x, y, z, r, s = r, b = r) => add(new T.SphereGeometry(1, 8, 5).scale(r, s, b), c, x, y, z)
  const hoop = (c, x, y, z, r, d, flat = true, n = 32) =>
    add(new T.TorusGeometry(r, d, 6, n), c, x, y, z, flat ? PI / 2 : 0)
  const wire = (c, r, pts, n = 44) =>
    add(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(
          pts.map((p) => new V(...p)),
          false,
          'catmullrom',
          0.38,
        ),
        n,
        r,
        5,
        false,
      ),
      c,
    )
  function pole(c, r, p, q, N = 10, r1 = r) {
    const a = new V(...p),
      b = new V(...q),
      dir = b.clone().sub(a),
      mid = a.add(b).multiplyScalar(0.5)
    const g = new T.CylinderGeometry(r1, r, dir.length(), N)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(Y, dir.normalize()))
    add(g, c, ...mid.toArray())
  }
  function sign(text, x, y, z, l, h, base = '#1c2b39', color = '#e8e7de', style = 'bold') {
    const c = document.createElement('canvas')
    c.width = 512
    c.height = Math.round((512 * h) / l)
    const ctx = c.getContext('2d')
    ctx.fillStyle = base
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.strokeStyle = color
    ctx.lineWidth = 3
    ctx.strokeRect(7, 7, c.width - 14, c.height - 14)
    ctx.fillStyle = color
    ctx.font = style + ' ' + Math.round(0.747 * c.height) + 'px Arial'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, 256, c.height * 0.538, 467)
    const tex = new T.CanvasTexture(c)
    tex.colorSpace = T.SRGBColorSpace
    tex.anisotropy = 4
    const m = new T.Mesh(
      new T.PlaneGeometry(l, h),
      new T.MeshStandardMaterial({ map: tex, roughness: 0.533 }),
    )
    m.position.set(x, y, z)
    labelGroup.add(m)
    signs.push(m)
  }
  function station(x, z, rot, draw, margin = 0) {
    parts = []
    labelGroup = new T.Group()
    draw()
    const merged = mergeGeometries(parts)
    const geom = new T.Mesh(merged, mat)
    labelGroup.add(geom)
    labelGroup.position.set(x, 0, z)
    labelGroup.rotation.y = rot
    labelGroup.userData = { x, z, margin, merged }
    stage.add(labelGroup)
    batches.push(labelGroup)
    parts = []
  }
  function trench(length, width = 0.186) {
    cube(edge, 0, 0.004, 0, length, 0.012, width)
    for (let d of [-1, 1]) cube(steel, 0, 0.012, d * width * 0.482, length, 0.011, 0.012)
    cube(metal, 0, 0.008, 0, length, 0.013, 0.018)
    const n = Math.floor(length / 0.043)
    for (let j = 0; j < n; j++) {
      cube(
        tint(steel, 0.5 + rand() * 0.5),
        length * ((j + 0.5) / n - 0.5),
        0.013,
        0,
        0.021,
        0.012,
        width * 0.949,
      )
    }
    for (let j = 1; j < length / 0.62; j++)
      cube(asphalt, j * 0.62 - length * 0.5, 0.014, 0, 0.046, 0.017, width * 1.04)
  }
  function bucket(x, z, col) {
    cyl(col, x, 0.151, z, 0.159, 0.294, 32, 0, 0.125)
    for (let i = 0; i < 3; i++) hoop(col, x, 0.272 + i * 0.012, z, 0.157 + i * 0.0007, 0.004)
    cyl(tint(col, 0.413), x, 0.294, z, 0.154, 0.012, 34)
    for (let j = 0; j < 39; j++) {
      const u = rand() * TAU,
        r = 0.126 * sqrt(rand())
      ball(
        tint(white, 0.89 + rand() * 0.245),
        x + r * cos(u),
        0.299 + rand() * 0.026,
        z + r * sin(u),
        0.014 + rand() * 0.017,
      )
    }
    wire(
      steel,
      0.004,
      seq(21, (t) => [x + 0.162 * cos(PI * t), 0.238 - 0.067 * sin(PI * t), z + 0.142 * sin(PI * t)]),
      26,
    )
    cube(tire, x, 0.174, z + 0.145, 0.083, 0.017, 0.018, 0.008)
    for (let side of [-1, 1]) cyl(steel, x + 0.16 * side, 0.239, z, 0.009, 0.016, 8)
    cube(white, x, 0.115, z + 0.141, 0.139, 0.067, 0.011)
    sign('RINSE', x, 0.117, z + 0.15, 0.126, 0.056)
  }
  function bottle(x, y, z, paint) {
    cyl(paint, x, y + 0.103, z, 0.053, 0.194, 16)
    cyl(paint, x, y + 0.209, z, 0.031, 0.038, 18, 0, 0.053)
    cyl(metal, x, y + 0.235, z, 0.032, 0.023, 16)
    cyl(white, x, y + 0.092, z, 0.054, 0.098, 16)
    cube(paint, x, y + 0.253, z, 0.103, 0.038, 0.043, 0.012)
    cube(edge, x - 0.055, y + 0.252, z, 0.021, 0.036, 0.038, 0.005)
    cube(scarlet, x - 0.034, y + 0.22, z, 0.012, 0.044, 0.015, 0.004, 0, 0, -0.37)
  }
  function reel() {
    for (let d of [-1, 1]) {
      wire(
        steel,
        0.015,
        [
          [0.238 * d, 0.017, 0.183],
          [d * 0.238, 0.059, 0.173],
          [0.238 * d, 0.286, -0.03],
          [0.245 * d, 0.633, -0.123],
          [0.24 * d, 0.692, -0.149],
          [0.21 * d, 0.715, -0.146],
          [0, 0.715, -0.146],
        ],
        23,
      )
      pole(steel, 0.017, [d * 0.238, 0.296, -0.032], [d * 0.238, 0.053, -0.136])
      cyl(tire, d * 0.238, 0.017, 0.181, 0.024, 0.031, 12)
      add(new T.CylinderGeometry(0.077, 0.077, 0.053, 24), tire, 0.238 * d, 0.077, -0.16, 0, 0, PI / 2)
      add(new T.CylinderGeometry(0.035, 0.035, 0.056, 18), amber, 0.238 * d, 0.077, -0.16, 0, 0, PI / 2)
      add(
        new T.CylinderGeometry(0.209, 0.209, 0.024, 36),
        tint(metal, 0.82),
        0.179 * d,
        0.326,
        0,
        0,
        0,
        PI / 2,
      )
      add(new T.TorusGeometry(0.194, 0.008, 5, 30), amber, 0.196 * d, 0.326, 0, 0, PI / 2)
      for (let j = 0; j < 8; j++)
        pole(
          asphalt,
          0.012,
          [0.197 * d, 0.326, 0],
          [0.197 * d, 0.326 + 0.192 * sin((j * PI) / 4), 0.192 * cos((j * PI) / 4)],
        )
    }
    for (let i = 0; i < 14; i++)
      add(
        new T.TorusGeometry(0.16 + rand() * 0.01, 0.013, 5, 28),
        tint(0x1f5256, 0.86 + rand() * 0.3),
        i * 0.023 - 0.154,
        0.326,
        0,
        0,
        PI / 2,
      )
    add(new T.CylinderGeometry(0.041, 0.041, 0.567, 18), ochre, 0, 0.326, 0, 0, 0, PI / 2)
    wire(
      0x1e5654,
      0.013,
      [
        [0.133, 0.282, 0.157],
        [0.145, 0.086, 0.246],
        [0.002, 0.014, 0.716],
        [-0.559, 0.014, 1.052],
        [-1.06, 0.015, 0.772],
        [-0.819, 0.015, 0.349],
        [-0.117, 0.018, 0.298],
        [0.621, 0.014, 0.628],
        [1.167, 0.019, 0.263],
        [1.11, 0.019, -0.194],
        [0.914, 0.015, -0.337],
      ],
      114,
    )
    pole(ochre, 0.02, [0.914, 0.015, -0.337], [0.771, 0.025, -0.419])
  }
  function washer() {
    for (let d of [-1, 1]) {
      add(new T.CylinderGeometry(0.094, 0.094, 0.067, 24), tire, 0.162 * d, 0.094, -0.079, 0, 0, PI / 2)
      add(new T.CylinderGeometry(0.051, 0.051, 0.072, 24), silver, 0.162 * d, 0.094, -0.079, 0, 0, PI / 2)
      wire(
        metal,
        0.021,
        [
          [0.11 * d, 0.22, -0.082],
          [0.132 * d, 0.726, -0.128],
          [0.126 * d, 0.798, -0.134],
          [0.1 * d, 0.824, -0.134],
          [0, 0.824, -0.134],
        ],
        13,
      )
    }
    cube(tire, 0, 0.235, 0, 0.319, 0.443, 0.252, 0.06)
    cube(amber, 0, 0.318, 0.021, 0.311, 0.31, 0.249, 0.061)
    cube(metal, 0, 0.329, 0.141, 0.224, 0.151, 0.027, 0.013)
    sign('POWER', 0, 0.369, 0.157, 0.171, 0.049, '#252421', '#ffcf2b')
    for (let j = 0; j < 3; j++) cube(tire, 0, 0.277 + j * 0.018, 0.162, 0.191, 0.009, 0.012)
    cyl(edge, 0, 0.136, 0.152, 0.054, 0.068, 18, PI / 2)
    cyl(ochre, 0, 0.136, 0.19, 0.032, 0.039, 10, PI / 2)
    wire(
      tire,
      0.011,
      [
        [0, 0.136, 0.212],
        [0, 0.095, 0.26],
        [0.113, 0.011, 0.42],
        [0.73, 0.011, 0.439],
        [0.943, 0.011, 0.823],
        [0.718, 0.011, 1.127],
        [0.163, 0.011, 1.314],
        [-0.756, 0.011, 1.134],
        [-0.824, 0.011, 0.74],
        [-0.412, 0.018, 0.47],
      ],
      93,
    )
  }
  function cone() {
    cube(edge, 0, 0.021, 0, 0.41, 0.047, 0.41, 0.019)
    for (let i = 0; i < 5; i++) {
      let t = i * 0.12
      cyl(
        i % 2 === 0 ? 0xc73d15 : white,
        0,
        0.1 + t,
        0,
        0.15 - 0.196 * (t + 0.12),
        0.12,
        24,
        0,
        0.15 - 0.196 * t,
      )
    }
    cyl(tire, 0, 0.639, 0, 0.026, 0.004, 18)
    hoop(0xee6c21, 0, 0.643, 0, 0.031, 0.006)
  }
  function fronds(x, y, z, clumps = 17, scale = 0.78, flowers = false) {
    const a = []
    const cols = [0x223407, 0x586924, 0x83863a, 0x768143, 0x4a622b, 0x355126, 0x567544]
    for (let j = 0; j < clumps; j++) {
      const b = x + vary(-0.186, 0.186),
        d = z + vary(-0.126, 0.126)
      for (let k = 0; k < 9; k++) {
        const angle = rand() * TAU,
          H = scale * vary(0.31, 0.84),
          L = H * vary(0.324, 0.895),
          w = H * 0.047
        const col = tint(cols[Math.floor(rand() * cols.length)], 0.752 + 0.449 * rand())
        function at(u, v) {
          const breadth = cos((u - 0.48) * PI) * w * v
          return [
            b + cos(angle) * u ** 1.5 * L + sin(angle) * breadth,
            y + H * (u - 0.53 * u ** 3) - abs(v) * w * 0.28,
            d + sin(angle) * u ** 1.5 * L - cos(angle) * breadth,
          ]
        }
        for (let e of [-1, 1])
          for (let n = 0; n < 4; n++) {
            let i = n / 4,
              t = i + 0.25
            a.push(...at(i, 0), ...at(i, e), ...at(t, e), ...at(t, e), ...at(i, 0), ...at(t, 0))
          }
        if (flowers && k === 1) {
          const stem = [b + cos(angle) * 0.087, y + H * 0.819, d + sin(angle) * 0.083]
          pole(0x5a702c, 0.003, [b, y, d], stem, 4)
          ball(rand() > 0.4 ? 0x8465a9 : 0xceb1d1, ...stem, 0.018, 0.058, 0.016)
        }
        if (k === 8) {
          const g = new T.BufferGeometry()
          g.setAttribute('position', new T.Float32BufferAttribute(a, 3))
          g.computeVertexNormals()
          add(g, col)
          a.length = 0
        }
      }
    }
  }
  function trough(len = 1.75, wood = true) {
    const h = wood ? 0.446 : 0.591
    cube(wood ? 0x4e3a29 : 0x66635e, 0, h * 0.5, 0, len, h, 0.56, 0.014)
    cube(0x352c20, 0, h, 0, len - 0.078, 0.032, 0.46)
    if (wood)
      for (let k of [-1, 1])
        for (let i = 0; i < 5; i++) {
          cube(tint(0x86614a, 0.69 + 0.34 * rand()), 0, 0.052 + 0.087 * i, k * 0.29, len, 0.079, 0.03, 0.005)
          for (let p of [-1, 1])
            cyl(steel, p * (len / 2 - 0.068), 0.052 + 0.087 * i, k * 0.307, 0.006, 0.008, 8, PI / 2)
        }
    for (let j = 0; j < 4; j++) fronds(-len * 0.394 + j * len * 0.26, h, 0, 9, vary(0.613, 1.04), wood)
  }
  function bollard() {
    cyl(metal, 0, 0.042, 0, 0.108, 0.076, 18)
    cyl(0x232629, 0, 0.458, 0, 0.064, 0.851, 20)
    cyl(amber, 0, 0.707, 0, 0.065, 0.122, 20)
    cyl(white, 0, 0.79, 0, 0.066, 0.026, 20)
    cyl(steel, 0, 0.883, 0, 0.063, 0.011, 20)
    ball(metal, 0, 0.89, 0, 0.062, 0.022, 0.062)
  }
  function wheelStop() {
    cube(tire, 0, 0.071, 0, 1.59, 0.141, 0.201, 0.052)
    for (let e of [-1, 1]) {
      cube(amber, e * 0.495, 0.073, 0.1, 0.381, 0.064, 0.011)
      cube(amber, e * 0.495, 0.141, 0, 0.381, 0.009, 0.109)
      cyl(steel, e * 0.249, 0.142, 0, 0.019, 0.009, 10)
    }
  }
  function lift(color, zone) {
    cube(metal, 0, 0.027, 0, 0.53, 0.053, 0.551, 0.013)
    cube(color, 0, 1.511, 0, 0.331, 3.02, 0.419, 0.02)
    for (let d of [-1, 1]) {
      cube(tint(color, 0.71), d * 0.133, 1.49, 0.203, 0.053, 2.84, 0.051)
      cube(steel, d * 0.117, 0.768, 0.236, 0.016, 1.421, 0.021)
      for (let v of [-1, 1]) cyl(steel, d * 0.192, 0.068, v * 0.19, 0.027, 0.031, 8)
    }
    cube(tire, 0, 0.791, 0.216, 0.156, 1.479, 0.029)
    for (let i = 0; i < 12; i++) cube(silver, 0, 0.1 + 0.109 * i, 0.233, 0.146, 0.011, 0.013)
    cube(0x292d31, 0.194, 1.084, 0.138, 0.159, 0.437, 0.191, 0.012)
    cube(white, 0.194, 1.084, 0.237, 0.14, 0.379, 0.018)
    for (let j = 0; j < 3; j++)
      cyl(
        j === 2 ? scarlet : j === 1 ? 0x246d27 : tire,
        0.193,
        1.134 - 0.067 * j,
        0.254,
        0.021,
        0.037,
        18,
        PI / 2,
      )
    sign(zone, 0, 1.907, 0.237, 0.271, 0.211, '#202020')
    wire(
      edge,
      0.013,
      [
        [0.232, 1.199, 0.123],
        [0.305, 1.176, 0.09],
        [0.283, 0.345, -0.189],
        [0.137, 0.178, -0.217],
      ],
      16,
    )
    cube(tire, 0, 0.197, 0.277, 0.278, 0.351, 0.126, 0.012)
    cube(color, 0, 0.147, 0.427, 0.198, 0.131, 0.26, 0.019)
    for (let e of [-1, 1]) {
      cube(color, e * 0.334, 0.131, 0.417, 0.57, 0.079, 0.148, 0.012)
      cyl(edge, 0.589 * e, 0.184, 0.417, 0.068, 0.056, 20)
    }
  }
  function cabinet() {
    cube(scarlet, 0, 0.559, 0, 1.182, 0.853, 0.573, 0.02)
    cube(tire, 0, 1, 0, 1.214, 0.063, 0.61, 0.017)
    cube(0x917355, 0, 1.039, 0, 1.183, 0.033, 0.59, 0.011)
    for (let e of [-1, 1]) {
      for (let z of [-1, 1]) {
        cyl(tire, 0.458 * e, 0.076, z * 0.203, 0.074, 0.053, 16, PI / 2)
        cyl(steel, 0.458 * e, 0.076, z * 0.203, 0.044, 0.055, 16, PI / 2)
      }
      for (let j = 0; j < 7; j++) {
        cube(j === 0 ? 0x902216 : 0xc52d1a, 0.278 * e, 0.234 + 0.109 * j, 0.293, 0.539, 0.101, 0.024, 0.008)
        cube(edge, 0.278 * e, 0.273 + 0.109 * j, 0.31, 0.514, 0.024, 0.035)
        cube(silver, 0.278 * e, 0.277 + 0.109 * j, 0.332, 0.465, 0.011, 0.015)
      }
    }
    sign('SERVICE', -0.27, 0.846, 0.311, 0.29, 0.056, '#8e1c11')
    wire(
      silver,
      0.018,
      [
        [0.57, 0.897, -0.162],
        [0.678, 0.899, -0.149],
        [0.678, 0.899, 0.157],
        [0.57, 0.897, 0.166],
      ],
      13,
    )
    for (let j = 0; j < 3; j++) bottle(0.273 + 0.117 * j, 1.048, 0.04, vary(0, 1) > 0.5 ? 0x697a93 : 0xe5c04f)
    cube(steel, -0.27, 1.132, 0.027, 0.469, 0.152, 0.311, 0.014)
    cube(tire, -0.27, 1.193, 0.028, 0.489, 0.041, 0.313, 0.014)
    cube(metal, -0.27, 1.237, 0.028, 0.192, 0.034, 0.033, 0.012)
  }
  function stack() {
    for (let j = 0; j < 4; j++) {
      let x = 0.029 * sin(j * 13),
        z = 0.048 * cos(j * 7),
        h = 0.121 + j * 0.226
      add(new T.CylinderGeometry(0.361, 0.361, 0.139, 40, 1, true), tire, x, h, z)
      add(new T.CylinderGeometry(0.214, 0.214, 0.209, 36, 1, true), edge, x, h, z)
      for (let d of [-1, 1]) {
        add(new T.RingGeometry(0.212, 0.321, 38), tire, x, h + d * 0.108, z, PI / 2)
        hoop(tire, x, h + d * 0.063, z, 0.313, 0.05, true, 40)
        hoop(edge, x, h + d * 0.105, z, 0.213, 0.008, true, 36)
        hoop(0x23252a, x, h + d * 0.065, z, 0.364, 0.003, true, 42)
        hoop(metal, x, h + d * 0.108, z, 0.262, 0.004, true, 32)
        hoop(edge, x, h + d * 0.029, z, 0.365, 0.008, true, 42)
      }
    }
  }
  function woodRail() {
    for (let j = -2; j < 3; j++) {
      let tx = j * 1.423
      cyl(tint(0x614634, 0.73 + 0.434 * rand()), tx, 0.437, 0, 0.082, 0.867, 12)
      cyl(0x9c8265, tx, 0.875, 0, 0.077, 0.014, 12)
      cyl(0x483529, tx, 0.131, 0, 0.09, 0.263, 12)
      for (let h of [0.37, 0.74]) cyl(steel, tx, h, 0.198, 0.015, 0.021, 8, PI / 2)
    }
    for (let h of [0.37, 0.74]) {
      pole(h < 0.5 ? 0x76573d : 0x815d3e, 0.084, [-3, h, 0.118], [3, h, 0.118], 11)
      for (let j = 0; j < 7; j++) {
        let y = vary(-0.061, 0.061)
        pole(
          tint(0x947253, 0.842 + 0.234 * rand()),
          0.0037,
          [-2.94, h + y, 0.184],
          [2.94, h + y + 0.011, 0.189],
          4,
        )
      }
    }
    for (let j = 0; j < 7; j++) {
      const x = 3 - j
      if (j % 2 === 0) fronds(x - 0.242, 0, 0, 6, 0.84)
      const rock = new T.DodecahedronGeometry(0.18, 1).scale(vary(0.78, 1.5), vary(0.7, 1.24), 1)
      add(rock, tint(0x736e60, 0.55 + rand() * 0.43), x, 0.046, 0.094, 0, rand(), 0.13)
    }
  }
  function leaves(amount) {
    for (let j = 0; j < amount; j++) {
      const x = vary(-4.47, 4.47),
        z = vary(-4.94, 4.94)
      if (abs(x) < 1.24 && abs(z) < 2.4) continue
      const g = new T.CircleGeometry(vary(0.017, 0.056), 6).scale(0.54, 1, 1)
      add(
        g,
        tint([0x745735, 0xa9834d, 0x90762c, 0x746726, 0x644b27][j % 5], vary(0.59, 1.24)),
        x,
        0.007,
        z,
        -1.56,
        vary(-0.18, 0.18),
        rand() * TAU,
      )
    }
  }
  // Stations occupy a specific physical bay. All lenses share their world positions.
  if (site === 0) {
    station(0, 0, 0, () => {
      for (let side of [-1, 1]) {
        for (let j = 0; j < 16; j++)
          cube(
            tint(0x888174, 0.75 + rand() * 0.28),
            side * 4.824,
            0.008,
            (j - 7.5) * 0.679,
            0.151,
            0.033,
            0.674,
          )
        for (let j = 0; j < 14; j++)
          cube(
            tint(0x888174, 0.75 + rand() * 0.28),
            (j - 6.5) * 0.679,
            0.008,
            side * 5.397,
            0.674,
            0.033,
            0.141,
          )
      }
      leaves(44)
    })
    station(-1.947, 0.176, PI / 2, () => trench(4.28, 0.169))
    station(2.47, -3.879, -0.56, reel, 1.11)
    station(-3.062, 1.924, 1.67, washer, 1.11)
    station(
      -2.748,
      -1.545,
      0.83,
      () => {
        bucket(0.251, 0, 0xdcd4be)
        bottle(-0.011, 0, 0.024, 0x464a56)
        bottle(-0.171, 0, 0.073, 0xbc5d25)
      },
      0.65,
    )
    station(-4.231, 3.184, 1.58, () => trough(2.44), 1.93)
    station(-4.244, -2.378, 1.58, () => trough(2.44), 1.93)
    station(3.132, 4.712, -2.78, () => trough(1.851), 1.721)
    station(-1.198, -4.874, 0.07, () => trough(2.574), 1.85)
    station(4.491, -0.394, -1.56, () => trough(2.216), 1.88)
  } else if (site === 1) {
    station(-3.297, 0, 0, () => {
      for (let j = -9; j <= 9; j++)
        cube(tint(0xa3a19b, 0.73 + rand() * 0.365), 0, 0.009, j * 0.819, 0.297, 0.042, 0.815)
    })
    station(-2.934, -0.643, PI / 2, () => trench(1.213, 0.32))
    for (let j = -2; j <= 2; j++) station(-3.296, j * 2.526 + 0.244, 0.14, bollard, 0.437)
    station(-3.805, -2.536, 1.57, () => trough(2.417, false), 1.78)
    station(-3.86, 1.38, 1.57, () => trough(2.81, false), 1.83)
    station(1.604, -3.87, -0.412, cone, 0.481)
    station(-1.67, 3.88, 1.79, cone, 0.524)
    station(-2.41, 2.484, 2.231, washer, 0.97)
    station(2.42, -2.19, -0.84, () => bucket(0, 0, 0xc5531d), 0.4)
  } else if (site === 2) {
    station(0, -3.068, 0, wheelStop)
    station(-2.292, 0.347, PI / 2, () => trench(5.68, 0.131))
    station(2.496, -3.513, -0.697, washer, 1.1)
    station(-2.871, -2.984, 1.01, cone, 0.437)
    station(2.728, 2.954, -2.67, cone, 0.437)
    station(
      -2.448,
      1.17,
      1.872,
      () => {
        bucket(0, 0, 0xc88039)
        bucket(-0.311, 0.322, 0xbebebb)
        bottle(0.228, 0, 0.224, 0xb22917)
      },
      0.8,
    )
    for (let z of [-1, 1])
      station(
        -4.168,
        z * 3.975,
        z < 0 ? 0.41 : 2.1,
        () => {
          cube(0xb6b2a6, 0, 0.965, 0, 0.531, 1.82, 0.544, 0.066)
          cube(0x454545, 0, 0.161, 0, 0.577, 0.321, 0.591, 0.023)
          cube(metal, 0, 1.868, 0, 0.474, 0.081, 0.439, 0.036)
          cube(tire, -0.061, 1.486, 0.278, 0.347, 0.566, 0.043, 0.021)
          for (let k = 0; k < 6; k++)
            cube(
              k % 2 === 0 ? 0x252525 : 0xe4ae28,
              0.166,
              0.342 + 0.112 * k,
              0.281,
              0.114,
              0.139,
              0.024,
              0,
              0,
              0,
              -0.321,
            )
          sign(z < 0 ? 'B1' : 'B2', -0.061, 1.571, 0.304, 0.292, 0.226, '#244357')
          sign('CHARGE', -0.061, 1.348, 0.304, 0.277, 0.086, '#101519', '#6dffbc')
          cube(0x48ca88, -0.061, 1.239, 0.304, 0.244, 0.016, 0.012)
          for (let j = 0; j < 5; j++) cube(metal, 0.267, 0.598 + 0.039 * j, 0, 0.011, 0.014, 0.328)
          wire(
            tire,
            0.021,
            [
              [0, 0.901, 0.293],
              [0.171, 0.641, 0.348],
              [0.319, 0.307, 0.379],
              [0.541, 0.302, 0.301],
              [0.634, 0.621, 0.271],
              [0.523, 1.292, 0.123],
              [0.332, 1.37, 0.081],
              [0.227, 1.283, 0.08],
            ],
            51,
          )
          cube(metal, 0.297, 1.332, 0.076, 0.152, 0.133, 0.146, 0.016, 0, 0, 0.391)
          cube(0x625f61, -0.156, 0.895, 0.317, 0.171, 0.32, 0.123, 0.008)
          cyl(scarlet, -0.156, 0.974, 0.392, 0.047, 0.059, 16, PI / 2)
          wire(
            tire,
            0.014,
            [
              [-0.16, 0.834, 0.38],
              [-0.13, 0.311, 0.432],
              [0.077, 0.146, 0.384],
              [0.11, 0.819, 0.314],
              [-0.023, 0.888, 0.314],
            ],
            29,
          )
        },
        1.76,
      )
  } else if (site === 3) {
    for (let s of [-1, 1])
      station(
        2.492 * s,
        -2.61,
        (-PI / 2) * s,
        () => lift(s < 0 ? 0xab2016 : 0x91251d, s < 0 ? '01' : '02'),
        2.61,
      )
    station(0, 3.478, 0, () => trench(6.731, 0.156))
    station(-3.028, 1.131, 1.19, cabinet, 1.377)
    station(3.067, 1.932, -2.27, stack, 1.02)
    station(-1.432, -4.046, 0.233, stack, 1.02)
    station(
      2.364,
      -0.327,
      -1.17,
      () => {
        bucket(0.314, 0.133, 0x986234)
        washer()
      },
      0.946,
    )
    station(2.792, 4.17, -2.74, cabinet, 1.37)
  } else {
    station(0, 0, 0, () => leaves(183))
    station(-4.04, 0.78, 1.57, woodRail, 2.492)
    station(4.103, -0.87, -1.57, woodRail, 2.492)
    station(-2.625, -2.857, 0.918, reel, 0.731)
    station(
      2.566,
      2.326,
      -1.932,
      () => {
        bucket(0.123, 0.118, 0x375b54)
        bottle(-0.19, 0.011, 0.014, 0xd38327)
      },
      0.5,
    )
    for (let k of [-1, 1])
      for (let j of [-1, 1])
        station(
          j * 2.79,
          k * 4.47,
          j * k,
          () => {
            fronds(0, 0, 0, 16, 1.02, true)
            fronds(-0.71, 0, 0.25, 14, 0.639)
          },
          1.26,
        )
  }
  stage.follow = (camera) => {
    const pos = camera.position,
      l = Math.hypot(pos.x, pos.z)
    for (let batch of batches) {
      const { x, z, margin } = batch.userData
      if (!margin) continue
      const proj = (pos.x * x + pos.z * z) / max(0.03, l),
        cross = abs(x * pos.z - z * pos.x) / max(0.03, l)
      const y = (pos.y * proj) / max(0.02, l)
      batch.visible = proj < 0.161 || cross > margin + 1.57 || y > margin + 0.225 || proj > l + margin + 0.04
    }
  }
  stage.dispose = () => {
    for (const b of batches) b.userData.merged.dispose()
    signs.forEach((n) => {
      n.geometry.dispose()
      n.material.map.dispose()
      n.material.dispose()
    })
    mat.dispose()
  }
  return stage
}
