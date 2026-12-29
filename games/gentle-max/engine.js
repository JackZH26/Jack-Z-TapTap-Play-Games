import { zone } from './course.js'

let tire, skid, clock, rain, rainEQ

let ctx, master, rpm, engine, filter, wind, air, noise, loop

export function unlock(offline) {
  if (!ctx) {
    try {
      ctx = offline || new AudioContext()
      master = ctx.createGain()
      master.gain.value = 0
      master.connect(ctx.destination)
      engine = ctx.createGain()
      engine.gain.value = 0.055
      filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.Q.value = 0.81
      filter.connect(engine).connect(master)
      rpm = [1, 1.498, 2.01].map((k, i) => {
        const o = ctx.createOscillator()
        o.type = i ? 'triangle' : 'sawtooth'
        o.connect(filter)
        o.start()
        return [o, k]
      })
      noise = ctx.createBuffer(1, 2 * ctx.sampleRate, ctx.sampleRate)
      const s = noise.getChannelData(0)
      for (let i = 0; i < s.length; i++) {
        s[i] = 2 * Math.random() - 1
      }
      loop = ctx.createBufferSource()
      wind = ctx.createGain()
      wind.gain.value = 0
      air = ctx.createBiquadFilter()
      air.type = 'bandpass'
      air.Q.value = 0.56
      loop.buffer = noise
      loop.loop = !0
      loop.connect(air).connect(wind).connect(master)
      loop.start()
      tire = ctx.createGain()
      tire.gain.value = 0
      skid = ctx.createBiquadFilter()
      skid.type = 'bandpass'
      skid.Q.value = 1.9
      loop.connect(skid).connect(tire).connect(master)
      rain = ctx.createGain()
      rain.gain.value = 0
      rainEQ = ctx.createBiquadFilter()
      rainEQ.type = 'bandpass'
      rainEQ.Q.value = 0.48
      loop.connect(rainEQ).connect(rain).connect(master)
    } catch {
      ctx = null
      return
    }
  }
  offline || 'running' === ctx.state || ctx.resume().catch(() => {})
}

export const audioStatus = () => (ctx ? '' + ctx.state : 'none')

export function sync(g, enabled, drive, now) {
  clock = now
  if (!ctx) {
    return
  }
  const t = clock ?? ctx.currentTime
  const v = g.v,
    gear = Math.min(4, Math.floor((v - 12) / 13))
  const charge = Math.max(g.boost, 1.32 * g.jet)
  const rev = 36 + 2.4 * (v - 10 * gear) + 0.82 * Math.sin(16 * t) + 37 * Math.abs(g.slide) + 8 * charge
  const fade = (param, value) => param.setTargetAtTime(value, t, 0.056)
  fade(master.gain, enabled ? 0.74 : 0)
  fade(engine.gain, drive ? 0.084 + 0.00024 * v : 0)
  fade(
    tire.gain,
    !drive || g.air > 0
      ? 0
      : (4 === zone(g.s) ? 0.021 : 0.016) + 0.33 * Math.abs(g.slide) + 0.47 * g.land + 0.18 * g.water,
  )
  fade(
    skid.frequency,
    [703, 490, 329, 1160, 713, 1670, 1100, 560, 880, 1250][zone(g.s)] +
      670 * Math.abs(g.slide) +
      76 * Math.sin(31 * t),
  )
  fade(skid.Q, 3 === zone(g.s) ? 2.7 : 0.93)
  fade(rain.gain, drive ? g.rain * (0.052 + 0.035 * g.film + 0.046 * Math.abs(g.slide)) : 0)
  fade(rainEQ.frequency, 2750 + 710 * g.film + 114 * Math.sin(5 * t))
  for (const [o, k] of rpm) {
    fade(o.frequency, rev * k)
  }
  fade(filter.frequency, 3.2 * rev + 65 * charge)
  fade(wind.gain, drive ? 0.00098 * v + 0.033 * charge : 0)
  fade(air.frequency, 343 + 5 * v + 327 * charge)
}

export function sound(event, now) {
  if (!ctx) {
    return
  }
  const t = now ?? ctx.currentTime
  function burst(f, delay, duration, vol, f2, shape = 'sine') {
    const o = f ? ctx.createOscillator() : ctx.createBufferSource()
    let src = o
    if (f) {
      o.type = shape
      o.frequency.value = f
    } else {
      o.buffer = noise
      src = ctx.createBiquadFilter()
      src.type = 'lowpass'
      src.frequency.value = 1024
      o.connect(src)
    }
    f2 && src.frequency.exponentialRampToValueAtTime(f2, t + delay + duration)
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0, t + delay)
    gain.gain.linearRampToValueAtTime(vol, t + delay + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.001, t + delay + duration)
    src.connect(gain).connect(master)
    o.start(t + delay)
    o.stop(t + delay + duration + 0.01)
  }
  if ('can' === event) {
    burst(740, 0, 0.12, 0.082, 988)
    burst(1175, 0.065, 0.19, 0.092, 1480)
  } else if ('nitro' === event) {
    burst(0, 0, 0.76, 0.31, 3700)
    burst(125, 0.01, 0.59, 0.14, 860, 'triangle')
  } else if ('splash' === event) {
    burst(0, 0, 0.43, 0.32, 180)
    burst(0, 0.09, 0.58, 0.22, 467)
  } else if ('land' === event) {
    burst(105, 0, 0.34, 0.39, 38, 'triangle')
    burst(0, 0.034, 0.25, 0.34, 132)
  } else if ('hit' === event) {
    burst(116, 0, 0.43, 0.31, 26, 'triangle')
    burst(0, 0, 0.68, 0.53, 87)
  } else if ('pass' === event) {
    burst(0, 0, 0.81, 0.21, 2600)
    burst(322, 0, 0.57, 0.091, 1490, 'triangle')
  } else if ('out' === event) {
    burst(369, 0, 1.14, 0.163, 91, 'triangle')
  } else {
    const chord =
      'finish' === event ? [392, 494, 587, 784, 1175] : 'gate' === event ? [659, 988, 1318] : [494, 740]
    chord.forEach((f, i) => burst(f, 0.084 * i, 0.52, 0.123, 1.006 * f, 'triangle'))
  }
}

export function releaseAudio() {
  if (ctx) {
    for (const [o] of rpm) {
      o.stop()
    }
    loop.stop()
    master.disconnect()
    ctx.close().catch(() => {})
    ctx = null
  }
}
