const sound = (() => {
  let ambience = {},
    clips = {},
    disposed = !1
  let a,
    master,
    comp,
    noise,
    drone,
    bell,
    pending,
    engine,
    rain,
    wind,
    tires,
    whine,
    pulse,
    braking = !1
  const sources = new Set()
  const lines = {
    sigh: ['fa', 1.16, 1.27, 0.45, 0.56, 1],
    gasp: ['fa', 0.002, 0.32, 0.43, 0.52, 1],
    groan: ['ma', 0.04, 1.52, 0.39, -0.46, 0.94],
    wheeze: ['ma', 2.07, 1.04, 0.45, -0.49, 0.97],
    cough: ['cough', 0, 0.635, 0.59, -0.51, 1],
  }
  let currentVoice
  function releaseSource(src) {
    sources.delete(src)
    src.onended = null
    src.disconnect()
    currentVoice?.[0] === src && (currentVoice = null)
  }
  function play(src, ...args) {
    src.start(...args)
    sources.add(src)
    src.onended = () => releaseSource(src)
  }
  function cutVoice() {
    if (!currentVoice) {
      return
    }
    let [src, vol] = currentVoice
    let t = a.currentTime
    vol.gain.cancelScheduledValues(t)
    vol.gain.setTargetAtTime(0, t, 0.015)
    src.stop(t + 0.08)
    currentVoice = null
  }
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
  function sweep(freq, duration, vol, pan = 0, delay = 0, tonal = !1, to = freq, attack = 0.012, Q = 1.2) {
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
    tonal ? play(src, t) : play(src, t, 2 * Math.random())
    src.stop(t + duration + 0.02)
  }
  async function decode(name, apply) {
    try {
      let data
      if (window.sounds) {
        const str = atob(window.sounds[name])
        let bytes = new Uint8Array(str.length)
        for (let i = 0; i < str.length; i++) {
          bytes[i] = str.charCodeAt(i)
        }
        data = bytes.buffer
      } else {
        data = await (await fetch(name + '.mp3')).arrayBuffer()
      }
      if (disposed) {
        return
      }
      const buffer = await a.decodeAudioData(data)
      disposed || apply(buffer)
    } catch (e) {
      disposed || report(e)
    }
  }
  function layer(buf, hz, pan, type = 'lowpass', offset = 0) {
    let src = a.createBufferSource(),
      g = gain(0, stereo(pan, master)),
      f = shaped(type, hz, 0.66)
    src.buffer = buf
    src.loop = !0
    src.connect(f)
    f.connect(g)
    play(src, 0, offset)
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
    play(src)
    return {
      src,
      g,
    }
  }
  function report(e) {
    console.error(e)
    console.warn(nightText.line('音频不可用'))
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
    for (let name of ['dusk', 'river']) {
      decode(name, (b) => (ambience[name] = layer(b, 5100, 0.24)))
    }
    for (let name of ['fa', 'ma', 'cough']) {
      decode(name, (b) => (clips[name] = b))
    }
    decode('engine0', (b) => (engine = layer(b, 1700, -0.06)))
    decode('rain0', (b) => (rain = layer(b, 7900, 0.05)))
    drone = tone(82, 'sine')
    bell = tone(164, 'sine')
  }
  return {
    cue: function cue(name) {
      const ping = (hz, length, g, delay = 0) => sweep(hz, length, g, 0.08, delay, !0, 0.985 * hz, 0.012)
      if ('pass' === name) {
        sweep(520, 0.76, 0.19, -0.84, 0, !1, 96, 0.27, 0.82)
        sweep(112, 0.7, 0.034, -0.6, 0, !0, 54, 0.25)
      }
      if ('scrapeCar' === name) {
        sweep(114, 0.42, 0.55, -0.63, 0, !1, 62)
        sweep(1430, 0.32, 0.16, -0.55, 0, !1, 346)
      }
      if ('bell' === name) {
        for (let k of [1, 1.51, 2.13]) {
          ping(830 * k, 1.06, 0.065 / k)
        }
      }
      if ('cup' === name) {
        ping(1172, 0.54, 0.065)
        ping(1930, 0.3, 0.033, 0.04)
      }
      if ('punch' === name || 'buckle' === name) {
        for (let d of [0, 0.093]) {
          sweep(1540, 0.16, 0.23, 0.79, d, !1, 560)
        }
      }
      if ('scrape' === name) {
        for (let i = 0; i < 3; i++) {
          sweep(326 + 76 * i, 1.4, 0.19, 0.72 * i - 0.72, 0.086 * i, !1, 116, 0.21)
        }
      }
      if ('dog' === name) {
        for (let i = 0; i < 4; i++) {
          sweep(452, 0.25, 0.31, 0.74 - 0.42 * i, 0.105 * i, !1, 120)
        }
      }
      if ('voice' === name) {
        for (let i = 0; i < 5; i++) {
          for (let k of [1, 3, 5, 9]) {
            sweep(
              [135, 150, 127, 121, 108][i] * k,
              0.34,
              0.052 / k,
              0.46 - 0.18 * i,
              0.212 * i,
              !0,
              122 * k,
              0.073,
            )
          }
        }
      }
    },
    status() {
      return a ? a.state : 'none'
    },
    dispose: function dispose() {
      if (!disposed) {
        disposed = !0
        clearTimeout(pending)
        for (const src of sources) {
          src.stop()
          releaseSource(src)
        }
        master?.disconnect()
        comp?.disconnect()
        a && a.close()
        a = master = comp = noise = wind = tires = pulse = whine = drone = bell = engine = rain = null
        ambience = {}
        clips = {}
      }
    },
    start: function start(s) {
      if (!disposed) {
        try {
          a || build()
          clearTimeout(pending)
          a.resume()
          master.gain.setTargetAtTime(0.91, a.currentTime, 0.045)
        } catch (e) {
          report(e)
        }
      }
    },
    update: function update(s) {
      if (!a || !master) {
        return
      }
      const t = a.currentTime,
        rpm = s.rpm / 1200,
        speed = s.v / 82
      const set = (p, v, tau = 0.11) => p.setTargetAtTime(v, t, tau)
      if (s.radio && s.staticAt < 0 && s.time >= (s.beatAt || 0)) {
        const note = [330, 392, 494, 440, 392, 330, 294, 247, 294, 330, 0, 247, 262, 294, 330, 0][
          (s.note || 0) % 16
        ]
        s.note = (s.note || 0) + 1
        s.beatAt = s.time + 0.447
        if (note) {
          sweep(note, 0.8, 0.075, 0.29, 0, !0, 0.998 * note, 0.027)
          sweep(2 * note, 0.41, 0.023, 0.31, 0, !0)
          s.note % 2 && sweep(note / 2, 1.18, 0.039, 0.21, 0.03, !0)
        }
      }
      if (s.staticAt > 0 && s.radio && s.time - s.staticAt < 5 && s.time >= (s.hiss || 0)) {
        s.hiss = s.time + 0.12
        sweep(1900, 0.39, gentle ? 0.085 : 0.19, 0.33, 0, !1, 850, 0.052, 0.56)
      }
      if (8 === s.n && trip(s) > 615 && 'ride' === s.phase && s.time >= (s.dinner || 0)) {
        s.dinner = s.time + 1.57
        for (let [f, p] of [
          [1690, -0.68],
          [1330, 0.74],
        ]) {
          sweep(f, 0.31, 0.024, p, p < 0 ? 0 : 0.19, !0, 0.995 * f)
        }
      }
      ambience.dusk && set(ambience.dusk.g.gain, 0 === s.n ? 0.14 * (1 - s.night) : 6 === s.n ? 0.079 : 0, 0.6)
      ambience.river && set(ambience.river.g.gain, [5, 8, 9].includes(s.n) ? 0.1 : 0, 0.8)
      if (engine) {
        set(engine.src.playbackRate, rpm, 0.065)
        set(engine.g.gain, s.locked ? 0.025 : s.braking ? 0.28 : 0.38 + 0.11 * speed)
        set(engine.f.frequency, 900 + 1100 * rpm)
      }
      set(pulse.src.frequency, s.rpm / 20, 0.04)
      set(pulse.g.gain, 0.044 + 0.024 * speed)
      set(whine.src.frequency, 180 + 380 * rpm, 0.08)
      set(whine.g.gain, s.braking ? 0.0008 : 0.0038 * speed)
      set(wind.g.gain, 0.184 * speed * speed)
      set(wind.f.frequency, 230 + 349 * speed)
      set(tires.g.gain, speed * (0.029 + 0.057 * s.wet + 0.006 * Math.abs(s.lat)))
      set(tires.f.frequency, 870 + 550 * speed + 880 * s.wet)
      rain && set(rain.g.gain, 0.26 * s.rain)
      let tension = s.night * (s.locked || s.staticAt > 0 || 8 === s.n ? 1 : 0.34)
      set(drone.g.gain, 0.054 * tension)
      set(bell.g.gain, 0.026 * tension)
      set(bell.src.frequency, 165.4 + 0.8 * sin(1.5 * s.time))
      !s.braking && braking && sweep(2830, 0.45, 0.095, 0.15, 0, !1, 1150, 0.033)
      braking = s.braking
    },
    voice: function voice(kind, scale = 1) {
      let [name, offset, len, v, pan, rate] = lines[kind]
      if (!audible() || !a || 'running' !== a.state || !clips[name]) {
        return
      }
      cutVoice()
      let t = a.currentTime,
        src = a.createBufferSource(),
        f = shaped('highpass', 'fa' === name ? 210 : 99, 0.71)
      let vol = gain(0, stereo(pan, master))
      currentVoice = [src, vol]
      src.buffer = clips[name]
      src.playbackRate.value = rate
      src.connect(f)
      f.connect(vol)
      vol.gain.setValueAtTime(0, t)
      vol.gain.linearRampToValueAtTime(v * scale, t + 0.023)
      vol.gain.setValueAtTime(v * scale, t + len / rate - 0.1)
      vol.gain.linearRampToValueAtTime(0, t + len / rate)
      play(src, t, offset, len)
    },
    cutVoice,
    sting() {
      sweep(92, 0.83, 0.18, 0, 0, !0, 42, 0.035)
      sweep(1340, 0.37, 0.26, 0.07, 0, !1, 190, 0.012)
    },
    pause() {
      if (a) {
        master.gain.setTargetAtTime(0, a.currentTime, 0.013)
        clearTimeout(pending)((pending = setTimeout(() => a.suspend(), 90)))
      }
    },
    order() {
      ;[740, 988, 740].forEach((f, i) => sweep(f, 0.32, 0.086, 0.3, 0.159 * i, !0))
    },
    door() {
      sweep(900, 0.43, 0.3, 0.8, 0, !1, 340)
      sweep(140, 0.47, 0.83, 0.7, 0.3, !1, 58)
      sweep(76, 0.4, 0.19, 0.6, 0.34, !0, 33)
    },
    knock() {
      for (let k of [0, 0.32, 0.75]) {
        sweep(216, 0.24, 0.89, -0.48, k, !1, 122)
        sweep(114, 0.22, 0.12, -0.6, k, !0, 82)
      }
    },
    horn() {
      for (let f of [146, 149, 220, 293]) {
        sweep(f, 4, f < 160 ? 0.047 : 0.024, -0.37, 0.1, !0, 0.989 * f, 0.64)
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
    get context() {
      return a
    },
    get output() {
      return comp
    },
    get ready() {
      return !!(rain && engine && clips.fa && clips.ma && clips.cough)
    },
  }
})()
