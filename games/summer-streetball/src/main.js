import {
  createMatch,
  beginHumanPlay,
  command,
  step,
  STEP,
  teamOf,
  NAMES,
  roles,
  clamp,
  skip,
  mates,
  openForPass,
} from './match.js'

import { t, player, roleTip, reason, onLanguage } from './language.js'

import { FlatCourt } from './flat.js'

import { Sound } from './sound.js'

import { BrowserSession } from './session.js'

import { world } from './sideline.js'

import { Controls } from './controls.js'

const el = (id) => document.getElementById(id),
  show = (id, v) => (el(id).hidden = !v)

function txt(id, v) {
  el(id).textContent !== String(v) && (el(id).textContent = v)
}

const browserSession = new BrowserSession(),
  sound = new Sound(),
  key = 'summer-streetball.v1'

const prefs = {
  music: !0,
  fx: !0,
  reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
  left: !1,
  local: 0,
  full: !0,
  coastBest: 0,
  best: 0,
  wins: 0,
  practice: 0,
}

try {
  const saved = JSON.parse(browserSession.read(key))
  for (const k in prefs) {
    typeof saved?.[k] === typeof prefs[k] && (prefs[k] = saved[k])
  }
} catch {}

NAMES[prefs.local] || (prefs.local = 0)

const save = () => browserSession.write(key, JSON.stringify(prefs))

const seed = () => Math.floor(2147483647 * Math.random())

const bestKey = () => (s.full ? 'coastBest' : 'best')

const newMatch = (seed, id, serve) => createMatch(seed, id, serve, prefs.full)

let view,
  s = newMatch(seed(), prefs.local),
  series = 1,
  seen = 0,
  ready = !1,
  paused = !1,
  disposed = !1

let anim,
  wall = 0,
  demo = 0,
  msg = () => '',
  until = 0,
  last = performance.now(),
  carry = 0,
  record = null,
  done = !1

const local = () => s.players[s.local],
  running = () => ready && !paused && !document.hidden,
  active = () => running() && !0

const controls = new Controls({
  state: () => s,
  point: (id) => {
    const p = world(s).players[id]
    return view.framing.project(p.x, 0, p.z)
  },
  active,
  activity: function activity() {
    sound.connect(!0)
    if (!record && !done && active()) {
      beginHumanPlay(s)
      record = {
        full: !s.partial,
      }
    }
  },
  pause: () => pause(!0),
})

const marks = s.players.map(() => el('marks').appendChild(document.createElement('span')))

const labels = [...document.querySelectorAll('#actions span')]

let sideHud = !1

const buttons = [...document.querySelectorAll('#actions button'), el('stick')]

let touchZones = []

function measureControls() {
  touchZones = buttons.map((el) => {
    const r = el.getBoundingClientRect()
    return {
      el,
      x: r.left + r.width / 2,
      y: r.top + r.height / 2,
      r: r.width / 2,
    }
  })
}

function resize() {
  const area = el('surface').getBoundingClientRect()
  const width = area.width + 12,
    height = area.height + 10
  sideHud = height <= 435 && width >= 1.16 * height
  const root = document.documentElement
  root.toggleAttribute('data-side-hud', sideHud)
  root.toggleAttribute('data-tight', height < 225 || width < 400)
  if (sideHud) {
    const unit = clamp(Math.min((height - 68) / 2.9, width / 11.9), 26, 57)
    root.style.setProperty('--court-button', unit + 'px')
    root.style.setProperty('--court-rail', clamp(0.24 * width, 82, 154) + 'px')
  }
  controls.reposition()
  measureControls()
  if (view) {
    sizeCourt(view)
    ready && !running() && paint(0)
  }
}

function sizeCourt(target) {
  const w = Math.max(1, innerWidth),
    h = Math.max(1, innerHeight),
    wide = w / h >= 1.2
  const area = el('surface').getBoundingClientRect()
  const pad = el('actions').getBoundingClientRect()
  target.resize(w, h, {
    top: area.top + (wide ? 0.072 * h : 53),
    bottom: wide ? h - area.bottom + 0.04 * h : h - pad.top + 6,
    left: area.left + 3 + (wide ? w * (prefs.left ? 0.12 : 0.07) : 0),
    right: w - area.right + 3 + (wide ? w * (prefs.left ? 0.07 : 0.12) : 0),
  })
}

