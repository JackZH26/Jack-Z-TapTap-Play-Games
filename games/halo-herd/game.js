import { world, tick, DT, LIMIT, clamp, mass, rank, maps, names, displayName } from './world.js'

import { View } from './view.js'

import { Link } from './net.js'

const $ = (id) => document.getElementById(id)

const view = new View($('land'))

let me = 0,
  humans = []

let store = {}

try {
  store = JSON.parse(localStorage.getItem('halo') || '{}')
} catch {}

let skin = clamp(parseInt(store.skin) || 0, 0, 9),
  best = Number(store.record) || 0

let w = world(void 0, skin),
  personal = 0,
  prevGain = 0,
  ended = !1,
  replayOnline = !1,
  seq = 0

let toastUntil = 0,
  modal = '',
  preview = skin,
  lastActivity = 0,
  frameTime = 0,
  clock = 0,
  bank = 0

let safe = {
  top: 0,
  bottom: 0,
  right: 0,
}

let ctx,
  bus,
  shared = !1

let song,
  melody,
  loading = !1,
  unavailable = !1,
  offset = 0,
  started = 0

function stopMusic() {
  if (melody) {
    offset = (offset + ctx.currentTime - started) % song.duration
    melody.stop()
    melody.disconnect()
    melody = null
  }
}

async function syncMusic() {
  if (!ctx || document.hidden) {
    stopMusic()
    return
  }
  if (melody || loading || unavailable) {
    return
  }
  if (!song) {
    loading = !0
    try {
      const response = await fetch('./fern.mp3')
      if (!response.ok) {
        throw new Error('music')
      }
      song = await ctx.decodeAudioData(await response.arrayBuffer())
    } catch {
      unavailable = !0
    } finally {
      loading = !1
    }
    syncMusic()
    return
  }
  const source = ctx.createBufferSource()
  const level = ctx.createGain()
  started = ctx.currentTime
  level.gain.setValueAtTime(0, started)
  level.gain.linearRampToValueAtTime(0.1, started + 0.85)
  source.buffer = song
  source.loop = !0
  source.connect(level).connect(bus)
  source.onended = () => level.disconnect()
  source.start(started, offset)
  melody = source
}

function sounds() {
  if (!document.hidden) {
    try {
      if (!ctx) {
        const common = !1
        if (common) {
          ctx = common.context
          bus = common
          shared = !0
        } else {
          ctx = new (window.AudioContext || window.webkitAudioContext)()
          bus = ctx.destination
        }
      }
      shared || 'suspended' !== ctx.state || ctx.resume().catch(() => {})
      syncMusic()
    } catch {}
  }
}

function note(from, to, duration, delay = 0, volume = 0.06) {
  if (!ctx || 'running' !== ctx.state) {
    return
  }
  const time = ctx.currentTime + delay,
    osc = ctx.createOscillator(),
    gain = ctx.createGain()
  osc.frequency.setValueAtTime(from, time)
  osc.frequency.exponentialRampToValueAtTime(to, time + duration)
  gain.gain.setValueAtTime(0.0001, time)
  gain.gain.exponentialRampToValueAtTime(1.1 * volume, time + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.0001, time + duration)
  osc.connect(gain)
  gain.connect(bus)
  osc.start(time)
  osc.stop(time + duration)
}

function storeHuman() {
  store.record = String(best)
  store.skin = String(skin)
  try {
    localStorage.setItem('halo', JSON.stringify(store))
  } catch {}
}

function activity() {
  performance.now() - lastActivity > 180 && (lastActivity = performance.now())
}

function toast(message, sec = 1.7) {
  $('toast').textContent = message
  toastUntil = clock + sec
}

function resize() {
  const area = $('area')
  Object.assign(area.style, {
    top: safe.top + 'px',
    bottom: safe.bottom + 'px',
    right: safe.right + 'px',
  })
  area.classList.toggle('wide', area.clientWidth > 1.2 * area.clientHeight)
  area.classList.toggle('short', area.clientHeight < 545)
  area.style.setProperty(
    '--u',
    Math.min(4.85, area.clientWidth / 100, Math.max(2.46, area.clientHeight / 176)) + 'px',
  )
  view.resize(innerWidth, innerHeight, safe)
}

addEventListener('resize', () => {
  clear()
  orbit = null
  resize()
})

resize()

const keys = new Set()

let stickId = null,
  dx = 0,
  dy = 0,
  dash = !1,
  split = !1,
  holdUntil = 0,
  dragTime = 0

