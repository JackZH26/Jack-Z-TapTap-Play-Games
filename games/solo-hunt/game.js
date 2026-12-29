import { t, listen, notice } from './language.js'

import { refreshCost, workshop } from './build.js'

import { node, btn, icon, strip, inventory, card, mast, summary, workshopUI } from './emblems.js'

import { Hunt, clamp, resumeData } from './combat.js'

import { X, Y } from './field.js'

import { Diorama } from './world.js'

import { draw } from './effects.js'

import { skills, slots, weeks } from './kit.js'

import { localState, read, write, audio, audioState, cue, music, silence, buzz } from './session.js'

const $ = (id) => document.getElementById(id)

const surface = $('world'),
  canvas = $('fx'),
  ctx = canvas.getContext('2d')

let world

try {
  world = new Diorama(surface)
} catch {}

let g,
  entry,
  undo,
  profile = read(),
  paused = '',
  begun = !1,
  eligible = !0,
  tracked = !1,
  started = !1

let stick = null,
  pulse = null,
  keys = new Set(),
  clock = 0,
  last = 0,
  acc = 0,
  note = 0

const boards = ['embers', 'speed', 'untouched']

let epoch = 0,
  view = {},
  safe = {},
  uiKey = '',
  badge = '',
  slow = 0,
  limit = 1.6

const stamp = () => Math.floor((Date.now() + 288e5 + 2592e5) / 604800000)

const fmt = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0')

const clone = (o) => JSON.parse(JSON.stringify(o))

function end() {
  return 'lost' === g.ui || 'won' === g.ui
}

function capture() {
  const { events, fx, ...data } = g
  return clone(data)
}

function save() {
  if (begun) {
    if (!g.practice && !g.week) {
      ;(profile.save && g.adopted, 0) && !end() && (profile.reserve = profile.save)
      g.adopted = !0
      profile.save = end()
        ? null
        : {
            now: capture(),
            entry,
          }
    }
    write(profile) || g.msg('存档空间不足')
  }
}

function clearInput() {
  keys.clear()
  pulse = null
  stick = null
}

function boot(run, restore = !1) {
  clearInput()
  begun = restore
  tracked = !1
  started = !1
  eligible = !restore
  g = run
  paused = ''
  uiKey = ''
  undo = null
  entry = capture()
  if (restore) {
    entry = profile.save.entry
    g.inherited &&
      7241 === g.origin &&
      null == profile.save.now.demoScore &&
      (g.demoScore = entry?.score ?? g.score)
    paused = g.ui ? '' : 'pause'
    g.mid = !0
    g.inherited = !0
  }
  !g.week && !g.skillPicked && profile.pref && skills.includes(profile.pref) && (g.pref = profile.pref)
  g.events = []
  g.path = g.path || []
  g.entryHits ??= 0
  note = 0
}

function fresh(seed, week = 0) {
  const n = seed || Math.floor(999983 * Math.random()) + 1
  boot(new Hunt(n, !profile.runs, week))
  week && (g.stamp = stamp())
  if (!week) {
    profile.save = null
    delete profile.reserve
    profile.seed = n
    write(profile)
  }
}

function clearKey() {
  return g.week ? g.week + '/' + g.room : g.room
}

function start() {
  if (!paused && !g.ui) {
    if (!begun) {
      begun = !0
      if (!g.week && !g.practice) {
        profile.runs++
        profile.seed = g.origin
      }
    }
    if (!started) {
      started = !0
      if (!g.practice && !g.mid) {
        tracked = !0
        g.week
      }
    }
  }
}

function sound(type, v) {
  cue(type, v)
  ;['light', 'burst', 'hurt', 'win'].includes(type) &&
    buzz('hurt' === type ? 'thud' : 'light' === type ? 'tick' : 'success')
}

