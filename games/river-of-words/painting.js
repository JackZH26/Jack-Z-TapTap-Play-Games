'use strict'

const canvas = $('river'),
  ctx = canvas.getContext('2d', {
    alpha: !0,
  }),
  TAU = 2 * Math.PI

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

const clamp = (v, a, b) => Math.min(b, Math.max(a, v)),
  rand = (a, b) => a + Math.random() * (b - a)

const artPath = (i) => (i ? 'packs/' : 'art/') + BOOK[i].art + '.webp'

const artCached = {}

const artFocal = [0.478, 0.574, 0.47, 0.492, 0.48, 0.537]

const shoreline = [0.522, 0.465, 0.49, 0.5, 0.56, 0.498]

const geom = {
  w: 0,
  h: 0,
  x: 0,
  y: 0,
  base: 0.83,
  boat: 104,
  shore: 0.48,
}

const vessel = {
  x: 0.5,
  y: 0.84,
  ax: 0.5,
  ay: 0.84,
  bx: 0.5,
  by: 0.84,
  start: -2,
  d: 0.28,
  dir: 1,
  v: 0,
  queue: [],
}

const emission = [],
  flecks = [],
  winds = [],
  lights = [],
  traces = []

let carp = {
    x: 0.26,
    y: 0.76,
    awake: !1,
    until: 0,
  },
  sceneIndex = -1,
  viewIndex = 0,
  fxName = '',
  fxAt = -10

let drawTime = 0,
  animTime = 0,
  driftTop = 0,
  fadeTimer = 0

function loadArt(i) {
  const a = artPath(i)
  if (!artCached[a]) {
    let im = new Image()
    im.src = a
    artCached[a] = im
  }
  return artCached[a]
}

function scene(i) {
  viewIndex = i
  const im = loadArt(i)
  function show() {
    if (i === viewIndex && im.naturalWidth) {
      $('scene').style.backgroundImage = 'url(' + artPath(i) + ')'
      sceneIndex = i
      paintSize()
    }
  }
  im.complete ? show() : (im.onload = show)
}

let simpleWater = !1,
  weatherMs = 0,
  weatherFrames = 0

function adaptMotion(seconds) {
  if (!(simpleWater || seconds <= 0 || seconds > 0.18)) {
    weatherMs += seconds
    if (++weatherFrames >= 26) {
      if (weatherMs / weatherFrames > 0.027) {
        simpleWater = !0
        paintSize()
      }
      weatherMs = 0
      weatherFrames = 0
    }
  }
}

function paintSize() {
  const w = innerWidth,
    h = innerHeight,
    d = Math.min(
      devicePixelRatio || 1,
      simpleWater ? 1.28 : 1.85,
      Math.sqrt((simpleWater ? 1360000 : 2500000) / (w * h)),
    )
  const r = $('safe').getBoundingClientRect()
  Object.assign(geom, {
    x: r.x,
    y: r.y,
    w: r.width,
    h: r.height,
    d,
  })
  const i = Math.max(0, sceneIndex),
    im = loadArt(i)
  let ar = im.naturalWidth / im.naturalHeight || 2
  const pictureH = Math.max(w / ar, 0.92 * h),
    pictureW = pictureH * ar
  const y = clamp(
    h * (r.width / r.height > 1.5 ? 0.44 : 0.47) - shoreline[i] * pictureH,
    Math.min(0, h - pictureH),
    0,
  )
  const x = clamp(0.5 * w - artFocal[i] * pictureW, w - pictureW, 0)
  $('scene').style.backgroundSize = pictureW + 'px ' + pictureH + 'px'
  $('scene').style.backgroundPosition = x + 'px ' + y + 'px'
  $('scene').style.maskImage =
    pictureH < h ? 'linear-gradient(black 0%,black 76%,transparent ' + (pictureH / h) * 100 + '%)' : 'none'
  geom.shore = (y + pictureH * shoreline[i] - r.y) / r.height
  geom.boat =
    'wind' === mode && wind?.view.c
      ? 0.86 * wind.view.c
      : clamp(Math.min(0.256 * r.width, 0.193 * r.height), 68, 152)
  if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) {
    canvas.width = Math.round(w * d)
    canvas.height = Math.round(h * d)
  }
  ctx.setTransform(d, 0, 0, d, geom.x * d, geom.y * d)
  if (winds.length < 10) {
    for (let j = 0; j < 116; j++) {
      winds.push({
        x: Math.random(),
        y: Math.random(),
        r: rand(0.4, 2.2),
        s: rand(0.2, 1),
        p: rand(0, 6.28),
      })
    }
    for (let j = 0; j < 72; j++) {
      lights.push({
        x: Math.random(),
        y: Math.random(),
        a: rand(0.1, 0.52),
        p: rand(0, 6.28),
        r: rand(0.3, 1.3),
      })
    }
  }
}

