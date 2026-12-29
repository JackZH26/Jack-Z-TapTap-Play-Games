// Distances are metres. A wave is authored in time-to-encounter space, so that
// the opening stays fair at any frame rate, including when a tab is restored.
export const STEP = 1.605
export const CAT_RADIUS = 0.146
export const FLIGHT_TIME = 3.38
export const DT = 1 / 120
export const SPEED = 4.4
export const RESCUE_AT = 50
export const RESCUE_SCORE = 999
export const RESCUE_TIME = 7.4
export const STOP_TIME = 1.78
export const RESCUE_FRAME = Math.ceil(RESCUE_AT / (SPEED * DT))
// Keep the draw independent of the road generator. New attempt IDs have a
// uniformly sampled prefix in [0, 4294967200), exactly divisible by 100.
// Old saves and demo runs without a ticket do not enter a new lottery.
export const DRAW_LIMIT = 4294967200
export const ticketOf = (id) => (id ? Number.parseInt(id.slice(0, 8), 16) : null)
export const winningTicket = (ticket) =>
  Number.isInteger(ticket) && ticket >= 0 && ticket < DRAW_LIMIT && ticket % 100 === 0
export const finished = (g) => g.scene === 'lost' || g.scene === 'saved'
export const rescuing = (g) => g.scene === 'rescue' || g.scene === 'saved'
export const CROSS_TIME = 0.235
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
export const mix = (a, b, t) => a + (b - a) * t
export function ease(a, b, x) {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export function randomFrom(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let x = Math.imul(a ^ (a >>> 15), 1 | a)
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296
  }
}
export const choose = (r, items) => items[Math.floor(r() * items.length)]
export const COATS = [
  ['橘白虎斑', 0xef9953, 0xaa4e23, 0xfff2db, 0xb2d182],
  ['英短蓝猫', 0x889ab1, 0x52617c, 0xb7c3cd, 0xffb740],
  ['海豹重点暹罗', 0xead1b2, 0x49343a, 0xffedd5, 0x57c7f5],
  ['三花田园猫', 0xfff2e9, 0x302c36, 0xd67936, 0x9bc45c],
  ['银虎斑美短', 0xb9bfcb, 0x393542, 0xfff8ec, 0x9dca74],
  ['奶牛猫', 0x302f37, 0x171827, 0xfff5ea, 0xebc447],
  ['异瞳白猫', 0xf7f5f4, 0xe3dadd, 0xfffffb, 0x7ccce8],
  ['海双布偶', 0xfaf0dd, 0x786464, 0xffffff, 0x68b9fa],
  ['孟加拉豹猫', 0xd8a46c, 0x442926, 0xffdfb2, 0x9dcc7b],
  ['孟买黑猫', 0x292631, 0x14141e, 0x574c4a, 0xe69532],
  ['蓝乳玳瑁', 0x737588, 0xeac19c, 0xfff2e6, 0xe6cb5d],
  ['金渐层', 0xf1ba74, 0x9e653a, 0xfff1d8, 0x72c998],
]
export function pickCat(previous = -1, rng = Math.random) {
  if (!COATS[previous]) return Math.floor(rng() * COATS.length)
  const x = Math.floor(rng() * (COATS.length - 1))
  return x + Number(x >= previous)
}
// width, overall length, roof height, tyre radius, category, caption
export const FLEET = {
  cab: [1.8, 4.64, 1.5, 0.326, 'saloon', '海派出租车'],
  saloon: [1.84, 4.84, 1.44, 0.338, 'saloon', '轿车'],
  coupe: [1.93, 4.58, 1.29, 0.345, 'saloon', '跑车'],
  ev: [1.9, 4.97, 1.49, 0.355, 'saloon', '电动轿车'],
  suv: [1.99, 4.82, 1.81, 0.389, 'saloon', '越野车'],
  hatch: [1.69, 3.86, 1.53, 0.304, 'saloon', '两厢车'],
  mpv: [1.89, 4.88, 1.59, 0.32, 'saloon', '旅行车'],
  van: [2.02, 5.64, 2.55, 0.37, 'van', '厢式面包车'],
  bus: [2.49, 11.82, 3.44, 0.487, 'bus', '长途客车'],
  box: [2.39, 8.12, 3.64, 0.46, 'box', '厢式货车'],
  semi: [2.54, 15.5, 4.02, 0.514, 'semi', '集装箱卡车'],
  tank: [2.49, 12.82, 3.74, 0.51, 'tank', '罐车'],
  reefer: [2.52, 13.7, 3.92, 0.506, 'semi', '冷藏车'],
}
export const FLEET_IDS = Object.keys(FLEET)
export const SHIFTS = ['并排行车', '交错变道', '重车夜班', '连续突围']
export function calendar(now = Date.now()) {
  // The same Shanghai calendar day applies across all devices.
  const day = Math.floor((now + 8 * 3600000) / 86400000)
  const week = Math.floor((day + 3) / 7)
  return { day, week, shift: week % 4, seed: (day * 2654435761) >>> 0 }
}
const cars = ['cab', 'saloon', 'ev', 'coupe', 'hatch', 'suv', 'mpv']
const heavy = ['semi', 'tank', 'box', 'reefer', 'bus']
const ordinary = [...cars, 'cab', 'saloon', 'ev', 'van', 'suv', 'box']
const offset = (slot) => slot * STEP
// A single swipe reaches the lane divider. A second one reaches the next lane.
// The generator only stores a rolling window. A wave gets a stable random
// stream of its own. Resuming never changes cars already seen by the player.
export function buildRoute(seed, shift = -1) {
  const road = { seed, shift, waves: [], traffic: [], next: 2.95, index: 0, side: 1 }
  extend(road, 0)
  return road
}
export function extend(road, now) {
  const { seed, shift, waves, traffic } = road
  const night = shift >= 0
  while (waves.length && waves[0].t < now - 1.8) {
    traffic.splice(0, waves.shift().group.length)
  }
  while (road.next < now + 8.5) {
    const i = road.index++,
      t = road.next
    const r = randomFrom((seed ^ Math.imul(i + 5, 0x9e3779b1)) >>> 0)
    const difficulty = clamp(t / 70)
    let side = r() < 0.5 ? -1 : 1
    const stages = [
      [[0]],
      [
        [-2, 0],
        [0, 2],
      ],
      [
        [-1, 2],
        [-2, 1],
      ],
      [
        [-2, 0, 2],
        [-2, 0],
        [0, 2],
      ],
      [
        [-2, 1],
        [-1, 2],
      ],
      [
        [-1, 1],
        [-2, 2],
      ],
      [
        [-2, 0, 2],
        [-2, 0],
        [0, 2],
      ],
      [
        [-1, 1],
        [-1, 2],
        [-2, 1],
        [-2, 2],
      ],
    ]
    // A wave centred over both dashed lines forces a lane choice.
    const pool = i < 6 ? stages[i] : stages[3 + ((i - 6) % 5)]
    let slots = choose(r, pool)
    if (night && t * SPEED >= 150) {
      if (shift === 0 && i % 3 === 1) slots = [-2, 0, 2]
      if (shift === 1 && i % 2) slots = [-1, 2]
      if (shift === 3 && i % 4 === 2) slots = [-1, 1]
    }
    // A short pair after the learner stretch: dash-gap-dash leaves only
    // the dividers; the smaller vehicles behind close both of them. The
    // leaders are short so even a late crossing has room to finish.
    const pair = t * SPEED > 89 && (i % 9 === 6 || i % 9 === 7)
    if (pair) slots = i % 9 === 6 ? [-2, 0, 2] : [-1, 1]
    // Teach the two opposite choices before combining them at full speed.
    if (i === 3) slots = [-2, 0, 2]
    if (i === 5) slots = [-1, 1]
    if (slots.some((s) => Math.abs(s) === 1) && i % 2 === 0) side = -road.side
    slots = slots.map((s) => s * side).sort((a, b) => a - b)
    const safe = [-2, -1, 0, 1, 2].filter((s) => !slots.includes(s))
    const speed = 22.6 + 4.6 * difficulty + r() * 1.6
    const group = []
    for (const slot of slots) {
      const straddle = Math.abs(slot) === 1
      const isBig = r() < (shift === 2 && t * SPEED >= 150 ? 0.76 : 0.19) + difficulty * 0.14
      let type = choose(r, isBig ? heavy : ordinary)
      if (i === 0) type = choose(r, ['cab', 'saloon', 'suv'])
      if (i === 1 && slot === 0) type = 'semi'
      if (i === 3 && slot === 0) type = 'box'
      if (straddle && !(shift === 2 && t * SPEED >= 150)) type = choose(r, [...cars, 'van'])
      if (pair) type = choose(r, cars)
      const [width, len] = FLEET[type]
      // Keep the two visible wheels on either side of a safe seam.
      const x = offset(slot) + (r() - 0.5) * Math.min(0.33, (STEP - width * 0.5 - CAT_RADIUS - 0.12) * 2)
      const startX = straddle ? slot * 2 * STEP : x + (r() - 0.5) * 0.34
      const stagger = pair ? 0.095 : i === 1 ? 0.264 : 0.32 - 0.077 * difficulty
      const when = t + (i === 0 ? 0 : ((i % 3 === 1 ? slot * 0.29 : 0) + (r() - 0.5) * 0.78) * stagger)
      let v = speed + (r() - 0.5) * 2.7 - (len > 9 ? 1.55 : 0)
      // Bound the closing speed all the way to the far visible edge. A
      // fast earlier car must already be clear when a slow truck appears.
      for (const lead of traffic) {
        if (lead.wave >= i) continue
        const enters = lead.when - 146 / lead.v
        v = Math.max(v, (146 + lead.len + 0.8) / (when - enters))
      }
      const car = {
        id: i * 3 + group.length,
        wave: i,
        type,
        paint: Math.floor(r() * 7),
        slot,
        width,
        len,
        x,
        startX,
        when,
        v,
        turn: straddle ? -slot : 0,
        clear: when + (len + 0.17) / v,
      }
      traffic.push(car)
      group.push(car)
    }
    waves.push({ i, t, slots, safe, group })
    road.side = side
    const breather = i > 5 && i % 11 === 0
    if (pair && i % 9 === 6) {
      road.next += mix(1.39, 1.058, clamp((t * SPEED - 91) / 214))
      continue
    }
    road.next +=
      mix(2.11, 1.38, difficulty) +
      (r() - 0.5) * 0.26 +
      (group.some((c) => c.len > 10) ? 0.25 : 0) -
      (shift === 3 && t * SPEED >= 150 ? 0.08 : 0) +
      (breather ? 0.74 : 0)
  }
}
export const frontAt = (car, t) => car.v * (car.when - t)
export function lateralAt(car, front) {
  return mix(car.startX, car.x, ease(car.turn ? 49 : 42, car.turn ? 19 : 9, front))
}
export const makeRun = (seed, cat, shift = -1, id = '') => ({
  ticket: ticketOf(id),
  course: buildRoute(seed, shift),
  cat,
  frame: 0,
  t: 0,
  x: 0,
  target: 0,
  dx: 0,
  scene: 'run',
  clock: 0,
  lastNear: -99,
  chain: 0,
  topChain: 0,
  near: 0,
  dodged: 0,
  swipes: 0,
  lastSwipe: -99,
  inputs: [],
  hit: null,
  phase: -1,
  doublePasses: 0,
  precise: 0,
  closeWave: -1,
})
export const walked = (g) => Math.floor(g.t * SPEED + 1e-8)
export const metres = (g) => (g.scene === 'saved' ? RESCUE_SCORE : walked(g))
export function swipe(g, direction) {
  if (g.scene !== 'run' || !direction) return false
  const next = clamp(g.target + Math.sign(direction), -2, 2)
  if (next === g.target) return false
  // A late dodge only counts if the cat was actually in the path of
  // that vehicle. The gain is a personal feat, never extra distance.
  for (const c of g.course.traffic) {
    if (c.when > g.t && c.when - g.t <= 0.525 && Math.abs(g.x - c.x) < c.width * 0.5 + CAT_RADIUS)
      c.late = true
  }
  g.target = next
  g.swipes++
  g.inputs.push(Math.sign(direction) * (g.frame + 1))
  g.lastSwipe = g.t
  return true
}
export function section(g) {
  return Math.floor(metres(g) / 50)
}
const noop = () => {}
// Fixed 120 Hz steps from the game loop keep the swept distances under 25 cm.
export function tick(g, dt, emit = noop) {
  if (g.scene !== 'run') {
    if (finished(g)) return
    g.clock += dt
    const safe = g.scene === 'rescue'
    if (safe) {
      if (g.clock >= 1.54 && g.clock - dt < 1.54) emit('doorOpen')
      if (g.clock >= 3.12 && g.clock - dt < 3.12) emit('pickedUp')
      if (g.clock >= 5.96 && g.clock - dt < 5.96) emit('doorClose')
    }
    if (g.clock + 1e-9 >= (safe ? RESCUE_TIME : FLIGHT_TIME)) {
      g.scene = safe ? 'saved' : 'lost'
      emit('settle', g.scene)
    }
    return
  }
  g.t = ++g.frame * DT
  if (g.t + 7.5 > g.course.next) extend(g.course, g.t)
  const next = g.target * STEP
  const d = next - g.x
  const v = clamp(d * 19, -STEP / CROSS_TIME, STEP / CROSS_TIME)
  g.dx = mix(g.dx, v, 1 - Math.exp(-dt * 31))
  g.x += g.dx * dt
  if (Math.abs(d) < 0.001 && Math.abs(g.dx) < 0.05) {
    g.x = next
    g.dx = 0
  }
  if (g.t - g.lastNear > 3.0) g.chain = 0
  const phase = section(g)
  if (phase !== g.phase) {
    if (g.phase >= 0) emit('clear', g.phase)
    g.phase = phase
    emit('road', phase)
  }
  for (const c of g.course.traffic) {
    const front = frontAt(c, g.t)
    if (front > 0.17 || c.passed) continue
    const gap = Math.abs(g.x - c.x) - c.width * 0.5 - CAT_RADIUS
    if (front >= -c.len - 0.17) {
      if (gap < 0) {
        g.scene = 'flight'
        g.hit = { car: c.id, type: c.type, side: g.x < c.x ? -1 : 1, relative: front }
        g.clock = 0
        emit('collision', g.hit)
        return
      }
      c.gap = Math.min(c.gap ?? 100, gap)
    } else {
      c.passed = true
      g.dodged++
      if (c.gap < 0.76) {
        g.near++
        g.chain++
        g.topChain = Math.max(g.topChain, g.chain)
        g.lastNear = g.t
        const twin = g.closeWave === c.wave
        if (twin) g.doublePasses++
        if (c.late) g.precise++
        g.closeWave = c.wave
        emit('near', { side: g.x < c.x ? 1 : -1, chain: g.chain, twin, late: c.late === true })
      } else emit('pass', c.id)
    }
  }
  // Exactly one opportunity, after surviving the step crossing 50 metres.
  // A pause, a frame-rate change or a restore cannot buy another chance.
  if (g.frame === RESCUE_FRAME && winningTicket(g.ticket)) {
    g.scene = 'rescue'
    g.clock = 0
    emit('rescue')
  }
}
export function snapshot(g) {
  const { course, ...state } = g
  const { traffic, ...road } = course
  return { ...state, road }
}
export function restore({ road, ...state }) {
  const { seed, shift, waves } = road
  if (
    !Number.isFinite(seed) ||
    !Number.isInteger(shift) ||
    shift < -1 ||
    shift > 3 ||
    !COATS[state.cat] ||
    !['run', 'flight', 'rescue'].includes(state.scene) ||
    (state.ticket != null &&
      (!Number.isInteger(state.ticket) || state.ticket < 0 || state.ticket >= DRAW_LIMIT)) ||
    !Number.isFinite(state.clock) ||
    state.clock < 0 ||
    (state.scene === 'rescue' &&
      (state.hit ||
        state.frame !== RESCUE_FRAME ||
        !winningTicket(state.ticket) ||
        state.clock >= RESCUE_TIME)) ||
    (state.scene === 'run' && state.frame >= RESCUE_FRAME && winningTicket(state.ticket)) ||
    !Number.isFinite(state.t) ||
    state.t < 0 ||
    !Number.isSafeInteger(state.frame) ||
    !Array.isArray(state.inputs) ||
    !Array.isArray(waves) ||
    !waves.length ||
    waves.length > 18 ||
    !Number.isFinite(road.next) ||
    Math.abs(road.next - state.t) > 13 ||
    !Number.isFinite(state.clock) ||
    !Number.isFinite(state.x) ||
    Math.abs(state.x) > 3.3 ||
    !Number.isInteger(state.target) ||
    Math.abs(state.target) > 2
  )
    throw Error('无效存档')
  const traffic = waves.flatMap((w) => w.group)
  if (
    !traffic.length ||
    !traffic.every(
      (c) =>
        Object.hasOwn(FLEET, c.type) &&
        [c.id, c.when, c.width, c.len, c.v, c.x, c.startX, c.slot, c.clear, c.paint].every(Number.isFinite),
    ) ||
    !Number.isSafeInteger(road.index) ||
    !Number.isInteger(state.cat) ||
    state.frame < 0 ||
    state.frame * DT !== state.t ||
    !Number.isFinite(state.dx) ||
    !state.inputs.every(Number.isSafeInteger) ||
    (state.scene === 'flight' && !traffic.some((c) => c.id === state.hit?.car && c.type === state.hit?.type))
  ) {
    throw Error('车流存档损坏')
  }
  return { doublePasses: 0, precise: 0, closeWave: -1, ticket: null, ...state, course: { ...road, traffic } }
}
