import { word, bindLanguage, unitLabel, waveLabel } from './language.js'

import * as P from './pve.js'

import {
  CONFIG,
  ART,
  field,
  bench,
  cap,
  teamLevel,
  imageOf,
  moveFormation,
  toBench,
  mergeGroups,
  deployUnit,
} from './rules.js'

import { waveSpec } from './campaign.js'

import { eventById } from './spin.js'

import { ReelView } from './reel-view.js'

import { panel, sidebar, showPanelContents } from './panels.js'

import { BrowserSession } from './session.js'

import { AudioDirector } from './audio.js'

import { BattleView } from './battle-view.js'

import { battlefieldSize } from './battle-camera.js'

const $ = (s) => document.querySelector(s),
  view = new BattleView(paintSprite),
  reels = new ReelView($('#reels'))

let browserSession,
  sound,
  s = P.createRun(),
  settings = {
    music: 0.55,
    effects: 0.8,
    track: 'auto',
    speed: 1,
    auto: !1,
  },
  personalScore = 0,
  best = 0,
  uiPanel = null,
  selectedId = 1,
  pick = 0,
  mergeIds = [],
  lastStatus = '',
  lastMerge = 0,
  saveOk = !0,
  spinElapsed = 0,
  battleAccumulator = 0,
  autoRemaining = 0,
  nextAI = 0,
  ghostUntil = 0,
  lastSave = 0,
  dirty = !1,
  drag = null,
  toastUntil = 0,
  transitionAt = 0

function save() {
  if (browserSession) {
    saveOk = browserSession.write({
      run: P.pack(s),
      settings: {
        ...settings,
      },
      personalScore,
      best,
    })
    dirty = !1
    lastSave = performance.now()
  }
}

const spritePacks = new Map(),
  pendingSprites = new WeakMap()

function paintSprite(img, src) {
  if (!src.startsWith('packs/')) {
    pendingSprites.delete(img)
    img.getAttribute('src') !== src && (img.src = src)
    return
  }
  const fallback = src.replace('packs/', 'assets/')
  const human = 'human' === browserSession?.mode,
    active = human && browserSession.active
  let entry = spritePacks.get(src)
  const display = (human && entry?.url) || fallback
  img.getAttribute('src') !== display && (img.src = display)
  if (!active || entry?.url || performance.now() < (entry?.retryAt ?? 0)) {
    pendingSprites.delete(img)
    return
  }
  if (!entry?.promise) {
    let request
    request = fetch(src)
      .then((response) => {
        if (!response.ok) {
          throw Error('Sprite download failed')
        }
        return response.blob()
      })
      .then((blob) => URL.createObjectURL(blob))
    entry = {}
    entry.promise = request
      .then(
        (url) => {
          entry.url = url
        },
        () => {
          entry.retryAt = performance.now() + 1000
        },
      )
      .finally(() => {
        entry.promise = null
      })
    spritePacks.set(src, entry)
  }
  if (pendingSprites.get(img) === entry.promise) {
    return
  }
  const promise = entry.promise
  pendingSprites.set(img, promise)
  promise.then(() => {
    if (pendingSprites.get(img) === promise) {
      pendingSprites.delete(img)
      img.isConnected && entry.url && (img.src = entry.url)
    }
  })
}

function paintPanelSprites() {
  for (const img of document.querySelectorAll(
    '#right-panel [data-packed-sprite], #modal:not([hidden]) [data-packed-sprite]',
  )) {
    paintSprite(img, img.dataset.packedSprite)
  }
}

function loadScenery() {
  document.body.classList.add('scenery-ready')
}