function events() {
  for (const { type, v } of g.events) {
    sound(type, v)
    'choice' === type && g.ui
    if ('fail' !== type && 'win' !== type) {
      continue
    }
    const win = 'win' === type
    if (tracked && win) {
      g.week
      profile.done.includes(clearKey()) || profile.done.push(clearKey())
    }
    tracked = !1
    if (!g.practice) {
      profile.last = {
        entry,
        path: g.path || [],
      }
      ;(18 !== g.room && win) || (profile.bend = profile.last)
    }
    if (end() && !g.practice) {
      if (g.week) {
        win && !profile.stamps.includes(g.week) && profile.stamps.push(g.week)
      } else {
        !win || g.inherited || profile.wins.includes(g.kit[0]) || profile.wins.push(g.kit[0])
        profile.best = Math.max(profile.best, g.personalScore)
      }
      if (win && !g.inherited) {
        const k = g.week ? 'w' + g.week + '-' + g.stamp : 'main'
        const record = profile.tables[k] || {}
        profile.tables[k] = {
          fast: Math.min(record.fast || 1e9, g.time),
          hits: Math.min(record.hits ?? 1e9, g.hits),
        }
      }
    }
    save()
  }
  g.events = []
}

function resize() {
  const w = innerWidth,
    h = innerHeight,
    box = $('safe')
  if (!w || !h) {
    return
  }
  for (const side of ['top', 'right', 'bottom', 'left']) {
    box.style.setProperty('--' + side, (safe[side] || 0) + 'px')
  }
  const area = box.getBoundingClientRect()
  const { top, left, width, height } = area,
    right = w - area.right,
    bottom = h - area.bottom
  const wide = width >= 440 && width > 1.08 * height
  box.classList.toggle('wide', wide)
  if (stick && (view.w !== w || view.h !== h || view.top !== top || view.left !== left)) {
    stick.reanchor = !0
    stick.moved = !0
    stick.x = left + 0.22 * width
    stick.y = top + 0.68 * height
  }
  const dpr = Math.min(devicePixelRatio, limit, 1330 / Math.max(w, h))
  const head = wide ? 60 : Math.min(104, 0.2 * height),
    foot = wide ? 30 : 8
  const playH = Math.max(1, height - head - foot)
  const u = Math.min(width / 13.5, playH / (wide ? 10.6 : 13.2))
  view = {
    w,
    h,
    u: Math.max(8, u),
    cx: left + width / 2,
    cy: top + head + 0.5 * playH,
    top,
    bottom,
    left,
    right,
    dpr,
    wide,
    head,
    playH,
  }
  canvas.width = Math.round(w * dpr)
  canvas.height = Math.round(h * dpr)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  world?.resize(w, h, dpr)
}

const row = (...parts) => node('div', 'row', parts)

function openPause(page) {
  !paused && page && silence()
  clearInput()
  paused = page
  uiKey = ''
  page || eligible || started || g.ui || start()
  save()
  menu()
}

function advance(risk = !1) {
  g.advance(risk)
  tracked = !1
  started = !1
  g.mid = !1
  g.path = []
  g.entryHits = g.hits
  entry = capture()
  g.events = []
  undo = null
  save()
}

