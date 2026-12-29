import { animateCrowd, snowyFir, refreshmentStand } from './alpine.js'

import { createSoundtrack } from './audio.js'

import { seamPoint, seamAngle, seamLatitude } from './art.js'

import { T, group, vec, rider, planet, height, laneX } from './art.js'

import { buildSegment, release } from './trail.js'

import { sky, areaIndex, length, spacing, cover } from './landscape.js'

import { starIcon, wake } from './effects.js'

const { text } = gameText

const trailSpeed = (distance) => 2 * (10 + Math.min(distance / 160, 7))

const $ = (id) => document.getElementById(id)

const renderer = new T.WebGLRenderer({
  canvas: $('view'),
  antialias: !0,
  powerPreference: 'high-performance',
})

const gl = renderer.getContext()

const rendererInfo = gl.getExtension('WEBGL_debug_renderer_info')

const softwareRendering =
  rendererInfo &&
  /swiftshader|llvmpipe|software rasterizer|basic render/i.test(
    gl.getParameter(rendererInfo.UNMASKED_RENDERER_WEBGL),
  )

renderer.setPixelRatio(softwareRendering ? 0.65 : Math.min(devicePixelRatio, 1.55))

const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(48, 1, 0.08, 450),
  dome = sky(scene)

scene.fog = new T.FogExp2(0x94bcdd, 0.0087)

const ambient = new T.HemisphereLight(0xe6f4ff, 0xb5a7a4, 1.97)

scene.add(ambient)

const sun = new T.DirectionalLight(0xffe6c5, 3.05)

sun.position.set(-9, 13, -5)

scene.add(sun)

const world = planet(snowyFir, refreshmentStand),
  road = group(),
  bike = rider()

scene.add(world, road, bike.root)

starIcon()

const fx = wake(road)

renderer.shadowMap.enabled = !softwareRendering

renderer.shadowMap.type = T.PCFSoftShadowMap

sun.castShadow = !0

sun.shadow.mapSize.set(768, 768)

Object.assign(sun.shadow.camera, {
  left: -11,
  right: 11,
  top: 11,
  bottom: -11,
  near: 0.2,
  far: 48,
})

sun.shadow.camera.updateProjectionMatrix()

sun.shadow.normalBias = 0.025

sun.shadow.bias = -0.0003

scene.add(sun.target)

bike.root.traverse((m) => {
  m.isMesh && (m.castShadow = !0)
})

world.traverse((m) => {
  if (m.isMesh) {
    m.receiveShadow = !0
    m.castShadow = !m.material.alphaTest
  }
})

const shadeCanvas = document.createElement('canvas')

shadeCanvas.width = shadeCanvas.height = 64

const ctx = shadeCanvas.getContext('2d'),
  gradient = ctx.createRadialGradient(32, 32, 1, 32, 32, 31)

gradient.addColorStop(0, '#20190fc9')

gradient.addColorStop(1, '#20190f00')

ctx.fillStyle = gradient

ctx.fillRect(0, 0, 64, 64)

const shadow = new T.Mesh(
  new T.PlaneGeometry(1.5, 2.4),
  new T.MeshBasicMaterial({
    map: new T.CanvasTexture(shadeCanvas),
    transparent: !0,
    depthWrite: !1,
  }),
)

shadow.rotation.x = -Math.PI / 2

scene.add(shadow)

const sunlight = sun.position.clone(),
  sunRight = vec().crossVectors(sun.up, sunlight).normalize()

const sunUp = vec().crossVectors(sunlight, sunRight).normalize(),
  focus = vec()

function trackSun() {
  intro ? focus.set(0, 0, 0) : focus.set(laneX(s + 4), height(s + 4), -s - 4)
  const texel = 22 / sun.shadow.mapSize.width
  for (const axis of [sunRight, sunUp]) {
    const n = focus.dot(axis)
    focus.addScaledVector(axis, Math.round(n / texel) * texel - n)
  }
  sun.target.position.copy(focus)
  sun.position.copy(focus).add(sunlight)
}

let artReady = !1

let paused = !1

