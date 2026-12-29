import { stableLighting, tileForest } from './scenery.js'
import { radius, landscape, tent } from './map.js'
import { blade, dogPose, nameplates } from './feedback.js'
import { parasolRig } from './parasol.js'
import { weather, crown } from './weather.js'
import { pose } from './motion.js'
import { litRadius, dogRadius, climate, restored, mission, posts } from './trail.js'
import * as T from 'three'
import { world, V, U, floor, useLandscape } from '../../grove/common.js'
import { build } from '../slice/night.js'
import { creature, species, supply, stock } from '../slice/bestiary.js'
import { lens } from '../slice/lens.js'
import { pals, dist, fire, bell } from './sim.js'

export function stage(canvas, s, q) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })
  // A CPU rasterizer has no hardware shadow pass. Keep the full scene and interaction map.
  const gl = renderer.getContext(),
    info = gl.getExtension('WEBGL_debug_renderer_info')
  const software =
    info &&
    /SwiftShader|llvmpipe|Software Rasterizer|Microsoft Basic Render/i.test(
      gl.getParameter(info.UNMASKED_RENDERER_WEBGL),
    )
  let budget = software ? 122000 : 1140000,
    slow = 0,
    measured = 0
  renderer.shadowMap.enabled = !software
  renderer.shadowMap.type = T.PCFShadowMap
  const cam = new T.PerspectiveCamera(48, 1, 0.04, 195)
  useLandscape(landscape)
  const draw = lens(renderer, cam, true),
    place = build(true)
  const atmosphere = weather(s)
  const { k, d, par, tentRoot } = place.hero
  place.hero.gameplay = true
  const silk = par.canopy.material
  silk.transparent = true
  silk.depthWrite = false
  silk.forceSinglePass = true
  const spokes = par.umbrella.children.filter((c) => c.name.startsWith('Rib '))
  const hearth = world.getObjectByName('Hearth')
  hearth.position.set(0, 0.006, 0)
  hearth.scale.setScalar(0.66)
  U.fireCenter.value.set(0, 0)
  U.clearing.value = 0.4
  world.getObjectByName('Boughs and roots').scale.set(1, 1, 1)
  world.getObjectByName('Wind grass').scale.y = 0.73
  tentRoot.scale.setScalar(0.77)
  // The static study has two painted shadows. The playable actors cast their own.
  const soil = world.getObjectByName('Worn campsite trail').material,
    paint = soil.onBeforeCompile
  const pos = world.getObjectByName('Worn campsite trail').geometry.attributes
  for (let j = 0; j < pos.position.count; j++) {
    const x = pos.position.getX(j),
      z = pos.position.getZ(j)
    const amount = 1 - T.MathUtils.smoothstep(Math.hypot(x - 1.512, z + 0.293), 0.24, 1.21)
    const c = new T.Color().fromBufferAttribute(pos.color, j)
    c.lerp(new T.Color(0xbb8151), amount).toArray(pos.color.array, j * 3)
  }
  soil.onBeforeCompile = (shader) => {
    paint(shader)
    shader.fragmentShader = shader.fragmentShader.replace(/outgoingLight\*=1\.-\.4\*exp\(-dot\(loc[^;]*;/, '')
  }
  const moon = new T.PointLight(0x9de6ff, 0, 4)
  world.add(moon)
  const fill = new T.DirectionalLight(0xffe3bd, 0.98)
  fill.position.set(-1, 4, 4)
  world.add(fill)
  const key = world.children.find((o) => o.isDirectionalLight && o.castShadow)
  Object.assign(key.shadow.camera, { left: -6.9, right: 6.9, top: 6.9, bottom: -6.9 })
  key.shadow.camera.updateProjectionMatrix()
  world.add(key.target)
  let screen,
    focus = V(0, 0.6, 1),
    intro = 1,
    running = false,
    h = 0,
    w = 0
  function resize() {
    w = canvas.clientWidth
    h = canvas.clientHeight
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6, Math.sqrt(budget / (w * h))))
    renderer.setSize(w, h, false)
    U.pixelScale.value = canvas.height / 900
    cam.aspect = w / h
    screen = cam.aspect < 0.87
  }
  resize()
  addEventListener('resize', resize)
  const falloff = (x, z) =>
    floor(x, z) + 0.122 * place.climate.y * T.MathUtils.smoothstep(Math.hypot(x, z), 1.54, 2.98)
  function setPos(o, v, off = 0) {
    o.position.set(v.x, falloff(v.x, v.z) + off, v.z)
  }
  const pool = new Map()
  function model(id) {
    if (!pool.has(id)) {
      const obj = id > 0 ? supply(id - 1) : creature(-id)
      const size = new T.Box3().setFromObject(obj).getSize(V())
      obj.userData.extent = Math.max(...size.toArray())
      pool.set(id, obj)
    }
    return pool.get(id)
  }
  function item(id, size = 0) {
    const m = model(id).clone()
    m.scale.setScalar(size ? size / m.userData.extent : 1)
    world.add(m)
    return m
  }
  function ring(c, r, thick = 0.026) {
    const m = new T.Mesh(
      new T.RingGeometry(r - thick, r, 56),
      new T.MeshBasicMaterial({
        color: c,
        transparent: true,
        opacity: 0.87,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    )
    m.rotation.x = -Math.PI / 2
    world.add(m)
    return m
  }
  // A brass trail lantern. Its twin hoops identify a timed relay.
  const brass = new T.MeshStandardMaterial({ color: 0xbd7346, metalness: 0.46, roughness: 0.47 })
  const beacon = new T.Group()
  const shaft = new T.Mesh(new T.CylinderGeometry(0.045, 0.064, 0.94, 8), brass)
  shaft.position.y = 0.47
  const cap = new T.Mesh(new T.ConeGeometry(0.26, 0.18, 8), brass)
  cap.position.y = 1.26
  const jewel = new T.Mesh(new T.OctahedronGeometry(0.164), new T.MeshBasicMaterial({ color: 0xffef9f }))
  jewel.position.y = 1.045
  const light = new T.PointLight(0xffbd53, 0.85, 1.95)
  light.position.y = 1.06
  beacon.add(shaft, cap, jewel, light)
  world.add(beacon)
  const halo = ring(0xffed9b, 0.62, 0.039),
    pulse = ring(0x82fff4, 0.64, 0.023)
  const flareRing = ring(0xffd865, 0.28, 0.039)
  const sparks = new T.InstancedMesh(jewel.geometry, new T.MeshBasicMaterial({ color: 0xffe378 }), 8)
  sparks.frustumCulled = false
  world.add(sparks)
  const keys = Array.from({ length: 10 }, (_, i) => {
    const o = new T.Mesh(jewel.geometry, new T.MeshBasicMaterial({ color: 0xffef9f }))
    world.add(o)
    o.position.set(
      1.04 * Math.sin(i * 0.628),
      1.64 + 0.08 * Math.cos(i * 3),
      -1.65 + 0.68 * Math.cos(i * 0.628),
    )
    o.scale.setScalar(0.37)
    return o
  })
  const gift = ring(0xffd677, 0.36, 0.037)
  const spot = ring(0xffdf8c, 0.49),
    goal = ring(0x9df2d3, 0.32),
    guide = ring(0x98e5ce, 1.92, 0.017)
  guide.material.opacity = 0.35
  guide.position.y = 0.024
  const dogLight = ring(0xffde87, 1, 0.015)
  dogLight.material.opacity = 0.52
  const lampPaper = []
  d.bulb.parent.traverse((o) => {
    if (o.isMesh && o.material.isMeshBasicMaterial && o.material.vertexColors) lampPaper.push(o.material)
  })
  // Heel and toe are separate, so the direction remains legible without text.
  const steps = [
    [-0.38, -1.19],
    [-0.65, -1.02],
    [-0.63, -0.69],
    [-0.89, -0.47],
    [-0.81, -0.14],
    [-1.1, 0.04],
    [-1.14, 0.41],
    [-1.44, 0.56],
    [-1.51, 0.89],
  ]
  const boot = new T.InstancedMesh(
    new T.SphereGeometry(1, 9, 5),
    new T.MeshBasicMaterial({ color: 0xffd179, transparent: true, depthWrite: false }),
    steps.length * 2,
  )
  boot.frustumCulled = false
  world.add(boot)
  let lastBell = -100
  const pathLights = posts.map(([, x, z]) => {
    const lit = new T.Mesh(new T.OctahedronGeometry(0.077), new T.MeshBasicMaterial({ color: 0xffdf77 }))
    world.add(lit)
    const rim = ring(0xffd66f, 0.217, 0.027)
    return { lit, rim, x, z }
  })
  const motes = new T.InstancedMesh(
    new T.OctahedronGeometry(0.03),
    new T.MeshBasicMaterial({ color: 0xffe6a4 }),
    s.nodes.length,
  )
  world.add(motes)
  motes.frustumCulled = false
  const at = new T.Object3D()
  const mesh = s.nodes.map((v) => {
    let m = item(v.id, v.id === 45 ? 1.89 : v.id === 46 ? 0.88 : v.id === 47 ? 0.54 : 0.374)
    if (v.id === 45) crown(m, v.i)
    m.rotation.y = Math.sin(v.i * 4.12) * 1.37
    // Node coordinates stay fixed for the whole run. Only snow changes their height.
    m.position.set(v.x, floor(v.x, v.z), v.z)
    m.userData.ground = m.position.y
    m.userData.snow = 0.122 * T.MathUtils.smoothstep(Math.hypot(v.x, v.z), 1.54, 2.98)
    return m
  })
  const clock = item(48, 1.54),
    buildings = [41, 42, 43, 44].map((id, i) => {
      const m = item(id, [0.65, 0.91, 0.76, 1.65][i])
      m.userData.loc = [
        [-1.32, 0.18],
        [-1.28, -2.65],
        [1.3, -1.01],
        [3.6, 0.92],
      ][i]
      return m
    })
  // Only the foreground prop fades. Shared material instances on the other
  // trees and the inventory models must keep their original opacity.
  function foreground(model, width, height) {
    const parts = [],
      faded = new Map()
    model.traverse((o) => {
      if (!o.isMesh || o.material.isShaderMaterial || o.material.transparent || Array.isArray(o.material))
        return
      const base = o.material
      if (!faded.has(base)) {
        const ghost = base.clone()
        ghost.transparent = true
        ghost.depthWrite = false
        ghost.forceSinglePass = true
        faded.set(base, ghost)
      }
      parts.push([o, base, faded.get(base)])
    })
    const ramp = T.MathUtils.smoothstep
    function hides(v) {
      const dz = model.position.z - v.z
      return (
        ramp(dz, 0.06, 0.32) *
        (1 - ramp(dz, height - 0.36, height)) *
        (1 - ramp(Math.abs(model.position.x - v.x), width * 0.64, width))
      )
    }
    let fade = 0
    return (dt, title) => {
      const target = title ? 0 : Math.max(hides(s.p), hides(s.dog))
      if (target === 0 && fade === 0) return
      fade += (target - fade) * (1 - Math.exp(-dt * 22))
      if (!target && fade < 0.005) fade = 0
      for (const [o, base, ghost] of parts) {
        ghost.opacity = 1 - 0.865 * fade
        o.material = fade > 0.005 ? ghost : base
      }
    }
  }
  const bellFade = foreground(clock, 1.02, 1.57)
  const trunkFade = mesh.map((o, i) => (s.nodes[i].id === 45 ? foreground(o, 0.48, 1.5) : null))
  let friend,
    guest = -1
  const evil = new Map()
  const tones = [0xffb13c, 0x99ddff, 0x61ffbd, 0xff92e5].map((t, i) => {
    const dot = new T.Mesh(new T.OctahedronGeometry(0.084), new T.MeshBasicMaterial({ color: t }))
    world.add(dot)
    return dot
  })
  const wave = ring(0xffda78, 1, 0.016)
  const prints = new T.InstancedMesh(
    new T.SphereGeometry(1, 6, 5),
    new T.MeshBasicMaterial({ color: 0x7affda }),
    600,
  )
  prints.frustumCulled = false
  world.add(prints)
  const axe = item(37, 0.59),
    pick = item(38, 0.62)
  const legs = [k.a, d.a].map((a) =>
    a.children.filter((p) => /^(Gaiter|Forepaw|Hindpaw)/.test(p.name)).map((v) => [v, v.position.z]),
  )
  // Drops not present as harvest sites would otherwise be modeled on the first hit.
  const drops = new Map()
  for (const id of [1, 2, 5, 17, 26]) model(id)
  function drop(id) {
    const o = drops.get(id)?.pop()
    if (o) {
      world.add(o)
      return o
    }
    return item(id, id === 17 ? 0.51 : 0.238)
  }
  const syncLights = stableLighting(world, [hearth, k.a, d.a, beacon])
  const touch = navigator.maxTouchPoints > 0 || matchMedia('(pointer: coarse)').matches
  const cull = touch ? tileForest(world, cam, key, !software) : null
  const cachedShadows = touch && !software
  if (cachedShadows) renderer.shadowMap.autoUpdate = false
  let shadowAt = -1,
    shadowScene
  const shadowPosition = V()
  const marks = nameplates(s, q, cam, falloff),
    sweep = blade(),
    dogAnimation = dogPose(d, legs[1])
  const eased = (v, to, dt) => v + (to - v) * (1 - Math.exp(-dt * 7))
  let closeup = 0,
    who = 0
  k.a.scale.setScalar(0.641)
  d.a.scale.setScalar(0.733)
  const hold = parasolRig(k, par, falloff)
  let hit,
    elapsed = 0,
    particles = [],
    symbolCount = 0,
    yaw = 0
  const symbols = []
  function effect(e) {
    if (e.sound === 'echo') {
      lastBell = elapsed
      return
    }
    if (
      ![
        'pick',
        'cut',
        'mine',
        'fall',
        'gift',
        'swing',
        'shield',
        'bell',
        'final',
        'fire',
        'seal',
        'letter',
        'home',
        'relay',
      ].includes(e.sound)
    )
      return
    if (e.sound === 'bell' || e.sound === 'final') lastBell = elapsed
    hit = { ...e, at: elapsed }
    if (e.target && e.id) {
      for (let i = 0; i < (['cut', 'fall'].includes(e.sound) ? 2 : 1); i++) {
        const o = drop(e.id)
        particles.push({ o, id: e.id, v: e.target, start: elapsed + i * 0.1, i })
      }
    }
  }
  function render(dt, title, selected, way) {
    if (dt > 0 && dt < 0.26 && budget > 350000) {
      if (dt > 0.055) slow++
      if (++measured >= 48) {
        if (slow > 29) {
          budget = Math.max(340000, Math.round(budget * 0.63))
          resize()
        }
        slow = measured = 0
      }
    }
    elapsed += dt
    const t = elapsed,
      sw = s.time % 240
    if (!title) {
      if (running) intro = Math.max(0, intro - dt * 3.1)
      else intro = 0
    } else running = true
    const start = T.MathUtils.smootherstep(intro, 0, 1)
    place.render(t, s.season + 0.66 * Math.min(1, sw / 224) + 0.34 * Math.max(0, (sw - 224) / 16))
    atmosphere(dt, title)
    guide.visible = s.dark && s.fire > 0
    guide.scale.setScalar(litRadius(s) / 1.92)
    hearth.visible = s.fire > 0
    if (climate(s) === 4) world.fog.density += 0.031
    const dark = s.dark
      ? T.MathUtils.smoothstep(s.time % 60, 32, 34) * (1 - T.MathUtils.smoothstep(s.time % 60, 48, 50))
      : 0
    fill.intensity = 1.09 - 0.93 * dark
    world.fog.density += 0.047 * dark
    key.target.position.set(s.p.x, 0, s.p.z)
    key.position.add(key.target.position)
    key.intensity *= 1 - 0.68 * dark
    world.fog.color.lerp(new T.Color(0x061844), dark)
    for (const child of world.children) if (child.isHemisphereLight) child.intensity *= 1 - 0.74 * dark
    const p = s.p,
      dog = s.dog
    const delta = hit ? t - hit.at : 10,
      a = Math.max(0, 1 - delta / 0.5),
      cut = a && ['cut', 'mine', 'fall'].includes(hit.sound)
    yaw += Math.atan2(Math.sin(p.yaw - yaw), Math.cos(p.yaw - yaw)) * Math.min(1, dt * (s.attack ? 38 : 17))
    k.a.rotation.y = yaw * (1 - start) + 0.26 * start
    d.a.rotation.y = dog.yaw * (1 - start) + 0.37 * start
    const joy = Math.sin(t * 13)
    for (let i of [0, 1]) {
      const who = i ? dog : p,
        o = i ? d.a : k.a,
        step = who.moving ? joy : 0
      setPos(o, who, 0.032 * Math.abs(step))
      if (i && start) o.position.x -= 0.21 * start

      legs[i].forEach(([obj, z], n) => {
        const f = n === 0 || n === 3 ? 1 : -1
        obj.position.z = z + step * f * 0.119
        obj.position.y = Math.max(0, f * step) * 0.075
      })
    }
    const knock = hit && ['bell', 'final'].includes(hit.sound) && a
    const canopy = hold(s, t, dt, cut || knock ? Math.sin(a * Math.PI) : 0, p.moving ? joy : 0)
    k.h.rotation.set(-0.15 + 0.022 * Math.sin(t * 2), 0.053 * Math.cos(t * 2), 0.091 + 0.044 * Math.sin(t))
    const sleeping = s.page === 'sleep'
    k.a.visible = !sleeping
    d.a.visible = !sleeping && !s.talk
    tentRoot.visible = !s.talk
    sweep(s, k.a)
    dogAnimation(dog, t, dt, s.time)
    if (s.talk) {
      k.h.rotation.x = 0.08 + 0.04 * Math.sin(t * (s.talk.line % 2 ? 12 : 3))
      k.h.rotation.z = 0.036 * Math.sin(t * 4)
    }
    const lit = s.oil > 0 && s.lit
    d.bulb.intensity = lit ? 3.24 : s.oil > 0 ? 0.23 : 0
    d.glow.value = lit ? 0.52 : s.oil > 0 ? 0.066 : 0
    for (const paper of lampPaper) paper.color.setHex(!s.oil ? 0x424550 : lit ? 0xffde83 : 0xd6a368)
    dogLight.visible = !!(s.dark && lit && !title)
    if (dogLight.visible) {
      setPos(dogLight, dog, 0.06)
      dogLight.scale.setScalar(dogRadius(s))
    }
    const echo = elapsed - lastBell
    boot.visible = !title && echo > 0.62 && echo < 5.7 && s.marks.length > 0
    if (boot.visible) {
      boot.material.opacity = 0.93 * (1 - T.MathUtils.smoothstep(echo, 4.15, 5.7))
      let count = 0
      steps.forEach(([x, z], i) => {
        const f = T.MathUtils.smoothstep(echo, 0.62 + i * 0.185, 0.86 + i * 0.185)
        if (!f) return
        for (const front of [false, true]) {
          const d = front ? 0.05 : -0.077
          at.position.set(x - 0.6 * d, falloff(x, z) + 0.054, z + 0.8 * d)
          at.rotation.y = -0.644
          at.scale.set(front ? 0.071 : 0.056, 0.014, front ? 0.091 : 0.04).multiplyScalar(f)
          at.updateMatrix()
          boot.setMatrixAt(count++, at.matrix)
        }
      })
      at.rotation.y = 0
      boot.count = count
      boot.instanceMatrix.needsUpdate = true
      d.head.rotation.x += 0.23 * Math.sin((Math.PI * (echo - 0.62)) / 5.08)
    }
    axe.visible = !!cut && hit.sound !== 'mine'
    pick.visible = !!cut && hit.sound === 'mine'
    if (cut) {
      const tool = axe.visible ? axe : pick
      tool.position.copy(k.mitt.getWorldPosition(V()))
      tool.rotation.set(1.36 - 1.8 * a, yaw, 0, 'YXZ')
    }
    moon.position.copy(k.a.position).add(V(0.5, 1.96, 0.9))
    moon.intensity = 0.574 + 0.45 * dark
    const c = hit?.sound === 'fall' && delta < 0.648
    let n = 0
    symbolCount = 0
    function aim(v, y, canopy = false, ground = falloff(v.x, v.z)) {
      const a = (symbols[symbolCount++] ??= { point: V() })
      a.v = v
      a.height = y
      a.crown = canopy
      a.point.set(v.x, ground + y, v.z)
    }
    const battle = !!q.foe()
    mesh.forEach((o, i) => {
      const v = s.nodes[i],
        fall = c && v === hit.target
      o.visible = !title && (q.enabled(v) || fall) && dist(v, p) < (v.id === 45 ? 12.5 : 9.9)
      if (!o.visible) return
      if (s.talk && dist(v, s.friend) < 5.1 && v.id === 45) {
        o.visible = false
        return
      }
      o.position.y = o.userData.ground + o.userData.snow * place.climate.y
      let visibleCrown = false
      if (v.id === 45) {
        trunkFade[i](dt, title)
        const hide =
          (battle && (dist(p, v) < 1.65 || s.mobs.some((m) => dist(m, v) < 1.19))) ||
          dist(p, v) < 0.59 ||
          (v.z > p.z + 0.3 && v.z < p.z + 2.66 && Math.abs(v.x - p.x) < 0.88)
        visibleCrown = !hide && !fall
        const close = 1 - T.MathUtils.smoothstep(dist(v, p), 0.84, 1.32)
        o.children.forEach((g) => {
          g.visible = !(
            (/Harvest/.test(g.name) && (v.hits || fall || hide)) ||
            (/Canopy/.test(g.name) && hide)
          )
          if (/Canopy|Harvest/.test(g.name)) {
            g.scale.x = g.scale.z = 1 - 0.283 * close
            g.position.y = 0.244 * close
          }
        })
        o.rotation.z = fall
          ? -1.53 * (delta / 0.65) ** 2
          : hit?.target === v
            ? 0.1 * a * Math.sin(delta * 30)
            : 0.016 * Math.sin(t + i)
      }
      if (!fall) aim(v, v.id === 45 ? 0.67 : 0.213, visibleCrown, o.position.y)
      if (v.id < 45) {
        at.position.copy(o.position)
        at.position.y += 0.37 + 0.061 * Math.sin(t * 2.3 + i)
        at.scale.setScalar(0.67 + 0.29 * Math.cos(t * 3 + i))
        at.updateMatrix()
        motes.setMatrixAt(n++, at.matrix)
      }
    })
    motes.count = n
    motes.instanceMatrix.needsUpdate = true
    if (guest !== s.season) {
      friend?.removeFromParent()
      guest = s.season
      friend = item(-pals[guest], 0.81)
    }
    setPos(clock, bell)
    clock.rotation.y = 0.133
    bellFade(dt, title)
    clock.rotation.z =
      hit && ['bell', 'final'].includes(hit.sound) ? 0.12 * Math.sin(13 * delta) * Math.exp(-2 * delta) : 0
    const sounded = hit && ['bell', 'final'].includes(hit.sound)
    wave.visible = !!sounded && delta < 1.91
    if (wave.visible) {
      setPos(wave, bell, 0.061)
      wave.scale.setScalar(0.35 + delta * 1.72)
      wave.material.opacity = 1 - delta / 1.91
    }
    tones.forEach((dot, i) => {
      dot.visible = s.marks.includes(i)
      dot.position.copy(clock.position).add(V((i - 1.5) * 0.233, 1.54 + 0.039 * Math.sin(t * 3 + i), 0.172))
      dot.rotation.y = t
      dot.scale.setScalar(sounded && delta < 1.27 ? 1 + 1.1 * Math.sin(delta * 2.47) : 1)
    })
    friend.visible = !title && !s.reward
    setPos(friend, s.friend, 0.044 + 0.042 * Math.sin(t * 2))
    if (friend.visible) {
      const facing = Math.atan2(p.x - s.friend.x, p.z - s.friend.z)
      pose(friend, pals[guest], t, { yaw: s.talk ? facing : 0.41 })
      if (s.talk && !(s.talk.line % 2)) {
        friend.rotation.x += 0.074 * Math.sin(t * 11)
        friend.position.y += 0.04 * Math.abs(Math.sin(t * 5))
      }
    }
    const post = q.station()
    pathLights.forEach((o, i) => {
      o.lit.visible = o.rim.visible = !!(!title && s.trail.lamps & (1 << i) && (!post || dist(post, o) > 0.3))
      if (!o.lit.visible) return
      setPos(o.rim, o, 0.066)
      setPos(o.lit, o, 0.235 + 0.04 * Math.sin(t * 2 + i))
      o.lit.rotation.y = t + i
    })
    const arrived = hit && ['seal', 'home', 'letter'].includes(hit.sound) && delta < 1.8
    beacon.visible = halo.visible = pulse.visible = !!(!title && (post || arrived))
    flareRing.visible = sparks.visible = !!(arrived && !title)
    if (flareRing.visible) {
      const u = delta / 1.8
      setPos(flareRing, hit.target, 1.32 + 0.74 * u)
      flareRing.scale.setScalar(0.54 + 1.2 * Math.sin(u * Math.PI * 0.82))
      flareRing.material.opacity = 1 - u * u
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI) / 4 + u,
          r = 0.32 + 0.56 * u
        at.position
          .copy(flareRing.position)
          .add(V(Math.cos(angle) * r, 0.35 * Math.sin(u * Math.PI) + 0.13 * (i % 2), Math.sin(angle) * r))
        at.rotation.set(0, angle, 0)
        at.scale.set(0.28, 0.62, 0.28).multiplyScalar(1 - u * u)
        at.updateMatrix()
        sparks.setMatrixAt(i, at.matrix)
      }
      sparks.instanceMatrix.needsUpdate = true
    }
    if (beacon.visible) {
      const v = post || hit.target
      setPos(beacon, v)
      setPos(halo, v, 0.074)
      setPos(pulse, v, 0.081)
      jewel.rotation.y = t * 1.7
      jewel.position.y = 1.054 + 0.044 * Math.sin(3 * t)
      const f = post ? t % 1 : delta / 1.8
      light.intensity = (post ? 0.53 : 4.7) + 0.325 * Math.sin(t * 5)
      jewel.scale.setScalar(post ? 0.76 : 1.34 + 0.29 * Math.sin(5 * delta))
      halo.material.color.setHex(v.leg ? 0x97fff2 : 0xffeb98)
      pulse.scale.setScalar(1 + f * (post ? 0.63 : 3))
      pulse.material.opacity = 1 - f
      if (post) {
        const w = mission(s)
        const waiting = !w.ready && !w.paid && !(w.relay && !w.leg)
        halo.material.color.setHex(waiting ? 0x9fd8ff : v.leg ? 0x97fff2 : 0xffeb98)
        jewel.material.color.setHex(waiting ? 0x86beff : 0x88e6ce)
        if (waiting && w.type === 2) {
          pulse.scale.setScalar(0.25 + (0.75 * (s.time % 60)) / 50)
          pulse.material.opacity = 0.9
        }
        aim(post, 1.01)
      } else jewel.material.color.setHex(0xffef9f)
    }
    keys.forEach((o, i) => {
      o.visible = !title && (restored(s, i) || i < Math.floor(s.trail.seals / 60))
      o.rotation.y = t + i
      o.scale.setScalar(restored(s, i) ? 0.57 : 0.37)
    })
    gift.visible = friend.visible
    setPos(gift, s.friend, 0.051)
    gift.scale.setScalar(1 + 0.106 * Math.sin(t * 3))
    if (friend.visible) aim(s.friend, 0.46)
    if (!s.marks.includes(s.season)) aim(bell, 0.8)
    aim(fire, 0.29)
    buildings.forEach((m, i) => {
      m.visible = s.built.includes(i + 41)
      const [x, z] = m.userData.loc
      setPos(m, { x, z })
    })
    for (const [m, objs] of evil)
      if (!s.mobs.includes(m)) {
        for (const ob of objs) ob.removeFromParent()
        for (const r of objs.slice(1)) {
          r.geometry.dispose()
          r.material.dispose()
        }
        evil.delete(m)
      }
    for (const m of s.mobs) {
      if (!evil.has(m))
        evil.set(m, [
          item(-m.id, Math.min(1.46, 0.64 + species[m.id][2] * 0.455)),
          ring(0xff5648, 1, 0.055),
          ring(0xffde9c, 1, 0.028),
        ])
      const [o, warn, fuse] = evil.get(m)
      if (!o.userData.badgeY) o.userData.badgeY = new T.Box3().setFromObject(o).max.y + 0.11
      setPos(o, m)
      pose(o, m.id, t, m)
      warn.visible = fuse.visible = m.wind > 0 || (m.phase === 'strike' && !m.landed)
      if (warn.visible) {
        setPos(warn, m.aim, 0.104)
        setPos(fuse, m.aim, 0.11)
        const size = m.radius || 1.21
        warn.scale.setScalar(size)
        fuse.scale.setScalar(size * (0.12 + 0.88 * (1 - m.wind / (m.duration || 1.48))))
        warn.material.opacity = 0.79 + 0.206 * Math.sin(t * 12)
      }
      if (m.phase !== 'away' && m.phase !== 'strike' && m.phase !== 'counter') aim(m, 0.4)
    }
    particles = particles.filter(({ o, id, v, start, i }) => {
      const x = (t - start) / 0.65
      if (x >= 1) {
        o.removeFromParent()
        if (!drops.has(id)) drops.set(id, [])
        if (drops.get(id).length < 2) drops.get(id).push(o)
        return false
      }
      o.visible = x >= 0
      if (!o.visible) return true
      setPos(o, v, 0.39 + Math.sin(Math.PI * x) * 0.654)
      o.position.lerp(k.a.position, x * x)
      o.position.y += x * x * 0.48
      o.rotation.x = 5 * x
      o.position.x += (i ? 1 : -1) * 0.22 * Math.sin(x * Math.PI)
      return true
    })
    n = 0
    for (const v of s.trails) {
      for (let i = 0; i <= 3 && n < 600; i++) {
        const x = i ? (i - 2) * 0.038 : 0,
          z = i ? 0.054 : 0
        at.position.set(
          v.x + x * Math.cos(v.yaw) + z * Math.sin(v.yaw),
          falloff(v.x, v.z) + 0.044,
          v.z + z * Math.cos(v.yaw) - x * Math.sin(v.yaw),
        )
        at.scale
          .set(i ? 0.019 : 0.043, 0.018, i ? 0.023 : 0.044)
          .multiplyScalar(Math.min(1, v.until - s.time))
        at.updateMatrix()
        prints.setMatrixAt(n++, at.matrix)
      }
    }
    prints.count = n
    prints.instanceMatrix.needsUpdate = true
    for (const [o, v] of [
      [spot, selected],
      [goal, way],
    ]) {
      o.visible = !!v && !title
      if (v) {
        setPos(o, v, 0.057)
        o.scale.setScalar(1 + 0.108 * Math.sin(5 * t))
      }
    }
    const aimAt = V(p.x, falloff(p.x, p.z) + 0.53, p.z)
    if (title) focus.copy(aimAt)
    else focus.lerp(aimAt, 1 - Math.exp(-dt * 10))
    cam.fov = (screen ? 58 : 45) - (screen ? 11 : 8) * start
    cam.updateProjectionMatrix()
    const r = screen ? Math.max(1.18, 0.55 / cam.aspect) : 1
    // Raise and pull back around the existing look target without steepening the pitch.
    const from = V(0, 4.22, 3.94)
      .multiplyScalar(1.3 * r)
      .lerp(V(0.2 + 0.23 * Math.sin(t * 0.36), 0.79, screen ? 4.36 : 3.34), start)
    const look = focus
      .clone()
      .add(V(-0.342 * start + (screen && s.lesson < 2 ? 0.37 : 0) * (1 - start), 0.13 * start, -0.05))
    closeup = eased(closeup, s.talk || sleeping ? 1 : 0, dt)
    who = eased(who, s.talk?.line % 2 ? 1 : 0, dt)
    if (closeup > 0.002) {
      const f = s.friend,
        dx = dist(f, p) < 0.1 ? 0.12 : p.x - f.x,
        dz = p.z - f.z,
        len = Math.hypot(dx, dz)
      const mix = 0.22 + 0.56 * who
      const face = V(f.x + mix * dx, (screen ? 0.258 : 0.015) + who * 0.256, f.z + mix * dz)
      const side = dx >= 0 ? 1 : -1
      const dolly = V((-side * dz) / len, 0, (side * dx) / len).multiplyScalar(screen ? 2.55 : 3.05)
      dolly.y = 1.16
      dolly.x += ((1 - 2 * who) * dx * 1.38) / len
      dolly.z += ((1 - 2 * who) * dz * 1.38) / len
      if (sleeping) {
        face.set(tent.x, screen ? 0.36 : 0.04, tent.z)
        dolly.set(2.1, 1.72, 3.55)
      }
      look.lerp(face, closeup)
      from.lerp(dolly, closeup)
    }
    cam.position.copy(look).add(from)
    cam.lookAt(look)
    cam.updateMatrixWorld()
    // Fade the silk only when the parasol is closer to the camera and intersects the face on screen.
    const top = par.umbrella.localToWorld(V(0, 1.255, 0)).applyMatrix4(cam.matrixWorldInverse)
    const face = k.h.getWorldPosition(V()).applyMatrix4(cam.matrixWorldInverse)
    const dx = (top.x * face.z) / top.z - face.x,
      dy = (top.y * face.z) / top.z - face.y
    const cover =
      T.MathUtils.smoothstep(top.z - face.z, -0.31, 0.04) *
      (1 - T.MathUtils.smoothstep(Math.hypot(dx, dy), 0.14, 0.455)) *
      canopy
    const canine = d.head.getWorldPosition(V()).applyMatrix4(cam.matrixWorldInverse)
    const overlap =
      T.MathUtils.smoothstep(top.z - canine.z, -0.26, 0.075) *
      (1 -
        T.MathUtils.smoothstep(
          Math.hypot((top.x * canine.z) / top.z - canine.x, (top.y * canine.z) / top.z - canine.y),
          0.19,
          0.519,
        )) *
      canopy
    let shade = 0
    if (beacon.visible) {
      const gem = jewel.getWorldPosition(V()).applyMatrix4(cam.matrixWorldInverse)
      const gap = Math.hypot((top.x * gem.z) / top.z - gem.x, (top.y * gem.z) / top.z - gem.y)
      shade =
        T.MathUtils.smoothstep(top.z - gem.z, -0.25, 0.095) *
        (1 - T.MathUtils.smoothstep(gap, 0.3, 0.61)) *
        canopy
    }
    silk.opacity = 1 - Math.max(0.38 * cover, 0.38 * overlap, 0.8 * shade)
    for (const o of spokes) o.visible = Math.max(cover, overlap, shade) < 0.42
    U.vegetationCut.value = from.length() - 1.63
    if (software) {
      for (const name of ['Wind grass', 'Individual leaf sprays', 'Buttercups and anemones']) {
        const o = world.getObjectByName(name)
        if (o) o.visible = false
      }
    }
    marks.draw(t, title, k.a, evil)
    syncLights()
    // The color pass and input still run every frame. Reuse a stationary shadow
    // for <= 33 ms and redraw immediately on a cut, a hit or a camera transition.
    if (cachedShadows) {
      const scene = (title ? 1 : s.talk ? 2 : sleeping ? 3 : 4) + (s.fire > 0 ? 8 : 0)
      if (
        t - shadowAt >= 0.032 ||
        scene !== shadowScene ||
        hit?.at >= shadowAt ||
        dt === 0 ||
        shadowPosition.distanceToSquared(k.a.position) > 0.0064
      ) {
        renderer.shadowMap.needsUpdate = true
        shadowAt = t
        shadowScene = scene
        shadowPosition.copy(k.a.position)
      }
    }
    cull?.()
    draw(world, from.length())
  }
  const ray = new T.Raycaster(),
    uv = new T.Vector2(),
    u = V(),
    plane = new T.Plane(V(0, 1, 0), 0)
  const tentBounds = new T.Box3().setFromObject(tentRoot)
  const tentPanels = tentRoot.children.filter((m) => m.name === 'fabric')
  const intersections = []
  function tap(x, y) {
    const marker = marks.tap(x, y)
    if (marker) return marker
    // Work in CSS pixels at the last drawn camera pose. Small, closely spaced
    // items keep their own center. Large props get an additional projected hit area.
    let best,
      score = 39
    function project(a, height) {
      u.copy(a.point)
      u.y += height - a.height
      u.project(cam)
      u.x = ((1 + u.x) * w) / 2
      u.y = ((1 - u.y) * h) / 2
    }
    for (let i = 0; i < symbolCount; i++) {
      const a = symbols[i],
        v = a.v
      project(a, a.height)
      if (u.z > 1 || u.z < -1) continue
      const r = Math.hypot(x - u.x, y - u.y)
      if (r < score) {
        best = v
        score = r
      }
      if (!a.crown && v.kind === 'node' && v.id !== 45 && v.id !== 46) continue
      const tall = a.crown
      const top = tall
        ? 1.84
        : v.kind === 'bell'
          ? 1.48
          : v.kind === 'post'
            ? 1.35
            : v.kind === 'fire'
              ? 0.64
              : v.id === 45
                ? 0.7
                : 0.82
      project(a, 0)
      if (u.z < -1 || u.z > 1) continue
      const foot = u.y
      project(a, top)
      const rise = foot - u.y
      if (u.z < -1 || u.z > 1 || rise < 1 || rise > h * 0.9) continue
      const dx = x - u.x,
        dy = y - u.y
      const span = tall ? Math.max(28, 0.52 * rise) : Math.max(19, 0.29 * rise)
      const band = tall ? 0.41 : 0.51
      const inside = Math.hypot(dx / span, (dy - rise * band) / (rise * band + 6))
      // Give a direct hit on a small pickup priority over the edge of a crown.
      const weight = 8 + inside * 22
      if (inside <= 1 && weight < score) {
        best = v
        score = weight
      }
    }
    if (score <= 16) return best
    ray.setFromCamera(uv.set((2 * x) / w - 1, 1 - (2 * y) / h), cam)
    if (ray.ray.intersectsBox(tentBounds)) {
      intersections.length = 0
      ray.intersectObjects(tentPanels, false, intersections)
      if (intersections.length) return tent
    }
    if (best) return best
    plane.constant = 0
    const p = ray.ray.intersectPlane(plane, V())
    if (p) {
      for (let i = 0; i < 3; i++) {
        plane.constant = -falloff(p.x, p.z)
        ray.ray.intersectPlane(plane, p)
      }
      const a = Math.min(1, (radius - 0.04) / Math.hypot(p.x, p.z))
      return { x: p.x * a, z: p.z * a }
    }
  }
  return { render, tap, effect, renderer, cam }
}
