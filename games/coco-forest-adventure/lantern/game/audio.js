import { forecast } from './weather.js'
// The seasonal score is a set of local one-minute masters, mixed with procedural foley.
export function sound(masters) {
  let allowed = true
  let thunderAt = -1
  let field,
    room,
    space,
    voicePan = 0,
    lastBar = -1,
    nextBird = 0,
    nextPaw = 0,
    weather = 0,
    lastDanger = 0
  let ctx,
    main,
    fx,
    mx,
    filter,
    ambient,
    rain,
    crackle,
    noise,
    duck,
    season = -1,
    step = 0,
    beat = 0,
    pop = 0
  const tracks = [],
    volume = [0.66, 0.81]
  try {
    const a = JSON.parse(localStorage.getItem('nini-mix'))
    if (a?.length === 2 && a.every((n) => Number.isFinite(n) && n >= 0 && n <= 1)) volume.splice(0, 2, ...a)
  } catch {}
  const scale = [50, 47, 43, 45, 42, 43, 40, 45, 47, 45, 43, 42, 40, 43, 47, 45, 50, 43, 40, 45]
  const maps = [
    Array.from({ length: 20 }, (_, i) => i),
    [2, 4, 5, 3, 6, 8, 9, 0, 13, 7, 4, 1, 12, 5, 10, 11, 6, 3, 17, 19],
    [8, 11, 12, 14, 5, 3, 6, 1, 4, 11, 13, 2, 10, 7, 14, 9, 8, 2, 7, 19],
  ]
  const hz = (n) => 440 * 2 ** ((n - 69) / 12)
  const panAt = (v, s) => (v && s ? Math.max(-0.91, Math.min(0.91, (v.x - s.p.x) * 0.31)) : 0)
  function air(at, t, f, v, pan, band = 0.86) {
    const stereo = ctx.createStereoPanner()
    stereo.pan.value = pan
    stereo.connect(fx)
    hiss(at, t, f, v, stereo, band)
  }
  function bus(output, g = 1) {
    const n = ctx.createGain()
    n.gain.value = g
    n.connect(output)
    return n
  }
  function target(n, v, d = 0.08) {
    n.gain.setTargetAtTime(v, ctx.currentTime, d)
  }
  function hiss(at, t, f, vol, out = fx, band = 0.86) {
    const q = ctx.createBufferSource(),
      b = ctx.createBiquadFilter(),
      env = bus(out, 0)
    q.buffer = noise
    q.loop = true
    b.type = 'bandpass'
    b.frequency.value = f
    b.Q.value = band
    q.connect(b)
    b.connect(env)
    q.start(at, Math.random() * 2)
    if (!t) return env
    env.gain.setValueAtTime(0, at)
    env.gain.linearRampToValueAtTime(vol, at + 0.009)
    env.gain.exponentialRampToValueAtTime(0.0001, at + t)
    q.stop(at + t + 0.02)
  }
  function note(
    f,
    t = 0.3,
    v = 0.18,
    offset = 0,
    to = f,
    type = 'sine',
    pan = voicePan,
    out = fx,
    attack = 0.009,
  ) {
    const now = ctx.currentTime + offset,
      osc = ctx.createOscillator(),
      st = ctx.createStereoPanner(),
      e = bus(st, 0)
    st.pan.value = pan
    st.connect(out)
    osc.type = type
    osc.frequency.setValueAtTime(f, now)
    osc.frequency.exponentialRampToValueAtTime(to, now + t * 0.77)
    e.gain.setValueAtTime(0, now)
    e.gain.linearRampToValueAtTime(v, now + attack)
    e.gain.exponentialRampToValueAtTime(0.0001, now + t)
    osc.connect(e)
    osc.start(now)
    osc.stop(now + t + 0.02)
  }
  function chime(f, time, g = 0.155) {
    for (let [n, d, a] of [
      [1, 1.34, 1],
      [2.003, 0.81, 0.39],
      [3.01, 0.32, 0.21],
      [4.17, 0.12, 0.084],
    ])
      note(f * n, d, g * a, time, f * n, 'sine', Math.sin(f) * 0.24)
  }
  // Decode on demand. Keep only the current score and an incoming or outgoing score in memory.
  async function prepare(i) {
    const tr = tracks[i]
    if (tr.buffer || tr.pending || tr.error) return
    tr.pending = true
    try {
      if (!masters[i].startsWith('data:')) {
        const result = await fetch(masters[i])
        if (!result.ok) throw Error('Missing music')
        tr.buffer = await ctx.decodeAudioData(await result.arrayBuffer())
        return
      }
      const raw = atob(masters[i].split(',')[1]),
        bytes = new Uint8Array(raw.length)
      for (let j = 0; j < raw.length; j++) bytes[j] = raw.charCodeAt(j)
      tr.buffer = await ctx.decodeAudioData(bytes.buffer)
    } catch (e) {
      tr.error = e.message
      console.error('Score', i, e)
    } finally {
      tr.pending = false
    }
  }
  function cue(time) {
    const season = Math.floor(time / 240) % 4,
      night = Math.floor(time / 60) % 4,
      year = Math.floor(time / 960)
    const movement = (year + [0, 1, 2, 0][night] * (year % 2 ? 2 : 1)) % 3
    return season + 4 * movement
  }
  function music(s) {
    const i = cue(s.time),
      t = ctx.currentTime,
      track = tracks[i],
      night = Math.floor(s.time / 60) % 4
    prepare(i)
    if (s.time % 60 > 55) prepare(cue(s.time + 6))
    // One night per season leaves room for the forest. A live counterline follows the
    // bass progression and the actual playback clock even after a slow frame.
    if (track.source && track.quiet !== (night === 3)) {
      track.quiet = night === 3
      track.gain.gain.cancelScheduledValues(t)
      target(track.gain, track.quiet ? 0.17 : 0.79, 0.3)
    }
    if (track.source) {
      const bar = Math.floor((t - track.start) / 3) % 20
      const key = i * 20 + bar
      if (lastBar !== key) {
        lastBar = key
        const n = scale[maps[Math.floor(i / 4)][bar]],
          f = hz(n)
        const hush = night === 3,
          menace = s.mobs.some((m) => m.phase !== 'away')
        if (hush || menace || s.dark) {
          note(f * 0.5, 3.89, 0.116, 0, f * 0.5, 'sine', -0.15, field, 0.48)
          note(f * 0.751, 3.07, 0.058, 0.15, f * 0.75, 'sine', 0.24, field, 0.56)
          if (menace)
            for (const d of [0, 0.75, 1.125]) note(f * 0.65, 0.3, 0.12, d, f * 0.26, 'triangle', 0.12, field)
        }
        if (hush || bar % 4 === 2) {
          const a = [2, 3, 4, 6],
            l = (bar + s.season + Math.floor(s.night / 16)) % 4
          for (const j of hush ? [0, 1, 2] : [1]) {
            const x = f * a[(l + j) % 4]
            note(x, 2.39, hush ? 0.089 : 0.037, j * 0.75, x * 0.999, 'sine', j * 0.39 - 0.4, field, 0.065)
            note(x * 2.008, 1.06, 0.017, j * 0.75, x * 2, 'sine', 0.37 - j * 0.33, field, 0.04)
          }
        }
      }
    }
    if (track.buffer && !track.source) {
      const src = ctx.createBufferSource()
      src.buffer = track.buffer
      src.loop = true
      src.loopEnd = Math.min(60, src.buffer.duration)
      src.connect(track.gain)
      src.start(t, (s.time % 60) % src.loopEnd)
      track.quiet = night === 3
      track.start = t - (s.time % 60)
      track.source = src
      track.gain.gain.cancelScheduledValues(t)
      track.gain.gain.setValueAtTime(0, t)
      track.gain.gain.linearRampToValueAtTime(night === 3 ? 0.17 : 0.79, t + 1.25)
      tracks.forEach((prev, n) => {
        if (n === i || !prev.source) return
        const old = prev.source
        prev.gain.gain.cancelScheduledValues(t)
        prev.gain.gain.setValueAtTime(prev.gain.gain.value, t)
        prev.gain.gain.linearRampToValueAtTime(0, t + 1.25)
        old.stop(t + 1.29)
        prev.source = null
        prev.buffer = null
      })
    }
  }
  function start() {
    if (!allowed) return
    if (!ctx) {
      ctx = new AudioContext()
      const limit = ctx.createDynamicsCompressor()
      limit.threshold.value = -10
      limit.knee.value = 12
      limit.ratio.value = 5
      limit.connect(ctx.destination)
      main = bus(limit, 0.9)
      fx = bus(main, volume[1])
      mx = bus(main, volume[0])
      duck = bus(mx)
      field = bus(duck, 0.9)
      // Forest reflections only on foley. Music has its own printed room.
      room = ctx.createConvolver()
      const ir = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 1.62), ctx.sampleRate)
      for (let c = 0; c < 2; c++) {
        const a = ir.getChannelData(c)
        for (let j = 0; j < a.length; j++) {
          const t = j / ctx.sampleRate
          if (t > 0.026) a[j] = (Math.random() * 2 - 1) * Math.exp(-4.45 * t)
        }
        for (let [j, k] of [0.033, 0.057, 0.079, 0.117].entries())
          a[Math.floor((k + c * 0.003) * ctx.sampleRate)] += 7 / (1 + j)
      }
      room.buffer = ir
      space = bus(room, 0.21)
      fx.connect(space)
      room.connect(main)
      limit.attack.value = 0.003
      limit.release.value = 0.21
      filter = ctx.createBiquadFilter()
      filter.frequency.value = 16000
      filter.connect(duck)
      noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate)
      const data = noise.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      ambient = hiss(ctx.currentTime, 0, 249, 0)
      crackle = hiss(ctx.currentTime, 0, 975, 0)
      rain = hiss(ctx.currentTime, 0, 3710, 0)
      masters.forEach(() => tracks.push({ gain: bus(filter, 0) }))
    }
    ctx.resume()
  }
  // The world transport can stay suspended while inventory gestures sound.
  let ui
  function uiCue(key) {
    if (!allowed || !volume[1]) return
    ui ??= new AudioContext()
    ui.resume()
    const t = ui.currentTime
    const voices = key === 'drink' ? [483, 724] : key === 'craft' ? [392, 587, 1174] : [349]
    voices.forEach((f, i) => {
      const o = ui.createOscillator(),
        g = ui.createGain(),
        a = t + i * 0.047
      o.type = i ? 'sine' : 'triangle'
      o.frequency.setValueAtTime(f * 1.015, a)
      o.frequency.exponentialRampToValueAtTime(f, a + 0.041)
      g.gain.setValueAtTime(0.0001, a)
      g.gain.linearRampToValueAtTime((volume[1] * 0.109) / (i + 1), a + 0.005)
      g.gain.exponentialRampToValueAtTime(0.0001, a + 0.18)
      o.connect(g)
      g.connect(ui.destination)
      o.start(a)
      o.stop(a + 0.19)
    })
  }
  function play(key, v, s, inMenu = false) {
    if (inMenu) {
      uiCue(key)
      return
    }
    if (!allowed || !ctx) return
    voicePan = panAt(v, s)
    const t = ctx.currentTime,
      pitch = 1 + Math.random() * 0.06
    if (
      [
        'guard',
        'whistle',
        'warn',
        'alarm',
        'bell',
        'echo',
        'final',
        'alert',
        'letter',
        'home',
        'seal',
      ].includes(key)
    ) {
      duck.gain.cancelScheduledValues(t)
      target(duck, 0.32, 0.024)
      duck.gain.setTargetAtTime(1, t + (key === 'bell' ? 1.85 : 0.81), 0.245)
    }
    switch (key) {
      case 'cut':
      case 'fall':
        hiss(t, 0.19, 3100, 0.17)
        note(224 * pitch, 0.24, 0.27, 0.041, 63, 'triangle')
        hiss(t + 0.06, 0.25, 484, 0.53)
        if (key === 'fall') {
          hiss(t + 0.25, 0.73, 1104, 0.38)
          note(118, 0.76, 0.31, 0.425, 36)
          hiss(t + 0.44, 0.5, 233, 0.6)
        } else for (let j of [0, 1]) note(465 - j * 80, 0.146, 0.12, 0.255 + 0.124 * j, 196)
        break
      case 'pick':
        air(t, 0.22, 2134, 0.132, voicePan)
        note(533 * pitch, 0.158, 0.1, 0, 830)
        note(900 * pitch, 0.24, 0.059, 0.074, 955)
        break
      case 'mine':
        hiss(t, 0.1, 5400, 0.22)
        chime(1254 * pitch, 0)
        note(123, 0.35, 0.23)
        break
      case 'alarm':
        for (let k = 0; k < 3; k++) chime(349.23, k * 0.33, 0.19)
        break
      case 'tide':
      case 'down':
        note(202, 2, 0.26, 0, 41, 'triangle')
        hiss(t, 2, 242, 0.32)
        break
      case 'alert':
      case 'warn': {
        const id = v?.id || 0,
          k = v?.k || 0,
          at = key === 'alert',
          g = at ? 0.23 : 0.149
        const root = [
          480, 287, 642, 176, 240, 337, 152, 536, 115, 320, 446, 590, 702, 355, 388, 137, 320, 99, 330, 237,
        ][id]
        // An individual resonator, plus one contour per danger family.
        const pan = voicePan
        air(t, 0.31, root * 3.3, 0.126, pan, 3.1)
        for (let j = 0; j < [3, 2, 3, 2][k]; j++) {
          const f = root * [1 + 0.21 * j, 1.35 - 0.32 * j, 1 + 0.48 * (j % 2), 1 - 0.25 * j][k]
          const offset = j * (at ? 0.096 : 0.155),
            end = f * [0.72, 1.28, 0.53, 0.46][k]
          note(f, 0.41, g, offset, end, k === 2 ? 'sine' : 'triangle', pan)
          note(f * 1.997, 0.32, g * 0.28, offset + 0.012, end * 2, 'sine', pan * 0.9)
        }
        if (at) {
          note(932, 0.18, 0.095, 0.3, 1174, 'sine', pan)
          lastDanger = t + 0.78
        }
        break
      }
      case 'miss':
        air(t, 0.37, 917, 0.185, voicePan)
        break
      case 'seal':
      case 'relay':
      case 'letter':
      case 'home': {
        const melody =
          key === 'home'
            ? [62, 64, 69, 66, 74, 78, 81, 86]
            : key === 'letter'
              ? [62, 69, 74, 76, 78]
              : key === 'relay'
                ? [74, 81]
                : [69, 74, 78]
        melody.forEach((n, j) => chime(hz(n), j * 0.228, 0.14))
        note(146.83, 2.78, 0.119, 0, 146.83, 'sine', 0, fx, 0.25)
        break
      }
      case 'gift':
      case 'craft':
      case 'dawn':
      case 'bell':
      case 'echo':
      case 'final':
        if (key === 'bell' || key === 'final' || key === 'echo') {
          if (key !== 'echo') {
            for (const [ratio, vol] of [
              [1, 0.22],
              [2.018, 0.118],
              [2.67, 0.044],
              [4.1, 0.029],
            ])
              note(196 * ratio, 3.85 / Math.sqrt(ratio), vol, 0, 196 * ratio)
            air(t, 0.15, 1443, 0.161, voicePan)
          }
          // Walk the last beat across the stereo field to match the boot prints.
          if (key === 'bell' || key === 'echo') {
            for (const [i, delay] of [0.72, 1.08, 1.6].entries()) {
              const side = 0.24 - 0.38 * i
              air(t + delay, 0.26, 1060, 0.195 - i * 0.036, side, 0.63)
              air(t + delay + 0.056, 0.13, 3100, 0.085 - i * 0.013, side, 0.9)
              note(152, 0.22, 0.109 - i * 0.019, delay, 59, 'triangle', side)
            }
            note(369.995, 1.84, 0.084, 1.92, 369.995, 'sine', -0.58, fx, 0.035)
            note(740.4, 1.11, 0.037, 1.93, 738, 'sine', -0.58)
          }
        }
        ;({
          gift: [784, 988, 1175],
          craft: [392, 587],
          dawn: [294, 440, 587],
          echo: [],
          bell: [587.33, 659.26, 880, 739.99],
          final: [587.33, 659.26, 880, 739.99, 1175, 1319, 1760, 1480],
        })[key].forEach((n, i) => chime(n, i * 0.161))
        break
      case 'whistle':
      case 'send':
        note(1020, 0.49, 0.14, 0, 1612)
        note(1474, 0.42, 0.13, 0.14, key === 'send' ? 1862 : 971)
        hiss(t, 0.36, 1478, 0.075)
        break
      case 'guard':
        for (const k of [0, 0.245]) {
          const f = k ? 345 : 401
          note(f, 0.172, 0.29, k, 122, 'triangle')
          note(f * 1.97, 0.118, 0.107, k, 312, 'triangle')
          air(t + k, 0.098, 1130, 0.21, voicePan)
          hiss(t + k, 0.061, 845, 0.13)
        }
        break
      case 'impact':
        hiss(t, 0.116, 1080, 0.25)
        note(232, 0.125, 0.23, 0, 66, 'triangle')
        break
      case 'bark':
        for (let k of [0, 0.18]) {
          note(600, 0.159, 0.25, k, 169, 'triangle')
          hiss(t + k, 0.139, 663, 0.24)
        }
        break
      case 'fold':
      case 'unfurl':
        air(t, 0.28, key === 'fold' ? 2400 : 1160, 0.14, 0)
        note(720, 0.141, 0.07, 0.114, 367, 'triangle')
        break
      case 'windup':
        air(t, 0.19, 2360, 0.178, voicePan)
        note(391, 0.19, 0.063, 0, 189, 'triangle')
        break
      case 'swing':
      case 'shield':
        hiss(t, 0.34, 1490, 0.29)
        note(356, 0.3, 0.15, 0, 62)
        break
      case 'hit':
        hiss(t, 0.2, 542, 0.51)
        note(137, 0.42, 0.34, 0, 47, 'triangle')
        break
      case 'fire':
        hiss(t, 0.58, 881, 0.31)
        note(152, 0.41, 0.15, 0, 264)
        break
      case 'drink':
        note(357, 0.17, 0.16, 0, 698)
        note(536, 0.2, 0.17, 0.089, 920)
        break
      default:
        note(771 * pitch, 0.2, 0.11)
        note(1144 * pitch, 0.26, 0.087, 0.061)
    }
    voicePan = 0
  }
  function update(s) {
    if (!allowed || !ctx) return
    const t = ctx.currentTime,
      near = Math.max(0, 1 - Math.hypot(s.p.x, s.p.z) / 4) * Number(s.fire > 0)
    music(s)
    if (season !== s.season) {
      season = s.season
      target(ambient, season === 1 ? 0.177 : 0.056, 0.55)
      target(rain, season === 2 ? 0.04 : 0, 0.55)
    }
    if (t >= weather) {
      const a = forecast(s)
      target(ambient, 0.038 + 0.126 * a.wind, 0.21)
      target(rain, a.rain * 0.142, 0.2)
      if (a.thunder && s.time - thunderAt > 2) {
        thunderAt = s.time
        air(t, 3.83, 181, 0.62, -0.53 * a.dir, 0.84)
        air(t + 0.19, 2.7, 78, 0.78, 0.48 * a.dir, 0.74)
        air(t, 0.32, 1314, 0.136, 0.32)
        note(109, 2.9, 0.211, 0, 37, 'triangle', 0.19)
        note(67, 3.81, 0.151, 0.39, 31)
      }
      weather = t + 0.2
      target(space, s.season === 1 ? 0.14 : s.dark ? 0.31 : 0.205, 0.31)
    }
    if (t > nextBird && !s.dark && t > lastDanger) {
      const side = Math.random() < 0.5 ? -0.78 : 0.78
      nextBird = t + 3 + Math.random() * 6
      if (season === 0) {
        air(t, 0.79, 1420, 0.078, side)
        air(t + 0.24, 0.88, 880, 0.052, side * 0.6)
      }
      if (season === 1) {
        note(336, 2.42, 0.028, 0, 305, 'sine', side, fx, 0.48)
        air(t, 2.1, 460, 0.084, side, 2)
      }
      if (season === 2)
        for (const d of [0, 0.117, 0.63]) {
          const f = 744 + Math.random() * 537
          note(f, 0.17, 0.047, d, f * 1.47, 'sine', side)
          air(t + d, 0.08, 3511, 0.067, side)
        }
      if (season === 3) for (let j = 0; j < 5; j++) note(3400, 0.095, 0.014, j * 0.16, 3750, 'sine', side)
    }
    if (t > nextPaw && s.dog.moving) {
      nextPaw = t + 0.297
      const pan = panAt(s.dog, s)
      for (const d of [0, 0.069]) air(t + d, 0.082, 1288, 0.092, pan)
      if (s.lit) note(1746, 0.184, 0.016, 0, 1738, 'sine', pan)
    }
    filter.frequency.setTargetAtTime(s.dark ? 1720 : 16000, t, 0.45)
    target(crackle, near * 0.033)
    if (t > pop && near) {
      pop = t + 0.1 + Math.random() * 0.47
      hiss(t, 0.082, 3748, 0.065 * near)
    }
    if (t > beat && s.dark) {
      beat = t + 1.22 - s.fear * 0.005
      note(80, 0.46, 0.11 + s.fear * 0.001, 0, 43)
      note(60, 0.35, 0.079, 0.159, 40)
    }
    if (t > step && s.p.moving && t > lastDanger) {
      step = t + 0.225 + Math.random() * 0.019
      const soil = s.p.x > 2.6 && s.season === 2 ? (s.built.includes(44) ? 4 : 2) : season
      const tone = [1310, 2560, 611, 941, 349][soil] * (0.88 + Math.random() * 0.24)
      hiss(t, 0.17, tone, 0.154)
      hiss(t + 0.058, 0.16, tone * 1.67, 0.092)
      note(soil === 4 ? 235 : 119, 0.139, 0.091, 0, soil === 4 ? 141 : 44, 'triangle')
      if (soil === 2) note(381, 0.118, 0.036, 0.07, 849)
    }
  }
  return {
    start,
    update,
    play,
    volume,
    allow(value, playing) {
      allowed = value
      if (!allowed) {
        ctx?.suspend()
        ui?.suspend()
      } else if (playing) start()
    },
    levels(i, v) {
      volume[i] = v
      try {
        localStorage.setItem('nini-mix', JSON.stringify(volume))
      } catch {}
      if (ctx) target(i ? fx : mx, v)
    },
    pause() {
      ctx?.suspend()
    },
    check: () => [
      ctx?.state,
      ...tracks.map((t) => [
        t.source ? (ctx.currentTime - t.start) % 60 : null,
        t.gain.gain.value,
        t.error,
        t.buffer?.duration,
      ]),
    ],
  }
}
