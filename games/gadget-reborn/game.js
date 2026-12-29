import { levels } from './levels.js'

import { speaker } from './sound.js'

import { clamp, ease, stars, ready, remaining, restore, attempt, hit, duration } from './assembly.js'

import { icon, bench, overlay, coords } from './paint.js'

const { text: tx, part: partText } = gameText

let redrawPanel

const $ = (id) => document.getElementById(id),
  main = document.querySelector('main'),
  stage = $('stage'),
  tray = $('tray'),
  panel = $('panel'),
  rack = $('rack'),
  controls = $('actions'),
  sound = speaker()

const key = 'gadget-reborn.v1',
  cache = new Map()

let report,
  pointer,
  save = {},
  dirty = !0,
  prepared = !1,
  token = 0,
  aiTime = 0,
  aiIndex = 0,
  timer = 0,
  toastTime = 0,
  invalid = 0,
  takeover = !1,
  review = !1,
  auto = !1,
  preparing = !1,
  pendingResume = null

const s = {
  clock: 0,
  finish: -1,
  done: new Set(),
  open: [],
  flip: 0,
}

try {
  save = JSON.parse(localStorage.getItem(key) || '{}') || {}
} catch {}

save.slots = save.slots && 'object' === typeof save.slots ? save.slots : {}

save.best = Array.isArray(save.best) ? save.best : []

s.calm = save.calm ?? matchMedia('(prefers-reduced-motion: reduce)').matches

const active = () => !document.hidden

function write() {
  try {
    let raw = JSON.stringify(save)
    localStorage.setItem(key, raw)
  } catch {}
}

function unfinished(i) {
  const slot = save.slots[i]
  if (levels[i] && slot?.i === i && slot.steps > 0 && slot.done?.length < levels[i].pieces.length) {
    return slot
  }
}

function persist() {
  if (review || !prepared) {
    return
  }
  const previous = unfinished(s.i)
  if (!previous || previous === s.slot) {
    s.slot = {
      i: s.i,
      done: [...s.done],
      steps: s.steps,
      free: s.free,
    }
    save.current = save.slots[s.i] = s.slot
  }
  write()
}

function audio() {
  sound.update(active() && panel.hidden, save.muted, !save.noMusic, 0)
}

function endLog(action, detail) {
  report?.(action, detail)
  report = null
}

function load(name) {
  if (!cache.has(name)) {
    const isPack = 'parts0' !== name && 'motion0' !== name
    const task = (() => {
      const im = new Image()
      im.src = (isPack ? 'packs/' : '') + name + '.webp'
      return im.decode().then(() => im)
    })()
    cache.set(
      name,
      task.catch(() => {
        cache.delete(name)
        return null
      }),
    )
    cache.size > 8 && cache.delete(cache.keys().next().value)
  }
  return cache.get(name)
}

function msg(str, seconds = 1.64) {
  $('toast').textContent = str
  toastTime = seconds
}

const result = document.createElement('div')

result.className = 'result'

rack.append(result)

function size() {
  dirty = !0
  for (const b of tray.children) {
    b.p && icon(b.firstChild, s.atlas, b.p)
  }
  if (!panel.hidden) {
    for (let c of panel.querySelectorAll('canvas')) {
      c.refresh?.()
    }
  }
}

function clearDrag() {
  pointer = null
  s.hover = null
  s.drag = null
  s.ghost = null
  dirty = !0
}

function setPrepared(value) {
  prepared = value
  main.querySelector('header').inert = rack.inert = !value
}

