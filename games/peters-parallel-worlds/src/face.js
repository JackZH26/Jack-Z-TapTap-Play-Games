import * as T from 'three'

// Model units of the supplied hood, from chin to crown. Each ring is [height, half width, centre, depth].
const profile = [
  [718, 0, 44, 0],
  [720, 10, 42, 10],
  [726, 20, 38, 19],
  [735, 30, 32, 30],
  [749, 36, 27, 39],
  [761, 37.5, 26, 41],
  [776, 37, 26, 41],
  [791, 35, 25, 41],
  [803, 29, 24, 35],
  [813, 17, 22, 23],
  [818, 0, 20, 0],
]
const G = (x, s) => Math.exp((-x * x) / (s * s))
function surface(y, theta) {
  const end = Math.max(
    1,
    profile.findIndex((r) => r[0] >= y),
  )
  const a = profile[end - 1],
    b = profile[end]
  // Shape-preserving Hermite interpolation keeps the crown and jaw smooth.
  const interp = (i) => {
    const slope = (p, q) => (q[i] - p[i]) / (q[0] - p[0])
    const tangent = (x, z) => (x * z <= 0 ? 0 : (2 * x * z) / (x + z))
    const width = b[0] - a[0],
      t = (y - a[0]) / width
    const m = slope(a, b)
    const u = end > 1 ? tangent(slope(profile[end - 2], a), m) : m
    const v = profile[end + 1] ? tangent(m, slope(b, profile[end + 1])) : m
    return T.MathUtils.lerp(a[i], b[i], t * t * (3 - 2 * t)) + width * t * (1 - t) * ((1 - t) * u - t * v)
  }
  const x = Math.sin(theta) * interp(1)
  let z = interp(2) + Math.cos(theta) * interp(3)
  if (Math.cos(theta) > 0) {
    const dx = Math.abs(x)
    z +=
      6 * G(x, 5) * G(y - 750, 5) +
      2.5 * G(x, 4) * G(y - 759, 13) + // bridge & tip
      1.6 * G(dx - 19, 11) * G(y - 751, 10) -
      1.8 * G(dx - 16, 9) * G(y - 765, 8) +
      1.4 * G(x, 12) * G(y - 737, 6) +
      0.9 * G(x, 9) * G(y - 727, 6)
  }
  return new T.Vector3(x, y, z)
}
function grid(cols, rows, point) {
  const v = [],
    tex = [],
    idx = []
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const u = i / cols,
        t = j / rows
      v.push(...point(u, t).toArray())
      tex.push(u, t)
      const a = j * (cols + 1) + i,
        b = a + cols + 1
      if (j < rows && i < cols) idx.push(a, a + 1, b, b, a + 1, b + 1)
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(tex, 2))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  return geo
}

function portrait() {
  const c = document.createElement('canvas')
  c.width = 1536
  c.height = 768
  const g = c.getContext('2d')
  const texture = new T.CanvasTexture(c)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  // x in arc lengths, y from crown. Draw features on the sculpt, not a billboard.
  const ellipse = (x, y, w, h, color) => {
    g.beginPath()
    g.ellipse(x, y, w, h, 0, 0, Math.PI * 2)
    g.fillStyle = color
    g.fill()
  }
  const shape = (s, color) => {
    g.fillStyle = color
    g.fill(new Path2D(s))
  }
  const blush = (x, y, w, h, color) => {
    g.save()
    g.translate(x, y)
    g.scale(w, h)
    const grad = g.createRadialGradient(0, 0, 0, 0, 0, 1)
    grad.addColorStop(0, color)
    grad.addColorStop(1, '#fa654800')
    ellipse(0, 0, 1, 1, grad)
    g.restore()
  }
  let prev = ''
  return {
    texture,
    paint(open, gaze) {
      const key = open + ',' + gaze
      if (key === prev) return
      prev = key
      g.setTransform(c.width / (Math.PI * 74), 0, 0, c.height / 100, c.width / 2, 0)
      const skin = g.createLinearGradient(0, 15, 0, 100)
      for (const [at, col] of [
        [0, '#b45436'],
        [0.28, '#e28a60'],
        [0.47, '#ffbd86'],
        [0.72, '#ffa877'],
        [0.88, '#ffc296'],
        [1, '#db7454'],
      ])
        skin.addColorStop(at, col)
      g.fillStyle = skin
      g.fillRect(-120, 0, 240, 101)
      for (let side of [-1, 1]) {
        g.save()
        g.scale(side, 1)
        blush(22, 65, 15, 8, '#f45245ae')
        blush(16, 51, 15, 10, '#b9543f9a')
        for (let [x, y, r] of [
          [14, 64, 0.64],
          [18, 62, 0.83],
          [22, 64, 0.6],
          [26, 62, 0.66],
          [16, 66, 0.43],
          [24, 66, 0.48],
        ])
          ellipse(x, y, r, r, '#ab4837ac')
        shape('M 5 45 Q 16 37 29 42 Q 22 37 13 38 Q 7 39 5 42 Z', '#391d24')
        shape('M 6 49 Q 15 41 27 46 Q 17 43 6 49', '#bd7056')
        if (open > 0) {
          g.save()
          g.translate(0, 55)
          g.scale(1, open)
          g.translate(0, -55)
          const eye = new Path2D('M 6 56 C 7 46 16 44 26 50 Q 24 62 14 61 Q 8 61 6 56')
          g.fillStyle = '#fff3dd'
          g.fill(eye)
          g.save()
          g.clip(eye)
          const x = 15 + side * gaze
          ellipse(x, 53.6, 6.45, 8.35, '#161324')
          ellipse(x, 54.6, 5.4, 7, '#136472')
          ellipse(x, 57, 4.7, 4.45, '#4fbdae')
          ellipse(x, 52.8, 3.9, 6, '#161329')
          ellipse(x + 2 * side, 50.7, 2.1, 2.1, '#fffefa')
          ellipse(x - 2 * side, 57.7, 0.83, 0.83, '#fff')
          g.restore()
          shape('M 5.7 56 Q 7 42 23 46 L 29 46 L 26 50 Q 11 43.3 5.7 56', '#291721')
          shape('M 17 61 Q 23 61 25 56 Q 24 61 17 61', '#6d3027')
          g.restore()
        } else shape('M 6 55 Q 17 60 27 53 Q 19 64 6 55', '#391d24')
        g.restore()
      }
      blush(0, 67, 7, 5, '#ed6448a0')
      shape('M -3 68 Q 0 70 3 68 L 1 70 Q -2 71 -3 68', '#b45840')
      ellipse(-0.45, 65.5, 1.45, 0.76, '#ffe1ad')
      shape('M -10 78 C -5 80 3 80 10 76 Q 4 83 -6 80.5 Z', '#742c2c')
      ellipse(10.1, 76, 0.88, 0.94, '#923f37')
      ellipse(0, 82, 3.6, 0.86, '#ffd0aa')
      texture.needsUpdate = true
    },
  }
}

