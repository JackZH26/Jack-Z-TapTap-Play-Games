// Fixed-step mounted combat. Local +X is the rider's right, forward is -Z.
export const names = ['吕布', '刘备', '关羽', '张飞'],
  radius = 22,
  dt = 1 / 60
export const paint = ['#db5331', '#6180ae', '#17795d', '#9c5034']
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const dist = (p, q) => Math.hypot(q.x - p.x, q.z - p.z)
export const bearing = (p, q) => Math.atan2(q.x - p.x, p.z - q.z)
export const delta = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a))
export const fmt = (t) => {
  const n = Math.round(t * 100)
  return String(Math.floor(n / 6000)).padStart(2, '0') + ':' + ((n % 6000) / 100).toFixed(2).padStart(5, '0')
}
export const sin = Math.sin,
  cos = Math.cos
export const cfg = [
  // hero, name, shape, range, half-width or half-angle, windup, active, recovery, damage, displacement
  [0, '横戟', 'fan', 5.1, 1.64, 0.18, 0.17, 0.22, 17, 1.65],
  [0, '裂空', 'fan', 5.5, 1.9, 0.26, 0.23, 0.28, 26, 2.4],
  [0, '回澜', 'fan', 8.2, (Math.PI * 110) / 180, 0.21, 0.6, 0.235, 16, 0],
  [0, '无双', 'ring', 5.15, 0, 0.41, 3.6, 0.28, 22, 0],
  [0, '冲锋', 'line', 12.6, 1.58, 0.055, 0.44, 0.24, 32, 11.6],
  [0, '破阵', 'line', 15.5, 1.55, 0.32, 0.36, 0.27, 62, 0],
  [1, '雌雄连斩', 'fan', 5.7, 1.42, 0.96, 0.25, 0.81, 16, 1.3],
  [1, '飞燕穿云', 'line', 15, 1.65, 1.12, 0.39, 1.12, 18, 12],
  [1, '仁德阵', 'ring', 7.8, 0, 1.48, 0.32, 1.27, 12, 0],
  [2, '青龙斩', 'fan', 8.4, 1.37, 1.12, 0.32, 1.05, 25, 0.94],
  [2, '拖刀回旋', 'ring', 6.4, 0, 1.24, 0.45, 1.25, 22, 0],
  [2, '偃月断江', 'line', 18, 2.41, 1.48, 0.36, 1.34, 29, 0.7],
  [3, '蛇矛破军', 'line', 16.8, 1.68, 1.02, 0.54, 1.17, 21, 15.4],
  [3, '燕人怒喝', 'ring', 6.8, 0, 1.15, 0.36, 1.16, 16, 0],
  [3, '虎啸挑杀', 'fan', 6.3, 0.87, 0.81, 0.22, 0.98, 20, 2.05],
  [0, '反戈', 'line', 18.5, 2.12, 0.124, 0.33, 0.27, 65, 0],
].map(([id, name, shape, range, width, wind, live, recover, power, travel], index) => ({
  id,
  name,
  shape,
  range,
  width,
  wind,
  live,
  recover,
  power,
  travel,
  index,
}))
export const ability = [0, 5, 2, 3, 4],
  cooldown = [0, 4, 5.5, 0, 3.35]
// Time in turns drives the moving hit volume, weapon, brush ribbons and audio.
export const turns = 8,
  finishRadius = 7.2,
  finishPower = 54
