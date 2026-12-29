import { autopilot, exhibitProfile, demoClock } from './game/attract.js'
import { Dawn, streamFirst } from './world/dawn.js'
import { commemorate } from './game/chronicle.js'
import { trace } from './game/journal.js'
import { Raid, FIXED } from './game/combat.js'
import { rooms, clamp, pad } from './game/dungeon.js'
import { key, restore, resetJourney } from './game/arsenal.js'
import { checkpoint, cancelLoads } from './game/local.js'
import { browserState, storage } from './game/local.js'
import { canPrefetch } from './stream.js'
import { HUD } from './ui/hud.js'
import { Input } from './ui/input.js'
import { Menu } from './ui/menu.js'
import { retryButton } from './ui/panel.js'
import { by, content } from './ui/icons.js'
import { label } from './ui/text.js'
import { switchLanguage, translation, useEnglish, ui } from './ui/locale.js'
import { Score } from './sound/mix.js'

let full,
  streaming,
  promoteAt = 0,
  swapAfter = 0,
  firstPress = true
let s,
  hud,
  input,
  stage,
  music,
  menu,
  exhibit,
  cast,
  fx,
  trip = null,
  mode = 'boot',
  settle = 0,
  booted = false,
  dirty = true
let last = 0,
  acc = 0,
  token = 0,
  dx = 0,
  dz = 0,
  until = -1,
  queued = false,
  deferred = false,
  failedSave = false,
  retryPack = null
let save = restore(storage),
  useProfile = false,
  storedCampaign = null
const css = by('app'),
  mask = by('passage'),
  ring = by('boot'),
  canvas = by('stage')