export function human() {
  const head = new T.Group()
  const skin = portrait()
  const add = (geo, mat) => {
    const m = new T.Mesh(geo, mat)
    head.add(m)
    return m
  }
  skin.paint(1, 1)
  add(
    grid(100, 72, (u, t) => surface(718 + t * 100, (u - 0.5) * Math.PI * 2)),
    new T.MeshStandardMaterial({ map: skin.texture, roughness: 0.83 }),
  )
  const simple = (color) => new T.MeshStandardMaterial({ color, roughness: 0.84 })
  const peach = simple(0xe98b60)
  const joint = add(new T.CylinderGeometry(16, 20, 52, 24), peach)
  joint.position.set(0, 709, 20)
  joint.rotation.x = 0.16
  const hair = [0x261923, 0x37202a, 0x49262b, 0x331f27, 0x201725].map(simple)
  const cap = add(new T.SphereGeometry(1, 40, 30), hair[0])
  cap.scale.set(40, 46, 43)
  cap.position.set(0, 778, 17)
  for (let sign of [-1, 1]) {
    const ear = add(new T.SphereGeometry(1, 16, 16), peach)
    ear.scale.set(6, 10, 7)
    ear.position.set(36 * sign, 754, 28)
  }

  // Swept, overlapping locks follow the shape of the hood opening.
  function strand(a, b, c, w, m) {
    const curve = new T.QuadraticBezierCurve3(...[a, b, c].map((p) => new T.Vector3(...p)))
    const geo = grid(12, 16, (u, t) => {
      const p = curve.getPoint(t),
        d = curve.getTangent(t)
      const side = new T.Vector3(d.y, -d.x, 0).normalize()
      const front = side.clone().cross(d).normalize()
      const r = w * (0.05 + Math.pow(1 - t, 0.67) * (0.76 + 0.64 * Math.sin(t * Math.PI)))
      return p
        .addScaledVector(side, r * Math.cos(u * 2 * Math.PI))
        .addScaledVector(front, 0.55 * r * Math.sin(u * 2 * Math.PI))
    })
    hair[m].side = T.DoubleSide
    add(geo, hair[m])
  }
  for (let sign of [-1, 1]) {
    strand([sign * 17, 799, 50], [sign * 40, 785, 43], [sign * 33, 753, 43], 9, 0)
    strand([sign * 22, 793, 50], [sign * 40, 770, 50], [sign * 39, 764, 46], 5, 1)
  }
  strand([-2, 806, 52], [-14, 796, 74], [-34, 771, 52], 12, 1)
  strand([6, 806, 54], [-12, 788, 78], [-20, 779, 69], 10, 2)
  strand([3, 808, 55], [-11, 787, 76], [-6, 767, 71], 11, 1)
  strand([3, 809, 50], [15, 779, 78], [35, 776, 52], 13, 3)
  strand([0, 810, 51], [1, 790, 77], [15, 773, 69], 10, 0)
  strand([-7, 807, 61], [-20, 787, 74], [-37, 783, 52], 4, 3)
  strand([4, 803, 61], [8, 789, 75], [21, 786, 69], 5, 2)
  strand([-7, 794, 73], [-3, 785, 76], [-11, 774, 73], 3, 3)
  head.userData.animate = (t, focus) => {
    const b = Math.abs(((t + 0.8) % 3.8) - 1.9)
    skin.paint(b < 0.05 ? 0 : b < 0.09 ? 0.52 : 1, Math.round(focus * 3))
  }
  return head
}