function resetBoat(snap = !1) {
  const a = vessel
  a.queue.length = 0
  snap
    ? Object.assign(a, {
        x: 0.5,
        y: geom.base,
        ax: 0.5,
        ay: geom.base,
        bx: 0.5,
        by: geom.base,
        start: -3,
        d: 0.32,
        v: 0,
        dir: 1,
      })
    : sail(0.5, geom.base, 0.42)
  traces.length = 0
  carp.awake = !1
  carp.caught = !1
  dragPath.length = 0
  fxName = ''
  fxAt = -10
}

function ripple(x, y, m = 1, good = !0) {
  emission.push({
    x,
    y,
    m,
    good,
    t: animTime,
  })
  while (emission.length > 34) {
    emission.shift()
  }
}

function sparkle(x, y, n = 10, good = !0) {
  for (let i = 0; i < n; i++) {
    let a = Math.random() * TAU,
      s = rand(16, 93)
    flecks.push({
      x,
      y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s - 45,
      t: animTime,
      r: rand(0.7, 2.25),
      d: rand(0.38, 0.82),
      good,
    })
  }
  flecks.length > 132 && flecks.splice(0, flecks.length - 132)
}

function sail(x, y, d = 0.31) {
  const a = vessel
  a.start + a.d > animTime && a.v > 0.08
    ? a.queue.push({
        x,
        y,
        d,
      })
    : launch(x, y, d)
}

function launch(x, y, d) {
  const a = vessel
  Object.assign(a, {
    ax: a.x,
    ay: a.y,
    bx: x,
    by: y,
    start: animTime,
    d,
    dir: Math.abs(x - a.x) < 0.018 ? a.dir : x > a.x ? 1 : -1,
    v: 0.1,
  })
}

function moveBoat(dt) {
  const a = vessel,
    q = clamp((animTime - a.start) / a.d, 0, 1),
    p = 1 - (1 - q) ** 2.5
  a.v = q < 1 ? Math.sin(q * Math.PI) : 0
  a.x = a.ax + (a.bx - a.ax) * p
  a.y = a.ay + (a.by - a.ay) * p - ('wind' === mode ? 0 : 0.026) * Math.sin(p * Math.PI)
  if (q < 1) {
    traces.push({
      x: a.x,
      y: a.y,
      t: animTime,
    })
    traces.length > 54 && traces.shift()
  }
  if (1 === q && a.queue.length) {
    let t = a.queue.shift()
    launch(t.x, t.y, Math.min(t.d, 0.21))
  }
}

function paintEvent(name) {
  fxName = name || ''
  fxAt = animTime
  'birds' === name && sounds.play('warble', 0.19)
  if ('festival' === name) {
    for (let i = 0; i < 4; i++) {
      sparkle(rand(0.18, 0.82), rand(0.18, 0.42), 20)
    }
  }
}

function wakeCarp() {
  isDemo() ||
    'story' !== mode ||
    stats.carp < 0 ||
    (carp = {
      awake: !0,
      t: animTime,
      dir: step % 2 ? -1 : 1,
      x: step % 2 ? 0.9 : 0.1,
      y: geom.base - 0.015,
      caught: !1,
      until: 0,
    })
}

