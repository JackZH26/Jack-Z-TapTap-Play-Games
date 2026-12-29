import meow from '../assets/meow.mp3'
import car from '../assets/car.mp3'
import truck from '../assets/truck.mp3'
import { clamp, frontAt, lateralAt } from './route.js'

export class Sound {
  constructor(muted) {
    this.muted = muted
    this.passing = new Map()
    this.buffers = {}
    this.nextStep = 0
  }
  async unlock() {
    const Context = window.AudioContext || window.webkitAudioContext
    if (!Context || this.muted) return
    if (this.ctx) {
      if (this.ctx.state !== 'running') await this.ctx.resume().catch(() => {})
      return
    }
    const ctx = (this.ctx = new Context())
    this.mix = ctx.createGain()
    this.mix.gain.value = 0.71
    const limiter = ctx.createDynamicsCompressor()
    this.mix.connect(limiter).connect(ctx.destination)
    this.traffic = ctx.createGain()
    this.traffic.connect(this.mix)
    this.snow = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
    const noise = this.snow.getChannelData(0)
    for (let i = 0; i < noise.length; i++) noise[i] = Math.random() * 2 - 1
    this.wind = this.continuous(this.snow, 540, 0.03, this.traffic)
    this.rain = this.continuous(this.snow, 3450, 0.022, this.traffic)
    this.traffic.gain.value = 0
    const ready = ctx.resume().catch(() => {})
    await Promise.all(
      Object.entries({ meow, car, truck }).map(async ([type, src]) => {
        try {
          const bytes = await (await fetch(src)).arrayBuffer()
          this.buffers[type] = await ctx.decodeAudioData(bytes)
        } catch {
          /* The procedural tyre and paw sounds still work without MP3. */
        }
      }),
    )
    await ready
    if (!this.muted && this.playing) this.call()
  }
  continuous(buffer, frequency, level, target) {
    const c = this.ctx
    const src = c.createBufferSource(),
      filter = c.createBiquadFilter(),
      gain = c.createGain()
    src.buffer = buffer
    src.loop = true
    filter.type = 'bandpass'
    filter.Q.value = 0.73
    filter.frequency.value = frequency
    gain.gain.value = level
    src.connect(filter).connect(gain).connect(target)
    src.start(0)
    return { src, gain, filter }
  }
  play() {
    this.playing = true
    this.nextStep = 0
    this.clear()
    if (!this.ctx) return
    this.traffic.gain.setTargetAtTime(0.82, this.ctx.currentTime, 0.088)
    this.call()
  }
  call() {
    if (!this.buffers.meow || this.muted) return
    const src = this.ctx.createBufferSource(),
      v = this.ctx.createGain()
    src.buffer = this.buffers.meow
    src.playbackRate.value = 0.92 + Math.random() * 0.17
    v.gain.value = 0.36
    src.connect(v).connect(this.mix)
    src.start()
  }
  clear() {
    for (const v of this.passing.values()) {
      v.gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.023)
      v.src.stop(this.ctx.currentTime + 0.16)
    }
    this.passing.clear()
  }
  mute(value) {
    this.muted = value
    if (this.ctx) this.mix.gain.setTargetAtTime(value ? 0 : 0.71, this.ctx.currentTime, 0.017)
    if (!value) this.unlock()
  }
  pause() {
    if (this.ctx) this.ctx.suspend().catch(() => {})
  }
  burst(from, to, amount, duration, when = 0, type = 'noise', target = this.mix) {
    if (!this.ctx || this.muted) return
    const c = this.ctx,
      at = c.currentTime + when
    const env = c.createGain()
    let src, pitch
    if (type === 'noise') {
      const filter = c.createBiquadFilter()
      src = c.createBufferSource()
      src.buffer = this.snow
      src.loop = true
      filter.type = 'bandpass'
      filter.Q.value = 0.81
      src.connect(filter).connect(env)
      pitch = filter.frequency
    } else {
      src = c.createOscillator()
      src.type = type
      src.connect(env)
      pitch = src.frequency
    }
    pitch.setValueAtTime(from, at)
    pitch.exponentialRampToValueAtTime(to, at + duration)
    env.gain.setValueAtTime(0.0001, at)
    env.gain.exponentialRampToValueAtTime(amount, at + Math.min(0.035, duration * 0.16))
    env.gain.exponentialRampToValueAtTime(0.0001, at + duration)
    env.connect(target)
    src.start(at)
    src.stop(at + duration + 0.04)
  }
  steer() {
    this.burst(870, 3680, 0.094, 0.29)
  }
  pass({ twin, late }) {
    this.burst(3227, 1090, twin ? 0.18 : late ? 0.13 : 0.077, twin ? 0.51 : 0.28)
    if (twin || late) this.burst(276, 88, 0.092, 0.218, 0.065, 'sine')
  }
  rescue(event) {
    // Trigger against the animation clock, so pause and resume do not play
    // a door slam or a meow while the picture is still.
    if (event === 'rescue') {
      this.home()
      this.burst(1280, 138, 0.25, 1.55)
      this.burst(181, 59, 0.088, 1.62, 0, 'sine')
      this.burst(1870, 682, 0.058, 0.68, 0.68)
    } else if (event === 'doorOpen') {
      this.burst(1207, 493, 0.134, 0.133)
      this.burst(494, 216, 0.117, 0.16, 0.083)
    } else if (event === 'pickedUp') {
      this.call()
      this.burst(1860, 384, 0.064, 0.58)
    } else if (event === 'doorClose') {
      this.burst(1104, 173, 0.221, 0.14)
      this.burst(150, 47, 0.227, 0.29, 0.04, 'sine')
      this.burst(89, 146, 0.024, 1.24, 0.19, 'sine')
    }
  }
  finish() {
    this.playing = false
    if (!this.ctx) return
    this.clear()
    this.traffic.gain.setTargetAtTime(0, this.ctx.currentTime, 0.117)
    this.burst(167, 36, 0.273, 0.31, 0, 'sine')
    this.burst(580, 103, 0.31, 0.25)
    this.burst(319, 6315, 0.099, 2.37, 0.17)
    for (const f of [974, 2028, 2972, 4128]) this.burst(f, f * 1.023, 0.034, 2.04, 0.452, 'sine')
    for (const delay of [0.67, 1.27, 1.9, 2.5]) this.burst(2190, 497, 0.088, 0.58, delay)
  }
  home() {
    this.playing = false
    this.clear()
    if (this.ctx) this.traffic.gain.setTargetAtTime(0, this.ctx.currentTime, 0.058)
  }
  update(g) {
    const ctx = this.ctx
    if (!ctx || this.muted || g.scene !== 'run') return
    const time = ctx.currentTime
    if (this.traffic.gain.value < 0.001) this.traffic.gain.setTargetAtTime(0.82, time, 0.09)
    this.wind.gain.gain.setTargetAtTime(0.038 + Math.abs(g.dx) * 0.005, time, 0.049)
    if (g.t >= this.nextStep) {
      this.nextStep = g.t + 0.143
      this.burst(1050, 271, 0.094, 0.09, 0, 'noise', this.traffic)
      this.burst(285, 100, 0.049, 0.081, 0.011, 'sine', this.traffic)
    }
    for (const c of g.course.traffic) {
      const f = frontAt(c, g.t)
      if (f > 59 || f < -c.len - 13) continue
      const dx = lateralAt(c, f) - g.x
      const heavy = c.len > 6
      let v = this.passing.get(c.id)
      if (!v) {
        const pan = ctx.createStereoPanner()
        pan.connect(this.traffic)
        v = this.continuous(this.buffers[heavy ? 'truck' : 'car'] || this.snow, heavy ? 286 : 863, 0, pan)
        v.pan = pan
        v.src.playbackRate.value = heavy ? 1.17 : 0.917
        this.passing.set(c.id, v)
      }
      const behind = f < -c.len
      const dist = Math.hypot(dx, Math.max(0, behind ? -f - c.len : f))
      const close = 1 / (1 + 0.157 * dist + 0.023 * dist * dist)
      const level = (c.len > 6 ? 0.87 : 1.18) * close * (behind ? 0.5 : 1)
      v.gain.gain.setTargetAtTime(level, time, 0.034)
      v.pan.pan.setTargetAtTime(clamp(dx / (Math.abs(f) * 0.22 + 1.91), -0.97, 0.97), time, 0.045)
      v.src.playbackRate.setTargetAtTime((heavy ? 1.25 : 1.12) * (f < 0 ? 0.763 : 1), time, 0.052)
      v.filter.frequency.setTargetAtTime((heavy ? 160 : 345) + close * 630, time, 0.066)
      v.last = g.t
    }
    for (const [id, v] of this.passing) {
      if (g.t - v.last < 0.13) continue
      v.gain.gain.setTargetAtTime(0, time, 0.03)
      v.src.stop(time + 0.19)
      this.passing.delete(id)
    }
  }
}