async function play(index, resume = null, viewOnly = !1) {
  const nonce = ++token
  pendingResume = null
  clearDrag()
  setPrepared(!1)
  review = viewOnly
  panel.hidden = !0
  panel.innerHTML = ''
  result.hidden = !0
  controls.hidden = tray.hidden = !1
  endLog(index === s.i ? 'restart' : 'exit')
  const level = levels[index]
  msg(
    tx('prepare', {
      name: partText(level.name),
    }),
  )
  let a = await load('parts' + index)
  if (nonce !== token) {
    return
  }
  msg('')
  if (!a) {
    redrawPanel = () => dialog(tx('failed'), tx('reload'), [[tx('retry'), () => play(index, resume, viewOnly)]])
    redrawPanel()
    return
  }
  takeover = !!resume?.steps
  const done = restore(level, resume?.done || []),
    open = remaining(level, done)
  Object.assign(s, {
    level,
    i: index,
    done,
    open,
    atlas: a,
    tray: open[0]?.tray ?? level.views.length - 1,
    steps: Math.max(done.size, Number(resume?.steps) || 0),
    slot: viewOnly ? null : save.slots[index],
    free: clamp(Number(resume?.free) || 0, 0, done.size),
    finish: -1,
    anim: null,
    reject: null,
    motion: null,
    spark: null,
    flip: 0,
    pick: null,
    help: null,
    live: !1,
    yaw: -0.174,
    clock: 0,
  })
  timer = invalid = aiTime = aiIndex = 0
  setPrepared(!0)
  dirty = !0
  $('serial').textContent = 'NO. ' + String(index + 1).padStart(2, '0') + ' / 13'
  $('name').textContent = partText(level.name)
  $('par').textContent = tx('par', {
    n: level.pieces.length,
  })
  setTray()
  audio()
  load('motion' + index).then((im) => {
    if (nonce === token) {
      s.motion = im
      dirty = !0
    }
  })
  open.length ? resume || persist() : finish(!0)
  draw()
}

function setTray() {
  tray.replaceChildren()
  const parts = s.level.pieces.filter((p) => p.tray === s.tray)
  const order = 5 === parts.length ? [2, 0, 4, 1, 3] : parts.map((_, i) => (5 * i + 2) % parts.length)
  s.i || order.splice(0, 4, 0, 2, 3, 1)
  tray.style.setProperty('--cols', parts.length > 4 ? 3 : parts.length)
  tray.classList.toggle('double', parts.length > 4)
  for (let n of order) {
    let p = parts[n],
      b = document.createElement('button')
    b.p = p
    b.className = 'part'
    b.append(document.createElement('canvas'), document.createElement('span'))
    tray.append(b)
  }
  sync()
  size()
}

function sync() {
  const l = s.level
  $('steps').textContent = s.steps
  $('steps').nextElementSibling.textContent = tx(1 === s.steps ? 'oneMove' : 'moves')
  $('count').textContent = s.done.size + ' / ' + l.pieces.length
  $('view').textContent =
    s.finish >= 0
      ? tx('power')
      : l.views.length > 1
        ? s.tray + 1 + ' · ' + partText(l.views[s.tray])
        : tx('workbench')
  $('tip').textContent = s.pick
    ? tx('place', {
        name: partText(s.pick.name),
      })
    : s.done.size
      ? 1 === s.open.length
        ? tx('last', {
            name: partText(s.open[0].name),
          })
        : tx('choose')
      : tx('start', {
          name: partText(l.pieces[0].name),
        })
  for (let b of tray.children) {
    const p = b.p,
      used = s.done.has(p.id)
    b.disabled = used
    b.className =
      'part' +
      (used ? ' used' : s.pick === p ? ' chosen' : s.help === p || (!s.done.size && 1 === p.id) ? ' mark' : '')
    b.lastChild.textContent = (used ? '✓ ' : '') + partText(p.name)
    b.setAttribute('aria-label', partText(p.name))
  }
  dirty = !0
}

function choose(p) {
  if (!(!p || !s.open.includes(p) || s.finish >= 0 || s.flip > 0)) {
    s.pick = p
    s.hover = null
    s.help = null
    timer = 0
    msg('')
    sound.play('pick')
    sync()
  }
}

function hint(explicit = !1) {
  if (s.finish >= 0 || s.anim || s.flip > 0) {
    return
  }
  explicit && report?.('hint')
  const item = s.pick && ready(s.pick, s.done) ? s.pick : s.open.find((p) => ready(p, s.done))
  if (item) {
    s.help = item
    msg(partText(item.name) + ' → ' + partText(item.slot), 2.55)
    sync()
  }
}

