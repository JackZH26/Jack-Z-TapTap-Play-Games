import { soundtrack } from './music.js'

export function speaker(canStream) {
  let ctx,
    output,
    master,
    noise,
    cutBytes,
    cutBuffer,
    songs,
    shared = !1,
    playing = !1,
    round = 0,
    muted = !1,
    active = !1
  function gate() {
    if (ctx) {
      master.gain.value = active && !muted ? 0.66 : 0
      songs.update(active && !muted && playing, round)
      shared ||
        (!active || muted
          ? ctx.suspend().catch(() => {})
          : 'running' !== ctx.state && ctx.resume().catch(() => {}))
    }
  }
  function prime() {
    cutBytes ??= fetch('cut-d.wav')
      .then((r) => (r.ok ? r.arrayBuffer() : null))
      .catch(() => null)
  }
  return {
    prime,
    unlock: function unlock() {
      if (!ctx) {
        try {
          let bus
          shared = !!bus
          ctx = bus?.context || new AudioContext()
          output = bus || ctx.destination
          master = ctx.createGain()
          master.connect(output)
          songs = soundtrack(ctx, master, canStream)
          prime()
          cutBytes
            .then((bytes) => bytes && ctx.decodeAudioData(bytes))
            .then((audio) => (cutBuffer = audio))
            .catch(() => {})
          noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate), ctx.sampleRate)
          let a = noise.getChannelData(0)
          for (let i = 0; i < a.length; i++) {
            a[i] = 2 * Math.random() - 1
          }
        } catch {
          ctx = null
          return
        }
      }
      gate()
    },
    play: function play(which, id = 0) {
      if (!active || muted || !ctx) {
        return
      }
      'rise' !== which && songs.duck()
      const t = ctx.currentTime
      function note(f, d, a, delay = 0, to = f) {
        const o = ctx.createOscillator(),
          g = ctx.createGain(),
          at = t + delay
        o.frequency.setValueAtTime(f, at)
        o.frequency.exponentialRampToValueAtTime(to, at + d)
        g.gain.setValueAtTime(a, at)
        g.gain.exponentialRampToValueAtTime(0.0001, at + d)
        o.connect(g)
        g.connect(master)
        o.start(at)
        o.stop(at + d + 0.01)
      }
      function hiss(hz, l, amp, delay = 0) {
        const b = ctx.createBufferSource(),
          f = ctx.createBiquadFilter(),
          g = ctx.createGain(),
          at = t + delay
        b.buffer = noise
        f.type = 'bandpass'
        f.frequency.value = hz
        g.gain.setValueAtTime(amp, at)
        g.gain.exponentialRampToValueAtTime(0.0001, at + l)
        b.connect(f)
        f.connect(g)
        g.connect(master)
        b.start(at)
        b.stop(at + l)
      }
      if ('boom' === which) {
        hiss(430, 0.94, 1.23)
        hiss(5900, 0.32, 0.36)
        note(182, 0.85, 0.51, 0, 33)
        note(84, 0.55, 0.35, 0.055, 28)
      }
      if ('cut' === which || 'bridge' === which) {
        if (cutBuffer) {
          const source = ctx.createBufferSource()
          source.buffer = cutBuffer
          source.connect(master)
          source.start(t)
        } else {
          hiss(1100, 0.16, 0.19)
          note(290, 0.12, 0.05, 0, 90)
        }
        'bridge' === which && [659, 831, 988, 1318].forEach((n, j) => note(n, 0.33, 0.08, 0.05 + 0.055 * j))
      }
      if ('rush' === which) {
        const pitch = [330, 392, 494][id]
        note(pitch, 0.24, 0.075, 0, 1.5 * pitch)
        note(2 * pitch, 0.2, 0.045, 0.08)
      }
      'combo' === which && [523, 659, 784].forEach((n, i) => note(n, 0.28, 0.114, 0.065 * i))
      'miss' === which && note(369, 0.41, 0.15, 0, 122)
      if ('alarm' === which) {
        note(488, 0.19, 0.085)
        note(391, 0.22, 0.078, 0.156)
      }
      'rise' === which && note(255 + 7 * id, 0.22, 0.057, 0, 555 + 9 * id)
    },
    update(on, mute, inPlay, currentRound) {
      playing = inPlay
      round = currentRound
      active = on
      muted = mute
      gate()
    },
    status() {
      return ctx ? (shared ? 'bus:' : '') + ctx.state : 'none'
    },
  }
}
