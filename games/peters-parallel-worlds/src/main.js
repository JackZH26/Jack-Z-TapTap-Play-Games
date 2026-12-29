import { interlude, interactionPoint, friends } from './encounters'
import {
  undertow,
  director,
  startJourney,
  score,
  medals,
  interactive,
  gatePosition,
  school,
  orb,
  seaGoal,
  clamp,
} from './journey'
import { labels, lang, names, chapter, route, lane, fish, cues } from './guidance'
import { readSave, persist } from './journal.js'
import { station } from './station'
import { soundtrack } from './audio'

const $ = (id) => document.getElementById(id)
const place = (el, p, extra = '') =>
  (el.style.transform = 'translate3d(' + p.x + 'px,' + p.y + 'px,0) translate(-50%,-50%) ' + extra)
const limit = (x, a, b) => Math.max(a, Math.min(b, x))
const lerp = (a, b, t) => a + (b - a) * t
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
const beads = Array.from(document.querySelectorAll('.bead'))
const pass = $('pass'),
  gate = $('gate'),
  ink = $('ink'),
  world = $('world'),
  app = $('app')
const g = ink.getContext('2d')
const sound = soundtrack()
let book = readSave()
function normalizeBook() {
  if (![0, 1, 2].includes(book.tide)) book.tide = 0
  if (!Array.isArray(book.universes)) book.universes = []
  book.universes = [...new Set(book.universes.filter((i) => Number.isInteger(i) && i >= 0 && i < 8))]
  if (!Array.isArray(book.logbook)) book.logbook = [0, 0, 0]
  if (!Array.isArray(book.records)) book.records = [0, 0, 0]
}
normalizeBook()
const state = {
  journey: null,
  t: 0,
  clock: 0,
  progress: 0,
  pan: 0,
  tilt: 0,
  flash: 0,
  ending: -1,
  view: 0,
  reach: 0,
  hits: 0,
  route: 0,
}
const quiet = matchMedia('(prefers-reduced-motion:reduce)').matches
state.quiet = quiet
const routes = ['百年', '落日', '极光', '暮樱']
const colors = ['#ffdd99', '#ffc781', '#a5ffec', '#ffbce8']
function held() {
  return routes.slice(1).filter((_, i) => (book.tickets || 0) & (1 << i)).length
}
let active = null,
  holding = false,
  paused = false,
  scene,
  ready = false,
  inspecting = false
let ringTop = 0,
  ringRight = 0
let width, height, base, tall, red, home, goal, spots, paperWidth
let collected = 0,
  continuous = 0,
  perfect = false,
  showMessage = 0
let armedTap = false,
  clockStarted = false,
  previewFrom = 0
// Once the first full ticket has been collected, the next three marks drift.
// A second finger can stop the marks without releasing the ticket.
let pin = null,
  shift = false,
  drift = 0
function windy() {
  return book.best === 3 && !quiet && state.progress === 1 && state.ending < 0
}
function locked() {
  return pin !== null || shift
}
let viewTime = 0,
  delivered = false,
  previous = 0,
  panTo = 0,
  tiltTo = 0,
  flight = null
const sparks = [],
  trail = []
const realRun = () => {
  if (!book.trip) {
    book.trip = uuid()
    event('enter', 0)
  }
}
const uuid = () =>
  crypto.randomUUID?.() || Date.now().toString(36) + '-' + Math.random().toString(36).slice(2)
const session = uuid()
let retryDown = false,
  fromTicket = false
let attempt = book.stop?.attempt || uuid(),
  previousFail = book.stop?.previousFail,
  lastCheckpoint = 0
const flow = director({ sound, save: checkpoint, finish: result, notify })
function notify(kind, value) {
  if (kind === 'fail') retryDown = false
  if (kind === 'pass') keyboard = null
  if (kind === 'enter') keyboard = null
  if (kind === 'choice' || kind === 'pass') navigator.vibrate?.(10)
  event(kind, value)
}
function save() {
  persist(book)
}
function event(kind, value) {
  const c = kind === 'pass' && value === 'eclipse' ? 0 : state.journey?.c || 0
  if (kind === 'enter' || kind === 'retry') attempt = uuid()
  const data = {
    id: uuid(),
    session,
    run: book.trip,
    attempt,
    chapter: c + 1,
    kind,
    value,
    seq: (book.seq = (book.seq || 0) + 1),
    marks: state.hits,
    ms: Math.round(state.t * 1000),
    at: Date.now(),
    version: 'parallel-16',
    mode: state.journey?.tide ?? book.tide,
    seed: 3031,
  }
  if (kind === 'retry' && previousFail) data.previous = previousFail
  if (kind === 'fail') previousFail = attempt
  book.recent = [...(Array.isArray(book.recent) ? book.recent : []).slice(-53), data]
  save()
}
function checkpoint() {
  if (!ready) return
  const { progress, clock, t, ending } = state
  book.stop =
    progress > 0
      ? {
          attempt,
          previousFail,
          progress,
          clock,
          t,
          collected,
          ending,
          perfect,
          route: state.route,
          drift,
          journey: state.journey,
        }
      : null
  save()
}
function recover() {
  const c = book.stop
  if (!c || ![c.progress, c.clock, c.t, c.collected, c.ending].every(Number.isFinite)) return
  state.progress = limit(c.progress, 0, 1)
  state.t = c.t
  state.clock = c.clock
  drift = Number.isFinite(c.drift) ? c.drift : 0
  collected = c.collected & 7
  perfect = !!c.perfect
  state.route = [1, 2, 3].includes(c.route) ? c.route : 0
  state.hits = beads.filter((_, i) => collected & (1 << i)).length
  if (c.ending >= 0) {
    if (
      c.journey &&
      [1, 2, 3, 4, 5, 6].includes(c.journey.c) &&
      [c.journey.st, c.journey.x, c.journey.y, c.journey.age, c.journey.angle].every(Number.isFinite)
    ) {
      state.ending = c.ending
      state.journey = {
        beats: 0,
        notes: 0,
        lights: 0,
        mirror: false,
        tuned: false,
        ...c.journey,
        hold: 0,
        spin: 0,
        link: false,
        tether: false,
      }
      if (c.journey.c === 3 && c.journey.fish >= 0 && !Number.isFinite(c.journey.caughtAt))
        state.journey.caughtAt = 0
      if (c.journey.c === 4 && c.journey.lights == null && c.journey.turn)
        Object.assign(state.journey, { tuned: true, lights: 2, litAt: -2 })
      if (state.journey.done) result()
    } else {
      // Original station-only tickets already counted their ride.
      state.ending = -1
      state.progress = 1
      book.trip = uuid()
    }
  }
  togglePause(true, true)
}
function mute(yes) {
  book.muted = yes
  $('sound').classList.toggle('muted', yes)
  $('sound').setAttribute('aria-label', yes ? lang('打开声音', 'Unmute') : lang('关闭声音', 'Mute'))
  sound.mute(yes)
  save()
}