function drawFish(x, y, L, t, dir, jump = 0) {
  const b = ctx
  b.save()
  b.translate(x, y)
  b.scale(dir * L, L)
  b.rotate(0.11 * Math.sin(3 * t) - 0.94 * Math.sin(jump * TAU))
  const wag = 0.12 * Math.sin(7 * t)
  b.globalAlpha = jump ? 0.99 : 0.92
  b.fillStyle = '#ffce71'
  b.beginPath()
  b.moveTo(-0.1, 0.0)
  b.quadraticCurveTo(-0.34, -0.09, -0.54, -0.24 + wag)
  b.quadraticCurveTo(-0.53, -0.05 + wag, -0.39, 0)
  b.quadraticCurveTo(-0.49, 0.08 + wag, -0.51, 0.22 + wag)
  b.quadraticCurveTo(-0.24, 0.03, -0.1, 0.05)
  b.fill()
  b.beginPath()
  b.moveTo(-0.35, 0)
  b.bezierCurveTo(-0.12, -0.14, 0.28, -0.26, 0.48, -0.04)
  b.bezierCurveTo(0.52, 0.16, 0.21, 0.23, -0.06, 0.11)
  b.closePath()
  let g = b.createLinearGradient(0, -0.15, 0, 0.19)
  g.addColorStop(0, '#fff2af')
  g.addColorStop(0.24, '#f9a437')
  g.addColorStop(0.6, '#d96422')
  g.addColorStop(1, '#ffefae')
  b.fillStyle = g
  b.fill()
  b.lineWidth = 0.014
  b.strokeStyle = '#ffe7ae'
  b.stroke()
  for (let a of [-1, 1]) {
    b.beginPath()
    b.moveTo(0.15, 0.064 * a)
    b.quadraticCurveTo(0.08, 0.245 * a, -0.134, 0.25 * a)
    b.lineTo(-0.01, 0.09 * a)
    b.fillStyle = '#ffdf84ca'
    b.fill()
  }
  b.fillStyle = '#fff1cd'
  b.beginPath()
  b.ellipse(0.135, -0.036, 0.082, 0.095, -0.7, 0, TAU)
  b.fill()
  b.fillStyle = '#412917'
  b.beginPath()
  b.arc(0.354, -0.065, 0.025, 0, TAU)
  b.fill()
  b.restore()
}

function paintCarp() {
  if (!carp.awake) {
    return
  }
  let { w, h, boat } = geom,
    age = animTime - carp.t,
    a = (animTime - carp.until) / 0.8
  if (carp.caught && a > 1) {
    carp.awake = !1
    return
  }
  let jump = carp.caught ? clamp(a, 0, 1) : 0
  if (!carp.caught) {
    let cycle = 0.57 * age
    carp.x = 0.5 - 0.39 * Math.cos(cycle) * carp.dir
    carp.y = geom.base - 0.019 + 0.019 * Math.sin(2 * cycle + 0.7)
    carp.heading = carp.dir * (Math.sin(cycle) < 0 ? -1 : 1)
  }
  let x = carp.x * w,
    y = carp.y * h,
    rad = clamp(0.57 * boat, 42, 79),
    b = ctx
  let halo = b.createRadialGradient(x, y, 0, x, y, 0.8 * rad)
  halo.addColorStop(0, '#ffb93064')
  halo.addColorStop(1, '#ffbe3900')
  b.fillStyle = halo
  b.fillRect(x - rad, y - rad, 2 * rad, 2 * rad)
  b.lineWidth = 1
  b.strokeStyle = '#ffda82b0'
  b.beginPath()
  b.ellipse(x, y + 3, 0.69 * rad, 0.19 * rad, 0, 0, TAU)
  b.stroke()
  drawFish(
    x + carp.heading * jump * rad,
    y - Math.sin(jump * Math.PI) * rad * 1.35,
    rad * (1 + 0.3 * jump),
    animTime,
    carp.heading,
    jump,
  )
}

let boatSprite = null

