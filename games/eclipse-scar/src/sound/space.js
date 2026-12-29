import { clamp } from '../game/dungeon.js'

// Long stone aisles, open water and a vault need very different decay.
// Per room: late return, first reflections, high cut and ceiling height.
const halls = [
  null,
  [0.14, 0.064, 3480, 8],
  [0.29, 0.131, 3730, 7],
  [0.32, 0.137, 4370, 11],
  [0.46, 0.139, 6260, 18],
  [0.094, 0.042, 4300, 10],
  [0.326, 0.109, 4720, 12],
  [0.107, 0.055, 3110, 12],
  [0.371, 0.148, 5990, 14],
  [0.151, 0.071, 4910, 8],
  [0.269, 0.101, 3880, 8],
  [0.391, 0.154, 4640, 16],
  [0.194, 0.076, 3630, 7],
  [0.327, 0.147, 5820, 12],
  [0.124, 0.052, 2240, 7],
  [0.235, 0.089, 4620, 8],
  [0.201, 0.077, 3740, 16],
]
const stroke = (p, value, t, tau = 0.043) => p.setTargetAtTime(value, t, tau)
export function response(room, listener, yaw) {
  const [late, early, hz, ceiling] = halls[room.id]
  const a = Math.cos(yaw),
    b = Math.sin(yaw)
  // Find the first wall on either side in the camera's current frame.
  const ray = (i) => {
    const x = i * a,
      z = -i * b
    const dx = Math.abs(x) < 1e-4 ? 99 : (Math.sign(x) * room.w - listener.x) / x
    const dz = Math.abs(z) < 1e-4 ? 99 : (Math.sign(z) * room.h - listener.z) / z
    const d = clamp(Math.min(dx, dz), 0.5, 32)
    return {
      delay: clamp((d * 2.0 + 0.36 * ceiling) / 343, 0.008, 0.199),
      gain: (early * 12.8) / (d + 8.3),
      cut: hz * (1.23 - 0.016 * d),
    }
  }
  return { late, left: ray(-1), right: ray(1) }
}
// The more quickly a link drags against the actual surface, the stronger
// the rasp. Falling links contribute a single damped metal attack.
export class ChainVelocity {
  constructor() {
    this.last = new Float32Array(93)
    this.t = -1
  }
  hear(nodes, t, p, yaw) {
    const dt = t - this.t
    if (dt === 0) return null
    const live = this.t >= 0 && dt > 0 && dt <= 0.127
    this.t = t
    let velocity = 0,
      drag = 0,
      drop = 0,
      pan = 0,
      n = 0,
      closer = 0
    const c = Math.cos(yaw),
      sn = Math.sin(yaw),
      previous = this.last
    for (let i = 0; i < nodes.length; i++) {
      const j = i * 3,
        { x, y, z } = nodes[i]
      if (live && i > 1) {
        const prior = previous[j + 1],
          dx = x - previous[j],
          dz = z - previous[j + 2]
        const dy = y - prior,
          d2 = dx * dx + dz * dz
        const q = x - p.x,
          r = z - p.z
        const dist = Math.max(0.1, Math.hypot(q, r, y - 0.86))
        const fall = i === nodes.length - 1 ? 0.39 : 0.146
        const audible = 1 / (1 + 0.021 * dist * dist)
        const speed = Math.min(72, Math.sqrt(d2 + dy * dy) / dt)
        const weight = (0.48 + i / nodes.length) * speed * audible
        velocity += weight
        if (y < fall) {
          drag += (Math.sqrt(d2) * audible) / dt
          if (prior >= fall + 0.0016)
            drop = Math.max(drop, Math.min(40, -dy / dt) * audible * (fall > 0.3 ? 1.51 : 1))
        }
        closer += weight * clamp(-(q * dx + r * dz + (y - 0.86) * dy) / (dt * dist), -47, 47)
        pan += weight * clamp((q * c - r * sn) * 0.174, -0.93, 0.93)
        n++
      }
      previous[j] = x
      previous[j + 1] = y
      previous[j + 2] = z
    }
    if (!live || !n) return null
    const intensity = velocity / n
    return {
      rush: clamp((intensity - 1.48) / 19.54, 0, 1),
      scrape: clamp((drag / n - 0.132) / 5.71, 0, 1),
      clang: clamp((drop - 0.73) / 5.6, 0, 1),
      pan: pan / (0.01 + velocity),
      shift: 343 / (343 - closer / (velocity + 0.01)),
    }
  }
}
export class Acoustics {
  constructor(c, fx, tail, grain) {
    this.c = c
    this.bus = fx
    this.grain = grain
    this.wet = c.createGain()
    this.wet.gain.value = 0.19
    this.send = c.createGain()
    this.send.connect(tail).connect(this.wet).connect(fx)
    this.taps = [-0.68, 0.68].map((pan) => {
      const d = c.createDelay(0.2),
        g = c.createGain(),
        h = c.createBiquadFilter()
      const pos = c.createStereoPanner?.() || c.createGain()
      if (pos.pan) pos.pan.value = pan
      h.type = 'lowpass'
      h.Q.value = 0.26
      g.gain.value = 0
      this.send.connect(d).connect(h).connect(g).connect(pos).connect(fx)
      return { d, g, h }
    })
    this.next = 0
    this.tick = 0
    this.struck = 0
  }
  hall(s, yaw) {
    const t = this.c.currentTime
    const changed = s !== this.here
    if (!changed && t < this.next) return
    this.here = s
    this.next = t + 0.114
    const { left, right, late } = response(s.room, s.p, yaw)
    stroke(this.wet.gain, late, t, 0.19)
    for (let i = 0; i < 2; i++) {
      const wall = i ? right : left,
        { d, g, h } = this.taps[i]
      if (changed) d.delayTime.setValueAtTime(wall.delay, t)
      else stroke(d.delayTime, wall.delay, t, 0.259)
      stroke(g.gain, wall.gain, t, 0.129)
      stroke(h.frequency, wall.cut, t, 0.16)
    }
  }
  ignite() {
    if (this.rub) return
    const c = this.c
    this.motion = new ChainVelocity()
    this.bed = c.createBufferSource()
    this.bed.buffer = this.grain
    this.bed.loop = true
    this.pos = c.createStereoPanner?.() || c.createGain()
    this.pos.connect(this.bus)
    const tap = (sharp) => {
      const bp = c.createBiquadFilter(),
        v = c.createGain()
      bp.type = 'bandpass'
      bp.Q.value = sharp
      v.gain.value = 0
      this.bed.connect(bp).connect(v).connect(this.pos)
      return { bp, v }
    }
    this.rub = tap(2.65)
    this.air = tap(0.61)
    this.bed.start()
  }
  quiet() {
    if (!this.bed) return
    this.bed.stop()
    this.bed.disconnect()
    this.pos.disconnect()
    this.rub = this.air = this.bed = this.motion = this.pos = null
    this.tick = this.struck = 0
  }
  frame(s, yaw, chain, voice) {
    this.hall(s, yaw)
    if (!chain?.head.visible || s.failed || s.won || s.final) {
      this.quiet()
      return
    }
    this.ignite()
    const c = this.c,
      t = c.currentTime
    if (this.tick > t) return
    this.tick = t + 0.021
    const m = this.motion.hear(chain.nodes, s.clock, s.p, yaw)
    if (!m) return
    const { pan, shift, clang, scrape, rush } = m
    stroke(this.bed.playbackRate, shift, t)
    if (this.pos.pan) stroke(this.pos.pan, pan, t, 0.031)
    stroke(this.air.bp.frequency, 144 + 818 * rush, t, 0.035)
    stroke(this.air.v.gain, 0.268 * rush, t, 0.034)
    stroke(this.rub.bp.frequency, 934 + 1229 * scrape + 341 * rush, t, 0.032)
    stroke(this.rub.v.gain, 0.254 * scrape, t, 0.051)
    if (clang > 0.083 && t > this.struck) {
      this.struck = t + 0.092
      const hz = (437 + scrape * 136) * shift
      for (const [harmonic, v] of [
        [1, 0.065],
        [2.84, 0.036],
        [4.42, 0.024],
      ]) {
        voice.tone(
          hz * harmonic,
          hz * harmonic * 0.934,
          0.299 / Math.sqrt(harmonic),
          v * clang,
          pan,
          harmonic * 0.0019,
        )
      }
      voice.hiss(4952, 1033, 0.086, 0.155 * clang, pan)
    }
  }
}
