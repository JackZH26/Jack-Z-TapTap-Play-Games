import { ui as localized } from './locale.js'

import {
  createRace,
  startRace,
  stepRace,
  control,
  takeControls,
  personalPoints,
  completeDelivery,
  settle,
  readSave,
  newSave,
  equip,
  rankOf,
  SKINS,
} from './core.js'

import { at, THEMES } from './track.js'

import { clamp, dot, sub } from './math.js'

import { predictLanding, FIXED_STEP } from './physics.js'

import { updateBots, clearBot } from './bots.js'

import { CloudRenderer } from './render.js'

import { CloudAudio } from './audio.js'

import { PostUI } from './ui.js'

const $ = (s) => document.querySelector(s),
  KEY = 'solo.cloudpost.v1'

let gameReady = !1

function stored(k) {
  try {
    return localStorage.getItem(k)
  } catch {
    return null
  }
}

let run,
  renderer,
  save = (function initialSave() {
    for (const key of [KEY, KEY + '.backup']) {
      try {
        const raw = JSON.parse(stored(key))
        if (1 === raw?.version) {
          return readSave(raw)
        }
      } catch {}
    }
    return newSave()
  })(),
  assetsReady = !1,
  active = !1,
  cancelled = !1,
  display = '',
  menuOrigin = '',
  roundNo = 0,
  resultAge = 0,
  resultReward = 0

let toastTimer,
  feedbackTimer,
  pointer = null,
  desiredD = null,
  desiredAir = null,
  keys = new Set(),
  lastFrame = performance.now(),
  accumulator = 0,
  hudAge = 0,
  predictionAge = 0,
  prediction = null,
  lastInput = performance.now(),
  lastCount = 3,
  lastRank = 1

const images = {},
  audio = new CloudAudio(save.settings),
  stage = $('#stage'),
  ghost = $('#ghost'),
  hint = $('#hint'),
  motionQuery = matchMedia('(prefers-reduced-motion:reduce)'),
  reduced = () => save.settings.reduced || motionQuery.matches

let nextDraw = 0,
  drawDt = 0,
  stageW = 0,
  stageH = 0

const drawSettings = {
  reduced: !1,
}

function measureStage() {
  stageW = stage.clientWidth
  stageH = stage.clientHeight
}

const ui = new PostUI(
  () => ({
    save,
    run,
    reward: resultReward,
    embedded: !1,
  }),
  function showSheet(kind, content) {
    ;['title', 'pause', 'result'].includes(display) && !['title', 'pause', 'result'].includes(kind)
      ? (menuOrigin = display)
      : ['title', 'pause', 'result'].includes(kind) && (menuOrigin = '')
    display = kind
    clearInput()
    $('#sheet').dataset.screen = kind
    $('#sheet-inner').replaceChildren(...panelChildren(content))
    $('#overlay').hidden = !1
    $('#sheet').scrollTop = 0
    syncActive()
  },
)

const canControl = () => gameReady && !cancelled

function loadImage(key, predecode = !1) {
  return new Promise((resolve) => {
    const im = new Image(),
      done = () => {
        images[key] = im
        resolve()
      }
    im.decoding = 'async'
    im.onload = () => {
      predecode && im.decode ? im.decode().then(done, done) : done()
    }
    im.onerror = () => resolve()
    im.src = `img/${key}.webp`
  })
}

const requested = new Set()

function want(keys) {
  for (const key of keys) {
    if (!images[key] && !requested.has(key)) {
      requested.add(key)
      loadImage(key, !0)
    }
  }
}

function whenIdle(fn, delay) {
  setTimeout(() => {
    'function' === typeof requestIdleCallback
      ? requestIdleCallback(fn, {
          timeout: 2000,
        })
      : fn()
  }, delay)
}

function racerKeys(r, kind) {
  return r.racers.map((x) => kind + (x.id ? x.skin : save.skin))
}