function menu() {
  const page = paused || g.ui,
    key = page
  if (uiKey === key) {
    return
  }
  uiKey = key
  const panel = $('panel')
  $('modal').hidden = !page
  $('pause').hidden = !!page || !1
  if (!page) {
    return
  }
  clearInput()
  const content = []
  const add = (...children) => content.push(...children)
  const para = (...lines) => node('p', '', ...lines.flatMap((line, i) => (i ? [node('br'), line] : [line])))
  const done = (on) => (on ? node('i', 'cleared') : null)
  const back = btn('resume', t('resume'), 'main')
  let title = ''
  if ('skill' === page || 'reward' === page) {
    title = t('skill' === page ? 'choose' : 'reward')
    add(
      para(
        'skill' === page
          ? t('skillHint')
          : t('rewardHint', {
              n: g.room + 1,
              ash: g.ash,
            }),
      ),
    )
    'reward' === page && add(summary(g))
    add(...g.cards.map((o, i) => card(g, o, i)))
    const cost = refreshCost(g)
    g.rolls < 3 &&
      (g.ash >= cost
        ? add(
            btn(
              'reroll',
              t('roll', {
                n: cost,
              }),
              'minor',
            ),
          )
        : 'reward' === page &&
          add(
            para(
              t('needAsh', {
                n: cost - g.ash,
              }),
            ),
          ))
  } else if ('fork' === page || 'camp' === page || 'next' === page) {
    title = t(page)
    add(
      node('div', 'rack', strip(g.kit)),
      para(
        t('hpAsh', {
          hp: Math.ceil(g.hp),
          max: g.max,
          ash: g.ash,
        }),
      ),
      summary(g),
    )
    !g.imprinted && workshop(g).length && add(btn('imprint', t('imprint'), 'etch'))
    if ('fork' === page) {
      const need = g.spec ? notice(slots[g.spec]) : t('slot' + [5, 3, 3, 5, 6][g.stage])
      add(
        btn('safe', [t('safe'), node('span', '', t('safeHint'))], 'pick'),
        btn(
          'risk',
          [
            t('risk', {
              item: need,
            }),
            node('span', '', t('riskHint')),
          ],
          'pick legend',
        ),
      )
    } else {
      if ('camp' === page) {
        const forge = Object.entries(g.stats).filter(([, a]) => a.rank < 3 && g.ash >= 3)
        forge.length &&
          add(
            row(
              ...forge.map(([i]) =>
                btn(
                  'forge' + i,
                  t('forge', {
                    slot: notice(slots[i]),
                  }),
                ),
              ),
            ),
          )
        !g.spec &&
          g.ash >= 4 &&
          add(para(t('targetDrop')), row(...[4, 5, 6].map((i) => btn('seek' + i, notice(slots[i])))))
      }
      add(
        btn(
          'go',
          t('enter', {
            area: t('area' + Math.floor((g.room + 1) / 4)),
          }),
          'main',
        ),
      )
    }
    undo && add(btn('undo', t('undo'), 'minor'))
  } else if ('imprint' === page) {
    title = t('etch')
    add(...workshopUI(g), btn('resume', t('return'), 'main'))
  } else if ('practice' === page) {
    title = t('practice')
    add(
      para(t('practiceHint')),
      row(btn('coat0', notice('岩背')), btn('coat1', notice('风衣'))),
      btn('resume', t('sameKit'), 'main'),
    )
  } else if ('pause' === page) {
    title = t('room' + g.room) + ' · ' + fmt(g.time)
    add(
      para(
        t('items'),
        t('lights'),
        t('pickups'),
        t('training', {
          n: 10 * g.trained,
          hits: g.hits,
        }),
      ),
      back,
      row(btn('bag', [icon('背包'), t('bag')]), btn('records', [icon('研习'), t('codex')])),
      row(btn('week', [icon('罗盘'), t('week')]), btn('option', [icon('锻造'), t('settings')])),
    )
    profile.reserve &&
      add(
        btn(
          'reserve',
          t('reserve', {
            n: profile.reserve.now.room + 1,
          }),
        ),
      )
    profile.save &&
      (g.week || g.practice || (!begun && eligible)) &&
      add(
        btn(
          'load',
          t('resumeSave', {
            n: profile.save.now.room + 1,
            time: fmt(profile.save.now.time),
          }),
        ),
      )
    add(btn('restart', t('restart'), 'minor'))
  } else if ('bag' === page) {
    title = t('myKit')
    add(...inventory(g), back)
  } else if ('restart' === page) {
    title = t('confirm')
    add(para(t('discard')), btn('new', t('newRun')), back)
  } else if ('option' === page) {
    title = t('settings')
    add(
      para(t('selectBoard')),
      row(
        ...boards.map((s, i) =>
          btn('board' + i, t('board' + i), (profile.board || 'embers') === s ? 'main' : ''),
        ),
      ),
      btn('sound', t(profile.quiet ? 'muted' : 'audible')),
      btn('reduce', t(profile.low ? 'low' : 'full')),
      btn('markers', t(profile.hide ? 'noTarget' : 'showTarget')),
      back,
    )
  } else if ('records' === page) {
    title = t('codex')
    const a = profile.tables.main
    add(
      para(
        t('records', {
          n: profile.wins.length,
          best: profile.best,
        }),
        a
          ? t('fast', {
              time: fmt(a.fast),
              n: a.hits,
            })
          : t('finishFirst'),
        t('preferred'),
      ),
    )
    for (const n of [0, 3]) {
      add(
        row(
          ...skills
            .slice(n, n + 3)
            .map((s, i) =>
              btn(
                'pref' + (n + i),
                [icon(s), done(profile.wins.includes(s)), notice(s)],
                s === profile.pref ? 'main' : '',
              ),
            ),
        ),
      )
    }
    add(back)
  } else if ('week' === page) {
    const current = stamp() % 4
    title = t('thisWeek') + ' · ' + t('weekly' + current)
    add(para(t('weekHint')))
    weeks.forEach((s, i) => {
      const best = profile.tables['w' + (i + 1) + '-' + stamp()]
      const line =
        t('goal' + i) +
        (best
          ? '  ' +
            t('timeHits', {
              time: fmt(best.fast),
              n: best.hits,
            })
          : '')
      add(
        btn(
          'week' + i,
          [
            t(i === current ? 'thisWeek' : 'previous') + ' · ',
            done(profile.stamps.includes(i + 1)),
            notice(s),
            node('span', '', line),
          ],
          'pick ' + (current === i ? 'legend' : ''),
        ),
      )
    })
    add(back)
  } else if (end()) {
    title = t(
      g.practice
        ? 'lost' === g.ui
          ? 'practiceLost'
          : 'practiceWon'
        : 'lost' === g.ui
          ? 'lost'
          : g.week
            ? 'challengeWon'
            : 'won',
    )
    const details = []
    'lost' === g.ui &&
      details.push(
        t('defeat', {
          cause: notice(g.deadBy),
        }),
      )
    details.push(
      t(1 === g.score ? 'point' : 'points', {
        n: g.score,
      }) +
        ' · ' +
        t('timeHits', {
          time: fmt(g.time),
          n: g.hits,
        }),
      t('results', {
        kills: g.kills,
        chains: g.chains,
      }),
    )
    add(para(...details), node('div', 'rack', strip(g.kit)))
    g.practice ? add(para(t('practiceRule'))) : eligible || add(para(t('restoredRule')))
    add(
      btn('again', t(g.week ? 'challengeAgain' : 'again'), 'main'),
      row(btn('new', t('newRoute')), btn('practice', t('practice'))),
      btn(
        'week',
        t('challenge', {
          name: t('weekly' + (stamp() % 4)),
        }),
      ),
    )
    profile.save && (g.practice || g.week) && add(btn('load', t('mainRun')))
  }
  panel.dataset.page = page
  panel.replaceChildren(mast(title, page, g), ...content)
  panel.scrollTop = 0
}

