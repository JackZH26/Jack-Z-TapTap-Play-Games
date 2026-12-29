import {
  alarm,
  clockScene,
  choir,
  guideStar,
  interlude,
  interactionPoint,
  firefly,
  mirrorP,
} from './encounters'
// All gesture space is normalized to the current canvas. Never persist a pointer id.
import { Clockwork, PLANETS, wrappedDelta, orbitAngle } from './codevember/motion'
import { orbHeight } from './codevember/caustic'
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export function smooth(a, b, x) {
  const f = clamp((x - a) / (b - a))
  return f * f * (3 - 2 * f)
}
export const mix = (x, y, u) => x + (y - x) * u
export const tint = ['#ffb553', '#62efef', '#ff8bb9', '#b3f975']
export const dist = (a, b, ar = 1) => Math.hypot((a.x - b.x) * ar, a.y - b.y)
export const stages = ['失时站台', '百年潮汐', '海底飞行', '水下太阳', '发条宇宙', '回程一秒', '回到站台']
export const fishNames = ['琥珀', '冰蓝', '珊瑚', '青萤']
export const tracks = ['向阳林冠', '深海根系']
export const contracts = ['追上落日', '深潜不失手', '逆转星仪', '一秒圆满']
export const medals = (d) => [
  d.route === 1 && d.perfect,
  d.path === 1 && d.misses === 0,
  d.reverse && d.precise,
  d.timing === 3,
]
export const score = (d) =>
  d.marks * 60 +
  (d.perfect ? 100 : 0) +
  (d.path ? 100 : 0) +
  Math.max(0, 180 - d.misses * 30) +
  (d.chain ? 100 : 0) +
  (d.precise ? 120 : 0) +
  (d.reverse ? 70 : 0) +
  d.timing * 50
const durations = [0, 0, 2.35, 2.75, 3.12, 3.2, 3.35]
export function startJourney(route, marks, perfect, sun) {
  return {
    c: 1,
    st: 0,
    beats: 0,
    notes: 0,
    lights: 0,
    mirror: false,
    tuned: false,
    route,
    marks,
    perfect,
    age: 0,
    path: -1,
    step: 0,
    fish: -1,
    misses: 0,
    failed: false,
    chain: false,
    timing: 0,
    precise: false,
    reverse: false,
    angle: 0,
    spin: 0,
    turn: 0,
    focus: 0,
    travel: 0,
    phase: 0,
    record: [],
    start: sun,
    x: 0.29,
    y: 0.63,
    tx: 0.29,
    ty: 0.63,
    face: 1.1,
    bank: 0,
    drive: 0,
    heat: 0,
    transition: 0,
    origin: null,
    delay: 0,
    hold: 0,
    stageTime: 0,
    ripple: 0,
    rx: 0.5,
    ry: 0.5,
  }
}
export function orb(d) {
  return { x: 0.5, y: 0.49 - (orbHeight(d.st + 5) - 3) * 0.068 }
}
export function school(d, i) {
  const a = d.st * 0.51 + i * 2.1
  return { x: (i % 2 ? 0.773 : 0.227) + 0.05 * Math.sin(a), y: (i < 2 ? 0.32 : 0.655) + 0.059 * Math.cos(a) }
}
export const calibrating = (d) => d.c === 4 && d.tuned === false
export const planet = (d) => (calibrating(d) ? (d.fish === 3 ? 3 : 4) : ([3, 1, 2, 4][d.fish] ?? 3))
export const target = (d) =>
  calibrating(d) ? (d.path === 1 ? 5.05 : 0.28) : (d.destination ?? [0.44, 0.23, 1.9, 0.57][d.fish] ?? 0.44)
