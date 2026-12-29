'use strict'

const framed = !1

let visit,
  human = !0,
  running = !0,
  muted = !1,
  skill = 0.8

let saved = {},
  safe = {
    top: 0,
    bottom: 0,
    right: 0,
  },
  watchRail = 0

function read(key, fallback) {
  try {
    return localStorage.getItem('beat-shift.' + key) ?? fallback
  } catch {
    return fallback
  }
}

function write(key, value) {
  if (human) {
    try {
      localStorage.setItem('beat-shift.' + key, String(value))
    } catch {}
  }
}

function snapshot() {
  const playing = 'menu' !== mode && !!run
  return {
    score: playing ? run.score : 0,
    personalScore: human && playing ? run.personal : 0,
    best: Number(read(bestKey(), 0)) || 0,
    round: song + 1,
    over: 'result' === mode,
    label:
      'menu' === mode
        ? word('songs')
        : songTitle(tracks[song]) + ' · ' + (run?.combo || 0) + ' ' + word('streak'),
    audio: ctx ? (bus ? 'bus:' : '') + ctx.state : media && !media.paused ? 'running' : 'none',
  }
}

function applySafe(area = safe) {
  safe = area
  const { top = 0, right = 0, bottom = 0 } = area
  human || (watchRail = right)
  const maxWidth = 0.65 * (innerHeight - top - bottom)
  const inset = human && innerWidth - watchRail >= maxWidth ? Math.max(watchRail, right) : right
  const style = document.documentElement.style
  style.setProperty('--safe-top', top + 'px')
  style.setProperty('--safe-bottom', bottom + 'px')
  style.setProperty('--safe-right', inset + 'px')
  layout()
}

function canPlay() {
  return running && !document.hidden
}

function setControl(next) {
  if (human !== next) {
    if (human) {
      write('speed', speed)
      write('offset', offset)
    }
    human = next
    $('finger').hidden = !0
    if (human) {
      if ('result' === mode) {
        home()
        return
      }
      for (const n of run.active) {
        n && run.finish(n, n.grade)
      }
      run.assisted = run.points
      if ('live' === mode) {
        bufferIfNeeded(!0)
        loadFailed && resume()
      }
      $('credit').innerText = run.assisted ? word('personal') + ' 0000000' : gameTitle
    } else {
      song = 0
      level = 1
      start()
    }
  }
}

function replayTap(lane, t) {
  if (!run.active[lane]) {
    press(lane, t)
    run.release(lane, t)
  }
}

