'use strict'

const framed = !1

let pageHidden = !1,
  roadLost = !1

let human = !0,
  running = !0,
  muted = !1,
  loaded = !1,
  personal = 0

let saved = {},
  pendingTap = null,
  aiMove = 0,
  aiTime = 0

$('#brand').hidden = !0

function readSetting(key, d) {
  try {
    return localStorage.getItem('sud.' + key) ?? d
  } catch {
    return d
  }
}

function save(key, v) {
  if (human) {
    try {
      localStorage.setItem('sud.' + key, v)
    } catch {}
  }
}

function runningInView() {
  return running && !pageHidden && !document.hidden
}

function active() {
  return runningInView() && !roadLost
}

function layout({ top = 0, bottom = 0, right = 0, left = 0 } = {}) {
  for (const [key, value] of Object.entries({
    top,
    bottom,
    right,
    left,
  })) {
    document.documentElement.style.setProperty('--' + key, Math.max(0, +value || 0) + 'px')
  }
}

function sync() {
  if (loaded) {
    release()
    keys.clear()
    last = performance.now()
    opening && active() && (warmAfter = state.time + 0.7)
    !active() || muted || 'go' !== state.phase ? sound.pause() : sound.start(state)
    sharpenRoad()
    'function' === typeof syncLoop && syncLoop()
  }
}

function demoReset() {
  reset()
  personal = 0
  aiMove = 0
  aiTime = 0
  state.phase = 'go'
  controls()
}

function setMode(real) {
  if (human !== real) {
    human && save('fm', state.station)
    human = real
    $('#finger').hidden = !0
    if (loaded) {
      if (real) {
        state.streak = 0
        state.ownPass = !1
        for (let v of state.traffic) {
          v.z < state.z + 3 && (v.assisted = !0)
        }
      } else {
        sound.pause()
        demoReset()
        active() || roadLost || 'function' !== typeof paint || paint()
      }
      sync()
    }
  }
}

function demo(dt) {
  aiTime += dt
  if (aiTime >= 16.5) {
    demoReset()
  } else if ((0 === aiMove && aiTime >= 3) || (1 === aiMove && state.passes)) {
    const left = !aiMove
    shift(left ? -1 : 0)
    aiMove++
    const dot = $('#finger')
    dot.hidden = !1
    dot.animate(
      [
        {
          transform: 'translateX(' + (left ? 48 : -48) + 'px)',
          opacity: 0.95,
        },
        {
          transform: 'translateX(' + (left ? -48 : 48) + 'px)',
          opacity: 0,
        },
      ],
      {
        duration: 610,
        easing: 'ease-out',
      },
    )
  }
}

function tap(ev) {
  const control = document.elementFromPoint(ev.x * innerWidth, ev.y * innerHeight)?.closest('button')
  ;(roadLost && control !== $('#retry')) || (control ? control.click() : shift(ev.x < 0.5 ? -1 : 0))
}

function startSession() {
  loaded = !0
}

addEventListener('pagehide', (e) => {
  pageHidden = !0
  'function' === typeof syncLoop && syncLoop()
  cancelRoad()
  e.persisted ? sound.pause() : sound.dispose()
})

addEventListener('pageshow', (e) => {
  pageHidden = !1
  e.persisted ? sync() : 'function' === typeof syncLoop && syncLoop()
})