function action(id) {
  audio()
  cue('press')
  const i = Number(id.at(-1))
  if (id.startsWith('pick') && ['skill', 'reward'].includes(g.ui)) {
    undo = capture()
    const o = g.cards[i]
    if (!o) {
      return
    }
    'skill' === g.ui && g.pref && (profile.pref = g.pref)
    g.equip(o)
    cue('choice')
    eligible || started || g.ui || start()
    save()
  } else if ('undo' === id && undo) {
    g = resumeData(undo)
    undo = null
    save()
  } else if ('reroll' === id) {
    g.reroll() && save()
  } else if (id.startsWith('seal') && 'imprint' === paused) {
    if (g.imprint(i)) {
      cue('forge')
      undo = null
      openPause('')
    }
  } else if ('safe' === id || 'risk' === id || 'go' === id) {
    advance('risk' === id)
  } else if (id.startsWith('forge') && g.stats[i]?.rank < 3 && g.ash >= 3) {
    const ratio = g.hp / g.max
    g.ash -= 3
    g.stats[i].rank++
    g.hp = ratio * g.max
    save()
  } else if (id.startsWith('seek') && !g.spec && g.ash >= 4) {
    g.spec = i
    g.ash -= 4
    save()
  } else if ('again' === id) {
    fresh(g.origin, g.week)
  } else if ('new' === id) {
    fresh()
  } else if ('reserve' === id && profile.reserve) {
    profile.save = profile.reserve
    delete profile.reserve
    write(profile)
    boot(resumeData(profile.save.now), !0)
  } else if ('load' === id && profile.save) {
    boot(resumeData(profile.save.now), !0)
  } else if ('practice' === id) {
    const record = profile.bend || profile.last
    if (record) {
      const run = resumeData(record.entry)
      run.practice = !0
      run.ui = ''
      run.ghost = record.path
      run.path = []
      run.time = 0
      run.hits = 0
      run.score = 0
      run.demoScore = 0
      run.kills = 0
      run.chains = 0
      run.hp = run.max
      boot(run)
      paused = 'practice'
      g.msg('金色虚线 · 上一次走位')
    }
  } else if (id.startsWith('coat') && g.practice) {
    g.kit[5] = ['岩背', '风衣'][i]
    delete g.stats[5]
    g.hp = g.max
    openPause('')
  } else if ('resume' === id) {
    openPause('')
  } else if (['sound', 'reduce', 'markers'].includes(id)) {
    const prop = {
      sound: 'quiet',
      reduce: 'low',
      markers: 'hide',
    }[id]
    profile[prop] = !profile[prop]
    localState.muted = profile.quiet
    localState.muted && silence()
    write(profile)
  } else if (id.startsWith('board')) {
    profile.board = boards[i]
    write(profile)
  } else if (id.startsWith('pref')) {
    profile.pref = skills[i]
    write(profile)
  } else {
    id.startsWith('week') && Number.isInteger(i) ? fresh((977 * stamp() + i) >>> 0, i + 1) : openPause(id)
  }
  uiKey = ''
  redraw()
}