browserSession = new BrowserSession({
  state: () => ({
    score: s.score,
    best,
    personalScore,
    round: Math.min(400, s.cleared + 1),
    label: word('journey', {
      chapter: word('area' + Math.min(4, Math.floor(s.cleared / 80))),
      n: s.cleared,
    }),
    audio: sound?.status || 'none',
  }),
  safe: function applySafe(safe) {
    for (const k of ['top', 'bottom', 'right']) {
      document.documentElement.style.setProperty('--safe-' + k, Math.max(0, Number(safe[k]) || 0) + 'px')
    }
    resize()
  },
  flush: save,
  unlock: () => sound?.unlock(),
  tap: function replayTap(x, y) {
    const target = document.elementFromPoint(x, y)?.closest('button')
    target &&
      !target.disabled &&
      (target.matches('#stage .unit.ally,#bench-slots [data-bench-unit]') && $('#modal').hidden
        ? selectAlly(Number(target.dataset.unit || target.dataset.benchUnit))
        : target.click())
  },
  change: (type) => {
    if (browserSession) {
      'init' === type && browserSession.readyRequested && loadScenery()
      if ('mode' === type) {
        nextAI = performance.now() + 1000
        $('#ghost').classList.remove('on')
        cancelDrag()
      }
      'visibility' === type && document.hidden && save()
      if ('mode' === type || 'run' === type || 'visibility' === type) {
        view.units && view.paintUnits(view.units)
        paintPanelSprites()
      }
      sound?.gate()
    }
  },
})

const restored = P.restore(browserSession.store.run)

restored && (s = restored)

lastMerge = s.merges

if (browserSession.store.settings) {
  const x = browserSession.store.settings
  settings = {
    music: Number.isFinite(x.music) ? Math.max(0, Math.min(1, x.music)) : 0.55,
    effects: Number.isFinite(x.effects) ? Math.max(0, Math.min(1, x.effects)) : 0.8,
    track: ['auto', 'orchard', 'camp', 'crystal', 'boss'].includes(x.track) ? x.track : 'auto',
    speed: 2 === x.speed ? 2 : 1,
    auto: !!x.auto,
  }
}

personalScore = restored ? Math.max(0, Number(browserSession.store.personalScore) || 0) : 0

best = Math.max(0, Number(browserSession.store.best) || 0)

sound = new AudioDirector(browserSession)

sound.musicVolume = settings.music

sound.effectsVolume = settings.effects

$('#title').hidden = !1

$('#start').dataset.text = restored ? 'resume' : 'start'

$('#new-run-title').hidden = !restored

function selected() {
  return (
    ('battle' === s.status && s.battle?.units.find((u) => u.id === selectedId)) ||
    s.roster.find((u) => u.id === selectedId) ||
    field(s)[0]
  )
}

function selectAlly(id) {
  if (s.roster.some((u) => u.id === id)) {
    selectedId = id
    render()
    innerWidth < 700 && open('detail')
  }
}

function toast(text) {
  $('#toast').textContent = text
  $('#toast').classList.add('visible')
  toastUntil = performance.now() + 2100
}

function drawPanel() {
  if (!uiPanel) {
    $('#modal').hidden = !0
    return
  }
  const p = panel(uiPanel, {
    s,
    selected: selected(),
    pick,
    settings,
    mergeIds,
    saveOk,
  })
  $('#modal-title').textContent = p.title
  $('#modal-kicker').textContent = p.kicker
  showPanelContents($('#modal-body'), p.body)
  showPanelContents($('#modal-footer'), p.footer)
  $('#modal').hidden = !1
  paintPanelSprites()
}

function open(kind) {
  uiPanel = kind
  $('#bench-tray').hidden = !0
  drawPanel()
}

function close() {
  uiPanel = null
  $('#modal').hidden = !0
  nextAI = performance.now() + 900
}

function drawBoard() {
  view.selected = selectedId
  'defeat' === s.status
    ? view.sync({
        ...s,
        battle: null,
      })
    : view.sync(s)
}

