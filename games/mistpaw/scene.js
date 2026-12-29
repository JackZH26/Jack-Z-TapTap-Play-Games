import * as T from './three.module.min.js'

export function makeBridge(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: !0,
    antialias: !0,
    powerPreference: 'low-power',
  })
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-4, 4, 6, -6, 0.1, 70)
  cam.position.set(0, 24, 18)
  cam.lookAt(0, 0, 0)
  const sun = new T.DirectionalLight(0xffe1b1, 2.22)
  sun.position.set(-5, 9, -3)
  scene.add(sun, new T.HemisphereLight(0xfff9ef, 0xcdacdf, 1.86))
  const box = new T.BoxGeometry(),
    ball = new T.SphereGeometry(0.5, 16, 12),
    pole = new T.CylinderGeometry(0.5, 0.5, 1, 10)
  const colors = new Map()
  function part(p, g, x, y, z, w, h, d, color) {
    colors.has(color) ||
      colors.set(
        color,
        new T.MeshLambertMaterial({
          color,
        }),
      )
    const o = new T.Mesh(g, colors.get(color))
    p.add(o)
    o.position.set(x, y, z)
    o.scale.set(w, h, d)
    return o
  }
  const cube = (p, ...a) => part(p, box, ...a),
    egg = (p, ...a) => part(p, ball, ...a)
  const group = (p) => {
    let a = new T.Group()
    p.add(a)
    return a
  }
  const dark = 0x342335,
    cream = 0xffefca,
    red = 0xe94b20,
    gold = 0xffbe42
  const panda = group(scene),
    body = group(panda),
    tail = group(panda)
  egg(body, 0, 0.51, 0, 0.88, 0.86, 0.85, dark)
  egg(body, 0, 0.89, -0.08, 1.19, 0.92, 1.01, red)
  egg(body, 0, 0.76, -0.39, 1.07, 0.55, 0.51, cream)
  egg(body, 0, 0.82, -0.67, 0.22, 0.14, 0.13, dark)
  const feet = []
  for (let s of [-1, 1]) {
    egg(body, 0.37 * s, 1.21, 0.025, 0.46, 0.48, 0.34, cream).rotation.z = 0.36 * -s
    egg(body, 0.37 * s, 1.235, 0.11, 0.35, 0.37, 0.21, dark)
    egg(body, 0.24 * s, 0.92, -0.53, 0.128, 0.17, 0.11, dark)
    egg(body, 0.49 * s, 0.92, -0.26, 0.16, 0.31, 0.22, cream).rotation.z = 0.46 * s
    feet.push(egg(panda, 0.24 * s, 0.17, 0, 0.29, 0.32, 0.49, dark))
    egg(body, 0.42 * s, 0.5, -0.19, 0.21, 0.43, 0.27, dark).rotation.x = 0.6
    cube(body, 0.23 * s, 0.71, 0.355, 0.07, 0.49, 0.13, gold)
  }
  egg(body, 0, 0.69, 0, 0.99, 0.21, 0.98, 0x1ac5aa)
  cube(body, 0, 0.63, 0.45, 0.55, 0.42, 0.22, 0x167e7d)
  cube(body, 0, 0.72, 0.55, 0.59, 0.17, 0.09, 0x59d8c3)
  egg(body, 0, 0.65, 0.612, 0.11, 0.11, 0.06, gold)
  for (let j = 0; j < 9; j++) {
    const u = j / 8
    let size = 0.31 + 0.17 * Math.sin(Math.PI * u)
    egg(
      tail,
      0.61 * u,
      0.32 + u * u * 0.29,
      0.32 + 0.91 * u,
      size,
      size,
      size,
      8 === j ? cream : Math.floor(j / 2) % 2 ? 0x8f3022 : 0xff7924,
    )
  }
  const board = group(scene),
    tiles = [],
    marks = [],
    rails = group(board)
  const shadows = new T.MeshBasicMaterial({
    color: 0x201024,
    transparent: !0,
    opacity: 0.29,
    depthWrite: !1,
  })
  const shade = new T.Mesh(new T.CircleGeometry(0.57, 24), shadows)
  scene.add(shade)
  shade.rotation.x = -Math.PI / 2
  function plate(lit, done) {
    const a = document.createElement('canvas')
    a.width = 256
    a.height = 180
    const c = a.getContext('2d'),
      g = c.createLinearGradient(0, 0, 58, 190)
    g.addColorStop(0, lit ? '#fff08d' : done ? '#6bdfbf' : '#53868a')
    g.addColorStop(1, lit ? '#ff9e25' : done ? '#15968f' : '#184456')
    c.fillStyle = g
    c.fillRect(0, 0, 256, 180)
    for (let i = 0; i < 16; i++) {
      c.strokeStyle = '#fff4c921'
      c.lineWidth = 1.5
      c.beginPath()
      c.moveTo(0, 12 * i)
      c.bezierCurveTo(130, 12 * i + 14 * Math.sin(i), 195, 12 * i - 9, 256, 12 * i)
      c.stroke()
    }
    c.strokeStyle = lit ? '#fffbd1' : '#a8ede792'
    c.lineWidth = 4
    c.strokeRect(6, 6, 244, 168)
    for (let x of [17, 239]) {
      for (let y of [18, 162]) {
        c.fillStyle = '#362437'
        c.beginPath()
        c.arc(x, y, 6, 0, 7)
        c.fill()
        c.fillStyle = '#f9cb75'
        c.beginPath()
        c.arc(x - 1, y - 2, 4, 0, 7)
        c.fill()
      }
    }
    if (lit || done) {
      c.fillStyle = lit ? '#8d351e' : '#05434e'
      for (let [x, y, r, b, t] of [
        [128, 113, 42, 28, 0],
        [80, 80, 14, 20, -0.55],
        [110, 53, 15, 21, -0.2],
        [146, 53, 15, 21, 0.2],
        [176, 80, 14, 20, 0.55],
      ]) {
        c.beginPath()
        c.ellipse(x, y, r, b, t, 0, 7)
        c.fill()
      }
    } else {
      c.strokeStyle = '#132d40'
      c.lineWidth = 6
      c.beginPath()
      c.moveTo(60, 0)
      c.lineTo(93, 47)
      c.lineTo(73, 60)
      c.lineTo(112, 101)
      c.lineTo(57, 61)
      c.lineTo(72, 48)
      c.lineTo(43, 0)
      c.fillStyle = '#14364b'
      c.fill()
      c.beginPath()
      c.moveTo(203, 180)
      c.lineTo(174, 141)
      c.lineTo(193, 129)
      c.lineTo(159, 90)
      c.stroke()
    }
    const map = new T.CanvasTexture(a)
    map.colorSpace = T.SRGBColorSpace
    return new T.MeshBasicMaterial({
      map,
    })
  }
  const skins = [plate(!1, !1), plate(!0, !1), plate(!1, !0)]
  const face = new T.PlaneGeometry(1.86, 1.29)
  for (let i = 0; i < 6; i++) {
    for (let x = -1; x <= 1; x++) {
      let t = group(board)
      tiles.push(t)
      cube(t, 0, -0.19, 0, 1.86, 0.35, 1.29, 0x442435)
      cube(t, 0, -0.105, 0, 1.88, 0.07, 1.31, 11692598)
      let f = new T.Mesh(face, skins[0])
      t.add(f)
      f.rotation.x = -Math.PI / 2
      marks.push(f)
    }
  }
  const deck = group(board)
  for (let i = 0; i < 21; i++) {
    const x = 2.47 * Math.sin(33 * i)
    cube(
      deck,
      x,
      0,
      0.49 * ((i / 7) | 0) - 0.64 + (i % 7) * 0.049,
      0.25 + 0.67 * Math.abs(Math.sin(i)),
      0.012,
      0.018,
      0x8a4227,
    )
  }
  for (let s of [-1, 1]) {
    for (let j = -1; j <= 1; j++) {
      egg(deck, 2.87 * s, 0, 0.49 * j, 0.13, 0.06, 0.13, gold)
    }
    for (let j = 0; j < 4; j++) {
      cube(deck, (2.42 - 0.14 * j) * s, -0.15, 0.03, 0.085, 0.44, 1.55, j % 2 ? 11692598 : gold)
    }
    const banner = group(deck)
    banner.position.set(2.25 * s, -0.54, 0.74)
    cube(banner, 0, 0, 0, 0.56, 0.94, 0.09, red)
    cube(banner, 0, -0.39, 0.055, 0.57, 0.08, 0.03, gold)
    cube(banner, 0, 0.02, 0.05, 0.29, 0.29, 0.04, cream).rotation.z = 0.785
    cube(banner, 0, 0.02, 0.08, 0.135, 0.135, 0.04, red).rotation.z = 0.785
  }
  for (let j = -1; j <= 1; j++) {
    cube(deck, 0, -0.17, 0.49 * j, 6.26, 0.32, 0.455, 0 === j ? 0xc97439 : 0x9e452b)
  }
  const gate = group(board)
  for (let s of [-1, 1]) {
    const x = 1.4 * s
    cube(gate, x, 0.68, 0, 0.24, 1.9, 0.3, red).rotation.z = 0.07 * s
    cube(gate, x, 0, 0, 0.33, 0.6, 0.4, dark)
    cube(gate, x, 0.33, 0, 0.32, 0.09, 0.38, gold)
    cube(gate, 1.95 * s, 1.65, 0, 0.84, 0.22, 0.58, dark).rotation.z = 0.18 * s
    cube(gate, 1.95 * s, 1.49, 0, 0.79, 0.1, 0.45, gold).rotation.z = 0.18 * s
    cube(gate, 0.97 * s, 0.8, 0, 0.035, 0.71, 0.035, dark)
    egg(gate, 0.97 * s, 0.55, 0, 0.4, 0.56, 0.4, 0xff8126)
    cube(gate, 0.97 * s, 0.26, 0, 0.2, 0.08, 0.2, dark)
    cube(gate, 0.97 * s, 0.098, 0, 0.053, 0.28, 0.053, red)
  }
  cube(gate, 0, 1.08, 0, 3.85, 0.16, 0.21, red)
  cube(gate, 0, 1.59, 0, 3.22, 0.22, 0.58, dark)
  cube(gate, 0, 1.435, 0, 3.2, 0.1, 0.45, gold)
  cube(gate, 0, 1.03, 0.16, 0.41, 0.67, 0.12, dark)
  cube(gate, 0, 1.05, 0.24, 0.21, 0.21, 0.05, gold).rotation.z = 0.785
  for (let i = -7; i <= 7; i++) {
    const x = 0.293 * i,
      y = 1.695 + 0.18 * Math.max(0, Math.abs(x) - 1.54)
    cube(gate, x, y, 0, 0.065, 0.07, 0.61, 0x514052)
    egg(gate, x, y, 0.307, 0.078, 0.088, 0.05, gold)
  }
  for (let s of [-1, 1]) {
    cube(gate, 1.34 * s, 1.28, 0, 0.53, 0.14, 0.36, red)
    cube(gate, 1.34 * s, 1.21, 0, 0.43, 0.06, 0.36, gold)
    for (let j = 0; j < 3; j++) {
      cube(gate, 0.97 * s, 0.43 + 0.12 * j, 0, 0.36, 0.029, 0.36, 0xffca60)
    }
  }
  const posts = []
  for (let s of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      let p = group(rails)
      posts.push(p)
      p.position.x = 3.18 * s
      part(p, pole, 0, 0.04, 0, 0.21, 1.22, 0.21, dark)
      for (let y of [0.21, 0.34, 0.58]) {
        part(p, pole, 0, y, 0, 0.24, 0.083, 0.24, gold)
      }
      egg(p, 0, 0.73, 0, 0.27, 0.25, 0.27, red)
      if (i) {
        cube(p, 0, -0.195, 0.75, 0.138, 0.17, 1.53, dark)
        cube(p, 0, -0.11, 0.75, 0.145, 0.04, 1.53, gold)
      }
      if (i) {
        for (let j = 0; j < 3; j++) {
          let cord = cube(p, 0, 1 === j ? 0.19 : 0.27, 0.25 + 0.5 * j, 0.09, 0.084, 0.55, 11692598)
          cord.rotation.x = 0.3 * (1 - j)
        }
      }
    }
  }
  const sparks = Array.from(
    {
      length: 14,
    },
    (_, i) => cube(scene, 0, 0, 0, 0.07, 0.17, 0.07, i % 2 ? gold : cream),
  )
  const arrows = [-1, 1].map((s) =>
    part(scene, new T.ConeGeometry(0.24, 0.44, 4), 3.57 * s, 0.2, 0, 1, 1, 1, gold),
  )
  ;[gate, deck, ...posts, tail, body].forEach(function batch(root) {
    const meshes = [...root.children].filter((m) => m.isMesh)
    for (const shape of [box, pole, ball]) {
      const all = meshes.filter((o) => o.geometry === shape)
      if (all.length < 3) {
        continue
      }
      const batch = new T.InstancedMesh(shape, new T.MeshLambertMaterial(), all.length)
      all.forEach((o, i) => {
        o.updateMatrix()
        batch.setMatrixAt(i, o.matrix)
        batch.setColorAt(i, o.material.color)
        root.remove(o)
      })
      root.add(batch)
    }
  })
  return {
    resize(w) {
      renderer.setSize(w, 1.5 * w, !1)
    },
    draw(s, time) {
      const n = s.path.length,
        z = 0.75 * (n - 2 * s.row) + 0.36
      const depth = 1 + 0.098 * Math.max(0, n - 3)
      cam.top = 6 * depth - 0.24
      cam.bottom = -6 * depth - 0.24
      cam.updateProjectionMatrix()
      gate.position.z = 0.75 * -n - 0.62
      deck.position.z = 0.75 * n + 0.36
      posts.forEach((p, i) => {
        p.visible = i % 7 <= n
        p.position.z = deck.position.z - (i % 7) * 1.5
      })
      const f = s.fly ? Math.min(1, s.fly.t / 0.34) : 0
      const fall = s.lost ? Math.min(1, 1.62 * s.wait) : 0
      tiles.forEach((t, i) => {
        const r = Math.floor(i / 3),
          x = i % 3
        t.visible = r < n
        const broken = fall && r === s.row && x === s.col
        t.position.set(2.05 * (x - 1), broken ? -6 * fall * fall : 0, deck.position.z - 1.5 * (r + 1))
        t.rotation.x = broken ? 3 * fall : 0
        broken && fall > 0.79 && (t.visible = !1)
        const good = s.path[r] === x
        marks[i].material = skins[good && r < s.row ? 2 : good && (s.show || s.lost) ? 1 : 0]
      })
      arrows.forEach((o, i) => {
        o.visible = !s.lost && s.row < n
        o.position.z = z - 1.5
        o.position.x = (i ? 1 : -1) * (3.57 + 0.1 * Math.sin(7 * time))
        o.rotation.z = ((i ? 1 : -1) * Math.PI) / 2
      })
      const hop = Math.sin(f * Math.PI),
        dx = s.fly ? s.fly.to - s.col : 0
      const x = 2.05 * (s.col - 1 + dx * f)
      const turn = s.row === n ? Math.min(1, 2.95 * s.wait) : 0
      panda.position.set(
        x,
        1.26 * hop + 0.28 * Math.sin(Math.PI * turn) - 6 * fall * fall,
        z + 0.32 - 1.5 * (f + (s.lost ? 1 : 0)),
      )
      panda.scale.setScalar(1 / Math.sqrt(depth))
      panda.scale.y *= depth
      panda.rotation.y = dx * hop * 0.54 + Math.PI * turn * turn * (3 - 2 * turn)
      panda.rotation.z = -dx * hop * 0.12 + 3 * fall
      panda.visible = fall < 0.78
      shade.visible = !s.lost
      shade.position.set(x + 0.05, 0.018, panda.position.z)
      shade.scale.setScalar(1 - 0.4 * hop)
      body.scale.y = 1 + 0.025 * Math.sin(4 * time) + 0.09 * hop - 0.14 * Math.max(0, 1 - 6 * s.pulse)
      feet.forEach((o, i) => (o.position.z = hop * (i ? 0.25 : -0.24)))
      tail.rotation.y = 0.23 * Math.sin(3 * time) - 0.92
      tail.rotation.x = 0.31 * hop - 0.14
      tail.rotation.y += 0.87 * turn
      sparks.forEach((o, i) => {
        const a = 2.4 * i,
          u = 1.8 * s.pulse
        o.visible = u < 1 && !s.lost
        o.position.set(
          s.burst + Math.cos(a) * u * 1.24,
          0.15 + Math.sin(u * Math.PI) * (0.55 + (i % 4) * 0.24),
          s.bz + Math.sin(a) * u * 0.8,
        )
        o.rotation.set(a + 6 * u, a, 5 * u)
        o.scale.y = 0.19 * (1 - u)
      })
      renderer.render(scene, cam)
    },
  }
}