function put(p, target, from) {
  if (!prepared || s.anim || s.finish >= 0 || s.flip > 0) {
    return
  }
  const status = attempt(s.open, s.done, p, target)
  if ('cancel' !== status) {
    s.steps++
    s.pick = s.help = s.hover = null
    timer = 0
    msg('')
    if ('fit' !== status) {
      s.calm ||
        (s.reject = {
          p,
          x: from.x,
          y: from.y,
          left: 0.23,
        })
      sound.play('back')
      if ('order' === status) {
        let part = target
        const visited = new Set()
        while (!ready(part, s.done) && !visited.has(part.id)) {
          visited.add(part.id)
          const missing = part.needs.find((id) => !s.done.has(id))
          const next = s.open.find((item) => item.id === missing)
          if (!next) {
            break
          }
          part = next
        }
        msg(
          tx('missing', {
            name: partText(part.name),
          }),
        )
      } else {
        msg(tx('mismatch'))
      }
      if (++invalid >= 2) {
        s.help = s.open.find((q) => ready(q, s.done))
        invalid = 0
      }
    } else {
      invalid = 0
      s.anim = {
        p: target,
        from,
        duration: duration(p),
        age: 0,
      }
      s.open = remaining(s.level, s.done)
      target.name.includes('螺丝') && sound.play('screw')
      if (!s.open.length && !review) {
        save.best[s.i] = Math.min(save.best[s.i] || 1 / 0, s.steps)
        endLog('win', {
          stars: stars(s.level.pieces.length, s.steps),
        })
      }
    }
    persist()
    sync()
  }
}

function land() {
  const p = s.anim.p
  s.anim = null
  p.name.includes('螺丝') || sound.play('snap', /板|盖|壳|线/.test(p.name))
  s.spark = {
    p,
    ttl: 0.32,
  }
  if (s.open.length) {
    if (s.open[0].tray !== s.tray) {
      s.flip = 0.36
      s.tray = s.open[0].tray
      s.pick = null
      s.spark = null
      setTray()
      sound.play('turn')
      msg(
        tx('nextTray', {
          view: partText(s.level.views[s.tray]),
        }),
        1.12,
      )
    } else {
      p.name.includes('螺丝') && !s.pick && (s.pick = s.open.find((q) => q.name === p.name))
    }
    sync()
  } else {
    finish()
  }
}

function finish(replay = !1) {
  clearDrag()
  s.finish = 0
  s.pick = s.help = null
  s.yaw = -0.174
  controls.hidden = tray.hidden = !0
  result.hidden = !1
  msg('')
  sync()
  $('view').textContent = tx('power')
  result.replaceChildren(
    document.createTextNode(
      tx('testing', {
        name: partText(s.level.name),
      }),
    ),
  )
  add(result, tx('skip'), () => {
    if (s.finish >= 0.24) {
      s.finish = s.level.duration
      receipt()
    }
  })
  sound.play('work', s.level.model)
  size()
  replay || persist()
  !s.render && prepare3D()
  s.slow = !1
  s.slowFrames = 0
  s.live = !!s.render && s.hardware
}

async function prepare3D() {
  if (!preparing && !s.render) {
    preparing = !0
    try {
      const c = document.createElement('canvas'),
        gl = c.getContext('webgl2', {
          alpha: !0,
          antialias: !0,
        })
      if (!gl) {
        return
      }
      c.addEventListener('webglcontextlost', (e) => {
        e.preventDefault()
        s.render = null
        s.live = !1
        dirty = !0
      })
      const ext = gl.getExtension('WEBGL_debug_renderer_info')
      s.hardware = !ext || !/swiftshader|llvmpipe|software/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
      const { studio } = await import('./studio.js'),
        src = await load('parts0')
      if (!src) {
        return
      }
      const photo = document.createElement('canvas')
      photo.width = photo.height = 480
      photo.getContext('2d').drawImage(src, ...levels[0].rect, 0, 0, 480, 480)
      s.photo = photo
      s.render = studio(c)
      if (s.finish >= s.level?.duration) {
        s.live = !0
        dirty = !0
      }
    } catch {
      s.live = !1
    } finally {
      preparing = !1
    }
  }
}

