'use strict'

const bundled = null

const $ = (id) => document.getElementById(id),
  clamp = (x, l = 0, h = 1) => Math.min(h, Math.max(l, x))

const { fish, wear } = DATA,
  zones = fish.filter((_, i) => !(i % 12)).map((f) => f[1])

const env = ['places0', 'places1', 'places2', 'north0', 'north1'],
  sheets = ['bay', 'lotus', 'port', 'snow', 'moon']

const waterNames = {
  '': '自由投',
  浅: '浅水',
  岸: '岸边',
  深: '深水',
}

const rhythms = {
  慢游: [4, [[2, 0.45]]],
  点冲: [
    3,
    [
      [1, 0.35],
      [1.95, 0.35],
    ],
  ],
  折返: [
    4,
    [
      [0.9, 0.65],
      [2.65, 0.55],
    ],
  ],
  潜沉: [4.5, [[1.65, 1.25]]],
  鼓气: [4, [[2.1, 0.9]]],
  巡航: [
    5,
    [
      [1.2, 0.6],
      [2.45, 1.05],
      [4.1, 0.45],
    ],
  ],
}

const key = 'catfishing.v1',
  parse = (s, d = {}) => {
    try {
      return JSON.parse(s) || d
    } catch {
      return d
    }
  }

let bridge = {}

function blank() {
  return {
    routes: {},
    sailing: '',
    points: 0,
    count: 0,
    look: 0,
    z: 0,
    spot: '',
    target: -1,
    guide: !0,
    records: {},
    miss: [0, 0, 0, 0, 0],
    pity: {},
    pins: [],
    light: !!window.matchMedia('(prefers-reduced-motion:reduce)').matches,
    assist: !1,
    toggle: !1,
    buzz: !0,
    sound: !0,
    music: !0,
    left: !1,
    accessory: !0,
  }
}

function readSave() {
  const p = blank()
  let old
  try {
    old = parse(localStorage.getItem(key))
  } catch {
    return p
  }
  const safeInt = (x) => (Number.isSafeInteger(x) && x >= 0 ? x : 0)
  for (const k of Object.keys(p)) {
    'boolean' === typeof p[k] && 'boolean' === typeof old[k] && (p[k] = old[k])
  }
  p.points = safeInt(old.points)
  p.count = safeInt(old.count)
  const resolve = (order, list, x) =>
    Number.isInteger(x) && x >= 0
      ? Array.isArray(order)
        ? list.findIndex((row) => row[0] === order[x])
        : list[x]
          ? x
          : -1
      : -1
  const species = (x) => resolve(old.fishOrder, fish, x)
  const costume = (x) => {
    const idx = resolve(old.lookOrder, wear, x)
    return idx >= 0 && wear[idx][3] <= p.points ? idx : 0
  }
  p.look = costume(old.look)
  p.z = Number.isInteger(old.z) && env[old.z] ? old.z : 0
  p.spot = ['', '浅', '岸', '深'].includes(old.spot) ? old.spot : ''
  p.miss = p.miss.map((_, k) => Math.min(4, safeInt(old.miss?.[k])))
  for (let j = 0; j < (old.fishOrder?.length || fish.length) && j < 512; j++) {
    const i = species(j)
    if (i < 0) {
      continue
    }
    const rec = old.records?.[j]
    old.pity?.[j] && (p.pity[i] = Math.min(5, safeInt(old.pity[j])))
    if (!rec) {
      continue
    }
    const photo = (r) =>
      r && Number.isFinite(r.cm)
        ? {
            cm: clamp(r.cm, fish[i][6], fish[i][7]),
            look: costume(r.look),
            accessory: !1 !== r.accessory,
            time: safeInt(r.time),
          }
        : null
    const best = photo(rec.best),
      first = photo(rec.first)
    p.records[i] =
      safeInt(rec.n) && (best || first)
        ? {
            n: rec.n,
            first: first || best,
            best: best || first,
          }
        : {
            n: 0,
          }
  }
  const target = species(old.target)
  target >= 0 &&
    Math.floor(target / 12) === p.z &&
    (!p.spot || fish[target][3] === p.spot) &&
    (target % 12 !== 11 ||
      Object.keys(p.records).filter((i) => Math.floor(i / 12) === p.z && p.records[i].n).length >= 8) &&
    (p.target = target)
  Array.isArray(old.pins) &&
    (p.pins = [...new Set(old.pins.map(species).filter((i) => p.records[i]?.n))].slice(0, 3))
  if (old.routes && 'object' === typeof old.routes) {
    for (const [id, row] of Object.entries(old.routes)) {
      ;/^[a-z]{2,12}$/.test(id) &&
        Array.isArray(row?.legs) &&
        (p.routes[id] = {
          stars: Math.min(3, safeInt(row.stars)),
          best: Math.min(300, safeInt(row.best)),
          runs: safeInt(row.runs),
          legs: row.legs.slice(0, 2).map((x) => Math.min(100, safeInt(x))),
        })
    }
  }
  old.sailing && 'string' === typeof old.sailing && (p.sailing = old.sailing)
  return p
}

