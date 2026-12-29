export const TRACKS = {
  orchard: {
    name: '果园小步舞',
    bpm: 112,
    key: 60,
    instrument: 'mallet',
    chords: [0, 5, 3, 4, 0, 5, 1, 4, 3, 4, 0, 5, 1, 4, 0, 0],
    melody: [
      [0, 2, 4, 7, 4, 2, 0, -1],
      [2, 4, 5, 9, 7, 5, 4, -1],
      [4, 5, 7, 11, 9, 7, 5, 4],
      [2, -1, 4, 7, 6, 4, 2, -1],
      [7, 9, 7, 4, 5, 4, 2, 0],
      [5, 7, 9, 12, 11, 9, 7, -1],
      [4, 2, 1, 4, 5, 7, 5, 2],
      [4, 2, 0, -1, 0, -1, -1, -1],
    ],
  },
  camp: {
    name: '营地午后',
    bpm: 84,
    key: 65,
    instrument: 'pluck',
    chords: [0, 3, 5, 4, 0, 1, 3, 4, 5, 3, 0, 4, 1, 4, 0, 0],
    melody: [
      [0, -1, 4, 2, 0, -1, 7, -1],
      [5, -1, 4, 2, 4, -1, -1, -1],
      [7, -1, 9, 7, 4, -1, 2, -1],
      [2, 4, 5, -1, 4, 2, 0, -1],
      [4, -1, 7, 9, 7, -1, 4, -1],
      [5, 4, 2, -1, 0, -1, 2, -1],
      [2, -1, 5, 4, 2, -1, 0, -1],
      [4, 2, 0, -1, -1, -1, -1, -1],
    ],
  },
  crystal: {
    name: '晶洞星光',
    bpm: 96,
    key: 62,
    instrument: 'bell',
    chords: [5, 3, 0, 4, 5, 1, 3, 4, 0, 4, 5, 3, 1, 4, 5, 5],
    melody: [
      [9, -1, 7, 4, 5, -1, 4, -1],
      [5, 7, 9, -1, 12, 11, 9, -1],
      [7, -1, 4, 2, 0, -1, 2, 4],
      [6, -1, 7, 11, 9, -1, 7, -1],
      [9, 11, 12, 14, 12, -1, 9, -1],
      [7, -1, 5, 4, 2, -1, 4, -1],
      [5, 7, 9, -1, 7, 5, 4, 2],
      [4, -1, 2, -1, 0, -1, -1, -1],
    ],
  },
  boss: {
    name: '王庭大游行',
    bpm: 124,
    key: 60,
    instrument: 'brass',
    chords: [0, 0, 3, 4, 5, 3, 1, 4, 0, 5, 3, 4, 1, 4, 0, 0],
    melody: [
      [0, 0, 7, -1, 4, 4, 7, -1],
      [2, 2, 9, 7, 4, -1, 2, -1],
      [5, 5, 12, -1, 9, 7, 5, -1],
      [6, 7, 11, 9, 7, -1, 6, -1],
      [7, 9, 12, 14, 12, 9, 7, -1],
      [5, 7, 9, 12, 9, 7, 5, -1],
      [4, 5, 7, 9, 7, 5, 2, -1],
      [7, 6, 4, 2, 0, -1, 0, -1],
    ],
  },
}

const scale = [0, 2, 4, 5, 7, 9, 11]

const midi = (n) => 440 * 2 ** ((n - 69) / 12)

const degree = (d) => scale[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7)

