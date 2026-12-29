'use strict'

const framed = !1,
  key = 'night-taxi.v1'

let page = -1,
  leaf = 0

let human = !0,
  running = !0,
  loaded = !1,
  sequence = 0

let pendingTap,
  safe = {},
  roadLost = !1,
  manual = !1,
  aiTime = 0,
  aiStop = !1,
  aiPeek = !1

const visible = () => running && !document.hidden

const active = () => visible() && !roadLost

const audible = () => active() && !muted && !paused

let receipts = orders.map(() => []),
  gentle = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

try {
  const data = JSON.parse(localStorage.getItem(key) || '{}')
  'boolean' === typeof data.gentle && (gentle = data.gentle)
  for (let i = 0; i < 10; i++) {
    let a = data.orders?.[i]
    if (!Array.isArray(a)) {
      break
    }
    receipts[i] = [...new Set(a.filter((v) => Number.isInteger(v) && v >= 0 && v < (i ? 2 : 3)))]
    if (!receipts[i].length) {
      break
    }
  }
} catch {}

function saveBook() {
  if (!human) {
    return
  }
  let value = JSON.stringify({
    orders: receipts,
    gentle,
  })
  try {
    localStorage.setItem(key, value)
  } catch {}
}

function memory(i, n = receipts[i].at(-1)) {
  return void 0 === n
    ? ''
    : i
      ? 1 === i
        ? ['一张黑白合影', '一张单人照'][n]
        : tales[i].results[n][3]
      : ['两张小票', '一只布袋', '一条空订单'][n]
}

const cleared = () => receipts.filter((a) => a.length).length

function startDriving() {
  human && !manual && (manual = !0)
}

function fileReceipt(s) {
  if (!human || s.filed) {
    return
  }
  s.filed = !0
  let n = s.n,
    v = 0 === n ? s.ending : 1 === n ? s.ending - 3 : +s.chosen
  receipts[n] = receipts[n].filter((i) => i !== v).concat(v)
  saveBook()
}

function sync() {
  if (loaded) {
    last = performance.now()
    release()
    syncAudio()
  }
}

function syncAudio() {
  loaded && (!audible() || 'offer' === state.phase || ledger ? sound.pause() : sound.start(state))
}

function demoReset() {
  reset(0)
  aiTime = 0
  aiStop = aiPeek = !1
  state.phase = 'pickup'
  state.v = 34
  state.z = 54
  state.line = ''
  sync()
  paint()
}

function demo(dt) {
  aiTime += dt
  if (aiTime >= 16.6) {
    demoReset()
  } else {
    if (!aiStop && state.z >= 86) {
      aiStop = !0
      pullIn()
      state.finger = state.time
    }
    if (!aiPeek && 'board' === state.phase && state.boarded) {
      aiPeek = !0
      inspect()
      state.finger = state.time
    }
  }
}

const HD_PACK_KEYS = [
  'places',
  'scrub',
  'tarmac',
  'verge',
  'ridesB',
  'cab',
  'mirror',
  'ridesA',
  'trees',
  'return',
  'apparition',
  'pierre',
]

let hdJob,
  hdUpgraded = !1

async function upgradeHDTextures() {
  await hdJob
  const active = () => loaded && human && running && !document.hidden && !roadLost
  hdUpgraded ||
    hdJob ||
    !active() ||
    (hdJob = Promise.allSettled(
      HD_PACK_KEYS.map(
        (k) =>
          new Promise((resolve, reject) => {
            const p = new Image()
            p.src = 'packs/' + k + '.webp'
            p.decode().then(() => resolve(p), reject)
          }),
      ),
    )
      .then((results) => {
        if (active() && !results.some((result) => 'rejected' === result.status)) {
          for (const [i, k] of HD_PACK_KEYS.entries()) {
            pics[k] = results[i].value
          }
          hdUpgraded = !0
          scene = []
          coords.length = 0
          shadows.length = 0
          frameW = frameH = 0
          routeIndex = 0
          initRenderer()
          initRear()
          initCab()
          switchRoad(state.n)
          paint()
        }
      })
      .catch(() => {})
      .finally(() => {
        hdJob = null
      }))
}

function setMode(real) {
  if (real !== human) {
    human = real
    pendingTap = null
    if (loaded) {
      if (human) {
        cleared() && (state.resume = 'pending')
        state.finger = -10
        sync()
        paint()
        upgradeHDTextures()
      } else {
        demoReset()
      }
    }
  }
}

function canResume(s) {
  return 'ready' === s.resume && !paused
}

function applySafe(insets) {
  safe = insets || {}
  if (loaded) {
    'pending' === state.resume && (state.resume = 'ready')
    resize()
  }
}

function tap(ev) {
  if (!active()) {
    return
  }
  const b = main.getBoundingClientRect()
  action(((ev.x * innerWidth - b.x) * W) / b.width, ((ev.y * innerHeight - b.y) * H) / b.height)
}

function startSession() {
  loaded = !0
  upgradeHDTextures()
}

addEventListener('pagehide', (e) => {
  e.persisted ? sound.pause() : sound.dispose()
})

addEventListener('pageshow', (e) => {
  if (e.persisted) {
    sync()
    upgradeHDTextures()
  }
})