let building = !1

let pending

async function upgrade() {
  if (building || disposed || !(view instanceof FlatCourt)) {
    return
  }
  building = !0
  const previous = view
  const canvasForCourt = () =>
    Object.assign(document.createElement('canvas'), {
      id: 'court',
    })
  let next
  function onLost() {
    if (!disposed && view === next) {
      next.canvas.replaceWith(previous.canvas)
      view = previous
      resize()
      paint(0)
      next.dispose()
    }
  }
  try {
    if (
      globalThis.Worker &&
      globalThis.createImageBitmap &&
      HTMLCanvasElement.prototype.transferControlToOffscreen
    ) {
      try {
        const { AsyncCourt } = await import('./async-court.js')
        if (disposed) {
          return
        }
        next = pending = new AsyncCourt(canvasForCourt(), previous, onLost)
        await next.ready
        sizeCourt(next)
        for (let i = 0; i < 3; i++) {
          await next.warm(world(s), wall, prefs.reduced)
        }
        if (next.lost) {
          throw Error('Context lost during warm-up')
        }
      } catch (error) {
        next?.dispose()
        pending = next = null
      }
    }
    if (!next && !disposed) {
      const { Court } = await import('./court.js')
      if (disposed) {
        return
      }
      next = pending = new Court(canvasForCourt())
      await next.ready
      sizeCourt(next)
      for (let i = 0; i < 4; i++) {
        if (disposed || next.renderer.getContext().isContextLost()) {
          return
        }
        next.draw(world(s), 0.016, wall, prefs.reduced)
        await new Promise((resolve) => requestAnimationFrame(resolve))
      }
      if (disposed || next.renderer.getContext().isContextLost()) {
        return
      }
      next.canvas.addEventListener(
        'webglcontextlost',
        (e) => {
          e.preventDefault()
          onLost()
        },
        {
          once: !0,
        },
      )
    }
    if (disposed) {
      return
    }
    sizeCourt(next)
    previous.canvas.replaceWith(next.canvas)
    view = next
    paint(0.016)
    upgradeAthletePacks()
  } catch (error) {
  } finally {
    next && next !== view && next.dispose()
    pending = null
    building = !1
  }
}

addEventListener('online', upgrade)

function notice(m, d = 0.91) {
  msg = m
  until = wall + d
}

function resetRank() {
  show('rank', !1)
  el('rank').onclick = null
  record && (record.invalid = !0)
}

function restart(id = prefs.local, selected = !1) {
  controls.reset()
  resetRank()
  record = null
  done = !1
  paused = !1
  s = newMatch(seed(), id, !selected && series % 2 ? 1 - teamOf(id) : teamOf(id))
  series++
  seen = carry = demo = until = 0
  for (const name of ['menu', 'over', 'select']) {
    show(name, !1)
  }
  sound.active = !0
  sound.update(!0)
}

const won = () => s.score[local().team] > s.score[1 - local().team]

function settle() {
  const win = won()
  const r = record
  if (r) {
    prefs[bestKey()] = Math.max(prefs[bestKey()], s.earned)
    win && prefs.wins++
    save()
  }
  done = !0
}

function showResult() {
  drawResult()
  show('over', !0)
  el('over').querySelector('.sheet-body').scrollTop = 0
  show('gear', !1)
}

const drills = ['moveScore', 'moveAssist', 'moveSteal', 'moveStop', 'moveDunk']

function drawPractice(id) {
  const labels = t('drillLabels').split(' ')
  const completed = labels.filter((_, i) => prefs.practice & (1 << i))
  el(id).textContent = practiceTip()
  if (completed.length) {
    const note = document.createElement('small')
    note.textContent = t('completedMoves', {
      list: completed.join(' · '),
    })
    el(id).append(note)
  }
}

function practiceTip() {
  const remaining = drills.filter((_, i) => !(prefs.practice & (1 << i)))
  return remaining.length
    ? t('practice', {
        count: drills.length - remaining.length,
        goal: t(remaining[0]),
      })
    : t('mastered')
}

