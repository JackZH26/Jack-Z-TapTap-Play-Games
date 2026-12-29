export class Sound {
  constructor() {
    this.active = !0
    this.userMute = !1
    this.human = !0
    this.beat = -1
    this.position = 0
    this.packJobs = new Map()
  }
  loadPacks(resuming = !1) {
    const canLoad = () => !this.disposed && this.ctx && this.human && this.active && !document.hidden
    if (!canLoad()) {
      return
    }
    const getBytes = (file) =>
      fetch('./packs/summer/' + file).then((r) => {
        if (!r.ok) {
          throw Error('Audio pack HTTP ' + r.status)
        }
        return r.arrayBuffer()
      })
    const load = (file, ready, install) => {
      const start = () => {
        if (!canLoad() || ready() || this.packJobs.has(file)) {
          return
        }
        const task = getBytes(file)
          .then((bytes) => this.ctx.decodeAudioData(bytes))
          .then((buffer) => {
            this.disposed || install(buffer)
          })
          .catch(() => {})
          .finally(() => this.packJobs.delete(file))
        this.packJobs.set(file, task)
      }
      const pending = this.packJobs.get(file)
      pending && resuming ? pending.then(start) : start()
    }
    load(
      'coast.mp3',
      () => this.sea,
      (buffer) => {
        this.sea = this.ctx.createBufferSource()
        this.sea.buffer = buffer
        this.sea.loop = !0
        this.tide = this.ctx.createGain()
        this.tide.gain.value = 0
        this.sea.connect(this.tide)
        this.tide.connect(this.out)
        this.sea.start()
        this.update()
      },
    )
    for (const [key, count] of Object.entries({
      voice: 6,
      ball: 6,
      shoe: 4,
      fans: 2,
      rim: 2,
      swish: 2,
    })) {
      for (let i = 0; i < count; i++) {
        const name = key + i
        load(
          name + '.mp3',
          () => this.fx[name],
          (buffer) => {
            this.fx[name] = buffer
          },
        )
      }
    }
    load(
      'groove.mp3',
      () => this.buf,
      (buffer) => {
        this.buf = buffer
        this.update()
      },
    )
  }
  connect(gesture = !1) {
    if (!this.disposed) {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext
        if (!gesture || !AC) {
          return
        }
        this.ctx = new AC()
        this.out = this.ctx.createGain()
        this.music = this.ctx.createGain()
        this.music.gain.value = 0.32
        this.tone = this.ctx.createBiquadFilter()
        this.tone.type = 'lowpass'
        this.tone.frequency.value = 16500
        this.music.connect(this.tone)
        this.tone.connect(this.out)
        this.out.connect(this.ctx.destination)
        this.out.gain.value = 0
        this.noise = this.ctx.createBuffer(1, 22050, 44100)
        const samples = this.noise.getChannelData(0)
        for (let i = 0; i < samples.length; i++) {
          samples[i] = 2 * Math.random() - 1
        }
        this.onState = () => this.update()
        this.ctx.addEventListener('statechange', this.onState)
        this.fx = {}
      }
      this.loadPacks()
      gesture && this.resumeContext()
      this.update()
    }
  }
  resumeContext() {
    this.shared ||
      ('suspended' !== this.ctx.state && 'interrupted' !== this.ctx.state) ||
      this.ctx
        .resume()
        .then(() => this.update())
        .catch(() => {})
  }
  update(restore = !1) {
    if (!this.ctx || this.disposed) {
      return
    }
    const at = this.ctx.currentTime
    const on = this.active && !this.userMute && !document.hidden
    restore && on && this.resumeContext()
    this.out.gain.setTargetAtTime(on ? 0.76 : 0, at, 0.015)
    this.tide?.gain.setTargetAtTime(on && !this.noFX ? 0.11 : 0, at, 0.15)
    if (on && !this.noMusic && this.buf && !this.source) {
      const src = this.ctx.createBufferSource()
      src.buffer = this.buf
      src.loop = !0
      src.loopEnd = Math.min(this.buf.duration, 76.8)
      src.connect(this.music)
      src.start(0, this.position % src.loopEnd)
      this.began = at - this.position
      this.source = src
    } else if ((!on || this.noMusic) && this.source) {
      this.position = (at - this.began) % 76.8
      this.source.stop()
      this.source.disconnect()
      this.source = null
    }
  }
  note(freq, to, duration, gain = 0.17, type = 'sine', pan = 0, delay = 0) {
    if (!this.ctx || 'running' !== this.ctx.state || !this.active || this.userMute) {
      return
    }
    const c = this.ctx,
      t = c.currentTime + delay,
      g = c.createGain(),
      o = 'noise' === type ? c.createBufferSource() : c.createOscillator()
    if ('noise' === type) {
      o.buffer = this.noise
      const f = c.createBiquadFilter()
      f.type = 'bandpass'
      f.frequency.setValueAtTime(freq, t)
      f.frequency.exponentialRampToValueAtTime(to, t + duration)
      f.Q.value = 0.8
      o.connect(f)
      f.connect(g)
      o.onended = () => {
        f.disconnect()
        g.disconnect()
        stereo?.disconnect()
      }
    } else {
      o.type = type
      o.frequency.setValueAtTime(freq, t)
      o.frequency.exponentialRampToValueAtTime(to, t + duration)
      o.connect(g)
      o.onended = () => {
        g.disconnect()
        stereo?.disconnect()
      }
    }
    g.gain.setValueAtTime(0.001, t)
    g.gain.exponentialRampToValueAtTime(gain, t + 0.009)
    g.gain.exponentialRampToValueAtTime(0.001, t + duration)
    const stereo = c.createStereoPanner?.()
    if (stereo) {
      stereo.pan.value = pan
      g.connect(stereo)
      stereo.connect(this.out)
    } else {
      g.connect(this.out)
    }
    o.start(t)
    o.stop(t + duration + 0.02)
  }
  sample(name, count, vol, pan, delay = 0) {
    const i = (this[name + 'Idx'] = ((this[name + 'Idx'] ?? -1) + 1) % (count || 1))
    const buf = this.fx?.[count ? name + i : name],
      c = this.ctx
    if (!buf || 'running' !== c.state) {
      return
    }
    const src = c.createBufferSource(),
      g = c.createGain(),
      p = c.createStereoPanner?.()
    src.buffer = buf
    src.playbackRate.value = 0.96 + ((this.pitch = (this.pitch || 0) + 1) % 5) * 0.022
    src.connect(g)
    if (p) {
      p.pan.value = pan
      g.connect(p)
      p.connect(this.out)
    } else {
      g.connect(this.out)
    }
    g.gain.value = vol
    src.start(c.currentTime + delay)
    src.onended = () => {
      src.disconnect()
      g.disconnect()
      p?.disconnect()
    }
  }
  play(e, pan = 0) {
    if (!this.active || !this.ctx || this.noFX || document.hidden) {
      return
    }
    const n = (f, to, d, v, w = 'sine', t = 0) => this.note(f, to, d, v, w, pan, t)
    switch (e.type) {
      case 'bounce':
        this.sample('ball', 6, 0.37, pan)
        n(146, 61, 0.105, 0.1)
        break

      case 'pass':
        n(1600, 410, 0.175, 0.122, 'noise')
        break

      case 'catch':
      case 'board':
        n(370, 80, 0.086, 0.19)
        n(1510, 670, 0.13, 0.12, 'noise')
        break

      case 'dash':
      case 'jump':
        this.sample('shoe', 4, 'dash' === e.type ? 0.29 : 0.15, pan)
        break

      case 'shoot':
        n(930, 3180, 0.12, 0.085, 'noise')
        break

      case 'rim':
        this.sample('rim', 2, 0.41, pan)
        n(456, 335, 0.21, 0.11, 'triangle')
        n(1310, 1305, 0.19, 0.042)
        break

      case 'glass':
        n(201, 95, 0.17, 0.23)
        n(810, 360, 0.18, 0.13, 'noise')
        break

      case 'steal':
      case 'block':
        n(262, 77, 0.13, 0.24)
        n(3100, 680, 0.14, 0.3, 'noise')
        this.sample('shoe', 4, 0.28, pan)
        break

      case 'whistle':
        n(1860, 2030, 0.14, 0.066)
        n(1980, 1900, 0.12, 0.052, 'sine', 0.046)
        break

      case 'basket':
        this.sample('swish', 2, 0.55, pan)
        this.sample('fans', 2, e.winner ? 0.45 : 0.27, pan, 0.11)
        this.sample('voice' + e.id, 0, 0.24, pan, 0.19)
        if ('dunk' === e.style) {
          this.sample('rim', 2, 0.56, pan)
          n(155, 43, 0.32, 0.32)
        }
        for (const [i, f] of (3 === e.points ? [523, 659, 784, 1047] : [587, 880]).entries()) {
          n(f, f, 0.19, 0.077, 'triangle', 0.11 + 0.084 * i)
        }
        break

      case 'end':
        for (const [i, f] of [392, 523, 659, 784, 1047].entries()) {
          n(f, f, 0.48, 0.083, 'triangle', 0.128 * i)
        }
        break

      case 'call':
      case 'pick':
        n(730, 900, 0.09, 0.046, 'triangle')
    }
    if (['basket', 'block', 'rim'].includes(e.type) && !this.noMusic) {
      const t = this.ctx.currentTime
      this.music.gain.cancelScheduledValues(t)
      this.music.gain.setTargetAtTime(0.155, t, 0.02)
      this.music.gain.setTargetAtTime(0.32, t + 0.34, 0.09)
    }
  }
  pressure(s) {
    const beat = Math.floor(((100 * (this.source ? this.ctx.currentTime - this.began : s.t)) / 60) * 2)
    !this.noFX &&
      beat !== this.beat &&
      'play' === s.phase &&
      (s.clock < 4 || (s.time < 20 && Math.abs(s.score[0] - s.score[1]) <= 3)) &&
      this.note(beat % 2 ? 4200 : 135, beat % 2 ? 2800 : 62, 0.069, 0.085, beat % 2 ? 'noise' : 'sine')
    this.beat = beat
  }
  dispose() {
    this.disposed = !0
    if (this.ctx) {
      this.ctx.removeEventListener('statechange', this.onState)
      if (this.source) {
        this.source.stop()
        this.source.disconnect()
      }
      this.sea?.stop()
      this.sea?.disconnect()
      this.tide?.disconnect()
      this.out.disconnect()
      this.tone.disconnect()
      this.music.disconnect()
      this.shared || 'closed' === this.ctx.state || this.ctx.close().catch(() => {})
    }
  }
}
