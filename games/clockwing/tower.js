import * as T from './three.module.min.js'

const tau = 2 * Math.PI,
  pitch = tau / 24

const gold = 0xe8a358,
  light = 0xffe1a3

const enamel = [0x126063, 0x35447d, 0x8e333c]

const ring = (r, w) => new T.TorusGeometry(r, w, 6, 64)

const disc = (r, d, n = 48) => new T.CylinderGeometry(r, r, d, n).rotateX(Math.PI / 2)

const ball = new T.SphereGeometry(1, 18, 12)

const box = new T.BoxGeometry()

const xy = (a, r, z = 0) => [r * Math.cos(a), r * Math.sin(a), z]

function cast(build) {
  const pos = [],
    norm = [],
    rgb = [],
    ix = []
  const transform = new T.Matrix4(),
    normal = new T.Matrix3(),
    v = new T.Vector3(),
    q = new T.Quaternion()
  build(function part(geo, tint, xyz = [0, 0, 0], scale = [1, 1, 1], angle = 0) {
    transform.compose(
      new T.Vector3(...xyz),
      q.setFromAxisAngle(new T.Vector3(0, 0, 1), angle),
      new T.Vector3(...scale),
    )
    normal.getNormalMatrix(transform)
    const { position, normal: n } = geo.attributes,
      start = pos.length / 3,
      color = new T.Color(tint)
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(transform).toArray(pos, pos.length)
      v.fromBufferAttribute(n, i).applyNormalMatrix(normal).toArray(norm, norm.length)
      color.toArray(rgb, rgb.length)
    }
    for (let i = 0; i < (geo.index?.count ?? position.count); i++) {
      ix.push(start + (geo.index ? geo.index.getX(i) : i))
    }
  })
  const g = new T.BufferGeometry()
  for (const [key, values] of [
    ['position', pos],
    ['normal', norm],
    ['color', rgb],
  ]) {
    g.setAttribute(key, new T.Float32BufferAttribute(values, 3))
  }
  g.setIndex(ix)
  return g
}

const teeth = (function cog() {
  const s = new T.Shape()
  for (let i = 0; i < 24; i++) {
    for (const [f, r] of [
      [-0.5, 0.932],
      [-0.28, 0.932],
      [-0.15, 1.045],
      [0.15, 1.045],
      [0.28, 0.932],
    ]) {
      const [x, y] = xy((i + f) * pitch, r)
      i || -0.5 !== f ? s.lineTo(x, y) : s.moveTo(x, y)
    }
  }
  const hole = new T.Path()
  hole.absarc(0, 0, 0.76, 0, tau, !0)
  s.holes.push(hole)
  return new T.ExtrudeGeometry(s, {
    depth: 0.118,
    bevelSegments: 2,
    bevelSize: 0.013,
    bevelThickness: 0.015,
    curveSegments: 32,
  })
})()

