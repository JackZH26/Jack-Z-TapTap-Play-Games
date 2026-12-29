// One clock per audio context. Stream the orchestral recording so memory stays
// bounded on mobile; short one-shots are decoded once and spatialised in Web Audio.
const asset = (k) => window.PACK?.[k] || './' + k
export function soundtrack() {
  let ctx, bus, score, deep, room, rail, filter, rate, sea, orchestra, launch
  let muted = false,
    paused = false,
    host = false,
    last = -1,
    played = -1,
    gear = -1
  const silence = () => muted || paused || host
  function sync() {
    if (!ctx) return
    if (silence()) {
      score.pause()
      deep.pause()
      ctx.suspend().catch(() => {})
    } else {
      if (ctx.state !== 'running') ctx.resume().catch(() => {})
      if (score.paused) score.play().catch(() => {})
      if (played >= 1 && played <= 3 && deep.paused) deep.play().catch(() => {})
    }
  }
  function unlock() {
    if (silence() || !window.AudioContext) return
    if (!ctx) {
      ctx = new AudioContext({ latencyHint: 'interactive' })
      bus = ctx.createGain()
      bus.gain.value = 0.79
      const limit = ctx.createDynamicsCompressor()
      limit.threshold.value = -13
      limit.ratio.value = 5
      limit.knee.value = 8
      limit.attack.value = 0.004
      limit.release.value = 0.19
      bus.connect(limit).connect(ctx.destination)
      function stream(name) {
        const a = new Audio()
        if (!window.PACK) a.crossOrigin = 'anonymous'
        a.src = asset(name + '.mp3')
        a.loop = true
        a.playsInline = true
        const gain = ctx.createGain()
        gain.gain.value = 0
        ctx.createMediaElementSource(a).connect(gain)
        return [a, gain]
      }
      ;[score, orchestra] = stream('score')
      room = ctx.createBiquadFilter()
      room.type = 'lowpass'
      room.frequency.value = 18000
      orchestra.connect(room).connect(bus)
      ;[deep, sea] = stream('deep')
      sea.connect(bus)
      const raw = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
      const noise = raw.getChannelData(0)
      for (let i = 0; i < noise.length; i++) noise[i] = Math.random() * 2 - 1
      rail = ctx.createGain()
      rail.gain.value = 0
      rate = ctx.createBufferSource()
      rate.buffer = raw
      rate.loop = true
      filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      rate.connect(filter).connect(rail).connect(bus)
      rate.start()
      fetch(asset('launch.mp3'))
        .then((r) => r.arrayBuffer())
        .then((a) => ctx.decodeAudioData(a))
        .then((b) => (launch = b))
        .catch(() => {})
    }
    sync()
  }
  function note(hz, len = 0.72, gain = 0.14, delay = 0, end = hz, pan = 0) {
    if (!ctx || silence()) return
    const t = ctx.currentTime + delay
    const osc = ctx.createOscillator(),
      v = ctx.createGain(),
      p = ctx.createStereoPanner()
    p.pan.value = pan
    osc.frequency.setValueAtTime(hz, t)
    osc.frequency.exponentialRampToValueAtTime(end, t + Math.min(0.7, len))
    v.gain.setValueAtTime(0.0001, t)
    v.gain.exponentialRampToValueAtTime(gain, t + Math.min(len * 0.17, 0.019))
    v.gain.exponentialRampToValueAtTime(0.0001, t + len)
    osc.connect(v).connect(p).connect(bus)
    osc.start(t)
    osc.stop(t + len + 0.01)
  }
  function chime(i, x = 0.5) {
    const hz = [293.66, 369.99, 440, 554.37, 659.26, 880][i % 6]
    const pan = Math.max(-0.6, Math.min(0.6, (x - 0.5) * 1.35))
    note(hz, 2.45, 0.143, 0, hz, pan)
    note(hz * 2.007, 1, 0.058, 0.005, hz * 2, pan - 0.22)
    note(hz * 1.5, 2.1, 0.064, 0.14, hz * 1.5, pan + 0.32)
    // Quiet reflection from the opposite wall answers a ring under water.
    if (played === 2 || played === 3) note(hz, 1.26, 0.033, 0.108, hz * 0.998, -pan * 0.82)
  }
  function fly(scale = 1, x = 0.5, chapter = 0) {
    if (!ctx || silence() || (scale < 1.2 && ctx.currentTime - last < 0.145)) return
    last = ctx.currentTime
    if (scale < 1) {
      if (chapter === 2 || chapter === 3) {
        const hz = 280 + x * 270
        note(hz, 0.23, 0.048, 0, hz * 1.66, x - 0.5)
        note(hz * 1.24, 0.15, 0.022, 0.075, hz * 1.94, 0.5 - x)
      } else if (chapter === 4) tick()
      else note(196, 0.48, 0.073, 0, 293.66)
      return
    }
    if (launch) {
      const src = ctx.createBufferSource(),
        v = ctx.createGain(),
        p = ctx.createStereoPanner()
      src.buffer = launch
      const jump = chapter === 5 && scale < 1.2
      // Shorter, higher air strokes on the three increasingly urgent jumps.
      const glide = jump ? 1.06 + x * 0.3 : [1.03, 0.83, 0.92, 1.19, 0.76, 0.91][chapter] || 1
      src.playbackRate.value = glide
      const tone = ctx.createBiquadFilter()
      tone.type = chapter === 4 ? 'bandpass' : 'lowpass'
      tone.frequency.setValueAtTime([9200, 3600, 1450, 5900, 1490, jump ? 7200 : 2600][chapter] || 6000, last)
      tone.frequency.exponentialRampToValueAtTime(
        chapter === 1 ? 470 : chapter === 4 ? 410 : 1350,
        last + (jump ? 0.26 : 0.69),
      )
      v.gain.setValueAtTime((jump ? 0.21 : 0.29) * scale, last)
      v.gain.exponentialRampToValueAtTime(0.0001, last + (jump ? 0.89 : 2.5))
      p.pan.setValueAtTime((0.5 - x) * 0.6, last)
      p.pan.linearRampToValueAtTime((x - 0.5) * 1.3, last + 0.6)
      src.connect(tone).connect(v).connect(p).connect(bus)
      src.start()
    }
    note(72, 0.67, 0.135 * scale, 0, 42)
    note(155, 0.65, 0.035 * scale, 0.025, 520)
  }
  function cross(i) {
    fly(1.3, 0.74, i)
    note(87.3, 2.22, 0.21, 0.16, 36.7)
    chime(i + 1)
    if (i === 1 || i === 2) {
      for (let j = 0; j < 17; j++)
        note(192 + 57 * (j % 8), 0.14, 0.048, 0.43 + j * 0.048, 412 + 72 * (j % 7), Math.sin(j) * 0.7)
    }
    if (i === 5) {
      // A two-note train horn descends as the last car sweeps past.
      for (const hz of [293.66, 369.99])
        for (let h = 1; h < 5; h++) note(hz * h, 1.48, 0.073 / (h * h), 0.22, 246.94 * h, 0.26)
    }
    if (i === 3 || i === 5)
      for (let j = 0; j < 5; j++) note([220, 293.66, 369.99, 440, 587.33][j], 2.9, 0.105, 0.48 + j * 0.127)
  }
  function tick() {
    if (!ctx || silence() || ctx.currentTime - gear < 0.108) return
    gear = ctx.currentTime
    note(1270, 0.094, 0.089, 0, 370)
    note(3750, 0.068, 0.047, 0.012, 1700)
    note(716, 0.117, 0.042, 0.018, 425)
  }
  function bell(n, x) {
    for (const [m, k] of [
      [1, 0.123],
      [2.09, 0.06],
      [3.76, 0.038],
      [5.27, 0.023],
    ]) {
      const hz = (n === 1 ? 554.37 : 739.99) * m
      note(hz, 1.84 / Math.sqrt(m), k, 0, hz * 0.996, (x - 0.5) * 1.3)
    }
    if (n === 2) note(440, 0.83, 0.12, 0.19, 220)
  }
  function sing(fish, n, x) {
    const melody = [
      [0, 2, 4],
      [1, 3, 2],
      [4, 2, 1],
      [2, 4, 5],
    ][fish]
    const hz = [293.66, 369.99, 440, 554.37, 659.26, 880][melody[n - 1]]
    for (const m of [1, 2, 3]) note(hz * m * 0.952, 1.32, 0.112 / (m * m), 0.02, hz * m, x - 0.5)
    if (n === 3) chime(melody[0], x)
  }
  function twinkle(n, x) {
    for (let i = 0; i < 4; i++) {
      const hz = [739.99, 880, 1108.73, 1318.51, 1760][i + n - 1]
      note(hz, 0.95, 0.069, i * 0.068, hz * 1.003, (x - 0.5) * 1.6)
    }
  }
  function update(clock, speed, d) {
    if (!ctx || silence()) return
    const c = d?.c || 0,
      now = ctx.currentTime
    if (played !== c) {
      played = c
      if (c === 6 && score.readyState > 0) score.currentTime = 0
      if (c > 0 && c < 4) deep.play().catch(() => {})
      else deep.pause()
    }
    const water =
      c === 2
        ? 1
        : c === 1
          ? Math.min(1, 1.5 * d.transition)
          : c === 3
            ? Math.max(0, 1 - 1.35 * d.transition)
            : 0
    const wheels =
      c === 0
        ? speed
        : c === 6
          ? 0.61
          : c === 5
            ? 0.06 * d.step + 0.26 * (d.delay > 0) + 0.84 * Math.sin(d.transition * Math.PI)
            : 0
    const set = (a, b, t = 0.17) => {
      if (!Number.isFinite(b)) return
      a.setTargetAtTime(b, now, t)
    }
    set(room.frequency, water ? 17000 - 15100 * water : 1400 + 14600 * (c === 0 ? speed : 1), 0.22)
    set(
      orchestra.gain,
      c === 0
        ? 0.22 + 0.36 * speed
        : (0.88 - water * 0.2) *
            (1 - 0.36 * (d.heat || 0)) *
            (c === 5 ? 1 - 0.88 * d.transition : c === 4 && now - gear < 0.24 ? 0.72 : 1),
      c === 4 ? 0.12 : 0.29,
    )
    set(sea.gain, 0.32 * water, 0.34)
    set(rate.playbackRate, 0.18 + 0.82 * wheels, 0.06)
    set(filter.frequency, 138 + wheels * 516 + 476 * (d?.drive || 0), 0.11)
    set(rail.gain, 0.012 + wheels * (0.23 + 0.057 * Math.sin(clock * 11)) + 0.053 * (d?.drive || 0), 0.047)
  }
  return {
    unlock,
    note,
    bell,
    sing,
    twinkle,
    fly,
    chime,
    tick,
    cross,
    fail() {
      note(293.66, 0.67, 0.13, 0, 185)
      note(146.83, 0.83, 0.12, 0.14, 110)
    },
    pause(v) {
      paused = v
      sync()
    },
    host(v) {
      host = v
      sync()
    },
    mute(v) {
      muted = v
      if (!v) unlock()
      sync()
    },
    update,
  }
}