function demoProfile() {
  let v = blank()
  v.z = personal.z
  v.guide = !1
  return v
}

let personal = readSave(),
  ai = !1,
  P = ai ? demoProfile() : personal,
  live = !0,
  muted = !1,
  ready = !1,
  paused = !1,
  panel = '',
  preview = null,
  overlayZone = 0,
  filter = '全部',
  actionPointer = null

let t = 0,
  state = 'idle',
  clock = 0,
  f = {},
  line = 26,
  rem = 0,
  held = !1,
  charged = 0,
  counter = 0,
  result = null,
  autoUntil = 0,
  lateHeld = !1,
  delay = 0,
  failures = 0,
  aimTime = 0,
  busy = !1,
  dirty = !1,
  handed = !1

const active = () => ['cast', 'wait', 'bite', 'pull'].includes(state)

const owned = (n) => wear[n][3] <= P.points

const countAt = (z) => Object.keys(P.records).filter((i) => Math.floor(i / 12) === z && P.records[i].n).length

const canCatch = (i) => i % 12 !== 11 || countAt(Math.floor(i / 12)) >= 8

const finished = () => Object.values(P.records).filter((a) => a.n).length

const fishKey = (i) => sheets[Math.floor(i / 12)] + (i % 12)

const lookKey = (n, pose = 'crew') => pose + wear[n][0][0] + (+wear[n][0][1] - 1)

const catKey = (n, pose = 'kit') => pose + (('B' === wear[n][0][0] ? 6 : 0) + Number(wear[n][0][1]) - 1)

const texture = (k) => 'img/' + k + '.webp'

const images = {},
  pending = {}

function load(k) {
  if (images[k]) {
    return Promise.resolve(images[k])
  }
  pending[k] ||
    (pending[k] = new Promise((yes, no) => {
      const im = new Image()
      im.onload = () => {
        images[k] = im
        yes(im)
      }
      im.onerror = () => {
        delete pending[k]
        no(Error('素材加载失败 ' + k))
      }
      im.src = texture(k)
    }))
  return pending[k]
}

function basics(z = P.z, n = P.look) {
  return Promise.all([env[z], 'boat0', lookKey(n), catKey(n), 'cat0', 'cat2', fishKey(12 * z)].map(load))
}

const poses = (n) => Promise.all([load(lookKey(n)), load(lookKey(n, 'happy')), load(catKey(n))])

function save() {
  if (ai) {
    return
  }
  personal = P
  const data = JSON.stringify({
    ...P,
    fishOrder: fish.map((x) => x[0]),
    lookOrder: wear.map((x) => x[0]),
  })
  try {
    localStorage.setItem(key, data)
    dirty = !1
  } catch {
    dirty = !0
    toast('暂时无法保存 · 请保留此页')
  }
}

let ac, bus, out, noise, loopNode, hum

