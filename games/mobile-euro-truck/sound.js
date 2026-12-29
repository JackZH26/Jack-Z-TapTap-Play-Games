const stations = [['FM 88.6', 'riviera'], ['FM 96.4', 'nuit'], ['FM 103.2', 'sud'], ['RADIO OFF']]

const sound = (() => {
  let request,
    a,
    master,
    comp,
    noise,
    radioBus,
    track,
    pending,
    engine,
    rain,
    wind,
    tires,
    whine,
    pulse,
    disposed = !1,
    token = 0,
    rainRequested = !1,
    braking = !1
  const playlists = [0, 1, 2].map(() => ({
    idx: 0,
    offset: 0,
    at: 0,
  }))
  function gain(v, out = master) {
    let g = a.createGain()
    g.gain.value = v
    g.connect(out)
    return g
  }
  function shaped(type, hz, Q = 1) {
    let f = a.createBiquadFilter()
    f.type = type
    f.frequency.value = hz
    f.Q.value = Q
    return f
  }
  function stereo(pan, out) {
    if (!a.createStereoPanner) {
      return out
    }
    let p = a.createStereoPanner()
    p.pan.value = pan
    p.connect(out)
    return p
  }
  function sweep(
    freq,
    duration,
    vol,
    pan = 0,
    delay = 0,
    tonal = !1,
    to = freq,
    attack = 0.012,
    Q = 1.2,
    offset,
  ) {
    if (!a || 'running' !== a.state) {
      return
    }
    const t = a.currentTime + delay,
      src = tonal ? a.createOscillator() : a.createBufferSource()
    let g = gain(0, stereo(pan, master)),
      f = tonal ? src : shaped('bandpass', freq, Q)
    if (!tonal) {
      src.buffer = noise
      src.loop = !0
      src.connect(f)
    }
    f.connect(g)
    f.frequency.setValueAtTime(freq, t)
    f.frequency.exponentialRampToValueAtTime(to, t + duration)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(vol, t + attack)
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    tonal ? src.start(t) : src.start(t, offset ?? 2 * Math.random())
    src.stop(t + duration + 0.02)
  }
  async function decode(name, signal) {
    const file = (signal ? 'packs/' : '') + name + '.mp3'
    for (let attempt = 0; ; attempt++) {
      try {
        const res = await fetch(file, {
          signal,
          redirect: 'error',
          priority: signal ? 'low' : 'auto',
        })
        if (!res.ok) {
          throw Error(String(res.status))
        }
        return await a.decodeAudioData(await res.arrayBuffer())
      } catch (error) {
        if (attempt || signal?.aborted || !navigator.onLine) {
          throw error
        }
        await new Promise((ok) => setTimeout(ok, 480))
      }
    }
  }
  function layer(buf, hz, pan, type = 'lowpass', offset = 0) {
    if (disposed) {
      return
    }
    let src = a.createBufferSource(),
      g = gain(0, stereo(pan, master)),
      f = shaped(type, hz, 0.66)
    src.buffer = buf
    src.loop = !0
    src.connect(f)
    f.connect(g)
    src.start(0, offset)
    return {
      src,
      g,
      f,
    }
  }
  function tone(freq, type) {
    let src = a.createOscillator(),
      g = gain(0)
    src.frequency.value = freq
    src.type = type
    src.connect(g)
    src.start()
    return {
      src,
      g,
    }
  }
  function report(e) {
    console.error(e)
    message('audioFailed', 3)
  }
  function build(s) {
    a = new (window.AudioContext || window.webkitAudioContext)({
      latencyHint: 'interactive',
    })
    comp = a.createDynamicsCompressor()
    comp.threshold.value = -10
    comp.knee.value = 9
    comp.ratio.value = 5
    comp.connect(a.destination)
    master = gain(0, comp)
    noise = a.createBuffer(2, 4 * a.sampleRate, a.sampleRate)
    for (let ch = 0; ch < 2; ch++) {
      let d = noise.getChannelData(ch)
      for (let i = 0; i < d.length; i++) {
        d[i] = 2 * Math.random() - 1
      }
    }
    wind = layer(noise, 350, -0.14)
    tires = layer(noise, 1360, 0.12, 'bandpass', 1.31)
    pulse = tone(60, 'triangle')
    whine = tone(440, 'sine')
    decode('engine0')
      .then((b) => (engine = layer(b, 1700, -0.06)))
      .catch(report)
    const eq = shaped('lowpass', 11300, 0.5),
      bass = shaped('highpass', 93, 0.67)
    bass.connect(eq)
    eq.connect(stereo(0.22, master))
    radioBus = gain(0.8 * s.volume, bass)
  }
  function cancel() {
    request?.abort()
    request = null
    token++
    if (track) {
      track.src.onended = null
      track.src.stop()
      track = null
    }
  }
  async function play(s) {
    request?.abort()
    request = null
    const id = ++token,
      t = a.currentTime
    if (track) {
      const old = track
      track = null
      old.src.onended = null
      old.g.gain.cancelScheduledValues(t)
      old.g.gain.setTargetAtTime(0, t, 0.023)
      old.src.stop(t + 0.13)
    }
    const num = s.station,
      channel = stations[num][1]
    if (!channel || !human || !active() || muted || 'go' !== s.phase) {
      return
    }
    request = new AbortController()
    const p = playlists[num]
    let name = channel + p.idx
    try {
      let buf = await decode(name, request.signal)
      if (id !== token) {
        return
      }
      request = null
      let offset = p.offset + max(0, a.currentTime - p.at)
      if (offset >= buf.duration) {
        p.idx = 1 - p.idx
        p.offset = 0
        p.at = a.currentTime
        return play(s)
      }
      let src = a.createBufferSource(),
        g = gain(0, radioBus)
      src.buffer = buf
      src.connect(g)
      const start = a.currentTime + 0.08
      g.gain.setTargetAtTime(1, start, 0.18)
      src.start(start, offset)
      track = {
        src,
        g,
        num,
        name,
      }
      p.at = start
      p.offset = offset
      src.onended = () => {
        if (id === token) {
          track = null
          p.idx = 1 - p.idx
          p.offset = 0
          p.at = a.currentTime
          play(s)
        }
      }
    } catch (e) {
      if (id === token) {
        request = null
        message('noRadio', 3)
      }
    }
  }
  let voice, call
  function robot() {
    const score = [
      [90, 160, 280, 700],
      [110, 188, 760, 1170],
      [85, 181, 310, 2320],
      [32, 0],
      [55, 170, 245, 1500],
      [155, 158, 750, 1100],
      [22, 0],
      [22, -1, 3500],
      [45, 0],
      [126, 178, 560, 1910],
      [108, -1, 2750],
      [35, 0],
      [121, 192, 550, 1920],
      [143, -1, 4800],
      [36, 0],
      [24, -1, 3500],
      [48, 172, 343, 1800],
      [185, 243, 268, 2370],
    ]
    const buffer = a.createBuffer(
      1,
      score.reduce((n, x) => n + 16 * x[0], 0),
      16e3,
    )
    const data = buffer.getChannelData(0),
      hiss = noise.getChannelData(0)
    let start = 0
    for (const [ms, pitch, f, g] of score) {
      const n = 16 * ms
      if (pitch) {
        for (let j = 0; j < n; j++) {
          const t = j / 16e3,
            cycle = t % (1 / pitch)
          const env = min(1, j / 120, (n - j) / 124)
          data[start + j] =
            env *
            (pitch < 0
              ? 0.19 * (hiss[j + start] - hiss[j + start - 1])
              : 0.47 *
                exp(-455 * cycle) *
                (sin(2 * PI * f * cycle) + 0.64 * sin(2 * PI * g * cycle) + 0.21 * sin(16210 * cycle)))
        }
      }
      start += n
    }
    return buffer
  }
  function hush() {
    call?.stop()
    call = null
  }
  return {
    start: function start(s) {
      if (active() && !muted) {
        try {
          a || build(s)
          clearTimeout(pending)
          a.resume()
          track || request || play(s)
          master.gain.setTargetAtTime(0.91, a.currentTime, 0.045)
        } catch (e) {
          report(e)
        }
      }
    },
    update: function update(s) {
      if (!a || !master || muted) {
        return
      }
      const t = a.currentTime,
        rpm = s.rpm / 1200,
        speed = s.v / 82
      const set = (p, v, tau = 0.11) => p.setTargetAtTime(v, t, tau)
      if (engine) {
        set(engine.src.playbackRate, rpm, 0.065)
        set(engine.g.gain, s.braking ? 0.36 : 0.46 + 0.11 * speed)
        set(engine.f.frequency, 900 + 1100 * rpm)
      }
      set(pulse.src.frequency, s.rpm / 20, 0.04)
      set(pulse.g.gain, 0.044 + 0.024 * speed)
      set(whine.src.frequency, 180 + 380 * rpm, 0.08)
      set(whine.g.gain, s.braking ? 0.0008 : 0.0038 * speed)
      set(wind.g.gain, 0.184 * speed * speed + (5 === s.show ? 0.17 * s.mix : 0))
      set(wind.f.frequency, 230 + 349 * speed)
      set(tires.g.gain, speed * (0.029 + 0.057 * s.wet + 0.006 * Math.abs(s.lat)))
      set(tires.f.frequency, 870 + 550 * speed + 880 * s.wet)
      if (!rainRequested && (s.rain > 0 || s.cloud > 0.01)) {
        rainRequested = !0
        decode('rain0')
          .then((b) => (rain = layer(b, 7900, 0.05)))
          .catch(report)
      }
      rain && set(rain.g.gain, 0.49 * s.rain)
      set(radioBus.gain, s.volume * (s.danger ? 0.42 : 0.8), 0.12)
      !s.braking && braking && sweep(2830, 0.45, 0.095, 0.15, 0, !1, 1150, 0.033)
      braking = s.braking
    },
    hitCue: function hitCue(cue) {
      if (a && master && !muted && active() && human && 'go' === state.phase && !state.danger && !state.lock) {
        if ('robot' === cue) {
          voice ??= robot()
          hush()
          call = a.createBufferSource()
          call.buffer = voice
          const pan = stereo(-0.18, master),
            now = a.currentTime
          pan.pan && pan.pan.linearRampToValueAtTime(-0.94, now + 1.05)
          call.playbackRate.setValueAtTime(1.05, now)
          call.playbackRate.linearRampToValueAtTime(0.91, now + 1.36)
          call.connect(gain(1.45, pan))
          call.start()
        } else if ('fan' === cue || 'clear' === cue) {
          'fan' === cue && sweep(114, 1.05, 0.071, 0.68, 0, !0, 690, 0.25)
          const root = [294, 330, 392, 262][state.station]
          sweep(root, 0.37, 0.046, 0.28, 0, !0, 1.5 * root)
          sweep(2 * root, 0.42, 0.04, 0.14, 0.14, !0, 2 * root)
        } else if (3 === cue || 4 === cue) {
          for (const [i, hz] of [523, 784, 988, 1175].entries()) {
            sweep(hz, 1.2, 0.023, 0.26 * i - 0.49, 0.17 * i, !0, hz, 0.06)
          }
        } else if (5 === cue || 6 === cue) {
          sweep(138, 1.6, 0.37, 0.42, 0, !1, 52, 0.36, 1.2, 0.36)
          sweep(79, 1.46, 0.08, 0.36, 0.08, !0, 45, 0.13)
        }
      }
    },
    hush,
    dispose() {
      disposed = !0
      hush()
      cancel()
      clearTimeout(pending)
      for (const node of [engine, rain, tires, wind, pulse, whine]) {
        node?.src.stop()
      }
      comp?.disconnect()
      a && a.close()
    },
    status() {
      return a ? a.state : 'none'
    },
    pause() {
      hush()
      cancel()
      if (a) {
        master.gain.setTargetAtTime(0, a.currentTime, 0.013)
        clearTimeout(pending)((pending = setTimeout(() => a.suspend(), 90)))
      }
    },
    tune(s) {
      radio.classList.toggle('off', 3 === s.station)
      if (a) {
        sweep(1200, 0.094, 0.12, 0.24, 0, !1, 425)
        sweep(4200, 0.32, 0.105, 0.23, 0.033, !1, 660, 0.086)
        play(s)
      }
    },
    wipe(out) {
      sweep(out ? 730 : 980, 0.53, 0.062, out ? -0.32 : 0.22, 0, !1, out ? 1470 : 490, 0.2, 0.81)
      sweep(165, 0.14, 0.045, 0, 0, !1, 117)
    },
    tick() {
      sweep(1700, 0.086, 0.151, -0.22, 0, !1, 722)
      sweep(740, 0.05, 0.021, -0.22, 0, !0, 564)
    },
    gear() {
      sweep(142, 0.15, 0.162, 0.3, 0, !1, 64)
      sweep(1760, 0.19, 0.066, 0.21, 0.025, !1, 573)
    },
    warn() {
      for (let i of [0, 0.16]) {
        sweep(762, 0.126, 0.057, -0.1, i, !0, 735)
      }
    },
    bump() {
      sweep(105, 0.56, 0.75, 0, 0, !1, 42)
      sweep(580, 0.49, 0.35, -0.3, 0.025, !1, 137)
      sweep(65, 0.47, 0.23, 0, 0, !0, 29)
    },
    pass(v, s) {
      const left = v.speed < 0
      let p = left ? -0.85 : 0.76,
        d = left ? 0.98 : 2
      sweep(455, d, left ? 0.24 : 0.086, p, 0, !1, 186, 0.42 * d, 0.75)
      sweep(2700, d + 0.1, 0.077 + 0.06 * s.wet, p, 0, !1, 990, 0.42 * d, 0.8)
      ;(3 !== v.type && 1 !== v.type) || sweep(102, d, 0.049, p, 0, !0, 64, 0.45 * d)
    },
    get context() {
      return a
    },
    get output() {
      return comp
    },
    get playing() {
      return track?.name
    },
    get ready() {
      return !(!rain || !engine)
    },
  }
})()
