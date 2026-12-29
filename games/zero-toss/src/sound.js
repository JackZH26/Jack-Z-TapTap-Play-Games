const LOOP = 3840 / 132

export class Sound {
  constructor() {
    this.active = !0
    this.userMute = !1
    this.human = !0
    this.beat = -1
    this.position = 0
  }
  loadMusic() {
    if (this.load || this.buf || this.disposed || !this.ctx || !this.human) {
      return
    }
    const bytes = fetch('./packs/summer/tideline.mp3').then((r) => r.arrayBuffer())
    this.load = bytes
      .then((b) => this.ctx.decodeAudioData(b))
      .then((buf) => {
        if (!this.disposed) {
          this.buf = buf
          this.update()
        }
      })
      .catch(() => {
        this.load = null
      })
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
        this.music.gain.value = 0.45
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
      }
      this.loadMusic()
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
    if (on && this.buf && !this.source) {
      const src = this.ctx.createBufferSource()
      src.buffer = this.buf
      src.loop = !0
      src.loopEnd = Math.min(this.buf.duration, LOOP)
      src.connect(this.music)
      src.start(0, this.position % src.loopEnd)
      this.began = at - this.position
      this.source = src
    } else if (!on && this.source) {
      this.position = (at - this.began) % LOOP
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
  play(e, pan = 0) {
    const n = (a, b, c, g, t = 'sine', d = 0) => this.note(a, b, c, g, t, pan, d)
    switch (e) {
      case 'charge':
        n(294, 440, 0.16, 0.075, 'triangle')
        break

      case 'cancel':
        n(1250, 465, 0.1, 0.09, 'noise')
        break

      case 'full':
        n(659, 880, 0.07, 0.09, 'sine')
        break

      case 'throw':
        n(1800, 390, 0.2, 0.3, 'noise')
        n(380, 135, 0.08, 0.1)
        break

      case 'pass':
        n(950, 510, 0.13, 0.15, 'noise')
        break

      case 'dash':
        n(1150, 2850, 0.095, 0.17, 'noise')
        break

      case 'step':
        n(325, 155, 0.07, 0.085, 'noise')
        n(135, 89, 0.052, 0.045)
        break

      case 'skim':
        n(3900, 780, 0.13, 0.16, 'noise')
        break

      case 'reach':
        n(880, 630, 0.065, 0.065, 'noise')
        break

      case 'receive':
      case 'catch':
      case 'rescue':
        n(115, 62, 0.15, 0.38)
        n(1800, 890, 0.07, 0.3, 'noise')
        if ('rescue' === e) {
          n(587, 587, 0.12, 0.13, 'triangle', 0.07)
          n(784, 784, 0.18, 0.13, 'triangle', 0.17)
        }
        break

      case 'hit':
        n(165, 53, 0.19, 0.41)
        n(1460, 740, 0.12, 0.25, 'noise')
        break

      case 'ground':
        n(118, 68, 0.13, 0.14)
        break

      case 'turnover':
        n(393, 277, 0.17, 0.12, 'triangle')
        break

      case 'serve':
      case 'gold':
      case 'set':
      case 'match':
        n(587, 587, 0.13, 0.13, 'triangle')
        n(784, 784, 0.16, 0.16, 'triangle', 0.12)
        'match' === e && n(988, 1174, 0.26, 0.14, 'triangle', 0.25)
    }
    if (['hit', 'catch', 'rescue', 'throw'].includes(e) && this.ctx) {
      const t = this.ctx.currentTime
      this.music.gain.cancelScheduledValues(t)
      this.music.gain.setTargetAtTime(0.28, t, 0.018)
      this.music.gain.setTargetAtTime(0.45, t + 0.22, 0.065)
    }
  }
  pressure(s) {
    const beat = Math.floor(((132 * (this.source ? this.ctx.currentTime - this.began : s.t)) / 60) * 2)
    if (this.tone && this.phase !== s.phase) {
      this.phase = s.phase
      this.tone.frequency.setTargetAtTime('play' === s.phase ? 16500 : 1250, this.ctx.currentTime, 0.12)
    }
    beat !== this.beat &&
      'play' === s.phase &&
      s.clock < 10 &&
      this.note(5600, 3900, 0.042, beat % 2 ? 0.055 : 0.1, 'noise')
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
      this.out.disconnect()
      this.tone.disconnect()
      this.music.disconnect()
      this.shared || 'closed' === this.ctx.state || this.ctx.close().catch(() => {})
    }
  }
}
