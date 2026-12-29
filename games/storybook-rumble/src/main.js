import { scorecard } from './parade.js'

import { tr, hero, observeLanguage } from './words.js'

import { placeTrail } from './trails.js'

import { themes, chooseTheme, roomThemes } from './themes.js'

import { streetMap } from './streets.js'

import { seal } from './insignia.js'

import { SweetGame as Game, welcome } from './sweet.js'

import { BLINK_FRAMES } from './player.js'

import { thumbPads } from './thumb.js'

import { H, dt, cap, len, rad } from './sim.js'

import { spotlight } from './card.js'

import { view } from './render.js'

const $ = (id) => document.getElementById(id),
  params = new URLSearchParams(location.search)

let g,
  waiting = !0,
  paused = !1,
  over = !1,
  joy = null,
  press = null

let audio,
  grace = 0,
  acc = 0,
  clock = 0,
  last = 0,
  best = 0,
  muted = !1,
  delay = 0,
  history = [],
  notice = () => '',
  hideAt = 0,
  lastAlive = 8,
  viaDemo = !1

let demoStart = 0,
  theme = -1,
  moveUntil = 0

const ledger = scorecard()

best = ledger.restore()

let retryHint = null,
  retryUntil = 0

let v,
  safe = {
    top: 0,
    bottom: 0,
    right: 0,
  },
  low = params.has('low') || navigator.hardwareConcurrency <= 4

const showPoster = spotlight()

const post = (type, props = {}) => {}

let music,
  combat,
  combatModule,
  loadingMusic = !1

let playback, clipLoad

function canPlay() {
  return !muted && !paused && !over && !waiting && !document.hidden
}

function combatMixer() {
  if (canPlay() && 'running' === audio?.state) {
    !combat &&
      combatModule &&
      (combat = new combatModule.CombatAudio(audio, null, (amount, duration) => music?.duck(amount, duration)))
    return combat
  }
}

function audioSession() {
  const controller = new AbortController()
  return {
    signal: controller.signal,
    abort() {
      controller.abort()
    },
  }
}

function stopAudio() {
  playback?.abort()
  playback = clipLoad = null
  combat?.voices.size && combat.stop()
  music?.leave()
}

function soundtrack() {
  if (!canPlay() || 'running' !== audio?.state) {
    playback && stopAudio()
    return
  }
  playback ??= audioSession()
  const mix = combatMixer()
  if (mix && !mix.clips.parade && !clipLoad) {
    const load = (clipLoad = combatModule.loadClips(audio, playback))
    load.then((clips) => {
      load === clipLoad && (mix.clips = clips)
    })
  }
  if (music) {
    music.update(audio, null, themes[theme].score ?? theme, playback)
  } else if (!loadingMusic) {
    loadingMusic = !0
    import('./music.js')
      .then(({ Music }) => {
        music = new Music()
      })
      .catch(() => {})
  }
}

const blink = $('blink')

const controls = [$('stick'), $('attack'), $('energy'), blink]

const ammo = [...$('ammo').children]

const pads = thumbPads((cancel) => {
  sound(cancel ? 342 : 541, 0.066, 0.02, cancel ? 174 : 788)
})

let wide = innerWidth > innerHeight

function resize() {
  const landscape = innerWidth > innerHeight
  if (g && landscape !== wide) {
    null != press?.x && endAction(!0)
    if (joy) {
      joy = null
      pads.home()
      keyboard()
    }
  }
  wide = landscape
  let { top, bottom, right } = safe
  for (let [l, n] of [
    ['t', top],
    ['b', bottom],
    ['r', right],
  ]) {
    document.documentElement.style.setProperty('--' + l, (n || 0) + 'px')
  }
  v.resize(innerWidth, innerHeight, devicePixelRatio, safe)
  g && draw()
}

function sound(hz, time = 0.095, gain = 0.035, finish = 0.5 * hz, kind = 'sine') {
  if (!audio || 'running' !== audio.state || muted || document.hidden) {
    return
  }
  let n = audio.currentTime,
    o = audio.createOscillator(),
    vol = audio.createGain()
  o.type = kind
  o.frequency.value = hz
  o.frequency.exponentialRampToValueAtTime(finish, n + time)
  vol.gain.value = gain
  vol.gain.exponentialRampToValueAtTime(0.0001, n + time)
  o.connect(vol).connect(audio.destination)
  o.start(n)
  o.stop(n + time)
}