export class AudioDirector {
  constructor(browserSession) {
    this.browserSession = browserSession
    this.ctx = null
    this.musicVolume = 0.55
    this.effectsVolume = 0.8
    this.track = 'orchard'
    this.voices = new Set()
    this.step = 0
    this.nextNote = 0
    this.playing = !1
    this.lastEffects = new Map()
    this.enabled = !0
    this.paused = !1
    this.disposed = !1
  }
  unlock() {
    try {
      if (!this.ctx) {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)()
        this.master = this.ctx.createGain()
        this.music = this.ctx.createGain()
        this.effects = this.ctx.createGain()
        this.compressor = this.ctx.createDynamicsCompressor()
        this.compressor.threshold.value = -16
        this.compressor.knee.value = 18
        this.compressor.ratio.value = 4
        this.compressor.attack.value = 0.005
        this.compressor.release.value = 0.15
        this.music.connect(this.master)
        this.effects.connect(this.master)
        this.master.connect(this.compressor)
        this.compressor.connect(this.ctx.destination)
        const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate)
        const a = buffer.getChannelData(0)
        let seed = 7331
        for (let i = 0; i < a.length; i++) {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
          a[i] = seed / 2147483648 - 1
        }
        this.noiseBuffer = buffer
      }
      'suspended' !== this.ctx.state || this.ctx.resume().catch(() => {})
      this.gate()
    } catch {}
  }
  get active() {
    return (
      !this.disposed && this.enabled && this.browserSession.active && !this.browserSession.muted && !this.paused
    )
  }
  get status() {
    return this.ctx ? this.ctx.state : 'none'
  }
  gate() {
    if (!this.ctx) {
      return
    }
    const now = this.ctx.currentTime
    this.master.gain.setTargetAtTime(this.active ? 0.6 : 0, now, 0.035)
    this.music.gain.setTargetAtTime(0.32 * this.musicVolume, now, 0.03)
    this.effects.gain.setTargetAtTime(0.6 * this.effectsVolume, now, 0.025)
    if (!this.active && this.playing) {
      for (const v of [...this.voices]) {
        try {
          v.stop()
        } catch {}
      }
      this.playing = !1
      this.nextNote = 0
    }
  }
  setTrack(name) {
    if (TRACKS[name] && name !== this.track) {
      this.track = name
      this.step = 0
      this.nextNote = 0
      if (this.ctx) {
        this.music.gain.cancelScheduledValues(this.ctx.currentTime)
        this.music.gain.setValueAtTime(0, this.ctx.currentTime)
        this.music.gain.linearRampToValueAtTime(0.32 * this.musicVolume, this.ctx.currentTime + 0.4)
      }
    }
  }
  voice(note, time, duration, volume, instrument = 'mallet', music = !0, pan = 0) {
    if (!this.ctx || !this.active || this.voices.size > 90) {
      return
    }
    const ctx = this.ctx,
      g = ctx.createGain(),
      o = ctx.createOscillator(),
      filter = ctx.createBiquadFilter(),
      panner = ctx.createStereoPanner?.()
    const f = midi(note)
    o.type = 'bass' === instrument ? 'triangle' : 'brass' === instrument ? 'sawtooth' : 'sine'
    o.frequency.setValueAtTime(f, time)
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime('brass' === instrument ? 1500 : 'bass' === instrument ? 700 : 5500, time)
    const attack = 'brass' === instrument ? 0.025 : 0.006,
      decay = 'bell' === instrument ? 0.9 : 'pluck' === instrument ? 0.4 : duration
    g.gain.setValueAtTime(0.0001, time)
    g.gain.exponentialRampToValueAtTime(Math.max(0.001, volume), time + attack)
    g.gain.exponentialRampToValueAtTime(0.0001, time + Math.max(attack + 0.02, decay))
    o.connect(filter)
    filter.connect(g)
    if (panner) {
      panner.pan.value = pan
      g.connect(panner)
      panner.connect(music ? this.music : this.effects)
    } else {
      g.connect(music ? this.music : this.effects)
    }
    o.start(time)
    o.stop(time + Math.max(duration, decay) + 0.02)
    this.voices.add(o)
    o.onended = () => {
      this.voices.delete(o)
      o.disconnect()
      filter.disconnect()
      g.disconnect()
      panner?.disconnect()
    }
    if ('bell' === instrument || 'mallet' === instrument) {
      const overtone = ctx.createOscillator(),
        gg = ctx.createGain()
      overtone.frequency.setValueAtTime(f * ('bell' === instrument ? 2.76 : 3.01), time)
      gg.gain.setValueAtTime(0.14 * volume, time)
      gg.gain.exponentialRampToValueAtTime(0.0001, time + 0.16)
      overtone.connect(gg)
      gg.connect(music ? this.music : this.effects)
      overtone.start(time)
      overtone.stop(time + 0.18)
      this.voices.add(overtone)
      overtone.onended = () => {
        this.voices.delete(overtone)
        overtone.disconnect()
        gg.disconnect()
      }
    }
  }
  noise(time, duration, volume, frequency = 900, music = !1) {
    if (!this.ctx || !this.active || this.voices.size > 90) {
      return
    }
    const source = this.ctx.createBufferSource(),
      f = this.ctx.createBiquadFilter(),
      g = this.ctx.createGain()
    source.buffer = this.noiseBuffer
    f.type = 'bandpass'
    f.frequency.value = frequency
    f.Q.value = 0.6
    g.gain.setValueAtTime(volume, time)
    g.gain.exponentialRampToValueAtTime(0.0001, time + duration)
    source.connect(f)
    f.connect(g)
    g.connect(music ? this.music : this.effects)
    source.start(time)
    source.stop(time + duration)
    this.voices.add(source)
    source.onended = () => {
      this.voices.delete(source)
      source.disconnect()
      f.disconnect()
      g.disconnect()
    }
  }
  update() {
    this.gate()
    if (!this.ctx || !this.active || 'running' !== this.ctx.state) {
      return
    }
    this.playing = !0
    const t = this.ctx.currentTime
    ;(!this.nextNote || this.nextNote < t - 0.4) && (this.nextNote = t + 0.04)
    const track = TRACKS[this.track],
      eighth = 30 / track.bpm
    let budget = 6
    while (this.nextNote < t + 0.12 && budget--) {
      const step = this.step++ % 128,
        bar = Math.floor(step / 8),
        beat = step % 8,
        root = track.chords[bar],
        mel = track.melody[bar % 8][beat]
      mel >= 0 &&
        this.voice(track.key + 12 + degree(mel), this.nextNote, 0.9 * eighth, 0.19, track.instrument, !0, 0.12)
      if (beat % 2 === 0) {
        this.voice(
          track.key - 12 + degree(root) + (4 === beat ? 7 : 0),
          this.nextNote,
          1.7 * eighth,
          0.18,
          'bass',
          !0,
          -0.15,
        )
        this.noise(this.nextNote, 0.055, 0.025, beat % 4 === 0 ? 240 : 2600, !0)
      }
      if (0 === beat || 4 === beat) {
        for (const d of [0, 2, 4]) {
          this.voice(
            track.key + degree(root + d),
            this.nextNote,
            3.5 * eighth,
            0.045,
            'pluck',
            !0,
            0.12 * d - 0.35,
          )
        }
      }
      beat % 2 === 1 && 'camp' !== this.track && this.noise(this.nextNote, 0.035, 0.016, 7000, !0)
      this.nextNote += eighth
    }
  }
  play(name, variant = 0) {
    if (!this.ctx || !this.active || this.effectsVolume <= 0) {
      return
    }
    const now = this.ctx.currentTime,
      last = this.lastEffects.get(name) || -10
    if (now - last < ('hit' === name ? 0.055 : 0.035)) {
      return
    }
    this.lastEffects.set(name, now)
    const note = (n, d = 0.14, v = 0.25, i = 'mallet', delay = 0) => this.voice(n, now + delay, d, v, i, !1)
    if ('melee' === name) {
      note(43, 0.09, 0.3, 'bass')
      this.noise(now, 0.07, 0.18, 500)
    } else if ('arrow' === name) {
      this.noise(now, 0.13, 0.1, 4400)
      note(83, 0.09, 0.09, 'pluck')
    } else if ('fire' === name) {
      this.noise(now, 0.28, 0.2, 700)
      note(38, 0.18, 0.14, 'brass')
    } else if ('thunder' === name) {
      this.noise(now, 0.13, 0.22, 2800)
      note(47, 0.17, 0.22, 'brass')
    } else if ('ice' === name) {
      note(92, 0.18, 0.2, 'bell')
      this.noise(now, 0.1, 0.08, 7600)
    } else if ('heal' === name) {
      ;[76, 83, 88].forEach((n, i) => note(n, 0.3, 0.14, 'bell', 0.06 * i))
    } else if ('hit' === name) {
      note(49 + (variant % 4), 0.06, 0.13, 'bass')
      this.noise(now, 0.035, 0.1, 1200)
    } else if ('coin' === name) {
      ;[86, 93].forEach((n, i) => note(n, 0.16, 0.17, 'bell', 0.05 * i))
    } else if ('spin' === name) {
      ;[60, 64, 67, 72].forEach((n, i) => note(n, 0.1, 0.13, 'pluck', 0.06 * i))
      this.noise(now, 0.16, 0.07, 2300)
    } else if ('slot' === name) {
      note(72 + 3 * variant, 0.06, 0.15, 'pluck')
    } else if ('merge' === name || 'recruit' === name || 'win' === name) {
      ;[60, 64, 67, 72, 79].forEach((n, i) => note(n, 0.3, 0.18, 'bell', 0.075 * i))
    } else if ('boss' === name) {
      ;[36, 43, 48].forEach((n, i) => note(n, 0.5, 0.2, 'brass', 0.09 * i))
      this.noise(now, 0.5, 0.18, 240)
    } else {
      'defeat' === name
        ? [67, 64, 60].forEach((n, i) => note(n, 0.3, 0.13, 'pluck', 0.14 * i))
        : 'error' === name
          ? note(52, 0.12, 0.16, 'pluck')
          : note(79, 0.06, 0.12, 'mallet')
    }
  }
  dispose() {
    this.disposed = !0
    this.gate()
    for (const node of [this.music, this.effects, this.master, this.compressor]) {
      node?.disconnect()
    }
    this.ctx?.close().catch(() => {})
  }
}
