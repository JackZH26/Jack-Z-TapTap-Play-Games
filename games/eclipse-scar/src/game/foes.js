import { earn } from './covenants.js'
import { bands, captain, vitality, waveTotal } from './siege.js'
export { waveTotal }
import {
  briarBanks,
  at,
  delta,
  heading,
  clamp,
  clampWalk,
  hasSight,
  distance,
  TAU,
  countSeals,
  deckRoute,
  overDeck,
} from './dungeon.js'

// The same local coordinates drive both the warning mesh and actual hit test.
// Angles are in radians from +Z towards +X. A sector uses its full angular width.
export function contains(h, p) {
  const d = distance(h, p)
  if (h.shape === 'circle') return d <= h.r
  if (h.shape === 'ring') return d <= h.r && d >= h.inner
  if (h.shape === 'cone') return d <= h.r && (d < 0.15 || Math.abs(delta(h.a, heading(h, p))) <= h.arc * 0.5)
  const dz = p.z - h.z,
    dx = p.x - h.x,
    z = dx * Math.sin(h.a) + dz * Math.cos(h.a)
  return z >= 0 && z <= h.r && Math.abs(dx * Math.cos(h.a) - dz * Math.sin(h.a)) <= h.width * 0.5
}
export const BRACE_LEAD = 0.446
export const finalBeat = (h) => Math.min(h.major ? 0.32 : 0.22, h.len * 0.4)
export const enemyList = {
  dead: ['失名亡者', 'Nameless', 42, 1.65, 0.43, 1.86, 0xcdac79],
  heavy: ['殓甲卫', 'Bier Knight', 123, 1.52, 0.6, 2.44, 0xff9e51],
  elite: ['执刑者', 'Executor', 248, 1.85, 0.69, 2.69, 0xff5f36],
  archer: ['缝线弩手', 'Stitcher', 46, 1.59, 0.44, 1.96, 0xabdbef],
  witch: ['冥灯祭司', 'Hierophant', 65, 1.43, 0.42, 2.15, 0xca93fe],
  hound: ['枯骨猎犬', 'Gallows Hound', 54, 3.47, 0.49, 1.38, 0x96c8e1],
  shrine: ['引魂龛', 'Soul Censer', 108, 0, 0.7, 2.4, 0xff9f29],
  lamp: ['逆潮灯', 'Tide Lamp', 108, 0, 0.6, 2.24, 0x65ffd9],
  mask: ['铜王面', 'Bronze Mask', 90, 0, 0.63, 2.04, 0xffc666],
  pact: ['烙印契约', 'Blood Oath', 124, 0, 0.64, 2.3, 0xff653e],
}
// Guardians must get time for a read, an answer and a punish even with four stocked skills.
export const retainers = ['dead', 'archer', 'heavy', 'witch', 'hound', 'elite']
const opening = { 4: [0, 1, 0], 8: [0, 1, 2], 11: [0, 2, 1], 13: [0, 2, 1], 16: [0, 0, 2] }
const guard = ['mask', 'lamp']
export function unit(s, kind, x, z, delay = 0) {
  const r = s.room,
    code = captain(r.id)
  const master = kind === 'boss'
  const [cn, en, hp, speed, radius, height, tint] = master
    ? [code[1], code[2], vitality[r.id], 2.22, 0.93, code[3], code[4]]
    : enemyList[kind]
  const seals = countSeals(s.save.cleared)
  const lesson = r.id === 1 && s.wave === 1
  const pressure =
    master || !speed || lesson ? 0 : Math.min(0.34, 0.09 + (s.wave - 1) * 0.055 + (r.id > 7 ? 0.05 : 0))
  const bonus = 1 + seals * (master ? 0.224 : 0.16) + (s.save.contract ? 0.22 : 0)
  const max = Math.round(hp * bonus * (lesson ? 0.91 : 1 + pressure)),
    id = ++s.seq
  const e = {
    id,
    kind,
    boss: master,
    object: speed === 0,
    guard: guard.includes(kind),
    cn,
    en,
    x,
    z,
    hp: max,
    max,
    speed,
    radius,
    height,
    tint,
    a: 0,
    hit: 0,
    death: 0,
    running: false,
    appear: 0,
    spawn: delay,
    phase: 1,
    turn: 0,
    lock: 0,
    slow: 0,
    cc: 0,
    stagger: 0,
    ready: master ? 0.64 : 0.4 + s.rand() * 1.12,
    veil: false,
    expose: 0,
    glow: 0,
    brand: 0,
    born: s.time,
    book: 0,
    vx: 0,
    vz: 0,
    motion: null,
    hand: 0,
    beat: 0,
    side: s.rand() > 0.5 ? 1 : -1,
    model: master ? code[0] : kind === 'hound' ? 'hound' : 'dead',
  }
  if (master) {
    e.arm = code[5]
    e.seat = r.id
  }
  e.speed *= 1 + pressure * 0.66
  e.pressure = pressure
  clampWalk(r, e, radius)
  e.a = heading(e, s.p)
  s.en.push(e)
  if (master) s.boss = e
  return e
}
export function openHalls(s) {
  const id = s.room.id
  if (s.won) return
  if (id === 2) for (let i of [-1, 1]) unit(s, 'shrine', -1.5 * i, 6.2 * i).appear = 1
  if (id === 3) s.hazardAt = 1.04
  if (id === 14) {
    s.hazardAt = 0.69
    for (let i of [-1, 1]) unit(s, 'pact', 5.2 * i, 1.78 * i).appear = 1
  }
  if (id === 10) s.balance = { x: 0, z: s.p.z < 0 ? -4.78 : 4.78, r: 2.51, total: 0.55, value: 0, lock: 0 }
  if (id === 9) s.lamp = { x: 0, z: 0, r: 3.28, value: 0, total: 6 }
  nextWave(s, true)
}