let audio,
  out,
  seed = 1729,
  best = 0,
  store = {},
  run = 0,
  age = 0,
  s = 0,
  origin = 0,
  lane = 0,
  offset = 0,
  lateralSpeed = 0,
  slideSide = 1,
  jump = 0,
  duck = 0,
  stars = 0,
  over = !1,
  deadTime = 0,
  intro = !0,
  takeover = !1,
  segments = [],
  last = 0,
  lastBeat = 0,
  shared = !1

try {
  store = {}
  best = Number(localStorage.getItem('ridgeStarBest')) || 0
} catch {}

function save() {
  best = Math.max(best, personal())
  try {
    localStorage.setItem('ridgeStarBest', best)
  } catch {}
}

let soundtrack,
  pageHidden = !1

function updateSound() {
  const on = !paused && !document.hidden && !pageHidden
  on && soundtrack?.loadStems?.()
  soundtrack?.update(on, intro ? 'planet' : 'trail', over)
}

function ensureAudio() {
  if (!audio) {
    try {
      audio = new AudioContext()
      out = audio.destination
      shared = !1
      soundtrack = createSoundtrack(audio, out)
      updateSound()
    } catch {}
  }
}

let tireGain, tireFilter, tireSource

function stopTire() {
  if (tireSource) {
    tireSource.stop()
    tireSource.disconnect()
    tireFilter.disconnect()
    tireGain.disconnect()
    tireSource = tireFilter = tireGain = null
  }
}

function tireVolume() {
  updateSound()
  const audible = !paused && !pageHidden && !document.hidden && !over
  soundtrack?.drive(audible, intro ? 12 + 1.4 * Math.sin(0.9 * age) : trailSpeed(s), jump > 0, duck > 0)
  if (!audible) {
    stopTire()
    return
  }
  if (!audio) {
    return
  }
  if (!tireGain) {
    const noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate),
      data = noise.getChannelData(0)
    let prev = 0
    for (let i = 0; i < data.length; i++) {
      prev = 0.72 * prev + 0.28 * (2 * Math.random() - 1)
      data[i] = prev
    }
    const loop = (tireSource = audio.createBufferSource())
    loop.buffer = noise
    loop.loop = !0
    tireFilter = audio.createBiquadFilter()
    tireFilter.type = 'lowpass'
    tireGain = audio.createGain()
    tireGain.gain.value = 0
    loop.connect(tireFilter)
    tireFilter.connect(tireGain)
    tireGain.connect(out)
    loop.start()
  }
  const riding = !paused && !over && !document.hidden && !0
  tireGain.gain.setTargetAtTime(riding ? (jump ? 0.008 : 0.075) : 0, audio.currentTime, 0.04)
  tireFilter.frequency.setTargetAtTime(intro ? 480 : 600 + Math.min(650, 0.7 * s), audio.currentTime, 0.08)
}

addEventListener('visibilitychange', () => {
  last = 0
  tireVolume()
})

addEventListener('pagehide', () => {
  pageHidden = !0
  tireVolume()
})

addEventListener('pageshow', () => {
  pageHidden = !1
  last = 0
  tireVolume()
})

function personal() {
  return Math.max(0, stars - origin)
}

function state() {
  return {
    score: stars,
    personalScore: personal(),
    best,
    round: run,
    over,
    label: over
      ? text('finish')
      : intro
        ? text('intro', {
            meters: Math.floor(8.5 * age),
          })
        : text('area' + areaIndex(s)),
    audio: audio ? (shared ? 'bus:' : '') + audio.state : 'none',
  }
}

function resize() {
  if (innerWidth && innerHeight) {
    !touch || (touch.w === innerWidth && touch.h === innerHeight) || (touch = null)
    renderer.setSize(innerWidth, innerHeight, !1)
    camera.aspect = innerWidth / innerHeight
    camera.setViewOffset(innerWidth, innerHeight, 0, 0, innerWidth, innerHeight)
    camera.updateProjectionMatrix()
    if (artReady) {
      pose(0, !0)
      renderer.render(scene, camera)
    }
  }
}

function terrain() {
  const i = Math.floor(s / length)
  while (segments.length && segments[0].index < i - 1) {
    release(segments.shift())
  }
  while (!segments.length || segments.at(-1).index < i + 4) {
    const part = buildSegment(segments.length ? segments.at(-1).index + 1 : i - 1, seed)
    road.add(part.p)
    segments.push(part)
  }
}

const flights = []

