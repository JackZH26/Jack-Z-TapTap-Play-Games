'use strict'

let ctx, bus, output, mixIn, source, sampleGain, media

let useElement = !1

let decode,
  request,
  cached = -1

let introSource

let epoch,
  wallEpoch,
  playingSample = -1,
  token = 0

function openAudio() {
  if (ctx || useElement) {
    return
  }
  try {
    framed
  } catch {}
  const AudioEngine = window.AudioContext || window.webkitAudioContext
  if (AudioEngine) {
    ctx = new AudioEngine({
      latencyHint: 'interactive',
    })
    output = ctx.createGain()
    output.connect(ctx.destination)
    mixIn = ctx.createWaveShaper()
    mixIn.curve = Float32Array.from(
      {
        length: 4097,
      },
      (_, i) => {
        const x = i / 2048 - 1,
          a = Math.abs(x)
        return a <= 0.68 ? x : Math.sign(x) * (0.68 + 0.245 * Math.tanh((a - 0.68) / 0.245))
      },
    )
    mixIn.connect(output)
    output.gain.value = muted ? 0 : 1
    queueMicrotask(primeSounds)
  } else {
    useElement = !0
    primeSounds()
  }
}

function unlockAudio() {
  try {
    openAudio()
    if (media?.paused && !media.ended && 'live' === mode && canPlay()) {
      media.currentTime = clock()
      playElement()
    }
    ctx && 'running' !== ctx.state && ctx.resume().catch(() => {})
  } catch {}
}

function setMuted(value) {
  muted = value
  media && (media.muted = muted)
  if (useElement) {
    for (const fx of voices) {
      fx.muted = muted
    }
  }
  if (output) {
    output.gain.cancelScheduledValues(ctx.currentTime)
    output.gain.setTargetAtTime(muted || !canPlay() ? 0 : 1, ctx.currentTime, 0.008)
  }
}

function playElement() {
  const player = media,
    op = token
  player.play().catch((e) => {
    op === token &&
      player === media &&
      (('NotAllowedError' === e.name && -1 === playingSample) ||
        (-1 !== playingSample ? silence() : audioError(op)))
  })
}

function elementTrack(i, from, preview = !1) {
  media = new Audio(asset(tracks[i].src))
  media.muted = muted
  media.volume = 0.89
  media.currentTime = from
  if (-1 !== playingSample) {
    media.onended = silence
    preview &&
      (media.ontimeupdate = () => {
        media.currentTime >= from + 8 && silence()
      })
  }
  playElement()
  return media
}

function decodeOpening(prefix, seconds, signal) {
  signal.aborted ||
    request?.signal !== signal ||
    prefix
      .arrayBuffer()
      .then((data) => ctx.decodeAudioData(data))
      .then((clip) => {
        signal.aborted ||
          request?.signal !== signal ||
          Math.abs(clip.duration - seconds) > 0.25 ||
          lastPlayed >= clip.duration - 0.25 ||
          ((!music || clip.duration > music.duration) && (music = clip))
      })
      .catch(() => {})
}

async function readOpening(response, signal) {
  const length = Number(response.headers.get('Content-Length'))
  const rate = length > 0 ? length / tracks[song].length : 0 === song ? 16000 : 0
  if (!rate || !response.body?.getReader) {
    return readBytes(response)
  }
  const reader = response.body.getReader(),
    chunks = []
  let bytes = 0,
    seconds = held < 3 ? 4 : 16
  while (1) {
    const { value, done } = await reader.read()
    if (done) {
      return new Blob(chunks).arrayBuffer()
    }
    chunks.push(value)
    bytes += value.byteLength
    while (seconds && bytes >= seconds * rate) {
      const prefix = new Blob(chunks).slice(0, Math.round(seconds * rate))
      16 === seconds && lastPlayed < 1.25
        ? setTimeout(decodeOpening, 1000 * (1.25 - lastPlayed), prefix, seconds, signal)
        : decodeOpening(prefix, seconds, signal)
      seconds = 4 === seconds ? 16 : 0
    }
  }
}

function soundtrack(i) {
  openAudio()
  if (useElement) {
    return Promise.resolve(elementTrack(i, held))
  }
  if (cached === i) {
    return decode
  }
  request?.abort()
  const pending = (request = new AbortController())
  cached = i
  const read = -1 === playingSample && held < 15 ? readOpening : readBytes
  decode = fetchFile(tracks[i].src, pending.signal, read)
    .then((data) => ctx.decodeAudioData(data))
    .then((buffer) => {
      request === pending && (request = null)
      return buffer
    })
    .catch((e) => {
      if (request === pending) {
        cached = -1
        request = null
      }
      throw e
    })
  return decode
}

function stopSource() {
  if (introSource) {
    introSource.onended = null
    introSource.stop()
    introSource.disconnect()
    introSource = null
  }
  if (media) {
    media.onended = media.ontimeupdate = null
    media.pause()
    media = null
  }
  if (source) {
    source.onended = null
    source.stop()
    source.disconnect()
    source = null
  }
  sampleGain?.disconnect()
  sampleGain = null
}

function silence() {
  stopSounds()
  token++
  if (request) {
    request.abort()
    request = null
    cached = -1
  }
  label('preview', 'preview')
  stopSource()
  playingSample = -1
  label('listen', 'listen')
  for (const row of $('tracks').children) {
    row.classList.remove('hearing')
  }
}

