import * as T from './three.module.min.js'

export function makeBug() {
  const renderer = new T.WebGLRenderer({
    alpha: !0,
    antialias: !0,
  })
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-2, 2, 2, -2, 0.1, 20)
  cam.position.z = 8
  const group = (p) => {
    const g = new T.Group()
    p.add(g)
    return g
  }
  const root = group(scene),
    legs = [],
    feelers = [],
    gems = [],
    dots = []
  function enamel(hex, gloss = 1) {
    return new T.ShaderMaterial({
      uniforms: {
        base: {
          value: new T.Color(hex),
        },
        gloss: {
          value: gloss,
        },
      },
      vertexShader:
        'varying vec3 n;\n        void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'uniform vec3 base;uniform float gloss;varying vec3 n;\n        void main(){\n          vec3 N=normalize(n);float a=clamp(N.z,0.,1.);\n          float key=max(0.,dot(N,normalize(vec3(-.65,.72,.65))));\n          float r=pow(1.-a,2.);\n          float stripe=smoothstep(.945,1.,dot(N,normalize(vec3(-.45,.48,.8))));\n          float edge=pow(max(0.,dot(N,normalize(vec3(.85,-.2,.54)))),18.);\n          vec3 col=base*(.18+1.16*key+.32*a)+vec3(.22,.64,.63)*r\n             +gloss*(vec3(.8,.94,1.)*(stripe*.6+edge*.4)+vec3(1.,.57,.16)*pow(1.-a,5.));\n          gl_FragColor=vec4(col,1.);\n          #include <colorspace_fragment>\n        }',
    })
  }
  const gold = enamel(0xffb441),
    dark = enamel(0x162031, 0.55),
    jade = enamel(0x07888d),
    black = enamel(0x060614, 0.25)
  const red = enamel(0xff2548),
    pink = enamel(0xff3188),
    blue = enamel(0x2cb6ff),
    yellow = enamel(0xffc51a),
    white = enamel(0xfff5c7)
  const shell = [jade, enamel(0x4653cf), enamel(0xb33157), enamel(0x23a36c)]
  const orb = new T.SphereGeometry(1, 32, 22),
    bead = new T.SphereGeometry(1, 14, 10)
  function mesh(p, geo, mat, x, y, z, w = 1, h = w, d = w) {
    const m = new T.Mesh(geo, mat)
    p.add(m)
    m.position.set(x, y, z)
    m.scale.set(w, h, d)
    return m
  }
  const ball = (p, m, x, y, z, w, h = w, d = w) => mesh(p, w > 0.3 ? orb : bead, m, x, y, z, w, h, d)
  function wire(p, m, r, ...pts) {
    mesh(
      p,
      new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((v) => new T.Vector3(...v))), 12, r, 7, !1),
      m,
      0,
      0,
      0,
    )
  }
  function jewel(p, type, color, x, y, z, size) {
    const shape = new T.Shape()
    if (2 === type) {
      shape.moveTo(0, -0.94)
      shape.bezierCurveTo(-1.9, 0.36, -0.6, 1.42, 0, 0.62)
      shape.bezierCurveTo(0.6, 1.42, 1.9, 0.36, 0, -0.94)
    } else {
      let k = type ? 10 : 4
      for (let i = 0; i < k; i++) {
        let a = (2 * i * Math.PI) / k,
          r = type && i % 2 ? 0.51 : 1
        shape[i ? 'lineTo' : 'moveTo'](r * Math.sin(a), r * Math.cos(a))
      }
      shape.closePath()
    }
    const geo = new T.ExtrudeGeometry(shape, {
      depth: 0.13,
      bevelSize: 0.08,
      bevelThickness: 0.08,
      bevelSegments: 3,
    })
    mesh(p, geo, gold, x, y, z, 1.19 * size)
    mesh(p, geo, color, x, y, z + 0.13 * size, size)
    const points = shape.getPoints(4),
      tri = []
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i]
      const clockwise = a.x * b.y - a.y * b.x < 0
      const [l, r] = clockwise ? [b, a] : [a, b]
      tri.push(l.x, l.y, 0.35, r.x, r.y, 0.35, -0.12, 0.16, 0.95)
    }
    const crown = new T.BufferGeometry()
    crown.setAttribute('position', new T.Float32BufferAttribute(tri, 3))
    crown.computeVertexNormals()
    const glass = color.clone()
    glass.side = T.DoubleSide
    mesh(p, crown, glass, x, y, z, size)
  }
  ball(root, dark, 0, -0.25, 0, 0.91, 1.15, 0.52)
  ball(root, gold, 0, -0.25, 0.04, 0.88, 1.14, 0.53)
  const back = ball(root, jade, 0, -0.25, 0.09, 0.835, 1.1, 0.54)
  const height = (x, y) => 0.09 + 0.54 * Math.sqrt(Math.max(0, 1 - (x / 0.835) ** 2 - ((y + 0.25) / 1.1) ** 2))
  const line = (x, y) => [x, y, height(x, y)]
  wire(root, dark, 0.049, line(0, 0.22), line(0, -0.35), line(0, -0.84), line(0, -1.18), line(0, -1.33))
  wire(root, gold, 0.021, ...[0.22, -0.35, -0.84, -1.18, -1.33].map((y) => [0, y, height(0, y) + 0.04]))
  ball(root, gold, 0, 0.87, 0.15, 0.575, 0.505, 0.4)
  ball(root, dark, 0, 0.9, 0.19, 0.55, 0.485, 0.4)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      let g = group(root)
      g.position.set(0.52 * s, 0.27 - 0.43 * i, -0.16)
      legs.push({
        g,
        s,
        i,
      })
      let u = 1 - i
      wire(g, dark, 0.077, [0, 0, 0], [0.28 * s, 0.08 * u, 0], [0.54 * s, 0.25 * u, 0])
      ball(g, gold, 0.54 * s, 0.25 * u, 0, 0.115)
      wire(
        g,
        dark,
        0.055,
        [0.54 * s, 0.25 * u, 0],
        [0.7 * s, 0.48 * u - 0.06, 0.02],
        [0.78 * s, 0.62 * u - 0.12, 0.05],
      )
      ball(g, gold, 0.78 * s, 0.62 * u - 0.12, 0.05, 0.071, 0.104, 0.066)
    }
    const f = group(root)
    f.position.set(0.25 * s, 1.14, 0)
    wire(f, gold, 0.037, [0, 0, 0], [0.1 * s, 0.27, 0], [0.39 * s, 0.42, 0])
    const round = group(f),
      star = group(f)
    ball(round, gold, 0.39 * s, 0.42, 0, 0.208)
    ball(round, red, 0.39 * s, 0.42, 0.061, 0.174)
    jewel(star, 1, yellow, 0.39 * s, 0.42, 0, 0.194)
    feelers.push({
      f,
      s,
      round,
      star,
    })
    ball(root, gold, 0.355 * s, 1, 0.472, 0.194, 0.217, 0.154)
    ball(root, black, 0.355 * s, 1, 0.51, 0.169, 0.19, 0.167)
    ball(root, white, 0.355 * s - 0.04, 1.075, 0.662, 0.055)
    ball(root, white, 0.355 * s + 0.06, 0.97, 0.673, 0.025)
    for (const y of [0.01, -0.42, -0.84, -0.195, -0.65]) {
      let x = s * (y < -0.7 ? 0.33 : 0.401),
        z = height(x, y)
      let g = group(root)
      g.position.set(x, y, z)
      g.rotation.y = 0.31 * s
      g.rotation.x = 0.49 * -(y + 0.25)
      ball(g, gold, 0, 0, 0, 0.16, 0.16, 0.06)
      ball(g, black, 0, 0, 0.03, 0.125, 0.125, 0.06)
      dots.push(g)
    }
    for (let i = 0; i < 5; i++) {
      let y = -0.45 - 0.14 * i,
        x = 0.74 * s * Math.sqrt(1 - ((y + 0.25) / 1.09) ** 2)
      ball(root, gold, x, y, height(x, y), 0.032)
    }
  }
  ball(root, gold, 0, 0.475, 0.41, 0.737, 0.415, 0.258)
  ball(root, dark, 0, 0.5, 0.44, 0.704, 0.365, 0.254)
  for (let i = -2; i <= 2; i++) {
    i && ball(root, gold, Math.sign(i) * (0.3 + 0.11 * Math.abs(i)), 0.48, 0.65 - 0.017 * Math.abs(i), 0.045)
  }
  gems.push(group(root), group(root))
  jewel(gems[0], 0, blue, 0, 0.485, 0.694, 0.26)
  jewel(gems[1], 2, pink, 0, 0.485, 0.694, 0.271)
  return (data, t, motion, size) => {
    renderer.domElement.width !== size && renderer.setSize(size, size, !1)
    back.material = shell[data.color]
    dots.forEach(
      (d, i) => (d.visible = 3 === data.spots ? i % 5 < 3 : 2 === data.spots ? i % 5 >= 3 : i % 5 === 1),
    )
    gems.forEach((g, i) => (g.visible = i === data.pin))
    feelers.forEach(({ f, s, round, star }) => {
      round.visible = !data.tip
      star.visible = !!data.tip
      f.rotation.z = 0.11 * s * Math.sin(3 * t + s)
    })
    legs.forEach(({ g, s, i }) => (g.rotation.z = Math.sin(5 * t + 3 * i + s) * (0.08 + 0.29 * Math.abs(motion))))
    root.rotation.set(0.032 * Math.sin(2 * t), 0.09 * Math.sin(1.7 * t) + 0.28 * motion, 0.54 * -motion)
    root.position.y = 0.02 * Math.cos(3 * t) - 0.15
    renderer.render(scene, cam)
    return renderer.domElement
  }
}