export const liveFraction = (m) => clamp((m.t - cfg[m.k].wind) / cfg[m.k].live)
export const revolutions = (m) => liveFraction(m) * turns
export const isFinal = (m) => revolutions(m) >= turns - 1 - 1e-7
export const spinRadius = (m) => (isFinal(m) ? finishRadius : cfg[3].range)
export const spinHeading = (m) => (m.h || 0) + 0.52 + Math.PI * 2 * revolutions(m)
export const crescentAngle = (m) => -cfg[2].width * cos(liveFraction(m) * Math.PI * 2)
export const riftLength = (m) => cfg[5].range * (1 - (1 - liveFraction(m)) ** 2)
export function actor(id, x, z, yaw, hp) {
  return {
    id,
    x,
    z,
    yaw,
    vx: 0,
    vz: 0,
    hp,
    max: hp,
    walk: 0,
    speed: 0,
    stun: 0,
    flash: 0,
    fallen: 0,
    inv: 0,
    move: null,
    rest: 0,
    cycle: 0,
    brace: 0,
    pressure: 0,
    pressureTime: 0,
  }
}
function edge(p) {
  const d = Math.hypot(p.x, p.z)
  if (d > radius) {
    p.x *= radius / d
    p.z *= radius / d
  }
}
function shift(p, h, d) {
  p.x += sin(h) * d
  p.z -= cos(h) * d
  edge(p)
}
function forward(p, target, speed, rate, d) {
  p.yaw += clamp(delta(p.yaw, target), -rate * d, rate * d)
  p.speed += (speed - p.speed) * (1 - Math.exp(-d * (speed > p.speed ? 6.4 : 9)))
  shift(p, p.yaw, p.speed * d)
}
export function inZone(m, q, pad = 0) {
  const s = cfg[m.k],
    dx = q.x - m.x,
    dz = q.z - m.z
  const x = dx * cos(m.h) + dz * sin(m.h),
    z = dx * sin(m.h) - dz * cos(m.h)
  if (m.k === 3) return Math.hypot(x, z) <= spinRadius(m) + pad
  if (m.k === 2) return Math.hypot(x, z) <= s.range + pad && Math.abs(Math.atan2(x, z)) <= s.width
  if (m.k === 5) return Math.abs(x) <= s.width + pad && z >= 0 && z <= s.range + pad
  if (s.shape === 'line') return Math.abs(x) < s.width + pad && z > -0.6 && z < s.range + pad
  if (Math.hypot(x, z) > s.range + pad) return false
  return s.shape === 'ring' || Math.abs(Math.atan2(x, z)) < s.width || Math.hypot(x, z) < 1.9
}
const roles = [
  [12, 14, 13],
  [9, 11, 10],
  [7, 6, 8],
]
export class Duel {
  constructor(mode = 0, emit = () => {}) {
    this.emit = emit
    this.mode = mode
    this.time = 0
    this.end = ''
    this.freeze = 0
    this.force = 35
    this.cd = [0, 0, 0, 0, 0]
    this.hitCount = 0
    this.parries = 0
    this.damage = 0
    this.best = 0
    this.streak = 0
    this.chain = 0
    this.chainTime = 0
    this.units = [
      actor(0, 0, 10, 0, mode ? 520 : 660),
      actor(1, 0, -6, Math.PI, 8200),
      actor(2, 8, -2, -2.64, 9800),
      actor(3, -7, 0.3, 2.58, 9000),
    ]
    this.lock = 0
    this.next = 1.05
    this.turn = 0
    this.queue = null
    this.plan = [3, 2, 1, 3, 1, 2]
    this.last = -8
    this.guard = false
    this.poise = 100
    this.tap = 0
    this.rearm = 0
    this.riposte = 0
    this.broken = 0
    this.held = false
    this.regen = 0
    this.blockCount = 0
    this.counterId = 0
    this.dodges = 0
    this.pulses = 0
    this.focus = 0
    this.phase = 0
    this.renewed = 0
    this.quota = this.remains
    this.fervor = 0
  }
  get remains() {
    return this.units[1].hp + this.units[2].hp + this.units[3].hp
  }
  restore(n) {
    const p = this.p,
      before = p.hp
    p.hp = Math.min(p.max, p.hp + n)
    if (p.hp > before && n >= 14) this.emit('mend', p, p.hp - before)
  }
  get p() {
    return this.units[0]
  }
  get enemies() {
    return this.units.slice(1).filter((q) => q.hp > 0)
  }
  get target() {
    const p = this.p,
      alive = this.enemies
    const fixed = alive.find((x) => x.id === this.lock),
      near = alive.sort((a, b) => dist(a, p) - dist(b, p))[0]
    if (fixed || !near) return fixed || near
    const last = this.units[this.focus]
    if (this.focus && last?.hp && dist(p, last) < dist(p, near) + 1.34) return last
    return near
  }
  cycle() {
    const e = this.enemies
    this.lock = this.lock
      ? e[e.indexOf(this.target) + 1]?.id || 0
      : e[(e.indexOf(this.target) + 1) % e.length]?.id || 0
  }
  request(slot) {
    if (this.end) return
    if (this.cd[slot] > 0 || (slot === 3 && this.force < 100)) {
      this.emit('wait', this.p, slot)
      return
    }
    if (slot === 4 && this.p.move && [0, 1, 3, 5].includes(this.p.move.k)) this.p.move = null
    const m = this.p.move,
      s = m && cfg[m.k]
    const chain = m && slot > 0 ? s.wind + s.live + s.recover - m.t : 0
    if (chain > 0.36) this.emit('queued', this.p, slot)
    this.queue = { slot, ttl: Math.max(0.39, chain + 0.12) }
  }
  cast(a, k, h) {
    const s = cfg[k]
    a.move = { k, x: a.x, z: a.z, h, t: 0, hits: [], launched: false, dispel: false }
    a.yaw = h
    if (k !== 3) a.speed = 0
    if (k === 5) a.move.rift = true
    if (a.id) this.emit('warn', a, s)
    else this.emit(k > 1 ? 'skill' : 'prepare', a, s)
  }
  player(input) {
    const a = this.p
    const pressed = input.block && !this.held
    this.held = !!input.block
    if (pressed && a.move && a.move.k <= 1) a.move = null
    if (pressed) this.queue = null
    if (a.stun > 0) {
      this.guard = false
      return
    }
    if (pressed && !a.move && this.rearm <= 0 && this.poise >= 8) {
      this.tap = 0.235
      this.rearm = 0.56
      this.regen = 0.48
      this.poise -= 5
      this.emit('guard', a)
      this.queue = null
    }
    this.guard = !!(
      (input.block || this.tap > 0) &&
      !a.move &&
      !this.queue &&
      this.broken <= 0 &&
      this.poise > 0
    )
    if (this.guard) {
      const threat = this.enemies
        .filter((x) => x.move && !x.move.hits.length && inZone(x.move, a))
        .sort((x, y) => cfg[x.move.k].wind - x.move.t - cfg[y.move.k].wind + y.move.t)[0]
      const dir =
        Math.hypot(input.x, input.z) > 0.3 ? Math.atan2(input.x, -input.z) : bearing(a, threat || this.target)
      a.yaw += clamp(delta(a.yaw, dir), -0.16, 0.16)
      if (Math.hypot(input.x, input.z) > 0.3) shift(a, a.yaw, dt * 2.45)
      a.speed = 0
      return
    }
    let u = this.queue
    if (u && (u.ttl -= dt) <= 0) u = this.queue = null
    if (a.move?.k === 3) {
      // Reins stay live while the upper body spins. Only chase if Strike is held.
      const length = Math.hypot(input.x, input.z),
        steering = length > 0.09
      const chase = !steering && input.attack && this.target
      const dir = steering ? Math.atan2(input.x, -input.z) : chase ? bearing(a, chase) : a.yaw
      const speed = steering ? 10 * clamp(length) : chase ? clamp((dist(a, chase) - 2.85) * 3, 0, 9) : 0
      forward(a, dir, speed, 8.6, dt)
      a.move.x = a.x
      a.move.z = a.z
      return
    }
    if (a.move) return
    const q = this.target
    if (!q) return
    if (!this.lock) this.focus = q.id
    const l = Math.hypot(input.x, input.z)
    const steer = l > 0.09,
      dir = steer ? Math.atan2(input.x, -input.z) : a.yaw
    const slot = u?.slot ?? (input.attack ? 0 : -1)
    const range = dist(a, q)
    if (slot >= 0 && this.cd[slot] <= 0 && (slot !== 3 || this.force >= 100)) {
      let k = ability[slot]
      const victim = this.units[this.counterId]
      if (slot === 0 && this.riposte > 0 && victim?.hp && dist(a, victim) < 18.25) {
        this.riposte = 0
        this.tap = 0
        this.queue = null
        a.inv = 0.59
        this.cast(a, 15, bearing(a, victim))
        a.move.riposte = true
        a.move.travel = clamp(dist(a, victim) - 2.55, 0.18, 16)
        this.emit('riposte', a)
        return
      }
      if (slot === 0 && range > 5.1 && !steer && input.attack && !u) {
        forward(a, bearing(a, q), 9, 5.3, dt)
        return
      }
      if (slot === 0) {
        this.chain = (this.chainTime > 0 ? this.chain + 1 : 0) % 3
        this.chainTime = 1.33
        k = this.chain === 2 ? 1 : 0
      }
      if (k === 3) {
        this.force = 0
        a.inv = 1.02
        this.riposte = 0
      }
      if (k === 4) a.inv = 0.56
      this.cd[slot] = cooldown[slot]
      // Charge ALWAYS preserves actual horse heading, regardless of target lock.
      const h =
        k === 4 || k === 3
          ? a.yaw
          : k === 2 && steer
            ? dir
            : range < (k === 5 ? 16.8 : 8.5) || !steer
              ? bearing(a, q)
              : dir
      this.tap = 0
      this.cast(a, k, h)
      if (slot === 0) this.riposte = 0
      this.queue = null
      return
    }
    forward(a, dir, steer ? 10 * clamp(l) : 0, steer ? 5.95 : 3, dt)
  }
  direct() {
    const p = this.p,
      alive = this.enemies
    this.next -= dt
    if (!alive.length || this.next > 0) return
    const ready = alive.filter((a) => !a.move && !a.brace && a.rest <= 0 && a.stun <= 0)
    if (!ready.length) return
    let pick, order
    for (let i = 0; i < this.plan.length; i++) {
      const id = this.plan[(this.turn + i) % this.plan.length]
      const a = ready.find((e) => e.id === id)
      if (!a) continue
      const d = dist(p, a),
        set = roles[3 - id],
        want = set[a.cycle % 3],
        line = set.find((k) => cfg[k].shape === 'line')
      // Give the assigned rider time to close before substituting a ranged move.
      let k = want
      if (d > cfg[k].range - 0.18) {
        if (this.next > -0.53 && i === 0 && d < cfg[k].range + 3.5) return
        if (d > cfg[line].range - 0.32) continue
        if (a.previous === line && this.next > -0.82) continue
        k = line
      }
      if (k === line && d < 3.5 && a.previous === line) k = set.find((j) => j !== line)
      if (k === 8 && alive.length === 1) k = d < 5.4 ? 6 : 7
      pick = a
      order = k
      this.turn = (this.turn + i + 1) % this.plan.length
      break
    }
    if (!pick) return
    const wind = cfg[order].wind
    // Stagger impact times even when a new telegraph overlaps the previous one.
    const interval = (this.mode ? 1.42 : 2.04) - 0.115 * this.phase
    if (this.time + wind < this.last + interval) return
    const ahead = { x: p.x + clamp(p.vx * 0.31, -2.45, 2.45), z: p.z + clamp(p.vz * 0.31, -2.45, 2.45) }
    this.cast(pick, order, bearing(pick, ahead))
    if (order === roles[3 - pick.id][pick.cycle % 3] || pick.previous === order || alive.length === 1)
      pick.cycle++
    pick.previous = order
    const opening = ++this.pulses % 3 === 0 && alive.length > 1 ? (this.mode ? 0.34 : 0.68) : 0
    this.next = interval * 0.89 + opening
    this.last = this.time + wind + opening
  }
  bot(a) {
    if (a.move || a.stun > 0) return
    const p = this.p,
      d = dist(a, p),
      h = bearing(a, p)
    if (a.brace > 0) {
      a.speed = 0
      a.yaw += clamp(delta(a.yaw, h), -dt * 2.3, dt * 2.3)
      return
    }
    const others = this.enemies
    const order = Array.from(
      new Set(Array.from({ length: 6 }, (_, i) => this.plan[(this.turn + i) % 6])),
    ).filter((id) => others.some((x) => x.id === id))
    const priority = order.indexOf(a.id),
      inFront = priority === 0
    const chosen = cfg[roles[3 - a.id][a.cycle % 3]]
    const goal =
      a.rest > 0
        ? 8.8
        : inFront
          ? chosen.shape === 'line'
            ? 9.4
            : chosen.range * 0.62
          : priority === 1
            ? chosen.shape === 'line'
              ? 9.1
              : 6.7
            : 11.6 - this.phase * 1.14
    const side = a.id === 2 ? -1 : 1
    if (d > goal + 1.0) {
      forward(
        a,
        h + side * (inFront ? 0.05 : d < 10 ? 0.47 : 0.21),
        Math.min(d * 1.08, a.id === 3 ? 9 : 7.2),
        4.6,
        dt,
      )
    } else {
      a.yaw += clamp(delta(a.yaw, h), -dt * 5, dt * 5)
      const retreat = clamp((goal - d) * 1.5, -0.8, 3.8)
      shift(a, h, -dt * retreat)
      shift(a, h + Math.PI * 0.5, side * dt * (inFront ? 0.25 : 2.47))
      a.speed = Math.abs(retreat) + 1.15
    }
  }
  damageTo(a, q, n, h, knock, stun) {
    if (q.hp <= 0 || q.inv > 0) return
    q.hp = Math.max(0, q.hp - n)
    q.flash = 0.19
    q.stun = Math.max(q.stun, stun)
    shift(q, h, knock)
    if (q.id) {
      if (a.move && a.move.k <= 1) {
        q.pressure++
        q.pressureTime = 5
      } else {
        if (q.brace) {
          this.emit('breach', q)
          this.restore(12)
        }
        q.pressure = 0
        q.brace = 0
      }
      this.hitCount++
      this.streak++
      const portion = Math.floor(((this.quota - this.remains) * 10) / this.quota)
      if (portion > this.renewed && portion < 10) {
        this.renewed = portion
        this.restore(this.mode ? 54 : 78)
        const phase = portion >= 7 ? 2 : portion >= 3 ? 1 : 0
        if (phase > this.phase) {
          this.phase = phase
          this.plan = phase === 1 ? [1, 3, 2, 1, 2, 3] : [2, 3, 1, 3, 2, 1]
          this.emit('phase', this.p, phase)
        }
      }
      this.best = Math.max(this.best, this.streak)
      if (a.move?.k !== 3) this.force = Math.min(100, this.force + (a.move?.k === 2 ? 6 : n >= 35 ? 17 : 11))
      if (stun > 0 && q.move) {
        q.move = null
        q.rest = 0.59
      }
    } else {
      q.inv = 0.57
      this.streak = 0
      this.damage += n
      if (q.move && q.move.k !== 3) q.move = null
    }
    const lightSpin = a.move?.k === 3 && !isFinal(a.move)
    if (!lightSpin) this.freeze = Math.max(this.freeze, n >= 35 ? 0.093 : a.move?.k === 2 ? 0.025 : 0.046)
    this.emit('hit', q, n)
    if (!q.hp) {
      q.move = null
      q.speed = 0
      if (this.lock === q.id) this.lock = 0
      this.emit('down', q)
      if (!q.id) this.end = 'loss'
      else if (!this.enemies.length) this.end = 'win'
      else this.restore(88)
      if (this.end) this.emit(this.end, this.p)
    }
  }
  motion(a) {
    const m = a.move
    if (!m || a.hp <= 0) return
    const s = cfg[m.k],
      wind = s.wind
    m.t += dt
    const t = m.t - wind
    if (t < 0) return
    if (!m.launched) {
      m.launched = true
      this.emit('launch', a, s)
      if (m.k === 8)
        for (const f of this.enemies)
          if (f !== a && dist(f, a) < s.range) {
            f.hp = Math.min(f.max, f.hp + 13)
            this.emit('heal', f, 13)
          }
    }
    if (t <= s.live) {
      // One contact per enemy per pass, including opponents entering after
      // the start of a revolution. Both fields survive save/resume.
      if (m.k === 3 || m.k === 2) {
        const pass =
          m.k === 3
            ? Math.min(turns - 1, Math.floor(revolutions(m) + 1e-7))
            : +(liveFraction(m) >= 0.5 - 1e-7)
        if (pass !== m.pass) {
          m.pass = pass
          m.hits.length = 0
          if (pass) this.emit(m.k === 3 ? 'orbit' : 'return', a, pass)
        }
      }
      if (m.travel || s.travel) shift(a, m.h, ((m.travel || s.travel) * dt) / s.live)
      for (const q of a.id ? [this.p] : this.enemies) {
        if (m.hits.includes(q.id) || !inZone(m, q) || this.end || (m.riposte && q.id !== this.counterId))
          continue
        if (m.k === 5 && (q.x - m.x) * sin(m.h) - (q.z - m.z) * cos(m.h) > riftLength(m)) continue
        if (m.k === 2) {
          const angle = delta(m.h, bearing(m, q))
          if (m.pass ? angle < crescentAngle(m) - 0.13 : angle > crescentAngle(m) + 0.13) continue
        }
        if (s.shape === 'line' && (s.travel > 4 || m.riposte) && dist(a, q) > 3.65) continue
        m.hits.push(q.id)
        if (q.inv > 0) {
          if (a.id && q.move?.k === 4) {
            this.dodges++
            this.emit('dodge', q)
          }
          continue
        }
        // A veteran reads repeated light cuts. Specials, a counter or a flank
        // bypass the weapon bind. A braced rider cannot attack at the same time.
        if (q.id && q.brace > 0 && m.k <= 1 && Math.abs(delta(q.yaw, bearing(q, a))) < 1.69) {
          this.emit('bind', q)
          this.freeze = Math.max(this.freeze, 0.058)
          shift(a, bearing(q, a), 1.23)
          this.streak = 0
          continue
        }
        const facing = !q.id && this.guard && Math.abs(delta(q.yaw, bearing(q, a))) < 1.38 && m.k !== 13
        if (facing && this.tap > 0) {
          this.guard = true
          this.tap = 0
          this.poise = Math.min(100, this.poise + 31)
          this.riposte = 1.5
          q.move = null
          q.inv = 0.66
          this.parries++
          this.restore(this.mode ? 11 : 16)
          this.cd[4] = 0
          this.force = Math.min(100, this.force + 25)
          this.fervor = 0.46
          this.counterId = a.id
          this.focus = a.id
          this.emit('counter', q, a)
          this.freeze = 0.135
          this.damageTo(q, a, 28, bearing(q, a), 0.55, 1.62)
          for (const f of this.enemies)
            if (f !== a && dist(f, q) < 6) this.damageTo(q, f, 27, bearing(q, f), 1.1, 0.8)
          return
        }
        if (facing) {
          this.regen = 1.15
          this.poise -= s.power * 1.66
          this.blockCount++
          if (this.poise <= 0) {
            this.lastHit = m.k
            this.poise = 0
            this.guard = false
            this.broken = 1.58
            this.regen = 0.75
            this.emit('break', q)
            this.damageTo(a, q, Math.floor(s.power * 0.72), bearing(a, q), 2.2, 1.58)
          } else {
            this.emit('block', q)
            q.inv = 0.31
            this.freeze = 0.065
            shift(q, bearing(a, q), 0.8)
          }
        } else if (a.id) {
          this.lastHit = m.k
          const armored = q.move?.k === 3
          this.damageTo(
            a,
            q,
            Math.round(s.power * (this.mode ? 1.21 : 1) * (armored ? 0.55 : 1)),
            bearing(a, q),
            armored ? 0 : m.k === 13 ? 4.2 : 1.35,
            armored ? 0 : 0.21,
          )
        } else if (m.k === 3) {
          const end = isFinal(m)
          this.damageTo(a, q, end ? finishPower : s.power, bearing(a, q), end ? 3.6 : 0.045, end ? 1.1 : 0)
        } else if (m.k === 2) {
          const pull = clamp(dist(a, q) - 2.7, 0, 2.85)
          this.damageTo(a, q, m.pass ? 29 : s.power, bearing(a, q), m.pass ? -pull : 0, 0)
        } else if (m.k === 5) {
          this.damageTo(a, q, s.power, m.h, 1.9, 0.85)
        } else {
          this.damageTo(
            a,
            q,
            s.power,
            bearing(a, q),
            m.riposte ? 2 : m.k === 4 ? 1.45 : m.k === 1 ? 1.2 : 0.32,
            m.riposte ? 0.8 : 0,
          )
        }
      }
    }
    if (t > s.live + s.recover) {
      a.move = null
      a.rest = a.id ? 0.27 : 0
    }
  }
  tick(input) {
    if (this.end) return
    this.time += dt
    this.fervor = Math.max(0, this.fervor - dt)
    if (this.freeze > 0) {
      this.freeze -= dt
      return
    }
    this.chainTime -= dt
    for (const key of ['tap', 'riposte', 'broken', 'rearm', 'regen']) this[key] = Math.max(0, this[key] - dt)
    if (!this.guard && this.regen <= 0) this.poise = Math.min(100, this.poise + dt * 26)
    this.cd = this.cd.map((t) => Math.max(0, t - dt))
    const prev = this.units.map((a) => ({ x: a.x, z: a.z }))
    for (const a of this.units) {
      for (const key of ['flash', 'stun', 'inv', 'rest', 'brace', 'pressureTime'])
        a[key] = Math.max(0, a[key] - dt)
      if (!a.hp) a.fallen += dt
      if (!a.pressureTime) a.pressure = 0
      if (a.hp && a.id && a.pressure >= 3 && !a.move && !a.stun) {
        a.pressure = 0
        a.brace = this.mode ? 2.13 : 1.95
        a.yaw = bearing(a, this.p)
        this.emit('brace', a)
      }
    }
    this.player(input)
    this.direct()
    for (const a of this.enemies) this.bot(a)
    for (const a of this.units) if (!this.end) this.motion(a)
    for (const a of this.units) {
      if (!a.hp) continue
      for (const b of this.units)
        if (b.id > a.id && b.hp) {
          let len = dist(a, b)
          if (len < 2.38 && a.move?.k !== 4 && b.move?.k !== 12) {
            const h = bearing(a, b)
            const space = (2.38 - len) * 0.5
            if (!a.move) shift(a, h, -space)
            if (!b.move) shift(b, h, space)
          }
        }
      const v = prev[a.id]
      const speed = dist(a, v) / dt
      a.vx = (a.x - v.x) / dt
      a.vz = (a.z - v.z) / dt
      a.walk += Math.min(0.34, speed * dt * 1.32)
      a.gait = (a.gait || 0) * 0.76 + clamp(speed / 6) * 0.24
    }
  }
  snapshot() {
    return JSON.parse(JSON.stringify(this))
  }
  static load(data, emit) {
    const game = Object.assign(new Duel(data.mode, emit), data, { emit, queue: null })
    // Do not upgrade an old save's resolved area hit into a second attack.
    const move = game.p.move
    if (move?.launched && (([2, 3].includes(move.k) && move.pass == null) || (move.k === 5 && !move.rift)))
      game.p.move = null
    for (const a of game.units) {
      a.brace ??= 0
      a.pressure ??= 0
      a.pressureTime ??= 0
    }
    return game
  }
}
