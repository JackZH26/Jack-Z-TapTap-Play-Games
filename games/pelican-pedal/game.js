import { Run, C, clamp, pilot, advanceRig } from './physics.js'

import { drawWorld } from './rig.js'

import { Sound } from './audio.js'

const $ = (id) => document.getElementById(id)

let gameReady = !1

const sound = new Sound(),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

const SAVE = 'pelicanPedal.v1'

let best = 0,
  personal = 0,
  soundEnabled = !0

try {
  const saved = JSON.parse(localStorage.getItem(SAVE) || '{}')
  Number.isSafeInteger(saved.best) && saved.best >= 0 && (best = saved.best)
  soundEnabled = !1 !== saved.sound
} catch {}

function save() {
  const value = JSON.stringify({
    v: 1,
    best,
    sound: soundEnabled,
  })
  try {
    localStorage.setItem(SAVE, value)
  } catch {}
}

let seed = (Date.now() ^ Math.floor(0xffffffff * Math.random())) >>> 0

let run = new Run(seed),
  rig = {
    e: 0,
    pedal: 0,
    wing: 0,
  },
  status = 'ready'

let primary = null,
  keyHeld = !1,
  aiPress = 0,
  aiClock = 0

let age = 0,
  deadAge = 0,
  clock = 0,
  accumulator = 0,
  pausedFrom = 'running'

let hasHumanRound = !0,
  roundEmitted = !1,
  personalStart = 0

let layout = {
  s: 1,
  left: 0,
  top: 0,
}

let toastUntil = 0,
  lastHUD = '',
  takeovers = 0

const canvas = $('world'),
  surface = $('flightSurface'),
  ctx = canvas.getContext('2d'),
  backdrop = new Image()

function clearInput() {
  primary = null
  keyHeld = !1
  aiPress = 0
  aiClock = 0
}

function flap() {
  if (run.flap()) {
    rig = advanceRig(rig, !0, 0)
    sound.flap()
  }
}

function active() {
  return gameReady && !document.hidden && 'running' === status
}

function audioState() {
  sound.active = !document.hidden && 'paused' !== status
  sound.enabled = soundEnabled
  sound.sync()
}

function toast(text) {
  $('toast').textContent = text
  toastUntil = clock + 1.8
}

function syncUI() {
  document.body.className = '' + status
  $('welcome').hidden = 'ready' !== status
  $('result').hidden = 'dead' !== status || deadAge < 0.6
  $('menu').hidden = 'paused' !== status
  $('ghost').classList.toggle('on', !1)
  $('ghost').classList.toggle('press', aiPress > 0)
  $('toast').classList.toggle('on', clock < toastUntil)
  $('hint').hidden = age > 6
  $('hint').textContent = '点一下飞起 · 不点就落下'
  const course = run.gates.find((g) => !g.scored)?.course || '海港航线'
  const text = [run.score, best, personal, status, soundEnabled, course].join(':')
  if (text !== lastHUD) {
    lastHUD = text
    $('score').textContent = run.score
    $('best').textContent = best
    $('runLabel').textContent = takeovers ? `本段 ${personal} 道` : course
    $('sound').textContent = soundEnabled ? '声音：开' : '声音：关'
  }
}

function start() {
  seed = (seed + 1) >>> 0
  run = new Run(seed)
  rig = {
    e: 0,
    pedal: rig.pedal,
    wing: rig.wing,
  }
  status = 'running'
  age = 0
  deadAge = 0
  accumulator = 0
  personal = 0
  personalStart = 0
  hasHumanRound = !0
  roundEmitted = !1
  takeovers = 0
  clearInput()
  sound.ensure(!0)
  audioState()
  sound.bell()
  syncUI()
}

function pause(reason = '歇一会儿') {
  clearInput()
  accumulator = 0
  if ('running' === status || 'ready' === status) {
    pausedFrom = status
    status = 'paused'
    $('menuTitle').textContent = reason
    $('menuText').textContent = '风景会等你，车轮也会。'
  }
  audioState()
  syncUI()
}

function resume() {
  if ('paused' === status) {
    status = 'ready' === pausedFrom ? 'ready' : 'running'
    clearInput()
    accumulator = 0
    audioState()
    syncUI()
  }
}

function die() {
  status = 'dead'
  deadAge = 0
  keyHeld = !1
  aiPress = 0
  sound.crash()
  if (hasHumanRound && !roundEmitted) {
    roundEmitted = !0
    best = Math.max(best, personal)
    save()
  }
  $('reason').textContent =
    '海面' === run.hit.part
      ? '前轮亲到了海面。'
      : '云堤' === run.hit.part
        ? '飞太高，顶到云堤啦。'
        : `${run.hit.part}蹭到${run.hit.obstacle}了。`
  $('resultScore').textContent = personal
  $('resultBest').textContent = best
  $('resultTitle').textContent = personal > 0 && personal >= best ? '这一程，真漂亮' : '再骑一次就好'
  const score = personal
  $('medal').textContent =
    score >= 50
      ? '远航大师 · 海风都记得你'
      : score >= 25
        ? '海港熟客 · 一路乘风'
        : score >= 10
          ? '起飞骑手 · 十段海港的风景'
          : score > 0
            ? '再往前一点，又是新的风景。'
            : '第一段航线，就在前方。'
  syncUI()
}

