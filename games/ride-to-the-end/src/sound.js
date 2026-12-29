let rain,
  ctx,
  master,
  engine,
  wind,
  score,
  filter,
  started = !1,
  mute = !1

export async function init(assets, offline) {
  if (started) {
    ctx.resume?.()
    return
  }
  started = !0
  ctx = offline || new AudioContext()
  offline || ctx.resume()
  master = ctx.createGain()
  master.connect(ctx.destination)
  master.gain.value = mute ? 0 : 0.87
  let bank = await Promise.all(assets.map(async (u) => ctx.decodeAudioData(await (await fetch(u)).arrayBuffer())))
  function play(buf, vol, cycle = !1) {
    let g = ctx.createGain(),
      s = ctx.createBufferSource()
    s.buffer = buf
    s.loop = cycle
    s.connect(g)
    g.connect(master)
    g.gain.value = vol
    s.start()
    return {
      s,
      g,
    }
  }
  let idx = 0
  function song() {
    score = play(bank[idx], 0.68)
    idx = 1 - idx
    score.s.onended = song
  }
  song()
  engine = play(bank[2], 0.31, !0)
  let noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate),
    data = noise.getChannelData(0)
  for (let i = 0; i < data.length; i++) {
    data[i] = Math.random() * 2 - 1
  }
  wind = play(noise, 0.001, !0)
  rain = play(noise, 0, !0)
  let hiss = ctx.createBiquadFilter()
  hiss.type = 'bandpass'
  hiss.frequency.value = 3900
  hiss.Q.value = 0.54
  rain.s.disconnect()
  rain.s.connect(hiss).connect(rain.g)
  filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 1200
  wind.s.disconnect()
  wind.s.connect(filter).connect(wind.g)
}

export function mix(v, a, hold = !1, at, wet = 0) {
  if (!engine) {
    return
  }
  let t = at ?? ctx.currentTime
  rain.g.gain.setTargetAtTime(hold ? 0 : 0.096 * wet, t, 0.25)
  let gear = Math.floor(v / 10)
  engine.s.playbackRate.setTargetAtTime(0.54 + v * 0.026 + 0.02 * (v - gear * 10) + a * 0.15, t, 0.088)
  engine.g.gain.setTargetAtTime(hold ? 0 : 0.22 + a * 0.15 + v * 0.0012, t, 0.075)
  score.g.gain.setTargetAtTime(hold ? 0.15 : 0.65, t, 0.18)
  wind.g.gain.setTargetAtTime(hold ? 0 : v * 0.003, t, 0.22)
  filter.frequency.setTargetAtTime(500 + v * 52, t, 0.22)
}

export function toggle() {
  mute = !mute
  master && master.gain.setTargetAtTime(mute ? 0 : 0.87, ctx.currentTime, 0.06)
  return mute
}

export function note(ok = !0, at) {
  if (ctx && master) {
    for (let [i, f] of (ok ? [659.25, 987.77] : [196, 146.83]).entries()) {
      let t = (at ?? ctx.currentTime) + 0.11 * i,
        s = ctx.createOscillator(),
        g = ctx.createGain()
      s.frequency.value = f
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(0.067, t + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.96)
      s.connect(g).connect(master)
      s.start(t)
      s.stop(t + 1)
    }
  }
}
