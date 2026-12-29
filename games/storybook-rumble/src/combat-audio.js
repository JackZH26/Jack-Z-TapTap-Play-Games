import { cues } from './cues.js'

import { decoded } from './audio-bank.js'

export async function loadClips(ctx, session) {
  try {
    return {
      parade: await decoded(ctx, 'parade', session),
    }
  } catch {
    return {}
  }
}

const clamp = (x, a, b) => Math.max(a, Math.min(b, x))

const pitch = [0, 1.06, 0.81, 1.14, 1.03, 0.95, 1.09, 0.87, 1.17]

const backup = new WeakMap()

function fallback(ctx) {
  if (backup.has(ctx)) {
    return backup.get(ctx)
  }
  const b = ctx.createBuffer(1, Math.ceil(0.18 * ctx.sampleRate), ctx.sampleRate),
    a = b.getChannelData(0)
  let seed = 17303,
    air = 0
  for (let j = 0; j < a.length; j++) {
    const t = j / ctx.sampleRate
    seed = (16807 * seed) % 2147483647
    air = 0.75 * air + 0.25 * (seed / 1073741824 - 1)
    a[j] =
      (air * Math.exp(-31 * t) + 0.36 * Math.sin(1092 * t + 6 * (1 - Math.exp(-87 * t))) * Math.exp(-29 * t)) *
      Math.min(1, j / 32)
  }
  backup.set(ctx, b)
  return b
}