$('sound').onclick = (e) => {
  mute(!book.muted)
  // Pointer users can immediately resume flying with Space. Preserve normal
  // tab/Enter activation and focus indication for keyboard navigation.
  if (e.detail > 0) e.currentTarget.blur()
}
$('retry').onclick = () => location.reload()

function resize(force = false) {
  const w = app.clientWidth,
    h = app.clientHeight
  if ((w === width && h === height && force !== true) || !w || !h) return
  width = w
  height = h
  base = Math.min(w, h)
  tall = w <= h * 1.28
  const dpr = Math.min(devicePixelRatio, 2, Math.sqrt(2025000 / (w * h)))
  ink.width = w * dpr
  ink.height = h * dpr
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  scene.resize(w, h)
  const nav = document.querySelector('nav').getBoundingClientRect()
  ringTop = nav.bottom + 9
  ringRight = nav.right - 6
  flow.resize(w, h)
  if (state.journey) {
    flow.cancel(state.journey, true)
    keyboard = null
  }
  const temp = pass.hidden
  pass.hidden = false
  paperWidth = pass.offsetWidth
  pass.hidden = temp
  trail.length = sparks.length = 0
  if (active) {
    active.prev = null
    if (active.pos) active.pos = { x: w * active.u, y: h * active.v }
  }
  if (state.ending >= 0) flight = null
  render()
}
function feedback(p, intensity = 1) {
  sparks.push({ x: p.x, y: p.y, age: 0, intensity })
  state.flash = Math.max(0.19 * intensity, state.flash)
}
function paintInk(dt) {
  g.clearRect(0, 0, width, height)
  const frozen = state.progress === 1 && state.ending < 0
  if (holding && !frozen && state.ending < 0) {
    // Keep the progress ring above the player's thumb.
    const start = -Math.PI / 2,
      r = Math.max(28, 0.082 * base)
    // Project the dial below the safe area, even before the eclipse has risen.
    const cx = limit(goal.x, r + 7, Math.max(r + 7, ringRight - r))
    const cy = limit(goal.y, ringTop + r, height - r - 8)
    g.save()
    g.translate(cx, cy)
    g.lineCap = 'round'
    for (const [span, colour, width] of [
      [1, '#0c193d99', 7],
      [state.progress, '#fff1b5', 4.5],
    ]) {
      g.beginPath()
      g.arc(0, 0, r, start, start + Math.PI * 2 * span)
      g.strokeStyle = colour
      g.lineWidth = width
      g.stroke()
    }
    g.restore()
  }
  if (showMessage > 0 && !holding && !frozen && state.ending < 0 && !quiet) {
    // Replay the full hold on a second, unoccluded outline after a short tap.
    const f = limit((2.5 - showMessage) / 2.11, 0, 1)
    const r = 0.251 * paperWidth
    g.save()
    g.lineWidth = 4
    g.lineCap = 'round'
    g.shadowBlur = 6
    g.shadowColor = '#ba5d0b'
    g.translate(home.x + 0.285 * paperWidth, home.y - 0.025 * paperWidth)
    g.strokeStyle = '#fff4cc'
    g.beginPath()
    g.arc(0, 0, r, -Math.PI * 0.5, Math.PI * (2 * f - 0.5))
    g.stroke()
    g.restore()
  }
  if (frozen) {
    g.save()
    g.lineWidth = 1.4
    g.strokeStyle = '#ffd89290'
    g.setLineDash([2, 6])
    g.lineDashOffset = -state.t * 15
    g.beginPath()
    g.moveTo(home.x, home.y)
    for (const [i, p] of spots.entries()) if (!(collected & (1 << i))) g.lineTo(p.x, p.y)
    g.lineTo(goal.x, goal.y)
    g.stroke()
    g.restore()
    // Only the idle forecast moves. No synthetic marks or movement of the real ticket.
    if (!active && !quiet && !paused) {
      const u = (((state.t - previewFrom) % 3.8) - 0.55) / 1.86
      if (u > 0 && u < 1) {
        const t = u * u * (3 - 2 * u)
        const x = lerp(home.x, goal.x, t) + Math.sin(t * Math.PI) * base * 0.073
        const y = lerp(home.y, goal.y, t)
        const r = limit(paperWidth * 0.117, 13, 23)
        g.save()
        g.globalAlpha = 0.85 * Math.min(1, u * 5, (1 - u) * 5)
        g.translate(x, y)
        g.rotate(-0.18 + 0.44 * t)
        g.fillStyle = '#ffe5a1'
        g.shadowBlur = 9
        g.shadowColor = '#f2ae3f'
        g.strokeStyle = '#603514'
        g.lineWidth = 1.3
        g.beginPath()
        g.roundRect(-r, -r * 0.51, r * 2, 1.02 * r, 2.1)
        g.fill()
        g.stroke()
        g.shadowBlur = 0
        g.fillStyle = '#bd4022'
        g.fillRect(-r + 1, -r * 0.51 + 1, r * 2 - 2, r * 0.16)
        g.fillRect(-0.8 * r, -0.13 * r, 0.81 * r, 0.15 * r)
        g.fillRect(-0.8 * r, 0.14 * r, 0.54 * r, 0.09 * r)
        g.strokeStyle = '#bd4022'
        g.beginPath()
        g.arc(0.56 * r, 0.06 * r, 0.27 * r, 0, Math.PI * 2)
        g.stroke()
        g.restore()
      }
    }
  }
  if (trail.length) {
    g.save()
    g.shadowBlur = 12
    g.shadowColor = '#ffb05e'
    for (let i = trail.length - 1; i >= 0; --i) {
      const p = trail[i]
      p.life -= dt
      if (p.life <= 0) {
        trail.splice(i, 1)
        continue
      }
      if (i > 0) {
        const prev = trail[i - 1]
        g.lineWidth = p.life * 15
        g.lineCap = 'round'
        g.strokeStyle = 'rgba(255,244,195,' + p.life * 2 + ')'
        g.beginPath()
        g.moveTo(prev.x, prev.y)
        g.lineTo(p.x, p.y)
        g.stroke()
      }
    }
    g.restore()
  }
  for (let i = sparks.length - 1; i >= 0; --i) {
    const p = sparks[i]
    p.age += dt * 1.34
    if (p.age >= 1) {
      sparks.splice(i, 1)
      continue
    }
    const r = (0.04 + Math.sqrt(p.age) * 0.105) * base * p.intensity
    g.save()
    g.translate(p.x, p.y)
    g.globalAlpha = 1 - p.age
    g.strokeStyle = '#fff5b3'
    g.lineWidth = 2.3 * (1 - p.age)
    g.beginPath()
    g.arc(0, 0, r, 0, Math.PI * 2)
    g.stroke()
    for (let j = 0; j < 18; j++) {
      g.rotate(0.349)
      const x = r * (0.55 + 0.6 * Math.abs(Math.cos(j * 31)))
      g.fillStyle = '#ffebad'
      g.fillRect(x, 0, 8 * (1 - p.age), 2)
    }
    g.restore()
  }
}
function hint(main, minor) {
  if ($('guide').textContent !== main) $('guide').textContent = main
  if ($('minor').textContent !== minor) $('minor').textContent = minor
}
function render(dt = 0) {
  const s = state,
    f = s.progress,
    end = s.ending >= 0
  // Keep the card within Peter's anatomical reach as the wide camera pulls back.
  const wideReach = limit((width / height - 1.35) / 0.72, 0, 1)
  home = {
    x: Math.min(width * (tall ? 0.634 : 0.612 - wideReach * 0.069), width - 0.61 * paperWidth),
    y: height * (tall ? 0.659 : 0.681),
  }
  // The same CSS coordinates drive the physical hand, visual ticket and hit area.
  const scaleAtRest = 1 - f * 0.09,
    angleAtRest = ((-10 + (quiet || f === 1 ? 0 : Math.sin(s.t * 1.43) * 1.9)) * Math.PI) / 180
  const hoverAtRest = quiet || f === 1 ? 0 : base * 0.007 * Math.sin(s.t * 2.3)
  const edge = paperWidth * 0.52 * scaleAtRest
  const drag = active?.role === 'drag' && !end
  const slip = drag ? gap(home, active.pos) / paperWidth : 0
  // Track the moving paper edge during handoff. The fingers uncurl before
  // the elbow leaves its target, so even short swipes show the release.
  const hand = s.grip?.hold ?? (end ? 0 : 1)
  const holdingEdge = end ? 0 : (1 - limit((slip - 0.19) * 2.15, 0, 1)) * (1 - s.view)
  const unwind = end ? 1 : limit((slip - 0.05) * 3.85, 0, 1)
  const contact = drag ? active.pos : home
  const angleEdge = drag ? (8 * (contact.x / width - 0.5) * Math.PI) / 180 : angleAtRest
  const offset = drag ? paperWidth * 0.63 * 0.51 : edge
  const x = (2 * (contact.x - offset * Math.cos(angleEdge))) / width - 1
  const y = 1 - (2 * (contact.y + hoverAtRest - offset * Math.sin(angleEdge))) / height
  const follow = drag ? 1 - Math.exp(-dt * 47) : 1
  s.grip = {
    x: lerp(s.grip?.x ?? x, x, follow),
    y: lerp(s.grip?.y ?? y, y, follow),
    zoom: f,
    release: lerp(s.grip?.release ?? unwind, unwind, 1 - Math.exp(-dt * 24)),
    hold: lerp(hand, holdingEdge, 1 - Math.exp(-dt * (holdingEdge < hand ? 13 : 17))),
  }
  const focus = scene.draw(s)
  const d = s.journey
  $('missed').hidden = !d?.failed
  $('play').classList.toggle('air', !!d)
  if (!d) chapter(0)
  else if (paused) chapter(d.c)
  if (d && d.st >= 0 && (d.c > 1 || d.st > 0.74)) {
    if (!scene.ready && d.c !== 6) {
      hint(scene.failed ? lang('轻触重试', 'Tap to retry') : lang('正在召回光线', 'Gathering light'), '')
      return
    }
    pass.hidden = gate.hidden = true
    for (const b of beads) b.hidden = true
    paintInk(dt)
    if (!paused) cues(g, width, height, d, hint)
    return
  }
  goal = { x: limit(focus.x, 48, width - 43), y: limit(focus.y, 58, height - 50) }
  const xy = (x, y) => ({ x: x * width, y: y * height })
  // A tablet and a foldable can put the first stamp over the mouth.
  // Anchor it below the collar and reserve the full vertical wind travel.
  const square = limit((width / height - 0.56) / 0.29, 0, 1)
  const first = xy(0.329 - 0.055 * square, 0.589 + 0.124 * square + (windy() ? 0.026 : 0))
  spots = tall
    ? [first, xy(0.552, 0.402), xy(0.841, 0.48)]
    : [xy(0.855, 0.667), xy(0.858, 0.427), xy(0.504, 0.445)]
  if (windy()) {
    if (!locked() && !paused) drift += dt * (held() > 1 ? 1.91 : 1.27)
    spots.forEach((spot, i) => {
      const theta = drift + i * 2.094
      spot.x += Math.sin(theta) * base * (tall ? 0.079 : 0.096)
      spot.y += Math.cos(theta) * base * (tall ? 0.049 : 0.072)
    })
  }
  // The entire pass is a forgiving hit target, including the animated stamp.
  let scale = scaleAtRest,
    angle = (angleAtRest * 180) / Math.PI
  red = home
  const frozen = f === 1 && !end
  if (frozen && active?.role === 'drag') {
    red = active.pos
    scale = 0.63
    angle = 8 * (red.x / width - 0.5)
  } else if (end) {
    const q = Math.min(1, s.ending / 0.72)
    red = { x: lerp((flight || home).x, goal.x, q), y: lerp((flight || home).y, goal.y, q) }
    scale = (1 - q) ** 2
    angle += q * 240
  }
  place(pass, red)
  const hover = hoverAtRest
  $('flight').style.transform = 'translateY(' + hover + 'px) rotate(' + angle + 'deg) scale(' + scale + ')'
  pass.hidden = !ready || (end && s.ending > 0.73)
  $('halo').hidden = frozen || end
  pass.classList.toggle('charging', holding)
  pass.classList.toggle('demonstrate', showMessage > 0 && !holding && !frozen && !end)
  pass.classList.toggle('teach', !holding && !frozen && !end && f < 0.03 && (s.t > 1 || showMessage > 0))
  const label = frozen
    ? lang('拖动车票到日蚀', 'Drag to the eclipse')
    : lang('按住车票或轻点红钟让时间静止', 'Hold ticket or tap the red clock to stop time')
  if (pass.getAttribute('aria-label') !== label) pass.setAttribute('aria-label', label)
  $('fill').style.strokeDasharray = f + ' 1'
  gate.hidden = !frozen
  place(gate, goal)
  beads.forEach((item, i) => {
    item.hidden = !frozen
    item.classList.toggle('taken', !!(collected & (1 << i)))
    place(item, spots[i])
  })
  if (end) {
    hint('', '')
  } else if (frozen) {
    const fix = navigator.maxTouchPoints ? '第二指按住可定住光点' : '按住 Shift 可定住光点'
    const lead = windy() && s.hits < 3 ? (locked() ? '光点已停住' : fix) : '把车票拖进日蚀'
    const tip = s.route
      ? routes[s.route] +
        '  ·  时刻印  ' +
        s.hits +
        ' / 3   ·   ' +
        (s.hits === 3 ? '送票启程' : '划过光点集印')
      : '划过光点集印，第一枚决定天色'
    hint(
      lang(
        lead,
        windy() && s.hits < 3
          ? locked()
            ? 'Lights held'
            : navigator.maxTouchPoints
              ? 'Hold with a second finger'
              : 'Hold Shift to pin lights'
          : 'Drag the ticket to the eclipse',
      ),
      lang(
        tip,
        s.route ? route(s.route) + '   /   ' + s.hits + ' of 3' : 'Trace the lights to choose your sky',
      ),
    )
  } else if (holding) {
    hint(
      clockStarted ? lang('时间正在静止', 'Time is slowing') : lang('继续按住', 'Keep holding'),
      lang('停时蓄力  ', 'Charging  ') + Math.floor(f * 100) + '%',
    )
  } else if (showMessage > 0) {
    hint(
      lang('再按久一点', 'Hold a little longer'),
      armedTap
        ? lang('也可以再点一次车票', 'Or tap the ticket again')
        : lang('松手会让时间继续流动', 'Release to let time flow'),
    )
  } else {
    hint(
      lang('按住车票，让时间静止', 'Hold the ticket to stop time'),
      lang(
        window.matchMedia('(pointer:coarse)').matches
          ? '也可轻点红钟   ·   滑动环顾'
          : '也可点红钟或按住空格   ·   拖动环顾',
        'Or tap the red clock   ·   Drag to look around',
      ),
    )
  }
  if (!d && !holding && f === 1 && !scene.ready) {
    hint(
      scene.failed
        ? lang('轻触日蚀重试', 'Tap the eclipse to retry')
        : lang('光线正在汇聚', 'Gathering light'),
      scene.failed ? lang('车票和时刻印已保留', 'Your ticket and seals are safe') : '',
    )
  }
  paintInk(dt)
}
function speed() {
  return (1 - state.progress) ** 2.45
}
function tick(now) {
  const dt = previous ? limit((now - previous) / 1000, 0, 0.1) : 0
  previous = now
  if (!paused) {
    state.t += dt
    showMessage = Math.max(0, showMessage - dt)
    const old = state.progress
    if (old < 1) {
      state.progress = limit(old + dt * (holding ? 1 / 2.42 : -0.64), 0, 1)
      if (state.progress === 1) {
        holding = clockStarted = armedTap = false
        previewFrom = state.t
        sound.note(523.25, 2.25, 0.25)
        sound.note(783.99, 2, 0.16, 0.29)
        feedback(goal, 1.53)
        if (active?.role === 'press') {
          active.role = 'drag'
          active.prev = { ...active.pos }
          continuous = 0
        }
        event('freeze')
        checkpoint()
      }
    }
    if (state.ending >= 0 && scene.ready) {
      state.ending += dt
      flow.tick(state.journey, dt)
      if (state.t - lastCheckpoint > 1.2 && !delivered) {
        lastCheckpoint = state.t
        checkpoint()
      }
    }
    state.clock += speed() * dt
    sound.update(state.clock, speed(), state.journey)
    state.pan = lerp(state.pan, panTo, 1 - Math.exp(-dt * 8))
    state.tilt = lerp(state.tilt, tiltTo, 1 - Math.exp(-dt * 8))
    const reach = active?.role === 'drag' ? limit((0.69 - active.pos.y / height) * 2.6, 0, 1) : 0
    state.reach = lerp(state.reach, reach, 1 - Math.exp(-dt * 11))
    state.flash *= Math.exp(-dt * 4)
    render(dt)
  } else if (inspecting) {
    viewTime += dt
    scene.draw({ ...state, t: viewTime })
  }
  requestAnimationFrame(tick)
}