const songs = [
  [60, 67, 69, 0, 76, 72, 0, 67, 64, 0, 62, 67, 0, 64, 0, 0],
  [62, 69, 0, 74, 72, 0, 69, 65, 0, 67, 69, 0, 65, 62, 0, 0],
  [57, 64, 67, 0, 71, 69, 64, 0, 62, 66, 0, 69, 64, 0, 0, 0],
  [65, 0, 72, 0, 74, 0, 76, 0, 72, 0, 69, 0, 67, 0, 0, 0],
  [59, 66, 73, 0, 74, 0, 78, 0, 73, 0, 69, 66, 0, 62, 0, 0],
]

let waves,
  musicTime = 0,
  bar = 0,
  lastZone = -1

const ringing = new Set()

function musicStep(dt) {
  if (
    !ac ||
    !live ||
    muted ||
    ai ||
    !P.sound ||
    !P.music ||
    paused ||
    document.hidden ||
    active() ||
    'land' === state ||
    ('won' === state && t < 0.9)
  ) {
    return
  }
  if (lastZone !== P.z) {
    lastZone = P.z
    musicTime = 0.26
    bar = 0
  }
  musicTime -= dt
  if (musicTime > 0) {
    return
  }
  const notes = songs[P.z],
    note = notes[bar % notes.length]
  musicTime += [0.43, 0.49, 0.39, 0.63, 0.56][P.z]
  if (note) {
    const hz = 440 * 2 ** ((note - 69) / 12)
    tone(hz, 1.28, 0.998 * hz, 0.026)
    tone(2 * hz, 0.31, 2 * hz, 0.008)
    bar % 4 === 0 && tone(hz / 2, 1.54, hz / 2, 0.016)
  }
  bar = (bar + 1) % 32
  0 === bar && (musicTime += 4)
}

function duck() {
  if (!waves || !ac) {
    return
  }
  const now = ac.currentTime
  waves.gain.cancelScheduledValues(now)
  waves.gain.setTargetAtTime(0.035, now, 0.007)
  waves.gain.setTargetAtTime(0.087, now + 0.22, 0.044)
}

function stopVoices() {
  if (out) {
    out.gain.cancelScheduledValues(ac.currentTime)
    out.gain.setTargetAtTime(0, ac.currentTime, 0.008)
    for (const o of ringing) {
      try {
        o.stop(ac.currentTime + 0.024)
      } catch {}
    }
    ringing.clear()
  }
}

function disconnectAudio() {
  if (ac) {
    stopVoices()
    loopNode?.stop()
    hum?.stop?.()
    out?.disconnect()
    ac.close().catch(() => {})
    ac = void 0
  }
}

function soundOn() {
  if (P.sound && !muted && live && !document.hidden && !paused) {
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)()
        out = ac.createGain()
        out.gain.value = 0.65
        out.connect(ac.destination)
        noise = ac.createBuffer(1, Math.floor(2 * ac.sampleRate), ac.sampleRate)
        let arr = noise.getChannelData(0),
          a = 0
        for (let i = 0; i < arr.length; i++) {
          a = 0.93 * a + 0.07 * (2 * Math.random() - 1)
          arr[i] = a
        }
        loopNode = ac.createBufferSource()
        loopNode.loop = !0
        loopNode.buffer = noise
        let sea = ac.createGain(),
          osc = ac.createOscillator(),
          mod = ac.createGain()
        waves = sea
        hum = osc
        sea.gain.value = 0.087
        mod.gain.value = 0.028
        osc.frequency.value = 0.21
        osc.connect(mod)
        mod.connect(sea.gain)
        loopNode.connect(sea)
        sea.connect(out)
        loopNode.start()
        osc.start()
      }
      'suspended' === ac.state && ac.resume().catch(() => {})
      out.gain.setTargetAtTime(0.68, ac.currentTime, 0.04)
    } catch {}
  }
}

function quiet() {
  stopVoices()
  vibe('stop')
}