function render(full = !0) {
  const spec = 'battle' === s.status ? s.battle.spec : waveSpec(Math.min(399, s.cleared))
  $('#gold').textContent = Math.floor(s.gold).toLocaleString()
  $('#chapter').textContent = word('chapter', {
    n: spec.chapter + 1,
    area: word('area' + spec.chapter),
  })
  $('#wave-label').textContent =
    400 === s.cleared
      ? word('allWaves')
      : word(spec.boss ? 'bossWave' : 'wave', {
          n: spec.index + 1,
          left: 5 - ((spec.index + 1) % 5),
        })
  document.body.classList.toggle('boss-wave', spec.boss)
  $('#journey-fill').style.width = Math.min(100, ((s.cleared % 80) / 80) * 100) + '%'
  $('#army-count').textContent = `${field(s).length} / ${cap(s)}`
  $('#bench-count').textContent = bench(s).length
  $('#team-level').textContent = word('level', {
    n: teamLevel(s) + 1,
  })
  $('#speed').textContent = settings.speed + '×'
  $('#battle-name').textContent = 400 === s.cleared ? word('end') : waveLabel(spec.name)
  const battle = 'battle' === s.status
  document.body.classList.toggle('in-battle', battle)
  document.body.classList.toggle('spinning', 'spinning' === s.status)
  $('#battle-status').textContent = view.marching
    ? word('march')
    : view.transitioning
      ? word('encounter')
      : battle
        ? word('batch', {
            n: s.battle.batch,
          })
        : word('place')
  $('#wave-kills').textContent = battle
    ? word('enemies', {
        n: s.battle.units.filter((u) => 2 === u.team && u.hp > 0).length + s.battle.reserve.length,
      })
    : s.lastMerge
      ? word('merged', {
          n: s.lastMerge.star,
        })
      : word('match3')
  const pending = ['choice', 'capacity'].includes(s.status)
  $('#spin').disabled = battle || 'spinning' === s.status || view.transitioning
  $('#formation').disabled = view.transitioning
  $('#spin strong').textContent =
    'defeat' === s.status
      ? word('again')
      : 'camp' === s.status
        ? word('go')
        : 'finished' === s.status
          ? word('finished')
          : 'SPIN'
  $('#spin small').textContent = word(
    view.marching
      ? 'moving'
      : view.transitioning
        ? 'incoming'
        : battle
          ? 'fighting'
          : pending
            ? 'pending'
            : 'spinning' === s.status
              ? 'spin'
              : 'nextWave',
  )
  $('#event-label').textContent = s.event ? word('name_' + s.event.id) : word('spinIdle')
  $('#pity-label').textContent = spec.boss
    ? word('bossNow')
    : (spec.index + 1) % 5 === 4
      ? word('bossNext')
      : s.recruitMiss >= 2
        ? word('guarantee')
        : pending
          ? word('pickFirst')
          : autoRemaining
            ? word('autoWaves', {
                n: autoRemaining,
              })
            : word('pace')
  'spinning' !== s.status && reels.show(s.event?.reels || ['A', 'C', 'E'])
  if (lastStatus !== s.status && !view.marching) {
    full = !0
    lastStatus = s.status
    transitionAt = performance.now()
    spinElapsed = 0
    battleAccumulator = 0
    nextAI = performance.now() + 1000
    const autoPanel = {
      choice: 'choice',
      capacity: 'capacity',
      camp: 'camp',
      defeat: 'defeat',
      finished: 'finished',
    }[s.status]
    if (autoPanel) {
      uiPanel = autoPanel
      pick = 0
      $('#bench-tray').hidden = !0
      autoRemaining = 0
    } else {
      ;['choice', 'capacity', 'camp', 'defeat', 'finished'].includes(uiPanel) && (uiPanel = null)
    }
    if ('spinning' === s.status) {
      reels.start(s.event.reels)
      sound.play('spin')
    }
    if ('battle' === s.status) {
      if (0 === s.battle.tick) {
        cancelDrag()
        view.enterBattle(s)
        $('#formation').disabled = !0
        $('#battle-status').textContent = word(spec.boss ? 'attack' : 'encounter')
        $('#spin small').textContent = word('incoming')
      }
      spec.boss && sound.play('boss')
      save()
    }
    if ('ready' === s.status && s.lastVictory) {
      toast(
        word('victory', {
          n: s.lastVictory.index + 1,
          g: s.lastVictory.gold,
        }),
      )
      save()
    }
    drawPanel()
  }
  if (s.merges > lastMerge) {
    lastMerge = s.merges
    if (s.lastMerge) {
      'finished' !== s.status &&
        toast(
          word('upgrade', {
            unit: unitLabel(s.lastMerge.type),
            n: s.lastMerge.star,
          }),
        )
      sound.play('merge')
      browserSession.haptic('levelUp')
      const merged = {
        ...s.lastMerge,
      }
      queueMicrotask(() => view.celebrateMerge(merged))
    }
  }
  if (full) {
    const sides = sidebar(s, selected())
    showPanelContents($('#left-panel'), sides.left)
    showPanelContents($('#right-panel'), sides.right)
    const reserves = bench(s)
    $('#bench-slots').replaceChildren(
      ...Array.from(
        {
          length: 8,
        },
        (_, i) => {
          const u = reserves[i],
            slot = document.createElement('button')
          slot.disabled = !u
          slot.setAttribute(
            'aria-label',
            u
              ? word('reserveUnit', {
                  unit: unitLabel(u),
                  n: Number(u.star),
                })
              : word('empty'),
          )
          if (u) {
            slot.dataset.benchUnit = String(u.id)
            const img = document.createElement('img'),
              stars = document.createElement('small')
            img.src = imageOf(u)
            img.alt = ''
            stars.textContent = '★'.repeat(u.star)
            slot.append(img, stars)
          }
          return slot
        },
      ),
    )
    uiPanel ? drawPanel() : paintPanelSprites()
  }
  drawBoard()
}