function wantForRun(r) {
  want([
    'paper',
    'station' + r.track.theme,
    'sky0',
    'sky1',
    'sky2',
    ...renderer.props.map((x) => x.key),
    ...(r.track.shortcuts.length ? ['flag'] : []),
    ...racerKeys(r, 'ground'),
    'wing',
    'flight' + save.skin,
  ])
  whenIdle(() => {
    if (!cancelled) {
      want([...racerKeys(r, 'flight'), 'balloon'])
      whenIdle(() => {
        const rest = []
        for (let i = 0; i < 3; i++) {
          rest.push('station' + i)
        }
        for (let i = 0; i < 6; i++) {
          rest.push('ground' + i, 'flight' + i)
        }
        rest.push('cloud0', 'cloud1', 'cloud2', 'grass-island', 'rock-island', 'windmill', 'kiosk', 'flag')
        want(rest)
      }, 4000)
    }
  }, 1200)
}

function toast(text) {
  $('#toast').textContent = text
  $('#toast').classList.add('on')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => $('#toast').classList.remove('on'), 2300)
}

function persist() {
  const value = JSON.stringify(save)
  try {
    {
      const old = localStorage.getItem(KEY)
      old && localStorage.setItem(KEY + '.backup', old)
      localStorage.setItem(KEY, value)
    }
  } catch {
    toast('暂时不能存档，本局仍可继续')
  }
}