// Prefer a clear approach to the player. Try alternate bearings near walls,
// bridge gaps and pillars rather than dropping a whole band on one point.
function post(s, a, range, radius) {
  let best,
    value = -Infinity
  for (const turn of [0, 0.54, -0.54, 1.14, -1.14, 1.87, -1.87, Math.PI]) {
    const p = clampWalk(s.room, at(s.p, a + turn, range), radius)
    const spread = s.en.every((e) => e.hp <= 0 || distance(p, e) > radius + e.radius + 0.65)
    const d = distance(p, s.p)
    const score =
      Math.min(d, range) + (spread ? 3 : 0) + (hasSight(s.room, p, s.p, 0.34) ? 3 : 0) - Math.abs(turn) * 0.45
    if (score > value) {
      best = p
      value = score
    }
    if (d >= range - 0.1 && spread && hasSight(s.room, p, s.p, 0.34)) break
  }
  return best
}
function finale(s) {
  const id = s.room.id
  const home = { x: 0, z: id === 4 ? -1.8 : -2.2 }
  const pos =
    distance(s.p, home) < 4.8 || !hasSight(s.room, s.p, home, 0.35)
      ? post(s, heading(s.p, { x: 0, z: 0 }), 6.5, 0.93)
      : home
  const e = unit(s, 'boss', pos.x, pos.z)
  if (id === 11) for (let a of [0.03, 2.13, 4.21]) unit(s, 'mask', Math.sin(a) * 4.6, Math.cos(a) * 4.6, 0.51)
  if (id === 13) for (let i of [-1, 1]) unit(s, 'lamp', i * 5.23, 0.75, 0.5)
  s.pulse(e, e.tint, 4.25, 0.86)
  s.fx('arrival', e, { tint: e.tint })
}
export function nextWave(s, opening = false) {
  if (s.won || s.failed || s.boss) return
  const id = s.room.id,
    list = bands[id][s.wave++]
  const a = heading(s.p, { x: 0, z: 0 })
  if (!list) finale(s)
  else
    for (const [i, type] of list.entries()) {
      const theta = a + (i - (list.length - 1) * 0.5) * (id === 1 ? 0.388 : 0.72)
      const range =
        id === 1
          ? opening
            ? 5.21 + (i % 2) * 0.39
            : 6.35
          : type === 'archer' || type === 'witch'
            ? 11.57
            : 7.4
      let pos = opening ? at(s.p, theta, range) : post(s, theta, range, enemyList[type][4])
      if (id === 7 && opening) pos = { x: i === 2 ? 1.5 : i * 3.6 - 1.8, z: i === 2 ? -9 : 1.6 - i * 3.15 }
      const e = unit(s, type, pos.x, pos.z, opening ? 0 : 0.154 * i)
      if (opening) e.appear = 1
      if (opening && id === 1) e.ready = 1.82 + i * 0.2
    }
  s.fx('wave', s.p, { wave: s.wave, total: waveTotal(id) })
}