function receipt(refresh = !1) {
  review || refresh || sound.play('star')
  $('view').textContent = tx('restored')
  result.replaceChildren()
  const n = s.level.pieces.length,
    m = stars(n, s.steps)
  const a = document.createElement('b'),
    b = document.createElement('strong'),
    r = document.createElement('p')
  a.textContent = tx('restored')
  b.textContent = '★'.repeat(m) + '☆'.repeat(3 - m)
  r.textContent =
    (s.steps === n
      ? tx('perfect')
      : tx('extra', {
          n: s.steps - n,
        })) +
    ' · ' +
    tx('best', {
      n: save.best[s.i],
    })
  result.append(a, b, r)
  add(result, tx('replay'), () => finish(!0))
  add(result, tx('rebuild'), () => play(s.i))
  const next = s.i + 1
  next < levels.length && !review
    ? add(result, tx('next'), () => play(next, unfinished(next)), !0)
    : add(result, tx('cabinet'), () => cabinet(), !0)
  size()
  auto &&
    add(result, tx('stop'), () => {
      auto = !1
      cabinet()
    })
}

function add(parent, label, fn, primary = !1) {
  let b = document.createElement('button')
  b.textContent = label
  primary && (b.className = 'primary')
  b.onclick = fn
  parent.append(b)
  return b
}

function dialog(title, desc, buttons) {
  panel.hidden && report?.('pause')
  clearDrag()
  panel.hidden = !1
  panel.innerHTML = '<div class="card"><h2></h2><p></p></div>'
  const card = panel.firstChild
  card.firstChild.textContent = title
  card.lastChild.textContent = desc
  for (let [label, fn, primary] of buttons) {
    add(card, label, fn, primary)
  }
  audio()
  return card
}

function close() {
  panel.hidden = !0
  panel.replaceChildren()
  report?.('resume')
  audio()
  size()
}

function preview(node, i, part = !1) {
  let cv = document.createElement('canvas')
  node.prepend(cv)
  cv.refresh = async () => {
    let a = await load('parts' + i)
    a && cv.isConnected && icon(cv, a, part || levels[i])
  }
  cv.refresh()
}

function pause() {
  redrawPanel = pause
  if (!prepared) {
    return
  }
  auto = !1
  const action = (label, k) => [
    label + ' · ' + tx(save[k] ? 'off' : 'on'),
    () => {
      save[k] = !save[k]
      write()
      pause()
    },
  ]
  dialog(tx('rest'), tx('rules'), [
    [tx('resume'), close, !0],
    [tx('restart'), () => play(s.i)],
    [tx('cabinet'), cabinet],
    action(tx('sound'), 'muted'),
    action(tx('music'), 'noMusic'),
    [
      tx('calm') + ' · ' + tx(s.calm ? 'on' : 'off'),
      () => {
        s.calm = save.calm = !s.calm
        write()
        pause()
      },
    ],
  ])
}

function cabinet() {
  redrawPanel = cabinet
  auto = !1
  let solved = levels.filter((l, i) => save.best[i]).length
  const options = [[tx('back'), close, !0]]
  for (let i = 0; i < levels.length; i++) {
    const slot = unfinished(i)
    !slot ||
      slot === s.slot ||
      (review && i === save.current?.i) ||
      options.push([
        tx('resumeLevel', {
          name: partText(levels[i].name),
        }),
        () => play(i, slot),
      ])
  }
  solved > 0 &&
    options.push([
      tx('all'),
      () => {
        auto = !0
        watch(0)
      },
    ])
  review && save.current && options.push([tx('toDesk'), () => play(save.current.i, save.current)])
  const c = dialog(tx('cabinet') + ' · ' + solved + ' / 13', tx('galleryHelp'), options)
  const list = document.createElement('div')
  list.className = 'collection'
  c.insertBefore(list, c.children[2])
  levels.forEach((l, i) => {
    const record = save.best[i]
    const slot = unfinished(i)
    let btn = add(list, partText(l.name), () => {
      record ? watch(i) : slot && slot !== s.slot ? play(i, slot) : s.i !== i || review ? play(i) : close()
    })
    btn.disabled = !!i && !save.best[i - 1] && !record
    const sub = document.createElement('small')
    sub.textContent = record
      ? '★'.repeat(stars(l.pieces.length, record)) + ' ' + record + ' ' + tx('moves')
      : btn.disabled
        ? tx('locked')
        : tx('assemble')
    btn.append(sub)
    btn.disabled || preview(btn, i)
  })
}