async function sample(i, full = !1) {
  const same = playingSample === i
  silence()
  if (same || !canPlay()) {
    return
  }
  unlockAudio()
  playingSample = i
  label('preview', 'stop')
  $('tracks').children[i].classList.add('hearing')
  const op = token
  try {
    const from = full ? 0 : tracks[i].preview || 1920 / tracks[i].bpm
    full && label('listen', 'stopSong')
    if (useElement) {
      elementTrack(i, from, !full)
      return
    }
    const buffer = await soundtrack(i)
    if (op !== token) {
      return
    }
    source = ctx.createBufferSource()
    source.buffer = buffer
    sampleGain = ctx.createGain()
    const s = ctx.currentTime,
      len = full ? buffer.duration : 8
    sampleGain.gain.setValueAtTime(0.001, s)
    sampleGain.gain.linearRampToValueAtTime(0.76, s + 0.07)
    sampleGain.gain.setValueAtTime(0.76, s + len - 0.5)
    sampleGain.gain.linearRampToValueAtTime(0.001, s + len)
    source.connect(sampleGain)
    sampleGain.connect(mixIn)
    source.onended = silence
    source.start(0, from, len)
  } catch {
    if (op === token) {
      silence()
      label('preview', 'retrySample')
    }
  }
}

function heardTime() {
  const ts = ctx.getOutputTimestamp?.(),
    now = performance.now()
  if (ts?.contextTime > 0 && Math.abs(ts.performanceTime - now) < 250) {
    const heard = ts.contextTime + (now - ts.performanceTime) / 1000
    if (heard <= ctx.currentTime + 0.01 && heard >= ctx.currentTime - 0.35) {
      return heard
    }
  }
  return ctx.currentTime - (ctx.outputLatency || 0)
}

const maxInputDelay = 1.5

function playableEnd() {
  if (!human || useElement) {
    return 1 / 0
  }
  const buffer = source?.buffer || music
  return buffer && (request || buffer !== music) ? buffer.duration - 0.2 : 1 / 0
}

function clock(stamp = performance.now()) {
  if (waiting) {
    return held
  }
  const now = performance.now() / 1000
  let elapsed = now - wallEpoch
  if (media && !media.paused) {
    elapsed = media.currentTime
    wallEpoch = now - elapsed
  } else if (media?.ended) {
    elapsed = tracks[song].length
  } else if (source && 'running' === ctx.state) {
    elapsed = heardTime() - epoch
    wallEpoch = now - elapsed
  }
  const at = elapsed - Math.max(0, Math.min(maxInputDelay, now - stamp / 1000))
  return Math.max(held, Math.min(at, playableEnd()))
}

function syncSound(buffer) {
  if (!buffer || useElement) {
    return
  }
  if ('running' !== ctx.state) {
    stopSource()
    return
  }
  if (source?.buffer === buffer) {
    return
  }
  source || (epoch = ctx.currentTime - (performance.now() / 1000 - wallEpoch))
  const seek = Math.max(held, ctx.currentTime - epoch + 0.02)
  if (seek >= buffer.duration) {
    return
  }
  if (source) {
    introSource = source
    introSource.onended = (e) => {
      e.target === introSource && (introSource = null)
    }
    introSource.stop(epoch + seek)
  }
  source = ctx.createBufferSource()
  source.buffer = buffer
  const musicLevel = ctx.createGain()
  musicLevel.gain.value = 0.89
  source.connect(musicLevel).connect(mixIn)
  source.start(epoch + seek, seek)
}

const sounds = new Map(),
  voices = new Set()

function primeSounds() {
  for (const name of ['hit', 'tail', 'ten', 'fifty', 'star']) {
    const path = 'sfx/' + name + '.wav'
    if (useElement) {
      const clip = new Audio(asset(path))
      clip.preload = 'auto'
      sounds.set(name, clip)
      continue
    }
    fetchFile(path, new AbortController().signal)
      .then((bytes) => ctx.decodeAudioData(bytes))
      .then((buffer) => sounds.set(name, buffer))
      .catch(() => {})
  }
}

function stopSounds() {
  for (const v of voices) {
    v.onended = null
    if (useElement) {
      v.pause()
    } else {
      v.stop()
      v.disconnect()
    }
  }
  voices.clear()
}

function playFx(name, rate = 1, volume = 1) {
  if (muted || !canPlay() || 'live' !== mode) {
    return
  }
  const buffer = sounds.get(name)
  if (!buffer) {
    return
  }
  if (useElement) {
    const v = buffer.cloneNode()
    v.volume = volume
    v.preservesPitch = !1
    v.playbackRate = rate
    voices.add(v)
    v.onended = () => voices.delete(v)
    v.play().catch(() => voices.delete(v))
    return
  }
  if ('running' !== ctx.state) {
    return
  }
  const v = ctx.createBufferSource(),
    gain = ctx.createGain()
  v.buffer = buffer
  v.playbackRate.value = rate
  gain.gain.value = volume
  v.connect(gain).connect(mixIn)
  voices.add(v)
  v.onended = () => {
    voices.delete(v)
    v.disconnect()
    gain.disconnect()
  }
  v.start()
}

const hitRates = [0.955, 0.985, 1.015, 1.045],
  hitLevels = [0.96, 0.86, 0.75]

function feedback(n, g) {
  const gain = hitLevels[g] * (n.chord ? Math.SQRT1_2 : 1)
  playFx('hit', hitRates[n.lane], gain)
  if (n.shot) {
    human
    playFx('star', 1, 0.72)
  }
}
