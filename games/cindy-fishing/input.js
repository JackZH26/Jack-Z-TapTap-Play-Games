'use strict'

function press() {
  if (ready && live && !ai && !panel && !busy) {
    if (paused) {
      paused = !1
      last = performance.now()
      soundOn()
      dynamicUI()
    } else {
      soundOn()
      if (['idle', 'won', 'lost'].includes(state)) {
        cast()
      } else if ('wait' === state) {
        if (t >= f.wait - 0.12) {
          f.latched = !0
          lateHeld = !0
        } else {
          aimTime = clock + 0.35
        }
      } else if ('bite' === state) {
        hook()
      } else if ('pull' === state) {
        held = !P.toggle || !held
        autoUntil = 0
      }
      dynamicUI()
    }
  }
}

function release() {
  held && 'pull' === state && !P.toggle && tone(340, 0.095, 130, 0.04)
  lateHeld = !1
  if (!P.toggle) {
    held = !1
    autoUntil = 0
  }
  dynamicUI()
}

function pause() {
  quiet()
  actionPointer = null
  held = !1
  lateHeld = !1
  autoUntil = 0
  if (!ai && active()) {
    paused = !0
    'bite' === state && (t = Math.min(t, (P.assist || 0 === f.intro ? 2 : 1.2) - 0.8))
  }
  dirty && save()
}

$('pad').onpointerdown = (e) => {
  if (null === actionPointer && 0 === e.button && e.isPrimary) {
    e.preventDefault()
    actionPointer = e.pointerId
    $('pad').setPointerCapture(e.pointerId)
    press()
  }
}

$('pad').onpointerup = (e) => {
  if (e.pointerId === actionPointer) {
    actionPointer = null
    release()
  }
}

$('pad').onpointercancel = $('pad').onlostpointercapture = (e) => {
  actionPointer === e.pointerId && pause()
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]')
  b ? act(b.dataset.act).catch(() => toast('素材未载入，请重试')) : e.target === $('shade') && closePanel()
})

window.addEventListener('keydown', (e) => {
  if ('Escape' === e.code && panel) {
    closePanel()
    $('pad').focus()
  } else if ('Enter' !== e.code || e.target !== $('pad') || e.repeat) {
    if ('Space' === e.code && !panel) {
      e.preventDefault()
      if (!e.repeat && null === actionPointer) {
        actionPointer = -1
        press()
      }
    }
  } else {
    replay()
  }
})

window.addEventListener('keyup', (e) => {
  if ('Space' === e.code && -1 === actionPointer) {
    actionPointer = null
    release()
  }
})

document.addEventListener('visibilitychange', () => {
  document.hidden ? pause() : (last = performance.now())
})

window.addEventListener('pagehide', (e) => {
  pause()
  e.persisted || disconnectAudio()
})

window.addEventListener('blur', pause)

window.addEventListener('resize', resize)

new ResizeObserver(resize).observe($('app'))

function handover(mode) {
  if (ai !== ('ai' === mode)) {
    demoClock = 0
    failures = 0
    bootTap = 0
    handed = !1
    viewToken++
    busy = !1
    delay = 0
    actionPointer = null
    lateHeld = !1
    held = !1
    actionPointer = null
    paused = !1
    quiet()
    autoUntil = 0
    panel = ''
    $('safe').inert = !1
    $('shade').hidden = !0
    preview = null
    if ('ai' === mode) {
      save()
      ai = !0
      P = demoProfile()
      result = null
      change('idle')
      basics()
        .then(updateUI)
        .catch(() => {})
    } else {
      ai = !1
      P = personal
      if (active()) {
        handed = !0
        charged = 0
        f.green = f.ticks = 0
        f.over = 0
        f.latched = !1
        'bite' === state && (t = 0)
        P.z !== Math.floor(f.i / 12) && change('idle')
      } else {
        change('idle')
      }
      basics()
        .then(updateUI)
        .catch(() => {})
      poses(P.look).catch(() => {})
    }
    updateUI()
  }
}

function replay() {
  if (!ai && live) {
    if ('land' !== state) {
      if ('wait' !== state && 'cast' !== state) {
        if ('pull' === state && line >= 74) {
          held = !1
          f.over = 0
        } else {
          press()
          'pull' !== state || P.toggle || (autoUntil = t + 0.32)
        }
      } else if ('wait' === state && t >= f.wait - 0.12) {
        f.latched = !0
        lateHeld = !1
      } else {
        aimTime = clock + 0.28
      }
    } else {
      delay = clock + 0.6
    }
  }
}

function applyInsets(safe) {
  for (const n of ['top', 'bottom', 'right']) {
    $('app').style.setProperty('--' + n, Math.max(0, Number(safe[n]) || 0) + 'px')
  }
  resize()
}

let bootTap = 0

let last = performance.now(),
  debt = 0,
  lastPaint = 0

function frame(now) {
  let dt = Math.min(0.1, Math.max(0, (now - last) / 1000))
  last = now
  if (ready && live && !document.hidden) {
    if (!paused && !panel) {
      debt += dt
      while (debt >= 1 / 60) {
        step(1 / 60)
        debt -= 1 / 60
      }
    }
    if (delay && 'won' === state) {
      clock < delay && cast()
      delay = 0
    }
    if ((!panel || 'closet' === panel) && now - lastPaint >= (P.light ? 31 : 14)) {
      dynamicUI()
      scene()
      lastPaint = now
    }
  }
  requestAnimationFrame(frame)
}

async function boot() {
  resize()
  try {
    await Promise.all([basics(), poses(P.look), poses(personal.look), load(fishKey(12 * P.z + 1))])
    await Promise.all(Object.values(images).map((im) => im.decode?.().catch(() => {})))
    change('idle')
    scene()
    const warm = performance.now()
    await Promise.race([
      new Promise((done) => {
        let still = 0,
          prev = warm
        requestAnimationFrame(function renderWarm(stamp) {
          if (!ready) {
            scene()
            still = stamp - prev < 33 ? still + 1 : 0
            prev = stamp
            still >= 3 && stamp - warm > 195 ? done() : requestAnimationFrame(renderWarm)
          }
        })
      }),
      new Promise((done) => setTimeout(done, 450)),
    ])
    ready = !0
    last = performance.now()
    $('loading').hidden = !0
    bootTap > performance.now() && replay()
    bootTap = 0
    requestAnimationFrame(frame)
  } catch (err) {
    console.error(err)
    $('loading').innerHTML = '<b>小船还没靠岸</b><button>重新加载</button>'
    $('loading').querySelector('button').onclick = () => location.reload()
  }
}

boot()
