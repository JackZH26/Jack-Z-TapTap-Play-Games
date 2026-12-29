import * as T from './three.module.min.js'

const gold = 0xffb641,
  iron = 0x13313b

function cast(build) {
  const xyz = [],
    rgb = [],
    normal = [],
    index = []
  function part(geo, c, x, y, z, a = 0, rx = 0) {
    geo.rotateX(rx).rotateZ(a).translate(x, y, z)
    const { position: p, normal: n } = geo.attributes,
      offset = xyz.length / 3,
      color = new T.Color(c)
    for (let i = 0; i < p.count; i++) {
      xyz.push(p.getX(i), p.getY(i), p.getZ(i))
      normal.push(n.getX(i), n.getY(i), n.getZ(i))
      const edge = 0.67 + 0.34 * Math.min(1, Math.max(0, p.getY(i) + 0.05))
      rgb.push(color.r * edge, color.g * edge, color.b * edge)
    }
    for (let i = 0; i < (geo.index?.count ?? p.count); i++) {
      index.push(offset + (geo.index ? geo.index.getX(i) : i))
    }
    geo.dispose()
  }
  build(
    (c, x, y, z, w, h, d, r = 0, a = 0) => {
      if (!r) {
        return part(new T.BoxGeometry(w, h, d), c, x, y, z, a)
      }
      const l = -w / 2 + r,
        b = -h / 2 + r,
        s = new T.Shape()
      const q = Math.min(0.8 * -l, 0.8 * -b, r)
      s.moveTo(l + q, b)
      s.lineTo(-l - q, b)
      s.quadraticCurveTo(-l, b, -l, b + q)
      s.lineTo(-l, -b - q)
      s.quadraticCurveTo(-l, -b, -l - q, -b)
      s.lineTo(l + q, -b)
      s.quadraticCurveTo(l, -b, l, -b - q)
      s.lineTo(l, b + q)
      s.quadraticCurveTo(l, b, l + q, b)
      s.closePath()
      part(
        new T.ExtrudeGeometry(s, {
          depth: d - 2 * r,
          bevelThickness: r,
          bevelSize: r,
          bevelSegments: 3,
        }),
        c,
        x,
        y,
        z - d / 2 + r,
        a,
      )
    },
    (c, x, y, z, r, d = 0.06) => part(new T.CylinderGeometry(r, r, d, 32), c, x, y, z, 0, Math.PI / 2),
  )
  const geo = new T.BufferGeometry()
  for (const [k, v] of Object.entries({
    position: xyz,
    normal,
    color: rgb,
  })) {
    geo.setAttribute(k, new T.Float32BufferAttribute(v, 3))
  }
  geo.setIndex(index)
  return new T.Mesh(
    geo,
    new T.MeshPhongMaterial({
      vertexColors: !0,
      shininess: 30,
      specular: 0x33261a,
    }),
  )
}

function caseModel(m) {
  const h = 0.77 + 0.24 * m,
    c = [0, 0x18a692, 0x3072ad, 0xf34e22][m]
  return cast((b, o) => {
    b(0x39201b, 0, 0.025, 0, 1.48, 0.05, 0.76, 0.02)
    b(c, 0, h / 2, 0, 1.49, h, 0.82, 0.115)
    b(5776677, 0, 0.73 * h, 0, 1.51, 0.035, 0.84, 0.012)
    b(5776677, 0, h + 0.135, 0, 0.5, 0.1, 0.105, 0.039)
    for (const i of [-1, 1]) {
      b(gold, 0.2 * i, h + 0.064, 0, 0.068, 0.15, 0.08, 0.018)
      b(iron, 0.484 * i, h / 2, 0, 0.144, h + 0.028, 0.854, 0.031)
      b(0x985039, 0.484 * i, h / 2, 0.432, 0.09, h - 0.06, 0.022)
      b(gold, 0.484 * i, 0.72 * h, 0.456, 0.195, 0.192, 0.05, 0.023)
      b(5776677, 0.484 * i, 0.72 * h, 0.49, 0.102, 0.092, 0.019)
      for (const y of [h - 0.116, 0.116]) {
        b(0x9e512c, 0.644 * i, y, 0, 0.232, 0.23, 0.85, 0.055)
        o(16769170, 0.64 * i, y, 0.43, 0.035, 0.02)
      }
    }
    for (const side of [-1, 1]) {
      for (let j = 1; j < 7; j++) {
        b(0xf3bb78, 0.484 * side, (h * j) / 8, 0.445, 0.016, 0.047, 0.009)
      }
      b(0xffd675, 0.314 * side, 0.81 * h, 0.424, 0.065, 0.114, 0.026, 0.008)
    }
    b(16772543, 0, 0.43 * h, 0.425, 0.66, 0.29, 0.055, 0.024)
    for (let j = 0; j < m; j++) {
      o(iron, 0.18 * (j - (m - 1) / 2), 0.43 * h, 0.46, 0.064, 0.02)
    }
  })
}

