'use strict'

let held = 0,
  frame = 0,
  mode = 'menu',
  music = null,
  encore = 0

let waiting = !1,
  loadFailed = !1,
  lastPlayed = 0,
  frozenTime = 0

let lastSettled = 0,
  drainUntil = 0

let interrupted = null

function halt() {
  cancelAnimationFrame(frame)
  frame = 0
  silence()
  stopArt()
  clearStreak()
  music = null
  waiting = !1
  interrupted = null
  $('buffering').hidden = !0
}

function start() {
  halt()
  clearTimeout(encore)
  held = lastPlayed = 0
  clearStage()
  run = new Run(song, level, judged, hitHead)
  $('credit').innerText = gameTitle
  show('playfield')
  resetRoad()
  paintRoad(0)
  resume()
}

function resume() {
  $('dialog').hidden = !0
  halt()
  mode = 'live'
  if (!canPlay()) {
    return
  }
  const op = token
  waiting = human
  lastSettled = lastPlayed = held
  drainUntil = 0
  loadFailed = !1
  wallEpoch = performance.now() / 1000 - held
  framed || unlockAudio()
  loadArt()
  try {
    soundtrack(song)
      .then((buffer) => {
        op === token && (music = buffer)
      })
      .catch(() => audioError(op))
  } catch {
    audioError(op)
  }
  loop()
}

function audioError(op) {
  if (op === token) {
    if (human) {
      freeze()
      label('dialogTitle', 'failed')
      label('okay', 'retryMusic')
    } else {
      loadFailed = !0
    }
  }
}

function demonstrate(t) {
  for (let i = 0; i < 2; i++) {
    const n = run.notes[run.cursor],
      dot = $('finger')
    if (!n) {
      dot.hidden = !0
      return
    }
    if (void 0 === n.delay) {
      const miss = Math.random() < 0.12 * (1 - skill)
      n.delay = miss ? 0.2 : (Math.random() - 0.42) * (0.065 + 0.16 * (1 - skill))
    }
    const until = n.time + n.delay - t
    dot.hidden = until > 0.28 || n.delay > 0.14
    dot.style.left = 25 * n.lane + 12.5 + '%'
    if (!(until <= 0)) {
      return
    }
    if (n.delay > 0.14) {
      return
    }
    press(n.lane, t)
    dot.hidden = !0
  }
}

function soundReady() {
  return (
    !(!music || loadFailed) &&
    (useElement
      ? media.ended || (!media.paused && !media.seeking && media.readyState >= 2)
      : 'running' === ctx.state || muted)
  )
}

function bufferIfNeeded(takeover = !1) {
  const end = playableEnd()
  const exhausted = end !== 1 / 0 && (clock() >= end || lastPlayed >= end)
  if (!exhausted && soundReady()) {
    return !1
  }
  if (!waiting) {
    interrupted =
      exhausted && !takeover
        ? {
            epoch: wallEpoch,
            start: held,
            resumedAt: 1 / 0,
          }
        : null
    freezeClock(exhausted ? Math.max(lastPlayed, end) : lastPlayed)
  }
  source && stopSource()
  waiting = !0
  return !0
}

function loop() {
  if ('live' !== mode || !canPlay()) {
    return
  }
  if (human && bufferIfNeeded()) {
    const hint = $('buffering')
    const locked = music && (useElement ? media.paused : 'running' !== ctx.state)
    label('buffering', locked ? 'enable' : 'loading')
    hint.hidden = !1
    frame = requestAnimationFrame(loop)
    return
  }
  if (waiting) {
    waiting = !1
    interrupted && (interrupted.resumedAt = performance.now())
    $('buffering').hidden = !0
    const opening = 0 === held || 1000 * held < tracks[song].beats[0]
    wallEpoch = performance.now() / 1000 - held + (opening ? 0.08 : 0.38)
  }
  syncSound(music)
  const previous = lastPlayed
  const raw = (lastPlayed = clock()),
    duration = tracks[song].length
  if (raw >= duration) {
    run.advance(duration + 0.5)
    halt()
    mode = 'result'
    results()
    human || (encore = setTimeout(nextSong, 2300))
    return
  }
  const t = raw - offset / 1000
  const now = performance.now()
  human && raw - previous > 0.075 && (drainUntil = now + 75)
  if (!human || now >= drainUntil || raw - lastSettled >= maxInputDelay) {
    run.advance(t)
    lastSettled = raw
  }
  human || demonstrate(t)
  paintRoad(t)
  frame = requestAnimationFrame(loop)
}

function press(lane, t, inputId) {
  const el = keyNodes[lane]
  el.classList.add('pressed')
  clearTimeout(el.timer)
  el.timer = setTimeout(() => el.classList.remove('pressed'), 105)
  run.input(lane, t, inputId) < 0 && stepTo(lane, t)
}

function column(x) {
  const r = $('board').getBoundingClientRect()
  return Math.max(0, Math.min(3, Math.floor((4 * (x - r.left)) / r.width)))
}

function inputTime(stamp) {
  if (interrupted && stamp <= interrupted.resumedAt) {
    const at = stamp / 1000 - interrupted.epoch
    return at < interrupted.start || at >= held || performance.now() - stamp > 1000 * maxInputDelay
      ? null
      : at - offset / 1000
  }
  return waiting ? null : clock(stamp) - offset / 1000
}

function tap(lane, stamp, inputId) {
  if (!human || !canPlay() || 'live' !== mode || !Number.isInteger(lane) || lane < 0 || lane > 3) {
    return
  }
  const t = inputTime(stamp)
  null !== t && press(lane, t, inputId)
}

function freezeClock(at) {
  held = at
  frozenTime = at - offset / 1000
}

