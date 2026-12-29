'use strict'

const $ = (id) => document.getElementById(id),
  locale = window.localText

const riverSession = {
  ready: !1,
  safe: {},
}

const isDemo = () => !1

const SAVE_KEY = 'ruzi.river.v1'

let db = {},
  memory = {}

try {
  db = window.localStorage
} catch {}

try {
  memory = JSON.parse(db.getItem?.(SAVE_KEY) || '{}') || {}
} catch {}

const blankStats = () => ({
  wrong: 0,
  hinted: !1,
  carp: 0,
  score: 0,
  long: !1,
  combo: 0,
  high: 0,
})

const profile = {
  chapter: 0,
  step: 0,
  best: 0,
  marks: [],
  stats: blankStats(),
  seen: [],
  mistakes: [],
  sound: !0,
  music: !0,
  locale: '',
  ...memory,
}

function storeProgress() {
  if (!isDemo()) {
    try {
      const s = JSON.stringify(profile)
      db.setItem(SAVE_KEY, s)
    } catch {}
  }
}

function pulse(style = 'light') {
  if (!isDemo()) {
    try {
      navigator.vibrate?.('medium' === style ? 17 : 8)
    } catch {}
  }
}

const MEDIA = [
  'sound/riverbank.mp3',
  'packs/voices.mp3',
  'packs/river.mp3',
  'packs/gallery.mp3',
  'packs/tales1.mp3',
  'packs/tales2.mp3',
  'packs/tales3.mp3',
  'packs/tales4.mp3',
  'packs/words.mp3',
  'packs/examples.mp3',
  'packs/poems.mp3',
]

const sounds = {
  ctx: null,
  files: [],
  music: null,
  voice: null,
  started: !1,
  serial: 0,
  preload: [],
  get muted() {
    return !profile.sound
  },
  get allowed() {
    return !this.muted && !document.hidden && 'pause' !== modal
  },
  prepare(i) {
    if (!this.ctx) {
      return Promise.resolve(null)
    }
    if (0 !== i && 2 !== i) {
      this.preload = this.preload.filter((n) => n !== i)
      this.preload.push(i)
      this.preload.length > 3 && (this.files[this.preload.shift()] = null)
    }
    if (!this.files[i]) {
      const result = fetch(MEDIA[i])
        .then((r) => {
          if (!r.ok) {
            throw Error('clip')
          }
          return r.arrayBuffer()
        })
        .then((b) => this.ctx.decodeAudioData(b))
        .catch(() => {
          this.files[i] === result && (this.files[i] = null)
          return null
        })
      this.files[i] = result
    }
    return this.files[i]
  },
  ensure() {
    if (this.allowed) {
      if (!this.ctx) {
        try {
          this.ctx = new (window.AudioContext || window.webkitAudioContext)()
        } catch {
          return
        }
        this.ctx.onstatechange = () => {
          if ('running' === this.ctx.state && this.allowed) {
            this.tune()
            this.flush()
          }
          syncAural()
        }
      }
      'running' !== this.ctx.state &&
        this.ctx
          .resume()
          .then(() => this.flush())
          .catch(() => {})
      this.prepare(0)
      this.tune()
      'running' === this.ctx.state && this.flush()
    }
  },
  sync() {
    this.allowed ? this.ensure() : this.ctx?.suspend().catch(() => {})
  },
  flush() {
    if (this.allowed && 'running' === this.ctx?.state && this.pending) {
      const k = this.pending
      this.pending = ''
      this.speak(k)
    }
  },
  async tune() {
    if (!this.ctx || this.music || !profile.music || isDemo() || !this.allowed || 'running' !== this.ctx.state) {
      return
    }
    const b = await this.prepare(2)
    if (!b || this.music || !profile.music || isDemo() || !this.allowed) {
      return
    }
    const c = this.ctx,
      s = c.createBufferSource(),
      g = c.createGain()
    s.buffer = b
    s.loop = !0
    g.gain.value = this.voice ? 0.09 : 0.31
    s.connect(g)
    g.connect(c.destination)
    s.start()
    this.music = {
      s,
      g,
    }
  },
  stopMusic() {
    if (this.music) {
      try {
        this.music.s.stop()
      } catch {}
      this.music = null
    }
  },
  level(gain) {
    if (this.music) {
      const g = this.music.g.gain,
        t = this.ctx.currentTime
      g.cancelScheduledValues(t)
      g.setTargetAtTime(gain, t, 0.1)
    }
  },
  stop() {
    ++this.serial
    this.pending = ''
    if (this.voice) {
      const c = this.ctx,
        v = this.voice
      v.g.gain.setTargetAtTime(0.0001, c.currentTime, 0.012)
      try {
        v.source.stop(c.currentTime + 0.055)
      } catch {}
      this.voice = null
    }
    this.level(0.31)
    document.body.classList.remove('voicing')
  },
  async speak(k) {
    this.stop()
    if (!AUDIO_MAP[k] || !this.allowed) {
      return !1
    }
    if (!this.ctx || 'running' !== this.ctx.state) {
      this.pending = k
      this.ensure()
      return !1
    }
    const id = this.serial,
      [i, a, d] = AUDIO_MAP[k],
      buf = await this.prepare(i)
    if (!buf && id === this.serial && '' === modal && 'practice' === mode) {
      studyAssist = !0
      task.reveal = !0
      paintPrompt()
      message(T('可看拼音再选', 'Use the pinyin to choose.'))
    }
    if (!buf && id === this.serial && 'readGame' === modal) {
      leafPending = 'audio'
      showSheet()
      $('leafTip') &&
        ($('leafTip').textContent = T('声音暂时没加载，试试拼音。', 'Audio unavailable. Use the pinyin.'))
    }
    if (!buf || id !== this.serial || !this.allowed) {
      return !1
    }
    const c = this.ctx,
      s = c.createBufferSource(),
      g = c.createGain()
    this.voice = {
      source: s,
      g,
      key: k,
      end: c.currentTime + d,
    }
    this.level(0.065)
    g.gain.value = 0.87
    s.buffer = buf
    s.connect(g)
    g.connect(c.destination)
    document.body.classList.add('voicing')
    s.onended = () => {
      if (this.voice?.source === s) {
        this.voice = null
        this.level(0.31)
        document.body.classList.remove('voicing')
      }
    }
    s.start(0, a, d)
    return !0
  },
  async play(k, vol = 0.37) {
    if (!this.allowed || !this.ctx || 'running' !== this.ctx.state || !AUDIO_MAP[k]) {
      return
    }
    const [i, a, d] = AUDIO_MAP[k],
      b = await this.prepare(i)
    if (!b || !this.allowed) {
      return
    }
    const c = this.ctx,
      s = c.createBufferSource(),
      g = c.createGain()
    s.buffer = b
    g.gain.value = vol
    s.connect(g)
    g.connect(c.destination)
    s.start(0, a, d)
  },
}

function applySafe(s = {}) {
  riverSession.safe = s
  for (const k of ['top', 'right', 'bottom', 'left']) {
    document.documentElement.style.setProperty('--s-' + k, Math.max(0, Number(s[k]) || 0) + 'px')
  }
  riverSession.ready && layout()
}

document.addEventListener('visibilitychange', () => {
  riverSession.ready && syncRun()
})

for (const k of ['contextmenu', 'selectstart', 'gesturestart', 'dragstart']) {
  document.addEventListener(k, (e) => e.preventDefault(), {
    passive: !1,
  })
}