function clear() {
  dx = dy = 0
  stickId = null
  keys.clear()
  dash = split = !1
  holdUntil = 0
}

function direction(x, y, scale) {
  const len = Math.hypot(x, y)
  dx = len < 0.1 * scale ? 0 : x / Math.max(scale, len)
  dy = len < 0.1 * scale ? 0 : y / Math.max(scale, len)
}

function steer(x, y) {
  const box = $('stick').getBoundingClientRect()
  direction(x - box.left - box.width / 2, y - box.top - box.height / 2, 0.36 * box.width)
  dragTime = clock
}

function action(id) {
  const p = w.players[me]
  if ('dash' === id) {
    dash = !0
  } else {
    p.parts.some((b) => b.m >= 80)
      ? p.parts.length >= 4 && toast('已达四只，松杆等合体')
      : toast('吃到 80 质量就能分裂')
    split = !0
  }
  activity()
}

function press(x, y, pointer) {
  if (modal || ended) {
    return
  }
  for (const id of ['dash', 'split', 'online', 'album', 'skin', 'standings']) {
    const r = $(id).getBoundingClientRect()
    if (x >= r.left && x < r.right && y >= r.top && y < r.bottom) {
      if ('dash' === id || 'split' === id) {
        action(id)
      } else if ('online' === id) {
        match()
      } else if ('standings' === id) {
        panel('ranks')
      } else {
        preview = skin
        view.spin = 0
        view.overhead = !1
        panel('catalog')
      }
      return
    }
  }
  if (null !== stickId) {
    return
  }
  const box = $('stick').getBoundingClientRect()
  const onPad = y >= box.top - 12 && Math.abs(x - box.left - box.width / 2) < 0.86 * box.width
  if (void 0 !== pointer) {
    stickId = pointer
    usePad = onPad
  }
  onPad
    ? steer(x, y)
    : direction(x - 0.5 * (innerWidth - safe.right), y - 0.5 * (innerHeight - safe.bottom + safe.top), 26)
  holdUntil = void 0 !== pointer && onPad ? 0 : clock + 0.36
}

let usePad = !1,
  orbit = null

addEventListener('pointerdown', (e) => {
  if (!e.target.closest('#panel')) {
    sounds()
    activity()
    'catalog' !== modal
      ? press(e.clientX, e.clientY, e.pointerId)
      : (orbit = {
          x: e.clientX,
          id: e.pointerId,
        })
  }
})

addEventListener('pointermove', (e) => {
  if ('catalog' !== modal || orbit?.id !== e.pointerId) {
    if (e.pointerId === stickId) {
      usePad
        ? steer(e.clientX, e.clientY)
        : direction(
            e.clientX - 0.5 * (innerWidth - safe.right),
            e.clientY - 0.5 * (innerHeight - safe.bottom + safe.top),
            24,
          )
      activity()
    }
  } else {
    view.spin -= 0.015 * (e.clientX - orbit.x)
    orbit.x = e.clientX
    activity()
  }
})

addEventListener('pointerup', (e) => {
  orbit?.id === e.pointerId && (orbit = null)
  if (e.pointerId === stickId) {
    stickId = null
    holdUntil = Math.max(holdUntil, clock + (usePad && clock - dragTime > 0.24 ? 0.04 : 0.17))
  }
})

addEventListener('pointercancel', (e) => {
  orbit = null
  e.pointerId === stickId && clear()
})

addEventListener('blur', clear)

addEventListener('keydown', (e) => {
  if (!e.repeat) {
    activity()
    sounds()
    if (modal) {
      'Escape' !== e.key || ended || panel('')
      'Enter' === e.key && ended && again()
    } else if (['Space', 'KeyE', 'ShiftLeft'].includes(e.code)) {
      e.preventDefault()
      action('KeyE' === e.code ? 'split' : 'dash')
    } else {
      ;/^(Key[WASD]|Arrow(Up|Down|Left|Right))$/.test(e.code)
      keys.add(e.code)
    }
  }
})

addEventListener('keyup', (e) => keys.delete(e.code))