$('panel').onclick = (e) => {
  const btn = e.target.closest('button')
  btn && action(btn.dataset.a)
}

$('pause').onclick = () => action('pause')

function tap(x, y) {
  if (paused || g.ui) {
    return
  }
  start()
  const a = Math.atan2((y - view.oy) / 0.8 - g.p.y * view.u, x - view.ox - g.p.x * view.u)
  pulse = {
    x: Math.cos(a),
    y: Math.sin(a),
    left: 0.144,
  }
}

surface.onpointerdown = function down(e) {
  if (!paused && !g.ui && !stick && 0 === e.button) {
    audio()
    surface.setPointerCapture(e.pointerId)
    stick = {
      x: e.clientX,
      y: e.clientY,
      dx: 0,
      dy: 0,
      id: e.pointerId,
      moved: !1,
    }
    start()
  }
}

surface.onpointermove = function move(e) {
  if (!stick || e.pointerId !== stick.id) {
    return
  }
  if (stick.reanchor) {
    stick.reanchor = !1
    stick.x = e.clientX
    stick.y = e.clientY
    stick.dx = stick.dy = 0
    return
  }
  const x = e.clientX - stick.x,
    y = e.clientY - stick.y,
    d = Math.hypot(x, y)
  if (d < (stick.dx || stick.dy ? 6 : 10)) {
    stick.dx = stick.dy = 0
    return
  }
  stick.moved = !0
  const f = clamp(d / 52, 0.43, 1) / d
  stick.dx = x * f
  stick.dy = y * f
  if (d > 72) {
    stick.x = e.clientX - (55 * x) / d
    stick.y = e.clientY - (55 * y) / d
  }
}

