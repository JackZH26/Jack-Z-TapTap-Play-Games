import { decoded } from './audio-bank.js'

export const scores = [
  {
    title: '草莓湾大巡游',
    bpm: 135,
    beats: 4,
    root: 60,
    swing: 0.06,
    tone: 'keys',
    tune: ['3.56.5.3', '2.3.5...', '6.85.3.2', '3...2...', '3.56.8.9', '8.5.32..', '4.3.2.75', '1...5.2.'],
    bass: [1, 3, 4, 5, 6, 3, 4, 5],
  },
  {
    title: '薄荷冰橇赛',
    bpm: 144,
    beats: 4,
    root: 62,
    swing: 0,
    tone: 'glass',
    tune: ['8...5.3.', '..2.5...', '6..78...', '5.....2.', '3...6.5.', '..9.8...', '7..53.2.', '5.......'],
    bass: [1, 5, 6, 4, 3, 4, 2, 5],
  },
  {
    title: '桃花蹦蹦车',
    bpm: 140,
    beats: 3,
    root: 65,
    swing: 0,
    tone: 'harp',
    tune: ['6.58..', '3...2.', '1.23.5', '2.....', '6.58.9', '8..65.', '3.1.2.', '1....5'],
    bass: [6, 3, 4, 5, 6, 1, 2, 1],
  },
  {
    title: '柠檬汽水派对',
    bpm: 134,
    beats: 4,
    root: 57,
    swing: 0.19,
    tone: 'pluck',
    tune: ['.35.6..5', '3.1..23.', '4..36.5.', '..2.5...', '.68.9..8', '5.3..56.', '4..32.1.', '..5..7..'],
    bass: [1, 6, 4, 5, 4, 3, 2, 5],
  },
]

function voice(out, t, note, duration, amp, type = 'sine', attack = 0.017) {
  const ctx = out.context,
    o = ctx.createOscillator(),
    v = ctx.createGain()
  o.type = type
  o.frequency.value = 440 * 2 ** ((note - 69) / 12)
  v.gain.setValueAtTime(0, t)
  v.gain.linearRampToValueAtTime(amp, t + attack)
  v.gain.exponentialRampToValueAtTime(0.00001, t + duration)
  o.connect(v).connect(out)
  o.start(t)
  o.stop(t + duration + 0.01)
  o.onended = () => {
    o.disconnect()
    v.disconnect()
  }
}

export function playStep(out, score, i, t) {
  const { beats, bpm, root, tone, bass, tune, swing } = score,
    step = 30 / bpm
  const bar = Math.floor(i / (2 * beats)) % 8,
    k = i % (2 * beats),
    degree = bass[bar],
    m = Number(tune[bar][k])
  const pitch = (d) => root + [0, 2, 4, 5, 7, 9, 11][(d - 1) % 7] + 12 * Math.floor((d - 1) / 7)
  k % 2 && (t += step * swing)
  ;(!k || (4 === beats && 4 === k)) && voice(out, t, pitch(degree + (k ? 4 : 0)) - 24, 4 * step, 0.031)
  if (2 === k || k === 2 * beats - 2) {
    for (let j of [2, 4]) {
      voice(out, t + 0.009 * j, pitch(degree + j) - 12, 3 * step, 0.011, 'sine', 0.04)
    }
  } else {
    ;('harp' !== tone && 'glass' !== tone) ||
      voice(out, t, pitch(degree + [0, 2, 4, 7][k % 4]) - 12, 3 * step, 0.008)
  }
  if (!m) {
    return
  }
  const n = pitch(m),
    soft = 'glass' === tone,
    short = 'pluck' === tone
  voice(
    out,
    t,
    n,
    step * (soft ? 5 : short ? 1.65 : 3.6),
    0.032,
    short ? 'triangle' : 'sine',
    soft ? 0.032 : 0.013,
  )
  voice(out, t, n + (soft ? 19 : 12), step * (soft ? 2.8 : 1.6), soft ? 0.008 : 0.006)
  ;(soft || 'keys' === tone) && voice(out, t + 1.5 * step, n, 2.6 * step, 0.004)
}

export class Music {
  constructor() {
    this.cache = new Map()
    this.playhead = [0, 0, 0, 0]
  }
  duck(scale, duration) {
    if (!this.out) {
      return
    }
    const t = this.out.context.currentTime
    if (t < this.releaseAt && this.reduction < scale) {
      return
    }
    const curve = this.out.gain
    curve.cancelScheduledValues(t)
    curve.setTargetAtTime(scale, t, 0.016)
    this.releaseAt = t + duration
    this.reduction = scale
    curve.setTargetAtTime(1, this.releaseAt, 0.106)
  }
  leave() {
    const old = this.out
    if (!old) {
      return
    }
    const t = old.context.currentTime
    old.gain.cancelScheduledValues(t)
    old.gain.setTargetAtTime(0, t, 0.014)
    if (this.player) {
      this.playhead[this.theme] = (Math.max(0, t - this.started) + this.offset) % this.player.buffer.duration
      this.player.stop(t + 0.075)
    }
    this.out = this.player = this.back = null
    this.releaseAt = 0
    setTimeout(() => old.disconnect(), 130)
  }
  update(ctx, bus, theme, session) {
    this.out && this.theme !== theme && this.leave()
    const now = ctx.currentTime,
      score = scores[theme]
    if (!this.out) {
      this.theme = theme
      const out = (this.out = ctx.createGain())
      out.connect(bus || ctx.destination)
      this.next = now + 0.58
      this.i = 0
      const track = this.cache.has(theme)
        ? Promise.resolve(this.cache.get(theme))
        : decoded(ctx, 'bay' + theme, session)
      track
        .then((buffer) => {
          if (this.out !== out || session.signal.aborted || 'running' !== ctx.state) {
            return
          }
          this.cache.set(theme, buffer)
          this.cache.size > 2 && this.cache.delete(this.cache.keys().next().value)
          const t = ctx.currentTime,
            src = ctx.createBufferSource(),
            gain = ctx.createGain()
          this.player = src
          src.buffer = buffer
          src.loop = !0
          gain.gain.setValueAtTime(0, t)
          gain.gain.linearRampToValueAtTime(0.279, t + 0.19)
          src.connect(gain).connect(out)
          src.onended = () => {
            src.disconnect()
            gain.disconnect()
          }
          this.back && this.back.gain.setTargetAtTime(0, t, 0.021)
          this.started = t
          this.offset = this.playhead[theme]
          src.start(t, this.offset)
        })
        .catch(() => {})
    }
    if (!(this.player || this.next > now + 0.2)) {
      if (!this.back) {
        this.back = ctx.createGain()
        this.back.gain.value = 0.46
        this.back.connect(this.out)
      }
      this.next < now && (this.next = now + 0.012)
      while (this.next < now + 0.2) {
        playStep(this.back, score, this.i++, this.next)
        this.next += 30 / score.bpm
      }
    }
  }
}
