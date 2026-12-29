import { LuaFactory } from 'wasmoon'

import { installCanvas } from './canvas.js'

const $ = (id) => document.getElementById(id),
  boot = performance.now()

const session = {
  mode: 'human',
  run: !0,
  muted: !1,
  ready: !1,
}

const metrics = {
  bootMs: 0,
  frames: 0,
  updateMs: 0,
  renderMs: 0,
  maxFrameMs: 0,
  errors: [],
}

let lua,
  tick,
  draw,
  getState,
  setMode,
  key,
  pointer,
  action,
  renderer,
  state = {},
  paused = !1,
  best = 0,
  store = {},
  roundReported = !1

let persistedScore = 0,
  lastSave = 0,
  lastState = 0

try {
  store = {
    'galaxy.v1': localStorage.getItem('galaxy.v1'),
  }
  best = Math.max(0, Number(JSON.parse(store['galaxy.v1'] || '{}').best) || 0)
} catch {}

const save = () => {
  if ('human' === session.mode) {
    getState && (state = getState())
    best = Math.max(best, state.personalScore || 0)
    store['galaxy.v1'] = JSON.stringify({
      best,
    })
    try {
      localStorage.setItem('galaxy.v1', store['galaxy.v1'])
    } catch {}
    persistedScore = state.personalScore || 0
    lastSave = performance.now()
  }
}

const fail = (e) => {
  const message = e?.message || String(e)
  metrics.errors.push(message)
  console.error(e)
  $('loading').hidden = !1
  $('loading').textContent = '加载失败，请刷新重试'
  session.ready = !1
}

const audio = {
  ctx: null,
  shared: !1,
  out: null,
  gain: null,
  cache: new Map(),
  loops: new Map(),
  sources: new Map(),
  ensure() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)()
      this.out = this.ctx.destination
      this.gain = this.ctx.createGain()
      this.gain.connect(this.out)
    }
    this.sync()
    this.shared || 'suspended' !== this.ctx.state || this.ctx.resume().catch(() => {})
    for (const [id, v] of this.loops) {
      this.sources.has(id) || this.play(id, ...v)
    }
  },
  sync() {
    this.gain && (this.gain.gain.value = !session.run || paused || session.muted || document.hidden ? 0 : 1)
  },
  async play(id, path, loop, gain) {
    loop && this.loops.set(id, [path, loop, gain])
    if (!this.ctx || !session.run || paused || session.muted) {
      return
    }
    const entry = assets[path] || assets[path.replace(/^assets\//, '')]
    if (!entry) {
      return
    }
    let promise = this.cache.get(entry.url)
    if (!promise) {
      promise = fetch(entry.url)
        .then((r) => {
          if (!r.ok) {
            throw Error('Audio load failed')
          }
          return r.arrayBuffer()
        })
        .then((b) => this.ctx.decodeAudioData(b))
      this.cache.set(entry.url, promise)
    }
    try {
      const buffer = await promise
      if (!session.run || paused || session.muted || (loop && !this.loops.has(id))) {
        return
      }
      if (this.sources.has(id)) {
        try {
          this.sources.get(id).stop()
        } catch {}
      }
      const source = this.ctx.createBufferSource(),
        volume = this.ctx.createGain()
      source.buffer = buffer
      source.loop = loop
      volume.gain.value = 0.5 * Math.min(1, gain)
      source.connect(volume)
      volume.connect(this.gain)
      this.sources.set(id, source)
      source.onended = () => {
        this.sources.get(id) === source && this.sources.delete(id)
        volume.disconnect()
      }
      source.start()
    } catch {}
  },
  stop(id) {
    this.loops.delete(id)
    const s = this.sources.get(id)
    if (s) {
      try {
        s.stop()
      } catch {}
      this.sources.delete(id)
    }
  },
}

let assets = {}

const held = new Map()

function setKeys(owner, keys) {
  held.set(owner, new Set(keys))
  syncKeys()
}

let sentKeys = new Set()

function syncKeys() {
  const next = new Set([...held.values()].flatMap((s) => [...s]))
  for (const k of sentKeys) {
    next.has(k) || key?.(k, !1)
  }
  for (const k of next) {
    sentKeys.has(k) || key?.(k, !0)
  }
  sentKeys = next
}

function release() {
  held.clear()
  stickPointer = null
  syncKeys()
  pointer?.(-100, -100, !1)
  $('stick').style.transform = 'translate(0,0)'
  document.querySelectorAll('.pressed').forEach((el) => el.classList.remove('pressed'))
}

const ended = (s) => 'gameover' === s.state || s.completed

function reportRound() {
  if (getState) {
    state = getState()
    if (ended(state)) {
      if ('human' === session.mode && !roundReported) {
        roundReported = !0
        save()
      }
    } else {
      roundReported = !1
    }
  }
}

function mode(next) {
  'ai' === next && paused && pause(!1)
  if (next !== session.mode) {
    if ('human' === session.mode) {
      reportRound()
      save()
    }
    release()
    session.mode = next
    setMode?.(next)
    getState && (state = getState())
    roundReported = 'human' === next && ended(state)
    paintHUD()
  }
}

function takeover() {
  if (!session.ready) {
    return !1
  }
  'human' !== session.mode && mode('human')
  try {
    audio.ensure()
  } catch {}
  return !0
}

function pause(on) {
  paused = on
  release()
  audio.sync()
  $('pause').textContent = on ? '继续' : '暂停'
  $('pause-overlay').hidden = !on
}

function screenPointer(x, y, on, tap = !1) {
  const r = $('screen').getBoundingClientRect()
  pointer?.(((x - r.left) * renderer.viewWidth) / r.width, (720 * (y - r.top)) / r.height, on)
  tap && setTimeout(() => pointer?.(-100, -100, !1), 50)
}

$('screen').addEventListener('pointerdown', (e) => {
  if (takeover()) {
    screenPointer(e.clientX, e.clientY, !0)
    $('screen').setPointerCapture(e.pointerId)
  }
})

$('screen').addEventListener('pointerup', () => pointer?.(-100, -100, !1))

$('screen').addEventListener('pointercancel', () => pointer?.(-100, -100, !1))

let stickPointer = null

function moveStick(e, owner = 'stick') {
  const r = $('joystick').getBoundingClientRect(),
    limit = 0.32 * r.width
  let x = e.clientX - r.left - r.width / 2,
    y = e.clientY - r.top - r.height / 2
  const l = Math.hypot(x, y)
  if (l > limit) {
    x *= limit / l
    y *= limit / l
  }
  $('stick').style.transform = `translate(${x}px,${y}px)`
  const keys = []
  x < 0.25 * -limit && keys.push(37)
  x > 0.25 * limit && keys.push(39)
  y < 0.25 * -limit && keys.push(38)
  y > 0.25 * limit && keys.push(40)
  2 === keys.length && keys.push(76)
  setKeys(owner, keys)
}

$('joystick').addEventListener('pointerdown', (e) => {
  if (null === stickPointer && takeover() && !paused) {
    stickPointer = e.pointerId
    e.currentTarget.setPointerCapture(e.pointerId)
    moveStick(e)
    e.preventDefault()
  }
})

$('joystick').addEventListener('pointermove', (e) => {
  e.pointerId === stickPointer && moveStick(e)
})

for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  $('joystick').addEventListener(name, (e) => {
    if (e.pointerId === stickPointer) {
      stickPointer = null
      held.delete('stick')
      syncKeys()
      $('stick').style.transform = 'translate(0,0)'
    }
  })
}