function chime(notes, gap, gain) {
  if (audio && 'running' === audio.state && !muted && !document.hidden) {
    for (let i = 0; i < notes.length; i++) {
      let start = audio.currentTime + i * gap,
        o = audio.createOscillator(),
        v = audio.createGain()
      o.frequency.value = notes[i]
      o.type = 'sine'
      v.gain.setValueAtTime(0.0001, start)
      v.gain.exponentialRampToValueAtTime(gain, start + 0.013)
      v.gain.exponentialRampToValueAtTime(0.0001, start + 0.395)
      o.connect(v).connect(audio.destination)
      o.start(start)
      o.stop(start + 0.401)
    }
  }
}

function unlock() {
  const Context = window.AudioContext || window.webkitAudioContext
  if (Context && !document.hidden && !muted) {
    try {
      audio ??= new Context()
      'running' !== audio.state && audio.resume().catch(() => {})
    } catch {}
  }
}

function buzz(kind) {}

function showText(s, time = 1) {
  notice = s
  hideAt = clock + time
}

const phases = [12, 30, 36, 51, 56, 68, 76, 80]

function update() {
  let a = g.me,
    t = g.t,
    n = g.count ?? g.alive.length,
    ready = a.energy >= 100
  $('alive').textContent = n
  let phase = phases.findIndex((x) => x > t),
    target = phases[phase] || 80,
    down = [30, 51, 68, 76].includes(target),
    risk = rad(a) > g.r
  $('zone').textContent = risk
    ? tr('run')
    : tr('clock', {
        phase: tr(t >= 68 ? 'final' : down ? 'closing' : 'soon'),
        seconds: Math.ceil(target - t),
      })
  $('safe').dataset.risk = +risk
  $('safe').dataset.duel = +(2 === n)
  let from = phases[phase - 1] || 0
  $('safe').dataset.near = +(risk || target - t <= 3)
  $('bar').style.transform = 'scaleX(' + cap((target - t) / (target - from)) + ')'
  const showRetry = retryHint && clock < retryUntil && !0
  $('returnMatch').hidden = !showRetry
  showRetry && ($('returnMatch').textContent = retryHint())
  $('kill').textContent = clock < hideAt ? notice() : (!showRetry && a.inCotton, '')
  $('hint').hidden = !waiting && clock > delay && !a.inCotton
  $('hint').dataset.demo = 0
  $('hint').classList.toggle('intro', waiting && !0)
  $('hint').textContent =
    waiting && matchMedia('(pointer:fine)').matches
      ? document.documentElement.lang.startsWith('zh')
        ? 'WASD 移动 · J 蓄力 · F 闪现 · 空格大招'
        : 'WASD move · J charge · F blink · Space ult'
      : tr(
          a.inCotton
            ? a.hide
              ? g.alive.some((e) => e !== a && g.visible(e, a))
                ? 'seen'
                : 'hidden'
              : 'hide'
            : 'hint',
        )
  $('hint').dataset.floss = +a.inCotton
  blink.hidden = !1
  if (!blink.hidden) {
    const left = Math.max(0, (a.blinkAt ?? 0) - g.frame)
    blink.classList.toggle('cooling', left > 0)
    blink.style.setProperty('--e', 100 * (1 - left / BLINK_FRAMES) + '%')
    const label = left ? String(Math.ceil(left / 60)) : tr('blink')
    $('blinkTime').textContent !== label && ($('blinkTime').textContent = label)
  }
  const power = g.power(),
    active = ready && a.until <= t
  $('energy').classList.toggle('full', active)
  $('energy').style.setProperty('--e', a.energy + '%')
  $('num').textContent = active ? tr('super') : ready ? '…' : Math.floor(a.energy) + '%'
  $('attack').classList.toggle('full', power >= 0.999)
  $('attack').classList.toggle('rest', a.ammo < 0.999999 || a.shotAt > t)
  $('attack').style.setProperty('--e', 100 * power + '%')
  $('attack').classList.toggle('down', !!a.hold)
  $('energy').classList.toggle('down', !!a.preview)
  for (let i = 0; i < 3; i++) {
    ammo[i].style.setProperty('--fill', 100 * cap(a.ammo - i) + '%')
  }
  $('knob').style.transform = 'translate(' + 100 * a.dx * 0.68 + '%,' + 100 * a.dy * 0.68 + '%)'
}