function makeBoatSprite() {
  const layer = document.createElement('canvas')
  layer.width = 424
  layer.height = 208
  const b = layer.getContext('2d')
  let g
  b.setTransform(4, 0, 0, 4, 212, 188)
  function tri(color, points) {
    const stain = b.createLinearGradient(points[0][0], points[0][1], points[1][0], points[1][1])
    stain.addColorStop(0, color[0])
    stain.addColorStop(0.57, color[1])
    stain.addColorStop(1, color[2])
    b.fillStyle = stain
    b.strokeStyle = '#ffda86'
    b.lineWidth = 0.78
    b.beginPath()
    b.moveTo(...points[0])
    for (let i = 1; i < points.length; i++) {
      b.lineTo(...points[i])
    }
    b.closePath()
    b.fill()
    b.stroke()
  }
  tri(
    ['#631a14', '#aa2e17', '#5a130a'],
    [
      [-49, -28],
      [4, -21],
      [47, -35],
      [23, -3],
      [-27, 2],
    ],
  )
  tri(
    ['#ff7247', '#ed4626', '#be2617'],
    [
      [-31, -13],
      [-4, -39],
      [17, -13],
    ],
  )
  tri(
    ['#ffaf54', '#f56932', '#dd4a21'],
    [
      [-4, -39],
      [30, -12],
      [12, -13],
    ],
  )
  b.fillStyle = '#643324'
  b.fillRect(1, -19, 3, 10)
  g = b.createRadialGradient(3, -22, 1, 3, -22, 22)
  g.addColorStop(0, '#fff4a9')
  g.addColorStop(0.5, '#ffb432ad')
  g.addColorStop(1, '#ffbe4500')
  b.fillStyle = g
  b.fillRect(-20, -45, 47, 46)
  b.fillStyle = '#ffe8a0'
  b.strokeStyle = '#b86120'
  b.lineWidth = 0.9
  b.beginPath()
  b.ellipse(3, -21, 8.5, 10, 0, 0, TAU)
  b.fill()
  b.stroke()
  for (let u of [-1, 1]) {
    b.beginPath()
    b.moveTo(3 + 2 * u, -31)
    b.quadraticCurveTo(3 + 7 * u, -21, 3 + 2 * u, -11)
    b.stroke()
  }
  b.fillStyle = '#874624'
  b.fillRect(-1, -32, 8, 2)
  b.fillRect(-1, -12, 8, 2)
  tri(
    ['#ff632a', '#b52c18', '#7c180f'],
    [
      [-49, -28],
      [21, -3],
      [-27, 2],
    ],
  )
  tri(
    ['#a92714', '#f65324', '#ff8c3f'],
    [
      [-27, 2],
      [49, -35],
      [22, -2],
    ],
  )
  tri(
    ['#75150b', '#cc3219', '#881709'],
    [
      [-27, 2],
      [3, -12],
      [22, -2],
    ],
  )
  return layer
}

function paintBoat() {
  const { w, h, boat: L } = geom,
    a = vessel,
    t = animTime
  const x = a.x * w,
    y = h * a.y + ('wind' === mode ? 1 : 1.8) * Math.sin(2.3 * t),
    b = ctx
  let g = b.createRadialGradient(x, y, 1, x, y, 0.77 * L)
  g.addColorStop(0, '#ffd56477')
  g.addColorStop(0.47, '#f59c392d')
  g.addColorStop(1, '#ff993300')
  b.fillStyle = g
  b.fillRect(x - L, y - L, 2 * L, 2 * L)
  b.save()
  b.translate(x, y)
  for (let j = 0; j < 10; j++) {
    b.fillStyle = 'rgba(255,' + (145 + 6 * j) + ',71,' + (0.37 - 0.032 * j) + ')'
    b.fillRect(0.14 * -L + (j % 3) * 4 + 5 * Math.sin(2 * t + j), j * L * 0.023, L * (0.3 - 0.021 * j), 0.9)
  }
  for (let k = 0; k < 3; k++) {
    let u = (0.55 * t + k / 3) % 1
    b.strokeStyle = 'rgba(255,225,158,' + 0.7 * (1 - u) + ')'
    b.lineWidth = 1
    b.beginPath()
    b.ellipse(0, 1, L * (0.28 + 0.47 * u), L * (0.039 + 0.075 * u), 0, 0, TAU)
    b.stroke()
  }
  b.scale(L / 100, L / 100)
  const wet = 'leak' === fxName && t - fxAt < 1.9 && !reduced ? Math.sin(((t - fxAt) * Math.PI) / 1.9) : 0
  b.translate(0, 7 * wet)
  b.rotate(0.034 * Math.sin(2 * t) - 0.09 * a.v * a.dir + 0.17 * wet * Math.sin(10 * (t - fxAt)))
  boatSprite || (boatSprite = makeBoatSprite())
  b.drawImage(boatSprite, -53, -47, 106, 52)
  b.restore()
}

