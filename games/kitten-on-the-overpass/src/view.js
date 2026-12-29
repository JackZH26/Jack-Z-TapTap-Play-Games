import * as T from 'three'
import { loadMaps, makeRoad, makeSky } from './surfaces.js'
import { encounter, ascentBackground } from './ascend.js'
import { makePickup } from './pickup.js'
import { makeCity } from './city.js'
import { makeFleet } from './vehicles.js'
import { makeKitten, makeMuzzle } from './kitten.js'
import { softTexture, V, PI, TAU, materialSprite } from './geometry.js'
import { FLEET_IDS, SPEED, ease, clamp, mix, frontAt, lateralAt, randomFrom, rescuing } from './route.js'

function lights(scene) {
  const fill = new T.HemisphereLight(0xc7dcff, 0x84647e, 1.57)
  const key = new T.DirectionalLight(0xffedcf, 2.09)
  key.position.set(-2, 4, 3)
  const rim = new T.DirectionalLight(0x94d7ff, 2.84)
  rim.position.set(2, 4, -4)
  scene.add(fill, key, rim)
}
function mist(scene, glow) {
  const rng = randomFrom(20)
  const bits = Array.from({ length: 30 }, () => {
    const obj = materialSprite(glow, 0xcbdafa, 0.12, false)
    scene.add(obj)
    return { obj, u: rng(), v: rng(), w: rng() }
  })
  return (g) => {
    let n = 0
    if (g?.scene === 'run')
      for (const c of g.course.traffic) {
        const f = frontAt(c, g.t)
        if (f > 13 || f < -c.len - 5) continue
        for (const s of [-1, 1]) {
          const dx = lateralAt(c, f) + s * c.width * 0.486
          if (Math.abs(g.x - dx) > 3.4) continue
          for (let i = 0; i < 6 && n < bits.length; i++) {
            const { obj, u, v, w } = bits[n++]
            const dt = (g.t * 3 + u) % 1
            obj.visible = true
            obj.position.set(dx + s * (0.04 + v * dt * 0.67), 0.053 + 0.38 * w * dt, -f - 0.99 - dt * 4.3)
            obj.scale.set(0.43 + dt * 1.8, 0.27 + dt * 0.95, 1)
            obj.material.opacity = 0.28 * (1 - dt) * ease(13, 5, f)
          }
        }
      }
    for (; n < bits.length; n++) bits[n].obj.visible = false
  }
}

function rainOnLens(canvas) {
  const c = canvas.getContext('2d')
  const rng = randomFrom(114)
  const dots = Array.from({ length: 49 }, () => [rng(), rng(), rng(), rng()])
  let lastActive = false
  return (g, width, height, cameraTilt) => {
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    if (!lastActive && !g) return
    c.clearRect(0, 0, width, height)
    lastActive = !!g
    if (!g || rescuing(g)) return
    if (g.scene !== 'run') {
      if (g.clock < 0.82) {
        const k = ease(0.159, 0.234, g.clock) * (1 - ease(0.243, 0.688, g.clock))
        c.fillStyle = 'rgba(255,243,222,' + k * 0.96 + ')'
        c.fillRect(0, 0, width, height)
      }
      return
    }
    const size = Math.min(width, height)
    const splash = clamp(1 - (g.t - g.lastNear) * 1.43)
    const tilt = clamp(Math.abs(cameraTilt) * 0.16)
    for (const [x, y, a, b] of dots) {
      const f = (g.t * 0.19 + y) % 1
      const px = x * width,
        py = f * height
      if (x > 0.27 && x < 0.73 && f < 0.58) continue
      const alpha = Math.sin(PI * f) * (0.069 + splash * 0.13) * b
      const radius = (0.0014 + 0.007 * a) * size
      c.beginPath()
      c.ellipse(px, py, radius, radius * 1.29, 0.16, 0, TAU)
      c.fillStyle = 'rgba(135,158,180,' + alpha + ')'
      c.fill()
      c.strokeStyle = 'rgba(249,250,255,' + alpha * 2.48 + ')'
      c.lineWidth = Math.max(0.6, 0.27 * radius)
      c.beginPath()
      c.arc(px, py + 0.12 * radius, radius * 0.8, 0.631, 2.1)
      c.stroke()
    }
    if (splash > 0.05 || tilt > 0.14) {
      for (const [x, y, a, b] of dots) {
        const t = (g.t * 2.17 + b) % 1,
          side = x < 0.5 ? -1 : 1
        const px = width * (0.5 + side * t * (0.32 + x * 0.32)),
          py = height * (0.32 + (y - 0.26) * t)
        const len = t * size * (0.012 + 0.092 * a)
        c.strokeStyle = 'rgba(226,239,251,' + (0.51 * splash + 0.13 * tilt) * t * a + ')'
        c.lineWidth = 0.65 + 1.44 * b
        c.beginPath()
        c.moveTo(px, py)
        c.lineTo(px + side * len, py + len * (y - 0.26) * 1.77)
        c.stroke()
      }
    }
  }
}