function resize() {
  document.body.classList.toggle('narrow', $('#app').getBoundingClientRect().width < 350)
  const layout = $('.layout'),
    r = layout.getBoundingClientRect(),
    style = getComputedStyle(layout)
  let side = 0,
    gaps = 0
  for (const el of [$('#left-panel'), $('#right-panel')]) {
    if ('none' !== getComputedStyle(el).display) {
      side += el.getBoundingClientRect().width
      gaps++
    }
  }
  const gap = parseFloat(style.gap) || 0,
    wrapGap = parseFloat(getComputedStyle($('.battle-wrap')).gap) || 0
  const chrome =
    $('.battle-heading').getBoundingClientRect().height +
    $('.battle-foot').getBoundingClientRect().height +
    2 * wrapGap +
    (parseFloat(style.paddingTop) || 0) +
    (parseFloat(style.paddingBottom) || 0)
  const size = battlefieldSize(r.width - side - gap * gaps, Math.max(80, r.height - chrome))
  for (const [key, value] of Object.entries({
    '--cell': size.cell,
    '--board-w': size.width,
    '--board-h': size.height,
  })) {
    document.documentElement.style.setProperty(key, value + 'px')
  }
  view.resize()
}

function changed() {
  dirty = !0
  render()
  save()
}

function startCampaign(seed) {
  s = P.createRun(seed)
  personalScore = 0
  autoRemaining = 0
  selectedId = s.roster[0].id
  lastStatus = ''
  lastMerge = 0
  view.clear()
  $('#title').hidden = !0
  close()
}

function captureProgress() {
  return {
    run: s,
    score: s.score,
    cleared: s.cleared,
    mode: 'human',
    visit: browserSession.visit,
  }
}

function recordProgress(before) {
  if (before.run === s) {
    if ('human' === before.mode) {
      const gained = Math.max(0, s.score - before.score)
      personalScore += gained
      best = Math.max(best, personalScore)
      gained && (dirty = !0)
    }
    if (before.cleared < 400 && 400 === s.cleared && !s.roundSent) {
      s.roundSent = !0
      dirty = !0
      before.mode
    }
  }
}