function paintSky() {
  const { w, h, x: ox, y: oy, shore } = geom,
    b = ctx,
    t = animTime,
    i = viewIndex
  const W = innerWidth,
    H = innerHeight,
    a = t - fxAt
  const snow = 0 === i || ('snow' === fxName && a < 2),
    moon = 5 === i
  for (let j = 0; j < lights.length; j += simpleWater ? 2 : 1) {
    const f = lights[j]
    const x = f.x * W - ox + 6 * Math.sin(t * f.r + f.p),
      y = (shore + f.y * (0.98 - shore)) * h
    const co = 0.5 * (Math.sin(1.6 * t + f.p) + 1)
    b.globalAlpha = co * f.a
    b.fillStyle = 4 === i ? '#ffdf80' : moon ? '#ffab54' : '#fff2cc'
    b.fillRect(x, y, 2 + 14 * co * f.r, 1.1 * f.r)
  }
  let count = snow ? 93 : moon ? 26 : 1 === i ? 38 : 23
  ;(reduced || simpleWater) && (count = Math.floor(count * (reduced ? 0.28 : 0.48)))
  for (let j = 0; j < count; j++) {
    const v = winds[j],
      dir = 3 === i || moon ? -1 : 1
    let x = ((v.x * W + t * (5 + 5 * v.s) + 17 * Math.sin(v.p + t * v.s) + W) % (W + 28)) - 14 - ox
    let y =
      ((((v.y * H + 4 * H + dir * t * (snow ? 16 + 35 * v.s : 7 + 9 * v.s)) % (H + 32)) + (H + 32)) % (H + 32)) -
      16 -
      oy
    b.globalAlpha = (0.38 + 0.52 * v.s) * (1 - 0.35 * (y > shore * h))
    if (moon && j < 7) {
      const r = 2.9 * v.r
      let g = b.createRadialGradient(x, y, 0, x, y, 3.2 * r)
      g.addColorStop(0, '#fff4b4')
      g.addColorStop(0.35, '#ffa53891')
      g.addColorStop(1, '#ff772000')
      b.fillStyle = g
      b.fillRect(x - 3.5 * r, y - 3.5 * r, 7 * r, 7 * r)
      b.fillStyle = '#ffb25b'
      b.fillRect(x - 0.62 * r, y - 0.86 * r, 1.24 * r, 1.68 * r)
    } else {
      b.fillStyle = snow ? '#fbfdff' : 1 === i ? '#ffe0db' : 2 === i ? '#e3fbff' : '#ffe998'
      b.beginPath()
      b.ellipse(x, y, v.r * (snow ? 1 : 1.65), 0.82 * v.r, 0.85 * t + v.p, 0, TAU)
      b.fill()
    }
  }
  b.globalAlpha = 1
  if (2 === i || 1 === i) {
    const v = 'birds' === fxName && a < 3.3
    let x = v ? (0.36 * a - 0.04) * w : (((0.026 * t + 0.16) % 1.35) - 0.13) * w
    for (let j = 0; j < (v ? 8 : 4); j++) {
      let r = v ? 8 : 4.5,
        y = h * (v ? 0.42 - 0.076 * a : 0.268) + 10 * Math.sin(j + 2) + 2 * j
      let x0 = x - j * r * 1.86,
        s = Math.cos(5 * t + 1.2 * j) * r * 0.8
      b.lineWidth = v ? 2.5 : 1.5
      b.strokeStyle = v ? '#fffbee' : '#2a4346be'
      b.beginPath()
      b.moveTo(x0 - r, y - s)
      b.quadraticCurveTo(x0 - 0.3 * r, y - 0.26 * r, x0, y + 2)
      b.quadraticCurveTo(x0 + 0.25 * r, y - 0.26 * r, x0 + r, y - s)
      b.stroke()
    }
  }
  if (3 === i) {
    let x = w * (0.54 + 0.11 * Math.sin(0.63 * t)),
      y = h * (0.29 + 0.017 * Math.cos(1.85 * t))
    b.save()
    b.translate(x, y)
    b.rotate(-0.23)
    for (let k of [-1, 1]) {
      for (let j of [-1, 1]) {
        b.fillStyle = '#ecfff2ba'
        b.strokeStyle = '#72532b'
        b.lineWidth = 0.6
        b.beginPath()
        b.ellipse(3 * k, 9 * j, 11.5, 2.6, j * (1.53 + 0.29 * k + 0.16 * Math.sin(28 * t)), 0, TAU)
        b.fill()
        b.stroke()
      }
    }
    b.fillStyle = '#913321'
    b.fillRect(-14, -1.1, 21, 2.2)
    b.beginPath()
    b.arc(7, 0, 2.5, 0, TAU)
    b.fill()
    b.restore()
  }
}

