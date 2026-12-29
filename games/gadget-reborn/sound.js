import { soundtrack } from './music.js'

export function speaker() {
  let ctx,
    output,
    master,
    noise,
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
  return {
    unlock: function unlock() {
      if (!ctx) {
        try {
          let bus
          shared = !!bus
          ctx = bus?.context || new AudioContext()
          output = bus || ctx.destination
          master = ctx.createGain()
          master.connect(output)
          songs = soundtrack(ctx, master)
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
      const vary = 0.966 + 0.068 * Math.random()
      const click = (delay = 0) => {
        hiss(5200, 0.054, 0.244, delay)
        note(766 * vary, 0.075, 0.11, delay, 318)
      }
      const ding = (n, at = 0) => {
        note(n, 0.38, 0.078, at)
        note(2.02 * n, 0.17, 0.033, at)
      }
      if ('pick' === which) {
        note(460, 0.1, 0.084, 0, 735)
        hiss(1500, 0.082, 0.08)
      }
      if ('back' === which) {
        note(230, 0.16, 0.096, 0, 124)
        hiss(960, 0.122, 0.18)
      }
      if ('turn' === which) {
        hiss(1200, 0.315, 0.2)
        note(189, 0.205, 0.06, 0, 302)
      }
      if ('screw' === which) {
        for (let i = 0; i < 6; i++) {
          hiss(2200 - 121 * i, 0.058, 0.152, 0.051 * i)
          note(366 - 26 * i, 0.044, 0.03, 0.051 * i, 410)
        }
        click(0.332)
      }
      if ('snap' === which) {
        click()
        note(192 * vary, 0.159, 0.105, 0, 80)
        id && click(0.066)
      }
      if ('star' === which) {
        ding(659)
        ding(988, 0.11)
      }
      if ('work' === which) {
        switch (id) {
          case 18:
            ;[587, 740, 880].forEach((f, i) => ding(f, 0.14 + 0.185 * i))
            click(1.46)
            break

          case 29:
            for (const at of [0.2, 0.78, 1.4]) {
              hiss(2200, 0.41, 0.19, at)
              for (let i = 0; i < 14; i++) {
                note(323 + 20 * Math.sin(0.5 * i), 0.076, 0.052, at + 0.026 * i, 284)
              }
            }
            click(2.09)
            break

          case 1:
            ding(1046, 0.29)
            hiss(3400, 0.14, 0.41, 0.56)
            click(0.56)
            click(0.625)
            break

          case 0:
            click()
            for (let a of [0.23, 0.78, 1.36, 2.01]) {
              hiss(860, 0.61, 0.38, a)
              hiss(3300, 0.41, 0.138, a + 0.09)
              note(122, 0.6, 0.088, a, 71)
            }
            note(310, 0.23, 0.122, 1.62, 53)
            break

          case 17:
            hiss(360, 1.95, 0.34)
            note(65, 1.86, 0.052, 0, 182)
            break

          case 3:
            for (let i = 0; i < 4; i++) {
              click(0.81 + 0.175 * i)
            }
            break

          case 24:
            hiss(1450, 0.24, 0.14)
            click(1)
            ding(987, 1.06)
            break

          case 22:
            click()
            hiss(4200, 1.63, 0.1, 0.15)
            ;[330, 392, 494, 660].forEach((f, i) => ding(f, 0.45 + 0.27 * i))
            break

          case 12:
            note(291, 0.42, 0.1, 0.26, 1134)
            ding(880, 1.32)
            break

          case 5:
          case 13:
            note(146, 0.42, 0.118, 0.1, 88)
            ding(440, 0.18)
            ding(659, 0.68)
            break

          default:
            ;[523, 659, 784, 1047].forEach((n, i) => ding(n, 0.28 + 0.23 * i))
        }
      }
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