function draw() {
  v.render(g, clock, !1)
  update()
}

function clear(keepKeys = !1) {
  combat?.stop()
  keepKeys || keys.clear()
  pads.home()
  pads.end()
  joy = press = null
  moveUntil = 0
  if (g) {
    g.move(0, 0)
    g.cancel()
    g.me.queue = []
  }
}

function respawn() {
  g.rebornAt = clock
  chime([659, 988, 1319], 0.072, 0.034)
}

function newGame(seed, auto = !1, hero = 0, retry = !1, repeat = null) {
  const drag = retry && joy?.drag ? joy : null
  ledger.close(auto ? 'exit' : 'restart')
  retryHint = null
  clear(retry)
  demoStart = performance.now()
  g = new Game(seed ?? crypto.getRandomValues(new Uint32Array(1))[0], auto, hero)
  const requested = theme < 0 ? themes.findIndex((t) => t.trail === params.get('district')) : -1
  const first = theme < 0 && requested < 0
  g.postcard = !(!first && !repeat?.postcard)
  g.postcard && welcome(g)
  const pinned = repeat?.theme ?? (first ? 0 : requested)
  theme = themes[pinned] ? pinned : chooseTheme(theme)
  g.theme = theme
  placeTrail(g, themes[theme].trail)
  $('district').textContent = tr('district' + theme)
  document.documentElement.style.setProperty('--sugar', themes[theme].sugar)
  $('seal').setAttribute('d', seal[g.me.id])
  viaDemo = paused = over = !1
  clock = acc = delay = hideAt = 0
  lastAlive = 8
  grace = !retry || drag || keys.size ? 0 : 2.2
  retry && (drag || keys.size) && ledger.begin(g, !1)
  $('choices').open = !1
  for (const el of controls) {
    el.hidden = !1
  }
  $('pause').hidden = !1
  $('veil').hidden = !0
  localizeHero(g.me.id)
  if (drag) {
    joy = drag
    $('stick').classList.add('held')
    joy.active = 0
    steer(joy.tx, joy.ty)
  } else {
    keys.size && keyboard()
  }
  retry && respawn()
  draw()
  syncFrameLoop()
}

function finishRound() {
  const a = g.me
  a.rank
  over = !0
  best = ledger.finish(g, best, post)
  history.push({
    seed: g.seed,
    rank: a.rank,
    ko: g.personalKOs,
    t: g.t,
    theme: g.theme,
    hero: a.id,
    by: a.lastTime === g.t ? a.last?.id : 0,
    postcard: g.postcard,
  })
  history.length > 20 && history.shift()
  if (1 === a.rank) {
    draw()
    modal(!0)
    chime([523, 659, 784, 1047], 0.111, 0.055)
    return
  }
  newGame(void 0, !1, 0, !0)
  const previous = history.at(-1)
  retryHint = () => {
    const rank = tr('place', {
      rank: previous.rank,
    })
    const name = previous.by
      ? hero(previous.by)
      : document.documentElement.lang.startsWith('zh')
        ? '糖霜'
        : 'Frost'
    return document.documentElement.lang.startsWith('zh')
      ? '上局' + rank + ' · 击败 ' + previous.ko + ' · 败给' + name + ' · 重试上局'
      : rank + ' · ' + previous.ko + ' KO · Out by ' + name + ' · Retry'
  }
  retryUntil = clock + 4.2
}

function localizeHero(id) {
  blink.ariaLabel = tr('blinkHelp')
  $('name').textContent = hero(id) + '  ·  ' + hero(id, 'role')
  $('attack').ariaLabel = tr('attack', {
    tap: hero(id, 'tap'),
    charge: hero(id, 'hold'),
  })
  $('energy').ariaLabel = tr('special', {
    skill: hero(id, 'super'),
  })
}