function paintEffects() {
  const b = ctx,
    { w, h, boat: L } = geom,
    t = animTime,
    a = t - fxAt
  if ('falls' === fxName && a < 2) {
    for (let v of lights) {
      b.fillStyle = 'rgba(245,251,255,' + (1 - a / 2) * v.a + ')'
      b.fillRect(w * (0.505 + 0.021 * v.x), h * (0.265 + ((v.y + t * v.s + 0.85 * t) % 1) * 0.215), v.r, 10 * v.r)
    }
  }
  'fish' === fxName &&
    a < 2.5 &&
    drawFish(w * (0.54 * a - 0.12), h * (0.76 + 0.045 * Math.cos(5 * a)), 0.8 * L, t, 1)
  if ('leak' === fxName && a < 2) {
    let x = vessel.x * w,
      y = vessel.y * h
    for (let k = 0; k < 13; k++) {
      let s = (2.3 * (0.087 * k + a)) % 1
      b.fillStyle = '#baf4ff'
      b.beginPath()
      b.ellipse(
        x + Math.sin(2 * k) * (0.12 * L + 13 * s),
        y - 19 - Math.sin(s * Math.PI) * L * 0.33,
        1.65,
        3,
        0,
        0,
        TAU,
      )
      b.fill()
    }
  }
  if (('moon' === fxName || 'festival' === fxName || 'sun' === fxName || 'stars' === fxName) && a < 2.2) {
    const x = w * (5 === viewIndex ? 0.69 : 0.5),
      y = 0.26 * h,
      r = 88 + 63 * a
    const g = b.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, 'rgba(255,233,163,' + 0.62 * Math.sin((a * Math.PI) / 2.2) + ')')
    g.addColorStop(1, '#ffdf7e00')
    b.fillStyle = g
    b.fillRect(x - r, y - r, 2 * r, 2 * r)
  }
  for (let j = emission.length - 1; j >= 0; j--) {
    const e = emission[j],
      p = (t - e.t) / 1.2
    if (p > 1) {
      emission.splice(j, 1)
    } else {
      b.strokeStyle = e.good ? '#ffedab' : '#e2f7ff'
      b.lineWidth = 1.65
      for (let k = 0; k < 2; k++) {
        const r = (6 + 104 * (1 - (1 - p) ** 2)) * (1 === k ? 0.72 : 1) * e.m
        b.globalAlpha = 0.84 * (1 - p)
        b.beginPath()
        b.ellipse(e.x * w, e.y * h, r, 0.245 * r, 0, 0, TAU)
        b.stroke()
      }
    }
  }
  b.globalAlpha = 1
  for (let j = flecks.length - 1; j >= 0; j--) {
    const f = flecks[j],
      age = t - f.t,
      q = age / f.d
    if (q > 1) {
      flecks.splice(j, 1)
    } else {
      b.fillStyle = f.good ? '#ffe391' : '#bce7f9'
      b.globalAlpha = 1 - q * q
      b.beginPath()
      b.ellipse(f.x * w + f.vx * age, f.y * h + f.vy * age + 116 * age * age, f.r, 1.46 * f.r, 4 * q, 0, TAU)
      b.fill()
    }
  }
  b.globalAlpha = 1
}