function clearFlights() {
  for (const flight of flights) {
    flight.icon.remove()
  }
  flights.length = 0
}

function collectStar(mesh) {
  mesh.visible = !1
  soundtrack?.play('ring')
  const pos = mesh.getWorldPosition(new T.Vector3()).project(camera)
  const view = renderer.domElement.getBoundingClientRect()
  const icon = document.createElement('span')
  icon.className = 'pickup-star'
  icon.setAttribute('aria-hidden', 'true')
  document.body.append(icon)
  flights.push({
    icon,
    x: view.left + ((pos.x + 1) * view.width) / 2,
    y: view.top + ((1 - pos.y) * view.height) / 2,
    elapsed: 0,
  })
}

function drawFlights(dt) {
  if (!flights.length) {
    return
  }
  const target = $('starIcon').getBoundingClientRect()
  for (let i = flights.length - 1; i >= 0; i--) {
    const f = flights[i]
    const arrived = f.elapsed >= 0.48
    f.elapsed += dt
    const t = Math.min(1, f.elapsed / 0.48),
      ease = t * t * (3 - 2 * t)
    const x = f.x + (target.left + target.width / 2 - f.x) * ease
    const y = f.y + (target.top + target.height / 2 - f.y) * ease - 52 * Math.sin(Math.PI * t)
    f.icon.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) scale(${0.8 + 0.2 * t})`
    if (arrived) {
      f.icon.remove()
      flights.splice(i, 1)
      $('starIcon').animate(
        [
          {
            transform: 'scale(1)',
          },
          {
            transform: 'scale(1.22)',
          },
          {
            transform: 'scale(1)',
          },
        ],
        180,
      )
    }
  }
}

function reset(opening) {
  fx.reset()
  clearFlights()
  segments.forEach(release)
  segments = []
  s = origin = age = offset = lateralSpeed = jump = duck = lane = stars = deadTime = 0
  over = !1
  intro = opening
  takeover = !1
  run++
  opening || (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0)
  $('end').close()
  $('stop').hidden = !1
  terrain()
  pose(0, !0)
}

function finish() {
  if (!over) {
    over = !0
    deadTime = 0
    soundtrack?.play('impact')
    save()
    refreshResult()
    $('stop').hidden = !0
    $('end').show()
  }
}

function action(a) {
  if (over) {
    return
  }
  const oldLane = lane
  'left' === a && (lane = Math.max(-1, lane - 1))
  'right' === a && (lane = Math.min(1, lane + 1))
  lane !== oldLane && soundtrack?.play('carve')
  if ('jump' === a && !jump) {
    jump = 0.82
    duck = 0
    soundtrack?.play('jump')
  }
  if ('duck' === a && !jump && !duck) {
    slideSide = lane || (Math.abs(lateralSpeed) > 0.1 ? -Math.sign(lateralSpeed) : 1)
    duck = 0.9
  }
}

const jumpHeight = () => (jump ? 1.75 * Math.sin((Math.PI * jump) / 0.82) : 0)

function step(dt) {
  if (over) {
    deadTime += dt
    return
  }
  age += dt
  const targetOffset = lane * spacing
  const error = offset - targetOffset
  const impulse = lateralSpeed + 10.5 * error,
    decay = Math.exp(-10.5 * dt)
  offset = targetOffset + (error + impulse * dt) * decay
  lateralSpeed = (lateralSpeed - 10.5 * impulse * dt) * decay
  if (jump > 0) {
    jump = Math.max(0, jump - dt)
    jump || soundtrack?.play('land')
  }
  duck = Math.max(0, duck - dt)
  if (intro) {
    if (age >= 5 || takeover) {
      intro = !1
      age = 0
      pose(0, !0)
    }
    return
  }
  const speed = trailSpeed(s),
    prev = s
  s += speed * dt
  terrain()
  for (const part of segments) {
    for (const item of part.items) {
      if (over) {
        return
      }
      if (item.passed) {
        continue
      }
      item.s
      const jumpObstacle = ['log', 'gap', 'rock'].includes(item.kind)
      const extent =
        'truck' === item.kind ? 1.65 : 'gap' === item.kind ? 1.75 : 'rock' === item.kind ? 0.65 : 0.31
      if (prev > item.s + extent) {
        item.passed = !0
      } else if (s >= item.s - extent) {
        const center = item.lane * spacing
        if (
          ('star' === item.kind || 'truck' === item.kind) &&
          Math.abs(offset - center) > ('truck' === item.kind ? 0.92 : 0.81)
        ) {
          continue
        }
        if ('star' === item.kind) {
          item.passed = !0
          stars++
          collectStar(item.mesh)
        } else {
          ;('truck' === item.kind ||
            (jumpObstacle && jumpHeight() < 0.65) ||
            ('gate' === item.kind && (!duck || jump))) &&
            finish()
        }
      }
    }
  }
}

const target = vec(0, 0, 0),
  eye = vec(0, 0, 0),
  look = vec(0, 0, 0)

function pose(dt, snap = !1) {
  world.visible = intro
  road.visible = !intro
  shadow.visible = !intro
  dome.material.uniforms.planetView.value = intro ? 1 : 0
  dome.material.uniforms.cloudSea.value = intro ? 0 : cover(s, 2)
  bike.root.scale.setScalar(intro ? 0.5 : 1)
  bike.body.rotation.z = 0
  if (intro) {
    const distance = 2.8 - 8.5 * age,
      a = seamAngle(distance),
      tilt = 0.83
    world.quaternion
      .setFromEuler(new T.Euler(tilt, 0, 0))
      .multiply(new T.Quaternion().setFromAxisAngle(vec(0, 0, 1), seamLatitude(a)))
      .multiply(new T.Quaternion().setFromAxisAngle(vec(1, 0, 0), -a))
    const front = seamPoint(seamAngle(distance - 0.325)).applyQuaternion(world.quaternion),
      rear = seamPoint(seamAngle(distance + 0.325)).applyQuaternion(world.quaternion)
    const back = rear.clone().sub(front).normalize(),
      normal = front.clone().add(rear).normalize()
    const right = normal.clone().cross(back).normalize()
    bike.root.position
      .copy(front)
      .lerp(rear, 0.5)
      .addScaledVector(right, 0.28 * offset)
    bike.root.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(right, back.clone().cross(right), back))
    bike.body.rotation.x = 0
    const dist = Math.max(15.3, 15.6 / camera.aspect)
    eye.set(dist * (0.48 + 0.15 * Math.sin(0.62 * age)), 0.35 * dist, 0.83 * dist)
    target.set(0, 0, 0)
  } else {
    let x = laneX(s),
      h = height(s)
    bike.root.position.set(x + offset, h + jumpHeight() + 0.035, -s)
    animateCrowd(age)
    const forwardSpeed = trailSpeed(s)
    bike.root.rotation.set(0, -Math.atan(laneX(s + 1) - x + lateralSpeed / forwardSpeed), 0)
    bike.body.rotation.x = Math.atan(height(s + 1) - h)
    shadow.position.set(x + offset, h + 0.085, -s)
    shadow.rotation.x = -Math.PI / 2 + Math.atan(height(s + 1) - h)
    shadow.scale.setScalar(1 - 0.15 * jumpHeight())
    const narrow = camera.aspect < 0.85
    eye.set(laneX(s - 4) + offset * (narrow ? 0.97 : 0.78), h + (narrow ? 3.62 : 3.12), (narrow ? 8.45 : 5.6) - s)
    target.set(laneX(s + 4) + offset * (narrow ? 0.91 : 0.55), height(s + 4) + 0.85, -s - 4)
    for (const segment of segments) {
      const distance = segment.index * length - s
      segment.grass && (segment.grass.visible = distance < 48)
      for (const mesh of segment.details) {
        mesh.count = distance < 41 ? mesh.instanceMatrix.count : mesh.userData.distantCount
        mesh.visible = mesh.count > 0
      }
    }
  }
  const transition = intro ? T.MathUtils.smoothstep(age, 4.7, 5) : 1 - T.MathUtils.smoothstep(age, 0, 0.45)
  $('veil').style.opacity = String(0.97 * transition)
  trackSun()
  const blend = snap ? 1 : 1 - Math.exp(9 * -dt)
  camera.position.lerp(eye, blend)
  look.lerp(target, blend)
  camera.lookAt(look)
  dome.position.copy(camera.position)
  bike.ridePose(dt, duck, lateralSpeed, age, jump, slideSide)
  for (const w of bike.wheels) {
    w.rotation.z -= dt * (intro ? 44 : trailSpeed(s) / 0.37)
  }
  $('area').textContent = state().label
  $('meters').textContent = Math.floor(s)
  $('starCount').textContent = personal()
  drawFlights(dt)
  if (!intro) {
    for (const segment of segments) {
      for (const item of segment.items) {
        if ('star' !== item.kind || !item.mesh.visible) {
          continue
        }
        const phase = 2.8 * age + 0.04 * item.s
        item.mesh.rotation.set(0.16, phase - 0.34 * Math.sin(2 * phase), 0.09)
        item.mesh.position.y = height(item.s) + 0.91 + 0.065 * Math.sin(3 * age + item.s)
        item.mesh.scale.setScalar(1 + 0.07 * Math.sin(6 * age + item.s))
      }
    }
  }
  intro || fx.update(dt, bike.wheels[1], !jump && !over, s, age, segments, renderer.domElement.height)
  $('tips').textContent = over ? '' : intro ? text('titleRide') : s < 65 ? text('tips') : ''
}

function humanAction(a) {
  if (!paused) {
    intro && (takeover = !0)
    ensureAudio()
    shared || audio?.resume()
    action(a)
  }
}

let touch = null

const canvas = $('view')

canvas.onpointerdown = (e) => {
  if (!(paused || over || touch || 0 !== e.button)) {
    touch = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      w: innerWidth,
      h: innerHeight,
    }
    canvas.setPointerCapture(e.pointerId)
    ensureAudio()
    shared || audio?.resume()
    intro && (takeover = !0)
  }
}

canvas.onpointermove = (e) => {
  if (touch?.id !== e.pointerId) {
    return
  }
  const x = e.clientX - touch.x,
    y = e.clientY - touch.y
  if (!(Math.max(Math.abs(x), Math.abs(y)) < 16)) {
    touch = null
    humanAction(Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'duck' : 'jump')
  }
}

canvas.onpointerup =
  canvas.onpointercancel =
  canvas.onlostpointercapture =
    (event) => {
      touch?.id === event.pointerId && (touch = null)
    }

function refreshResult() {
  $('result').textContent = text('result', {
    score: personal(),
    best,
  })
}

function setPaused(next) {
  if (!over && next !== paused) {
    paused = next
    touch = null
    last = 0
    tireVolume()
    $('stop').hidden = next
    next ? $('break').show() : $('break').close()
  }
}

$('stop').onclick = () => setPaused(!0)

$('resume').onclick = () => setPaused(!1)

$('again').onclick = () => {
  reset(!1)
}

addEventListener('keydown', (e) => {
  if (['KeyP', 'Escape'].includes(e.code)) {
    e.repeat || setPaused(!paused)
    return
  }
  if (paused || over) {
    return
  }
  const a = {
    a: 'left',
    d: 'right',
    w: 'jump',
    s: 'duck',
    ' ': 'jump',
  }[e.key.toLowerCase()]
  if (a) {
    e.preventDefault()
    e.repeat || humanAction(a)
  }
})

addEventListener('resize', resize)

resize()

reset(!0)

road.visible = world.visible = !0

await renderer.compileAsync(scene, camera)

pose(0, !0)

artReady = !0

renderer.render(scene, camera)

gameText.listen(() => {
  over && refreshResult()
  pose(0)
})

let slowFrames = 0

requestAnimationFrame(function frame(now) {
  requestAnimationFrame(frame)
  const elapsed = (now - (last || now)) / 1000
  const dt = Math.min(0.1, elapsed)
  last = now
  if (!(paused || document.hidden || pageHidden)) {
    slowFrames = elapsed > 0.065 ? slowFrames + 1 : 0
    if (slowFrames >= 8) {
      slowFrames = 0
      const ratio = renderer.getPixelRatio()
      ratio > 0.55 && renderer.setPixelRatio(Math.max(0.55, 0.77 * ratio))
    }
    if (intro) {
      step(elapsed)
    } else {
      for (let left = dt; left > 0.00001; left -= 1 / 60) {
        step(Math.min(left, 1 / 60))
      }
    }
    pose(dt)
    renderer.render(scene, camera)
    tireVolume()
    now - lastBeat > 850 && (lastBeat = now)
  }
})
