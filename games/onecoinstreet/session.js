let audio,
  out,
  muted = !1,
  active = !0

const key = 'onecoinstreet.v1'

export const archive = {
  max: 0,
  best: 0,
  stubs: {},
  mute: !1,
  checkpoint: null,
  arc: null,
  records: {},
  days: [],
  giants: [],
  album: [],
  wins: {},
  tape: null,
}

try {
  const data = JSON.parse(localStorage.getItem(key) || '{}')
  if (
    Number.isInteger(data.max) &&
    data.max >= 0 &&
    data.max <= 7 &&
    data.stubs &&
    Number.isSafeInteger(data.best)
  ) {
    for (const name of Object.keys(archive)) {
      Object.hasOwn(data, name) && (archive[name] = data[name])
    }
  }
} catch {}

export function persist() {
  try {
    const data = JSON.stringify(archive)
    localStorage.setItem(key, data)
  } catch {}
}

export function wake() {
  try {
    if (!audio) {
      audio = new AudioContext()
      if (audio) {
        out = audio.createGain()
        out.connect(audio.destination)
      }
    }
    'suspended' === audio?.state && audio.resume().catch(() => {})
    volume()
  } catch {}
}

export function audioState() {
  return audio ? '' + audio.state : 'none'
}

export function volume(run = active, mute = muted) {
  active = run
  muted = mute
  out && (out.gain.value = !active || document.hidden || muted || archive.mute ? 0 : 1)
}

const notes = {
  A: 330,
  B: 660,
  C: 277,
  D: 145,
  E: 196,
  F: 440,
  G: 554,
  T: 880,
}

export function sound(key, delay = 0) {
  if (!out || !active || archive.mute || muted || document.hidden || 'running' !== audio.state) {
    return
  }
  const hz = notes[key] || key
  const time = audio.currentTime + delay,
    osc = audio.createOscillator(),
    g = audio.createGain()
  osc.type = hz <= 200 ? 'triangle' : 'sine'
  osc.frequency.setValueAtTime(1.25 * hz, time)
  osc.frequency.exponentialRampToValueAtTime(hz, time + 0.035)
  g.gain.setValueAtTime(0.001, time)
  g.gain.exponentialRampToValueAtTime(0.15, time + 0.009)
  g.gain.exponentialRampToValueAtTime(0.0001, time + 0.32)
  osc.connect(g)
  g.connect(out)
  osc.start(time)
  osc.stop(time + 0.34)
}