function dial(tint, stage) {
  return cast((add) => {
    add(teeth, gold)
    add(ring(0.915, 0.012), light, [0, 0, 0.135])
    add(disc(0.891, 0.06), tint, [0, 0, 0.123])
    add(ring(0.77, 0.024), gold, [0, 0, 0.16])
    add(disc(0.74, 0.04), 1322552, [0, 0, 0.15])
    add(ring(0.695, 0.009), 8668459, [0, 0, 0.175])
    add(ring(0.48, 0.011), gold, [0, 0, 0.175])
    for (let j = 0; j < 8; j++) {
      const a = ((j + 0.5) * tau) / 8
      add(ball, tint, xy(a, 0.485, 0.165), [0.151, 0.114, 0.029], a)
      if (0 === stage) {
        add(ball, 0x0b363b, xy(a, 0.494, 0.18), [0.132, 0.084, 0.023], a)
        add(ball, gold, xy(a, 0.547, 0.205), [0.034, 0.034, 0.027])
      } else if (1 === stage) {
        add(box, light, xy(a, 0.51, 0.209), [0.146, 0.021, 0.016], a)
        add(box, light, xy(a, 0.51, 0.209), [0.021, 0.106, 0.016], a)
      } else {
        for (const h of [-1, 0, 1]) {
          add(ball, light, xy(a + 0.108 * h, 0.51, 0.207), [h ? 0.056 : 0.12, 0.016, 0.02], a + 0.31 * h)
        }
      }
    }
    for (let i = 0; i < 48; i++) {
      const a = (i * tau) / 48
      add(box, i % 4 === 0 ? light : gold, xy(a, 0.833, 0.162), [i % 4 === 0 ? 0.088 : 0.034, 0.013, 0.012], a)
      if (i % 6 === 0) {
        add(box, 8668459, xy(a, 0.44, 0.189), [0.6, 0.093, 0.038], a)
        add(box, gold, xy(a, 0.44, 0.207), [0.6, 0.058, 0.025], a)
        add(ball, tint, xy(a, 0.58, 0.225), [0.117, 0.071, 0.035], a)
        add(ball, light, xy(a, 0.58, 0.252), [0.035, 0.035, 0.015])
        add(ball, gold, xy(a + tau / 16, 0.36, 0.18), [0.115, 0.03, 0.021], a + tau / 16)
      }
    }
    for (let j = 0; j < 96; j++) {
      const a = (tau * j) / 96
      add(box, j % 4 === 0 ? gold : 8668459, xy(a, 0.678, 0.179), [j % 4 === 0 ? 0.072 : 0.028, 0.008, 0.007], a)
    }
    add(disc(0.27, 0.11), gold, [0, 0, 0.195])
    add(disc(0.238, 0.05), tint, [0, 0, 0.25])
    add(ring(0.19, 0.013), light, [0, 0, 0.28])
    add(disc(0.13, 0.08, 8), 8668459, [0, 0, 0.287])
    add(new T.OctahedronGeometry(0.123), [0x69e9d4, 0xbaacff, 0xff6537][stage], [0, 0, 0.33], [1, 1, 0.66])
  })
}

function texture(stops) {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d'),
    g = ctx.createRadialGradient(64, 64, 1, 64, 64, 64)
  for (const [p, col] of stops) {
    g.addColorStop(p, col)
  }
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  return new T.CanvasTexture(c)
}

const halo = texture([
  [0, '#fff'],
  [0.22, '#fffd'],
  [0.54, '#fff4'],
  [1, '#fff0'],
])

const shade = texture([
  [0, '#000'],
  [0.67, '#000e'],
  [1, '#0000'],
])

