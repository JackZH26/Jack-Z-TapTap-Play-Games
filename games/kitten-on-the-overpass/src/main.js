import { createView } from './view.js'
import { makeRun, swipe, tick, metres, pickCat, DT, calendar, finished, STOP_TIME } from './route.js'
import {
  Board,
  commitRun,
  loadProfile,
  saveProfile,
  saveAttempt,
  resumeAttempt,
  storage,
  ACTIVE_KEY,
  newSeed,
  newAttempt,
} from './profile.js'
import { Sound } from './audio.js'
import { Interface, $ } from './ui.js'

const profile = loadProfile()
const board = new Board(profile)
const ui = new Interface(profile, board)
const sound = new Sound(profile.muted)
const surface = $('game')
let model,
  run = null,
  meta = null,
  result,
  cat = pickCat(profile.cat)
let previousTime = 0,
  leftover = 0,
  menuTime = 0,
  lastSave = 0,
  paint = true
let drag = null,
  ignoreClick = 0,
  crashed = false

function home(previous = cat) {
  sound.home()
  run = meta = result = null
  cat = pickCat(previous)
  ui.hide()
  ui.screen('home', cat)
  drag = null
  lastSave = leftover = 0
  paint = true
}
function begin(direction = 0, retry = false) {
  if (!model || crashed || (!retry && (run || ui.page))) return
  const previous = retry ? meta.id : ''
  if (retry) cat = pickCat(cat)
  meta = newAttempt(previous)
  run = makeRun(newSeed(), cat, calendar().shift, meta.id)
  previousTime = performance.now()
  result = null
  leftover = 0
  lastSave = 0
  ui.hide()
  ui.screen('run', cat)
  sound.unlock()
  sound.play()
  if (direction) steer(direction)
  ui.updateRun(run)
  saveAttempt(run, meta)
  paint = true
}
function steer(direction) {
  if (crashed || !model || ui.page) return
  if (!run) {
    begin(direction)
    return
  }
  if (!swipe(run, direction)) return
  sound.steer()
}
function pause() {
  drag = null
  if (!run || finished(run) || ui.page) return
  saveAttempt(run, meta)
  sound.pause()
  ui.paused(run)
}
function resume() {
  if (!run || crashed || ui.page !== 'pause') return
  drag = null
  ui.hide()
  sound.unlock()
  previousTime = performance.now()
  paint = true
}
function mute() {
  profile.muted = !profile.muted
  sound.mute(profile.muted)
  saveProfile(profile)
  ui.updateSound()
  if (ui.page === 'pause') {
    sound.pause()
    ui.paused(run)
  }
}
function back() {
  if (['collection', 'ranks'].includes(ui.page)) {
    if (run && result) ui.result(run, result)
    else ui.hide()
    paint = true
  } else if (ui.page === 'pause') resume()
  else if (!ui.page) pause()
}

function signal(type, detail) {
  if (type === 'rescue') {
    drag = null
    saveAttempt(run, meta)
    ui.screen('rescue', cat)
    $('dist').textContent = metres(run)
  }
  if (run.scene === 'rescue') sound.rescue(type)
  if (type === 'near') {
    ui.flash('near', detail.twin ? '双车穿缝' : detail.late ? '极限闪避' : '擦身', detail.side)
    sound.pass(detail)
  }
  if (type === 'collision') {
    drag = null
    sound.finish()
    saveAttempt(run, meta)
    ui.screen('flight', cat)
    // This step can cross an integer metre before the normal HUD update.
    $('dist').textContent = metres(run)
  }
  if (type === 'settle') {
    result = commit()
    if (result) ui.result(run, result)
  }
}
function commit() {
  const score = commitRun(profile, run, meta)
  return score
}