function watch(i) {
  play(
    i,
    {
      done: levels[i].pieces.map((p) => p.id),
      steps: save.best[i],
    },
    !0,
  )
}

$('pause').onclick = pause

$('cabinet').onclick = cabinet

$('hint').onclick = () => hint(!0)

$('peek').onclick = () => {
  redrawPanel = $('peek').onclick
  if (!prepared) {
    return
  }
  const c = dialog(partText(s.level.name), partText(s.level.clue), [[tx('more'), close, !0]])
  let f = document.createElement('div')
  c.insertBefore(f, c.children[1])
  preview(f, s.i)
}

function at(x, y) {
  if (!prepared || s.finish >= 0) {
    return
  }
  const b = document.elementFromPoint(x, y)?.closest('.part')
  if (!b?.p || b.disabled) {
    if (s.pick) {
      const q = coords(stage),
        u = q.x(x),
        v = q.y(y)
      const target = hit(s.open, s.pick, u, v, q.unit)
      put(s.pick, target, {
        x: u,
        y: v,
      })
    }
  } else if (b.p === s.pick) {
    s.pick = null
    sync()
  } else {
    choose(b.p)
  }
}

main.addEventListener('pointerdown', (e) => {
  if (!prepared || !panel.hidden || 0 !== e.button) {
    return
  }
  if (!e.isPrimary) {
    clearDrag()
    return
  }
  sound.unlock()
  const b = e.target.closest('.part')
  if ((!b && e.target !== stage) || b?.disabled) {
    return
  }
  const p = b?.p
  pointer = {
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    p,
    old: s.pick,
    yaw: s.yaw,
  }
  p && choose(p)
  main.setPointerCapture(e.pointerId)
})

function move(e) {
  let d = pointer
  if (!d || d.id !== e.pointerId) {
    return
  }
  const x = e.clientX,
    y = e.clientY,
    dx = x - d.x
  if (s.finish >= 0) {
    if (s.render && s.finish >= s.level.duration) {
      s.live = !0
      s.slow = !1
      s.yaw = d.yaw + 0.016 * dx
      dirty = !0
    }
    return
  }
  if (!d.p || s.pick !== d.p || (!s.drag && Math.hypot(dx, y - d.y) < 7)) {
    return
  }
  const q = coords(stage),
    off = 'touch' === e.pointerType ? Math.min(46, 9 * q.unit) : 0
  let yy = y - off,
    tx = q.x(x),
    ty = q.y(yy)
  s.hover = hit(s.open, d.p, tx, ty, q.unit, s.hover)
  s.drag = {
    p: d.p,
    x,
    y: yy,
    scale: q.unit * clamp(36 / Math.max(d.p.w, d.p.h), 0.67, 1.65),
  }
  dirty = !0
}

main.addEventListener('pointermove', move)

main.addEventListener('pointerup', (e) => {
  const d = pointer
  if (d && d.id === e.pointerId) {
    move(e)
    if (s.drag) {
      let q = coords(stage),
        target = s.hover,
        x = q.x(s.drag.x),
        y = q.y(s.drag.y)
      const alt = hit(s.open, d.p, x, q.y(e.clientY), q.unit)
      alt && (!target || (target.name !== d.p.name && alt.name === d.p.name)) && (target = alt)
      if (target) {
        put(d.p, target, {
          x,
          y,
        })
      } else {
        s.pick = null
        sync()
      }
    } else if (d.p) {
      if (d.old === d.p) {
        s.pick = null
        sync()
      }
    } else {
      at(e.clientX, e.clientY)
    }
    clearDrag()
  }
})

for (let event of ['pointercancel', 'lostpointercapture']) {
  main.addEventListener(event, (e) => {
    pointer?.id === e.pointerId && clearDrag()
  })
}