export function resist(s) {
  return !s.boss ? 0 : s.en.filter((x) => x.guard && x.hp > 0).length * (s.room.id === 13 ? 0.27 : 0.2)
}
export function phaseChange(s, e) {
  const n = e.hp / e.max
  const k = n > 0.667 ? 1 : n > 0.334 ? 2 : 3
  if (k <= e.phase || !e.hp) return
  // A visible telegraph is a promise. Crossing an HP threshold must not cancel it,
  // invalidate its delayed echoes or repeat phase one's opening pattern.
  e.phase = k
  e.turn = (opening[s.room.id] || [0, 1, 2])[k - 1]
  e.sigil = true
  e.ready = Math.max(0.38, Math.min(e.ready, Math.max(0, e.lock) + 0.16))
  s.fx('phase', e, { kind: e.model, phase: k, tint: e.tint, hero: e.id })
  s.pulse(e, e.tint, 5, 0.69)
  s.kick(0.16, 0.048)
  s.stat.turns.push({ phase: k, at: +s.time.toFixed(1) })
}
export function interrupt(s, e, hold) {
  if (!e || e.hp <= 0 || e.object) return
  e.flinch = { start: s.time, span: hold, height: e.elevation || 0 }
  s.cancel(e)
  e.lock = 0
  e.motion = null
  e.elevation = 0
  e.ready = 0.8
  e.stagger = hold
  e.epoch = (e.epoch || 0) + 1
}
function tell(s, e, t, a = e.a) {
  const d = {
    x: e.x,
    z: e.z,
    a,
    r: 4,
    width: 2,
    arc: 2.1,
    inner: 0,
    shape: 'cone',
    len: 0.95,
    strength: 11,
    name: 'swipe',
    major: !!e.boss,
    owner: e,
    ...t,
  }
  d.strength = Math.round(d.strength * (1 + (e.boss ? 0.1 + 0.04 * (e.phase - 1) : e.pressure * 0.66)))
  return s.tell(d)
}
function foretell(s, e, delay, run) {
  const epoch = e.epoch
  s.later(delay, () => {
    if (e.hp > 0 && epoch === e.epoch && !s.final) run()
  })
}
function strike(s, e, name, len, lag, hold = 0, returning = false) {
  // Pose through the full recovery, including any suppressed second strike.
  e.motion = { name, dur: len + 0.37 + hold, start: s.time, wind: len, kind: e.kind, side: e.side }
  e.lock = len + 0.37 + hold
  e.ready = e.lock + lag * (1 - e.pressure)
  e.running = false
  if (!returning) {
    e.turn++
    e.sigil = false
  } else {
    e.motion.returning = true
    e.motion.turn = 1
  }
  if (e.boss) e.motion.phase = e.phase
  s.fx('wind', e, { owner: e.id, tint: e.tint, boss: e.boss, name, len })
}
function aim(s, e) {
  return heading(e, s.p)
}
function smallAttack(s, e) {
  const a = e.a
  switch (e.kind) {
    case 'hound':
      strike(s, e, 'lunge', 0.74, 1.55)
      drive(s, e, at(e, a, 4.72), 'pounce')
      tell(s, e, {
        name: 'pounce',
        shape: 'line',
        r: Math.min(6, distance(e, e.motion.drive.to) + 1.28),
        width: 1.56,
        len: 0.74,
        strength: 13,
      })
      break
    case 'archer':
      strike(s, e, 'thrust', 1.22, 1.96)
      tell(s, e, { name: 'bolt', shape: 'line', r: 22, width: 1.07, len: 1.22, strength: 14, shot: true })
      break
    case 'witch':
      strike(s, e, 'cast', 1.34, 1.84)
      tell(s, e, { name: 'pyre', shape: 'circle', x: s.p.x, z: s.p.z, r: 2.32, len: 1.34, strength: 15 })
      break
    case 'heavy':
    case 'elite': {
      const elite = e.kind === 'elite',
        wind = elite ? 0.95 : 1.14
      strike(s, e, 'slam', wind, 1.3)
      tell(s, e, {
        name: 'cleave',
        shape: 'cone',
        len: wind,
        r: 4.88,
        arc: 2.46,
        strength: elite ? 23 : 18,
        major: true,
      })
      if (elite)
        foretell(s, e, 0.59, () =>
          tell(s, e, {
            name: 'reverb',
            shape: 'ring',
            inner: 3.8,
            r: 6.9,
            len: 1.07,
            strength: 15,
            major: true,
          }),
        )
      break
    }
    default: {
      const len = s.room.id === 1 ? 1.27 : 0.92
      strike(s, e, 'sweep', len, 1.56)
      tell(s, e, { name: 'swipe', len, r: 2.83, arc: 2.4, strength: s.room.id === 1 ? 8 : 11 })
    }
  }
}
// Snapshot the endpoint when the attack is advertised. The actor, dust,
// landing sound and actual hit all use this immutable point on the floor.
function drive(s, e, dest, style) {
  const goal = clampWalk(s.room, { x: dest.x, z: dest.z }, e.radius)
  const { wind } = e.motion
  const high = style === 'leap'
  const rush = style === 'lunge'
  let to = goal
  for (let step = 0; step < 9 && !hasSight(s.room, e, to, e.radius * 0.81); step++) {
    to = { x: e.x + (to.x - e.x) * 0.74, z: e.z + (to.z - e.z) * 0.74 }
  }
  if (!hasSight(s.room, e, to, e.radius * 0.78)) to = { x: e.x, z: e.z }
  const pounce = style === 'pounce'
  const height = pounce
    ? 0.676
    : high
      ? e.model === 'demon'
        ? 3.26
        : 2.34
      : rush
        ? 0.218
        : style === 'drift'
          ? 0.646
          : 0.064
  e.motion.drive = {
    origin: { x: e.x, z: e.z },
    to,
    style,
    height,
    delay: pounce ? wind - 0.337 : rush ? wind - 0.224 : high ? 0.26 : 0.095,
    wind,
  }
  return to
}

function carry(s, e, dt) {
  const t = e.motion?.drive
  if (!t || t.done) return
  const u = clamp((s.time + dt - e.motion.start - t.delay) / (t.wind - t.delay), 0, 1)
  if (u <= 0) return
  const leap = t.style === 'leap',
    rush = t.style === 'lunge'
  if (!t.flew) {
    t.flew = true
    s.fx('lift', e, { to: t.to, a: e.a, name: t.style, tint: e.tint, height: t.height })
  }
  const g =
    t.style === 'pounce'
      ? u * (0.763 + u * (1.632 - 1.395 * u))
      : rush
        ? u * u * (2 - u)
        : u * u * (3 - 2 * u)
  e.x = t.origin.x + (t.to.x - t.origin.x) * g
  e.z = t.origin.z + (t.to.z - t.origin.z) * g
  e.elevation = 4 * t.height * u * (1 - u)
  if (t.style === 'stride') e.running = true
  if (u >= 1 - 1e-6) {
    t.done = true
    e.elevation = 0
    e.running = false
    if (leap || rush || t.style === 'pounce') s.fx('land', e, { tint: e.tint, a: e.a, name: t.style })
    if (leap) s.kick(0.126, 0.032)
  }
}

