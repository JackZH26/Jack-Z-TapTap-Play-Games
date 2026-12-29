import score from '../assets/war.mp3'
import air0 from '../assets/air0.mp3'
import air1 from '../assets/air1.mp3'
import hit0 from '../assets/hit0.mp3'
import hit1 from '../assets/hit1.mp3'
import clash0 from '../assets/clash0.mp3'
import clash1 from '../assets/clash1.mp3'
import grunt0 from '../assets/grunt0.mp3'
import grunt1 from '../assets/grunt1.mp3'
import cry0 from '../assets/cry0.mp3'
import cry1 from '../assets/cry1.mp3'
import roar0 from '../assets/roar0.mp3'
import { clamp, turns } from './sim.js'

const bank = { air0, air1, hit0, hit1, clash0, clash1, grunt0, grunt1, cry0, cry1, roar0 }
const rand = (x, y) => x + Math.random() * (y - x)
const unpack = (url) => Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), (x) => x.charCodeAt(0)).buffer
export function sound() {
  const music = new Audio(score)
  music.loop = true
  music.volume = 0.32
  let ctx,
    bus,
    wind,
    master,
    prev = 0,
    on = true,
    mute = false,
    side = 0,
    gain = 1,
    beat = 0,
    lastVoice = -9,
    lastHit = -9,
    lastParry = -9
  let bed,
    duck,
    swap = 0,
    lastCall = '',
    busyUntil = 0
  const samples = {}
  function engage() {
    if (!on || mute) return
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext
      if (!AC) return
      ctx = new AC({ latencyHint: 'interactive' })
      master = ctx.createDynamicsCompressor()
      master.threshold.value = -10
      master.knee.value = 9
      master.ratio.value = 8
      master.attack.value = 0.002
      master.release.value = 0.14
      master.connect(ctx.destination)
      bus = ctx.createGain()
      bus.gain.value = 0.88
      bus.connect(master)
      duck = ctx.createGain()
      duck.gain.value = 1
      bed = ctx.createMediaElementSource(music)
      bed.connect(duck).connect(master)
      // Short snow-court early reflections. Keep the dry transient in the centre.
      for (const [time, pan, v] of [
        [0.047, -0.62, 0.086],
        [0.089, 0.47, 0.061],
        [0.143, -0.18, 0.028],
      ]) {
        const d = ctx.createDelay(0.3),
          low = ctx.createBiquadFilter(),
          g = ctx.createGain()
        d.delayTime.value = time
        low.frequency.value = 2810
        g.gain.value = v
        bus.connect(d).connect(low).connect(g).connect(stereo(pan)).connect(master)
      }
      wind = ctx.createBuffer(1, ctx.sampleRate * 1.1, ctx.sampleRate)
      const b = wind.getChannelData(0)
      for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1
      for (const [k, url] of Object.entries(bank)) {
        ctx
          .decodeAudioData(unpack(url))
          .then((b) => {
            let peak = 0.0001
            for (let i = 0; i < b.numberOfChannels; i++)
              for (const x of b.getChannelData(i)) peak = Math.max(peak, Math.abs(x))
            samples[k] = { b, peak }
          })
          .catch(() => {})
      }
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    if (music.paused) music.play().catch(() => {})
  }
  function stereo(pan) {
    if (!ctx.createStereoPanner) return ctx.createGain()
    const p = ctx.createStereoPanner()
    p.pan.value = pan
    return p
  }
  function layer(name, amp, rate = 1, delay = 0, pan = side, len = 2, filter = 19000) {
    const entry = samples[name]
    if (!entry) return
    const src = ctx.createBufferSource(),
      g = ctx.createGain(),
      lp = ctx.createBiquadFilter()
    src.buffer = entry.b
    src.playbackRate.value = rate
    lp.frequency.value = filter
    const t = ctx.currentTime + delay,
      end = t + Math.min(len, src.buffer.duration / rate),
      v = (gain * amp) / entry.peak
    g.gain.setValueAtTime(v, t)
    g.gain.setValueAtTime(v, Math.max(t, end - 0.075))
    g.gain.linearRampToValueAtTime(0, end)
    src.connect(lp).connect(g).connect(stereo(pan)).connect(bus)
    src.start(t)
    src.stop(end)
  }
  function dip(d) {
    const t = ctx.currentTime
    duck.gain.cancelScheduledValues(t)
    duck.gain.setTargetAtTime(0.38, t, 0.025)
    duck.gain.setTargetAtTime(1, t + d, 0.14)
  }
  function tone(hz, end, amp, len, delay = 0, wave = 'sine') {
    const pulse = ctx.createOscillator(),
      env = ctx.createGain(),
      t = ctx.currentTime + delay
    pulse.type = wave
    pulse.frequency.setValueAtTime(hz, t)
    pulse.frequency.exponentialRampToValueAtTime(end, t + len)
    env.gain.setValueAtTime(0.0001, t)
    env.gain.exponentialRampToValueAtTime(amp * gain, t + 0.004)
    env.gain.exponentialRampToValueAtTime(0.0001, t + len)
    pulse.connect(env).connect(stereo(side)).connect(bus)
    pulse.start(t)
    pulse.stop(t + len)
  }
  function sweep(hz, end, amp, len, delay = 0) {
    const src = ctx.createBufferSource(),
      cut = ctx.createBiquadFilter(),
      env = ctx.createGain(),
      t = ctx.currentTime + delay
    src.buffer = wind
    cut.type = 'bandpass'
    cut.Q.value = 0.85
    cut.frequency.setValueAtTime(hz, t)
    cut.frequency.exponentialRampToValueAtTime(end, t + len)
    env.gain.setValueAtTime(0.0001, t)
    env.gain.exponentialRampToValueAtTime(amp * gain, t + Math.min(0.01, len * 0.13))
    env.gain.exponentialRampToValueAtTime(0.0001, t + len)
    src.connect(cut).connect(env).connect(stereo(side)).connect(bus)
    src.start(t, rand(0, 0.21))
    src.stop(t + len)
  }
  function voice(k, windup) {
    // Short efforts land on the swing. Leave the command exclusively to 无双.
    const t = ctx.currentTime,
      ultimate = k === 3,
      light = k < 2,
      charge = k === 4
    if (light && beat++ % 5 !== 0) return
    const cadence = ultimate ? 0.56 : light ? 4.25 : charge ? 2.9 : k === 15 ? 1.42 : 1.92
    if (t - lastVoice < cadence) return
    let call = ultimate
      ? 'cry1'
      : k === 5
        ? 'cry0'
        : k === 15 || k === 2
          ? 'roar0'
          : charge
            ? 'grunt1'
            : 'grunt' + (swap++ % 2)
    if (!ultimate && call === lastCall)
      call = call === 'roar0' ? 'cry0' : call === 'cry0' ? 'roar0' : call === 'grunt1' ? 'grunt0' : 'grunt1'
    const sample = samples[call]
    if (!sample) return
    const lead = ultimate ? 0.29 : light ? 0.112 : k === 5 ? 0.235 : 0.164
    const delay = Math.max(0, windup - lead, busyUntil - t)
    if (delay > windup + 0.03) return
    const level = ultimate ? 0.578 : light ? 0.253 : charge ? 0.31 : k === 15 ? 0.435 : 0.414
    const rate = rand(0.966, 1.018)
    layer(call, level, rate, delay, 0)
    lastVoice = t
    lastCall = call
    busyUntil = t + delay + sample.b.duration / rate + 0.045
    dip(ultimate ? 0.76 : light || charge ? 0.22 : 0.46)
  }
  function event(type, a, s, p, h = 0) {
    if (!ctx || !on || mute) return
    const dx = a && p ? a.x - p.x : 0,
      dz = a && p ? a.z - p.z : 0
    side = clamp((Math.cos(h) * dx + Math.sin(h) * dz) * 0.078, -0.73, 0.73)
    gain = 1 / (1 + 0.05 * Math.max(0, Math.hypot(dx, dz) - 3))
    const k = s?.index,
      now = ctx.currentTime
    switch (type) {
      case 'warn':
        tone(176, 75, 0.21, 0.54)
        sweep(141, 812, 0.31, 0.59)
        layer('clash0', 0.108, 0.74, 0, side, 0.275, 2700)
        if (k === 13 || k === 11 || k === 8) tone(109, 43, 0.33, 0.84)
        break
      case 'prepare':
      case 'skill':
        voice(k, s.wind)
        if (k > 1) {
          sweep(921, 93, 0.41, 0.41)
          tone(121, 41, k === 3 ? 0.39 : 0.21, 0.54)
          layer('air1', 0.22, 0.71, 0, -0.18)
        }
        layer('air0', k > 1 ? 0.428 : 0.32, rand(0.83, 1.15), Math.max(0, s.wind - 0.154), -0.24)
        break
      case 'return':
        layer('air0', 0.47, 1.23, 0, 0.59)
        layer('air1', 0.32, 1.12, 0.098, -0.65)
        sweep(840, 3200, 0.27, 0.275)
        tone(135, 54, 0.24, 0.19)
        break
      case 'orbit': {
        const last = s === turns - 1
        layer('air1', last ? 0.52 : 0.365, 1.01 + 0.045 * s, 0, -0.68)
        layer('air0', last ? 0.46 : 0.29, 1.23 - 0.024 * s, 0.19, 0.68)
        sweep(472 + s * 120, 94, 0.25, 0.33)
        tone(122 + s * 6, 47, last ? 0.45 : 0.16, last ? 0.78 : 0.29)
        if (last) {
          dip(0.52)
          layer('clash1', 0.49, 0.71, 0, 0, 0.58, 6000)
          sweep(3420, 79, 0.52, 0.56)
        }
        break
      }
      case 'launch':
        if (a.id) layer('air' + (a.id % 2), 0.42, [1, 1.28, 0.72, 0.9][a.id], 0, side)
        if (k === 5) {
          layer('clash0', 0.51, 0.61, 0, 0, 0.65, 5300)
          tone(174, 32, 0.46, 0.56)
          sweep(3180, 128, 0.57, 0.49)
          dip(0.23)
        }
        if (k === 2) layer('air1', 0.41, 0.86, 0.058, 0.61)
        if (s.shape === 'ring') {
          layer('air1', 0.38, 0.86, 0.074, 0.41)
          sweep(3400, 118, 0.34, 0.52)
          tone(111, 34, 0.36, 0.72)
        } else sweep(1735, 385, 0.24, 0.23)
        break
      case 'hit': {
        const strong = s >= 32,
          rate = rand(0.921, 1.074) * (strong ? 0.818 : 1)
        if (now - lastHit < 0.054 || now - lastParry < 0.09) {
          layer('hit1', 0.205, rate * 1.21, rand(0.026, 0.064), side, 0.28)
          break
        }
        lastHit = now
        layer('hit1', strong ? 0.81 : 0.624, rate)
        layer('hit0', strong ? 0.452 : 0.327, rate * 1.146, 0.012)
        layer('clash1', strong ? 0.279 : 0.168, rate * 1.06, 0.021, side, 0.36, 4200)
        sweep(3284, 385, 0.39, 0.117)
        tone(139, 39, strong ? 0.36 : 0.213, 0.31)
        if (strong) {
          dip(0.165)
          layer('hit1', 0.247, 1.32, 0.074, -side, 0.29, 2470)
          tone(85, 37, 0.26, 0.54, 0.025)
        }
        break
      }
      case 'counter':
      case 'bind':
      case 'block':
      case 'break':
      case 'breach': {
        const perfect = type === 'counter',
          shatter = type === 'break' || type === 'breach'
        if (perfect) {
          lastParry = now
          dip(0.34)
          tone(117, 39, 0.39, 0.71)
        }
        layer(
          perfect ? 'clash0' : 'clash1',
          perfect ? 0.875 : 0.615,
          (perfect ? 1.025 : shatter ? 0.695 : 0.811) * rand(0.97, 1.035),
          0,
          side,
          perfect ? 1.73 : 0.58,
          perfect ? 17800 : 6600,
        )
        layer('hit0', 0.46, shatter ? 0.71 : 1.104, 0.014)
        if (perfect || shatter) layer('clash1', 0.19, 1.33, 0.076, 0.34, 0.55)
        if (perfect) for (const f of [1076, 1744, 2622]) tone(f, f * 0.995, 0.048, 1.25, 0.019)
        break
      }
      case 'dodge':
        layer('air1', 0.43, 1.13, 0, -0.48)
        break
      case 'guard':
        sweep(450, 1350, 0.151, 0.16)
        layer('clash1', 0.086, 1.5, 0, 0.13, 0.128, 2600)
        break
      case 'down':
        layer('hit1', 0.551, 0.57, 0.13)
        tone(106, 33, 0.36, 0.89)
        break
      case 'win':
      case 'loss':
      case 'phase':
      case 'start':
        if (type === 'start') {
          lastParry = lastVoice = lastHit = -9
          beat = swap = busyUntil = 0
          lastCall = ''
        }
        ;(type === 'win' ? [294, 392, 440, 587] : type === 'loss' ? [196, 147, 98] : [147, 294]).forEach(
          (v, i) => tone(v, v * 0.98, 0.134, 1.45, 0.13 * i, 'triangle'),
        )
        tone(177, 47, 0.4, 1.51)
    }
  }
  function hoof(a) {
    if (!ctx || !on || mute) return
    side = 0
    gain = 1
    const v = (a.walk || 0) / 6.28318,
      q = Math.floor(v) * 4 + [0.02, 0.171, 0.517, 0.657].filter((f) => v % 1 > f).length
    if (prev !== q) {
      prev = q
      side = q % 2 ? 0.127 : -0.127
      tone(158, 48, 0.141, 0.157)
      tone(108, 63, 0.072, 0.143, 0.03)
      sweep(1021, 251, 0.26, 0.139)
      layer('hit1', 0.128, rand(1.24, 1.48), 0, side, 0.141, 970)
    }
  }
  function play(playing, muted) {
    mute = muted
    on = playing
    if (!playing || muted) {
      music.pause()
      if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {})
    } else engage()
  }
  return { play, hoof, event }
}