export function makeStation(canvas) {
  const render = new T.WebGLRenderer({
    canvas,
    alpha: !0,
    antialias: !0,
  })
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-5, 5, 5.5, -5.5, 0.1, 60)
  cam.position.set(0, 5, 24)
  cam.lookAt(0, 0, 0)
  const sun = new T.DirectionalLight(0xffeed2, 2.35),
    rim = new T.DirectionalLight(0xffdf92, 3)
  sun.position.set(-4, 8, 5)
  rim.position.set(4, 4, -6)
  scene.add(sun, rim, new T.HemisphereLight(0xfff9e9, 0xd6b7ab, 1.68))
  const deck = cast((b, o) => {
    b(iron, 0, 0.176, 0, 8.65, 0.35, 1.16, 0.068)
    b(0xbd642e, 0, 0.38, 0, 8.71, 0.13, 1.21, 0.05)
    b(16769170, 0, 0.4, 0.609, 8.62, 0.047, 0.028)
    b(gold, 0, 0.08, 0.58, 8.52, 0.035, 0.032)
    for (let i = -20; i <= 20; i++) {
      b(i % 5 ? 16772543 : gold, 0.2 * i, 0.248, 0.59, 0.032, i % 5 ? 0.082 : 0.18, 0.024)
    }
    for (let i = -2; i <= 2; i++) {
      b(0x68371d, 1.65 * i, 0.45, 0, 1.52, 0.018, 0.85)
    }
    for (const i of [-1, 1]) {
      b(gold, 4.27 * i, 0.29, 0, 0.22, 0.57, 1.28, 0.072)
      o(5776677, 4.27 * i, 0.28, 0.65, 0.06)
    }
  })
  const wheel = cast((b, o) => {
    o(iron, 0, 0, 0, 0.724, 0.78)
    o(gold, 0, 0, 0.41, 0.655, 0.137)
    o(0x9d4621, 0, 0, 0.5, 0.546)
    for (let i = 0; i < 6; i++) {
      b(gold, 0, 0, 0.55, 0.069, 1.1, 0.056, 0, (i * Math.PI) / 6)
    }
    o(iron, 0, 0, 0.62, 0.33, 0.11)
    o(16769170, 0, 0, 0.706, 0.23, 0.092)
    o(gold, 0, 0, 0.78, 0.128)
  })
  const rail = cast((b, o) => {
    b(iron, 0, -1.57, 0, 8.84, 0.25, 1.18, 0.062)
    b(0xffbd5c, 0, -1.46, 0.55, 8.8, 0.04, 0.12)
    for (let i = -6; i <= 6; i++) {
      o(0xa87c47, 0.666 * i, -1.58, 0.59, 0.05)
    }
  })
  const models = [1, 2, 3].map(caseModel),
    depart = models[0].clone(),
    cases = Array.from(
      {
        length: 5,
      },
      () => models[0].clone(),
    )
  scene.add(deck, wheel, rail, depart, ...cases)
  return {
    resize(w) {
      render.setSize(w, 1.1 * w, !1)
    },
    draw(s, fade) {
      const a = s.angle,
        x = s.x
      deck.rotation.z = a
      deck.position.set(x * (1 - Math.cos(a)), -x * Math.sin(a), 0)
      wheel.position.set(x, -0.72, 0)
      wheel.rotation.z = -x / 0.72
      depart.visible = !!s.depart && s.t < 0.46 && !fade
      if (depart.visible) {
        const v = s.t / 0.46
        depart.geometry = models[s.depart.mass - 1].geometry
        depart.position.set(s.depart.x, s.depart.y + v * v * 3.6, 2 * -v)
        depart.rotation.set(0, 0.061 * (s.depart.slot - 2), s.depart.a, 'ZXY')
        depart.scale.setScalar(1 - v * v * v)
      }
      for (let i = 0; i < 5; i++) {
        const item = cases[i],
          pending = s.event?.slot === i,
          m = s.loads[i] || (pending ? s.event.mass : 0)
        item.visible = !!m
        if (!m) {
          continue
        }
        item.geometry = models[m - 1].geometry
        let u = 1.65 * (i - 2) - x,
          h = 0.465
        pending && !s.loads[i] && (h += s.lift * (1 - 0.43 * Math.max(0, Math.sin(a) * u)))
        if (fade) {
          if (!s.loads[i]) {
            item.visible = !1
            continue
          }
          u -= Math.sign(a) * fade * fade * 11
          h -= Math.max(0, Math.abs(u + x) - 4) ** 2
        }
        item.position.set(x + Math.cos(a) * u - Math.sin(a) * h, Math.sin(a) * u + Math.cos(a) * h, 0)
        item.rotation.set(0, 0.061 * (i - 2), a, 'ZXY')
      }
      render.render(scene, cam)
    },
  }
}