function control() {
  if (null === stickId && clock >= holdUntil) {
    const k = (c, d) => Number(keys.has(c) || keys.has(d))
    direction(k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft'), k('KeyS', 'ArrowDown') - k('KeyW', 'ArrowUp'), 1)
  }
  return {
    x: dx,
    z: dy,
    dash,
    split,
  }
}

let observed = null,
  demoAge = 0

function disconnect() {
  observed = null
  humans = []
}

function start(next, owner = 0, takeover = !1) {
  w = next
  me = owner
  prevGain = w.players[me].gain
  personal = 0
  ended = replayOnline = !1
  seq = w.seq
  bank = 0
  view.beginRound(w.seq)
  $('eaten').hidden = !0
  if (!takeover) {
    demoAge = 0
    panel('')
  }
}

function again() {
  const online = replayOnline
  disconnect()
  start(world((w.map + 1 + Math.floor(4 * Math.random())) % 5, skin))
  online && match()
}

function showNames() {
  for (const slot of $('panel').querySelectorAll('[data-seat]')) {
    const id = Number(slot.dataset.seat)
    const p = w.players[id]
    const name = id === me ? '我' : humans.includes(id) ? '游客' + (id + 1) : p.alias
    if (slot.textContent !== name) {
      slot.textContent = name
      slot.title = name
    }
  }
}

function match() {
  clear()
  toast('同浏览器的其他标签页可以加入', 3)
}

function panel(name) {
  modal = name
  clear()
  const box = $('panel')
  document.body.classList.toggle('modal', !!name)
  box.hidden = !name
  box.className = name
  if (!name) {
    box.replaceChildren()
    return
  }
  function node(tag, text = '') {
    const el = document.createElement(tag)
    el.textContent = text
    return el
  }
  function button(key, text, primary = !1) {
    const el = node('button', text)
    el.dataset.act = key
    primary && (el.className = 'go')
    return el
  }
  const p = w.players[me],
    end = 'finish' === name
  if ('catalog' === name) {
    box.replaceChildren(
      node('h2', names[preview] + ' · ' + (preview + 1) + '/10'),
      button('overhead', view.overhead ? '正面' : '俯视'),
      button('prev', '‹'),
      button('choose', '选它', !0),
      button('next', '›'),
      button('close', '返回'),
    )
  } else if ('leave' === name) {
    box.replaceChildren(
      node('h2', '离开龙群？'),
      node('p', '你的幼龙会自动继续比赛'),
      button('solo', '单人新局'),
      button('close', '继续对局', !0),
    )
  } else {
    const list = node('div')
    list.className = 'list'
    ;[...w.players]
      .sort((a, b) => mass(b) - mass(a))
      .forEach((q) => {
        const row = node('div'),
          label = node('span')
        q === p && (row.className = 'self')
        label.dir = 'auto'
        label.dataset.seat = q.id
        row.append(node('small', rank(w, q)), label, node('b', Math.floor(mass(q))))
        list.append(row)
      })
    const group = '单人挑战'
    box.replaceChildren(
      node('h2', end ? '终场 · 第 ' + rank(w, p) + ' 名' : maps[w.map]),
      list,
      node('p', group + ' · 共 12 席 · 本人收获 ' + Math.floor(personal)),
      end ? button('again', '再来一局', !0) : button('close', '继续', !0),
    )
    showNames()
  }
}

$('panel').addEventListener('click', (e) => {
  const k = e.target.dataset.act
  if (k) {
    activity()
    sounds()
    if ('overhead' !== k) {
      if ('prev' !== k && 'next' !== k) {
        if ('choose' === k) {
          skin = preview
          w.players[me].skin = skin
          storeHuman()
        }
        if ('again' !== k) {
          if ('solo' !== k) {
            panel('')
          } else {
            replayOnline = !1
            disconnect()
            again()
          }
        } else {
          again()
        }
      } else {
        preview = (preview + ('next' === k ? 1 : 9)) % 10
        panel('catalog')
      }
    } else {
      view.overhead = !view.overhead
      view.spin = 0
      panel('catalog')
    }
  }
})

function feedback(p) {
  personal += Math.max(0, p.gain - prevGain)
  if (personal >= best + 1) {
    best = Math.floor(personal)
    storeHuman()
  }
  prevGain = p.gain
  for (const e of w.events) {
    if (e.n > seq) {
      seq = e.n
      if (e.owner !== me && e.other !== me) {
        continue
      }
      'fruit' === e.type && note(560 + (e.n % 5) * 63, 1230, 0.103, 0, 0.035)
      if ('eat' === e.type) {
        if (e.owner === me) {
          toast('嗷呜！ +' + Math.floor(e.value), 0.98)
          note(229, 59, 0.27)
          note(80, 330, 0.22, 0.32, 0.13)
          note(550, 970, 0.2, 0.47)
        } else {
          p.parts.length ? toast('丢了一只，快跑！', 1.9) : ($('toast').textContent = '')
          note(355, 97, 0.35)
        }
      }
      'dash' === e.type && note(360, 79, 0.24)
      if ('split' === e.type || 'merge' === e.type) {
        note(245, 570, 0.17)
        note(427, 871, 0.17, 0.07)
      }
    }
  }
}

const tags = []

function hud(p, markers) {
  const eaten = !ended && p.dead > 0 && !p.parts.length
  $('eaten').hidden === eaten && ($('eaten').hidden = !eaten)
  const total = Math.ceil(LIMIT - w.t),
    pad = (n) => ('0' + n).slice(-2)
  $('clock').textContent = pad(Math.floor(total / 60)) + ':' + pad(total % 60)
  $('score').textContent = Math.floor(mass(p))
  $('place').textContent = rank(w, p) + '/12'
  $('online').textContent = observed && humans.length ? '真人 ' + humans.length + '/5' : '本机匹配'
  const wait = Math.ceil(Math.max(0, ...p.parts.map((b) => b.lock)))
  $('status').textContent =
    p.dead > 0
      ? '破壳 ' + Math.ceil(p.dead)
      : p.parts.length > 1
        ? wait
          ? '合体 ' + wait + 's'
          : '松杆合体'
        : maps[w.map]
  $('dash').lastElementChild.textContent = p.cd > 0 ? Math.ceil(p.cd) : ''
  const needsFood = p.split <= 0 && p.parts.length < 4 && !p.parts.some((b) => b.m >= 80)
  $('split').classList.toggle('growing', needsFood)
  $('split').lastElementChild.textContent =
    p.split > 0 ? '…' : p.parts.length >= 4 ? '4/4' : needsFood ? '80' : ''
  clock > toastUntil && ($('toast').textContent = '')
  const u = {
    x: dx,
    z: dy,
  }
  const ax = u.x,
    az = u.z
  const k = $('knob').style
  k.left = 50 + 28 * ax + '%'
  k.top = 50 + 28 * az + '%'
  const f = $('finger')
  f.hidden = !0
  const right = innerWidth - safe.right,
    bottom = innerHeight - safe.bottom
  let n = 0
  for (const m of markers) {
    const out = m.x < 9 || m.x > right - 9 || m.y < safe.top + 54 || m.y > bottom - 40
    if (!m.mine && !m.leader && (!out || m.gap > 6)) {
      continue
    }
    tags[n] || (tags[n] = $('badges').appendChild(document.createElement('i')))
    const tag = tags[n++]
    tag.hidden = !1
    tag.className = m.mine || m.leader ? '' : 'danger'
    tag.textContent = m.leader
      ? '👑'
      : m.mine
        ? '▼'
        : m.x < 9
          ? '▶'
          : m.x > right - 9
            ? '◀'
            : m.y < safe.top + 54
              ? '▼'
              : '▲'
    tag.style.left = clamp(m.x, 12, right - 12) + 'px'
    tag.style.top = clamp(m.y, safe.top + 54, bottom - 40) - safe.top + 'px'
  }
  while (n < tags.length) {
    tags[n++].hidden = !0
  }
}

addEventListener('visibilitychange', () => {
  frameTime = 0
  document.hidden && clear()
  syncMusic()
  ;('ranks' !== modal && 'finish' !== modal) || showNames()
})

addEventListener('pageshow', syncMusic)

addEventListener('pagehide', () => {
  stopMusic()
  storeHuman()
})

toast(matchMedia('(pointer:fine)').matches ? 'WASD 移动 · 空格冲刺 · E 分裂' : '沿果串长大 · 追绿圈 · 躲红圈', 3)

view.draw(w, me, 0, 0)

!(function state() {
  w.players[me]
})()

setInterval(() => {
  ;('ranks' !== modal && 'finish' !== modal) || showNames()
}, 650)

requestAnimationFrame(function frame(ms) {
  requestAnimationFrame(frame)
  if (document.hidden) {
    return
  }
  const delta = frameTime ? Math.min(0.25, 0.001 * (ms - frameTime)) : 0
  clock += delta
  frameTime = ms
  if (!modal && !ended) {
    ;(!keys.size && null === stickId) || activity()
    bank += delta
    while (bank >= DT) {
      const input = {
        [me]: control(),
      }
      tick(w, input)
      bank -= DT
      dash = split = !1
    }
  }
  const p = w.players[me]
  ended || feedback(p)
  if (w.t >= LIMIT && !ended) {
    replayOnline = !1
    ended = !0
    panel('finish')
    storeHuman()
  }
  view.networked = !1
  const markers = view.draw(w, me, delta, clock, 'catalog' === modal ? preview : -1)
  hud(p, markers)
})