function playerAction(fn) {
  if (view.transitioning) {
    toast(word('gather'))
    return !1
  }
  sound.unlock()
  const before = captureProgress()
  const result = fn()
  recordProgress(before)
  changed()
  return result
}

function spinAction() {
  if (!view.transitioning) {
    if ('ready' === s.status) {
      settings.auto && (autoRemaining = 4)
      playerAction(() => P.spin(s))
    } else {
      'choice' === s.status || 'capacity' === s.status
        ? open(s.status)
        : 'camp' === s.status
          ? open('camp')
          : 'defeat' === s.status
            ? open('defeat')
            : 'finished' === s.status && open('finished')
    }
  }
}

function act(action, id) {
  if ('close' !== action) {
    if ('pick' !== action) {
      if ('confirm-choice' !== action) {
        if ('replace' !== action) {
          if ('convert' !== action) {
            if ('leave-camp' !== action) {
              if ('retry' !== action) {
                if ('buy' !== action) {
                  if ('detail' !== action) {
                    if ('make-wish' !== action) {
                      if ('to-bench' !== action) {
                        if ('deploy' === action) {
                          if (view.transitioning) {
                            return
                          }
                          const u = s.roster.find((x) => x.id === id)
                          if (!u) {
                            return
                          }
                          if (deployUnit(s, u)) {
                            close()
                            changed()
                          } else {
                            close()
                            $('#bench-tray').hidden = !1
                            toast(word('swapFull'))
                          }
                          return
                        }
                        if ('merge-preview' !== action) {
                          if ('merge-confirm' !== action) {
                            if ('save' !== action) {
                              if ('auto' !== action) {
                                if ('sound-preview' !== action) {
                                  if ('new-run' !== action) {
                                    open(
                                      {
                                        'wish-list': 'wish',
                                      }[action] || action,
                                    )
                                  } else {
                                    startCampaign()
                                    changed()
                                  }
                                } else {
                                  sound.unlock()
                                  sound.play('merge')
                                }
                              } else {
                                settings.auto = !settings.auto
                                autoRemaining = 0
                                save()
                                open('menu')
                              }
                            } else {
                              save()
                              toast(word(saveOk ? 'saved' : 'saveFailed'))
                            }
                          } else {
                            playerAction(() => P.manualMerge(s, mergeIds))
                            open('roster')
                          }
                        } else {
                          mergeIds = mergeGroups(s, !0)[id] || []
                          open('merge')
                        }
                      } else {
                        playerAction(() => toBench(s, id)) ? open('roster') : toast(word('reserveFull'))
                      }
                    } else if (playerAction(() => P.setWish(s, id))) {
                      toast(word('changedWish'))
                      open('roster')
                    } else {
                      toast(word('afterBattle'))
                    }
                  } else {
                    selectedId = id
                    open('detail')
                    render(!1)
                  }
                } else {
                  playerAction(() => P.buy(s, id))
                  sound.play('recruit')
                }
              } else {
                playerAction(() => P.retry(s))
              }
            } else {
              playerAction(() => P.leaveCamp(s))
            }
          } else {
            playerAction(() => P.resolveCapacity(s, null, !0))
          }
        } else {
          playerAction(() => P.resolveCapacity(s, id))
        }
      } else {
        playerAction(() => P.choose(s, pick))
        sound.play('recruit')
      }
    } else {
      pick = id
      drawPanel()
      sound.play('tap')
    }
  } else {
    close()
  }
}

document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-action]')
  if (a) {
    sound.unlock()
    act(a.dataset.action, Number(a.dataset.id))
  }
})

$('#spin').addEventListener('click', spinAction)

$('#menu').addEventListener('click', () => {
  sound.unlock()
  open('menu')
})

$('#modal-close').addEventListener('click', close)

$('#codex').addEventListener('click', () => open('codex'))