export class CombatAudio {
  constructor(ctx, bus, duck) {
    this.ctx = ctx
    this.bus = bus || ctx.destination
    this.duck = duck
    this.clips = {}
    this.voices = new Set()
    this.cooldowns = {}
    this.count = 0
  }
  stop() {
    this.cooldowns = {}
    this.riser = null
    this.charging = !1
    for (const v of this.voices) {
      v.gain.disconnect()
      v.source.stop()
    }
    this.voices.clear()
  }
  sound(name, vol, rate = 1, at = this.ctx.currentTime, pan = 0, limit = 10) {
    const ctx = this.ctx,
      source = ctx.createBufferSource(),
      gain = ctx.createGain()
    const buf = this.clips.parade
    const [offset, duration] = buf ? cues[name] : [0, 0.17]
    if (!buf && 'hold' === name) {
      return
    }
    const span = Math.min(duration, limit * rate)
    source.buffer = buf || fallback(ctx)
    source.playbackRate.value = rate
    gain.gain.setValueAtTime(vol, at)
    gain.gain.setValueAtTime(vol, at + Math.max(0, span / rate - 0.025))
    gain.gain.linearRampToValueAtTime(0, at + span / rate)
    source.connect(gain)
    const spatial = Math.abs(pan) > 0.03 && ctx.createStereoPanner ? ctx.createStereoPanner() : null
    if (spatial) {
      spatial.pan.value = clamp(pan, -0.64, 0.64)
      gain.connect(spatial).connect(this.bus)
    } else {
      gain.connect(this.bus)
    }
    const v = {
      source,
      gain,
    }
    this.voices.add(v)
    source.onended = () => {
      source.disconnect()
      gain.disconnect()
      spatial?.disconnect()
      this.voices.delete(v)
      this.riser === v && (this.riser = null)
    }
    source.start(at, offset, span)
    return v
  }
  charge(id, power, now = this.ctx.currentTime) {
    if (power <= 0 || power >= 0.999) {
      this.charging = !1
      const r = this.riser
      if (r) {
        r.gain.gain.cancelScheduledValues(now)
        r.gain.gain.setTargetAtTime(0, now, 0.007)
        r.source.stop(now + 0.036)
        this.riser = null
      }
      return
    }
    if (!this.charging && power > 0.06) {
      this.charging = !0
      this.riser = this.sound('hold', 0.122, pitch[id], now)
    }
  }
  ready(id, at = this.ctx.currentTime) {
    this.sound('full', 0.27, pitch[id], at)
  }
  allow(k, at, delay) {
    if (this.cooldowns[k] > at) {
      return !1
    }
    this.cooldowns[k] = at + delay
    return !0
  }
  play(f, g, at = this.ctx.currentTime) {
    const { a, type } = f,
      me = g.me
    if (!a) {
      return
    }
    const x = clamp((f.x - me.x) / 14, -0.57, 0.57) || 0
    if ('hit' === type) {
      if (a === me) {
        this.allow('hurt', at, 0.115) && this.sound('hurt', 0.265, 0.89, at)
      } else if (f.own && this.allow(a.box ? 'box' : 'hit', at, 0.048)) {
        this.sound(
          a.box ? 'box' : 'hit' + me.id,
          a.box ? 0.245 : 0.407,
          a.box ? 1.07 : 0.997 + (this.count % 4) * 0.024,
          at,
          x,
        )
        a.box || this.duck?.(0.74, 0.11)
      }
      return
    }
    if (a.box || !(a.id >= 1 && a.id <= 8)) {
      return
    }
    const id = a.id,
      own = me === a
    let gain = 1
    if (!own) {
      if (('super' !== type && 'shoot' !== type) || !g.visible(me, a)) {
        return
      }
      const reach = 'super' === type ? 12 : 7.8,
        d = Math.hypot(me.x - a.x, me.y - a.y)
      if (d >= reach || !this.allow(type, at, 'super' === type ? 0.32 : 0.17) || this.voices.size >= 9) {
        return
      }
      gain = (1 - d / reach) * ('super' === type ? 0.46 : 0.31)
    }
    const cue = (name, v, r = 1, p = x, delay = 0, limit) => this.sound(name, v * gain, r, at + delay, p, limit)
    switch (type) {
      case 'shoot': {
        const q = f.power || 0,
          other = f.second,
          variation = [1, 0.967, 1.038, 0.991, 1.019][this.count++ % 5]
        const pan = 1 === id || 5 === id ? (other ? 0.21 : -0.21) : 0.11 * Math.cos(f.dir || 0)
        cue(
          (f.full ? 'heavy' : 'tap') + id,
          other ? 0.35 : 0.39 + 0.104 * q,
          variation * (other ? 0.848 : 1.02 - 0.068 * q),
          own ? pan : x,
        )
        if (f.full && 6 === id) {
          for (const s of [-1, 1]) {
            cue('tap6', 0.134, s < 0 ? 1.29 : 1.55, 0.42 * s, s < 0 ? 0.024 : 0.049, 0.17)
          }
        }
        own && f.full && !other && this.duck?.(0.665, 0.142)
        break
      }

      case 'super':
        cue('launch' + id, 0.53)
        own && this.duck?.(0.445, 0.37)
        break

      case 'pulse':
      case 'beam': {
        if (7 === id && f.chain) {
          cue('tap7', 0.23, 1.32)
          return
        }
        if (7 === id && !f.beat) {
          return
        }
        if (4 === id && !f.beat) {
          cue('tap4', 0.326, 0.822)
          return
        }
        const rate =
          4 === id
            ? [1, 0.87, 1, 1.185][f.beat]
            : 3 === id
              ? 1 === f.beat
                ? 1.24
                : 0.9
              : 7 === id
                ? 1 === f.beat
                  ? 1.15
                  : 0.79
                : 8 === id
                  ? 1 === f.beat
                    ? 0.911
                    : 1.185
                  : 1
        const side = 8 === id ? (1 === f.beat ? -0.29 : 0.29) : 7 === id ? (1 === f.beat ? -0.2 : 0.2) : x
        cue('finish' + id, 3 === id && 1 === f.beat ? 0.34 : 0.5, rate, side)
        this.duck?.(0.56, 0.23)
        break
      }

      case 'spark':
        f.bounce && cue('tap8', 0.269, 1 === f.bounce ? 1.127 : 1.359)
        break

      case 'reject':
      case 'dry':
        this.allow('dry', at, 0.21) && cue('dry', 0.188)
    }
  }
}