export function tower(canvas, route) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: !0,
    alpha: !1,
    powerPreference: 'low-power',
  })
  const world = new T.Scene(),
    camera = new T.OrthographicCamera(-2, 2, 3, -3, 0.1, 60)
  world.background = new T.Color(0x061824)
  const metal = new T.MeshPhongMaterial({
    vertexColors: !0,
    shininess: 63,
    specular: 0xc8b99e,
  })
  metal.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 clockLocal;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nclockLocal = position;')
    shader.fragmentShader =
      'varying vec3 clockLocal;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        '\n      vec3 reflected=reflect(vec3(0.,0.,-1.),normal);\n      float band=dot(vViewPosition,vec3(.89,.43,.0))+.35*reflected.x;\n      float strip=smoothstep(.65,1.,cos(band*3.5+.2));\n      float grain=sin(length(clockLocal.xy)*525.)*.046;\n      float polished=smoothstep(.08,.65,diffuseColor.r);\n      vec3 brushed=outgoingLight*(.58+.15*sin(band*5.)+grain+strip*.51);\n      brushed+=vec3(.58,.72,1.)*diffuseColor.r*.32*pow(max(0.,reflected.x),4.);\n      outgoingLight=mix(outgoingLight*(.84+strip*.4),brushed,polished);\n      #include <opaque_fragment>',
      )
  }
  function mesh(geo, mat, parent = world) {
    const m = new T.Mesh(geo, mat)
    parent.add(m)
    return m
  }
  function glow(parent, color, size, map = halo) {
    const s = new T.Sprite(
      new T.SpriteMaterial({
        color,
        map,
        transparent: !0,
        depthWrite: !1,
        blending: map === halo ? T.AdditiveBlending : T.NormalBlending,
      }),
    )
    parent.add(s)
    s.scale.setScalar(size)
    return s
  }
  world.add(new T.HemisphereLight(0xffeed2, 0x7391b3, 1.13))
  for (const [col, power, x, y, z] of [
    [0xffdfab, 2.12, -4, 6, 5],
    [0x85ecff, 1.54, 5, -2, 2],
    [0xff9867, 1.1, -4, -3, 1],
  ]) {
    const l = new T.DirectionalLight(col, power)
    l.position.set(x, y, z)
    world.add(l)
  }
  const gears = enamel.map(dial)
  const slots = Array.from(
    {
      length: 5,
    },
    () => {
      const wheel = mesh(gears[0], metal)
      const shadow = mesh(
        new T.PlaneGeometry(2.66, 2.66),
        new T.MeshBasicMaterial({
          map: shade,
          transparent: !0,
          depthWrite: !1,
        }),
      )
      return {
        wheel,
        shadow,
      }
    },
  )
  const backdrop = new T.Group()
  world.add(backdrop)
  const patina = new T.MeshPhongMaterial({
    color: 0x0b2332,
    shininess: 16,
    specular: 0x214348,
  })
  const brass = new T.MeshPhongMaterial({
    color: 0x69482e,
    shininess: 52,
    specular: 0x755538,
  })
  const plate = mesh(new T.PlaneGeometry(200, 200), patina, backdrop)
  plate.position.z = -1.5
  const machine = cast((add) => {
    add(teeth, 0xa98251)
    add(ring(0.59, 0.045), gold)
    add(disc(0.24, 0.12), gold)
    add(ring(0.825, 0.016), light, [0, 0, 0.135])
    add(ring(0.18, 0.031), light, [0, 0, 0.158])
    add(disc(0.122, 0.17, 6), 8668459)
    for (let j = 0; j < 6; j++) {
      const a = (j * tau) / 6
      add(box, gold, xy(a, 0.48, 0.06), [0.72, 0.119, 0.1], a)
      add(box, 8668459, xy(a, 0.435, 0.112), [0.29, 0.052, 0.007], a)
      add(ball, light, xy(a, 0.614, 0.12), [0.045, 0.045, 0.022])
    }
  })
  const dark = new T.MeshPhongMaterial({
    vertexColors: !0,
    color: 0x414d55,
    shininess: 24,
  })
  const under = Array.from(
    {
      length: 12,
    },
    (_, i) => {
      const g = mesh(machine, dark, backdrop)
      g.scale.setScalar([0.63, 1.01, 1.32, 0.79][i % 4])
      return g
    },
  )
  for (const x of [-3.6, -3.53, -1.69, -1.58, -0.83, 0.83, 1.58, 1.69, 3.53, 3.6]) {
    const rod = mesh(disc(1.69 === Math.abs(x) ? 0.046 : 0.019, 100, 10), brass, backdrop)
    rod.rotation.x = Math.PI / 2
    rod.position.set(x, 0, -0.53)
  }
  const vignette = mesh(
    new T.PlaneGeometry(7, 7),
    new T.MeshBasicMaterial({
      map: halo,
      transparent: !0,
      depthWrite: !1,
      blending: T.AdditiveBlending,
    }),
    backdrop,
  )
  vignette.position.set(-1, 1, -1.23)
  vignette.material.opacity = 0.54
  const dust = new T.BufferGeometry(),
    dots = []
  for (let i = 0; i < 200; i++) {
    dots.push(6 * Math.sin(35 * i), 7 * Math.cos(91 * i), 0.48 * Math.sin(41 * i) + 0.55)
  }
  dust.setAttribute('position', new T.Float32BufferAttribute(dots, 3))
  const motes = new T.Points(
    dust,
    new T.PointsMaterial({
      color: 0xffdc9c,
      size: 0.072,
      map: halo,
      transparent: !0,
      depthWrite: !1,
    }),
  )
  backdrop.add(motes)
  const bug = new T.Group()
  world.add(bug)
  const shell = cast((add) => {
    add(ball, 1322552, [0.108, 0, 0], [0.118, 0.136, 0.115])
    add(ball, 8668459, [-0.03, 0, 0], [0.121, 0.135, 0.12])
    add(ball, light, [0.002, 0, 0.074], [0.069, 0.094, 0.062])
    add(ball, gold, [-0.15, 0, -0.008], [0.112, 0.115, 0.108])
    for (const d of [-1, 1]) {
      add(ball, 0xc9ffff, [0.16, 0.074 * d, 0.063], [0.056, 0.047, 0.047])
      add(ball, 1322552, [0.178, 0.077 * d, 0.09], [0.021, 0.02, 0.029])
      add(box, gold, [0.208, 0.105 * d, 0.01], [0.146, 0.014, 0.014], 0.68 * d)
      add(ball, light, [0.265, 0.15 * d, 0.01], [0.023, 0.023, 0.023])
    }
  })
  mesh(shell, metal, bug)
  const wings = [-1, 1].map((d) => {
    const wing = new T.Group()
    bug.add(wing)
    const wingGeo = cast((add) => {
      for (const [x, y, r, a] of [
        [-0.063, 0.205, 0.203, 0.45],
        [-0.16, 0.135, 0.153, 0.98],
      ]) {
        add(ball, gold, [x, d * y, 0.03], [0.084, r, 0.025], a * d)
        add(ball, 0x90ffeb, [x, d * y, 0.044], [0.07, 0.93 * r, 0.022], a * d)
        add(box, light, [x, d * y, 0.067], [0.009, 1.55 * r, 0.005], a * d)
      }
    })
    mesh(wingGeo, metal, wing)
    return wing
  })
  const lamp = mesh(
    ball,
    new T.MeshBasicMaterial({
      color: 0xfff589,
    }),
    bug,
  )
  lamp.scale.set(0.147, 0.099, 0.09)
  lamp.position.set(-0.234, 0, 0.005)
  const tail = glow(bug, 0xffac28, 0.85)
  tail.position.set(-0.25, 0, 0.06)
  const shadow = mesh(
    new T.PlaneGeometry(0.7, 0.7),
    new T.MeshBasicMaterial({
      map: shade,
      transparent: !0,
      depthWrite: !1,
    }),
  )
  const sparks = Array.from(
    {
      length: 26,
    },
    (_, j) => glow(world, j % 2 ? 0xffcc59 : 0xb9fff1, 0.14),
  )
  const trail = Array.from(
    {
      length: 14,
    },
    () => glow(world, 0xffbd4b, 0.16),
  )
  const target = new T.Group()
  world.add(target)
  const line = new T.MeshBasicMaterial({
      color: 0x5bffdd,
    }),
    sweet = new T.MeshBasicMaterial({
      color: 0xffce49,
    })
  const arcs = [line, sweet].map((m, i) =>
    mesh(new T.RingGeometry(i ? 0.645 : 0.68, i ? 0.987 : 0.967, 64, 1, -1, 2), m, target),
  )
  const beacon = glow(target, 0x26ffda, 1.37)
  beacon.position.set(0.95, 0, 0.32)
  const star = mesh(new T.OctahedronGeometry(0.125), sweet, target)
  star.position.set(1.056, 0, 0.32)
  star.scale.set(1.1, 0.61, 1)
  let h,
    w,
    px,
    offX = 0,
    offY = 0,
    camX = 0,
    camY = 0,
    old = -1
  const sn = Math.sin(0.28),
    cs = Math.cos(0.28)
  return {
    size: function size({ top = 0, bottom = 0, right = 0 }) {
      w = innerWidth
      h = innerHeight
      px = Math.max(1, Math.min((w - right) / 3.53, (h - top - bottom) / 5.83))
      offX = right / (2 * px)
      offY = (top - bottom) / (2 * px)
      camera.left = -(camera.right = w / (2 * px))
      camera.bottom = -(camera.top = h / (2 * px))
      camera.updateProjectionMatrix()
      renderer.setPixelRatio(Math.min(2, devicePixelRatio, Math.sqrt(1600000 / (w * h))))
      renderer.setSize(w, h, !1)
    },
    paint: function paint({ i, t, theta, spin, range, center, delta, fly, from, flash }) {
      const now = route[i],
        last = route[Math.max(i - 1, 0)],
        next = route[Math.min(i + 1, route.length - 1)]
      const slide = 1 - fly * fly * (3 - 2 * fly)
      const focus = (a, b, c) => 0.5 * ((a + b) * (1 - slide) + (b + c) * slide)
      const toward = now.angle,
        dir = now.dir
      camX = focus(last.x, now.x, next.x) + offX
      camY = focus(last.y, now.y, next.y) + offY / cs + 0.06
      camera.position.set(camX, camY - 12 * sn, 12 * cs)
      camera.rotation.x = 0.28
      backdrop.position.set(camX, camY, 0)
      vignette.material.color.set([0x0f9391, 0x7352bf, 0xd95930][Math.min(2, Math.floor(i / 6))])
      motes.position.y = 0.41 * Math.sin(0.32 * t)
      under.forEach((g, k) => {
        g.position.set(
          (k % 2 ? 1 : -1) * (k % 3 === 0 ? 2.48 : 1.56) - 0.45 * camX,
          ((2.1 * (k >> 1) - ((0.67 * camY) % 12.6) + 12.6 + 6.3) % 12.6) - 6.3,
          (k % 3) * 0.12 - 1.08,
        )
        g.rotation.z = spin * (k % 2 ? -0.21 : 0.21)
      })
      slots.forEach(({ wheel, shadow }, k) => {
        const j = i + k - 2,
          d = route[j]
        wheel.visible = shadow.visible = !!d
        if (d) {
          wheel.geometry = gears[Math.min(2, Math.floor(j / 6))]
          wheel.position.set(d.x, d.y, 0)
          wheel.rotation.z = d.phase + spin * d.dir
          shadow.position.set(d.x + 0.057, d.y - 0.12, -0.18)
        }
      })
      target.visible = i < route.length - 1
      target.position.set(now.x, now.y, 0.24)
      target.rotation.z = toward
      if (range !== old) {
        arcs.forEach((m, k) => {
          const a = k ? center : range
          m.geometry.dispose()
          m.geometry = new T.RingGeometry(k ? 0.65 : 0.7, k ? 0.99 : 0.945, 36, 1, -a, 2 * a)
          m.position.z = 0.008 * k
        })
        old = range
      }
      const inside = Math.abs(delta) < range
      line.color.set(inside ? 0xbaffef : 0x15cfb5)
      beacon.material.opacity = inside ? 0.94 : 0.44
      star.rotation.x = 3 * t
      let x = now.x + 0.82 * Math.cos(theta),
        y = now.y + 0.82 * Math.sin(theta)
      if (fly > 0) {
        x = x * slide + from.x * (1 - slide)
        y = y * slide + from.y * (1 - slide)
      }
      bug.position.set(x, y, 0.51 + 0.025 * Math.sin(6 * t) + 0.47 * Math.sin(Math.PI * fly))
      bug.rotation.z = theta + (dir * Math.PI) / 2
      bug.rotation.y = 0.12 * Math.sin(7 * t)
      wings.forEach((wing, j) => (wing.rotation.x = (j ? 1 : -1) * (0.33 + 0.45 * Math.sin(33 * t))))
      tail.scale.setScalar(0.86 + 0.12 * Math.sin(8 * t))
      shadow.position.set(x + 0.04, y - 0.04, 0.285)
      trail.forEach((p, k) => {
        const a = theta - dir * (0.33 + 0.063 * k)
        p.position.set(now.x + 0.82 * Math.cos(a), now.y + 0.82 * Math.sin(a), 0.42)
        p.material.opacity = (1 - k / 14) * slide * 0.9
        p.material.color.set(flash > 0 ? 0xfffbcc : 0xffb52e)
      })
      sparks.forEach((p, k) => {
        p.visible = flash > 0
        if (!p.visible) {
          return
        }
        const a = 2.4 * k,
          progress = 1 - flash / 0.55,
          radius = progress * (0.5 + (k % 7) * 0.17)
        p.position.set(
          from.x + radius * Math.cos(a),
          from.y + radius * Math.sin(a) - progress * progress * 0.3,
          0.65,
        )
        p.material.opacity = 1 - progress
      })
      renderer.render(world, camera)
      return [w / 2 + (x - camX) * px, h / 2 - ((y - camY) * cs + bug.position.z * sn) * px]
    },
  }
}