$('#roster-open').addEventListener('click', () => open('roster'))

$('#bench-close').addEventListener('click', () => ($('#bench-tray').hidden = !0))

$('#formation').addEventListener('click', () => {
  if ('battle' !== s.status) {
    if (bench(s).length) {
      $('#bench-tray').hidden = !$('#bench-tray').hidden
      render()
    } else {
      open('roster')
    }
  } else {
    open('roster')
  }
})

$('#speed').addEventListener('click', () => {
  settings.speed = 1 === settings.speed ? 2 : 1
  sound.play('tap')
  render(!1)
  save()
})

$('#start').addEventListener('click', () => {
  sound.unlock()
  $('#title').hidden = !0
  render()
  save()
})

$('#new-run-title').addEventListener('click', () => open('new-confirm'))

$('#title-help').addEventListener('click', () => open('help'))

document.addEventListener('input', (e) => {
  if ('music-volume' === e.target.id) {
    settings.music = Number(e.target.value) / 100
    sound.musicVolume = settings.music
  } else {
    if ('effects-volume' !== e.target.id) {
      return
    }
    settings.effects = Number(e.target.value) / 100
    sound.effectsVolume = settings.effects
  }
  sound.unlock()
  sound.gate()
  save()
})

document.addEventListener('change', (e) => {
  if ('music-track' === e.target.id) {
    settings.track = e.target.value
    sound.unlock()
    save()
  }
})

function cancelDrag() {
  drag?.el?.hasPointerCapture?.(drag.pointer) && drag.el.releasePointerCapture(drag.pointer)
  drag = null
  view.dragging = !1
  $('#bench-tray').classList.remove('repositioning')
  $('#drag-proxy').hidden = !0
  $('#drop-cell').hidden = !0
}

document.addEventListener('pointerdown', (e) => {
  if (!e.isPrimary || e.button > 0 || view.transitioning) {
    return
  }
  sound.unlock()
  const el = e.target.closest('#stage .unit.ally,#bench-slots [data-bench-unit]')
  if (!el || !$('#modal').hidden) {
    return
  }
  const id = Number(el.dataset.unit || el.dataset.benchUnit)
  drag = {
    id,
    pointer: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    el,
    moved: !1,
  }
  view.dragging = !0
  el.setPointerCapture(e.pointerId)
})

document.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.pointer) {
    return
  }
  Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 5 && (drag.moved = !0)
  if (!drag.moved) {
    return
  }
  const u = s.roster.find((u) => u.id === drag.id)
  if (!u) {
    cancelDrag()
    return
  }
  const proxy = $('#drag-proxy')
  if (proxy.hidden) {
    const img = document.createElement('img')
    img.src = imageOf(u)
    img.alt = ''
    proxy.replaceChildren(img)
    proxy.hidden = !1
    $('#bench-tray').classList.add('repositioning')
  }
  proxy.style.left = e.clientX + 'px'
  proxy.style.top = e.clientY + 'px'
  const { col, row, inside } = view.pointToCell(e.clientX, e.clientY),
    drop = $('#drop-cell')
  drop.hidden = !inside
  drop.style.left = Math.max(0, Math.min(9, col)) * view.cell + 'px'
  drop.style.top = Math.max(0, Math.min(15, row)) * view.cell + 'px'
  drop.classList.toggle('invalid', col < 0 || col > 9 || row < 10 || row > 15)
  e.preventDefault()
})

document.addEventListener('pointerup', (e) => {
  if (!drag || e.pointerId !== drag.pointer) {
    return
  }
  const d = drag,
    { col, row, inside } = view.pointToCell(e.clientX, e.clientY)
  cancelDrag()
  if (!d.moved) {
    selectAlly(d.id)
    return
  }
  const ok = inside && moveFormation(s, d.id, col, row)
  if (ok) {
    selectedId = d.id
    sound.play('tap')
    browserSession.haptic('tick')
    toast('battle' === s.status ? word('delayed') : word('arranged'))
  } else {
    sound.play('error')
    toast(word('invalid'))
  }
  changed()
})

