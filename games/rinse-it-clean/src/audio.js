import { recover } from './assets'
let ctx,
  main,
  voices = [],
  room,
  tail,
  pan,
  hiss,
  motor
let enabled = true,
  active = false
function ramp(node, v, t = 0.035) {
  node?.setTargetAtTime(v, ctx.currentTime, t)
}
export function unlock() {
  if (!enabled || !window.AudioContext) return
  if (ctx) {
    ctx.resume().catch(() => {})
    return
  }
  ctx = new AudioContext()
  main = ctx.createGain()
  main.gain.value = 0.83
  const comp = ctx.createDynamicsCompressor()
  main.connect(comp)
  comp.connect(ctx.destination)
  pan = ctx.createStereoPanner()
  pan.connect(main)
  const delay = ctx.createDelay()
  delay.delayTime.value = 0.076
  room = ctx.createGain()
  room.gain.value = 0.055
  pan.connect(delay)
  delay.connect(room)
  room.connect(main)
  for (let name of ['pressure', 'foam', 'drip']) {
    const gain = ctx.createGain(),
      filter = ctx.createBiquadFilter()
    gain.gain.value = 0
    filter.frequency.value = 14200
    const src = ctx.createBufferSource()
    src.loop = true
    src.connect(filter)
    filter.connect(gain)
    gain.connect(pan)
    voices.push({ src, gain: gain.gain, filter: filter.frequency })
    recover(async () => {
      const r = await fetch('./' + name + '.mp3')
      if (!r.ok) throw new Error(name)
      return ctx.decodeAudioData(await r.arrayBuffer())
    })
      .then((b) => {
        src.buffer = b
        src.start()
      })
      .catch(() => {})
  }
  const n = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate),
    buf = n.getChannelData(0)
  for (let i = 0; i < buf.length; i++) buf[i] = Math.random() * 2 - 1
  const noise = ctx.createBufferSource()
  noise.buffer = n
  noise.loop = true
  noise.start()
  let band = ctx.createBiquadFilter()
  band.type = 'bandpass'
  band.frequency.value = 2800
  band.Q.value = 0.51
  hiss = ctx.createGain()
  hiss.gain.value = 0
  noise.connect(band)
  band.connect(hiss)
  hiss.connect(pan)
  let pump = ctx.createOscillator()
  pump.type = 'triangle'
  pump.frequency.value = 104
  motor = ctx.createGain()
  motor.gain.value = 0
  pump.connect(motor)
  motor.connect(pan)
  pump.start()
}
export function tick(freq = 300, volume = 0.066, len = 0.077) {
  if (!ctx || !enabled) return
  const o = ctx.createOscillator(),
    g = ctx.createGain(),
    t = ctx.currentTime
  o.frequency.value = freq
  o.frequency.exponentialRampToValueAtTime(freq * 0.42, t + len)
  g.gain.value = volume
  g.gain.exponentialRampToValueAtTime(0.0001, t + len)
  o.connect(g)
  g.connect(main)
  o.start()
  o.stop(t + len)
}
export function audio(on, soap, hit, x, indoor) {
  if (!ctx) return
  if (on !== active) {
    active = on
    tick(on ? 807 : 493)
    if (!on) {
      ramp(voices[2].gain, 0.86, 0.012)
      voices[2].gain.setTargetAtTime(0, ctx.currentTime + 0.17, 0.58)
    }
  }
  ramp(room.gain, indoor ? 0.18 : 0.045)
  ramp(pan.pan, (x - 0.5) * 0.65)
  ramp(voices[0].gain, on && !soap ? (hit < 0 ? 0.14 : 0.56) : 0, 0.016)
  ramp(voices[1].gain, on && soap ? 0.5 : 0, 0.024)
  ramp(voices[0].filter, hit === 2 ? 2400 : hit === 1 ? 15200 : hit === 8 ? 5200 : hit < 0 ? 4700 : 9600)
  ramp(voices[0].src.playbackRate, hit === 2 ? 0.86 : hit === 1 ? 1.085 : hit === 8 ? 0.919 : 1)
  ramp(motor.gain, on ? (soap ? 0.009 : 0.026) : 0)
  ramp(hiss.gain, on ? (soap ? 0.035 : hit === 1 ? 0.125 : 0.08) : 0, 0.012)
}
export function mute(off) {
  enabled = !off
  if (main) ramp(main.gain, off ? 0 : 0.83)
}
export function silence() {
  if (!ctx) return
  audio(false, false, -1, 0.5, false)
  voices[2].gain.cancelScheduledValues(ctx.currentTime)
  ramp(voices[2].gain, 0, 0.015)
}
export const status = () => ctx?.state || 'none'