for (const button of document.querySelectorAll('[data-keys]')) {
  button.addEventListener('pointerdown', (e) => {
    if (takeover() && !paused) {
      button.setPointerCapture(e.pointerId)
      setKeys('button' + e.pointerId, button.dataset.keys.split(',').map(Number))
      button.classList.add('pressed')
      e.preventDefault()
    }
  })
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    button.addEventListener(type, (e) => {
      held.delete('button' + e.pointerId)
      syncKeys()
      button.classList.remove('pressed')
    })
  }
}

$('morph').addEventListener('click', () => {
  takeover() && !paused && action?.('morph')
})

$('shop').addEventListener('click', () => {
  if (takeover() && !paused) {
    release()
    action?.('shop')
  }
})

$('shop-close').addEventListener('click', () => action?.('shop'))

$('shop-items').addEventListener('click', (e) => {
  const button = e.target.closest('[data-buy]')
  button && takeover() && action?.('buy:' + button.dataset.buy)
})

$('pause').addEventListener('click', () => {
  takeover()
  pause(!paused)
})

$('resume').addEventListener('click', () => pause(!1))

$('retry').addEventListener('click', () => {
  takeover()
  reportRound()
  action?.('retry')
  roundReported = !1
})

$('auto').addEventListener('click', () => {
  pause(!1)
  mode('ai' === session.mode ? 'human' : 'ai')
})

$('sound').addEventListener('click', () => {
  session.muted = !session.muted
  audio.ensure()
  $('sound').textContent = session.muted ? '静音' : '声音'
})

const keyboard = {
  ArrowLeft: 37,
  KeyA: 65,
  ArrowRight: 39,
  KeyD: 68,
  ArrowUp: 38,
  KeyW: 87,
  ArrowDown: 40,
  KeyS: 83,
  Space: 32,
  KeyJ: 74,
  KeyZ: 90,
  KeyK: 75,
  KeyX: 88,
  KeyL: 76,
  KeyB: 66,
}

addEventListener('keydown', (e) => {
  if ('Escape' !== e.code && 'KeyP' !== e.code) {
    if (keyboard[e.code] && !e.repeat) {
      e.preventDefault()
      takeover() && !paused && setKeys(e.code, [keyboard[e.code]])
    }
  } else {
    e.preventDefault()
    if (!e.repeat) {
      takeover()
      pause(!paused)
    }
  }
})

addEventListener('keyup', (e) => {
  if (keyboard[e.code]) {
    e.preventDefault()
    held.delete(e.code)
    syncKeys()
  }
})

addEventListener('blur', () => {
  release()
  'human' === session.mode && pause(!0)
})