function sheetText(ended) {
  const id = g.me.id
  $('rank').textContent = tr(ended ? 'win' : 'district' + theme)
  $('medal').textContent = tr('title') + (ended ? ' / ' + hero(id) : '')
  $('desc').textContent = tr(ended ? 'held' : 'aim')
  $('help').replaceChildren(
    ...['tap', 'hold', 'super'].map((kind) => {
      const row = document.createElement('p'),
        label = document.createElement('b')
      label.textContent = tr(kind) + ' · ' + hero(id, kind)
      row.append(label, ' ' + hero(id, kind + 'Text'))
      return row
    }),
  )
  $('next').textContent = tr(ended ? 'again' : 'resume')
  $('sound').textContent = tr(muted ? 'unmute' : 'mute')
  $('replay').textContent = tr('reset')
  $('repeat').hidden = $('choices').hidden = ended
  $('rematch').hidden = ended || !history.length || 1 === history.at(-1)?.rank
  if (!ended) {
    const zh = document.documentElement.lang.startsWith('zh')
    $('repeat').textContent = zh ? '重开当前局 · ' + hero(id) : 'Restart · ' + hero(id)
    const previous = history.at(-1)
    if (previous) {
      const who = previous.by ? hero(previous.by) : zh ? '糖霜' : 'Frost'
      $('rematch').textContent =
        (zh ? '重试上局 · ' : 'Replay · ') +
        hero(previous.hero) +
        ' · ' +
        tr('place', {
          rank: previous.rank,
        }) +
        (zh ? ' · 败给' : ' · vs ') +
        who
    }
    $('choose').textContent = $('rematch').hidden
      ? zh
        ? '换英雄开新局'
        : 'New round with a hero'
      : zh
        ? '重试上局 · ' + hero(previous.hero) + ' / 换英雄'
        : 'Retry ' + hero(previous.hero) + ' / Pick hero'
    $('choices').open = !1
    matchMedia('(pointer:fine)').matches &&
      ($('desc').textContent = zh
        ? 'WASD 移动 · J 蓄力 · F 闪现 · 空格大招'
        : 'WASD move · Hold J · F blink · Space ult')
    $('castList').replaceChildren(
      ...H.map((h) => {
        const b = document.createElement('button')
        const art = document.createElement('span')
        art.style.backgroundPosition = 12.5 * (h.id - 1) + '% center'
        b.append(art, hero(h.id))
        if (ledger.marks[h.id]) {
          const ribbon = document.createElement('small')
          ribbon.textContent = tr('place', {
            rank: ledger.marks[h.id],
          })
          ribbon.className = 1 === ledger.marks[h.id] ? 'golden' : 'record'
          b.append(ribbon)
        }
        b.onclick = () => {
          newGame(void 0, !1, h.id)
          beginPlay()
        }
        return b
      }),
    )
  }
}

let sheetPress = null

const menuTarget = (e) => e.target.closest?.('button,summary')

$('sheet').addEventListener(
  'pointerdown',
  (e) => {
    sheetPress = menuTarget(e)
  },
  !0,
)

$('sheet').addEventListener(
  'pointercancel',
  () => {
    sheetPress = null
  },
  !0,
)

$('sheet').addEventListener(
  'click',
  (e) => {
    const from = sheetPress
    sheetPress = null
    if (e.detail && menuTarget(e) !== from) {
      e.stopImmediatePropagation()
      e.preventDefault()
    }
  },
  !0,
)

function modal(ended) {
  sheetPress = null
  clear()
  paused = !ended
  over = ended
  stopAudio()
  let a = g.me
  $('veil').hidden = !1
  sheetText(ended)
  $('sheet').classList.toggle('champion', ended)
  $('stats').hidden = !ended
  $('kos').textContent = g.personalKOs
  $('time').textContent = g.t.toFixed(1)
  $('cores').textContent = a.cores
  $('name').hidden = $('help').hidden = ended
  $('sound').hidden = !(window.AudioContext || window.webkitAudioContext)
  $('replay').hidden = ended
  $('splash').hidden = !ended
  $('street').hidden = ended
  ended ? showPoster(a.id) : streetMap($('street'), g)
  $('sheet').scrollTop = 0
  syncFrameLoop()
}

function resume() {
  paused = !1
  $('veil').hidden = !0
  last = performance.now()
  unlock()
  syncFrameLoop()
}

const area = $('arena')

function beginPlay() {
  ledger.begin(g, viaDemo)
  grace = 0
  if (waiting) {
    waiting = !1
    last = performance.now()
    delay = clock + 2.6
  }
  unlock()
}

function circle(id, x, y) {
  const r = $(id).getBoundingClientRect(),
    cx = r.left + r.width / 2,
    cy = r.top + r.height / 2
  return {
    x: cx,
    y: cy,
    inside: len(x - cx, y - cy) <= r.width / 2 + 8,
  }
}