function paintAccent() {
  const age = animTime - fxAt
  if (!fxName || age > 1.58 || reduced) {
    return
  }
  const b = ctx,
    { w, h, boat: L } = geom,
    p = age / 1.58
  b.save()
  b.globalAlpha = 0.94 * Math.max(0, Math.sin(p * Math.PI))
  const x = 0.5 * w,
    y = h * (0.55 * geom.shore)
  if ('peaks' === fxName || 'mist' === fxName) {
    const m = 'mist' === fxName
    b.translate(x, y)
    b.lineWidth = 2
    b.strokeStyle = m ? '#f4feffdb' : '#ffe4a8'
    b.shadowColor = '#142e3e'
    b.shadowBlur = 4
    const u = Math.min(0.28 * w, 0.145 * h)
    b.beginPath()
    b.moveTo(-u, -0.12 * u)
    if (m) {
      b.moveTo(-0.87 * u, 0)
      b.bezierCurveTo(-0.92 * u, -0.31 * u, -0.6 * u, -0.24 * u, -0.49 * u, -0.23 * u)
      b.bezierCurveTo(-0.35 * u, -0.8 * u, 0.32 * u, -0.62 * u, 0.37 * u, -0.29 * u)
      b.bezierCurveTo(0.94 * u, -0.42 * u, u, 0.085 * u, 0.65 * u, 0.08 * u)
      b.lineTo(-0.87 * u, 0.08 * u)
    } else {
      b.moveTo(-u, 0.18 * u)
      for (const [a, v] of [
        [-0.65, -0.23],
        [-0.42, 0.012],
        [-0.057, -0.44],
        [0.42, 0.008],
        [0.64, -0.185],
        [1, 0.18],
      ]) {
        b.lineTo(u * a, u * v)
      }
    }
    b.setLineDash([4 * u * Math.min(1, 2.5 * p), 10 * u])
    b.stroke()
  }
  if ('grain' === fxName) {
    for (let j = 0; j < 18; j++) {
      const f = w * (0.16 + (((7 * j) % 18) * 0.68) / 17),
        g = h * (0.14 + ((1.7 * p + 0.35 * j) % 1) * 0.21)
      b.beginPath()
      b.ellipse(f, g, 2.6, 5.2, j + 4 * p, 0, TAU)
      b.fillStyle = j % 2 ? '#fff1bb' : '#efb347'
      b.fill()
    }
  }
  if ('water' === fxName || 'boat' === fxName || 'leak' === fxName) {
    for (let t = 0; t < 3; t++) {
      const k = (p + t / 3) % 1
      b.lineWidth = 1.45
      b.strokeStyle = 'rgba(255,229,151,' + (1 - k) + ')'
      b.beginPath()
      b.ellipse(vessel.x * w, vessel.y * h + 3, L * (0.35 + k), L * (0.072 + 0.18 * k), 0, 0, TAU)
      b.stroke()
    }
  }
  b.restore()
}

function paintThread() {
  const { w, h } = geom,
    b = ctx,
    t = animTime
  if (path.length && 'find' !== task?.kind) {
    b.save()
    b.strokeStyle = '#ffe59fbd'
    b.lineWidth = 2
    b.lineCap = 'round'
    b.lineJoin = 'round'
    b.shadowColor = '#ffbb00'
    b.shadowBlur = 6
    b.beginPath()
    b.moveTo(0.5 * w, geom.base * h)
    for (let i of path) {
      let q = nodes[i]
      q && b.lineTo(q.x * w, h * q.y)
    }
    b.stroke()
    if (null !== activePointer && dragPath.length) {
      let l = dragPath[dragPath.length - 1]
      b.lineTo(l.x * w, l.y * h)
      b.stroke()
    }
    b.restore()
  }
  for (let j = traces.length - 1; j >= 0; j--) {
    let v = traces[j],
      q = (t - v.t) / 0.74
    if (q > 1) {
      traces.splice(j, 1)
    } else {
      b.globalAlpha = 0.8 * (1 - q)
      b.fillStyle = '#ffd883'
      b.beginPath()
      b.arc(v.x * w, v.y * h, Math.max(0.5, 3.5 * (1 - q)), 0, TAU)
      b.fill()
    }
  }
  b.globalAlpha = 1
  if (dragPath.length > 1) {
    b.strokeStyle = '#fff7d998'
    b.lineWidth = 2.3
    b.beginPath()
    for (const v of dragPath) {
      b.lineTo(v.x * w, v.y * h)
    }
    b.stroke()
  }
}

function renderWorld(dt) {
  if (geom.w && geom.h) {
    ctx.clearRect(-geom.x, -geom.y, innerWidth, innerHeight)
    animTime += dt
    moveBoat(dt)
    paintSky()
    'wind' === mode && paintWind()
    paintThread()
    paintCarp()
    paintBoat()
    paintEffects()
    paintAccent()
  }
}