surface.onpointerup = (e) => {
  if (stick?.id === e.pointerId) {
    stick.moved || tap(e.clientX, e.clientY)
    stick = null
  }
}

surface.onpointercancel = surface.onlostpointercapture = (e) => {
  stick?.id === e.pointerId && (stick = null)
}

window.addEventListener('keydown', (e) => {
  if (e.repeat) {
    return
  }
  const k = e.key.toLowerCase()
  ;['arrowup', 'arrowdown', 'pageup', 'pagedown', 'escape'].includes(k)
  if (' ' !== k && 'escape' !== k) {
    if (!g.ui && !paused && ['w', 'a', 's', 'd', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(k)) {
      e.preventDefault()
      audio()
      keys.add(k)
      start()
    }
  } else if (!g.ui) {
    e.preventDefault()
    openPause(paused ? '' : 'pause')
  }
})

window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()))

window.addEventListener('blur', clearInput)

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    silence()
    clearInput()
    save()
    started && !g.ui && !paused && openPause('pause')
  }
  last = 0
})

window.addEventListener('pagehide', save)

surface.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  world = null
  redraw()
})

function refit() {
  resize()
  redraw()
}

window.addEventListener('resize', refit)

window.visualViewport?.addEventListener('resize', refit)

if ('function' === typeof ResizeObserver) {
  const bounds = new ResizeObserver(() => {
    const area = $('safe').getBoundingClientRect()
    ;(Math.abs(area.top - view.top) > 0.5 ||
      Math.abs(area.left - view.left) > 0.5 ||
      Math.abs(innerWidth - area.right - view.right) > 0.5 ||
      Math.abs(innerHeight - area.bottom - view.bottom) > 0.5) &&
      refit()
  })
  bounds.observe($('safe'))
  window.addEventListener('pagehide', (e) => {
    e.persisted || bounds.disconnect()
  })
}

window.addEventListener('contextmenu', (e) => e.preventDefault())

function control(dt) {
  if (stick?.moved) {
    return [stick.dx, stick.dy]
  }
  if (pulse) {
    const p = pulse
    p.left -= dt
    p.left <= 0 && (pulse = null)
    return [p.x, p.y]
  }
  const key = (a, b) => +(keys.has(a) || keys.has(b))
  return [key('d', 'arrowright') - key('a', 'arrowleft'), key('s', 'arrowdown') - key('w', 'arrowup')]
}

function update(dt) {
  if (paused || g.ui || !started) {
    return
  }
  const [x, y] = control(dt)
  g.tick(dt, x, y)
  follow(dt)
  !g.practice &&
    g.path.length < 500 &&
    g.path.length < 4 * g.clock &&
    g.path.push([Math.round(10 * g.p.x), Math.round(10 * g.p.y)])
  events()
  if (!profile.quiet && g.time > note) {
    const step = g.boss ? 0.39 : 0.53
    const i = Math.floor(g.time / step)
    note = (i + 1) * step
    music(g.biome, i, g.boss)
  }
}

function text(id, v) {
  $(id).textContent !== String(v) && ($(id).textContent = v)
}

