'use strict'

const framed = !1,
  key = 'night-taxi-2.v1'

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

const picked = [],
  personal = [],
  record = [],
  completed = [],
  offered = () => Math.min(9, cleared())

let safeRide = null,
  hideGoal = !1,
  tab = 0,
  marksEpoch = 0

try {
  const data = JSON.parse(localStorage.getItem(key) || '{}')
  'boolean' === typeof data.gentle && (gentle = data.gentle)
  hideGoal = !!data.hideGoal
  for (let i = 0; i < 10; i++) {
    let a = data.orders?.[i]
    if (!Array.isArray(a)) {
      break
    }
    receipts[i] = [...new Set(a.filter((v) => Number.isInteger(v) && orders[i].results[v]))]
    if (!receipts[i].length) {
      break
    }
    picked[i] = receipts[i].includes(data.picked?.[i]) ? data.picked[i] : receipts[i][0]
    personal[i] = Number.isInteger(data.personal?.[i]) ? 7 & data.personal[i] : 0
  }
  for (let i = 0; i < weekly.length; i++) {
    record[i] = Number.isInteger(data.record?.[i]) ? clamp(data.record[i], 0, 500) : 0
    completed[i] = null == data.completed ? record[i] >= 300 : !0 === data.completed[i]
  }
  const r = data.safeRide
  r &&
    Number.isInteger(r.n) &&
    orders[r.n] &&
    r.n <= receipts.filter((a) => a.length).length &&
    Array.isArray(r.refs) &&
    (0 === r.d || r.d === rewindAt[r.n] || ([1, 6].includes(r.n) && 145 === r.d)) &&
    null == r.run &&
    (safeRide = r)
  r &&
    Number.isInteger(r.run) &&
    weekly[r.run] &&
    Number.isInteger(r.part) &&
    r.part >= 0 &&
    r.part < 4 &&
    Object.hasOwn(loads, r.cargo) &&
    (safeRide = r)
} catch {}

function saveBook() {
  if (!human) {
    return
  }
  let value = JSON.stringify({
    v: 1,
    orders: receipts,
    gentle,
    picked,
    personal,
    record,
    completed,
    safeRide,
    hideGoal,
  })
  try {
    localStorage.setItem(key, value)
  } catch {}
}

const cleared = () => receipts.filter((a) => a.length).length

function memory(i, v = picked[i]) {
  return orders[i]?.results[v]?.[3] || ''
}

function checkpoint(s, d) {
  if (human && !s.filed && !s.resume && null == s.practiceLeg) {
    safeRide = s.run
      ? {
          run: s.id,
          part: s.part,
          cargo: s.cargo,
        }
      : {
          n: s.n,
          d,
          refs: s.refs,
        }
    saveBook()
  }
}

function forgetRanking() {
  marksEpoch++
  if (state) {
    state.flags = []
    state.entry = null
  }
}

function startDriving() {
  !human || manual || state.practice || (manual = !0)
}

function fileReceipt(s) {
  if (!human || s.filed) {
    return
  }
  s.filed = !0
  let n = s.n,
    v = s.ending
  null == s.practiceLeg && (safeRide = null)
  if (s.run) {
    null == s.practiceLeg && (record[s.id] = max(record[s.id] || 0, s.points))
    0 === s.ending && manual && !s.practice && (completed[s.id] = !0)
  } else {
    if (!receipts[n].includes(v)) {
      receipts[n].push(v)
      picked[n] = v
    }
    if (manual) {
      personal[n] = (personal[n] || 0) | (1 << v)
      1 & personal[1] && personal[6]
      8 === n && personal[8]
    }
  }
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
  state.v = 9
  state.z = 0
  state.line = ''
  sync()
  paint()
}

function demo(dt) {
  aiTime += dt
  if (aiTime >= 14.7 || trip(state) > 32) {
    demoReset()
  } else {
    if (!aiStop && state.time >= 2.4) {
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

function setMode(real) {
  if (real !== human) {
    forgetRanking()
    human = real
    pendingTap = null
    if (loaded) {
      if (human) {
        ;(cleared() || safeRide) && (state.resume = 'pending')
        state.finger = -10
        sync()
        paint()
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
}

addEventListener('pagehide', (e) => {
  e.persisted ? sound.pause() : sound.dispose()
})

addEventListener('pageshow', (e) => {
  e.persisted && sync()
})