function control(x, y) {
  return !blink.hidden && circle('blink', x, y).inside
    ? 'blink'
    : circle('energy', x, y).inside
      ? 'super'
      : circle('attack', x, y).inside
        ? 'basic'
        : x < (innerWidth - safe.right) / 2
          ? 'move'
          : 'basic'
}

function startAction(kind, id, x, y) {
  if (press) {
    return
  }
  const a = g.me
  if ('super' === kind) {
    if (a.energy < 100 || a.until > g.t) {
      const button = $('energy')
      button.animate?.(
        [
          {
            transform: 'translateX(-3px)',
          },
          {
            transform: 'translateX(4px)',
          },
          {
            transform: 'translateX(-2px)',
          },
          {
            transform: 'translateX(0)',
          },
        ],
        {
          duration: 166,
        },
      )
      const missing = Math.ceil(100 - a.energy)
      showText(
        () =>
          missing > 0
            ? tr('need', {
                n: missing,
              })
            : tr('active'),
        0.75,
      )
      sound(190)
      return
    }
    a.preview = {
      aim: null,
    }
  } else {
    g.begin()
  }
  press = {
    kind,
    id,
    x,
    y,
    wide: innerWidth > innerHeight,
    when: performance.now(),
  }
  pads.aimStart(press)
}

function charge() {
  if (!press || press.cancel || 'basic' !== press.kind || !g.me.hold) {
    return
  }
  const h = g.me.hold
  h.start = Math.min(h.start, g.t - (performance.now() - press.when) / 1000)
  const mix = combatMixer(),
    power = g.power()
  mix?.charge(g.me.id, power)
  if (!press.full && power >= 0.999) {
    press.full = !0
    mix ? mix.ready(g.me.id) : chime([784, 1047], 0.05, 0.025)
  }
}

function aim(x, y) {
  const direction = pads.aimMove(press, x, y)
  const target = 'super' === press.kind ? g.me.preview : g.me.hold
  if (target) {
    target.aim = direction
    target.cancel = press.cancel
  }
}

function endAction(cancel = !1) {
  cancel = cancel || !!press.cancel
  pads.end(cancel)
  const a = g.me
  if ('super' === press.kind) {
    !cancel && a.preview && g.tap(a, a.preview.aim)
    a.preview = null
  } else if (!cancel && a.hold) {
    charge()
    g.release(a.hold.aim)
  } else {
    a.hold = null
  }
  combat?.charge(a.id, 0)
  press = null
}

function useBlink() {
  if (!blink.hidden) {
    beginPlay()
    if ((g.me.blinkAt ?? 0) > g.frame) {
      blink.animate?.(
        [
          {
            transform: 'scale(.91)',
          },
          {
            transform: 'scale(1)',
          },
        ],
        {
          duration: 150,
        },
      )
    } else if (g.blink()) {
      blinkFeedback()
      draw()
    } else {
      showText(() => tr('blocked'), 0.55)
    }
  }
}

function blinkFeedback() {
  sound(540, 0.14, 0.04, 1520, 'sine')
  blink.animate?.(
    [
      {
        transform: 'scale(.83)',
      },
      {
        transform: 'scale(1.09)',
      },
      {
        transform: 'scale(1)',
      },
    ],
    {
      duration: 226,
    },
  )
}

function startPointer(e) {
  if (paused || over || 0 !== e.button) {
    return
  }
  const x = e.clientX,
    y = e.clientY,
    kind = control(x, y),
    id = e.pointerId
  if ('blink' !== kind) {
    if (!('move' === kind ? joy : press)) {
      area.setPointerCapture(id)
      beginPlay()
      if ('move' === kind) {
        joy = pads.moveStart(x, y, id)
        steer(x, y)
      } else {
        startAction(kind, id, x, y)
      }
    }
  } else {
    useBlink()
  }
}

for (const el of [area, ...controls]) {
  el.oncontextmenu = (e) => e.preventDefault()
  el.onpointerdown = startPointer
}

addEventListener(
  'pointermove',
  (e) => {
    joy?.id === e.pointerId && steer(e.clientX, e.clientY)
    press?.id === e.pointerId && aim(e.clientX, e.clientY)
  },
  !0,
)

function steer(px, py) {
  const axes = pads.steer(joy, px, py)
  if (axes) {
    joy.drag = !0
    moveUntil = 0
    joy.tx = px
    joy.ty = py
    g.move(...axes)
    clock - (joy.active || 0) > 0.45 && (joy.active = clock)
  }
}