function hud() {
  text('act', String(g.room + 1).padStart(2, '0'))
  text('land', t('area' + g.biome))
  text(
    'room',
    g.boss
      ? t('boss')
      : t('wave', {
          n: g.packed,
          total: g.waves,
        }),
  )
  text(
    'score',
    t(1 === g.score ? 'point' : 'points', {
      n: g.score,
    }),
  )
  text('ash', g.ash + ' ' + (g.revive ? '●' : '○'))
  text('life', Math.max(0, Math.ceil(g.hp)) + ' / ' + g.max)
  $('health').style.width = 100 * clamp(g.hp / g.max, 0, 1) + '%'
  const boss = g.enemies.find((e) => 5 === e.type)
  $('boss').hidden = !boss
  if (boss) {
    const pct = Math.ceil((boss.hp / boss.max) * 100)
    text('boss', t('lord' + g.stage) + '  ' + pct + '%')
    $('boss').style.background = 'linear-gradient(90deg,#b22d22 ' + pct + '%,#111413 ' + pct + '%)'
  }
  const count = g.beads.length
  text(
    'tip',
    g.gate
      ? t('gate', {
          area: t('area' + g.destination),
        })
      : 3 === count
        ? '◆ ◆ ◆  ' + t('three')
        : count
          ? (1 === count ? '◆ ◇ ◇  ' : '◆ ◆ ◇  ') +
            t('shield', {
              n: 4 * count,
            })
          : g.noteTime > 0
            ? notice(g.note)
            : g.portalBoost
              ? t('rapid', {
                  n: g.portalBoost.toFixed(1),
                })
              : g.afterglow
                ? t('blaze', {
                    n: g.afterglow.toFixed(1),
                  })
                : g.time < 10
                  ? t('start')
                  : g.idle > 4
                    ? t('idle')
                    : '',
  )
  const names = g.kit.join('/')
  if (names !== badge) {
    badge = names
    $('slots').replaceChildren(...strip(g.kit))
  }
  menu()
}

function follow(dt) {
  const v = view,
    { cx, cy, u, w, left, right, playH } = v
  const bx = Math.max(0, X - (0.24 * (w - left - right)) / u),
    by = Math.max(0, Y - (0.26 * playH) / u)
  const x = clamp(g.p.x, -bx, bx),
    y = clamp(g.p.y, -by, by)
  if (v.actor === g.p && dt) {
    const f = 1 - Math.exp(11 * -dt)
    v.mx += (x - v.mx) * f
    v.my += (y - v.my) * f
  } else {
    v.mx = x
    v.my = y
    v.actor = g.p
  }
  v.ox = cx - v.mx * u
  v.oy = cy - v.my * u * 0.8
}

function redraw() {
  view.actor !== g.p && follow(0)
  const { u, ox, oy } = view
  view.lite = !world
  view.low = profile.low
  world && world.render(g, view, clock)
  draw(ctx, g, view, clock, stick, !1, profile.low)
  if (g.ghost) {
    ctx.save()
    ctx.strokeStyle = '#ffe59688'
    ctx.setLineDash([6, 7])
    ctx.beginPath()
    for (const [x, y] of g.ghost) {
      ctx.lineTo(ox + (x * u) / 10, oy + 0.08 * y * u)
    }
    ctx.stroke()
    ctx.restore()
  }
  hud()
}

const restored = profile.save && resumeData(profile.save.now)

restored ? boot(restored, !0) : boot(new Hunt(Math.floor(999983 * Math.random()) + 1, !profile.runs))

$('coal').replaceChildren(icon('炉灰'))

localState.muted = profile.quiet || !1

resize()

redraw()

requestAnimationFrame(function frame(ts) {
  requestAnimationFrame(frame)
  const elapsed = last ? (ts - last) / 1000 : 0
  last = ts
  if (!document.hidden) {
    if (paused || g.ui) {
      '' === uiKey && hud()
    } else {
      elapsed > 0.031 ? slow++ : (slow = Math.max(0, slow - 0.5))
      if (slow > 58 && limit > 1) {
        limit = 1
        resize()
      }
      acc += Math.min(0.1, elapsed)
      clock += Math.min(elapsed, 0.1)
      while (acc >= 1 / 60) {
        update(1 / 60)
        acc -= 1 / 60
      }
      redraw()
    }
    epoch += elapsed
    if (epoch >= 6) {
      epoch = 0
      g.ui || paused || save()
    }
  }
})

listen(() => {
  $('pause').setAttribute('aria-label', t('pause'))
  $('track').setAttribute('aria-label', t('health'))
  const scroll = $('panel').scrollTop
  uiKey = ''
  badge = ''
  redraw()
  $('panel').scrollTop = scroll
})