export async function createView(canvas, drops) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: false,
    antialias: true,
    powerPreference: 'high-performance',
    stencil: false,
  })
  renderer.autoClear = false
  renderer.info.autoReset = false
  const maps = await loadMaps()
  const scene = new T.Scene(),
    hud = new T.Scene(),
    hero = new T.Scene()
  const focus = ascentBackground()
  const camera = new T.PerspectiveCamera(68, 1, 0.018, 530)
  const reflected = camera.clone()
  const optical = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 16)
  optical.position.z = 2
  const reflection = new T.WebGLRenderTarget(640, 360, {
    type: T.UnsignedByteType,
    generateMipmaps: true,
    minFilter: T.LinearMipMapLinearFilter,
    depthBuffer: true,
  })
  const glow = softTexture(0.026, 1.19)
  glow.userData.shared = true
  lights(scene)
  lights(hud)
  lights(hero)
  const sky = makeSky(maps)
  scene.add(sky)
  const road = makeRoad(maps, reflection)
  scene.add(road)
  const city = makeCity(scene, maps, glow)
  const fleet = makeFleet(scene, maps, glow)
  const cat = makeKitten(scene, glow, maps)
  const muzzle = makeMuzzle(hud, cat)
  const spray = mist(scene, glow)
  const lens = rainOnLens(drops)
  const catLight = materialSprite(glow, 0xffdf89, 0.68)
  catLight.scale.set(1.44, 1.38, 1)
  scene.add(catLight)
  let w = 1,
    h = 1,
    aspect = 1,
    quality = 1,
    scale = 1
  let restoreCount = 0,
    pickup
  const size = V(),
    mirrorVP = road.material.uniforms.reflected.value
  function resize(width = innerWidth, height = innerHeight) {
    w = Math.max(1, Math.round(width))
    h = Math.max(1, Math.round(height))
    aspect = w / h
    scale = Math.min(devicePixelRatio || 1, 2.25, Math.sqrt(2290000 / (w * h))) * quality
    renderer.setSize(Math.round(w * scale), Math.round(h * scale), false)
    const refScale = quality > 0.81 ? 0.48 : 0.365
    reflection.setSize(
      Math.max(8, Math.round(w * scale * refScale)),
      Math.max(8, Math.round(h * scale * refScale)),
    )
    focus.resize(reflection.width, reflection.height)
    camera.aspect = reflected.aspect = aspect
    optical.left = -aspect
    optical.right = aspect
    optical.updateProjectionMatrix()
  }
  resize()
  const idle = globalThis.requestIdleCallback || ((f) => setTimeout(f, 40))
  let warmed = 0
  function prewarm() {
    fleet.prewarm(FLEET_IDS[warmed++])
    if (warmed < FLEET_IDS.length) idle(prewarm)
  }
  idle(prewarm)
  const air = V()
  function draw(g, catId, time) {
    renderer.info.reset()
    const portrait = 1 - ease(0.52, 1.44, aspect)
    const menu = !g,
      rescue = g && rescuing(g),
      flight = g && !rescue && g.scene !== 'run'
    if (rescue && !pickup) pickup = makePickup(scene, glow, maps)
    if (pickup) pickup.root.visible = !!rescue
    let pickupShot
    const clock = menu ? time : g.t + g.clock
    let travel = menu ? 0 : g.t * SPEED
    const steer = menu ? 0 : g.dx / 6.82
    const radius = Math.max(1, 0.51 / aspect)
    const runFov = mix(71, 96, portrait)
    let fov = runFov,
      roll = 0,
      yaw = 0,
      pitch = 0,
      first = 0
    let x = menu ? 0 : g.x
    const place = cat.root
    const heaven = flight && g.clock >= 0.235
    const world = heaven ? hero : scene
    if (place.parent !== world) world.add(place, catLight)
    cat.coat(catId)
    place.position.set(x, 0, 0)
    place.rotation.set(0, 0, 0)
    catLight.visible = false
    if (menu) {
      fov = mix(55, 61, portrait)
      const distance = (0.972 + 0.012 * Math.cos(time * 0.83) + 0.084 * (1 - portrait)) * radius
      camera.position.set(0.02 * Math.sin(time * 0.31), 0.382, distance)
      pitch = 0.094 + 0.024 * (1 - portrait)
      cat.pose('home', time)
      place.rotation.y = -0.158 + 0.051 * Math.sin(time * 0.97)
    } else if (rescue) {
      pickupShot = pickup.set(g.clock, cat, camera, portrait, aspect)
      ;({ fov, pitch, yaw, roll } = pickupShot)
      travel += pickupShot.travel
    } else if (!flight) {
      const t = g.t
      const beat = t * 3.54 * TAU
      first = ease(1.04, 1.96, t)
      const bob = (0.0072 + 0.0039 * first) * Math.sin(beat * 2)
      const close = clamp(1 - (t - g.lastNear) * 3.37)
      const hitRoll = 0.006 * close * Math.sin(t * 41)
      fov = runFov - 6 * (1 - first) + 2.04 * close
      const level = Math.atan(2 * Math.tan((fov * PI) / 360) * mix(0.2, 0.155, portrait))
      pitch = mix(0.088, level, first) + bob * 0.39
      camera.position.set(
        x - steer * mix(0.279, 0.038, first) + Math.sin(beat) * 0.012,
        mix(0.514, 0.363 + 0.044 * portrait, first) + bob,
        mix((1.378 - 0.124 * portrait) * radius, 0.032, first),
      )
      yaw = -steer * 0.054 * (1 - first * 0.56)
      roll = steer * 0.051 + 0.007 * Math.sin(beat) + hitRoll
      cat.pose('run', t, steer)
      place.rotation.y = PI * ease(0, 0.287, t) - 0.215 * steer
      place.rotation.z = steer * 0.093
      place.visible = first < 0.74
      if (first > 0.59 && first < 0.75) place.position.y = -0.43 * ease(0.59, 0.75, first)
    } else if (!heaven) {
      const impact = encounter(g, fleet, portrait, camera)
      ;({ fov, pitch, yaw, roll } = impact)
      place.visible = false
    } else {
      const u = g.clock
      const lift = ease(0.24, 3.41, u)
      const height = 0.043 + lift * 3.31 + 1.99 * ease(2.47, 3.369, u)
      const cx = x + Math.sin(u * 3.018) * 0.059
      const d = mix(1.246, 1.922, portrait) * Math.max(1, 0.492 / aspect)
      const follow = 0.069 + lift * 2.71
      camera.position.set(cx + 0.133 * Math.sin(u * 2.29), follow, d * (1 - 0.047 * lift))
      fov = 48 + portrait * 10
      pitch = -Math.atan2(0.226 + lift * 0.606, d)
      yaw = Math.atan2(camera.position.x - cx, d)
      cat.pose('flight', u)
      place.position.set(cx, height, 0)
      place.rotation.y = 0.244 * Math.sin(u * 2.43)
      place.rotation.z = 0.082 * Math.sin(u * 4.34)
      place.visible = catLight.visible = true
      catLight.position.copy(place.position).add(air.set(0, 0.316, -0.41))
      catLight.material.opacity = ease(0.22, 0.89, u) * 0.53
    }
    camera.fov = fov
    camera.rotation.set(-pitch, yaw, roll, 'YXZ')
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    city(travel, clock)
    const uniforms = road.material.uniforms
    uniforms.scroll.value = travel % 22080
    uniforms.clock.value = clock
    uniforms.kitten.value.copy(place.position)
    uniforms.catShadow.value = pickupShot ? pickupShot.shadow : flight ? 1 - ease(0.25, 1.23, g.clock) : 1
    fleet.update(g, clock, road.material, menu, pickupShot)
    spray(g)
    reflected.position.copy(camera.position)
    reflected.position.y *= -1
    reflected.rotation.set(pitch, yaw, -roll, 'YXZ')
    reflected.fov = fov
    reflected.updateProjectionMatrix()
    reflected.updateMatrixWorld()
    mirrorVP.multiplyMatrices(reflected.projectionMatrix, reflected.matrixWorldInverse)
    road.visible = false
    renderer.setRenderTarget(reflection)
    renderer.clear()
    fleet.mirror(true)
    renderer.render(scene, reflected)
    fleet.mirror(false)
    road.visible = true
    if (heaven) focus.draw(renderer, scene, camera, hero, g.clock)
    else {
      renderer.setRenderTarget(null)
      renderer.clear()
      renderer.render(scene, camera)
    }
    if (first > 0.7) {
      renderer.clearDepth()
      muzzle.adjust(catId, g.t, steer, aspect)
      muzzle.root.position.y -= (1 - ease(0.7, 0.96, first)) * 0.33
      renderer.render(hud, optical)
    }
    lens(g, Math.min(w, 1600), Math.min(h, 1440), steer)
  }
  let frames = 0,
    raw = 0
  function observe(t) {
    if (t > 0.26 || t < 0.002 || document.hidden) return
    frames++
    raw += t
    if (frames < 60) return
    const avg = raw / frames
    raw = 0
    frames = 0
    const next = avg > 0.031 ? Math.max(0.57, quality - 0.135) : quality
    if (next < quality) {
      quality = next
      resize(w, h)
    }
  }
  function info() {
    renderer.getDrawingBufferSize(size)
    return {
      width: size.x,
      height: size.y,
      aspect,
      quality,
      draws: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      geometries: renderer.info.memory.geometries,
      textures: renderer.info.memory.textures,
      fov: camera.fov,
      pitch: -camera.rotation.x,
      eye: camera.position.y,
      restoreCount,
    }
  }
  canvas.addEventListener('webglcontextrestored', () => {
    restoreCount++
    resize(w, h)
  })
  return { draw, resize, info, observe, renderer }
}