document.addEventListener('pointercancel', (e) => {
  drag?.pointer === e.pointerId && cancelDrag()
})

document.addEventListener('lostpointercapture', (e) => {
  drag?.pointer === e.pointerId && cancelDrag()
})

$('#stage').addEventListener('click', (e) => {
  const enemy = e.target.closest('.unit.enemy')
  if (enemy) {
    selectedId = Number(enemy.dataset.unit)
    open('detail')
  }
})

document.addEventListener('contextmenu', (e) => {
  e.target.closest('input,textarea') || e.preventDefault()
})

document.addEventListener('dragstart', (e) => e.preventDefault())

document.addEventListener('keydown', (e) => {
  if (!e.target.matches('input,select,textarea')) {
    if ('Space' === e.code) {
      e.preventDefault()
      $('#modal').hidden && $('#title').hidden && spinAction()
    } else {
      'Escape' === e.key ? uiPanel && close() : ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown'].includes(e.key)
    }
  }
})

addEventListener('resize', resize)

new ResizeObserver(resize).observe($('.layout'))

addEventListener('pagehide', () => {
  save()
  sound.paused = !0
  sound.gate()
  cancelDrag()
})

addEventListener('pageshow', () => {
  sound.paused = !1
  sound.gate()
})

let previous = performance.now()

render()

resize()

$('#loading').classList.add('fade')

setTimeout(() => ($('#loading').hidden = !0), 350)

sound.unlock()

requestAnimationFrame(function frame(now) {
  const dt = Math.min(0.08, (now - previous) / 1000)
  previous = now
  if (browserSession.active && $('#title').hidden) {
    const before = captureProgress()
    if (!uiPanel && !view.transitioning) {
      if ('spinning' === s.status) {
        spinElapsed += dt
        reels.update(spinElapsed)
        if (spinElapsed >= reels.duration) {
          P.finishSpin(s)
          sound.play('slot', 2)
          dirty = !0
          render()
          save()
        }
      } else if ('battle' === s.status) {
        battleAccumulator += dt * settings.speed
        let count = 0
        while (battleAccumulator >= 0.1 && 'battle' === s.status && count++ < 3) {
          battleAccumulator -= 0.1
          const cleared = s.cleared
          view.events(P.tick(s), sound)
          if (s.cleared > cleared) {
            cancelDrag()
            view.startMarch(s)
          }
          dirty = !0
        }
        render(!1)
      }
    }
    if (
      'ready' === s.status &&
      !uiPanel &&
      !view.transitioning &&
      autoRemaining > 0 &&
      now - transitionAt > 900
    ) {
      if (waveSpec(s.cleared).boss) {
        autoRemaining = 0
      } else {
        autoRemaining--
        P.spin(s)
        render()
        save()
      }
    }
    recordProgress(before)
    dirty && (now - lastSave > 2000 || 'finished' === s.status) && save()
  }
  const desired =
    'auto' !== settings.track
      ? settings.track
      : 'camp' === s.status || 'choice' === s.status
        ? 'camp'
        : s.battle?.spec.boss
          ? 'boss'
          : 3 === Math.floor(s.cleared / 80)
            ? 'crystal'
            : 'orchard'
  sound.setTrack(desired)
  sound.paused = !$('#title').hidden
  sound.update()
  view.update(browserSession.active && !uiPanel && $('#title').hidden ? dt * settings.speed : 0) && render()
  now > toastUntil && $('#toast').classList.remove('visible')
  now > ghostUntil && $('#ghost').classList.remove('on')
  requestAnimationFrame(frame)
})

loadScenery()

bindLanguage(() => {
  $('#toast').classList.remove('visible')
  render()
  view.units && view.paintUnits(view.units)
  view.refreshWarning()
})
