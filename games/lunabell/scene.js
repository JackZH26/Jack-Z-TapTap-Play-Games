import * as T from './three.module.min.js'

export function dock(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: !0,
    antialias: !0,
  })
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-4, 4, 6, -6, 0.1, 70)
  cam.position.set(0, 7, 28)
  cam.lookAt(0, 4, 0)
  const group = (p = scene) => {
    const g = new T.Group()
    p.add(g)
    return g
  }
  scene.add(new T.HemisphereLight(0xfff7ee, 0x90baff, 1.55))
  function sun(x, y, z, c, i) {
    const l = new T.DirectionalLight(c, i)
    l.position.set(x, y, z)
    scene.add(l)
  }
  sun(-4, 6, 3, 0xffe5bc, 2.4)
  sun(4, 2, -3, 0x91f8ff, 3.35)
  const materials = new Map()
  const dark = 0x162346,
    cream = 0xfff1ce,
    gold = 0xffbb32
  const mint = '#7dffed',
    pink = '#ff4755'
  function mesh(p, g, c, x, y, z) {
    materials.has(c) ||
      materials.set(
        c,
        'string' === typeof c
          ? new T.MeshBasicMaterial({
              color: c,
            })
          : new T.MeshPhongMaterial({
              color: c,
              shininess: 42,
              specular: 0x46425b,
              flatShading: !1,
            }),
      )
    const m = new T.Mesh(g, materials.get(c))
    p.add(m)
    m.position.set(x, y, z)
    return m
  }
  const boxGeo = new T.BoxGeometry(),
    ball = new T.SphereGeometry(1, 24, 16)
  function box(p, c, x, y, z, w, h, d) {
    const m = mesh(p, boxGeo, c, x, y, z)
    m.scale.set(w, h, d)
    return m
  }
  function bulb(p, c, x, y, z, r, h = r, d = r) {
    const m = mesh(p, ball, c, x, y, z)
    m.scale.set(r, h, d)
    return m
  }
  const pipe = (p, c, x, y, z, r, b, h, n = 32) => mesh(p, new T.CylinderGeometry(r, b, h, n), c, x, y, z)
  const ring = (p, c, y, z, r, w) => mesh(p, new T.TorusGeometry(r, w, 8, 40), c, 0, y, z)
  const pod = group(),
    body = group(pod),
    legs = []
  bulb(body, 16737805, 0, 1.32, 0, 0.99, 0.89, 0.83)
  pipe(body, 16737805, 0, 1.12, 0, 0.93, 1.03, 0.65)
  for (const [y, r, h, c] of [
    [0.94, 1.01, 0.14, cream],
    [0.82, 1.057, 0.14, dark],
    [0.74, 0.91, 0.07, 5468821],
    [0.63, 0.51, 0.19, 594731],
    [2.13, 0.41, 0.12, cream],
    [2.23, 0.25, 0.11, dark],
  ]) {
    pipe(body, c, 0, y, 0, r, r, h)
  }
  pipe(body, 5468821, 0, 0.53, 0, 0.34, 0.48, 0.28)
  pipe(body, 594731, 0, 0.39, 0, 0.49, 0.49, 0.06)
  pipe(body, mint, 0, 0.41, 0, 0.5, 0.5, 0.04)
  pipe(body, 5468821, 0.05, 2.39, 0, 0.029, 0.04, 0.37)
  bulb(body, pink, 0.05, 2.62, 0, 0.115)
  bulb(body, '#fff7d5', 0.015, 2.657, 0.082, 0.036)
  bulb(body, dark, 0, 1.44, 0.745, 0.688, 0.688, 0.234)
  ring(body, gold, 1.44, 0.893, 0.619, 0.07)
  ring(body, cream, 1.44, 0.95, 0.55, 0.035)
  bulb(body, 0x143959, 0, 1.44, 0.95, 0.538, 0.538, 0.115)
  bulb(body, 594731, 0, 1.376, 1.021, 0.436, 0.34, 0.1)
  const eyes = []
  for (const a of [-1, 1]) {
    pipe(body, 594731, 0.244 * a, 1.674, 1.062, 0.018, 0.178, 0.32, 4).rotation.z = 0.35 * -a
    eyes.push(bulb(body, mint, 0.179 * a, 1.425, 1.129, 0.055, 0.095, 0.022))
    bulb(body, '#ff9183', 0.29 * a, 1.318, 1.118, 0.061, 0.026, 0.011)
    bulb(body, cream, 0.056 * a, 1.3, 1.13, 0.064, 0.045, 0.02)
    bulb(body, cream, 0.235 * a, 1.093, 1.06, 0.103, 0.07, 0.064)
    bulb(body, dark, 0.95 * a, 1.28, 0.05, 0.22, 0.4, 0.46)
    bulb(body, cream, 1.06 * a, 1.3, 0.05, 0.19, 0.326, 0.42)
    bulb(body, pink, 1.19 * a, 1.32, 0.13, 0.073, 0.16, 0.14)
    const leg = group(pod)
    legs.push(leg)
    const strut = pipe(leg, 5468821, 0.936 * a, 0.52, 0.18, 0.09, 0.09, 0.84)
    strut.rotation.z = 0.48 * a
    pipe(leg, cream, 0.99 * a, 0.405, 0.18, 0.106, 0.106, 0.36).rotation.z = 0.48 * a
    bulb(leg, dark, 1.12 * a, 0.174, 0.18, 0.121)
    pipe(leg, 594731, 1.12 * a, 0.075, 0.18, 0.156, 0.254, 0.15)
    pipe(leg, gold, 1.12 * a, 0.123, 0.18, 0.18, 0.215, 0.063)
    for (let j = 0; j < 3; j++) {
      box(body, dark, a * (0.747 + 0.061 * j), 1.118, 0.646 - 0.086 * j, 0.042, 0.155, 0.061)
    }
  }
  bulb(body, pink, 0, 1.34, 1.16, 0.047, 0.032, 0.018)
  for (let j = 0; j < 12; j++) {
    bulb(body, 5468821, 0.62 * Math.sin(0.524 * j), 1.44 + 0.62 * Math.cos(0.524 * j), 0.957, 0.03)
  }
  const flame = group(body)
  flame.position.y = 0.39
  pipe(flame, '#00b6ff', 0, -0.69, 0, 0.366, 0, 1.38)
  pipe(flame, '#72faff', 0, -0.49, 0.113, 0.29, 0, 0.98)
  pipe(flame, '#ffffff', 0, -0.365, 0.21, 0.202, 0, 0.73)
  const pad = group(),
    lamps = []
  box(pad, dark, 0, -0.278, 0, 2, 0.5, 2.45)
  box(pad, 5468821, 0, -0.072, 0, 2, 0.14, 2.56)
  box(pad, 594731, 0, -0.367, 1.23, 1.93, 0.2, 0.11)
  for (let j = -6; j <= 6; j++) {
    box(pad, j % 2 ? gold : dark, 0.14 * j, -0.21, 1.26, 0.079, 0.14, 0.051).rotation.z = 0.35
  }
  lamps.push(box(pad, mint, 0, -0.064, 1.3, 1.46, 0.078, 0.055))
  for (const a of [-1, 1]) {
    box(pad, cream, 0.85 * a, -0.03, 0, 0.12, 0.07, 2.46)
    box(pad, dark, 0.72 * a, -0.56, 0, 0.27, 0.34, 1.58)
    lamps.push(box(pad, mint, 0.72 * a, -0.752, 0, 0.16, 0.065, 0.99))
    box(pad, gold, 0.95 * a, 0.18, -0.68, 0.061, 0.44, 0.16)
    lamps.push(bulb(pad, mint, 0.95 * a, 0.47, -0.68, 0.071, 0.123, 0.135))
    for (let j = 0; j < 2; j++) {
      box(pad, '#fff7d5', 0.133 * a, 0.018, 0.42 * j, 0.039, 0.034, 1).rotation.y = 0.69 * -a
    }
  }
  const shade = bulb(pad, '#050c22', 0, 0.011, 0.19, 0.5, 0.009, 0.45)
  return {
    resize(w) {
      renderer.setSize(w, 1.5 * w, !1)
    },
    draw(s, x, time) {
      const land = 'land' === s.status,
        miss = 'miss' === s.status,
        hard = 'hard' === s.status
      const squash = (land ? 0.19 : hard ? 0.31 : 0) * Math.sin(Math.min(Math.PI, 10 * s.wait))
      body.position.y = -squash
      legs.forEach((l) => (l.scale.y = 1 - squash))
      pod.position.y =
        s.h +
        ('ready' === s.status ? 0.054 * Math.sin(3 * time) : 0) -
        (miss ? Math.min(5, 9 * s.wait * s.wait) : 0)
      pod.position.x = miss ? -Math.sign(x) * Math.min(4.6, 6 * s.wait) : 0
      pod.rotation.z = miss ? Math.sign(x) * s.wait * 4 : 0
      pod.rotation.y = 0.145 * Math.sin(2.8 * time)
      body.rotation.z = hard ? -0.28 * Math.min(1, 5 * s.wait) : 0.023 * Math.cos(4 * time)
      eyes.forEach((e) => (e.scale.y = hard || time % 3 > 2.92 ? 0.013 : 0.095))
      flame.visible = s.fire
      flame.scale.y = Math.min(0.96 + 0.12 * Math.sin(62 * time), (s.h + 0.25) / 1.38)
      pad.position.x = x
      pad.scale.x = s.margin + 1.12
      lamps.forEach((l) => (l.material = materials.get(Math.abs(x) <= s.margin ? mint : pink)))
      shade.position.x = -x / pad.scale.x
      shade.visible = !miss && Math.abs(x) <= s.margin
      shade.scale.x = (1.37 - 0.165 * s.h) / pad.scale.x
      renderer.render(scene, cam)
    },
  }
}