// The eleven wardens attack with their regiment's weapon. Room hazards
// continue alongside them. Each echo snapshots a mark and shares the
// attacker's interrupt epoch, so a counter cancels the rest of a combo.
function wardenAttack(s, e) {
  const id = e.seat,
    a = e.a,
    n = e.turn % 3,
    k = e.phase - 1
  const wind = (id === 1 ? 1.34 : 1.19) - k * 0.085,
    lag = (id === 1 ? 0.87 : 0.69) - k * 0.075
  const target = { x: s.p.x, z: s.p.z },
    d = distance(e, target)
  const hit = (name, shape, data) =>
    tell(s, e, { name, shape, len: wind, strength: id === 1 ? 17 : 21, ...data })
  const echo = (o, delay, inner, r) =>
    foretell(s, e, delay, () => hit('reverb', 'ring', { ...o, inner, r, len: 1.06, strength: 16 }))
  if (e.arm === 'elite') {
    const rush = n === 1 || (id === 7 && n === 0) || d > 7.5
    if (rush) {
      strike(s, e, 'lunge', wind, lag, 0.24)
      const end = drive(s, e, at(e, a, Math.min(10, d + 1.35)), 'lunge')
      hit('sabre', 'line', { width: id === 7 ? 2.93 : 2.47, r: distance(e, end) + 1.63 })
      // The pall knight closes the landing point. His bridge counterpart
      // instead leaves a safe eye, so dodging along the bridge is viable.
      if (k && id === 1)
        foretell(s, e, 0.79, () => hit('fall', 'circle', { ...end, r: 3.58, len: 1.21, strength: 17 }))
      if (k && id !== 1) echo(end, 0.75, id === 7 ? 2.03 : 2.6, 6.7)
    } else {
      strike(s, e, 'sweep', wind, lag, 0.24)
      hit('cleave', 'cone', { arc: n === 2 ? 3.72 : 2.65, r: 7.9 })
      if (n === 2 || k === 2) echo({ x: e.x, z: e.z }, 0.74, id === 7 ? 2.13 : 3.46, 8.7)
    }
    if (id === 12 && k)
      foretell(s, e, 0.51, () =>
        hit('spill', 'line', {
          x: target.x,
          z: -s.room.h,
          a: 0,
          width: 2.37,
          r: s.room.h * 2,
          len: 1.5,
          major: false,
        }),
      )
  } else if (e.arm === 'heavy') {
    const leap = n !== 1 && (id === 15 || d > 4.2 || k > 0)
    strike(s, e, 'slam', wind, lag, 0.62)
    const o = leap ? drive(s, e, target, 'leap') : { x: e.x, z: e.z }
    hit('fall', 'circle', { ...o, r: leap ? 3.86 : 4.65, strength: 25 })
    if (id === 10 && n === 1) {
      for (const z of [-4.78, 4.78])
        foretell(s, e, 0.68, () => hit('fall', 'circle', { x: 0, z, r: 3.02, len: 1.34 }))
    } else if (id !== 15 || k) echo(o, 0.78, 3.61, 8.48)
    if (id === 6 && k === 2) echo(o, 1.36, 8.3, 12)
  } else if (e.arm === 'archer') {
    strike(s, e, 'thrust', wind, lag, 0.35)
    const fan = id === 5 || n === 2
    for (const i of [-1, 0, 1]) {
      const o = at(e, a + Math.PI / 2, fan ? 0 : i * 3.48)
      hit('bolt', 'line', { ...o, a: a + (fan ? i * 0.43 : 0), r: 25, width: 1.61, shot: true })
    }
    if (k === 2 && n === 2) {
      // The fan forces a lateral dodge. A delayed close volley punishes
      // staying at the pivot, but never follows a player out of the circle.
      const spot = { x: e.x, z: e.z }
      foretell(s, e, 0.69, () => hit('fall', 'circle', { ...spot, r: 4.17, len: 1.16, strength: 18 }))
    } else if (k || n === 1)
      foretell(s, e, 0.67, () => {
        const o = id === 3 ? at(target, a + Math.PI / 2, -17) : { x: e.x, z: e.z }
        hit('bolt', 'line', {
          ...o,
          a: id === 3 ? a + Math.PI / 2 : aim(s, e),
          r: 34,
          width: 2.23,
          len: 1.1,
          shot: true,
        })
      })
  } else {
    strike(s, e, 'cast', wind, lag, 0.53)
    const drift = drive(s, e, at(e, a + e.side * 1.19, 3.53), 'drift')
    e.side *= -1
    const mark = (o, first) =>
      hit(id === 9 ? 'tide' : id === 14 ? 'emberSeal' : 'pyre', 'circle', {
        ...o,
        len: first ? wind : 1.16,
        r: first ? 3.18 : 2.51,
        major: first,
        strength: first ? 21 : 15,
      })
    mark(target, true)
    if (id === 9) echo(drift, 0.77, 3.22, 9.7)
    if (id === 2 && k && n === 1) echo(drift, 0.81, 2.23, 7.8)
    if (id === 14 || n === 2)
      foretell(s, e, 0.65, () => {
        const o = at(target, a, -15)
        hit('edict', 'line', { ...o, r: 31, width: 2.57, len: 1.33 })
      })
    for (let i = 0; i < (id === 2 ? 1 : 0) + k; i++)
      foretell(s, e, 0.59 + i * 0.48, () => mark({ x: s.p.x, z: s.p.z }, false))
  }
}

