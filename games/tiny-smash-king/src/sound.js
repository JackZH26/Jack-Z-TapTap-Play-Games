import walk from '../assets/walk0.mp3'
import stroll from '../assets/walk1.mp3'
import calls from '../assets/call.mp3'
import cheer from '../assets/cheer.mp3'
import yip from '../assets/yip.mp3'
const samples = [calls, cheer, yip]
export class Sound {
  constructor(prefs) {
    this.prefs = prefs
    this.track = 0
    this.clips = []
    this.lastVoice = -9
    this.voiceIndex = 0
    this.bgm = new Audio()
    // Play runs in an opaque sandbox. Request CORS before assigning src so
    // MediaElementAudioSourceNode receives music from the Play asset origin.
    this.bgm.preload = 'none'
    this.bgm.volume = 0.29
    this.bgm.src = walk
    this.bgm.onended = () => {
      this.track = 1 - this.track
      this.bgm.src = this.track ? stroll : walk
      if (!this.paused && prefs.music) this.bgm.play().catch(() => {})
    }
  }
  start() {
    if (this.blocked) return
    if (!this.ctx) {
      const C = window.AudioContext || window.webkitAudioContext
      if (!C) return
      const a = (this.ctx = new C())
      this.out = a.createDynamicsCompressor()
      this.out.threshold.value = -13
      this.out.ratio.value = 7
      this.mix = a.createGain()
      this.mix.gain.value = 0.89
      this.out.connect(this.mix)
      this.mix.connect(a.destination)
      const buf = (this.noise = a.createBuffer(1, a.sampleRate * 0.48, a.sampleRate)),
        b = buf.getChannelData(0)
      for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1
      samples.forEach((url, i) => {
        const base = atob(url.split(',')[1])
        const bytes = Uint8Array.from(base, (c) => c.charCodeAt(0))
        a.decodeAudioData(bytes.buffer)
          .then((b) => (this.clips[i] = b))
          .catch(() => {})
      })
      this.music = a.createGain()
      this.music.gain.value = 0.73
      a.createMediaElementSource(this.bgm).connect(this.music)
      this.music.connect(a.destination)
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {})
    this.sync(false)
  }
  sync(stop) {
    stop = stop || !!this.blocked
    this.paused = stop
    if (stop || !this.prefs.music) this.bgm.pause()
    else if (this.ctx && this.bgm.paused) this.bgm.play().catch(() => {})
  }
  voice(type, a, b, seconds, volume, wait = 0) {
    if (!this.ctx || !this.prefs.fx || this.blocked || this.paused) return
    const ctx = this.ctx,
      at = ctx.currentTime + wait,
      g = ctx.createGain()
    let src, frequency
    if (type === 'air') {
      src = ctx.createBufferSource()
      src.buffer = this.noise
      const f = ctx.createBiquadFilter()
      f.type = 'bandpass'
      f.Q.value = 0.78
      src.connect(f)
      f.connect(g)
      frequency = f.frequency
    } else {
      src = ctx.createOscillator()
      src.type = type
      src.connect(g)
      frequency = src.frequency
    }
    frequency.setValueAtTime(a, at)
    frequency.exponentialRampToValueAtTime(b, at + seconds)
    g.gain.setValueAtTime(0.0001, at)
    g.gain.linearRampToValueAtTime(volume, at + Math.min(0.014, seconds * 0.1))
    g.gain.exponentialRampToValueAtTime(0.0001, at + seconds)
    g.connect(this.out)
    src.start(at)
    src.stop(at + seconds + 0.01)
  }
  call(style) {
    if (this.blocked || this.paused || !this.ctx || !this.prefs.fx) return
    const c = this.ctx,
      now = c.currentTime
    if (now - this.lastVoice < (style === 'cheer' ? 3.3 : 4.65)) return
    const [i, offset, len, gain] =
      style === 'cheer'
        ? [1, 0, 0.94, 0.174]
        : [
            [0, 0.68, 0.68, 0.206],
            [2, 0, 0.48, 0.205],
            [0, 0.001, 0.57, 0.18],
            [0, 1.54, 0.72, 0.166],
          ][this.voiceIndex % 4]
    if (!this.clips[i]) return
    if (style !== 'cheer') this.voiceIndex++
    this.lastVoice = now
    const src = c.createBufferSource(),
      g = c.createGain()
    src.buffer = this.clips[i]
    src.playbackRate.value = 1.05 + Math.random() * 0.12
    src.connect(g)
    g.connect(this.out)
    g.gain.setValueAtTime(gain * 0.41, now)
    g.gain.setTargetAtTime(0.0001, now + len * 0.75, 0.025)
    src.start(now, offset, len)
  }
  swing(k) {
    if (!this.voiceIndex || k === 4 || Math.random() < 0.17) this.call('strike')
    this.voice('air', 700 + k * 111, 196, 0.261, 0.248, 0.104)
    this.voice('sine', 241 + k * 16, 64, 0.135, 0.033, 0.14)
  }
  footstep(left, ground) {
    const pitch = (left ? 243 : 211) * (ground ? 0.78 : 1)
    this.voice('sine', pitch, 92, 0.092, 0.074)
    this.voice('air', ground ? 850 : 1460, 326, 0.066, 0.064, 0.006)
    this.voice('triangle', pitch * 2.4, pitch * 1.86, 0.045, 0.016, 0.015)
  }
  sprinkle(bounces) {
    // A handful of tiny pitched clinks represents the entire contact group.
    const size = Math.min(1, Math.sqrt(bounces) * 0.12)
    for (let i = 0; i < (bounces > 8 ? 3 : 1); i++) {
      const hz = 820 + Math.random() * 1190,
        wait = i * 0.022 + Math.random() * 0.009
      this.voice('sine', hz, hz * 0.79, 0.067, 0.026 + size * 0.007, wait)
      this.voice('air', hz * 1.65, 880, 0.034, 0.026, wait)
    }
  }
  turn(index) {
    this.voice('air', 390, 1550, 0.16, 0.098)
    this.voice('air', 1710, 310, 0.215, 0.084, 0.123)
    this.voice('sine', [523, 659, 784, 988, 784, 988, 1175][index % 7], 230, 0.114, 0.036, 0.037)
  }
  kindle() {
    this.voice('air', 180, 1260, 0.76, 0.095)
    this.voice('triangle', 170, 540, 0.65, 0.026)
  }
  ability(id) {
    const notes = {
      fire: [262, 392, 523, 1046],
      spin: [440, 659, 880],
      slam: [330, 494, 784, 1175],
      boomerang: [880, 660, 440, 660],
      dash: [523, 587, 659, 784, 880, 1046],
      stars: [1046, 1318, 1568, 2093],
      bolt: [494, 988, 698],
      rift: [392, 330, 262],
      hole: [932, 698, 466, 349, 233],
    }
    this.chime(notes[id], 0.067)
    this.voice('air', id === 'hole' ? 1500 : 318, id === 'hole' ? 112 : 1700, 0.38, 0.17)
  }
  accent(id, i) {
    if (id === 'bolt') {
      this.voice('sawtooth', 1280, 92, 0.089, 0.054)
      this.voice('air', 4500, 260, 0.166, 0.18)
    }
    if (id === 'stars') {
      this.voice('sine', 2000 + i * 150, 660, 0.153, 0.082)
      this.tick(0.061)
    }
    if (id === 'boomerang') this.voice('air', i ? 1600 : 370, i ? 230 : 1800, 0.39, 0.24)
    if (id === 'rift')
      for (let k = 0; k < 3; k++) {
        this.voice('triangle', 182 - k * 23, 51, 0.26, 0.32, k * 0.185)
        this.voice('air', 590 - k * 105, 74, 0.24, 0.33, k * 0.185)
        this.voice('sine', 102, 42, 0.29, 0.32, k * 0.185 + 0.042)
      }
    if (id === 'slam' || id === 'hole') {
      this.voice('sine', 159, 38, 0.42, 0.62)
      this.voice('air', 360, 84, 0.44, 0.44)
      if (id === 'hole') this.voice('triangle', 102, 880, 0.45, 0.118, 0.31)
    }
  }
  impact(strength, cascade, car) {
    this.voice('sine', strength ? 206 : 148, 43, 0.281, 0.66)
    this.voice('triangle', 442, 83, 0.101, 0.21)
    this.voice('air', 2870, 495, 0.105, 0.28)
    for (let i = 0; i < (strength ? 7 : 3); i++) this.tick(0.014 + i * 0.019)
    if (cascade) {
      this.call('cheer')
      this.voice('air', 191, 74, 0.41, 0.51, 0.23)
      this.voice('sine', 115, 45, 0.43, 0.38, 0.24)
      for (let j = 0; j < 9; j++) this.tick(0.39 + Math.random() * 0.88)
      if (cascade === 1) this.chime([523, 659, 784], 0.078, 0.49)
      // Count the weight of each falling roof with a low wooden knock.
      for (let j = 0; j < Math.min(3, cascade); j++) {
        this.voice('sine', 184 - j * 13, 57, 0.28, 0.52, 0.18 + j * 0.174)
        this.voice('triangle', 360 - j * 32, 138, 0.15, 0.19, 0.18 + j * 0.174)
      }
    }
    if (car)
      for (const at of cascade ? [0.62, 0.8] : [0.014, 0.19]) {
        this.voice('triangle', 385, 343, 0.123, 0.094, at)
        this.voice('triangle', 498, 442, 0.115, 0.074, at + 0.005)
      }
    if (this.music) {
      const t = this.ctx.currentTime,
        g = this.music.gain
      // Ease long volleys under the music. Leave the first hit full-bodied.
      this.volley = t - this.prevHit < 0.85 ? Math.min(1, this.volley + 0.32) : 0
      this.prevHit = t
      const mix = this.mix.gain
      mix.cancelScheduledValues(t)
      mix.setTargetAtTime(0.89 - this.volley * 0.36, t, 0.038)
      mix.setTargetAtTime(0.89, t + 0.68, 0.16)
      g.cancelScheduledValues(t)
      g.setTargetAtTime(0.597 + this.volley * 0.123, t, 0.021)
      g.setTargetAtTime(0.73, t + 0.16, 0.14)
    }
  }
  coda(best) {
    if (this.music) {
      const g = this.music.gain,
        t = this.ctx.currentTime
      g.cancelScheduledValues(t)
      g.setTargetAtTime(0.025, t, 0.064)
      g.setTargetAtTime(0.73, t + 0.82, 0.18)
    }
    const notes = best ? [523, 659, 784, 1046, 1318, 1568] : [784, 659, 523, 392, 523]
    this.chime(notes, 0.088)
    this.voice('triangle', 131, 131, 0.76, 0.23)
    this.voice('sine', best ? 1046 : 523, best ? 1046 : 523, 1.03, 0.18, 0.42)
  }
  tick(t) {
    const f = 650 + Math.random() * 1750
    this.voice('sine', f, f * 0.56, 0.072, 0.027, t)
    this.voice('air', f * 1.75, 830, 0.061, 0.024, t)
  }
  triple() {
    // Two warm descending brass notes under a sustained major chord.
    // Vehicle axles use two short, higher pitched horn notes instead.
    this.voice('triangle', 392, 294, 0.32, 0.2, 0.07)
    this.voice('triangle', 294, 196, 0.47, 0.2, 0.25)
    for (const n of [392, 494, 587, 784]) this.voice('sine', n, n, 0.8, 0.047, 0.58)
  }
  chime(notes, step = 0.105, start = 0) {
    notes.forEach((f, i) => this.voice('sine', f, f, 0.38, 0.12, start + i * step))
  }
}