function drawResult() {
  drawPractice('nextPlay')
  txt('credit', s.full ? t('credit') : '')
  txt('result', (won() ? t('won') : t('lost')) + '  ' + s.score.join(' : '))
  txt(
    'titles',
    s.goal
      ? t('finish', {
          player: player(s.goal.id),
          assist:
            s.goal.assist >= 0
              ? t('helper', {
                  player: player(s.goal.assist),
                })
              : t('alone'),
        })
      : t('gameEnd'),
  )
  const table = el('stats')
  table.replaceChildren()
  for (const p of [null, ...s.players]) {
    const tr = table.insertRow()
    p === local() && (tr.className = 'selected')
    for (const v of p
      ? [player(p.id), ...p.stats]
      : [t('player'), t('pts'), t('ast'), t('reb'), t('stl'), t('blk'), t('tov')]) {
      tr.insertCell().textContent = v
    }
  }
  txt(
    'personal',
    t('personal', {
      points: s.earned,
      best: prefs[bestKey()],
      wins: prefs.wins,
      total: s.score[0] + s.score[1],
    }),
  )
}

function events() {
  for (const e of s.events) {
    if (e.n <= seen) {
      continue
    }
    seen = e.n
    const p = s.players[e.id],
      mine = p === local()
    'control' === e.type && controls.handoff()
    'pass' === e.type &&
      mine &&
      'pass' === s.ball.kind &&
      (controls.preview = {
        from: e.id,
        to: s.ball.to,
        until: s.t + 0.35,
      })
    sound.play(e, p ? clamp(((9.55 - p.z) * (s.full && s.team ? -1 : 1)) / 10, -0.65, 0.65) : 0)
    if (record && !done) {
      if ('basket' === e.type) {
        mine && e.human && (prefs.practice |= 'dunk' === e.style ? 17 : 1)
        e.assistHuman && e.assist >= 0 && s.players[e.assist].team === local().team && (prefs.practice |= 2)
      }
      e.human && 'steal' === e.type && (prefs.practice |= 4)
      e.human && 'block' === e.type && (prefs.practice |= 8)
    }
    if ('basket' === e.type || 'end' === e.type) {
      s.decided && !done && settle()
      'end' === e.type && showResult()
    }
    'shoot' === e.type &&
      mine &&
      notice(() => {
        const base = reason(e.why)
        const timing = t(Math.abs(e.timing) <= 0.055 ? 'timing' : e.timing < 0 ? 'early' : 'late')
        return base === t('contested')
          ? t('timedShot', {
              why: base,
              timing,
            })
          : 3 === e.points
            ? t('three', {
                why: base,
              })
            : base
      }, 0.76)
    ;('whistle' === e.type || ('note' === e.type && mine)) && notice(() => reason(e.why))
    'open' === e.type &&
      !mine &&
      p.team === local().team &&
      s.ball.owner === s.local &&
      wall > until &&
      notice(
        () =>
          openForPass(s, p)
            ? t('open', {
                player: player(e.id),
              })
            : '',
        0.57,
      )
    'dash' === e.type && mine && active() && prefs.reduced
    'clear' === e.type && p.team === local().team && notice(() => t('cleared'), 0.55)
    'pick' === e.type && mine && notice(() => t('pickHelp'))
    'fake' === e.type && mine && notice(() => t('fake'), 0.64)
    'switch' === e.type && mine && notice(() => t('switch'))
    ;['block', 'board', 'steal'].includes(e.type) &&
      notice(
        () =>
          t(e.type, {
            player: player(e.id),
          }),
        0.65,
      )
    if ('basket' === e.type || 'whistle' === e.type) {
      controls.reset()
      if ('basket' === e.type) {
        until = 0
        !prefs.reduced && active()
      }
    }
  }
}