for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  addEventListener(
    event,
    (e) => {
      if (joy?.id === e.pointerId) {
        joy = null
        pads.home()
        keyboard()
      }
      if (press?.id === e.pointerId) {
        const cancel = 'pointerup' !== e.type || press.wide !== innerWidth > innerHeight
        cancel || aim(e.clientX, e.clientY)
        endAction(cancel)
      }
    },
    !0,
  )
}

$('pause').onclick = () => {
  over || modal(!1)
}

$('next').onclick = () => {
  over ? newGame() : resume()
}

$('replay').onclick = () => newGame()

$('choices').ontoggle = () => {
  const box = $('sheet')
  $('choices').open ? (box.scrollTop = box.scrollHeight) : (box.scrollTop = 0)
}

$('returnMatch').onclick = $('rematch').onclick = () => {
  const previous = history.at(-1)
  if (previous) {
    newGame(previous.seed, !1, previous.hero, !1, previous)
    beginPlay()
  }
}

$('repeat').onclick = () => {
  const old = g
  newGame(old.seed, !1, old.me.id, !1, {
    postcard: old.postcard,
    theme: old.theme,
  })
  beginPlay()
}

$('sound').onclick = () => {
  muted = !muted
  unlock()
  sound(550, 0.15)
  $('sound').textContent = tr(muted ? 'unmute' : 'mute')
}

let keys = new Set()

addEventListener('keydown', (e) => {
  if ('Escape' === e.code && press) {
    endAction(!0)
    e.preventDefault()
  } else if (!e.repeat && ((!over && !paused) || !menuTarget(e) || !['Space', 'Enter'].includes(e.code))) {
    ;('Space' !== e.code && 'Enter' !== e.code) || e.preventDefault()
    if ('Escape' !== e.code || over) {
      if ('Enter' === e.code && over) {
        newGame()
      } else if (!paused && !over) {
        if ('KeyF' !== e.code) {
          if (['KeyJ', 'KeyK', 'Space'].includes(e.code)) {
            beginPlay()
            startAction('KeyJ' === e.code ? 'basic' : 'super', e.code)
          } else if (/^(Arrow|Key[WASD])/.test(e.code)) {
            beginPlay()
            keys.add(e.code)
            keyboard()
          }
        } else {
          e.preventDefault()
          useBlink()
        }
      }
    } else {
      paused ? resume() : modal(!1)
    }
  }
})

addEventListener('keyup', (e) => {
  keys.delete(e.code) && keyboard()
  press?.id === e.code && endAction()
})

function keyboard() {
  if (joy?.drag) {
    return
  }
  moveUntil = 0
  let x = +(keys.has('KeyD') || keys.has('ArrowRight')) - +(keys.has('KeyA') || keys.has('ArrowLeft')),
    y = +(keys.has('KeyS') || keys.has('ArrowDown')) - +(keys.has('KeyW') || keys.has('ArrowUp')),
    d = len(x, y) || 1
  g.move(x / d, y / d)
}

addEventListener('pagehide', stopAudio)

document.addEventListener('visibilitychange', () => {
  keys.clear()
  clear()
  last = performance.now()
  if (document.hidden) {
    soundtrack()
    audio?.suspend()
    over || modal(!1)
  } else {
    unlock()
  }
  syncFrameLoop()
})

addEventListener('pagehide', () => {
  if (rafId) {
    cancelAnimationFrame(rafId)
    rafId = 0
  }
})

addEventListener('pageshow', syncFrameLoop)

addEventListener('blur', () => {
  keys.clear()
  clear()
})