export const error = (d) => wrappedDelta(target(d), orbitAngle(planet(d), d.angle))
export const gatePosition = (d, i = d.step) => {
  const deep = d.path === 1
  const route = deep
    ? [
        [0.68, 0.62],
        [0.26, 0.52],
        [0.58, 0.29],
        [0.76, 0.55],
        [0.4, 0.68],
        [0.22, 0.37],
        [0.63, 0.37],
      ]
    : [
        [0.31, 0.32],
        [0.53, 0.48],
        [0.73, 0.32],
        [0.57, 0.62],
        [0.36, 0.46],
      ]
  const [x, y] = route[i % route.length]
  const a = d.stageTime * (deep ? 1.62 : 0.95) + i * 2.14
  const back = d.tide === 1,
    storm = d.tide === 2
  const flip = back || (storm && i % 2)
  return {
    x: (flip ? 1 - x : x) + Math.cos(a) * (deep ? 0.092 : 0.04),
    y: (storm ? 0.98 - y : y) + Math.sin(a) * 0.063,
  }
}
// The blue undertow pulls away from a tap. Hold the second, fourth
// and sixth gates or sustain a drag through them. Storm inverts this rhythm.
export const undertow = (d) => d.c === 2 && d.path === 1 && d.step % 2 === (d.tide === 2 ? 0 : 1)
export function seaGoal(d) {
  return d.path === 1 ? 7 : 5
}
export function syncWindow(d) {
  // Release at the expanding rim. The last return needs a shorter launch.
  const lengths = [
    [1.35, 1.08, 0.82],
    [0.94, 1.5, 1.15],
    [1.16, 0.79, 1.62],
  ]
  const p = d.hold / lengths[d.tide || 0][d.step % 3]
  return Math.min(p, 1.65)
}
export function timePoint(d) {
  return [
    { x: 0.68, y: 0.38 },
    { x: 0.3, y: 0.53 },
    { x: 0.54, y: 0.36 },
  ][d.step % 3]
}
export function interactive(d) {
  return d.st > (d.c === 1 ? 1.36 : 0.45) && !d.transition && d.c < 6 && !d.failed
}
export function director({ sound, notify, save, finish }) {
  const clock = new Clockwork()
  clock.speed = 0
  let fingers = new Map(),
    lastGap = 0,
    primary = null,
    grabbing = false,
    desired = null
  let orbitHeld = false,
    lastPitch = 0,
    grip = null
  let ar = 1,
    minSide = 1
  function resize(w, h) {
    ar = w / h
    minSide = Math.min(1, ar)
  }
  function go(d, x, y) {
    d.tx = clamp(x, 0.105, 0.895)
    d.ty = clamp(y, 0.19, 0.77)
  }
  function impulse(d, p, n = 1) {
    d.rx = p.x
    d.ry = p.y
    d.ripple = 1
    d.heat = n
    sound.fly(n, p.x, d.c)
  }
  function cancel(d, onResize = false) {
    // After a tap is released, rotation must not erase a committed
    // destination while Peter is still flying towards it.
    const accepted =
      onResize &&
      primary === null &&
      d &&
      !d.transition &&
      ((d.c === 1 && desired === 'dive') ||
        (d.c === 2 && d.path === -1 && Number.isInteger(desired)) ||
        (d.c === 3 && (desired === 'orb' || Number.isInteger(desired))))
        ? desired
        : null
    primary = null
    fingers.clear()
    lastGap = 0
    grabbing = false
    orbitHeld = false
    desired = accepted
    grip = null
    if (d) {
      d.hold = 0
      d.spin = 0
      d.pressure = 0
      d.link = false
      d.tether = false
    }
    if (!clock.dragging) clock.reset()
    if (clock.dragging) clock.endTurn(true)
    lastPitch = 0
  }
  function next(d, p) {
    cancel(d)
    d.origin = { x: d.x, y: d.y }
    d.start = p
    d.transition = 0.0001
    sound.cross(d.c)
    notify('pass', d.c)
    save()
  }
  function enter(d) {
    const c = ++d.c
    Object.assign(d, {
      transition: 0,
      st: 0,
      step: 0,
      phase: 0,
      delay: 0,
      stageTime: 0,
      travel: 0,
      heat: 0.64,
      focus: 0,
    })
    desired = null
    if (c === 4) {
      clock.reset()
      clock.speed = 0
      d.angle = 0
      d.tuned = false
      d.lights = 0
    }
    go(d, c === 5 ? 0.29 : 0.25, c === 4 ? 0.63 : 0.57)
    notify('enter', c)
    save()
  }
  function pinch() {
    const [p, q] = fingers.values()
    return dist(p, q, ar)
  }
  function releaseCheck(d) {
    if (d.c !== 5 || d.delay > 0 || d.failed) return
    const f = syncWindow(d)
    d.hold = 0
    if (f < 0.69 || f > 1.29) {
      d.failed = true
      notify('fail', f < 0.69 ? 'early' : 'late')
      sound.fail()
      save()
      return
    }
    const exact = Math.abs(f - 1) < 0.11
    if (exact) {
      d.timing++
      if (d.step === 0 && d.beats === 2) sound.bell(1, 0.63)
      if (d.step === 1 && d.notes === 3) sound.sing(d.fish, 2, 0.29)
      if (d.step === 2 && d.lights === 2) sound.twinkle(2, 0.53)
    }
    d.focus = exact ? 1 : 2
    d.delay = 1.22
    go(d, timePoint(d).x, timePoint(d).y)
    impulse(d, timePoint(d), 1.08)
    sound.chime(d.step + 2, timePoint(d).x)
    notify('choice', exact ? 'resonance' : 'window')
    save()
  }
  function retry(d) {
    d.failed = false
    d.hold = 0
    d.delay = 0
    cancel(d)
    notify('retry', d.c)
    save()
  }
  function touchFriend(d, p, drag = false) {
    const aim = interactionPoint(d, ar)
    const hit = (r) => dist(aim, p, ar) <= Math.max(0.042, r * minSide)
    if (clockScene(d)) {
      if (drag || d.beats >= 2) return
      const a = alarm(d, ar)
      if (!a.ready || dist(a.face, p, ar) > a.radius * 1.73 + 0.027 * minSide) return
      if ((d.tapTime ?? -2) > d.st - 0.2) return
      d.tapTime = d.st
      if (!a.hit) {
        d.offbeat = (d.offbeat || 0) + 1
        d.badAt = d.st
        sound.note(174, 0.44, 0.084, 0, 110)
        notify('choice', 'clock-wait')
        save()
        return
      }
      d.beats++
      d.struckAt = d.st
      d.badAt = -9
      go(d, aim.x - (0.16 * minSide) / ar, aim.y - 0.316 * minSide)
      impulse(d, aim, 0.75)
      sound.bell(d.beats, aim.x)
      notify('choice', 'bell-' + d.beats)
      save()
      return
    }
    if (choir(d)) {
      if (!hit(0.099)) {
        if (drag) go(d, p.x, p.y)
        if (!drag) d.wrongAt = d.st
        return
      }
      if (!d.notes) {
        d.link = true
        d.tether = false
      }
      d.notes = (d.notes || 0) + 1
      d.sungAt = d.st
      d.wrongAt = -9
      go(d, aim.x, aim.y)
      impulse(d, aim, 0.72)
      sound.sing(d.fish, d.notes, aim.x)
      if (d.notes === 3) {
        grabbing = d.link
        desired = null
        d.tether = false
      }
      notify('choice', 'pearl-' + d.notes)
      save()
      return
    }
    if (guideStar(d)) {
      if (drag || d.lights >= 2) return
      const a = firefly(d, ar)
      if (d.lights === 1 && d.st - d.litAt < 0.42) return
      if (!hit(0.142) && dist(a, p, ar) > a.size * 0.57) return
      d.lights = (d.lights || 0) + 1
      d.litAt = d.st
      go(d, aim.x + ((aim.x < 0.5 ? 0.1 : -0.1) * minSide) / ar, aim.y + 0.092 * minSide)
      impulse(d, aim, 0.87)
      sound.twinkle(d.lights, aim.x)
      notify('choice', 'firefly-' + d.lights)
      save()
    }
  }
  function down(d, id, p) {
    if (!interactive(d) || fingers.size >= 2) return
    fingers.set(id, p)
    if (primary !== null) {
      lastGap = pinch()
      if (d.c === 1) desired = null
      return
    }
    primary = id
    desired = null
    if (interlude(d)) {
      touchFriend(d, p)
      return
    }
    if (d.delay > 0 && d.c === 5) {
      fingers.delete(id)
      primary = null
      return
    }
    if (d.c === 1) {
      if (d.age === 1 && dist(p, mirrorP(d), ar) < 0.163 * minSide) {
        desired = 'dive'
        grip = p
        go(d, mirrorP(d).x, mirrorP(d).y)
      } else go(d, p.x, p.y)
    }
    if (d.c === 2) {
      if (d.path === -1) {
        desired = p.y < 0.5 ? 0 : 1
        const start = desired ? { x: 0.68, y: 0.65 } : { x: 0.32, y: 0.33 }
        go(d, start.x, start.y)
      } else {
        d.steer = true
        go(d, p.x, p.y)
      }
    }
    if (d.c === 3) {
      if (d.fish === -1) {
        let best = Math.max(0.162 * minSide, 0.105)
        for (let i = 0; i < 4; i++) {
          const value = dist(school(d, i), p, ar)
          if (value < best) {
            best = value
            desired = i
          }
        }
        if (desired !== null) {
          d.link = true
          d.tether = false
          const q = school(d, desired)
          go(d, q.x, q.y)
        } else go(d, p.x, p.y)
      } else {
        const q = orb(d)
        if (dist(q, p, ar) < minSide * 0.163) {
          desired = 'orb'
          go(d, q.x, q.y)
        } else go(d, p.x, p.y)
      }
    }
    if (d.c === 4) {
      clock.reset()
      clock.speed = 0
      clock.clock = d.angle
      clock.beginTurn()
      d.spin = 0
      orbitHeld = true
      grip =
        id !== -7 && d.world && dist(p, d.world, ar) < Math.max(0.14 * minSide, 0.067)
          ? { p, from: { ...d.world }, to: { ...d.lock }, delta: error(d), prev: 0 }
          : null
    }
    if (d.c === 5) {
      d.hold = 0.001
      d.cued = false
    }
    impulse(d, p, 0.65)
  }
  function move(d, id, p) {
    const a = fingers.get(id)
    if (!a || !interactive(d)) return
    fingers.set(id, p)
    if (fingers.size === 2 && d.c === 1) {
      desired = null
      const n = pinch()
      d.age = clamp(d.age + (n - lastGap) / (0.6 * minSide))
      lastGap = n
      go(d, 0.27 + 0.46 * d.age, 0.63 - 0.34 * d.age)
      return
    }
    if (id !== primary) return
    if (interlude(d)) {
      touchFriend(d, p, true)
      return
    }
    if (d.c === 1) {
      if (desired === 'dive') {
        if (dist(p, grip, ar) < 0.065 * minSide) return
        desired = null
      }
      d.age = clamp(d.age + (a.y - p.y) / 0.45)
      if (desired !== 'dive') go(d, 0.27 + 0.46 * d.age, 0.63 - 0.34 * d.age)
    }
    if (d.c === 2 && d.path !== -1) {
      d.steer = true
      go(d, p.x, p.y)
    }
    if (d.c === 3) {
      const q = orb(d)
      const arrived = dist(q, p, ar) < 0.103 * minSide
      // Latch the gesture at the finger, even if the pilot is still catching up.
      if (d.link && arrived) d.tether = true
      if (d.fish !== -1) {
        go(d, p.x, p.y)
        if (arrived) {
          desired = 'orb'
          go(d, q.x, q.y)
        }
      }
    }
    if (d.c === 4 && orbitHeld) {
      const dx = p.x - a.x,
        dy = p.y - a.y
      const r = Math.hypot((p.x - 0.5) * ar, 0.5 - p.y)
      // Horizontal swipes and circular movements share the physical clock.
      const phi = (z) => Math.atan2(0.5 - z.y, (z.x - 0.5) * ar)
      let delta = clamp(
        Math.abs(dx) > Math.abs(dy) * 1.4
          ? dx * (Math.abs(error(d)) < 0.4 ? 3.4 : 6)
          : r > 0.09 * minSide
            ? wrappedDelta(phi(p), phi(a))
            : -dy * 5,
        -0.52,
        0.52,
      )
      if (grip) {
        // A direct drag from the lit planet sweeps the orbital arc in proportion
        // to distance along the projected chord. Free swipes retain inertia.
        const ux = (grip.to.x - grip.from.x) * ar,
          uy = grip.to.y - grip.from.y
        const k = ((p.x - grip.p.x) * ar * ux + (p.y - grip.p.y) * uy) / (ux * ux + uy * uy || 1)
        const end =
          dist(p, grip.to, ar) < Math.max(0.078 * minSide, 0.029) && dist(p, grip.p, ar) > 0.021 * minSide
            ? 1
            : clamp(k, -0.45, 1.22)
        delta = grip.delta * (end - grip.prev)
        grip.prev = end
      }
      if (Math.abs(delta) > 0.0001) {
        desired = null
        clock.turn(planet(d), delta)
        d.turn += delta
        d.spin = id === -7 ? 0 : clamp(d.spin * 0.48 + delta * 6, -1.12, 1.12)
        d.focus = 0
      }
    }
  }
  function up(d, id, cancelled = false) {
    if (!fingers.has(id)) return
    const endPoint = fingers.get(id)
    fingers.delete(id)
    if (id !== primary) return
    primary = null
    fingers.clear()
    if (cancelled) {
      cancel(d)
      desired = null
      return
    }
    if (d.c === 3) {
      grabbing = false
      d.link = false
    }
    if (d.c === 2) d.pressure = 0
    if (d.c === 4 && !orbitHeld) return
    if (d.c === 4) {
      // Finish under the fingertip even if inertia moved the planet since
      // the previous rendered frame. A tap alone never advances the chapter.
      if (
        id !== -7 &&
        d.lock &&
        Math.abs(d.turn) > 0.01 &&
        dist(endPoint, d.lock, ar) < Math.max(0.067 * minSide, 0.029) &&
        (grip?.prev || Math.abs(d.spin) > 0.02)
      ) {
        const correction = wrappedDelta(target(d), orbitAngle(planet(d), clock.windingClock))
        clock.turn(planet(d), correction)
        d.turn += correction
      }
      const predicted = wrappedDelta(target(d), orbitAngle(planet(d), clock.windingClock))
      const direct = error(d)
      if (Math.abs(direct) < 0.221 && Math.abs(predicted) > 0.221) clock.targetClock = clock.clock
      clock.endTurn()
      if (Math.abs(direct) < 0.221 || Math.abs(predicted) < 0.32 || Math.abs(d.spin) < 0.08) d.spin = 0
      else clock.release((d.spin * PLANETS[planet(d)].teeth) / 16)
      orbitHeld = false
    }
    if (d.c === 5 && d.hold > 0) releaseCheck(d)
    save()
  }
  function tick(d, dt) {
    d.st += dt
    d.slow = d.c === 2 && fingers.size > 1
    d.stageTime += dt * (d.slow ? 0.38 : 1)
    d.heat = Math.max(0, d.heat - dt * 0.88)
    d.ripple = Math.max(0, d.ripple - dt * 0.74)
    const moving = primary !== null,
      tx = d.tx,
      ty = d.ty
    if (d.transition) {
      d.transition = clamp(d.transition + dt / durations[d.c + 1])
      const q = d.transition
      const w = smooth(0, 0.5, q),
        r = smooth(0.42, 1, q)
      go(
        d,
        mix(mix(d.origin.x, d.start.x, w), 0.24, r),
        mix(mix(d.origin.y, d.start.y, w), 0.57, r) - 0.09 * Math.sin(q * 6.28),
      )
      if (q === 1) {
        enter(d)
        return
      }
    }
    const left = d.tx - d.x,
      up = d.ty - d.y
    const rapid = d.c === 2 && d.path !== -1
    const rate = rapid ? 9 : d.c === 4 ? 5 : 6.1
    const weight = 1 - Math.exp(-dt * rate)
    d.x += weight * left
    d.y += weight * up
    const speed = clamp((Math.hypot(left * ar, up) * 5) / minSide)
    const dir =
      d.c === 4 && !guideStar(d) && !d.transition
        ? 1
        : Math.abs(left) > 0.025
          ? Math.sign(left)
          : Math.sign(d.face) || 1
    // Use a critically damped steering spring. Limit fast reversals without
    // delaying steering of the hit point itself.
    const turnTarget = dir * (1.02 + speed * 0.5),
      omega = 10
    const v = d.turnRate || 0,
      offset = d.face - turnTarget
    const delta = (v + omega * offset) * dt,
      decay = Math.exp(-omega * dt)
    d.face = turnTarget + (offset + delta) * decay
    d.turnRate = (v - omega * delta) * decay
    d.bank = mix(d.bank, clamp(up * 3.4, -0.68, 0.68), 1 - Math.exp(-dt * 5))
    d.drive = mix(d.drive, Math.max(speed, d.heat, moving ? 0.45 : 0, d.transition ? 0.9 : 0), weight)
    if (d.c === 6) {
      if (d.st >= 2.15 && !d.done) {
        d.done = true
        finish()
      }
      return
    }
    if (!interactive(d)) return
    const close = (p, tolerance = 0.072) => dist(d, p, ar) < tolerance * minSide
    if (clockScene(d)) {
      const a = alarm(d, ar)
      const mark = Math.floor((a.angle * 6) / Math.PI)
      if (d.beats < 2 && a.ready && mark !== d.lastMark) {
        sound.tick()
        d.lastMark = mark
      }
      if (d.beats === 2 && d.st - d.struckAt > 0.93) next(d, a.face)
      return
    }
    if (choir(d) || guideStar(d)) return
    if (d.c === 1) {
      if (d.age < 1) {
        d.focus = 0
        d.mirror = false
      }
      if (d.age === 1 && d.focus === 0) {
        sound.chime(3)
        notify('choice', '2126')
        d.focus = 1
        save()
      }
      if (desired === 'dive' && close(mirrorP(d))) {
        if (d.mirror) next(d, mirrorP(d))
        else {
          desired = null
          d.mirror = true
          impulse(d, d, 0.84)
          sound.chime(2, d.x)
          notify('choice', 'reflection')
          save()
        }
      }
    } else if (d.c === 2) {
      if (d.path === -1) {
        if (desired !== null && close({ x: d.tx, y: d.ty })) {
          d.path = desired
          desired = null
          d.stageTime = 0
          d.phase = 0
          sound.chime(0, d.x)
          notify('choice', tracks[d.path])
          save()
        }
      } else {
        const target = gatePosition(d)
        if (primary === -7 && d.steer && undertow(d)) go(d, target.x, target.y)
        const rate = (d.path ? 0.39 : 0.31) * (d.slow ? 0.38 : 1) * [1, 1.18, 1.4][d.tide || 0]
        d.travel += dt * rate
        d.phase = Math.min(1, d.phase + dt * rate)
        const current = undertow(d)
        const catching = current && moving && d.steer && close(target, 0.19)
        if (catching) {
          // Once Peter touches the rim he can brace there against the flow.
          go(d, target.x, target.y)
          const last = d.pressure || 0
          d.pressure = clamp(last + dt / 0.43)
          if (last < 0.5 && d.pressure >= 0.5) sound.tick()
        } else d.pressure = 0
        if (
          d.phase > 0.24 &&
          close(target, d.path ? 0.145 : 0.18) &&
          d.steer &&
          (!current || d.pressure === 1)
        ) {
          if (d.focus) notify('retry', 'eddy')
          d.focus = 0
          impulse(d, target, 0.8)
          sound.chime(d.step % 5, target.x)
          d.phase = 0
          d.step++
          d.steer = false
          d.pressure = 0
          d.record.push([d.x, d.y])
          if (d.step === seaGoal(d)) {
            cancel(d)
            d.clockAt = d.st
            d.beats = 0
            d.offbeat = 0
            go(d, 0.236, 0.3)
            notify('choice', 'clock-arrival')
            save()
            return
          }
          notify('choice', 'current-' + d.step)
          save()
        } else if (d.phase === 1) {
          // A miss costs the clean dive, never a story reset. Wait at the eddy for help.
          if (!d.focus && !catching) {
            d.focus = 1
            d.steer = false
            d.misses++
            sound.fail()
            notify('fail', 'eddy')
            save()
          }
          if (d.focus && d.steer && moving && close(target, 0.235)) {
            d.phase = 0.5
            d.focus = 0
            go(d, target.x, target.y)
            notify('retry', 'eddy')
          }
        } else d.focus = 0
      }
    } else if (d.c === 3) {
      if (d.fish === -1 && desired !== null) {
        const q = school(d, desired)
        go(d, q.x, q.y)
        if (close(q, 0.102)) {
          d.fish = desired
          d.caughtAt = d.st
          desired = null
          d.notes = 0
          d.tether = false
          d.link = false
          grabbing = false
          go(d, d.fish % 2 ? 0.65 : 0.35, 0.46)
          sound.chime(d.fish, q.x)
          notify('choice', fishNames[d.fish])
          save()
          if (moving) {
            const p = fingers.get(primary)
            go(d, p.x, p.y)
          }
        }
      } else if (d.fish !== -1) {
        const q = orb(d)
        if (
          d.tether ||
          desired === 'orb' ||
          (moving && dist(fingers.get(primary), q, ar) < 0.103 * minSide)
        ) {
          desired = 'orb'
          go(d, q.x, q.y)
          if (close(q, 0.092)) {
            d.chain = !!(d.tether || (grabbing && moving && d.link))
            if (d.chain) notify('choice', 'shoal-chain')
            next(d, q)
          }
        }
      }
    } else if (d.c === 4) {
      if (!orbitHeld && !clock.dragging && clock.targetClock === null) clock.clock = d.angle
      clock.advance(dt)
      d.angle = clock.clock
      const n = Math.round(d.angle * 1.2)
      if (n !== lastPitch) {
        lastPitch = n
        sound.tick()
      }
      const diff = Math.abs(error(d))
      if (
        !moving &&
        Math.abs(d.turn) > 0.01 &&
        diff < 0.221 &&
        Math.abs(clock.impulse) < 1.6 &&
        Math.abs((clock.targetClock ?? d.angle) - d.angle) < 0.25
      ) {
        d.focus += dt
        if (d.focus > 0.39) {
          if (calibrating(d)) {
            d.tuned = true
            d.focus = 0
            d.turn = 0
            d.tunedAt = d.st
            // Keep the carrier and all gears continuous. A new target must require a real turn.
            if (Math.abs(error(d)) < 1.1)
              d.destination = orbitAngle(planet(d), d.angle) + (d.path === 1 ? 2.04 : -2.04)
            clock.reset()
            clock.clock = d.angle
            clock.speed = 0
            impulse(d, d.lock || d, 0.81)
            sound.twinkle(2, d.x)
            notify('choice', 'inner-orbit')
            save()
            return
          }
          d.precise = diff < 0.084
          d.reverse = Math.abs(d.turn) > Math.PI
          next(d, { x: 0.5, y: 0.49 })
        }
      } else d.focus = 0
    } else if (d.c === 5) {
      if (d.delay > 0) {
        d.delay = Math.max(0, d.delay - dt)
        if (!d.delay) {
          if (++d.step === 3) next(d, { x: 0.5, y: 0.48 })
          else d.focus = 0
        }
      } else if (d.hold > 0) {
        d.hold += dt
        if (!d.cued && syncWindow(d) >= 0.82) {
          d.cued = true
          sound.note(660, 0.19, 0.085, 0, 880)
        }
        const q = timePoint(d)
        go(d, mix(d.x, q.x, 0.12), mix(0.69, 0.32, clamp(syncWindow(d))))
      }
    }
  }
  return { tick, cancel, resize, down, move, up, retry, isDown: () => primary !== null }
}
