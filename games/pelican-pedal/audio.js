const MUSIC_URL = new URL('./music/sea-breeze.mp3', import.meta.url)

export class Sound {
  constructor() {
    this.ctx = null
    this.out = null
    this.shared = !1
    this.muted = !1
    this.active = !1
    this.enabled = !0
    this.musicBuffer = null
    this.musicLoading = null
    this.musicVoice = null
    this.musicOffset = 0
    this.musicError = !1
    this.musicRetryAt = 0
  }
  ensure(gesture = !1) {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext
        if (!gesture) {
          return
        }
        if (!AC) {
          return
        }
        this.ctx = new AC()
        this.out = this.ctx.createGain()
        this.out.gain.value = 0
        this.out.connect(this.ctx.destination)
      }
      gesture && this.musicError && performance.now() >= this.musicRetryAt && (this.musicError = !1)
      this.sync()
      gesture && !this.shared && 'running' !== this.ctx.state && this.ctx.resume().catch(() => {})
    } catch {}
  }
  sync() {
    if (!this.ctx) {
      return
    }
    const on = this.active && !this.muted && this.enabled
    this.out.gain.setTargetAtTime(on ? 0.23 : 0, this.ctx.currentTime, 0.02)
    on
      ? this.musicBuffer
        ? this.startMusic()
        : this.musicLoading || this.musicError || this.loadMusic()
      : this.stopMusic()
  }
  loadMusic() {
    this.musicLoading = fetch(MUSIC_URL)
      .then((r) => {
        if (!r.ok) {
          throw new Error('Music unavailable')
        }
        return r.arrayBuffer()
      })
      .then((data) => this.ctx.decodeAudioData(data))
      .then((buffer) => {
        this.musicBuffer = buffer
        this.musicError = !1
      })
      .catch(() => {
        this.musicError = !0
        this.musicRetryAt = performance.now() + 10000
      })
      .finally(() => {
        this.musicLoading = null
        this.sync()
      })
  }
  get musicDuration() {
    return this.musicBuffer ? Math.min(80, this.musicBuffer.duration) : 0
  }
  get musicPosition() {
    const v = this.musicVoice
    return this.musicDuration
      ? (this.musicOffset + (v ? this.ctx.currentTime - v.started : 0)) % this.musicDuration
      : 0
  }
  startMusic() {
    if (this.musicVoice || !this.musicDuration) {
      return
    }
    const c = this.ctx,
      node = c.createBufferSource(),
      gain = c.createGain(),
      now = c.currentTime
    node.buffer = this.musicBuffer
    node.loop = !0
    node.loopStart = 0
    node.loopEnd = this.musicDuration
    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(1.2, now + 0.18)
    node.connect(gain)
    gain.connect(this.out)
    node.onended = () => {
      node.disconnect()
      gain.disconnect()
    }
    node.start(now, this.musicOffset)
    this.musicVoice = {
      node,
      gain,
      started: now,
    }
  }
  stopMusic() {
    const v = this.musicVoice
    if (!v) {
      return
    }
    this.musicOffset = this.musicPosition
    this.musicVoice = null
    const now = this.ctx.currentTime
    v.gain.gain.cancelScheduledValues(now)
    v.gain.gain.setTargetAtTime(0, now, 0.008)
    v.node.stop(now + 0.05)
  }
  get musicState() {
    return {
      status: this.musicError
        ? 'unavailable'
        : this.musicLoading
          ? 'loading'
          : this.musicVoice
            ? 'playing'
            : this.musicBuffer
              ? 'paused'
              : 'idle',
      position: this.musicPosition,
      duration: this.musicDuration,
      loop: !!this.musicVoice?.node.loop,
    }
  }
  get state() {
    return this.ctx ? this.ctx.state : 'none'
  }
  tone(freq, dur = 0.12, volume = 0.2, type = 'sine', end = freq) {
    if (!this.ctx || !this.active || this.muted || !this.enabled || 'running' !== this.ctx.state) {
      return
    }
    const c = this.ctx,
      t = c.currentTime,
      o = c.createOscillator(),
      g = c.createGain()
    o.type = type
    o.frequency.setValueAtTime(freq, t)
    o.frequency.exponentialRampToValueAtTime(end, t + dur)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(volume, t + 0.008)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    o.connect(g)
    g.connect(this.out)
    o.start(t)
    o.stop(t + dur + 0.02)
    o.onended = () => {
      o.disconnect()
      g.disconnect()
    }
  }
  flap() {
    this.tone(220, 0.09, 0.09, 'triangle', 90)
  }
  pass() {
    this.tone(880, 0.16, 0.28)
    this.tone(1320, 0.2, 0.08)
  }
  crash() {
    this.tone(160, 0.24, 0.4, 'triangle', 65)
  }
  bell() {
    this.tone(1174, 0.3, 0.22)
    this.tone(1760, 0.2, 0.1)
  }
}