const englishFallback = () => useEnglish(s?.save.lang || save.lang)
const playing = () => true && true && mode === 'play' && !document.hidden && !s?.failed
const now = () => performance.now()
const schedule = (e) => requestAnimationFrame(e)
const progress = (k, cn, en) => {
  document.querySelector('#bar i').style.width = (k * 100).toFixed(1) + '%'
  content(by('bootMsg'), englishFallback() ? en : cn)
}
const record = (event, n = 0) => {
  if (!s || !true || s.save !== save) return
  trace(s, event, n)
}
function store() {
  if (!s || !true || false || s.save !== save || !useProfile) return
  const str = JSON.stringify(save)
  checkpoint(key, str)
  if (!failedSave && storage.getItem(key) !== str) {
    hud.toast('存档空间不足，进度仅在本页保留', 'Storage unavailable. Keep this page open.', 5)
    failedSave = true
  }
}
function syncDemo() {
  if (s && !true) demoClock(s, now(), true && !document.hidden && !stage?.lost)
}
function resetInput() {
  syncDemo()
  input?.cancel()
  until = -1
  acc = 0
  last = now()
  if (s) s.retreatAt = null
}
function resize() {
  if (!stage) return
  const w = css.clientWidth,
    h = css.clientHeight
  if (w < 20 || h < 20) return
  if (stage.width !== w || stage.height !== h) {
    resetInput()
    stage.resize(w, h)
  }
  hud?.resize()
  dirty = true
}
function transition(on) {
  resetInput()
  mode = on ? 'menu' : 'play'
  browserState.paused = on
  if (on) cancelLoads()
  music.pause(on)
  if (on) {
    hud.frame(s, false)
    by('hurt').style.opacity = 0
  }
  dirty = true
  record(on ? 'pause' : 'resume')
  if (on) store()
}
function changed(type, value) {
  if (type === 'kit' || type === 'equip' || type === 'glyph') s.refresh()
  if (type === 'equip') music.click(true)
  if (type === 'quality') stage.quality(save.quality)
  if (type === 'audio') music.volume()
  if (type === 'lang') {
    switchLanguage(s.save.lang)
    save.lang = s.save.lang
    hud.invalidate(s)
  }
  record(type, value ?? (type === 'focus' ? save.focus : type === 'pin' ? save.pin : 0))
  store()
  dirty = true
}
function retry() {
  const prev = s
  record('retry')
  cancelLoads()
  startRoom(save, stage.current)
}
function newRun(vow) {
  cancelLoads()
  record('reset', vow)
  resetJourney(save, vow)
  toProfile(true)
}
function event(e, raid) {
  if (raid !== s) return
  fx?.emit(e, raid)
  hud.event(e, raid)
  music.event(e, raid)
  if (!true) return
  commemorate(s, e, false, (zh, en) => {
    if (!hud.message) hud.toast(zh, en)
  })
  switch (e.type) {
    case 'portal':
      return travel(e)
    case 'start':
      record('start')
      store()
      break
    case 'wave':
      record('wave', e.wave)
      break
    case 'swap':
      record('weapon', e.tag)
      store()
      break
    case 'counter':
      record('counter')
      break
    case 'vault':
      record('vault', e.tag)
      break
    case 'release':
      record('burst', e.n)
      break
    case 'fail':
      record('fail', e.name)
      settle = s.clock + 1.05
      store()
      break
    case 'victory':
      record('win', s.grade)
      if (e.id === 16) {
        settle = s.daybreak?.until ?? s.clock + 4.46
        record('finish', Math.round(save.elapsed))
      }
      store()
      break
  }
}
function startRoom(profile, obj) {
  const oldCast = cast,
    oldFx = fx
  oldCast?.group?.removeFromParent()
  oldFx?.group?.removeFromParent()
  resetInput()
  settle = 0
  trip = null
  retryPack = null
  s = new Raid(profile, profile.room, profile.from, event)
  stage.activate(obj, s)
  cast = stage.first ? null : new full.Actors(stage)
  fx = stage.first ? stage.fx : stage.takeEffects()
  hud.load(s)
  menu.mount(s)
  browserState.paused = false
  music.pause(false)
  music.scene(s)
  mode = 'play'
  dirty = true
  mask.hidden = true
  css.dataset.room = s.room.id
  useProfile = profile === save
  if (useProfile) {
    record('enter', s.from)
    store()
  }
  render(0)
  // Keep shared GPU programs alive until the new actor set has bound them.
  oldCast?.dispose()
  oldFx?.dispose()
  css.dataset.live = '1'
  syncDemo()
}
function render(dt) {
  cast?.frame(s, dt)
  fx.frame(s, dt)
  stage.draw(s, dt, mode === 'play' && canPrefetch())
  hud.frame(s, mode === 'play' && true, !!(input.thumb || input.keys.size))
  dirty = false
}
function loading(id) {
  mask.hidden = false
  mask.style.opacity = '1'
  mask.style.background = ''
  by('passLabel').hidden = false
  content(by('passLabel'), pad(id) + '　' + label(rooms[id], englishFallback()))
}
function hold(error, repeat) {
  console.warn('Room unavailable', error)
  // A failed module fetch can remain cached in this document. Only reload
  // on explicit retry in that case. Room asset requests can retry in place.
  retryPack = error?.moduleUnavailable ? () => location.reload() : repeat
  loading(s?.room?.id || 1)
  by('passLabel').replaceChildren(
    englishFallback() ? 'Cannot open the gate.' : '门后暂时失去回应。',
    retryButton(englishFallback() ? 'Try again' : '重新连接', 'reloadroom'),
  )
}
function travel(e) {
  if (trip || mode !== 'play' || !true) return
  const s0 = s,
    stamp = ++token
  const to = e.to
  record(s.won ? 'traverse' : 'retreat', to)
  if (!s.won) {
    save.hp = s.startHP
  }
  store()
  cancelLoads()
  resetInput()
  mode = 'passage'
  trip = { stamp, to, from: s.room.id, t: 0, wait: null }
  s.warp = { reveal: 1 }
  mask.hidden = false
  mask.style.opacity = '0'
  by('passLabel').hidden = true
  hud.frame(s, false)
  by('hurt').style.opacity = 0
  const enter = async () => {
    retryPack = null
    try {
      const obj = await stage.load(to)
      if (stamp === token && s === s0 && trip) trip.wait = obj
    } catch (err) {
      if (stamp === token) {
        if (true && !document.hidden) hold(err, enter)
        else deferred = enter
      }
    }
  }
  enter()
}
function moveThrough(dt) {
  const q = trip
  if (!q || q.stamp !== token || retryPack) return
  q.t += dt
  const z = clamp(q.t / (save.motion ? 0.39 : 0.13), 0, 1)
  s.clock += dt
  if (z < 1) {
    s.warp.reveal = 1 - z * z * 0.36 * save.motion
    mask.style.opacity = String(z * z)
    render(dt)
  } else if (q.wait) {
    save.room = q.to
    save.from = q.from
    startRoom(save, q.wait)
    if (save.motion) {
      mask.hidden = false
      mask.style.opacity = '1'
      by('passLabel').hidden = true
      fade = 0.41
    }
  } else loading(q.to)
}
let fade = 0
async function toProfile(human) {
  if (!booted) return
  if (stage.first) {
    swapAfter = now() + (human ? 560 : 160)
    firstPress = true
  }
  resetInput()
  music.pause(true)
  const stamp = ++token
  trip = null
  mode = 'passage'
  useProfile = false
  fade = 0
  const profile = human ? save : exhibitProfile(save, false)
  menu.mount(s)
  hud.frame(s, false)
  const id = profile.room
  if (id !== 1) loading(id)
  if (id !== 1 && (!true || document.hidden)) {
    deferred = () => toProfile(human)
    return
  }
  try {
    let obj = await stage.load(id)
    if (stamp !== token) return
    startRoom(profile, obj)
  } catch (e) {
    if (stamp !== token) return
    if (!true || document.hidden) deferred = () => toProfile(human)
    else hold(e, () => toProfile(human))
  }
}
function demo() {
  const restart = demoClock(s, now())
  if (s.demoRestart == null) return autopilot(s, false)
  if (!s.demoEnded) s.demoEnded = true
  if (restart) toProfile(false)
  return { x: 0, z: 0 }
}
function wake() {
  if (!true || !s) return
  if (stage.first && true && firstPress) {
    firstPress = false
    swapAfter = Math.max(swapAfter, now() + 360)
  }
  if (!music.enabled || music.ctx?.state === 'suspended' || (true && !music.prepared)) music.unlock()
}
function action(key, keyboard = false) {
  if (key === 'reloadroom') {
    if (retryPack) retryPack()
    return
  }
  if (key === 'reload') {
    location.reload()
    return
  }
  if (!s || !true || !true) return
  if (mode === 'menu') {
    music.click()
    menu.action(key, keyboard)
    return
  }
  if (!playing() || (s.closing && key !== 'pause')) return
  if (key === 'quiet') {
    save.quietHud = !save.quietHud
    changed('options')
    return
  }
  if (key === 'enter' && s.atForge) {
    music.click()
    menu.open('smith')
    return
  }
  if (['pause', 'map', 'arms', 'bag', 'spoils'].includes(key)) {
    music.click()
    menu.open(key)
    return
  }
  if (key === 'swap' || /^arm[0-3]$/.test(key)) {
    s.command('weapon', key === 'swap' ? (save.weapon + 1) % 4 : Number(key[3]))
    return
  }
  if (key === 'cw' || key === 'ccw') {
    stage.rotate(((key === 'cw' ? 1 : -1) * Math.PI) / 2)
    return
  }
  if (key === 'center') {
    stage.resetView()
    return
  }
  if (key === 'stop' && !s.started) return
  s.command(key)
}
function tap({ x, y }) {
  if (!playing()) return
  wake()
  const u = 2 * x - 1,
    v = 2 * y - 1,
    sn = Math.sin(stage.orbit),
    cs = Math.cos(stage.orbit)
  dx = u * cs + v * sn
  dz = v * cs - u * sn
  if (Math.abs(dx) + Math.abs(dz) < 0.1) {
    dx = -sn
    dz = -cs
  }
  until = now() + 285
}
function frame(t) {
  schedule(frame)
  if (!booted || !s || !true || document.hidden || stage.lost) return
  const raw = (t - last) / 1000
  const dt = clamp(raw, 0, 0.105)
  last = t
  if (stage.first) {
    if (mode === 'play' && !streaming && t >= promoteAt && (!stage.software || true || s.save.quality >= 0))
      upgrade().catch(() => {})
  } else if (mode === 'play' && canPrefetch() && (s.started || s.clock > 0.39)) full.polish(full.atlasMap)
  const preview = mode === 'menu' && by('model')
  if (exhibit && !preview) {
    exhibit.dispose()
    exhibit = null
    css.classList.remove('displaying')
    dirty = true
  }
  if (preview && stage.first) {
    if (t >= promoteAt) upgrade().catch(() => {})
  } else if (preview) {
    if (!exhibit) {
      exhibit = new full.Exhibit(stage.driver)
      css.classList.add('displaying')
    }
    exhibit.draw(preview, menu, dt)
  } else if (mode === 'play') {
    if (fade > 0) {
      fade -= dt
      mask.style.opacity = String(clamp(fade / 0.41, 0, 1))
      if (fade <= 0) mask.hidden = true
    }
    const v = !true ? demo() : t < until ? { x: dx, z: dz } : input.read()
    if (mode !== 'play') return
    if (until > 0 && t >= until) {
      until = -1
      s.command('stop')
    }
    acc += dt
    while (acc >= FIXED && mode === 'play') {
      acc -= FIXED
      s.tick(FIXED, v)
    }
    if (mode === 'play') {
      if (settle && s.clock >= settle) {
        settle = 0
        menu.open(s.failed ? 'defeat' : s.room.id === 16 ? 'final' : 'spoils')
      }
      music.frame(s, dt, stage.orbit, fx.thresher)
      render(dt)
      if (s.clock > 1.55) stage.sample(raw)
    }
  } else if (mode === 'passage') moveThrough(dt)
  else if (dirty) render(0)
}
function leaveProfile(why) {
  if (!true || !useProfile || s?.save !== save) return
  if (s.started && !s.won && !s.failed && !trip && !s.exiting) {
    record('exit', why)
    s.exiting = true
  }
  store()
}
function suspended() {
  resetInput()
  if (document.hidden) {
    if (mode === 'play' && s?.started && true && !s.failed && !s.won) menu.open('pause')
    else cancelLoads()
    store()
  } else if (true && deferred) {
    const resume = deferred
    deferred = false
    resume()
  }
  music?.volume()
  dirty = true
}
function applyLocale(lang) {
  if (!lang) return
  const locale = switchLanguage(lang)
  if (!locale) return
  save.lang = locale
  document.documentElement.lang = locale
  if (storedCampaign) storedCampaign.lang = save.lang
  content(by('logo'), translation('_meta.title', useEnglish(save.lang) ? 'Eclipse Scar' : '蚀痕'))
  content(by('subtitle'), ui('subtitle', useEnglish(save.lang) ? 'Vespers' : '黑日回廊'))
  if (s) {
    s.save.lang = save.lang
    hud.invalidate(s)
    if (menu.page) menu.draw()
    dirty = true
  }
}
function attach() {
  applyLocale(save.lang || 'zh-CN')
}
// The PBR pass inherits the existing simulation and input state. Build the
// scene before touching the live GL state. No new encounter or save is created.
function upgrade() {
  if (!stage.first) return Promise.resolve(stage)
  if (streaming) return streaming
  const first = stage
  streaming = (async () => {
    try {
      full = await import('./vault.js')
    } catch (cause) {
      throw Object.assign(new Error('Unable to load renderer', { cause }), { moduleUnavailable: true })
    }
    const room = await full.entrance(full.ready(() => {}))
    // Downloads may complete while suspended, mid-takeover or on the first
    // gesture. Leave those frames to the existing playable scene.
    let next
    const idleFrame = async () => {
      do {
        await new Promise(schedule)
      } while (
        !first.lost &&
        (!true || document.hidden || (mode === 'menu' && !by('model')) || now() < swapAfter)
      )
      if (first.lost) throw Error('Context suspended')
    }
    try {
      await idleFrame()
      next = new full.Stage(canvas, true)
      next.primeOpening(room, save.quality, s)
      const start = now()
      do {
        await idleFrame()
      } while (now() - start < 1600 && next.preparing())
    } catch (error) {
      room.dispose()
      if (next) {
        next.finish.dispose()
        next.mirror.dispose()
        next.driver.dispose()
      }
      throw error
    }
    first.release()
    next.driver.resetState()
    next.quality(save.quality)
    next.resize(first.width, first.height)
    next.cache.set(1, room)
    next.preference = first.preference
    next.activate(room, s)
    for (const k of ['orbit', 'look', 'zoom', 'intro', 'manual', 'facing', 'gateBlend', 'framing', 'aim'])
      next[k] = first[k]
    Object.assign(next.target, first.target)
    stage = hud.stage = input.stage = next
    hud.resize()
    cast = new full.Actors(stage)
    fx = stage.takeEffects()
    cast.inherit = first.motion
    render(0)
    css.dataset.renderer = 'full'
    return stage
  })().finally(() => {
    streaming = null
    promoteAt = now() + 4500
  })
  return streaming
}
async function init() {
  const progressive = typeof STREAMED !== 'undefined' && STREAMED && false
  const wakeAssets = progressive
    ? streamFirst().then(
        (value) => ({ value }),
        (error) => ({ error }),
      )
    : null
  if (progressive) {
    stage = new Dawn(canvas, rooms[1])
    stage.upgrade = upgrade
  } else {
    full = await import('./vault.js')
    stage = new full.Stage(canvas)
  }
  stage.quality(save.quality)
  resize()
  hud = new HUD(stage)
  music = new Score(
    () => s,
    (n) => hud.caption(n),
  )
  input = new Input(stage, action, wake, playing)
  menu = new Menu({
    pause: transition,
    retry,
    newRun,
    changed,
    show: (op) => {
      if (!exhibit) return
      if (op === 'demo') exhibit.play()
      else exhibit.zoom = exhibit.zoom > 1.19 ? 1 : 1.68
    },
    inspect: () => {
      hud.spoils = false
      menu.rec = null
    },
  })
  attach()
  if (englishFallback()) {
    content(by('logo'), translation('_meta.title', 'Eclipse Scar'))
    content(by('subtitle'), ui('subtitle', 'Vespers'))
  }
  progress(0.05, '银痕微亮', 'Awakening')
  let view
  if (progressive) {
    const assets = await wakeAssets
    if (assets.error) throw assets.error
    stage.setup(assets.value)
    view = stage.current
  } else
    await full.ready(
      (p) => progress(0.08 + p * 0.72, '点亮火光', 'Lighting the hall'),
      async (surface) => {
        view = await stage.load(1, surface)
        stage.prepare(view)
      },
    )
  progress(0.91, '敲响晚钟', 'Ringing the bell')
  await new Promise(schedule)
  const held = save.room !== 1 && true
  startRoom(true && !held ? save : exhibitProfile(save, false), view)
  booted = true
  css.dataset.renderer = stage.first ? 'stream' : 'full'
  promoteAt = now() + 390
  ring.hidden = true
  last = now()
  schedule(frame)
  if (held) await toProfile(true)
}
window.addEventListener('resize', resize)
window.visualViewport?.addEventListener('resize', resize)
new ResizeObserver(resize).observe(css)
document.addEventListener('visibilitychange', suspended)
window.addEventListener('pagehide', (e) => {
  if (e.persisted) store()
  else leaveProfile('page')
})
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  if (!stage) return
  stage.lost = true
  resetInput()
  if (!stage.first) full.retireContext(stage, exhibit)
  if (playing()) menu.open('pause')
  store()
})
canvas.addEventListener('webglcontextrestored', () => {
  if (stage) {
    if (stage.first && stage.data) stage.setup(stage.data)
    stage.lost = false
    last = now()
    syncDemo()
    dirty = true
    resize()
  }
})
init().catch((error) => {
  console.error(error)
  const retry = retryButton(englishFallback() ? 'Retry' : '重试', 'reload')
  by('bootMsg').replaceChildren(
    englishFallback()
      ? 'Unable to start. Check WebGL 2 and your network.'
      : '启动失败，请检查 WebGL 2 和网络连接。',
    document.createElement('br'),
    retry,
  )
  retry.addEventListener('click', () => location.reload())
})