addEventListener('blur', clearDrag)

addEventListener('keydown', (e) => {
  if (prepared && !e.repeat) {
    e.isTrusted && sound.unlock()
    if ('Escape' !== e.key) {
      if (panel.hidden && !(s.finish >= 0)) {
        ;/^[1-6]$/.test(e.key) && choose(tray.children[Number(e.key) - 1]?.p)
        'h' === e.key.toLowerCase() && hint(!0)
        if (e.key.startsWith('Arrow') && s.pick) {
          e.preventDefault()
          const dir = /Left|Up/.test(e.key) ? -1 : 1
          s.hover = s.open[(s.open.indexOf(s.hover) + s.open.length + dir) % s.open.length]
          dirty = !0
        }
        if ('Enter' === e.key && s.pick && !e.target.closest?.('button:not(.part)')) {
          e.preventDefault()
          const p = s.hover || s.open.find((p) => p.name === s.pick.name)
          p && put(s.pick, p, p)
        }
      }
    } else if (panel.hidden) {
      if (s.pick) {
        s.pick = null
        clearDrag()
        sync()
      } else {
        pause()
      }
    } else {
      close()
    }
  }
})

document.addEventListener('visibilitychange', () => {
  clearDrag()
  audio()
})

for (const k of ['dragstart', 'gesturestart', 'contextmenu', 'selectstart']) {
  document.addEventListener(k, (e) => e.preventDefault())
}

new ResizeObserver(() => {
  clearDrag()
  size()
}).observe(main)

new ResizeObserver(size).observe(stage)

function draw() {
  bench(stage, s)
  overlay($('float'), s)
  dirty = !1
}

let previous = 0

gameText.listen(() => {
  if (prepared) {
    $('name').textContent = partText(s.level.name)
    $('par').textContent = tx('par', {
      n: s.level.pieces.length,
    })
    sync()
    if (s.finish >= s.level.duration) {
      receipt(!0)
    } else if (s.finish >= 0 && !result.hidden) {
      result.firstChild.textContent = tx('testing', {
        name: partText(s.level.name),
      })
      result.querySelector('button').textContent = tx('skip')
    }
    msg('')
    size()
  }
  panel.hidden || redrawPanel?.()
})

const resume = levels[save.current?.i] ? save.current : null

play(resume?.i || 0, resume)

requestAnimationFrame(function loop(now) {
  requestAnimationFrame(loop)
  const dt = clamp(0.001 * (now - previous), 0, 0.095)
  previous = now
  if (active() && prepared && panel.hidden) {
    s.clock += dt
    if (prepared) {
      toastTime > 0 && (toastTime -= dt) <= 0 && msg('')
      if (s.reject) {
        s.reject.left -= dt
        s.reject.left <= 0 && (s.reject = null)
        dirty = !0
      }
      if (s.spark && s.spark.ttl > 0) {
        s.spark.ttl -= dt
        dirty = !0
      }
      if (s.flip > 0) {
        s.flip = Math.max(0, s.flip - dt)
        dirty = !0
      }
      if (s.anim) {
        s.anim.age += dt
        dirty = !0
        s.anim.age >= s.anim.duration && land()
      } else if (s.finish >= 0) {
        if (s.live && s.finish < s.level.duration && dt > 0.038 && ++s.slowFrames > 3) {
          s.slow = !0
          s.live = !1
        }
        const prior = s.finish
        s.finish += dt
        prior < s.level.duration && s.finish >= s.level.duration && receipt()
        s.finish < s.level.duration && (dirty = !0)
        auto && s.finish > s.level.duration + 1.35 && (save.best[s.i + 1] ? watch(s.i + 1) : cabinet())
      } else {
        timer += dt
        if (timer > 8 && !s.help && !pointer) {
          hint()
          timer = 0
        }
        ;(!s.help && s.done.size) || s.calm || (dirty = !0)
        if (s.done.size >= 1 && timer > 0.45 && !preparing && !s.render && !s.no3d) {
          s.no3d = !0
          prepare3D()
        }
      }
      dirty && prepared && draw()
    }
  }
})
