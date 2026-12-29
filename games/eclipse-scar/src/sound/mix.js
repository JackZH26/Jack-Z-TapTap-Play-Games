import { bytes, canPrefetch } from '../stream.js'
import { browserState } from '../game/local.js'
import { clamp, distance } from '../game/dungeon.js'
import { Acoustics } from './space.js'
import { advanceDialogue, resumePosition } from './dialogue.js'

const first = new Set(['S01', 'sweep', 'strike0', 'death0', 'blade0'])
const score = {
  1: [1, 2, 3],
  2: [4],
  3: [22, 23],
  4: [5, 6],
  5: [10],
  7: [24],
  8: [25, 26, 27],
  9: [12],
  10: [16, 17],
  11: [19, 20],
  12: [28, 29],
  13: [14, 15],
  14: [18],
  16: [30, 31],
}
const signature = { 4: 293.66, 8: 116.54, 11: 220, 13: 349.23, 16: 73.42 }
const snd = (n) => 'S' + String(n).padStart(2, '0')
const rand = (a = 0.93, b = 1.06) => a + Math.random() * (b - a)
const path = (n) => (first.has(n) ? 'assets/' : 'packs/') + n + '.mp3'
const adjust = (node, v, t, r = 0.075) => {
  if (!node) return
  node.gain.cancelScheduledValues(t)
  node.gain.setTargetAtTime(v, t, r)
}
export class Score {
  constructor(read, caption) {
    this.read = read
    this.caption = caption
    this.enabled = false
    this.bank = new Map()
    this.chords = new Map()
    this.pieces = new Map()
    this.lock = new Map()
    this.sequence = 0
    this.voices = []
    this.focus = 0
    this.pending = new Map()
    this.cursors = new Map()
    this.silence = false
    this.locked = false
    this.title = ''
    this.line = 0
    this.voiceD = 0
    this.voices = []
    this.nowPlaying = null
  }
  get allowed() {
    return true && !document.hidden
  }
  status() {
    return this.ctx ? this.ctx.state : 'none'
  }
  open() {
    if (this.ctx) return
    const c = (this.ctx = new AudioContext({ latencyHint: 'interactive' }))
    const send = (out, level = 1) => {
      const m = c.createGain()
      m.gain.value = level
      m.connect(out)
      return m
    }
    const compressor = c.createDynamicsCompressor()
    compressor.threshold.value = -16
    compressor.ratio.value = 5
    compressor.attack.value = 0.004
    compressor.release.value = 0.24
    // Preserve a little under 2 dB of headroom for the sword, blast and
    // dialogue transients arriving on the same audio quantum.
    this.output = send(c.destination, 0.795)
    compressor.connect(this.output)
    this.master = send(compressor, 0)
    this.fx = send(this.master)
    this.song = send(this.master)
    this.speech = send(this.master)
    this.air = send(this.fx, 0.14)
    const ir = c.createBuffer(2, Math.ceil(c.sampleRate * 1.45), c.sampleRate)
    const noise = (this.noise = c.createBuffer(1, c.sampleRate * 3, c.sampleRate)),
      data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    for (let j = 0; j < 2; j++) {
      const samples = ir.getChannelData(j)
      for (let i = 950; i < ir.length; i++)
        samples[i] = data[(i * 11 + j * 14955) % data.length] * Math.pow(1 - i / ir.length, 4.2)
    }
    this.reverb = c.createConvolver()
    this.reverb.buffer = ir
    this.ear = new Acoustics(c, this.fx, this.reverb, noise)
    const fog = c.createBufferSource()
    fog.loop = true
    fog.buffer = noise
    const filter = (this.filter = c.createBiquadFilter())
    filter.type = 'lowpass'
    filter.frequency.value = 1600
    fog.connect(filter).connect(this.air)
    fog.start()
    for (let i of first) this.get(i)
  }
  unlock() {
    if (!this.allowed) return
    try {
      this.open()
      this.enabled = true
      if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {})
      this.volume()
      if (this.locked || !canPrefetch()) return
      this.switchTo(this.desired())
      const list = [
        'catch0',
        'p0',
        'pike0',
        'arc0',
        'maul0',
        'gate0',
        'shatter0',
        'blade1',
        'bark1',
        'cryptfall',
        'roar0',
        'roar1',
        'crownbreak',
        'death1',
        'icefall',
        'sunfall',
        'surge',
        'strike1',
        'vesper',
        'p3',
        'p7',
        'p9',
      ]
      if (!this.prepared || this.warmSignal?.aborted) {
        this.prepared = true
        const signal = (this.warmSignal = browserState.signal)
        const pump = async () => {
          while (list.length && !this.locked && !signal?.aborted && canPrefetch()) await this.get(list.shift())
        }
        pump()
        pump()
      }
    } catch {}
  }
  volume() {
    const c = this.ctx
    if (!c) return
    const { save } = this.read()
    const t = c.currentTime
    this.silence = !this.allowed || false || save.muted || !this.enabled || this.locked
    adjust(this.fx, save.sound, t)
    adjust(this.speech, save.sound, t)
    adjust(this.song, save.music * (this.line ? 0.41 : 1) * (this.locked ? 0.26 : 1), t, 0.26)
    if (this.silence) {
      this.ear?.quiet()
      this.master.gain.cancelScheduledValues(t)
      this.master.gain.setValueAtTime(0, t)
    } else adjust(this.master, 0.72, t, 0.026)
    for (const track of this.pieces.values()) {
      if (!true || !this.allowed || this.silence || this.locked) track.audio.pause()
      else if (track.name === this.title && track.audio.paused) track.audio.play().catch(() => {})
    }
    if (!this.allowed || this.silence) c.suspend().catch(() => {})
    else if (this.enabled && c.state === 'suspended') c.resume().catch(() => {})
    if ((!this.allowed || this.locked) && this.line && !this.heldLine) {
      this.heldLine = true
      this.voiceOffset = resumePosition(this, t)
      this.stopClip()
    } else if (!this.silence && this.heldLine && this.line) {
      this.heldLine = false
      this.play(snd(this.line), 0.89, 1, 0, true, this.voiceOffset)
    }
  }
  pause(value) {
    this.locked = value
    this.volume()
  }
  async get(n) {
    if (!this.ctx || !this.allowed || ((this.locked || !canPrefetch()) && !first.has(n))) return null
    if (!this.bank.has(n)) {
      const p = bytes(path(n))
        .then((b) => this.ctx.decodeAudioData(b))
        .catch(() => {
          this.bank.delete(n)
          return null
        })
      this.bank.set(n, p)
    }
    return this.bank.get(n)
  }
  desired() {
    const s = this.read()
    return s?.room?.id === 16 && !s.won ? 'm21' : s?.boss && !s.won ? 'm20' : s?.started && !s.won ? 'm11' : 'm10'
  }
  async switchTo(n) {
    if (!this.ctx || !this.enabled || this.locked || !canPrefetch() || !n || this.pending.has(n)) return
    if (this.title === n && this.pieces.has(n)) return
    this.title = n
    const c = this.ctx
    if (!this.pieces.has(n)) {
      this.pending.set(n, true)
      try {
        const raw = await bytes(path(n))
        if (this.locked || !canPrefetch() || n !== this.desired()) {
          if (n === this.title) this.title = ''
          return
        }
        const audio = new Audio(),
          url = URL.createObjectURL(new Blob([raw], { type: 'audio/mpeg' }))
        audio.loop = true
        audio.preload = 'auto'
        audio.src = url
        const offset = this.cursors.get(n)
        if (offset > 0)
          audio.addEventListener(
            'loadedmetadata',
            () => {
              if (Number.isFinite(audio.duration) && audio.duration > offset) audio.currentTime = offset
            },
            { once: true },
          )
        const g = c.createGain(),
          node = c.createMediaElementSource(audio)
        g.gain.value = 0
        node.connect(g).connect(this.song)
        this.pieces.set(n, { name: n, node, g, audio, url })
      } catch {
        if (this.title === n) this.title = ''
        this.retry = performance.now() + 6100
        return
      } finally {
        this.pending.delete(n)
      }
    }
    if (this.desired() !== n) return
    this.title = n
    for (const [name, d] of this.pieces) {
      if (name === n) {
        if (!this.silence && !this.locked) d.audio.play().catch(() => {})
        adjust(d.g, 0.7, c.currentTime, 0.55)
      } else {
        adjust(d.g, 0, c.currentTime, 0.37)
        clearTimeout(d.cool)
        d.cool = setTimeout(() => {
          if (d.name === this.title) return
          d.audio.pause()
          if (this.pieces.size > 2) {
            this.cursors.set(d.name, d.audio.currentTime)
            d.node.disconnect()
            d.g.disconnect()
            d.audio.removeAttribute('src')
            d.audio.load()
            URL.revokeObjectURL(d.url)
            this.pieces.delete(d.name)
          }
        }, 1760)
      }
    }
  }
  stopClip() {
    this.sequence++
    if (this.voice) {
      try {
        this.voice.stop()
      } catch {}
      this.voice = null
    }
  }
  stopLine() {
    this.stopClip()
    this.line = 0
    this.voiceD = this.voiceOffset = 0
    this.heldLine = false
    this.caption(0)
    if (this.ctx) this.volume()
  }
  scene(s) {
    this.ear?.quiet()
    this.stopLine()
    this.voices = s.revisit ? [] : !true ? [1] : [...(score[s.room.id] || [])]
    this.voiceD = 0.3
    if (!this.enabled) return
    if (this.voices.length) this.get(snd(this.voices[0]))
    if (!true) {
      this.title = ''
      this.ambience(s)
      return
    }
    this.switchTo(this.desired())
    this.ambience(s)
  }
  ambience(s) {
    if (!this.ctx) return
    const rain = [1, 5, 9, 13].includes(s.room.id),
      furnace = [6, 12, 15, 16].includes(s.room.id)
    const t = this.ctx.currentTime
    this.filter.frequency.setTargetAtTime(rain ? 3560 : furnace ? 378 : 656, t, 0.45)
    adjust(this.air, rain ? 0.12 : furnace ? 0.19 : 0.071, t, 0.51)
  }
  frame(s, dt, angle, chain) {
    this.angle = angle
    if (!this.enabled || !this.allowed || this.locked) return
    if (true && (!this.prepared || this.warmSignal?.aborted)) this.unlock()
    if (!this.silence) this.ear?.frame(s, angle, chain, this)
    const wanted = this.desired()
    if (true && wanted !== this.title && (this.retry || 0) < performance.now()) this.switchTo(wanted)
    if (advanceDialogue(this, dt, s.started)) {
      this.stopClip()
      this.voiceOffset = 0
      this.heldLine = false
      this.caption(this.line)
      this.volume()
      if (this.line) this.play(snd(this.line), 0.89, 1, 0, true)
      if (this.voices[0]) this.get(snd(this.voices[0]))
    }
    if (this.ctx.currentTime > this.focus) {
      this.focus = this.ctx.currentTime + rand(2.5, 5.8)
      if (s.room.id === 8) this.chime(155.56, 0.038)
      else if (s.room.id === 1) this.hiss(130, 210, 1.74, 0.063, rand(-0.7, 0.7))
      else if ([6, 12, 15, 16].includes(s.room.id)) this.hiss(950, 231, 0.61, 0.038, rand(-1, 1))
    }
  }
  route(node, level, pan, t, life, spoken = false, release = true) {
    const c = this.ctx
    const g = c.createGain(),
      p = c.createStereoPanner?.() || c.createGain()
    if (p.pan) p.pan.value = clamp(pan, -1, 1)
    node
      .connect(g)
      .connect(p)
      .connect(spoken ? this.speech : this.fx)
    if (!spoken) p.connect(this.ear.send)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(level, t + Math.min(0.006, life * 0.1))
    if (!release) g.gain.setValueAtTime(level, t + life * 0.91)
    g.gain.exponentialRampToValueAtTime(0.0001, t + life)
  }
  async play(name, volume = 0.75, rate = 1, pan = 0, voice = false, offset = 0) {
    if (!this.enabled || this.silence || !this.allowed || this.locked) return
    const c = this.ctx,
      now = c.currentTime,
      token = this.sequence
    if (!voice && now < (this.lock.get(name) || 0)) return
    this.lock.set(name, now + 0.085)
    const buf = await this.get(name)
    if (
      !buf ||
      !this.enabled ||
      this.silence ||
      !this.allowed ||
      this.locked ||
      (voice && this.sequence !== token) ||
      (!voice && c.currentTime - now > 0.4)
    )
      return
    if (offset >= buf.duration) return
    const src = c.createBufferSource()
    src.buffer = buf
    src.playbackRate.value = rate
    this.route(src, volume, pan, c.currentTime, (buf.duration - offset) / rate, voice, false)
    src.start(0, offset)
    if (voice) {
      this.voice = src
      this.voiceAt = c.currentTime - offset
    }
  }
  tone(a, b, d, g, pan = 0, delay = 0, wave = 'sine') {
    if (!this.enabled || this.silence) return
    const c = this.ctx,
      t = c.currentTime + delay,
      n = c.createOscillator()
    n.type = wave
    n.frequency.setValueAtTime(a, t)
    n.frequency.exponentialRampToValueAtTime(b, t + d * 0.78)
    this.route(n, g, pan, t, d)
    n.start(t)
    n.stop(t + d + 0.01)
  }
  hiss(a, b, d, g, pan = 0) {
    if (!this.enabled || this.silence) return
    const c = this.ctx,
      t = c.currentTime,
      src = c.createBufferSource(),
      f = c.createBiquadFilter()
    f.type = 'bandpass'
    f.Q.value = 1.05
    f.frequency.setValueAtTime(a, t)
    f.frequency.exponentialRampToValueAtTime(b, t + d * 0.71)
    src.buffer = this.noise
    src.loop = true
    src.connect(f)
    this.route(f, g, pan, t, d)
    src.start(t, rand(0, 2))
    src.stop(t + d)
  }
  chime(hz, volume = 0.125, pan = 0, delay = 0) {
    for (let k of [1, 2.005, 2.94, 4.47, 5.96])
      this.tone(hz * k, hz * k * 0.996, 2.43 / Math.sqrt(k), volume / k, pan, delay)
  }
  click(big = false) {
    this.tone(big ? 557 : 713, 210, 0.15, 0.051)
    this.hiss(1550, 810, 0.08, 0.069)
    if (big) this.chime(392, 0.053, 0.1, 0.021)
  }
  event(e, s) {
    if (e.type === 'start') this.ambience(s)
    // Preload the ending while the shards travel. Only a full set can trigger
    // Ira's line. If the player releases instantly, go straight to the farewell.
    if (e.type === 'finish') {
      this.stopLine()
      this.voices = []
      if (this.ctx) for (const clip of ['S33', 'S34', 'S35', 'sunfall']) this.get(clip)
    }
    if (e.type === 'mark' && s.final && e.n === 3) {
      this.voices = [33]
      this.voiceD = 0.14
    }
    if (e.type === 'phase' && s.room.id === 4) this.voices = [8]
    if (e.type === 'phase' && s.room.id === 16 && e.phase === 3) this.voices = [32]
    if (e.type === 'victory' && e.id === 16) {
      this.stopLine()
      this.voices = [34, 35]
      this.voiceD = 0.39
    }
    if (!this.enabled || this.silence || !this.allowed) return
    let dx = e.x - s.p.x,
      dz = e.z - s.p.z
    const yaw = this.angle || 0
    if (e.shape === 'line' && e.r > 0) {
      // Long cross-cuts start outside the room. Project to the nearest audible point.
      const x = Math.sin(e.a || 0),
        z = Math.cos(e.a || 0),
        k = clamp(-dx * x - dz * z, 0, e.r)
      dx += k * x
      dz += k * z
    }
    const pan = clamp((dx * Math.cos(yaw) - dz * Math.sin(yaw)) * 0.139, -0.93, 0.93)
    const attenuation = 1 / (1 + 0.0038 * (dx * dx + dz * dz))
    const sample = (name, g = 0.7, k = rand()) => this.play(name, g * attenuation, k, pan)
    switch (e.type) {
      case 'foot': {
        const step = clamp((e.speed || 4) * 0.127 + 0.23, 0.35, 1.22),
          position = pan + (e.side || 0) * 0.064
        this.tone((e.wet ? 150 : 112) * rand(0.93, 1.07), 38, 0.104, 0.112 * step, position)
        this.hiss(e.wet ? 3100 : 1420, e.wet ? 900 : 310, 0.158, 0.089 * step, position)
        if (!e.wet) this.tone(812, 197, 0.046, 0.021 * step, position, 0.014)
        break
      }
      case 'mark':
        this.chime([0, 391.995, 493.88, 587.33][e.n], 0.086, pan)
        break
      case 'swing':
        this.hiss([420, 770, 178, 1195][e.tag], [2440, 4360, 774, 2860][e.tag], e.wind, 0.134, pan)
        if (!e.skill)
          sample(
            ['blade0', 'pike0', 'maul0', 'arc0'][e.tag],
            0.46,
            [1.03, 0.965, 0.91][e.turn] * rand(0.985, 1.024),
          )
        break
      case 'edge': {
        const g = e.skill ? 1.24 : e.turn === 2 ? 1 : 0.72
        if (e.tag === 0) {
          this.hiss(4590, 680, 0.114, 0.093 * g, pan)
          this.tone(1610, 822, 0.099, 0.038 * g, pan)
        } else if (e.tag === 1) {
          this.hiss(7650, 1370, 0.126, 0.092 * g, pan)
          this.tone(1540, 1478, 0.25, 0.043 * g, pan)
          this.tone(2306, 2250, 0.192, 0.019 * g, pan, 0.016)
        } else if (e.tag === 2) {
          this.tone(115, 39, 0.26, 0.214 * g, pan)
          this.tone(173, 165, 0.74, 0.092 * g, pan)
          this.tone(426, 408, 0.71, 0.044 * g, pan, 0.021)
          this.hiss(1480, 142, 0.221, 0.177 * g, pan)
        } else {
          this.tone(369, 1108, 0.105, 0.059 * g, pan)
          this.tone(739, 732, 0.36, 0.047 * g, pan, 0.042)
          this.tone(1108, 1104, 0.249, 0.027 * g, pan, 0.056)
        }
        break
      }
      case 'swap':
        sample('blade1', 0.43)
        this.click()
        break
      case 'hit':
        sample(e.heavy ? 'strike1' : 'strike0', e.heavy ? 0.83 : 0.49)
        this.tone(e.heavy ? 148 : 103, 36, 0.177, e.heavy ? 0.35 : 0.192, pan)
        break
      case 'hurt':
        sample('p' + [0, 3, 7, 9][s.hits % 4], 0.68)
        sample('strike1', 0.62)
        this.tone(102, 31, 0.47, 0.37, pan)
        break
      case 'cast':
        sample(['sweep', 'surge', 'maul0', 'arc0'][e.tag], 0.72, 0.87)
        this.tone([165, 249, 104, 185][e.tag], 49, 0.38, 0.172, pan)
        break
      case 'weights':
        sample('maul0', 0.63, 0.64)
        this.tone(276, 37, 0.56, 0.3, pan)
        this.chime(146.82, 0.15, pan)
        break
      case 'recovered':
        this.chime(523.25, 0.075, pan)
        this.chime(783.99, 0.082, pan, 0.095)
        break
      case 'wind':
        if (!e.boss && e.name === 'thrust') {
          // Windlass, then the pawl. Leave a gap before the actual bowstring.
          this.hiss(1830, 433, e.len * 0.36, 0.063 * attenuation, pan)
          this.tone(340, 128, 0.064, 0.059 * attenuation, pan, 0.033, 'triangle')
        }
        break
      case 'releaseStroke': {
        if ((this.airAt ?? -1) + 0.061 > this.ctx.currentTime && e.height < 3) break
        this.airAt = this.ctx.currentTime
        const d = attenuation * (s.brace?.major ? 0.54 : 1)
        if (e.kind === 'archer') {
          this.hiss(7230, 1470, 0.198, 0.25 * d, pan)
          this.tone(491, 96, 0.136, 0.159 * d, pan, 0, 'triangle')
        } else if (e.kind === 'hound') {
          this.hiss(320, 1150, 0.238, 0.16 * d, pan)
          this.tone(126, 69, 0.235, 0.097 * d, pan, 0, 'triangle')
        } else if (e.kind === 'witch' || e.kind === 'mother' || e.kind === 'severin') {
          const note = e.kind === 'mother' ? 196 : e.kind === 'witch' ? 155.56 : 293.66
          this.tone(note * 0.515, note * 1.45, 0.192, 0.096 * d, pan)
          this.hiss(384, 3506, 0.224, 0.139 * d, pan)
        } else {
          const iron = ['heavy', 'demon', 'bell'].includes(e.kind)
          const hand = e.back || (e.kind === 'bell' && e.name === 'sweep') ? 1 : -1
          this.hiss(
            iron ? 92 : 301,
            iron ? 1240 : 3240,
            0.193,
            d * (iron ? 0.221 : 0.162),
            pan * 0.74 + hand * 0.26,
          )
          this.hiss(iron ? 531 : 3924, iron ? 137 : 632, 0.137, d * 0.098, pan * 0.74 - hand * 0.26)
          if (iron) this.tone(134, 57, 0.192, 0.099 * d, pan, 0, 'triangle')
        }
        break
      }
      case 'riposteCue':
        this.tone(1244.51, 1244.51, 0.192, 0.117)
        this.tone(1864.66, 1864.66, 0.239, 0.102, 0, 0.037)
        this.hiss(1430, 6070, 0.098, 0.13)
        break
      case 'impact': {
        const room = s.room.id,
          root = signature[room]
        if (root) {
          if ((this.reportedAt ?? -1) + 0.068 > this.ctx.currentTime) break
          this.reportedAt = this.ctx.currentTime
          if (room === 4) {
            sample('shatter0', 0.57, 1.13)
            this.chime(root, 0.117, pan)
            this.chime(root * 1.5, 0.045, -pan, 0.076)
            this.hiss(8900, 1150, 0.453, 0.22, pan)
          } else if (room === 8) {
            sample('icefall', e.name === 'ring' ? 0.56 : 0.71, e.name === 'bell' ? 0.84 : 1.16)
            this.chime(e.name === 'bell' ? root : root * 2, 0.177, pan)
            this.tone(63, 36, 0.425, 0.192, pan)
          } else if (room === 11) {
            sample('blade1', 0.643, e.name === 'twin' ? 1.36 : 0.87)
            this.hiss(430, 5100, 0.241, 0.39, pan)
            this.tone(1178, 249, 0.44, 0.092, pan)
            this.tone(384, 123, 0.243, 0.102, -pan, 0.033)
          } else if (room === 13) {
            sample('surge', 0.636, rand(0.69, 1.12))
            this.hiss(4650, 510, 0.63, 0.318, pan)
            for (let i = 0; i < 4; i++)
              this.tone(167 - i * 23, 251 + i * 108, 0.163, 0.055, i % 2 ? pan : -pan, 0.067 * i)
          } else {
            if (e.name === 'sickle' || e.name === 'scar' || e.name === 'backlash') {
              const side = e.name === 'backlash' ? -1 : 1
              // A short low clang followed by the clapper and the smaller links.
              this.chime(side < 0 ? 164.4 : 109.21, 0.132, -0.41 * side)
              for (let i = 0; i < 7; i++) {
                const f = 2791 / (1 + (i % 3) * 0.34),
                  g = i / 6
                this.tone(
                  f,
                  f * 0.88,
                  0.061,
                  0.047,
                  pan * 0.29 + 0.71 * (2 * g - 1) * side,
                  0.051 * g + 0.31 * g * g,
                )
                this.tone(f * 1.612, f * 1.42, 0.053, 0.022, pan, 0.051 * g + 0.31 * g * g)
              }
              this.hiss(434, 3028, 0.31, 0.194, -0.33 * side)
            }
            sample('cryptfall', 0.717, 0.78)
            this.tone(55, 37.1, 0.693, 0.214, pan, 0, 'triangle')
            this.hiss(1716, 159, 0.51, 0.36, pan)
            this.hiss(7352, 1271, 0.211, 0.128, -pan)
          }
          if (e.major) this.tone(104, 33, 0.46, 0.311, pan)
          break
        }
        if (e.name === 'bolt') {
          this.hiss(6190, 990, 0.109, 0.131 * attenuation, pan)
          break
        }
        if (e.name === 'pyre') {
          this.tone(217, 61, 0.31, 0.12 * attenuation, pan)
          sample('arc0', 0.37, 0.69)
          break
        }
        if (e.name === 'pounce') {
          this.hiss(1372, 143, 0.116, 0.221 * attenuation, pan)
          break
        }
        if (e.name === 'briar') {
          sample('strike1', 0.64, 0.64)
          this.hiss(620, 3250, 0.42, 0.26, pan)
        }
        if (e.major) {
          sample('cryptfall', 0.64)
          this.tone(104, 24, 0.47, 0.41, pan)
        } else this.hiss(960, 170, 0.18, 0.14, pan)
        break
      }
      case 'tell':
        if (e.major) {
          if ((this.primedAt ?? -1) + 0.068 > this.ctx.currentTime) break
          this.primedAt = this.ctx.currentTime
          const root = signature[s.room.id] || 196
          this.tone(root * 0.57, root * 2, e.len * 0.89, 0.147, pan)
          this.tone(root * 1.116, root * 3.753, e.len * 0.93, 0.077, pan)
          if (s.room.id === 11) this.hiss(910, 4810, 0.299, 0.293, pan)
          if (s.room.id === 8) this.chime(root * 2, 0.062, pan)
          if (s.room.id === 16) this.hiss(86, 291, e.len * 0.52, 0.32, pan)
        } else if (e.name === 'briar') {
          this.hiss(165, 2100, 1.35, 0.14, pan)
          sample('strike0', 0.38, 0.56)
        } else if (e.name === 'pounce') sample('bark1', 0.51)
        break
      case 'shatter':
        sample('crownbreak')
        break
      case 'armed':
      case 'ward':
        this.chime(659.25, 0.075)
        break
      case 'counter':
        sample('catch0', 0.95)
        this.chime(784, 0.187, pan)
        break
      case 'evade':
        this.tone(364, 1052, 0.32, 0.21, pan)
        break
      case 'lift':
        if (e.name === 'leap') {
          sample('maul0', 0.49, 0.73)
          this.hiss(128, 2186, 0.67, 0.23, pan)
        } else if (e.name === 'lunge') sample('blade1', 0.57, 0.72)
        else this.hiss(271, 1910, 0.43, 0.167, pan)
        break
      case 'land':
        if (e.name === 'pounce') {
          this.tone(87, 39, 0.146, 0.151 * attenuation, pan)
          this.hiss(1977, 626, 0.187, 0.14 * attenuation, pan)
        } else if (e.name === 'leap') {
          sample('cryptfall', 0.46, 0.81)
          this.tone(112, 26, 0.46, 0.448, pan)
        } else sample('strike0', 0.32, 0.73)
        break
      case 'vault':
        sample(['blade1', 'pike0', 'maul0', 'arc0'][e.tag], 0.68, 1.115)
        sample('sweep', 0.53, 0.72)
        this.hiss(131, 3501, e.wind - 0.083, 0.22, pan)
        this.chime(783.99, 0.084, pan, 0.076)
        this.chime(1174.66, 0.046, pan, 0.166)
        break
      case 'plunge':
        sample('strike1', 0.63, 0.82)
        sample('shatter0', 0.44, 1.26)
        this.tone(148, 34, 0.63, 0.46, pan)
        this.hiss(2816, 245, 0.477, 0.228, pan)
        break
      case 'dash':
        sample('sweep', 0.48, 1.24)
        this.hiss(171, 1140, 0.3, 0.41)
        break
      case 'approach':
        this.chime(e.last ? 146.83 : 293.66, e.last ? 0.145 : 0.067)
        if (e.last) {
          this.chime(110, 0.106, 0, 0.34)
          this.tone(86, 32, 1.26, 0.217)
        }
        break
      case 'arrival':
        this.chime(signature[s.room.id] || 164.81, 0.167, pan)
        this.hiss(2287, 166, 0.66, 0.19, pan)
        this.tone(124, 45, 0.55, 0.253, pan)
        break
      case 'phase': {
        const id = s.room.id
        sample('roar1', id === 16 ? 0.8 : 0.47, { 4: 1.21, 8: 0.77, 11: 1.07, 13: 1.32, 16: 0.89 }[id] || 1)
        sample(
          id === 4
            ? 'shatter0'
            : id === 8
              ? 'icefall'
              : id === 11
                ? 'crownbreak'
                : id === 13
                  ? 'surge'
                  : 'cryptfall',
          0.54,
          e.phase === 3 ? 0.91 : 1.07,
        )
        this.hiss(5100, 990, 0.204, 0.194, pan)
        break
      }
      case 'clasp': {
        const f = signature[s.room.id] || 220
        this.tone(e.top ? 225 : 141, 62, 0.11, 0.19 * attenuation, pan)
        this.chime(f * (e.top ? 1.5 : 0.5), 0.051 * attenuation, pan)
        this.hiss(4990, 451, 0.082, (e.top ? 0.12 : 0.236) * attenuation, pan)
        if (!e.top) sample('strike0', 0.22, 0.63)
        break
      }
      case 'death':
        sample(e.boss ? 'roar0' : e.obj ? 'shatter0' : s.kills % 2 ? 'death0' : 'death1', e.boss ? 0.92 : 0.39)
        break
      case 'release':
        sample('shatter0', 0.72)
        this.tone(232, 36, 0.63, 0.29)
        break
      case 'portal':
        sample('gate0', 0.72, 1)
        this.tone(65, 97, 0.8, 0.25)
        break
      case 'victory':
        if (e.wonGame) {
          this.play('sunfall', 0.68, 1, 0)
          this.tone(58, 29.37, 1.65, 0.27, 0, 0.36)
          for (const [i, n] of [146.83, 220, 293.66, 440, 587.33].entries())
            this.chime(n, 0.087, (i % 2 ? 1 : -1) * 0.43, 0.57 + 0.19 * i)
          break
        }
        sample('vesper', 0.71, 1)
        for (let i = 0; i < 4; i++) this.chime([293.66, 440, 587.33, 739.99][i], 0.106, 0, 0.117 * i)
        break
      case 'fail':
        sample('cryptfall')
        this.chime(73.42, 0.174)
        break
    }
  }
}
