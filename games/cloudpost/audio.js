export class CloudAudio {
  constructor(settings) {
    this.settings = settings
    this.ctx = null
    this.nodes = new Set()
    this.active = !1
    this.muted = !1
    this.last = new Map()
    this.next = 0
    this.beat = 0
  }
  ensure(gesture = !1) {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext
      if (!AC) {
        return
      }
      this.ctx = new AC()
      this.out = this.ctx.createGain()
      this.music = this.ctx.createGain()
      this.effects = this.ctx.createGain()
      const limiter = this.ctx.createDynamicsCompressor()
      limiter.threshold.value = -10
      limiter.ratio.value = 10
      limiter.attack.value = 0.003
      limiter.release.value = 0.15
      this.music.connect(this.out)
      this.effects.connect(this.out)
      this.out.connect(limiter)
      limiter.connect(this.ctx.destination)
      this.noise = this.ctx.createBuffer(1, Math.ceil(0.4 * this.ctx.sampleRate), this.ctx.sampleRate)
      const d = this.noise.getChannelData(0)
      for (let i = 0; i < d.length; i++) {
        d[i] = 2 * Math.random() - 1
      }
    }
    gesture && 'suspended' === this.ctx.state && this.ctx.resume().catch(() => {})
    this.mix()
  }
  mix() {
    if (!this.ctx) {
      return
    }
    const t = this.ctx.currentTime
    this.music.gain.setTargetAtTime(this.uiOnly ? 0 : 0.27 * this.settings.music, t, 0.025)
    this.effects.gain.setTargetAtTime(0.5 * this.settings.sound, t, 0.025)
    this.out.gain.setTargetAtTime(this.active && !this.muted ? 0.65 : 0, t, 0.015)
  }
  track(s, cleanup) {
    this.nodes.add(s)
    s.onended = () => {
      this.nodes.delete(s)
      s.disconnect()
      cleanup()
    }
  }
  tone(f, delay = 0, duration = 0.2, volume = 0.1, type = 'sine', music = !1) {
    if (
      !this.ctx ||
      'running' !== this.ctx.state ||
      !this.active ||
      this.muted ||
      (music && this.uiOnly) ||
      this.nodes.size >= 12
    ) {
      return
    }
    const t = this.ctx.currentTime + delay,
      o = this.ctx.createOscillator(),
      g = this.ctx.createGain()
    o.isMusic = music
    o.type = type
    o.frequency.value = f
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(volume, t + 0.008)
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    o.connect(g)
    g.connect(music ? this.music : this.effects)
    this.track(o, () => g.disconnect())
    o.start(t)
    o.stop(t + duration + 0.02)
  }
  brush(duration = 0.15, frequency = 700, volume = 0.07) {
    if (!this.ctx || 'running' !== this.ctx.state || !this.active || this.muted || this.nodes.size >= 12) {
      return
    }
    const t = this.ctx.currentTime,
      s = this.ctx.createBufferSource(),
      f = this.ctx.createBiquadFilter(),
      g = this.ctx.createGain()
    s.buffer = this.noise
    f.type = 'bandpass'
    f.frequency.value = frequency
    f.Q.value = 0.7
    g.gain.setValueAtTime(volume, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    s.connect(f)
    f.connect(g)
    g.connect(this.effects)
    this.track(s, () => {
      f.disconnect()
      g.disconnect()
    })
    s.start(t)
    s.stop(t + duration)
  }
  cue(name, value = 0) {
    if (!this.ctx) {
      return
    }
    const now = this.ctx.currentTime,
      cooldown = 'pass' === name ? 3 : 'bump' === name ? 0.25 : 0.08
    if (!(now - (this.last.get(name) ?? -99) < cooldown)) {
      this.last.set(name, now)
      if ('takeoff' === name) {
        this.brush(0.18, 1250, 0.07)
        this.tone(493.88, 0.04, 0.2, 0.08)
      } else if ('land' === name) {
        this.brush(0.12, 500, 0.11)
        this.tone(196, 0, 0.12, 0.1, 'triangle')
        this.tone(783.99, 0.06, 0.2, 0.08)
      } else if ('bump' === name) {
        this.brush(0.1, 450, 0.06)
      } else if ('pass' === name) {
        this.tone(783.99, 0, 0.12, 0.06)
        this.tone(987.77, 0.13, 0.14, 0.06)
      } else if ('finish' === name) {
        this.brush(0.16, 550, 0.1)
        ;[392, 493.88, 587.33, 783.99]
          .slice(0, 1 === value ? 4 : 3)
          .forEach((f, i) => this.tone(f, 0.12 * i, 0.55, 0.1))
      } else if ('fall' === name || 'dnf' === name) {
        this.brush(0.35, 350, 0.09)
        this.tone(293.66, 0, 0.2, 0.09)
        this.tone(196, 0.18, 0.4, 0.08)
      } else if ('count' === name) {
        this.tone(0 === value ? 783.99 : 392, 0, 0.12, 0.09, 'triangle')
      } else if ('equip' === name) {
        this.brush(0.12, 800, 0.06)
        this.tone(587.33, 0.08, 0.2, 0.08)
      } else {
        this.tone('back' === name ? 392 : 587.33, 0, 0.08, 0.06, 'triangle')
      }
      if (['takeoff', 'land', 'finish', 'fall', 'dnf'].includes(name) && !this.uiOnly) {
        this.music.gain.cancelScheduledValues(now)
        this.music.gain.setValueAtTime(0.16 * this.settings.music, now)
        this.music.gain.linearRampToValueAtTime(0.27 * this.settings.music, now + 0.35)
      }
    }
  }
  motion(mode) {
    if (
      !this.ctx ||
      'running' !== this.ctx.state ||
      !this.active ||
      this.uiOnly ||
      this.muted ||
      'idle' === mode
    ) {
      if (this.bed) {
        try {
          this.bed.stop()
        } catch {}
        this.bed = null
      }
      return
    }
    if (!this.bed) {
      const s = this.ctx.createBufferSource(),
        f = this.ctx.createBiquadFilter(),
        g = this.ctx.createGain()
      s.buffer = this.noise
      s.loop = !0
      s.isMusic = !0
      f.type = 'bandpass'
      f.Q.value = 0.5
      s.connect(f)
      f.connect(g)
      g.connect(this.effects)
      this.bed = s
      this.bedFilter = f
      this.bedGain = g
      this.track(s, () => {
        this.bed === s && (this.bed = null)
        f.disconnect()
        g.disconnect()
      })
      s.start()
    }
    const t = this.ctx.currentTime
    this.bedFilter.frequency.setTargetAtTime('air' === mode ? 950 : 380, t, 0.06)
    this.bedGain.gain.setTargetAtTime('air' === mode ? 0.018 : 0.025, t, 0.06)
  }
  update(theme = 0) {
    if (!this.ctx || !this.active || this.muted || 'running' !== this.ctx.state || !this.settings.music) {
      return
    }
    const now = this.ctx.currentTime
    this.next < now - 0.1 && (this.next = now + 0.04)
    if (this.next > now + 0.12) {
      return
    }
    const b = this.beat++ % 64,
      note = [0, 4, 7, 4, 2, -1, 4, -1, 2, 5, 9, 7, 4, -1, 2, -1][b % 16],
      delay = Math.max(0, this.next - now)
    note >= 0 && this.tone(392 * 2 ** (note / 12), delay, 0.42, 0.07, 2 === theme ? 'sine' : 'triangle', !0)
    b % 4 === 0 && this.tone(196 * (b % 16 >= 8 ? 1.333 : 1), delay, 1, 0.07, 'sine', !0)
    this.next += 60 / 112
  }
  setActive(on, uiOnly = !1) {
    this.active = !!on
    this.uiOnly = uiOnly
    for (const s of this.nodes) {
      if (!on || (uiOnly && s.isMusic)) {
        try {
          s.stop()
        } catch {}
      }
    }
    if (!on || uiOnly) {
      this.next = 0
      this.bed = null
    }
    this.mix()
  }
  state() {
    return this.ctx ? this.ctx.state : 'none'
  }
}