function id() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${roundNo}-${Math.random().toString(36).slice(2)}`
}

function clearInput() {
  pointer = null
  desiredD = null
  desiredAir = null
  keys.clear()
  ghost.style.opacity = 0
  run && control(run, 0, 0)
}

function syncActive() {
  active = gameReady && !document.hidden && !cancelled && (!display || 'result' === display)
  audio.setActive(gameReady && !document.hidden && !cancelled, !!display && 'result' !== display)
  if (!active) {
    clearInput()
    accumulator = 0
  }
}

function panelChildren(content) {
  const panel = new DOMParser().parseFromString(content, 'text/html').body
  for (const el of panel.querySelectorAll('*')) {
    if (el.matches('div,p,ol,li,label,input,button,h2,span,b,small,img,br,i,table,tbody,tr,td')) {
      for (const { name, value } of Array.from(el.attributes)) {
        ;/^(alt|aria-label|class|id|type|min|max|step|value|disabled|checked|data-(action|chapter|level|course|theme|setting|skin))$/.test(
          name,
        ) ||
          ('IMG' === el.tagName && 'src' === name && /^img\/[a-z0-9-]+\.webp$/i.test(value)) ||
          el.removeAttribute(name)
      }
    } else {
      el.remove()
    }
  }
  return Array.from(panel.childNodes)
}

function hideSheet() {
  display = ''
  menuOrigin = ''
  $('#overlay').hidden = !0
  syncActive()
}

function makeCourse(index = save.entry, auto = !1) {
  run = createRace(index, 20261209 + 104729 * ++roundNo, id())
  resultAge = 0
  resultReward = 0
  accumulator = 0
  hudAge = 0
  predictionAge = 0
  prediction = null
  lastCount = 3
  lastRank = 1
  lastInput = performance.now()
  clearInput()
  hideSheet()
  clearTimeout(feedbackTimer)
  $('#feedback').classList.remove('on')
  $('#flight').hidden = !0
  auto && startRace(run)
  renderer.reset(run)
  $('.sky').style.backgroundImage = `url(img/sky${run.track.theme}.webp)`
  hint.hidden = !1
  gameReady && wantForRun(run)
  save.entry = Math.min(index, save.unlocked)
  persist()
  updateHUD()
  renderer.draw(run, 0, save.settings, save.skin)
}

function returnToRun() {
  'title' !== menuOrigin
    ? 'pause' !== menuOrigin
      ? 'result' === menuOrigin || ['won', 'finished', 'lost'].includes(run.phase)
        ? ui.result()
        : hideSheet()
      : ui.pause()
    : ui.title()
}

function activity() {
  lastInput = performance.now()
  audio.ensure(!0)
}

function begin(direct = !0) {
  if (run && !display) {
    ;(direct || 'ready' === run.phase) && takeControls(run)
    if ('ready' === run.phase) {
      startRace(run)
      lastCount = 3
      audio.cue('count', 3)
      hint.hidden = !0
      updateHUD()
    }
  }
}

function feedback(text) {
  const node = $('#feedback')
  node.textContent = text
  node.classList.remove('on')
  node.offsetWidth
  node.classList.add('on')
  clearTimeout(feedbackTimer)
  feedbackTimer = setTimeout(() => node.classList.remove('on'), 500)
}

function setText(selector, value) {
  const e = $(selector),
    text = String(value)
  e.textContent !== text && (e.textContent = text)
}

function updateHUD() {
  if (!run) {
    return
  }
  const p = run.racers[0],
    rank = rankOf(run),
    s = 'air' === p.status ? p.sTakeoff : p.s,
    percent = clamp(((s - 10) / (run.track.length - 10)) * 100, 0, 100)
  setText('#place', rank)
  setText('#course', `第 ${run.track.index} 站`)
  setText('#theme', THEMES[run.track.theme])
  setText('#wallet', save.wallet)
  setText('#score', `${run.score} 分`)
  setText('#timer', (p.finishedAt ?? run.elapsed).toFixed(2) + 's')
  $('#progress').style.width = percent + '%'
  $('#flight').hidden = 'air' !== p.status
  const countdown = 'countdown' === run.phase
  $('#countdown').hidden = !countdown
  countdown && setText('#countdown', Math.max(1, Math.ceil(run.countdown)))
  setText(
    '#hint',
    'ready' === run.phase
      ? '轻点或拖动发车，出弯后找近路'
      : run.playerStarted
        ? '左右拖动，飞出弯道找近路'
        : '左右拖动接手，才会记录奖励',
  )
  setText(
    '#status',
    'ready' === run.phase
      ? '轻点或拖动 · 3秒后发车'
      : countdown
        ? '各就各位'
        : 'air' === p.status
          ? '对准下面的滑面'
          : 'racing' === run.phase
            ? '厚边外没有护栏'
            : '本次投递结束',
  )
  'racing' === run.phase && rank < lastRank && audio.cue('pass')
  lastRank = rank
}

function recordFinish() {
  if (!run.handled) {
    run.handled = !0
    resultAge = 0
    completeDelivery(run)
    if ('human' === run.finishedBy) {
      resultReward = settle(save, run)
      persist()
    }
    updateHUD()
    ui.result()
  }
}

function next() {
  const index = 'won' !== run.phase || 'human' !== run.finishedBy ? run.track.index : (run.track.index % 12) + 1
  makeCourse(index, !1)
}

$('#pause').addEventListener('click', () => {
  if (canControl()) {
    activity()
    ui.pause()
  }
})

$('#sheet-inner').addEventListener('click', (e) => {
  const b = e.target.closest('button')
  if (b && !b.disabled && canControl()) {
    activity()
    audio.cue('click')
    if (null == b.dataset.chapter) {
      if (null != b.dataset.course) {
        const n = +b.dataset.course
        n <= save.unlocked && makeCourse(n)
        return
      }
      if (null == b.dataset.skin) {
        switch (b.dataset.action) {
          case 'start':
            makeCourse(save.entry)
            break

          case 'resume':
            returnToRun()
            break

          case 'retry':
            makeCourse(run.track.index)
            break

          case 'next':
            next()
            break

          case 'routes':
            ui.routes(Math.floor((run.track.index - 1) / 4))
            break

          case 'stamps':
            ui.stamps()
            break

          case 'skins':
            ui.skins()
            break

          case 'help':
            ui.help()
            break

          case 'title':
            ui.title()
            break

          case 'giveback':
            persist()
        }
      } else if (equip(save, +b.dataset.skin)) {
        want(['ground' + save.skin, 'flight' + save.skin])
        persist()
        audio.cue('equip')
        ui.skins()
        updateHUD()
        renderer.draw(run, 0, save.settings, save.skin)
      } else {
        toast('邮票还不够，送达下一站再来')
      }
    } else {
      ui.routes(+b.dataset.chapter)
    }
  }
})

$('#sheet-inner').addEventListener('input', (e) => {
  const key = e.target.dataset.setting
  if (key && canControl()) {
    save.settings[key] = 'reduced' === key ? e.target.checked : +e.target.value
    document.body.classList.toggle('reduced', reduced())
    audio.mix()
    persist()
  }
})

stage.addEventListener('pointerdown', (e) => {
  if (!canControl() || display || pointer) {
    return
  }
  activity()
  begin()
  const p = run.racers[0]
  pointer = {
    id: e.pointerId,
    x: e.clientX,
  }
  desiredD = p.d
  desiredAir = 'air' === p.status ? dot(sub(p.p, p.takeoff), p.flightRight) : null
  try {
    stage.setPointerCapture(e.pointerId)
  } catch {}
})

stage.addEventListener('pointermove', (e) => {
  if (!canControl() || display || !pointer || pointer.id !== e.pointerId) {
    return
  }
  const movement = ((e.clientX - pointer.x) / innerWidth) * 4.68 * save.settings.sensitivity
  pointer.x = e.clientX
  const p = run.racers[0]
  if ('air' === p.status) {
    null === desiredAir && (desiredAir = dot(sub(p.p, p.takeoff), p.flightRight))
    desiredAir = clamp(desiredAir + movement, -10, 10)
  } else {
    desiredD = clamp((desiredD ?? p.d) + movement, -8, 8)
  }
  activity()
})

stage.addEventListener('pointerup', (e) => {
  if (pointer?.id === e.pointerId) {
    pointer = null
    desiredD = null
    desiredAir = null
  }
})

stage.addEventListener('pointercancel', (e) => {
  pointer?.id === e.pointerId && clearInput()
})

addEventListener('blur', clearInput)

addEventListener('keydown', (e) => {
  if (!canControl()) {
    return
  }
  const k = e.key.toLowerCase()
  if ('p' !== k && 'Escape' !== e.key) {
    if (['a', 'd', 'arrowleft', 'arrowright'].includes(k) && !display) {
      e.preventDefault()
      activity()
      begin()
      keys.add(k)
    }
  } else {
    e.preventDefault()
    ;(display && 'pause' !== display) || ('pause' === display ? hideSheet() : ui.pause())
  }
})

addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()))

function humanControl() {
  const p = run.racers[0]
  let input = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0)
  if (!keys.size && pointer) {
    if ('air' === p.status && null !== desiredAir) {
      const side = dot(p.v, p.flightRight),
        position = dot(sub(p.p, p.takeoff), p.flightRight)
      input = clamp((2 * (desiredAir - position) - 1.5 * side) / 4, -1, 1)
    } else {
      'track' === p.status && null !== desiredD && (input = clamp(2 * (desiredD - p.d) - 0.22 * p.vd, -1, 1))
    }
  }
  control(run, 0, input)
}

function syncSurfaceInput(event) {
  if (0 === event.id && ('takeoff' === event.type || 'land' === event.type)) {
    'takeoff' === event.type && (run.playerFlight = run.playerStarted)
    'land' === event.type && event.shortcut && run.playerFlight && (run.playerCuts ??= []).push(event.shortcut)
    desiredD = 'land' === event.type && pointer ? run.racers[0].d : null
    desiredAir = null
  }
}

function announceReady() {
  if (assetsReady && !gameReady) {
    renderer.resize()
    measureStage()
    makeCourse(save.entry, !1)
    ui.title()
    renderer.draw(run, 0, save.settings, save.skin)
    gameReady = !0
    syncActive()
    wantForRun(run)
    for (const image of document.querySelectorAll('img[data-src]')) {
      image.src = image.dataset.src
    }
  }
}

addEventListener('visibilitychange', () => {
  clearInput()
  if (document.hidden) {
    persist()
    audio.setActive(!1)
    canControl() && 'racing' === run?.phase && !display && ui.pause()
  }
  syncActive()
})

addEventListener('pagehide', () => {
  cancelled = !0
  persist()
  audio.setActive(!1)
})

addEventListener('pageshow', () => {
  cancelled = !1
  lastFrame = performance.now()
  syncActive()
})

addEventListener('resize', () => {
  clearInput()
  renderer?.resize()
  measureStage()
  run && renderer.draw(run, 0, save.settings, save.skin, prediction)
})

function loop(now) {
  requestAnimationFrame(loop)
  const dt = Math.min(0.08, Math.max(0, (now - lastFrame) / 1000))
  lastFrame = now
  if (gameReady && !cancelled) {
    if (active) {
      if ('result' === display) {
        resultAge += dt
      } else {
        accumulator += dt
        let steps = 0
        while (accumulator >= FIXED_STEP && steps++ < 12) {
          humanControl()
          updateBots(run, FIXED_STEP, !1, 0.8)
          stepRace(run, FIXED_STEP, !0)
          const count = Math.max(1, Math.ceil(run.countdown))
          if ('countdown' === run.phase && count !== lastCount) {
            lastCount = count
            audio.cue('count', count)
            updateHUD()
          }
          for (const event of run.events) {
            syncSurfaceInput(event)
            renderer.emit(event, reduced())
            const p = run.racers[event.id]
            'go' === event.type
              ? audio.cue('count', 0)
              : 'finish' === event.type && 0 === event.id
                ? audio.cue('finish', rankOf(run))
                : 'fall' === event.type || 'dnf' === event.type
                  ? 0 === event.id && audio.cue(event.type)
                  : 'finish' !== event.type &&
                    (!event.id || (p && Math.hypot(p.p.x - run.racers[0].p.x, p.p.z - run.racers[0].p.z) < 8)) &&
                    audio.cue(event.type)
            0 === event.id &&
              'land' === event.type &&
              feedback(event.shortcut && run.playerFlight ? '捷径，送到了' : '稳稳落轨')
          }
          accumulator -= FIXED_STEP
          if (['won', 'finished', 'lost'].includes(run.phase)) {
            recordFinish()
            accumulator = 0
            break
          }
        }
        hudAge += dt
        if (hudAge >= 0.2) {
          hudAge = 0
          updateHUD()
        }
        predictionAge += dt
        if (predictionAge >= 0.1) {
          predictionAge = 0
          prediction = predictLanding(run.track, run.racers[0])
        }
        {
          const hidden = 'countdown' === run.phase || ('ready' !== run.phase && now - lastInput < 6000)
          hint.hidden !== hidden && (hint.hidden = hidden)
        }
      }
      audio.update(run.track.theme)
      audio.motion('racing' === run.phase ? run.racers[0].status : 'idle')
    }
    if (active && (!display || renderer.bits.length)) {
      drawDt += dt
      if (now + 0.5 >= nextDraw) {
        drawSettings.reduced = reduced()
        renderer.draw(run, drawDt, drawSettings, save.skin, prediction)
        drawDt = 0
        nextDraw = 0
      }
    }
  }
}

;(async function boot() {
  const theme = Math.floor((save.entry - 1) / 4)
  await Promise.all(
    ['sky0', 'sky' + theme, 'rail', 'edge', 'ground' + save.skin]
      .filter((k, i, a) => a.indexOf(k) === i)
      .map(loadImage),
  )
  renderer = new CloudRenderer($('#game'), images, localized)
  renderer.setQuality('full')
  renderer.resize()
  measureStage()
  'function' === typeof ResizeObserver && new ResizeObserver(measureStage).observe(stage)
  assetsReady = !0
  document.body.classList.toggle('reduced', reduced())
  announceReady()
  requestAnimationFrame(loop)
})().catch(() => toast('邮路没有准备好，请重新打开'))