function tone(hz, dur, to = hz, vol = 0.075, when = 0, type = 'sine') {
  if (!ac || !out || muted || !P.sound || !live || paused) {
    return
  }
  let now = ac.currentTime + when,
    g = ac.createGain(),
    o = hz ? ac.createOscillator() : ac.createBufferSource()
  if (hz) {
    o.type = type
    o.frequency.setValueAtTime(hz, now)
    o.frequency.exponentialRampToValueAtTime(to, now + dur)
  } else {
    o.buffer = noise
  }
  ringing.add(o)
  o.onended = () => {
    ringing.delete(o)
    o.disconnect()
    g.disconnect()
  }
  o.connect(g)
  g.connect(out)
  g.gain.setValueAtTime(0.0001, now)
  g.gain.exponentialRampToValueAtTime(vol, now + 0.006)
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur)
  o.start(now)
  o.stop(now + dur + 0.01)
}

function vibe(event) {
  if ('stop' === event || (!ai && P.buzz && !document.hidden && live && !paused)) {
    try {
      navigator.vibrate?.('stop' === event ? 0 : 'bite' === event ? [22, 55, 38] : 'land' === event ? 20 : 12)
    } catch {}
  }
}

function roll() {
  if (ai) {
    return 12 * P.z + (P.count % 2)
  }
  if (P.sailing) {
    return nextFish()
  }
  if (P.guide && P.count < 3) {
    return [0, 1, 5][P.count]
  }
  let pool = Array.from(
    {
      length: 12,
    },
    (_, k) => 12 * P.z + k,
  ).filter((i) => canCatch(i) && (!P.spot || fish[i][3] === P.spot))
  if (P.target >= 0 && (P.pity[P.target] || 0) >= 5 && pool.includes(P.target)) {
    return P.target
  }
  let missing = pool.filter((i) => !P.records[i]?.n)
  if (P.target < 0 && P.miss[P.z] >= 4 && missing.length) {
    return missing[Math.floor(Math.random() * missing.length)]
  }
  let weights = pool.map(
    (i) => [10.8, 7.5, 7, 2][i % 12 < 5 ? 0 : i % 12 < 9 ? 1 : i % 12 < 11 ? 2 : 3] * (i === P.target ? 4 : 1),
  )
  let value = Math.random() * weights.reduce((a, b) => a + b)
  for (let i = 0; i < pool.length; i++) {
    value -= weights[i]
    if (value <= 0) {
      return pool[i]
    }
  }
  return pool[0]
}

function change(s) {
  state = s
  t = 0
  held = !1
  autoUntil = 0
  $('app').dataset.phase = s
  updateUI()
}

function cast() {
  if (busy || active() || 'land' === state || panel || paused || !ready) {
    return
  }
  const i = roll(),
    a = fish[i],
    intro = ai ? P.count % 2 : P.guide && P.count < 3 ? P.count : -1
  let probe = Math.random(),
    n = 0 === intro ? 1 : probe < 0.35 ? 0 : probe < 0.85 ? 1 : 2
  let wait =
    0 === intro
      ? 1.38
      : 2 === n
        ? 1.55 + 0.35 * Math.random()
        : 1 === n
          ? 1.02 + 0.8 * Math.random()
          : 0.65 + 1.25 * Math.random()
  f = {
    i,
    a,
    intro,
    trip: P.sailing,
    wait,
    cm: Math.round(10 * (a[6] + Math.random() * (a[7] - a[6]))) / 10,
    distance: 0 === intro ? 2.6 : [3.6, 4.8, 6, 8][[60, 90, 140, 240].indexOf(a[10])],
    ticks: 0,
    green: 0,
    noises: 2 === n ? [0.38, 0.93] : 1 === n ? [0.45] : [],
    pressure: 0,
    warn: !0,
    rush: !1,
    pre: !1,
    over: 0,
    lesson: 1 === intro,
    latched: !1,
    done: !1,
    vibrations: 0,
    lastBuzz: -5,
  }
  line = 26
  rem = f.distance
  charged = 0
  handed = !1
  result = null
  lateHeld = !1
  aimTime = 0
  change('cast')
  tone(845, 0.22, 275)
  tone(0, 0.31, 0, 0.22)
  load(fishKey(i)).catch(() => toast('鱼图稍后加载'))
  poses(P.look).catch(() => {})
}