function paint(dt) {
  const frame = world(s)
  view.draw(frame, dt, wall, prefs.reduced)
  const p = local(),
    b = s.ball,
    has = b.owner === p.id,
    attack = p.team === s.team,
    close = 'cheer' === s.phase && view.framing.close
  const point = (a, y = 0) => {
    const q = frame.players[a.id]
    return view.framing.project(q.x, y, q.z)
  }
  txt('a', s.score[0])
  txt('b', s.score[1])
  const bodies = frame.players.map((a) => ({
    head: view.framing.project(a.x, 1.55 + a.jump, a.z),
    hip: view.framing.project(a.x, 0.65 + a.jump, a.z),
  }))
  for (const zone of touchZones) {
    const overlap = bodies.some(({ head, hip }) => {
      const y = clamp(zone.y, Math.min(head.y, hip.y), Math.max(head.y, hip.y))
      return (zone.x - (head.x + hip.x) / 2) ** 2 + (zone.y - y) ** 2 < (zone.r + 8) ** 2
    })
    zone.el.classList.toggle('through', overlap && !close)
  }
  const sec = Math.ceil(s.time)
  txt('time', s.overtime ? t('ot') : Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'))
  txt(
    'state',
    'cheer' === s.phase
      ? t('scored')
      : 'check' === s.phase
        ? t('start')
        : attack
          ? s.clear
            ? t(has ? 'ball' : 'move')
            : t('reset')
          : t('defense'),
  )
  txt('clock', Math.ceil(s.clock))
  txt('runner', player(p.id))
  el('score').classList.toggle('away', 1 === p.team)
  el('pad').classList.toggle('flight', 'net' === b.kind || ('shot' === b.kind && !b.rim && s.t - b.at > 0.24))
  el('clock').style.color = s.clock < 4 ? '#981911' : ''
  el('pos').style.visibility = el('friend').style.visibility = close ? 'hidden' : ''
  show('callout', close)
  const rim = view.framing.project(0, 3.05, frame.goalZ)
  const direction = el('direction')
  show('direction', !close && attack && s.full && 'play' === s.phase && (rim.x < 10 || rim.x > innerWidth - 10))
  direction.classList.toggle('west', rim.x < 0)
  document.body.classList.toggle('reframing', !!view.reframing)
  show('marks', !close && 'net' !== b.kind && !('shot' === b.kind && !b.rim && s.t - b.at > 0.24))
  show('gear', 'over' !== s.phase && !close && !0)
  el('pad').style.visibility = close || 'over' === s.phase ? 'hidden' : ''
  const firstTouch =
    innerWidth > 1.15 * innerHeight &&
    active() &&
    1 === series &&
    has &&
    !record &&
    s.t < 3.4 &&
    !s.partial &&
    !p.wind &&
    !prefs.practice
  txt('message', wall < until && !close ? msg() : firstTouch ? t('shootHelp') : '')
  if (close) {
    const e = s.goal
    txt(
      'style',
      e.winner
        ? t('winner')
        : 'dunk' === e.style
          ? t('dunked')
          : 3 === e.points
            ? t('triple')
            : 'lay' === e.style
              ? t('layup')
              : e.clean
                ? t('swish')
                : t('bounce'),
    )
    txt('hero', player(e.id) + '  +' + e.points)
    txt(
      'assist',
      e.assist >= 0
        ? t('assist', {
            player: player(e.assist),
          })
        : (e.id < 3 ? t('wave') : t('sun')) + '　' + roles[e.id],
    )
  }
  const pass = controls.preview
  const passing = pass && s.t < pass.until && 'pass' === b.kind && b.to === pass.to && p.id === pass.from
  const arrow = passing ? pass.to : controls.selected,
    from = point(p, 1)
  show('line', null != arrow && (has || passing) && !close)
  if (null != arrow && (has || passing)) {
    const q = point(s.players[arrow], 1),
      l = el('line')
    Object.assign(l.style, {
      left: from.x + 'px',
      top: from.y + 'px',
      width: Math.hypot(q.x - from.x, q.y - from.y) + 'px',
      transform: 'rotate(' + Math.atan2(q.y - from.y, q.x - from.x) + 'rad)',
    })
  }
  for (const a of s.players) {
    const m = marks[a.id],
      v = point(a, 2.16 + a.jump),
      same = a.team === p.team
    m.style.left = v.x + 'px'
    m.style.top = v.y - 5 + 'px'
    m.className = a === p ? 'you' : arrow === a.id ? 'target' : same ? '' : 'foe'
    const calling = same && has && a !== p && a.call > 0 && s.t - a.call < 0.75 && openForPass(s, a)
    m.classList.toggle('calling', calling)
    m.hidden = !calling && a !== p && a.id !== arrow
    m.textContent = calling || a.id === arrow ? player(a.id) : ''
    if (calling || a.id === arrow) {
      m.style.top =
        clamp(v.y - 5, view.framing.bounds.top + 24, innerHeight - view.framing.bounds.bottom - 12) + 'px'
      m.style.left = clamp(v.x, 42, innerWidth - 42) + 'px'
    }
  }
  el('energy').style.setProperty('--fill', p.energy + '%')
  el('energy').style.left = clamp(point(p).x, 22, innerWidth - 22) + 'px'
  el('energy').style.top = point(p).y + 10 + 'px'
  show('energy', !close && p.energy < 99)
  show('meter', !!p.wind && !close)
  if (p.wind) {
    const meter = el('meter')
    meter.firstElementChild.style.left = ((p.wind.ideal - 0.055) / 0.65) * 100 + '%'
    meter.lastElementChild.style.left = clamp(((s.t - p.wind.at) / 0.65) * 100, 0, 99) + '%'
  }
  const loose = 'loose' === b.kind || ('shot' === b.kind && (b.rim || b.vy < 0))
  const near = Math.hypot(p.x, p.z)
  const basketMove = near < 2.4 && (near < 1.25 || p.x * p.vx + p.z * p.vz < -0.2)
  const shotName = s.clear
    ? p.wind
      ? {
          dunk: t('dunk'),
          lay: t('lay'),
          fade: t('fade'),
          jump: t('shot'),
        }[p.wind.style]
      : basketMove
        ? t('rim')
        : p.guard
          ? t('fade')
          : t('shot')
    : t('clear')
  const captions = has
    ? [t('roll'), t('pass'), t('dash'), shotName]
    : attack
      ? [t('screen'), t('call'), t('cut'), loose ? t('grab') : b.to === p.id ? t('catch') : t('grab')]
      : [t(s.full ? 'switchKey' : 'guard'), t('strip'), t('chase'), t(loose ? 'grab' : 'deny')]
  labels.forEach((e, i) => {
    e.textContent !== captions[i] && (e.textContent = captions[i])
  })
  const help = has
    ? s.clear
      ? t('shootHelp')
      : t('clearHelp')
    : t(attack ? 'callHelp' : s.full ? 'coastDefense' : 'guardHelp')
  txt('hint', sideHud && wall < until ? '' : p.energy < 22 ? t('rest') : help)
}

function pause(v) {
  paused = v
  controls.reset()
  show('menu', v)
  sound.active = !v && !0
  sound.update(!v)
  if (!v) {
    sound.loadPacks(!0)
    upgradeAthletePacks()
  }
  if (v) {
    drawPause()
    el('menu').querySelector('.sheet-body').scrollTop = 0
  }
}

function drawPause() {
  const touch = navigator.maxTouchPoints > 0 || matchMedia('(pointer:coarse)').matches
  const rules = t(touch ? (s.full ? 'touchCoast' : 'touchCourt') : s.full ? 'coastGuide' : 'guide')
  txt('guide', (s.overtime ? t('extra') : player(s.local) + ' · ' + roleTip(s.local)) + ' · ' + rules)
  drawPractice('practice')
  txt('mode', t(s.full ? 'classicMode' : 'coastMode'))
  el('options').replaceChildren()
  for (const k of ['music', 'fx', 'left', 'reduced']) {
    const btn = document.createElement('button')
    const refresh = () => (btn.textContent = t(k) + ' ' + t(prefs[k] ? 'on' : 'off'))
    refresh()
    btn.onclick = () => {
      prefs[k] = !prefs[k]
      preferences()
      refresh()
      save()
    }
    el('options').append(btn)
  }
}

function preferences() {
  document.body.classList.toggle('left', prefs.left)
  ready && resize()
  sound.noMusic = !prefs.music
  sound.noFX = !prefs.fx
  sound.update()
}

el('gear').onclick = () => {
  active() && pause(!0)
}

el('mode').onclick = () => {
  prefs.full = !s.full
  save()
  restart(prefs.local, !0)
}

el('resume').onclick = () => {
  sound.connect(!0)
  pause(!1)
}

el('again').onclick = () => {
  if ('over' === s.phase) {
    sound.connect(!0)
    restart()
  }
}

el('change').onclick = el('swap').onclick = () => {
  show('over', !1)
  show('menu', !1)
  show('select', !0)
}

el('back').onclick = () => {
  show('select', !1)
  show('over' === s.phase ? 'over' : 'menu', !0)
}

for (let i = 0; i < 6; i++) {
  const btn = document.createElement('button'),
    img = document.createElement('i')
  img.style.backgroundPosition = (i % 3) * 50 + '% ' + (i < 3 ? 0 : 100) + '%'
  btn.append(img, document.createTextNode(''), document.createElement('br'), document.createTextNode(''))
  btn.onclick = () => {
    prefs.local = i
    save()
    sound.connect(!0)
    restart(i, !0)
  }
  el('roster').append(btn)
}

let athletePackJob

const upgradedAthletes = new WeakMap()

async function upgradeAthletePacks() {
  athletePackJob && (await athletePackJob)
  if (athletePackJob || !view?.upgradeAthlete || !running()) {
    return
  }
  const target = view
  const upgraded = upgradedAthletes.get(target) || new Set()
  upgradedAthletes.set(target, upgraded)
  athletePackJob = (async () => {
    for (const id of [0, 1, 2, 3, 4, 5]) {
      if (disposed || view !== target || !running()) {
        return
      }
      if (!upgraded.has(id)) {
        try {
          const buf = await fetch('./packs/summer/athlete-' + id + '.glb').then((r) => {
            if (!r.ok) {
              throw Error('pack')
            }
            return r.arrayBuffer()
          })
          if (disposed || view !== target || !running()) {
            return
          }
          !1 !== (await target.upgradeAthlete(id, buf)) && upgraded.add(id)
        } catch {}
      }
    }
  })().finally(() => {
    athletePackJob = null
  })
  await athletePackJob
}

addEventListener('resize', resize)

document.addEventListener('visibilitychange', () => {
  controls.reset()
  sound.update(!document.hidden)
  if (!document.hidden) {
    sound.loadPacks(!0)
    upgradeAthletePacks()
  }
  last = performance.now()
  carry = 0
})

addEventListener('pagehide', (e) => {
  controls.reset()
  sound.active = !1
  sound.update()
  if (!e.persisted) {
    disposed = !0
    cancelAnimationFrame(anim)
    sound.dispose()
    pending?.dispose()
    view.dispose()
  }
})

addEventListener('pageshow', (e) => {
  if (e.persisted) {
    sound.active = !paused
    sound.update(!0)
    sound.loadPacks(!0)
    upgradeAthletePacks()
    last = performance.now()
    carry = 0
  }
})

onLanguage(() => {
  const cover = document.documentElement.hasAttribute('data-wide-text') ? './cover-en.webp' : './cover.webp'
  const icon = document.querySelector('link[rel="icon"]')
  icon.getAttribute('href') !== cover && icon.setAttribute('href', cover)
  for (let i = 0; i < 6; i++) {
    const nodes = el('roster').children[i].childNodes
    nodes[1].nodeValue = player(i) + ' · ' + roles[i]
    nodes[3].nodeValue = roleTip(i)
  }
  paused && drawPause()
  'over' === s.phase && drawResult()
  el('rank').hidden || txt('rank', t('rank'))
  if (ready && !disposed) {
    resize()
    running() && paint(0)
  }
})

preferences()

sound.active = !0

!(async function setup() {
  view = new FlatCourt(el('court'))
  resize()
  await view.ready
  if (!disposed) {
    paint(0.016)
    await new Promise((resolve) => requestAnimationFrame(resolve))
    if (!disposed) {
      ready = !0
      last = performance.now()
      el('curtain').hidden = !0
      browserSession.ready()
      upgrade()
      upgradeAthletePacks()
    }
  }
})()

anim = requestAnimationFrame(function tick(now) {
  if (disposed) {
    return
  }
  const dt = clamp((now - last) / 1000, 0, 0.15)
  last = now
  if (running()) {
    carry += dt
    wall += dt
    while (carry >= STEP) {
      step(s, !0)
      carry -= STEP
    }
    events()
    sound.pressure(s)
    paint(dt)
  }
  anim = requestAnimationFrame(tick)
})