function sim() {
  let e = g.me.energy
  ledger.started || (!joy?.drag && !keys.size) || ledger.begin(g, viaDemo)
  if (moveUntil && g.t >= moveUntil) {
    g.move(0, 0)
    moveUntil = 0
  }
  g.step()
  g.frame % 60 === 0 && rad(g.me) > g.r && sound(208, 0.21, 0.07, 95, 'triangle')
  if (g.me.energy >= 100 && e < 100) {
    combatMixer() ? combat.sound('ready', 0.33) : chime([659, 880, 1047], 0.076, 0.035)
    showText(() =>
      tr('ready', {
        skill: hero(g.me.id, 'super'),
      }),
    )
  }
  if (g.alive.length < lastAlive) {
    let o = g.elims.at(-1)
    if (2 === g.alive.length) {
      showText(() => tr('duel'), 1.24)
      sound(575, 0.28, 0.048, 852)
    } else {
      o?.by === g.me.id &&
        ledger.started &&
        g.personalKO(g.people.find((b) => b.id === o.id)) &&
        showText(
          () =>
            tr('beat', {
              hero: hero(o.id),
            }),
          0.96,
        )
    }
    lastAlive = g.alive.length
  }
  const mix = combatMixer()
  for (let f of g.fx) {
    if (f.time === g.t) {
      mix?.play(f, g)
      if (f.a !== g.me) {
        continue
      }
      if (!mix && 'shoot' === f.type) {
        let i = g.me.id
        sound(
          [0, 540, 120, 960, 379, 740, 619, 437, 1050][i],
          [0, 0.14, 0.17, 0.23, 0.21, 0.11, 0.15, 0.14, 0.36][i],
          0.034,
          [0, 95, 41, 720, 710, 196, 281, 335, 820][i],
          i % 2 ? 'sine' : 'triangle',
        )
      }
      'super' === f.type && (hideAt = 0)
      if ('hit' === f.type) {
        mix || sound(134, 0.16, 0.034, 46)
        buzz()
      }
      if (!mix && 'super' === f.type) {
        let key = [0, 392, 196, 587, 440, 494, 659, 330, 784][g.me.id]
        sound(0.5 * key, 0.22, 0.053, 1.63 * key, 'triangle')
        chime([key, 1.5 * key, 2 * key], 0.084, 0.035)
      }
      ;('core' !== f.type && 'well' !== f.type) ||
        chime('core' === f.type ? [784, 1175] : [587, 784], 0.059, 0.04)
      'reject' === f.type && showText(() => tr('blocked'), 0.7)
      'dry' === f.type && showText(() => tr('empty'), 0.5)
    }
  }
  g.done && finishRound()
}

let activated = !1

function activate() {
  activated = !0
  import('./combat-audio.js')
    .then((m) => {
      combatModule = m
    })
    .catch(() => {})
  v.activate()
  v.upgrade(null)
}

var rafId = 0,
  inFrame = !1,
  loopReady = !1

function shouldRun() {
  return loopReady && !paused && !over && !document.hidden
}

function syncFrameLoop() {
  if (!inFrame) {
    if (shouldRun()) {
      if (!rafId) {
        last = performance.now()
        rafId = requestAnimationFrame(frame)
      }
    } else {
      if (rafId) {
        cancelAnimationFrame(rafId)
        rafId = 0
      }
      loopReady && soundtrack()
    }
  }
}

function frame(now) {
  rafId = 0
  inFrame = !0
  try {
    let delta = Math.max(0, Math.min(0.066, (now - last) / 1000))
    last = now
    if (!paused && !over && !document.hidden) {
      activated || activate()
      clock += delta
      charge()
      !waiting && clock >= grace && (acc += delta)
      while (acc >= dt && !over) {
        acc -= dt
        sim()
      }
      draw()
    }
    soundtrack()
  } finally {
    inFrame = !1
    !rafId && shouldRun() && (rafId = requestAnimationFrame(frame))
  }
}

try {
  v = view($('world'), $('paper'), $('fx'), low)
  const pick = +params.get('pick')
  const selected = Number.isInteger(pick) && pick >= 1 && pick <= 8 ? pick : 0
  resize()
  newGame(void 0, !1, selected || 5)
  observeLanguage(function refreshText() {
    for (const [id, key] of Object.entries({
      aliveLabel: 'alive',
      koLabel: 'ko',
      timeLabel: 'time',
      coreLabel: 'cores',
    })) {
      $(id).textContent = tr(key)
    }
    $('pause').ariaLabel = tr('pause')
    $('stick').ariaLabel = tr('move')
    $('street').ariaLabel = tr('map')
    $('district').textContent = tr('district' + theme)
    localizeHero(g.me.id)
    $('veil').hidden || sheetText(over)
    draw()
  })
  addEventListener('resize', resize)
  addEventListener(
    'load',
    () => {
      loopReady = !0
      syncFrameLoop()
    },
    {
      once: !0,
    },
  )
} catch (err) {
  $('hint').textContent = tr('error')
  throw err
}