function mark(i) {
  const bit = 1 << i
  continuous |= bit
  if (collected & bit) return
  if (!state.route) {
    state.route = i + 1
    event('choice', 'sky-' + state.route)
  }
  collected |= bit
  state.hits++
  feedback(spots[i], 1.1)
  sound.note([587.33, 659.25, 880][state.hits - 1], 1.6, 0.22)
  checkpoint()
}
function stamp(start) {
  if (!scene.ready) {
    if (scene.failed) scene.warm()
    return
  }
  if (state.progress < 1 || state.ending >= 0 || paused) return
  perfect = continuous === 7 && (active?.role === 'drag' || spaceTicket)
  flight = { ...start }
  state.ending = 0
  state.flash = 0.86
  feedback(goal, 2)
  state.journey = startJourney(state.route, state.hits, perfect, { x: goal.x / width, y: goal.y / height })
  const d = state.journey
  d.tide = book.tide || 0
  d.tx = clamp(goal.x / width, 0.24, 0.76)
  d.ty = clamp(goal.y / height, 0.25, 0.64)
  sound.cross(0)
  notify('pass', 'eclipse')
  notify('enter', 1)
  drop()
  checkpoint()
}
function week(at = Date.now()) {
  return Math.floor((at - 345600000) / 604800000) % 4
}
const tasks = () =>
  lang(
    ['一笔集印，从落日出发', '深海七环不失手', '绕远路拨星并精准停住', '连续三次完美共鸣'],
    ['Sunset in one stroke', 'Clear seven deep rings', 'Long arc, precise stop', 'Three perfect launches'],
  )