// Scripted attacks are real fixed-time geometries. They stop tracking when placed.
function bossAttack(s, e) {
  if (e.arm) return wardenAttack(s, e)
  const phase = e.phase - 1,
    n = e.turn,
    variety = n % 3,
    a = e.a
  const quick = phase * 0.091
  const time = 1.31 - quick,
    lag = 0.709 - quick
  const d = distance(e, s.p),
    target = { x: s.p.x, z: s.p.z }
  const cone = (data = {}) =>
    tell(s, e, {
      name: 'vow',
      shape: 'cone',
      len: time,
      r: Math.max(8, Math.min(12.5, d + 2.4)),
      arc: 2.34,
      strength: 23,
      ...data,
    })
  const line = (data = {}) =>
    tell(s, e, { name: 'verdict', shape: 'line', len: time, width: 3, r: 19, strength: 23, ...data })
  const circle = (data = {}) =>
    tell(s, e, { name: 'fall', shape: 'circle', len: time, r: 3.78, strength: 23, ...target, ...data })
  const ring = (data = {}) =>
    tell(s, e, { name: 'ring', shape: 'ring', len: time, r: 8.4, inner: 3.28, strength: 19, ...data })
  const split = (t, len, name) => {
    for (const k of [a, a + Math.PI / 2]) {
      const p = at(t, k, -18)
      line({ x: p.x, z: p.z, a: k, r: 36, name, width: 2.6, len })
    }
  }
  if (s.room.id === 4) {
    e.veil = e.expose <= 0
    e.lockPoint = target
    if (variety === 0 || (!phase && variety === 2)) {
      strike(s, e, 'cast', time, lag)
      cone({ name: 'vow' })
      if (phase === 2)
        foretell(s, e, 0.67, () =>
          circle({ x: s.p.x, z: s.p.z, name: 'afterglow', len: 1.14, r: 2.87, strength: 16, major: false }),
        )
    } else {
      strike(s, e, 'slam', time + 0.14, lag + 0.11, 0.35)
      if (d > 3.35) drive(s, e, at(e, a + e.side * 1.013, Math.min(d * 0.5, 3.28)), 'stride')
      e.side *= -1
      split(target, time + 0.14, 'cross')
      if (phase) foretell(s, e, 0.8, () => split(e, 1.14, 'cross'))
    }
  } else if (s.room.id === 8) {
    if (variety !== 2) {
      strike(s, e, 'slam', time, lag, 0.95)
      const o = variety === 0 && d < 6.87 ? e : drive(s, e, target, 'leap')
      circle({ x: o.x, z: o.z, r: 3.54 + phase * 0.29, name: 'bell' })
      const pos = { x: o.x, z: o.z }
      foretell(s, e, 0.81, () => ring({ ...pos, inner: 3.38, r: 7.5 + phase * 0.61, len: time - 0.06 }))
      if (phase) foretell(s, e, 1.4, () => ring({ ...pos, inner: 7.3, r: 11, len: 1.1 }))
    } else {
      strike(s, e, 'sweep', time, lag, 0.49)
      cone({ name: 'chime', arc: 3.55, r: Math.max(8.15, d + 1) })
      if (phase === 2) foretell(s, e, 0.72, () => ring({ inner: 3.24, r: 10.7, len: 1.03 }))
    }
  } else if (s.room.id === 11) {
    if (variety !== 2) {
      strike(s, e, 'lunge', time - 0.07, lag + 0.12, phase || variety === 1 ? 0.44 : 0)
      drive(s, e, at(e, a, clamp(d + 1, 2, 11)), 'lunge')
      line({ name: 'sabre', len: time - 0.07, width: 2.78 })
      // The surviving masks echo the king from a different axis, one per rush.
      const masks = s.en.filter((m) => m.kind === 'mask' && m.hp > 0)
      const echo = masks[n % masks.length]
      if (echo)
        foretell(s, e, 0.43, () => {
          if (echo.hp > 0)
            tell(
              s,
              echo,
              { name: 'twin', shape: 'line', len: 1.27, width: 1.86, r: 16, strength: 12 },
              heading(echo, target),
            )
        })
      if (phase || variety === 1)
        foretell(s, e, 0.5, () => {
          const f = at(e, a, 12)
          line({ ...f, a: a + Math.PI, width: 4.6, name: 'twin', len: 1.2 })
        })
    } else {
      strike(s, e, 'sweep', time, lag)
      cone({ name: 'crown', arc: 4.09, r: 7.59 })
      // Each surviving mask joins the king's swing from its own position.
      for (const m of s.en)
        if (m.kind === 'mask' && m.hp > 0)
          tell(
            s,
            m,
            { name: 'twin', shape: 'line', width: 1.74, r: 17, len: time + 0.36, strength: 13 },
            heading(m, target),
          )
      if (phase === 2) ring({ name: 'crown', inner: 5.85, r: 9.3, len: time + 0.55 })
    }
  } else if (s.room.id === 13) {
    strike(s, e, 'cast', time, lag + 0.1, 0.48 + phase * 0.28)
    const toward = at(e, a + e.side * 1.258, d > 8 ? 5.9 : 3.62)
    if (variety !== 2) drive(s, e, toward, 'drift')
    e.side *= -1
    for (let i = 0; i < 2 + phase; i++)
      foretell(s, e, i * 0.49, () => {
        circle({
          x: s.p.x,
          z: s.p.z,
          len: 1.26 - quick,
          r: 2.4 + phase * 0.19,
          name: 'tide',
          strength: 16,
          major: i === 0,
        })
      })
    if (variety === 2 || phase === 2)
      foretell(s, e, 1.09, () => ring({ name: 'surge', inner: 3.1, r: 10.48, len: 1.4 }))
    // Break the lamps to silence the opposing, inward-travelling riptide.
    if (phase && variety !== 2)
      foretell(s, e, 0.28, () => {
        const lamps = s.en.filter((l) => l.kind === 'lamp' && l.hp > 0)
        for (const lamp of lamps) {
          const a = heading(lamp, e)
          tell(
            s,
            lamp,
            {
              name: 'rip',
              shape: 'line',
              r: Math.min(12, distance(lamp, e) + 2.01),
              len: 1.68,
              width: 2.25,
              strength: 14,
            },
            a,
          )
        }
      })
    if (phase === 2)
      for (const l of s.en)
        if (l.kind === 'lamp' && l.hp > 0)
          tell(s, l, { name: 'tide', shape: 'circle', r: 2.81, len: 1.74, strength: 14 })
  } else {
    if (variety === 0) {
      e.veil = e.expose <= 0
      e.lockPoint = target
      strike(s, e, 'sweep', time, lag, 0.52)
      const front = cone({ name: 'sickle', arc: 3.15, r: 10.75, strength: 28 })
      e.motion.sector = { r: front.r, arc: front.arc }
      if (!phase) foretell(s, e, 0.74, () => ring({ name: 'scar', r: 11, inner: 5.02, len: 1.21 }))
      else {
        // The flail stays extended. Its return has a fresh locked bearing, a
        // separate last beat and a smaller footprint. A parry cuts the combo.
        foretell(s, e, time + 0.187, () => {
          e.a = a + clamp(delta(a, aim(s, e)), -0.51, 0.51)
          e.lockPoint = { x: s.p.x, z: s.p.z }
          const wind = phase === 2 ? 0.908 : 1.076
          strike(s, e, 'sweep', wind, lag + 0.127, 0.28, true)
          const back = cone({ a: e.a, name: 'backlash', len: wind, arc: 3.05, r: 8.28, strength: 20 })
          e.motion.sector = { r: back.r, arc: back.arc, from: front.r }
        })
      }
    } else if (variety === 1) {
      strike(s, e, 'thrust', time, lag + 0.47, 0.41)
      split(target, time, 'meridian')
      if (phase) foretell(s, e, 0.8, () => circle({ x: s.p.x, z: s.p.z, name: 'blackFire', r: 3, len: 1.28 }))
      if (phase === 2) foretell(s, e, 1.39, () => ring({ inner: 2.82, r: 8.8, len: 1.13, name: 'scar' }))
    } else {
      strike(s, e, 'cast', time, lag + 0.17, 0.69 + phase * 0.25)
      const land = drive(s, e, target, 'leap')
      circle({ ...land, name: 'blackFire', r: 4.2, len: time })
      for (let i = 0; i < 2 + phase; i++)
        foretell(s, e, 0.5 + i * 0.39, () =>
          line({ a: aim(s, e), name: 'falling', width: 1.87, len: 1.04, strength: 16, major: false }),
        )
    }
  }
}
const reach = { archer: 11.64, witch: 10.5, heavy: 3.67, elite: 4.06, hound: 5.13, dead: 2.34 }
function approach(s, e, a, travel) {
  const r = s.room
  const deck = r.id === 7 ? deckRoute(e, s.p, e.radius) : s.p
  if (deck !== s.p) a = heading(e, deck)
  else if (!hasSight(r, e, s.p, e.radius * 0.7)) {
    // Keep the tangent through brief steering changes. If both actors circle
    // the same pillar in lockstep, double back to intercept without firing through it.
    let nearest = Infinity,
      obstacle
    for (const o of r.solids) {
      const d = distance(o, e)
      const tilt = delta(a, heading(e, o))
      if (
        d < nearest &&
        Math.abs(tilt) < 1.44 &&
        d * Math.abs(Math.sin(tilt)) < o.r + e.radius + 0.11 &&
        d < distance(e, s.p)
      ) {
        obstacle = o
        nearest = d
      }
    }
    if (obstacle) {
      const side = delta(a, heading(e, obstacle))
      const bearing = heading(obstacle, s.p)
      // Keep the same side as the nearest collider changes along a row of stones.
      if (e.avoiding <= 0) e.avoid = side > 0 ? -1 : 1
      if (e.avoiding <= 0 || e.pillar !== obstacle) {
        e.pillar = obstacle
        e.bearing = bearing
      } else if (Math.abs(delta(e.bearing, bearing)) > 1.9 && !hasSight(r, e, s.p)) {
        e.avoid = -e.avoid
        e.bearing = bearing
      }
      e.avoiding = 0.35
      const axis = heading(e, obstacle),
        offset = Math.asin(clamp((obstacle.r + e.radius + 0.15) / nearest, 0.1, 1))
      a = axis + e.avoid * offset
      if (
        r.id === 7 &&
        !overDeck(e, at(e, a, 1.8), e.radius) &&
        overDeck(e, at(e, axis - e.avoid * offset, 1.8), e.radius)
      ) {
        e.avoid = -e.avoid
        a = axis + e.avoid * offset
      }
    }
  }
  e.x += Math.sin(a) * travel
  e.z += Math.cos(a) * travel
}
export function updateFoe(s, e, dt) {
  if (e.hp <= 0) {
    e.death += dt
    return
  }
  if (e.spawn > 0) {
    e.spawn -= dt
    return
  }
  e.appear = Math.min(1, e.appear + dt * 2.86)
  e.hit = Math.max(0, e.hit - dt)
  e.glow = Math.max(0, e.glow - dt)
  e.brand = Math.max(0, e.brand - dt)
  e.expose = Math.max(0, e.expose - dt)
  e.running = false
  e.strafe = 0
  if (e.object || s.final || e.appear < 0.83) return
  e.x += e.vx * dt
  e.z += e.vz * dt
  e.vx *= Math.exp(-dt * 9)
  e.vz *= Math.exp(-dt * 9)
  e.stagger -= dt
  e.cc -= dt
  e.slow -= dt
  e.avoiding = (e.avoiding || 0) - dt
  clampWalk(s.room, e, e.radius)
  if (e.stagger > 0 || e.cc > 0 || s.time < 0.38) return
  // Once telegraphed, the animation and its hit must finish on the same clock.
  const h = e.slow > 0 && e.lock <= 0 ? dt * (e.boss ? 0.71 : 0.49) : dt
  e.ready -= h
  e.lock -= h
  if (e.lock > 0) {
    const m = e.motion
    carry(s, e, dt)
    if (
      m &&
      !m.released &&
      s.time + dt >=
        m.start +
          m.wind -
          ((e.arm || e.kind) === 'archer'
            ? 0.023
            : e.model === 'mother'
              ? 0.194
              : e.kind === 'hound'
                ? 0.274
                : 0.142)
    ) {
      // Dispatch only while the attack still exists. Parry or freeze cancels
      // this audio/particle cue along with the hit. No independent timer.
      m.released = true
      s.fx('releaseStroke', e, {
        owner: e.id,
        kind: e.arm || (e.boss ? e.model : e.kind),
        back: m.returning,
        name: m.name,
        tint: e.tint,
        a: e.a,
        height: e.height,
      })
    }
    return
  }
  e.motion = null
  e.elevation = 0
  const d = distance(s.p, e)
  let a = aim(s, e)
  e.a += delta(e.a, a) * Math.min(1, h * 10)
  const r =
    e.arm === 'heavy' && e.turn % 3 === 1
      ? 4.08
      : e.boss
        ? s.room.id === 13
          ? 13.2
          : s.room.id === 11 && e.turn % 3 === 2
            ? 7.42
            : s.room.id === 8 && e.turn % 3 === 2
              ? 8.6
              : 10.36
        : reach[e.kind]
  const sight = hasSight(s.room, s.p, e)
  if (e.ready <= 0 && sight && d <= r) {
    e.a = a
    if (e.boss) bossAttack(s, e)
    else smallAttack(s, e)
    return
  }
  const ranged = e.kind === 'archer' || e.kind === 'witch' || e.arm === 'archer' || e.arm === 'witch'
  const closeGoal = ranged ? 6 : e.boss ? 2.68 : e.radius + 1.16
  if (d > closeGoal || !sight) {
    approach(
      s,
      e,
      a + (!sight ? 0 : e.side * (ranged ? 0.45 : 0.076)),
      h * e.speed * (e.boss && d > r ? 1.48 : 1),
    )
    e.running = true
  } else if (e.boss && sight && e.ready > 0.085) {
    // Recover along a tangent, never rotate or translate a promised hit area.
    // Leave a staggered or just-broken guardian in reach for the punish.
    if (e.expose <= 0 && e.turn > 0) {
      const slip = e.model === 'king' ? 1.16 : e.model === 'bell' ? 0.49 : 0.8
      const side = e.side * (e.turn % 2 ? 1 : -1)
      approach(s, e, a + side * (d < (ranged ? 4.7 : 1.96) ? 2.29 : 1.68), h * e.speed * slip)
      e.running = true
      e.strafe = side
    }
  } else if (ranged && d < 3.2 && e.ready > 0.22) {
    approach(s, e, a + Math.PI, h * e.speed * 0.68)
    e.running = true
  }
}
export function crowd(s, dt) {
  for (let i = 0; i < s.en.length; i++) {
    const a = s.en[i]
    if (a.hp <= 0 || a.spawn > 0) continue
    for (let j = -1; j < i; j++) {
      const b = j < 0 ? s.p : s.en[j]
      if (b.hp <= 0 || b.spawn > 0 || b.dash > 0) continue
      const d = distance(a, b)
      // A dash may cross a destructible. At landing or when walking, keep the
      // actor's body outside the stone foot or suspended relic, including when
      // its centre and the player's coincide. A broken object clears instantly.
      if (j < 0 && a.object) {
        const size = b.radius + Math.max(a.radius, a.height * (a.kind === 'mask' ? 0.34 : 0.41))
        if (d < size) {
          const angle = d > 0.0001 ? heading(a, b) : b.move
          b.x = a.x + size * Math.sin(angle)
          b.z = a.z + size * Math.cos(angle)
          clampWalk(s.room, b)
        }
        continue
      }
      // Recover overlap over several steps after jumping through someone.
      // The player and the advertised destination do not move to resolve it.
      const dr = Math.min(a.radius + b.radius + 0.1 - d, (a.boss ? 5.2 : 7.9) * dt)
      if (dr < 0) continue
      const w = heading(b, a),
        dx = Math.sin(w) * dr,
        dz = Math.cos(w) * dr
      const ma = a.object || a.lock > 0 ? 0 : a.boss ? 0.19 : 1,
        mb = j < 0 ? 0 : b.object || b.lock > 0 ? 0 : b.boss ? 0.19 : 1,
        total = ma + mb
      if (total > 0) {
        a.x += (dx * ma) / total
        a.z += (dz * ma) / total
        b.x -= (dx * mb) / total
        b.z -= (dz * mb) / total
      }
    }
    clampWalk(s.room, a, a.radius)
  }
}
export function roomMechanic(s, dt) {
  const { room: r, p, time: t } = s,
    id = r.id
  if (s.final || s.won || s.failed) return
  if (s.save.contract === 4 && s.remaining <= 0) {
    s.hurt(999, 'late', true)
    return
  }
  if (s.save.contract === 2) {
    if (distance(s.anchor, p) > 1.97) {
      s.anchor = { x: p.x, z: p.z }
      s.still = 0
    }
    s.still += dt
    if (s.still >= 2.47) {
      s.tell({ x: p.x, z: p.z, name: 'embers', shape: 'circle', r: 2.15, strength: 18, len: 1.25 })
      s.still = 0
    }
  }
  if (s.incoming) return
  const living = s.en.filter((x) => x.hp > 0)
  if (id === 9 && s.lamp.value < s.lamp.total) {
    const l = s.lamp
    if (distance(p, l) >= l.r) l.streak = 0
    if (distance(p, l) < l.r) {
      l.streak = (l.streak || 0) + dt
      if (l.streak >= 3) earn(s)
      const before = l.value
      l.value = Math.min(l.total, before + dt)
      // Teach the ferrymother's tide here, with room for two dry footsteps.
      // Freeze the aim at the tell. Leaving the light neither cancels nor
      // rearms a crest. Exodus already brings a separate anti-camping flare.
      if (s.save.contract !== 2 && ((before < 1.3 && l.value >= 1.3) || (before < 3.68 && l.value >= 3.68))) {
        s.tell({ x: p.x, z: p.z, name: 'tide', shape: 'circle', r: 1.39, len: 1.28, strength: 12 })
      }
      if (l.value >= l.total) {
        s.pulse(l, 0x64ffec, l.r, 0.65)
        s.fx('lit', l)
        for (let e of living) s.hit(e, 76, 'seal')
      }
    }
    if (l.value < l.total && t >= s.nextWave && living.length < 7) {
      const i = (s.beaconAdds || 0) % 3
      s.beaconAdds = i + 1
      unit(s, ['hound', 'archer', 'dead'][i], i === 1 ? -8 : 7, i ? -9 : 9, 0.1)
      s.nextWave = t + 5.1
    }
    if (l.value < l.total) return
  }
  if (id === 10 && s.balance && living.length) {
    const b = s.balance
    if (b.lock > 0) b.lock = Math.max(0, b.lock - dt)
    else {
      b.value = clamp(b.value + dt * (distance(p, b) < b.r ? 1 : -1.5), 0, b.total)
      if (b.value >= b.total) {
        const x = b.x,
          z = b.z,
          tint = 0xfad697
        b.z = -z
        b.lock = 2.7
        b.value = 0
        const caught = s.alive.filter((e) => distance({ x, z }, e) < 10.2)
        if (caught.length >= 2) earn(s)
        for (const e of caught) {
          interrupt(s, e, e.boss ? 0.74 : 1.7)
          s.fx('arc', { x, z }, { to: { x: e.x, z: e.z }, r: 2.21, tint })
          s.hit(e, 86, 'trap', tint)
        }
        s.fx('weights', { x, z }, { r: 10.2, tint, total: caught.length })
        s.kick(0.11, 0.036)
      }
    }
  }
  if (s.won || (s.boss && r.boss)) return
  if (!s.boss && !living.some((e) => e.hp > 0 && e.kind !== 'pact')) {
    const last = s.wave === bands[id].length
    s.incoming = true
    s.fx('approach', p, { last, wave: s.wave + 1, total: waveTotal(id) })
    s.later(last ? 1.48 : 1.02, () => {
      s.incoming = false
      nextWave(s)
    })
    return
  }
  if (id === 2 && t >= s.nextWave) {
    let count = living.length
    for (const q of living)
      if (q.kind === 'shrine' && count < 8) {
        s.reinforced = true
        unit(s, 'dead', q.x + 1.2, q.z, 0.1)
        count++
      }
    s.nextWave = t + 6
  }
  if (t < s.hazardAt) return
  const n = s.hazardIndex++,
    side = n % 2 ? -1 : 1
  if (id === 3) {
    const x = clamp(p.x, -r.w + 4, r.w - 4)
    for (let i of [-1, 0, 1])
      s.tell({
        name: 'pipe',
        x: x + i * 4,
        z: r.h * side,
        a: side === 1 ? Math.PI : 0,
        r: r.h * 2,
        width: 2.55,
        len: 1.51 + (i + 1) * 0.36,
        shape: 'line',
        strength: 12,
      })
    s.hazardAt = t + 4.88
  } else if (id === 12) {
    for (const k of [-1, 1]) {
      s.tell({
        name: 'spill',
        x: k * 6,
        z: -r.h,
        a: 0,
        r: r.h * 2,
        width: 2,
        len: 1.16 + (k === side ? 0.63 : 0),
        shape: 'line',
        strength: 17,
      })
    }
    s.tell({
      name: 'spill',
      x: -r.w,
      z: p.z,
      a: Math.PI / 2,
      r: r.w * 2,
      width: 1.89,
      len: 1.85,
      shape: 'line',
      strength: 13,
    })
    s.hazardAt = t + 3.53
  } else if (id === 14) {
    // One volume writes the line of the current chase, the other ignites
    // the next steps along it. Neither retargets after the warning appears.
    for (const q of living.filter((y) => y.kind === 'pact')) {
      const a = p.running ? p.move : heading(q, p)
      if (q.x < 0) {
        const start = at(p, a, -3.7)
        s.tell({
          name: 'edict',
          owner: q,
          ...start,
          shape: 'line',
          a,
          r: 15.1,
          width: 3.22,
          len: 1.26,
          strength: 19,
        })
      } else {
        for (let i = 0; i < 2; i++) {
          const spot = at(p, a, p.running ? 2.36 + 4.62 * i : 3.61 * i)
          s.tell({
            name: 'emberSeal',
            owner: q,
            ...spot,
            shape: 'circle',
            r: 2.47,
            len: 1.08 + i * 0.61,
            strength: 17,
          })
        }
      }
    }
    s.hazardAt = t + 2.94
  } else if (id === 15) {
    // Alternate the inner and outer teeth. The same rings can hurt the pack.
    const bank = n % 2,
      [inner, outer] = briarBanks[bank]
    s.tell({ name: 'briar', x: 0, z: 0, shape: 'ring', bank, inner, r: outer, len: 1.59, strength: 22 })
    s.hazardAt = t + 2.91
  } else s.hazardAt = Infinity
  if (s.boss) s.hazardAt += 1.45
}