document.addEventListener('visibilitychange', () => {
  release()
  document.hidden && 'human' === session.mode && save()
  audio.sync()
})

addEventListener('pagehide', () => {
  save()
  release()
  audio.sync()
})

let shopSignature = ''

function paintHUD() {
  const ai = 'ai' === session.mode
  $('mode').textContent = ai ? 'AI 探索中' : '你在操作'
  $('auto').textContent = ai ? '我来玩' : '让 AI 玩'
  $('stage').textContent = `${String(state.stage || 1).padStart(2, '0')} / 12 · ${state.name || '空间站'}`
  $('hp').textContent = `能量 ${Math.ceil(state.hp || 0)}`
  $('points').textContent = `${state.score || 0} 分`
  $('retry').hidden = 'gameover' !== state.state
  $('ghost').hidden = !ai
  $('missile-count').textContent = state.missiles || 0
  if (ai) {
    const limit = 0.25 * $('joystick').clientWidth
    $('stick').style.transform = `translate(${(state.aiX || 0) * limit}px,${(state.aiY || 0) * limit}px)`
  }
  document.querySelector('.fire').classList.toggle('ai-active', ai && state.aiFire)
  document.querySelector('.jump').classList.toggle('ai-active', ai && state.aiJump)
  $('shop-panel').hidden = !state.shop
  $('shop-gold').textContent = `金币 ${state.gold || 0}`
  $('shop-close').disabled = !!state.bossReward
  $('shop-title').textContent = state.bossReward ? 'Boss 奖励 · 选择一项' : '装备补给'
  const items = Object.values(state.shopItems || {}),
    signature = JSON.stringify(items)
  if (signature !== shopSignature) {
    shopSignature = signature
    $('shop-items').replaceChildren(
      ...items.map((item, i) => {
        const button = document.createElement('button')
        button.dataset.buy = i + 1
        button.disabled = !item.affordable
        const title = document.createElement('strong'),
          desc = document.createElement('span'),
          price = document.createElement('b')
        title.textContent = item.name
        desc.textContent = item.description
        price.textContent = `${item.price} 金币${item.affordable ? '' : ' · 金币不足'}`
        button.append(title, desc, price)
        return button
      }),
    )
  }
}

;(async function start() {
  const [program, manifest, bridge, wasm] = await Promise.all([
    fetch('program.gz').then((r) => new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json()),
    fetch('assets.json').then((r) => r.json()),
    fetch('bridge.lua').then((r) => r.text()),
    fetch('lua.wasm').then((r) => r.arrayBuffer()),
  ])
  assets = manifest
  const wasmURL = URL.createObjectURL(
    new Blob([wasm], {
      type: 'application/wasm',
    }),
  )
  const factory = new LuaFactory(wasmURL)
  const module = await factory.getLuaModule()
  URL.revokeObjectURL(wasmURL)
  for (const [path, src] of Object.entries(program)) {
    factory.mountFileSync(module, '/' + path, src)
  }
  lua = await factory.createEngine({
    enableProxy: !0,
  })
  lua.global.set('gameSound', (id, path, loop, gain) => audio.play(id, path, loop, gain))
  lua.global.set('gameStopSound', (id) => audio.stop(id))
  lua.global.set('gamePause', () => pause(!0))
  renderer = installCanvas(lua, $('screen'), assets)
  lua.doStringSync(bridge)
  lua.doFileSync('/scripts/main.lua')
  lua.doStringSync('Start(); GameInstallCaches(); GameStart()')
  tick = lua.global.get('GameTick')
  draw = lua.global.get('GameDraw')
  getState = lua.global.get('GameState')
  setMode = lua.global.get('GameMode')
  key = lua.global.get('GameKey')
  pointer = lua.global.get('GamePointer')
  action = lua.global.get('GameAction')
  setMode(session.mode)
  renderer.resize()
  lua.global.get('GameSetRecord')(best)
  state = getState()
  draw()
  session.ready = !0
  metrics.bootMs = Math.round(performance.now() - boot)
  $('loading').hidden = !0
  paintHUD()
  let last = performance.now(),
    acc = 0
  requestAnimationFrame(function frame(now) {
    requestAnimationFrame(frame)
    if (!session.ready) {
      return
    }
    const dt = Math.min(0.1, (now - last) / 1000)
    last = now
    if (!session.run || paused || document.hidden) {
      acc = 0
    } else {
      try {
        const t = performance.now()
        acc += dt
        let steps = 0
        while (acc >= 1 / 60 && steps < 5) {
          tick(1 / 60)
          acc -= 1 / 60
          steps++
        }
        if (!steps) {
          return
        }
        metrics.updateMs = performance.now() - t
        const r = performance.now()
        draw()
        metrics.renderMs = performance.now() - r
        metrics.maxFrameMs = Math.max(metrics.maxFrameMs, performance.now() - t)
        metrics.frames++
        if (now - lastState > 200) {
          reportRound()
          paintHUD()
          lastState = now
          'human' === session.mode && now - lastSave > 2000 && state.personalScore !== persistedScore && save()
        }
      } catch (e) {
        fail(e)
      }
    }
  })
})().catch(fail)