const tides = () => lang(['顺流', '逆潮', '风暴'], ['Drift', 'Counterflow', 'Tempest'])
function tideLimit() {
  return book.universes.length >= 3 ? 2 : book.universes.length ? 1 : 0
}
function tideLabel() {
  const b = $('tide'),
    n = tideLimit()
  b.hidden = !n
  b.disabled = !!book.trip
  const current = tides()[state.journey?.tide ?? book.tide]
  b.textContent = book.trip
    ? current + lang('   ·   下趟可换', '   ·   Change next trip')
    : lang('切换洋流', 'Current') + '   /   ' + current
}
$('tide').onclick = () => {
  if (!book.trip) {
    book.tide = (book.tide + 1) % (tideLimit() + 1)
    diary()
    save()
  }
}
function scorecard(d) {
  return [
    lang('本次共鸣  ', 'Your score  ') + score(d) + ' / 1000',
    lang('时刻印  ', 'Seals  ') + d.marks * 60 + '    ' + lang('一笔  ', 'Express  ') + (d.perfect ? 100 : 0),
    lang('深潜  ', 'Deep dive  ') + (d.path ? 100 : 0) + '    ' + lang('穿环基础  180', 'Base rings  180'),
    lang('漏环 ', 'Missed ') +
      d.misses +
      lang(' 次，扣 ', ' · Lost ') +
      Math.min(180, d.misses * 30) +
      lang(' 分，穿环实得 ', ' · Net ') +
      Math.max(0, 180 - d.misses * 30),
    lang('鱼群连击  ', 'Shoal chain  ') +
      (d.chain ? 100 : 0) +
      '    ' +
      lang('长弧  ', 'Long arc  ') +
      (d.reverse ? 70 : 0),
    lang('旅伴印  ', 'Companion seals  ') + friends(d).filter(Boolean).length + ' / 3',
    lang('双铃不错拍  ·  音珠一笔连  ·  亮星精准停', 'Clean bells  ·  One stroke  ·  Precise orbit'),
    lang('精准停星  ', 'Precision  ') +
      (d.precise ? 120 : 0) +
      '    ' +
      lang('完美合环  ', 'Perfect  ') +
      d.timing * 50,
    d.marks === 3
      ? lang('已收藏  ', 'Collected  ') + route(d.route)
      : lang('三印齐全才能收藏天色', 'Collect all three seals to keep a sky.'),
    '',
  ]
}
function updateAtlas() {
  const sky = state.journey?.tide ?? book.tide
  const pages = tasks().map(
    (txt, i) => i + 1 + '   ' + txt + (book.medals & (1 << i) ? '   /   ' + lang('已达成', 'won') : ''),
  )
  const routes = [0, 1].map(
    (k) =>
      lane(k) +
      '   ' +
      [0, 1, 2, 3].map((i) => (book.logbook[sky] & (1 << (4 * k + i)) ? '◆' : '◇') + fish(i)).join('  '),
  )
  const text = [
    ...(delivered ? scorecard(state.journey) : []),
    lang('旅伴印   /   历次收集', 'Companion seals  /  Collection'),
    ...[
      lang('咔嗒 · 两次敲钟都不错拍', 'Kata · Hit both bells without a miss'),
      lang('汐音 · 音珠一笔连入水晶', 'Siona · One stroke to the crystal'),
      lang('灯栗 · 精准停住第二颗星', 'Lumi · Land the second planet precisely'),
    ].map((s, i) => (book.friendMarks & (1 << i) ? '◆  ' : '◇  ') + s),
    '',
    lang('四周挑战', 'Four weekly goals'),
    ...pages,
    '',
    tides()[sky] + '   /   ' + lang('本流域最高 ', 'Best here ') + (book.records[sky] || 0),
    ...routes,
    lang('集满三枚时刻印回家，收藏首印天色', 'Fly home with three seals to collect your first sky.'),
    lang('每条洋流各有八条航线，实心为已飞过', 'Each current has eight routes. Filled marks are yours.'),
    lang('飞过三条不同航线，开启风暴', 'Discover three different routes to unlock Tempest.'),
    '',
    lang('一笔三印 280　深潜 100　无漏环 180', 'Three seals in one stroke 280 · Dive 100 · No misses 180'),
    lang(
      '连珠入球 100　反向长弧 70　精准停星 120',
      'Guide fish in one drag 100 · Long arc 70 · Accuracy 120',
    ),
    lang('完美合环各 50　共鸣上限 1000', 'Each perfect jump 50 · Maximum 1000'),
  ]
  $('weeks').textContent = text.join('\n')
  requestAnimationFrame(scrollGuide)
}
function scrollGuide() {
  const el = $('weeks')
  const more = el.scrollHeight > el.clientHeight + el.scrollTop + 3
  $('back').textContent =
    more && !el.hidden ? lang('返回   ·   上滑看更多', 'Back   ·   Scroll for more') : lang('返回', 'Back')
}
$('weeks').addEventListener('scroll', scrollGuide, { passive: true })
new ResizeObserver(scrollGuide).observe($('weeks'))
function diary() {
  tideLabel()
  updateAtlas()
  const focus = week()
  const marks = book.medals || 0
  const list = tasks().map((label, i) => ((marks >> i) & 1 ? '◆ ' : '◇ ') + label)
  $('agenda').textContent = lang('航图 · 本周', 'Atlas · This week') + '  /  ' + list[focus]
  $('agenda').title = list.join('   ·   ')
  $('best').textContent =
    lang('共鸣纪录 ', 'Best ') +
    (book.high || 0) +
    '    ·    ' +
    lang('航线 ', 'Routes ') +
    book.universes.length +
    '/8'
}
function result() {
  const d = state.journey
  delivered = true
  if (book.last !== book.trip && book.trip) {
    book.last = book.trip
    book.rides = (book.rides || 0) + 1
    book.best = Math.max(Number(book.best) || 0, state.hits)
    if (state.hits === 3) book.tickets = (book.tickets || 0) | (1 << (state.route - 1))
    if (perfect) book.express = true
    const id = 4 * d.path + d.fish
    if (!book.universes.includes(id)) {
      book.universes.push(id)
      if ([1, 3].includes(book.universes.length)) book.unlockedOn = book.trip
    }
    book.friendMarks = friends(d).reduce((n, v, i) => (v ? n | (1 << i) : n), book.friendMarks || 0)
    book.high = Math.max(score(d), book.high || 0)
    const mode = d.tide || 0
    book.records[mode] = Math.max(score(d), book.records[mode] || 0)
    book.logbook[mode] |= 1 << id
    book.medals = medals(d).reduce((n, b, i) => n | (b ? 1 << i : 0), book.medals || 0)
    sound.chime(0)
    event('settled', score(d))
    checkpoint()
  }
  const time = Math.floor(state.clock) + 17 * 3600 + 26 * 60 + 1
  $('clock').textContent = [Math.floor(time / 3600) % 24, Math.floor(time / 60) % 60, time % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(' : ')
  document.querySelector('.stub').style.setProperty('--stub', colors[state.route])
  document.querySelector('.print b').textContent = route(state.route) + lang('返程券', ' return')
  $('stamp').textContent = perfect
    ? lang('一笔特快', 'Express')
    : state.hits === 3
      ? lang('全印纪念', 'All stamps')
      : state.hits + ' / 3'
  $('journey').textContent =
    lane(d.path) + '   /   ' + fish(d.fish) + '   ·   ' + lang('共鸣 ', 'Score ') + score(d)
  $('record').textContent =
    lang('站台只过了一秒', 'Only one second has passed') +
    '   ·   ' +
    book.universes.length +
    '/8 ' +
    lang('航线', 'routes')
  const missing = Array.from({ length: 8 }, (_, i) => i).find((i) => !book.universes.includes(i))
  $('next').textContent =
    lang('下次试试', 'Next') +
    '   ' +
    (missing === undefined
      ? tasks()[medals(d).indexOf(false)]
      : lane(missing >> 2) + '  /  ' + fish(missing % 4))
  if (medals(d).every(Boolean)) $('next').textContent = lang('完美返程', 'Perfect return')
  if (book.unlockedOn === book.trip)
    $('next').textContent = lang('下一趟可在暂停中切换', 'Try via pause') + '   /   ' + tides()[tideLimit()]
  $('points').textContent = lang('查看共鸣明细', 'View score details')
  $('results').hidden = false
}
function point(e) {
  return { x: e.clientX, y: e.clientY }
}
function toSegment(p, a, b) {
  const x = b.x - a.x,
    y = b.y - a.y
  const t = limit(((p.x - a.x) * x + (p.y - a.y) * y) / (x * x + y * y || 1), 0, 1)
  return Math.hypot(a.x + t * x - p.x, a.y + t * y - p.y)
}
function startHold() {
  realRun()
  holding = true
  showMessage = 0
  state.progress = Math.max(0.044, state.progress)
  sound.note(392, 1.1)
  sound.note(196, 2.35, 0.19, 0.08)
  feedback(home, 0.78)
}
const norm = (e) => ({ x: e.clientX / width, y: e.clientY / height })
let keyboard = null,
  spaceTicket = false
function down(e) {
  if (ready && !paused && state.journey) {
    if (scene.failed) {
      scene.warm()
      return
    }
    const d = state.journey
    if (interactive(d) && e.button === 0 && scene.ready) {
      realRun()
      sound.unlock()
      e.preventDefault()
      app.setPointerCapture(e.pointerId)
      flow.down(d, e.pointerId, norm(e))
    }
    return
  }
  if (!ready || paused || state.ending >= 0 || e.button !== 0) return
  if (active) {
    if (!windy() || pin !== null || e.pointerType !== 'touch') return
    e.preventDefault()
    app.setPointerCapture(e.pointerId)
    if (active.role === 'pan' && e.target === pass) {
      pin = active.id
      active = null
    } else {
      pin = e.pointerId
      sound.note(329.63, 0.61)
      feedback(point(e), 0.66)
      return
    }
  }
  if (holding || e.pointerId === pin) return
  sound.unlock()
  if (state.progress === 1) realRun()
  e.preventDefault()
  const pos = point(e)
  let role = 'pan'
  if (e.target === pass) {
    role = state.progress === 1 ? 'drag' : 'press'
    if (role === 'press') startHold()
  } else if (state.progress === 1 && e.target === gate) {
    stamp(home)
    return
  } else if (state.progress === 1 && beads.includes(e.target)) {
    mark(beads.indexOf(e.target))
    role = 'trace'
  }
  continuous = 0
  active = { id: e.pointerId, role, pos, u: pos.x / width, v: pos.y / height, prev: pos }
  if (role === 'press') {
    const clock = $('halo').getBoundingClientRect()
    active.pressAt = e.timeStamp
    active.origin = pos
    active.clock =
      Math.hypot(pos.x - clock.x - clock.width * 0.5, pos.y - clock.y - clock.height * 0.5) <=
      Math.max(clock.width * 0.52, 23)
  }
  app.setPointerCapture(e.pointerId)
}
function move(e) {
  if (state.journey && !paused) {
    flow.move(state.journey, e.pointerId, norm(e))
    return
  }
  if (e.pointerId !== active?.id || paused) return
  const p = point(e)
  const a = active.prev || p
  if (active.role === 'pan') {
    panTo = limit(panTo + ((a.x - p.x) / width) * 2.9, -1, 1)
    tiltTo = limit(tiltTo + ((p.y - a.y) / height) * 1.7, -1, 1)
  }
  active.pos = p
  active.prev = p
  active.u = p.x / width
  active.v = p.y / height
  if (active.role === 'drag' || active.role === 'trace') {
    const r = Math.max(30, 0.055 * base)
    for (let i = 0; i < 3; i++) if (toSegment(spots[i], a, p) < r) mark(i)
    trail.push({ ...p, life: 0.39 })
    if (active.role === 'drag' && gap(p, goal) < Math.max(39, base * 0.073)) stamp(p)
  }
}
function drop() {
  flow.cancel(state.journey)
  keyboard = null
  spaceTicket = false
  holding = clockStarted = false
  if (pin !== null && app.hasPointerCapture(pin)) app.releasePointerCapture(pin)
  pin = null
  const id = active?.id
  active = null
  continuous = 0
  if (id !== undefined && app.hasPointerCapture(id)) app.releasePointerCapture(id)
}
function up(e) {
  if (state.journey) {
    if (e.type === 'pointerup' && state.journey.c === 4) flow.move(state.journey, e.pointerId, norm(e))
    flow.up(state.journey, e.pointerId, e.type !== 'pointerup')
    return
  }
  if (e.pointerId === pin) {
    pin = null
    return
  }
  if (active?.id !== e.pointerId) return
  if (e.type === 'pointerup' && active.prev) move(e)
  if (holding && state.progress < 1) {
    const tap =
      e.type === 'pointerup' &&
      active.role === 'press' &&
      e.timeStamp - active.pressAt < 320 &&
      gap(point(e), active.origin) < 16
    if (tap && (active.clock || armedTap)) {
      // Wind the clock on a deliberate tap. The same time curve plays while
      // the finger is free. The player must still send the ticket to leave.
      const action = active.clock ? 'wind-clock' : 'tap-again'
      drop()
      armedTap = false
      holding = clockStarted = true
      sound.tick()
      event('choice', action)
      return
    }
    armedTap = tap
    showMessage = 2.5
    sound.note(246.94, 0.63)
    event('early-release')
  }
  drop()
}
for (const el of [world, pass, gate, ...beads]) el.addEventListener('pointerdown', down)
app.addEventListener('pointermove', move)
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) app.addEventListener(type, up)
app.addEventListener('contextmenu', (e) => e.preventDefault())
function inspect(toggle) {
  inspecting = toggle
  viewTime = 0
  state.view = toggle ? 1 : 0
  $('weeks').hidden = true
  $('paused').hidden = toggle
  $('back').hidden = !toggle
  $('menu').classList.toggle('inspect', toggle)
}
function togglePause(toggle, restoring = false) {
  if (!ready || paused === toggle) return
  drop()
  shift = false
  paused = toggle
  inspect(false)
  document.body.classList.toggle('paused', paused)
  $('menu').hidden = !paused
  document.querySelectorAll('#album span').forEach((span, i) => {
    span.style.setProperty('--tint', colors[i + 1])
    const saved = !!((book.tickets || 0) & (1 << i))
    span.classList.toggle('saved', saved)
    span.setAttribute(
      'aria-label',
      route(i + 1) + (saved ? lang('已收藏', ' collected') : lang('待收集', ' to collect')),
    )
  })
  $('summary').textContent =
    lang('已搭乘 ', 'Trips ') +
    (book.rides || 0) +
    '   ·   ' +
    lang('天色 ', 'Skies ') +
    held() +
    '/3' +
    (book.express ? '   ·   ' + lang('一笔特快', 'Express') : '')
  $('weeks').hidden = true
  diary()
  if (!delivered && book.trip && !restoring) {
    event(toggle ? 'pause' : 'resume')
  }
  sound.pause(toggle)
  if (paused) checkpoint()
  else {
    previous = 0
    if (state.progress && !delivered) realRun()
    sound.unlock()
    document.activeElement?.blur()
  }
}
function restart() {
  drop()
  if (paused) togglePause(false)
  if (!delivered && book.trip) event('exit', state.journey?.step)
  attempt = uuid()
  previousFail = null
  state.journey = null
  book.trip = null
  lastCheckpoint = 0
  event('restart')
  $('results').hidden = true
  state.progress =
    state.clock =
    state.t =
    state.pan =
    state.tilt =
    state.reach =
    state.flash =
    state.hits =
    state.route =
      0
  state.ending = -1
  trail.length = sparks.length = collected = panTo = tiltTo = showMessage = 0
  delivered = perfect = armedTap = false
  drift = 0
  shift = false
  flight = null
  checkpoint()
  sound.note(440, 0.57, 0.14)
  document.activeElement?.blur()
  render()
}
$('pause').onpointerdown = (e) => {
  if (!e.button) {
    e.preventDefault()
    togglePause(true)
  }
}
$('pause').onclick = () => togglePause(true)
function repeat() {
  const d = state.journey
  if (d?.failed) {
    realRun()
    flow.retry(d)
    $('missed').hidden = true
    document.activeElement.blur()
  }
}
// Ignore delayed clicks from the touch that brought up the panel.
$('repeat').onpointerdown = () => {
  retryDown = true
}
$('repeat').onpointercancel = () => {
  retryDown = false
}
$('repeat').onclick = (e) => {
  if (retryDown || e.detail === 0) repeat()
  retryDown = false
}
$('points').onclick = () => {
  togglePause(true)
  $('agenda').click()
  fromTicket = true
}
$('agenda').onclick = () => {
  $('weeks').hidden = false
  $('paused').hidden = true
  $('back').hidden = false
  updateAtlas()
  $('weeks').scrollTop = 0
}
$('portrait').onclick = () => inspect(true)
function closePage() {
  if (fromTicket) {
    fromTicket = false
    togglePause(false)
  } else inspect(false)
}
$('back').onclick = closePage
$('resume').onclick = () => togglePause(false)
$('again').onclick = $('reset').onclick = restart
addEventListener('keydown', (e) => {
  if (!ready || e.altKey || e.metaKey || e.ctrlKey) return
  if (e.code === 'Escape') {
    if (!e.repeat) inspecting || !$('weeks').hidden ? closePage() : togglePause(!paused)
    return
  }
  if (paused || e.target.closest?.('nav,#results,#menu')) return
  if (state.journey && !delivered) {
    const d = state.journey
    if (d.failed) {
      if (!e.repeat && ['Space', 'Enter', 'KeyR'].includes(e.code)) repeat()
      return
    }
    if (scene.failed) {
      scene.warm()
      return
    }
    if (keyboard && d.c === 3 && e.code === 'Space') {
      if (!e.repeat) {
        e.preventDefault()
        flow.move(d, -7, interlude(d) ? interactionPoint(d, width / height) : orb(d))
      }
      return
    }
    if (!interactive(d) || keyboard || e.repeat || !scene.ready) return
    const n = Number(e.key) - 1,
      a = e.code
    const key = (p, q = null, hold = false) => {
      realRun()
      sound.unlock()
      flow.down(d, -7, p)
      if (q) flow.move(d, -7, q)
      if (hold) keyboard = a
      else flow.up(d, -7)
    }
    if (
      ![
        'Space',
        'Enter',
        'ArrowLeft',
        'ArrowUp',
        'ArrowRight',
        'ArrowDown',
        'Digit1',
        'Digit2',
        'Digit3',
        'Digit4',
      ].includes(a)
    )
      return
    e.preventDefault()
    if (interlude(d) || (d.c === 1 && d.age === 1 && a !== 'ArrowDown')) {
      key(interactionPoint(d, width / height))
      return
    }
    if (d.c === 1)
      key(
        a === 'ArrowDown' ? { x: 0.5, y: 0.19 } : { x: 0.5, y: 0.77 },
        a === 'ArrowDown' ? { x: 0.5, y: 0.77 } : d.age === 1 ? null : { x: 0.5, y: 0.19 },
      )
    if (d.c === 2)
      key(
        d.path < 0 ? { x: 0.4, y: n === 1 || a === 'ArrowDown' ? 0.72 : 0.27 } : gatePosition(d),
        null,
        undertow(d),
      )
    if (d.c === 3)
      key(d.fish < 0 ? school(d, n >= 0 && n < 4 ? n : 0) : orb(d), null, d.fish < 0 && a.startsWith('Digit'))
    if (d.c === 4) key({ x: 0.5, y: 0.5 }, { x: 0.5 + (a === 'ArrowLeft' ? -0.048 : 0.048), y: 0.5 })
    if (d.c === 5) key({ x: 0.5, y: 0.5 }, null, true)
    return
  }
  if (e.key === 'Shift') {
    shift = true
    return
  }
  if (e.code === 'KeyR' && state.ending >= 0) {
    restart()
    return
  }
  if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
    panTo = limit(panTo + (e.code === 'ArrowLeft' ? -0.14 : 0.14), -1, 1)
    return
  }
  if (e.repeat || active || holding) return
  sound.unlock()
  if (e.code === 'Space' || e.code === 'Enter') {
    e.preventDefault()
    if (delivered) restart()
    else if (state.progress === 1) stamp(home)
    else {
      spaceTicket = true
      startHold()
    }
  } else if (state.progress === 1 && state.ending < 0 && /^Digit[1-3]$/.test(e.code))
    mark(Number(e.code.slice(-1)) - 1)
})
addEventListener('blur', () => {
  shift = false
  drop()
})
addEventListener('keyup', (e) => {
  if (keyboard === e.code && state.journey) {
    flow.up(state.journey, -7)
    keyboard = null
  }
  if (e.key === 'Shift') shift = false
  if (!active && spaceTicket && state.progress === 1 && (e.code === 'Space' || e.code === 'Enter')) {
    if (continuous === 7) stamp(home)
    spaceTicket = false
    continuous = 0
  }
  if ((e.code === 'Space' || e.code === 'Enter') && !active && holding) {
    showMessage = 2
    drop()
  }
})
addEventListener('pagehide', () => {
  if (ready) {
    event('suspend', state.journey?.step)
    checkpoint()
  }
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) togglePause(true)
})
world.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  togglePause(true)
})
world.addEventListener('webglcontextrestored', () => {
  if (ready) render()
})

async function boot() {
  labels()
  const view = await station(world)
  scene = view
  normalizeBook()
  attempt = book.stop?.attempt || uuid()
  previousFail = book.stop?.previousFail
  if (book.muted) mute(true)
  ready = true
  recover()
  resize()
  new ResizeObserver(resize).observe(app)
  addEventListener('resize', resize)
  $('loading').hidden = true
  event('open')
  requestAnimationFrame(tick)
  requestAnimationFrame(() => scene.warm().then(() => render()))
}
boot().catch((error) => {
  console.error(error)
  $('wait').textContent = lang(
    '站台加载失败，请使用支持 WebGL 2 的浏览器',
    'Cannot load the station. Use a WebGL 2 browser.',
  )
  $('retry').hidden = false
})