function hook(keep = !0) {
  change('pull')
  held = keep
  handed ||
    P.records[f.i] ||
    (P.records[f.i] = {
      n: 0,
    })
  tone(264, 0.14, 760, 0.085)
  tone(0, 0.19, 0, 0.21)
}

function bite() {
  change('bite')
  duck()
  tone(685, 0.14, 156, 0.17)
  tone(315, 0.18, 92, 0.17, 0.072)
  tone(0, 0.26, 0, 0.55)
  vibe('bite')
  f.latched && hook(P.toggle || lateHeld)
}

function escapeFish(why) {
  if (!f.done) {
    f.done = !0
    f.reason = why
    failures++
    vibe('stop')
    tone(375, 0.28, 110, 0.08)
    tone(0, 0.22, 0, 0.21)
    save()
    change('lost')
  }
}

function land() {
  if (f.done) {
    return
  }
  f.done = !0
  failures = 0
  const { a, i, cm } = f,
    r = P.records[i] || {
      n: 0,
    },
    fresh = !r.n,
    best = cm > (r.best?.cm || 0),
    u = (cm - a[6]) / (a[7] - a[6])
  const skill = f.ticks > 0 && f.green / f.ticks >= 0.6,
    score = a[10] + (u >= 0.95 ? 20 : u >= 0.75 ? 10 : 0) + (skill ? 10 : 0) + (fresh ? 20 : 0)
  let before = P.points,
    record = {
      cm,
      look: P.look,
      accessory: P.accessory,
      time: Date.now(),
    },
    credit = !handed || charged >= 0.35
  let route = null
  if (credit) {
    fresh && (r.first = record)
    best && (r.best = record)
    r.n++
    P.records[i] = r
    P.count++
    P.points += score
    P.miss[P.z] = fresh ? 0 : P.miss[P.z] + 1
    P.pity[i] = 0
    if (P.target >= 0) {
      if (P.target === i) {
        P.pity[i] = 0
        P.target = -1
      } else {
        P.pity[P.target] = (P.pity[P.target] || 0) + 1
      }
    }
    route = stampTicket()
    save()
  }
  let unlock = wear.findIndex((a) => a[3] > before && P.points >= a[3])
  result = {
    route,
    i,
    cm,
    fresh,
    best,
    skill,
    credit,
    score: credit ? score : 0,
    unlock,
    crown: u >= 0.95,
  }
  route?.done &&
    [660, 880, 988, 1320]
      .slice(0, route.stars + 1)
      .forEach((n, i) => tone(n, 0.52, n, 0.062, 0.64 + 0.108 * i, 'triangle'))
  t - f.lastBuzz > 0.25 && vibe('land')
  credit && fresh && [8, 12].includes(countAt(P.z)) && (result.stamp = countAt(P.z))
  tone(0, 0.4, 0, 0.57)
  ;(fresh ? [523, 659, 784, 1046] : [587, 880]).forEach((n, j) => tone(n, 0.48, n, 0.083, 0.12 + 0.078 * j))
  change('land')
}

let demoClock = 0,
  demoCycle = 0

let turn = 0,
  shock = 0,
  sceneTint = 0,
  waterTime = 0