function holdTime() {
  'live' === mode && frame && !waiting && freezeClock(Math.min(tracks[song].length, clock()))
  halt()
}

function syncPlayback() {
  clearTimeout(encore)
  if (canPlay()) {
    setMuted(muted)
    'live' !== mode || frame ? 'result' !== mode || human || (encore = setTimeout(nextSong, 2300)) : resume()
  } else {
    holdTime()
    setMuted(muted)
    for (const a of document.getAnimations()) {
      a.cancel()
    }
  }
}

function freeze() {
  if ('live' === mode && human) {
    holdTime()
    mode = 'paused'
    dialog('paused')
  }
}

function home() {
  clearTimeout(encore)
  halt()
  mode = 'menu'
  show('select')
  selectSong(song)
}

function nextSong() {
  if (human) {
    selectSong(song + 1)
  } else {
    song = 0
    level = 1
  }
  start()
}

function setOptions() {
  label('motion', reduced ? 'animLow' : 'animFull')
  ;[...$('speedChoice').children].forEach((b, i) => b.classList.toggle('picked', i === speed))
  $('offsetValue').innerText = (offset > 0 ? '+' : '') + offset + ' ms'
}

function dialog(title) {
  silence()
  $('dialog').hidden = !1
  $('pauseActions').hidden = 'paused' !== mode
  label('dialogTitle', title)
  label('okay', 'paused' === mode ? 'resume' : 'done')
  setOptions()
}

function closeDialog() {
  $('dialog').hidden = !0
  if ('paused' === mode) {
    position = 0
    resume()
  }
}

function releaseLane(lane, stamp) {
  if (!human || ('live' !== mode && 'paused' !== mode)) {
    return
  }
  const note = run.active[lane]
  if (!note || void 0 !== note.releasedAt) {
    return
  }
  const t = 'live' === mode && frame && canPlay() ? inputTime(stamp) : null
  null !== t ? run.release(lane, t) : (note.releasedAt = frozenTime)
}

function releaseInput(id, stamp) {
  const note = run?.active.find((n) => n && n.inputId === id)
  note && releaseLane(note.lane, stamp)
}

function releaseKeys(e) {
  for (const note of run?.active ?? []) {
    'string' === typeof note?.inputId && releaseLane(note.lane, e.timeStamp)
  }
}

$('board').onpointerdown = (e) => {
  if (0 !== e.button || !human) {
    return
  }
  framed && !document.hasFocus() && window.focus()
  e.preventDefault()
  const l = column(e.clientX)
  e.currentTarget.setPointerCapture(e.pointerId)
  tap(l, e.timeStamp, e.pointerId)
}

$('board').onpointerup =
  $('board').onpointercancel =
  $('board').onlostpointercapture =
    (e) => {
      releaseInput(e.pointerId, e.timeStamp)
    }

document.addEventListener('keyup', (e) => releaseInput(e.code, e.timeStamp))

window.addEventListener('blur', releaseKeys)

$('board').oncontextmenu = (e) => e.preventDefault()

document.addEventListener(
  'pointerdown',
  () => {
    human && canPlay() && unlockAudio()
  },
  !0,
)

document.addEventListener('keydown', (e) => {
  if (e.repeat || !human || !canPlay()) {
    return
  }
  if (framed && ['Escape', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown'].includes(e.key)) {
    e.preventDefault()
    return
  }
  unlockAudio()
  if (('Space' === e.code && 'playfield' === currentScreen) || 'Escape' === e.key) {
    e.preventDefault()
    $('library').hidden
      ? $('lyricBook').hidden
        ? $('exporter').hidden
          ? $('dialog').hidden
            ? freeze()
            : closeDialog()
          : ($('exporter').hidden = !0)
        : $('closeLyrics').click()
      : ($('library').hidden = !0)
    return
  }
  const k = ['ArrowLeft', 'ArrowDown', 'ArrowUp', 'ArrowRight', 'KeyD', 'KeyF', 'KeyJ', 'KeyK'].indexOf(e.code)
  if (k >= 0 && 'live' === mode) {
    e.preventDefault()
    tap(k % 4, e.timeStamp, e.code)
  }
})

document.addEventListener('visibilitychange', (e) => {
  !framed && document.hidden && freeze()
  syncPlayback()
  document.hidden && releaseKeys(e)
})

window.addEventListener('pagehide', (e) => {
  holdTime()
  releaseKeys(e)
})

$('settings').onclick = () => dialog('options')

;[...$('speedChoice').children].forEach(
  (b, i) =>
    (b.onclick = () => {
      speed = i
      setOptions()
      write('speed', speed)
    }),
)

;[...$('calibrate').children].forEach(
  (b, i) =>
    (b.onclick = () => {
      offset = 1 === i ? 0 : Math.max(-200, Math.min(200, offset + 10 * (i - 1)))
      setOptions()
      write('offset', offset)
    }),
)

$('play').onclick = $('retry').onclick = $('restart').onclick = start

$('pause').onclick = $('songPicker').onclick = freeze

$('okay').onclick = closeDialog

$('quit').onclick = $('back').onclick = home

$('next').onclick = nextSong

$('poster').onclick = renderPoster

$('dismiss').onclick = () => ($('exporter').hidden = !0)

$('motion').onclick = () => {
  reduced = !reduced
  write('motion', Number(reduced))
  setOptions()
}

$('lyricsBtn').onclick = () => {
  silence()
  updateLyrics()
  $('lyricBook').hidden = !1
  $('lyricCopy').scrollTop = 0
}

$('listen').onclick = () => sample(song, !0)

$('closeLyrics').onclick = () => {
  silence()
  $('lyricBook').hidden = !0
}

initMenu()

setupRoad()

framed ? start() : show('cover')

bindLanguage()