function resize() {
  const d = Math.min(devicePixelRatio || 1, 2)
  canvas.width = Math.round(innerWidth * d)
  canvas.height = Math.round(innerHeight * d)
  ctx.setTransform(d, 0, 0, d, 0, 0)
  let right = 0
  const scaleFor = (r) => Math.min((innerWidth - r - 16) / 390, (innerHeight - 0 - 0 - 16) / 720)
  right < 0 && Math.abs(scaleFor(right) - scaleFor(0)) < 0.001 && (right = 0)
  const s = Math.max(0.1, scaleFor(right))
  layout = {
    s,
    left: (innerWidth - right - 390 * s) / 2,
    top: 0 + (innerHeight - 0 - 0 - 720 * s) / 2,
  }
  const el = $('stage')
  el.style.left = layout.left + 'px'
  el.style.top = layout.top + 'px'
  el.style.transform = `scale(${s})`
  const target = 44 / s
  el.style.setProperty('--tap', target + 'px')
  el.style.setProperty('--small-type', 11 / s + 'px')
  $('pause').style.width = target + 'px'
  $('pause').style.height = target + 'px'
}

function beginPress(id) {
  if (!gameReady || document.hidden || null !== primary) {
    return !1
  }
  if ('dead' === status && deadAge < 0.65) {
    return !1
  }
  'paused' === status && resume()
  ;('ready' !== status && 'dead' !== status) || start()
  if ('running' !== status) {
    return !1
  }
  primary = id
  sound.ensure(!0)
  audioState()
  flap()
  return !0
}

const menuTarget = (target) =>
  target?.closest?.('button:not([data-fly]),a,input,select,textarea,[contenteditable="true"]')

function clearSelection() {
  const selection = window.getSelection()
  selection?.rangeCount && selection.removeAllRanges()
}

function guardGameTouch(e) {
  if (!menuTarget(e.target)) {
    e.cancelable && e.preventDefault()
    clearSelection()
  }
}

for (const type of ['touchstart', 'touchmove', 'touchend', 'gesturestart', 'gesturechange']) {
  document.addEventListener(type, guardGameTouch, {
    capture: !0,
    passive: !1,
  })
}

for (const type of ['selectstart', 'dragstart', 'contextmenu']) {
  document.addEventListener(
    type,
    (e) => {
      e.cancelable && e.preventDefault()
      clearSelection()
    },
    !0,
  )
}

document.addEventListener('selectionchange', clearSelection)

addEventListener('pointerdown', (e) => {
  if (0 === e.button && !menuTarget(e.target)) {
    e.preventDefault()
    clearSelection()
    if (beginPress(e.pointerId)) {
      try {
        surface.setPointerCapture(e.pointerId)
      } catch {}
    }
  }
})

function release(e) {
  e.pointerId === primary && (primary = null)
}

addEventListener('pointerup', release)

addEventListener('pointercancel', (e) => {
  release(e)
})

addEventListener('lostpointercapture', (e) => {
  e.target === surface && release(e)
})

addEventListener('keydown', (e) => {
  if ('Space' === e.code) {
    if (e.target instanceof HTMLButtonElement && !e.target.hasAttribute('data-fly')) {
      return
    }
    e.preventDefault()
    if (!e.repeat && !keyHeld && beginPress('keyboard')) {
      primary = null
      keyHeld = !0
    }
  }
  'Escape' === e.code && ('paused' === status ? resume() : pause())
})

addEventListener('keyup', (e) => {
  if ('Space' === e.code) {
    keyHeld = !1
    ;(e.target instanceof HTMLButtonElement && !e.target.hasAttribute('data-fly')) || e.preventDefault()
  }
})

$('pause').onclick = () => {
  pause()
}

$('help').onclick = () => {
  pause('第一次飞，也没关系')
  $('menuText').textContent = '脚一直踩，点一下就扇翅飞起。'
  $('resume').firstChild.textContent = '点一下，试试看 '
}

$('sound').onclick = () => {
  soundEnabled = !soundEnabled
  sound.ensure(!0)
  audioState()
  save()
  syncUI()
}

$('newRun').onclick = () => {
  start()
  pause('准备好再出发')
}

function suspend() {
  pause('回来后，点一下继续')
  audioState()
}

addEventListener('blur', suspend)

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    suspend()
  } else {
    accumulator = 0
    audioState()
  }
})

addEventListener('pagehide', () => {
  save()
  clearInput()
  sound.active = !1
  sound.sync()
})

addEventListener('resize', () => {
  resize()
  'running' === status && pause('画面已调整')
})

function tick() {
  age += C.step
  clock += C.step
  aiPress = Math.max(0, aiPress - C.step)
  const result = run.step()
  rig = advanceRig(rig, !1, C.step)
  if (result.hit) {
    die()
  } else if (result.passed) {
    sound.pass()
    personal = run.score - personalStart
    if (personal > best) {
      best = personal
      save()
      ;(10 !== personal && 25 !== personal && 50 !== personal) || toast('新里程碑 · ' + personal + ' 道海港')
    }
  }
}

let last = performance.now()

function frame(now) {
  requestAnimationFrame(frame)
  let dt = Math.max(0, (now - last) / 1000)
  last = now
  if (dt > 0.25 && active()) {
    pause('刚才停了一下，点一下继续')
    dt = 0
  }
  dt = Math.min(dt, 0.1)
  if (gameReady && !document.hidden) {
    if ('running' === status) {
      accumulator += dt
      while (accumulator >= C.step && 'running' === status) {
        tick()
        accumulator -= C.step
      }
    } else if ('dead' === status) {
      deadAge += dt
      clock += dt
    } else if ('ready' === status) {
      run.time += dt
      rig = advanceRig(rig, !1, dt)
    }
  }
  drawWorld(ctx, innerWidth, innerHeight, layout, run, rig, backdrop, {
    status,
    deadAge,
    reduce: reduced,
  })
  syncUI()
}

!(async function boot() {
  backdrop.src = 'img/harbor.webp'
  try {
    await backdrop.decode()
  } catch {}
  resize()
  gameReady = !0
  sound.ensure()
  audioState()
  syncUI()
  last = performance.now()
  requestAnimationFrame(frame)
})()
