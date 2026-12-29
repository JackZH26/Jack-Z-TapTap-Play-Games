import { routes, wind, clamp, instruments } from './rules.js'

const phrases = {
  ready: '四十二号太空港。装载系统就绪。',
  launch: '货台锁定，开始上行。',
  cloud: '进入云层，注意侧风。',
  orbit: '进入高空段，注意缆索振动。',
  tilt: '倾角超限，请调整配重。',
  brake: '制动余量耗尽。',
  align: '请保持水平，按住接驳。',
  lock: '接驳锁定，开始转运。',
  clear: '货物已入库。',
  welcome: '欢迎抵达，四十二号太空港。',
  passenger: '客舱已到站。',
  fail: '运输中止，保护系统已启动。',
  clamp: '夹具已锁定。',
}

export function portAudio() {
  let music,
    ambient,
    levels = {
      music: 100,
      effects: 100,
      voice: 100,
    }
  let ac,
    main,
    beds,
    fx,
    radio,
    noise,
    flightId,
    enabled = !1,
    disposed = !1,
    ever = !1,
    phase = '',
    speech = null,
    priority = 0,
    seq = 0
  let braking = !1,
    sliding = !1,
    catching = !1,
    clipping = !1,
    spent = !1,
    last = -1,
    lastShift = -1,
    lastAlarm = -10,
    lastTick = -1,
    holdUntil = -1,
    next = 0
  const clips = {},
    loops = {},
    keys = new Set(),
    oneshots = new Set()
  const names = [
    'land',
    'lock',
    ...Object.keys(phrases).map((id) => 'vo-' + id),
    'motor',
    'wind',
    'score',
    'station',
  ]
  const link = () => ac.currentTime
  function gain(dest, value = 1) {
    const g = ac.createGain()
    g.gain.value = value
    g.connect(dest)
    return g
  }
  function fade(p, v, sec = 0.06) {
    const t = link(),
      x = p.value
    p.cancelAndHoldAtTime ? p.cancelAndHoldAtTime(t) : p.cancelScheduledValues(t)
    p.setValueAtTime(x, t)
    p.linearRampToValueAtTime(v, t + sec)
  }
  function track(o) {
    oneshots.add(o)
    o.addEventListener('ended', () => oneshots.delete(o), {
      once: !0,
    })
    return o
  }
  function boot() {
    if (!ac && !disposed) {
      try {
        const Context = window.AudioContext || window.webkitAudioContext
        if (!Context) {
          disposed = !0
          return
        }
        ac = new Context({
          latencyHint: 'interactive',
        })
        const guard = ac.createDynamicsCompressor()
        guard.threshold.value = -9
        guard.knee.value = 7
        guard.ratio.value = 5
        guard.attack.value = 0.005
        guard.release.value = 0.21
        guard.connect(ac.destination)
        main = gain(guard, 0)
        beds = gain(main)
        fx = gain(main, levels.effects / 100)
        radio = gain(main, levels.voice / 100)
        music = gain(beds, levels.music / 100)
        ambient = gain(beds, levels.effects / 100)
        noise = ac.createBuffer(1, Math.ceil(1.5 * ac.sampleRate), ac.sampleRate)
        const field = noise.getChannelData(0)
        let u = 1729
        for (let j = 0; j < field.length; j++) {
          u = (Math.imul(1664525, u) + 1013904223) >>> 0
          field[j] = u / 2147483648 - 1
        }
        for (let name of ['score', 'station', 'motor', 'wind']) {
          let src = ac.createBufferSource(),
            vol = gain(['score', 'station'].includes(name) ? music : ambient, 0)
          src.loop = !0
          src.connect(vol)
          loops[name] = {
            src,
            vol,
            running: !1,
            target: 0,
            ready: !1,
          }
        }
      } catch (e) {
        console.warn('Audio unavailable', e.message)
        disposed = !0
        ac = null
      }
    }
  }
  function loadClip(name) {
    if (!enabled || disposed || clips[name]) {
      return
    }
    const file = name + '.mp3',
      asset = window.assets?.[file]
    const raw = fetch(asset || 'packs/' + file).then((r) => {
      if (!r.ok) {
        throw Error('Audio pack HTTP ' + r.status)
      }
      return r.arrayBuffer()
    })
    clips[name] = raw
      .then((buf) => ac.decodeAudioData(buf))
      .then((buf) => {
        const loop = loops[name]
        if (loop) {
          loop.src.buffer = buf
          loop.ready = !0
          if (enabled && loop.target > 0) {
            loop.src.start()
            loop.running = !0
          }
        }
        return buf
      })
      .catch((e) => {
        delete clips[name]
        'AbortError' !== e.name && console.warn('Audio', name, e.message)
        return null
      })
  }
  function layer(name, amount, fadeTime = 0.35, rate = 1) {
    const o = loops[name]
    if (amount > 0 && o.ready && !o.running) {
      o.src.start()
      o.running = !0
    }
    if (Math.abs(amount - o.target) > 0.001 || (0 === amount && 0 !== o.target)) {
      o.target = amount
      fade(o.vol.gain, amount, fadeTime)
    }
    if (o.rate !== rate) {
      o.rate = rate
      fade(o.src.playbackRate, rate, 0.19)
    }
  }
  function transient(type, hz, end, amp, duration, delay = 0, pan = 0, q = 1) {
    if (!enabled) {
      return
    }
    let src,
      t = link() + delay,
      isNoise = 'bandpass' === type || 'lowpass' === type
    const env = gain(fx, 0)
    if (pan && ac.createStereoPanner) {
      const p = ac.createStereoPanner()
      p.pan.value = pan
      env.disconnect()
      env.connect(p)
      p.connect(fx)
    }
    if (isNoise) {
      src = ac.createBufferSource()
      src.buffer = noise
      src.loop = !0
      const f = ac.createBiquadFilter()
      f.type = type
      f.frequency.value = hz
      f.frequency.setValueAtTime(hz, t)
      f.frequency.exponentialRampToValueAtTime(end, t + duration)
      f.Q.value = q
      src.connect(f)
      f.connect(env)
    } else {
      src = ac.createOscillator()
      src.type = type
      src.frequency.setValueAtTime(hz, t)
      src.frequency.exponentialRampToValueAtTime(end, t + duration)
      src.connect(env)
    }
    env.gain.setValueAtTime(0.0001, t)
    env.gain.exponentialRampToValueAtTime(amp, t + Math.min(0.014, 0.14 * duration))
    env.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    track(src)
    src.start(t)
    src.stop(t + duration + 0.02)
  }
  function clip(name, level = 1, rate = 1, delay = 0) {
    if (!enabled) {
      return
    }
    const generation = seq,
      at = link()
    clips[name]?.then((buf) => {
      if (!buf || !enabled || seq !== generation || link() - at > 0.4) {
        return
      }
      const player = ac.createBufferSource()
      player.buffer = buf
      player.playbackRate.value = rate
      player.connect(gain(fx, level))
      track(player)
      player.start(link() + delay)
    })
  }
  function cancelSpeech() {
    if (speech) {
      speech.onended = null
      try {
        speech.stop()
      } catch {}
    }
    speech = null
    priority = 0
    holdUntil = -1
    beds && fade(beds.gain, 1, 0.22)
  }
  function say(id, rank = 1) {
    if (!enabled || !levels.voice || !phrases[id]) {
      return
    }
    let now = link()
    if (now < holdUntil && rank <= priority) {
      return
    }
    cancelSpeech()
    priority = rank
    holdUntil = now + 1.7
    const source = (speech = ac.createBufferSource())
    clips['vo-' + id]?.then((buf) => {
      if (source !== speech || !enabled || !buf) {
        return
      }
      const t = link()
      holdUntil = t + buf.duration + 0.08
      fade(beds.gain, 0.33, 0.105)
      transient('sine', rank >= 4 ? 932 : 711, rank >= 4 ? 932 : 711, 0.039, 0.127, 0)
      transient('sine', rank >= 4 ? 1244 : 950, rank >= 4 ? 1244 : 950, 0.026, 0.154, 0.08)
      source.buffer = buf
      source.connect(gain(radio, 0.78))
      source.onended = () => {
        if (speech === source) {
          speech = null
          priority = 0
          holdUntil = -1
          fade(beds.gain, 1, 0.62)
        }
      }
      source.start(t + 0.174)
    })
  }
  function once(k, fn) {
    if (!keys.has(k)) {
      keys.add(k)
      fn()
    }
  }
  function hush() {
    seq++
    cancelSpeech()
    for (const src of oneshots) {
      try {
        src.stop()
      } catch {}
    }
    oneshots.clear()
  }
  function cue(kind, size = 0) {
    if (!enabled) {
      return
    }
    const t = link()
    switch (kind) {
      case 'item':
        clip('land', 0.68, 1.11 - 0.006 * size)
        transient('sine', 97 - 0.42 * size, 44, 0.102, 0.35)
        transient('bandpass', 2630, 890, 0.1, 0.18, 0.07, -0.17)
        transient('sine', 1230, 1150, 0.025, 0.13, 0.187, 0.22)
        break

      case 'remove':
        transient('bandpass', 1120, 4010, 0.058, 0.283)
        transient('sine', 813, 410, 0.03, 0.21, 0.07)
        break

      case 'press':
        if (t - lastTick < 0.066) {
          break
        }
        lastTick = t
        transient('triangle', 935, 720, 0.048, 0.081)
        transient('bandpass', 2590, 1870, 0.071, 0.043)
        break

      case 'reject':
        transient('triangle', 266, 162, 0.052, 0.205)
        transient('triangle', 266, 162, 0.04, 0.205, 0.175)
        break

      case 'launch':
        hush()
        clip('lock', 0.54, 0.87)
        transient('lowpass', 97, 401, 0.74, 1.9)
        transient('sine', 46, 89, 0.113, 1.86, 0.16)
        say('launch', 4)
        break

      case 'clamp':
        clip('lock', 0.39, 1.24)
        for (const dir of [-1, 1]) {
          transient('sine', 125, 60, 0.136, 0.23, 0.08 + 0.06 * dir, 0.57 * dir)
          transient('bandpass', 2020, 771, 0.2, 0.235, 0.13 + 0.07 * dir, 0.57 * dir)
        }
        say('clamp')
        break

      case 'dock':
        hush()
        clip('lock', 0.66, 0.96)
        for (const dir of [-1, 1]) {
          transient('sine', 85, 37, 0.18, 0.58, 0.09 + 0.065 * dir, 0.55 * dir)
        }
        say('lock', 5)
        break

      case 'fail':
        hush()
        transient('bandpass', 1400, 291, 0.23, 0.747)
        transient('triangle', 310, 97, 0.063, 0.86)
        say('fail', 5)
        break

      case 'skip':
        hush()
        transient('sine', 528, 528, 0.038, 0.34)
        transient('sine', 792, 792, 0.022, 0.57, 0.09)
        break

      case 'replay':
        keys.clear()
        cue('dock')
    }
  }
  function update(s, force = !1) {
    if (!enabled) {
      return
    }
    const t = link()
    if (!force && t - last < 0.045) {
      return
    }
    last = t
    const stage = 't' in s ? (!0 === s.ok ? 'port' : !1 === s.ok ? 'stop' : 'travel') : 'base'
    if (flightId !== s.attempt) {
      flightId = s.attempt
      keys.clear()
      braking = sliding = catching = spent = clipping = !1
      lastShift = lastAlarm = -10
      next = 0
    }
    if (phase !== stage) {
      'base' === stage && phase && hush()
      phase = stage
      layer('score', 'base' === stage ? 0.121 : 0, 'base' === stage ? 2.7 : 3.45)
      layer('station', 'port' === stage ? 0.122 : 0, 'port' === stage ? 4.8 : 1.6)
      if ('travel' !== stage) {
        layer('motor', 'base' === stage ? 0.055 : 0, 1.02, 0.62)
        layer('wind', 0, 1.48)
      }
    }
    if ('port' === stage) {
      const a = s.arrival || 0
      if (a >= 1) {
        for (let k of ['pick', 'lift', 'land', 'horizon']) {
          keys.add(k)
        }
        return
      }
      a > 0.2 &&
        once('pick', () => {
          cue('press')
          clip('land', 0.47, 1.23)
          transient('bandpass', 940, 481, 0.083, 0.42)
        })
      a > 0.22 &&
        once('lift', () => {
          transient('triangle', 156, 427, 0.048, 2.938)
          transient('sine', 62, 127, 0.067, 2.686)
          transient('bandpass', 498, 1722, 0.114, 2.25, 0.04, -0.21)
          for (let j = 0; j < 7; j++) {
            transient('bandpass', 1011, 287, 0.052, 0.115, 0.58 + 0.232 * j, 0.073 * j - 0.16)
          }
          transient('sine', 332, 92, 0.034, 0.62, 2.31)
        })
      a > 0.55 &&
        once('land', () => {
          clip('land', 0.95, 0.76)
          transient('sine', 107, 36, 0.12, 0.416)
          say(3 === s.r ? 'passenger' : 'clear', 4)
        })
      a > 0.79 &&
        once('horizon', () => {
          say('welcome', 2)
          transient('sine', 162, 219, 0.016, 2.44)
        })
      return
    }
    if ('travel' !== stage) {
      return
    }
    const k = s.t / routes[s.r][2],
      br = s.holding && s.brake > 0,
      m = instruments(s, s.angle)
    const motion = m.speed / 200
    layer('motor', 0.054 + 0.305 * motion, 0.18, 0.617 + 0.573 * motion)
    layer('wind', Math.max(0, 1 - 1.96 * k) * (0.18 + 0.035 * Math.abs(wind(s))), 0.29, 0.906 + 0.26 * motion)
    k > 0.123 &&
      once('cloud', () => {
        say('cloud', 2)
        transient('lowpass', 222, 70, 0.42, 1.55)
      })
    k > 0.525 && once('orbit', () => say('orbit', 2))
    const remain = routes[s.r][2] - s.t
    remain <= 5 && once('align', () => say('align', 4))
    if (0 === s.brake && !spent) {
      spent = !0
      say('brake', 2)
    }
    if (br !== braking) {
      braking = br
      transient('bandpass', br ? 3810 : 680, br ? 325 : 2250, br ? 0.19 : 0.106, br ? 0.73 : 0.39)
      transient('triangle', br ? 151 : 60, br ? 62 : 115, 0.065, 0.359, 0.02)
    }
    if (br && t >= next) {
      transient('bandpass', 293, 98, 0.12, 0.321, 0, 0, 2.1)
      next = t + 0.202
    }
    const moving = Math.abs(s.trim - s.target) > 0.025
    if (moving && !sliding && t - lastShift > 0.18) {
      transient('triangle', 225, 398, 0.023, 0.265, 0, 0.73 * s.target)
      lastShift = t
    }
    !moving && sliding && transient('bandpass', 1006, 286, 0.064, 0.108, 0, 0.69 * s.trim)
    sliding = moving
    if (s.danger > 0.24 && t - lastAlarm > 5.5) {
      lastAlarm = t
      remain > 5.25 && say('tilt', 3)
      transient('sine', 563, 417, 0.062, 0.32)
    }
    if (s.catching !== catching) {
      catching = s.catching
      catching && cue('press')
    }
    if (s.aligned > 0.41 && !clipping) {
      transient('sine', 880, 936, 0.03, 0.224)
      clipping = !0
    }
    s.aligned < 0.1 && (clipping = !1)
  }
  return {
    mix: function mix(s, on) {
      on && boot()
      if (ac) {
        if (on) {
          ;('suspended' !== ac.state && 'interrupted' !== ac.state) || ac.resume().catch(() => {})
          if (!enabled) {
            enabled = !0
            fade(main.gain, 0.91, 0.056)
            last = -1
            for (const name of names) {
              const pending = clips[name]
              pending
                ? pending.then((buf) => {
                    buf || loadClip(name)
                  })
                : loadClip(name)
            }
            if (!ever) {
              ever = !0
              't' in s || say('ready')
            }
          }
          update(s, !0)
        } else if (enabled) {
          hush()
          enabled = !1
          fade(main.gain, 0, 0.036)
        }
      }
    },
    cue,
    update,
    configure: function configure({ music: m, effects, voice }) {
      levels = {
        music: m,
        effects,
        voice,
      }
      if (music) {
        voice || cancelSpeech()
        for (const [node, v] of [
          [music, m],
          [ambient, effects],
          [fx, effects],
          [radio, voice],
        ]) {
          fade(node.gain, v / 100)
        }
      }
    },
    status: () => (ac ? ac.state : 'none'),
  }
}