function step(dt) {
  clock += dt
  t += dt
  musicStep(dt)
  sceneTint = Math.max(0, sceneTint - dt)
  waterTime -= dt
  if (waterTime <= 0) {
    waterTime = 3.6 + 4 * Math.random()
    if (!active() && P.sound && ac && !ai) {
      const pitch = [920, 1150, 315, 690, 1290][P.z]
      tone(pitch, 0.18, 1.26 * pitch, 0.018)
      tone(1.15 * pitch, 0.3, 0.87 * pitch, 0.013, 0.19)
    }
  }
  animateCast()
  if (ai) {
    demoClock += dt
    demonstrate()
  }
  if ('cast' === state && t >= 0.42) {
    change('wait')
    tone(0, 0.25, 0, 0.46)
    tone(480, 0.085, 220, 0.09)
  } else if ('wait' === state) {
    for (let a of f.noises) {
      t >= a && t - dt < a && tone(855, 0.057, 640, 0.042)
    }
    t >= f.wait && bite()
  } else if ('bite' === state && t >= (P.assist || 0 === f.intro ? 2 : 1.2)) {
    if (0 === f.intro) {
      change('wait')
      f.wait = 0.9
      f.noises = []
      f.latched = !1
    } else {
      escapeFish('鱼溜了 · 漂尖沉下去就按')
    }
  } else if ('pull' === state) {
    if (autoUntil > 0 && t >= autoUntil) {
      held = !1
      autoUntil = 0
    }
    const [cycle, beats] = rhythms[f.a[5]],
      phase = t % cycle
    const lastRush = f.rush
    f.rush = 0 !== f.intro && beats.some(([x, y]) => phase >= x && phase < x + y)
    f.pre = 0 !== f.intro && beats.some(([x]) => x - phase > 0 && x - phase < 0.45)
    if (!lastRush && f.rush) {
      tone(0, 0.35, 0, 0.31)
      tone(280, 0.24, 150, 0.042)
    }
    const old = line
    line = clamp(
      line + dt * (held ? (f.rush ? 66 : 26) * (P.assist ? 0.78 : 1) : f.rush ? -32 : -54),
      0,
      0 === f.intro ? 73 : f.lesson ? 92 : 100,
    )
    f.lesson && line >= 74 && (f.saw = !0)
    f.lesson && f.saw && line <= 43 && (f.lesson = !1)
    if (held) {
      turn += dt * (line > 74 ? 6 : 12)
      charged += dt
      f.ticks++
      let sweet = line >= 35 && line <= 73
      sweet && f.green++
      ;(!f.lesson || line < 92) && (rem -= dt * (sweet ? 1.25 : 1))
      counter -= dt
      if (counter <= 0) {
        counter = 1 / (line >= 74 ? 4 : sweet ? 9 : 6)
        tone(590 + 2 * line + [0, 85, -44][f.ticks % 3], 0.04, 213, 0.031, 0, 'triangle')
        tone(0, 0.03, 0, 0.11)
        line >= 89 && tone(155, 0.118, 221, 0.041)
      }
    } else {
      f.rush && (rem = Math.min(f.distance, rem + 0.08 * dt))
    }
    if (line >= 74 && old < 74) {
      shock = clock
      tone(226, 0.22, 128, 0.07)
      if (f.warn && f.vibrations < 2 && t - f.lastBuzz > 1.2) {
        vibe('warn')
        f.warn = !1
        f.vibrations++
        f.lastBuzz = t
      }
    }
    line < 55 && (f.warn = !0)
    f.over = line >= 100 ? f.over + dt : 0
    f.limit = P.assist
      ? 32
      : {
          60: 16,
          90: 20,
          140: 22,
          240: 26,
        }[f.a[10]]
    rem <= 0
      ? land()
      : f.over >= (P.assist ? 0.85 : 0.55)
        ? escapeFish('线绷断了 · 碰到斜纹就松手')
        : 0 !== f.intro && t >= f.limit && escapeFish('它游远了 · 多收一会儿')
  } else {
    'land' === state && t >= 0.64 && change('won')
  }
}

function demonstrate() {
  if (
    demoClock >= 19.45 ||
    (('won' === state || 'lost' === state) && t > 1.8 && (P.count >= 2 || 'lost' === state))
  ) {
    demoClock = 0
    demoCycle++
    P = demoProfile()
    result = null
    failures = 0
    change('idle')
  } else {
    'idle' === state && t > 0.7 && cast()
    'bite' === state && t > 0.38 && (1 !== P.count || demoCycle % 3 !== 1) && hook()
    if ('pull' === state) {
      line > (f.lesson ? 79 : 70) && (held = !1)
      line <= 42 && (held = !0)
    }
    'won' === state && t > 1.8 && cast()
  }
}