function bind() {
  $('start').onclick = (e) => {
    if (e.detail === 0 || performance.now() > ignoreClick) begin()
  }
  $('album').onclick = () => ui.collection()
  $('ranks').onclick = () => ui.ranks()
  $('volume').onclick = mute
  $('hold').onclick = pause
  $('dismiss').onclick = back
  $('sheet').onclick = (e) => {
    if (e.target === $('sheet') && !$('dismiss').hidden) {
      back()
      return
    }
    const button = e.target.closest('button')
    if (!button) return
    if (button.dataset.scope) {
      ui.ranks(button.dataset.scope)
      return
    }
    const action = button.dataset.action
    if (action === 'mute') mute()
    if (action === 'resume') resume()
    if (action === 'ranks' || action === 'refresh') ui.ranks()
    if (action === 'home') home()
    if (action === 'retry') begin(0, true)
    if (action === 'abandon') {
      storage.set(ACTIVE_KEY, null)
      home()
    }
  }
  surface.addEventListener('contextmenu', (e) => e.preventDefault())
  surface.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0 || ui.page || crashed || !model || (run && run.scene !== 'run')) return
    const btn = e.target.closest('button')
    if (btn && btn !== $('start')) return
    if (!btn) {
      // Cancelling the native drag should not leave keyboard focus in the
      // embedding document after a player switches from a swipe to a key.
      e.preventDefault()
      surface.focus({ preventScroll: true })
    }
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false, prev: 0 }
    if (e.target.hasPointerCapture && e.isTrusted) e.target.setPointerCapture(e.pointerId)
    sound.unlock()
  })
  const move = (e) => {
    if (!drag || e.pointerId !== drag.id) return
    const x = e.clientX - drag.x,
      y = e.clientY - drag.y
    const direction = Math.sign(x)
    const short = Math.min(innerWidth, innerHeight)
    const changed = direction !== drag.prev
    const threshold = changed
      ? Math.max(15, Math.min(28, short * 0.044))
      : Math.max(80, Math.min(164, short * 0.278))
    if (Math.abs(x) < threshold || Math.abs(x) < Math.abs(y) * 0.76) return
    // Each flick is one step. Continue dragging for a second step, or reverse
    // without lifting the finger. Only the primary pointer may steer.
    if (e.cancelable) e.preventDefault()
    ignoreClick = performance.now() + 470
    drag.prev = direction
    drag.moved = true
    drag.x = e.clientX
    drag.y = e.clientY
    steer(direction)
  }
  surface.addEventListener('pointermove', move, { passive: false })
  surface.addEventListener('pointerup', (e) => {
    if (!drag || drag.id !== e.pointerId) return
    move(e)
    drag = null
  })
  const cancel = (e) => {
    if (e.pointerId === drag?.id) drag = null
  }
  surface.addEventListener('pointercancel', cancel)
  surface.addEventListener('lostpointercapture', cancel)
  addEventListener('keydown', (e) => {
    if (e.target.matches?.('input,textarea') || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return
    const k = e.key.toLowerCase()
    if (['arrowleft', 'a', 'arrowright', 'd'].includes(k)) {
      e.preventDefault()
      steer(k === 'a' || k === 'arrowleft' ? -1 : 1)
    } else if (k === 'escape' || k === 'p' || k === ' ') {
      if (e.target.matches?.('button') && k === ' ' && ui.page) return
      e.preventDefault()
      if (!run && !ui.page && k === ' ') begin()
      else back()
    } else if (k === 'enter' && !e.target.matches?.('button')) {
      if (ui.page === 'result') begin(0, true)
      else if (!ui.page && !run) begin()
      else if (ui.page === 'pause') resume()
    }
  })
  const suspend = () => {
    pause()
    sound.pause()
    saveProfile(profile)
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) suspend()
    else {
      previousTime = performance.now()
      paint = true
    }
  })
  addEventListener('pagehide', suspend)
  addEventListener('pageshow', () => {
    previousTime = performance.now()
    paint = true
  })
  const resize = () => {
    drag = null
    const rect = surface.getBoundingClientRect()
    model.resize(rect.width, rect.height)
    paint = true
  }
  addEventListener('resize', resize)
  addEventListener('orientationchange', resize)
  window.visualViewport?.addEventListener('resize', resize)
  new ResizeObserver(resize).observe(surface)
  $('world').addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    pause()
    crashed = true
    ui.toast('画面正在恢复')
  })
  $('world').addEventListener('webglcontextrestored', () => {
    crashed = false
    resize()
    ui.toast('画面已恢复')
  })
}
function animate(now) {
  const delta = Math.min(0.1, Math.max(0, (now - previousTime) * 0.001))
  previousTime = now
  if (!document.hidden && !crashed) {
    if (!ui.page) {
      if (run && !finished(run)) {
        leftover += delta
        while (leftover >= DT && !finished(run)) {
          tick(run, DT, signal)
          leftover -= DT
        }
        if (run.scene === 'run') {
          ui.updateRun(run)
          sound.update(run)
          if (run.t - lastSave > 1.25) {
            lastSave = run.t
            saveAttempt(run, meta)
          }
        }
      } else menuTime += delta
      paint = true
    }
    if (paint) {
      if (run?.scene === 'rescue') $('running').hidden = run.clock >= STOP_TIME
      model.draw(run, cat, menuTime)
      if (!ui.page) model.observe(delta)
      paint = false
    }
  }
  requestAnimationFrame(animate)
}
async function init() {
  $('reload').onclick = () => location.reload()
  model = await createView($('world'), $('droplets'))
  const previous = resumeAttempt(profile)
  if (previous) {
    run = previous.run
    cat = run.cat
    meta = previous.meta
    ui.screen(run.scene, cat)
    ui.updateRun(run)
    ui.paused(run, true)
    lastSave = run.t
  } else ui.screen('home', cat)
  bind()
  if (storage.volatile) ui.toast('当前环境不允许保存游戏进度')
  previousTime = performance.now()
  requestAnimationFrame(animate)
}
init().catch((err) => {
  console.error(err)
  $('boot').hidden = false
  $('bootHint').textContent = '画面没有加载成功，请使用支持 WebGL 2 的浏览器打开。'
  $('reload').hidden = false
})
