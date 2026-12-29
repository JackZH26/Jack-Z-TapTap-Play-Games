export const spinDuration = 3,
  chainWindow = 1.85
// Accelerate through the wind-up, coast, then brake back to the same heading.
export function angleAt(time) {
  const t = Math.min(spinDuration, Math.max(0, time)),
    ramp = 0.18
  const f =
    t < ramp
      ? (t * t) / (2 * ramp)
      : t > spinDuration - ramp
        ? spinDuration - ramp - (spinDuration - t) ** 2 / (2 * ramp)
        : t - ramp * 0.5
  return (7 * Math.PI * 2 * f) / (spinDuration - ramp)
}

// An activation is earned by real hammer contacts, never by auto damage.
export const skills = [
  { id: 'spin', name: '旋风转转转', duration: spinDuration, color: '#ffc13a' },
  { id: 'slam', name: '陨星重砸', duration: 1.6, color: '#ff792f' },
  { id: 'boomerang', name: '回旋飞锤', duration: 1.88, color: '#34d6fe' },
  { id: 'dash', name: '彩虹冲刺', duration: 1.24, color: '#ff639d' },
  { id: 'stars', name: '糖星雨', duration: 2.45, color: '#ffe268' },
  { id: 'bolt', name: '连锁闪电', duration: 1.89, color: '#7de5ff' },
  { id: 'rift', name: '三叉地裂', duration: 1.94, color: '#35e9bc' },
  { id: 'hole', name: '糖果黑洞', duration: 2.56, color: '#c792ff' },
]
const { sin, cos, PI, hypot } = Math
export const sat = (t) => Math.min(1, Math.max(0, t))
export const point = (o, d, l = 0, y = 0) => ({
  x: o.x + d * sin(o.yaw) + l * cos(o.yaw),
  z: o.z - d * cos(o.yaw) + l * sin(o.yaw),
  y,
})
export function flight(o, t) {
  const f = sat((t - 0.29) / 1.3) * PI
  return point(o, 0.89 + 13.2 * sin(f), 0.35 + 2.32 * sin(2 * f), 1.22 + 1.38 * sin(f) ** 2)
}
export function fork(o, t, i) {
  const angle = o.yaw + i * 0.43
  return point({ ...o, yaw: angle }, 0.8 + 12.5 * sat((t - 0.49) / 0.84))
}
export function landing(o, id) {
  return point(o, id === 'hole' ? 5 : 1.3)
}
function marks(town, o, id) {
  const chain = id === 'bolt',
    list = []
  const candidates = town.sites.filter((s) => !s.down && hypot(s.x - o.x, s.z - o.z) < 19)
  let origin = o
  for (let i = 0; i < (chain ? 6 : 5); i++) {
    let best,
      cost = Infinity
    for (const s of candidates) {
      if (list.includes(s)) continue
      const dist = hypot(s.x - origin.x, s.z - origin.z)
      const dx = s.x - o.x,
        dz = s.z - o.z
      const ahead = sin(o.yaw) * dx - cos(o.yaw) * dz,
        across = cos(o.yaw) * dx + sin(o.yaw) * dz
      if (ahead < -0.3 || dist > (chain ? 10 : 15)) continue
      const c =
        dist - Math.min(10, ahead) * 0.14 + Math.abs(across) * 0.22 - (s.main ? 3 : s.kind === 'car' ? 1 : 0)
      if (c < cost) {
        cost = c
        best = s
      }
    }
    if (best) {
      list.push(best)
      if (chain) origin = best
    } else list.push(point(o, 2 + i * 1.92, Math.sin(i * 3.9) * 2))
  }
  return list.map(({ x, z }, i) => ({ x, z, time: (chain ? 0.33 : 0.64) + i * (chain ? 0.216 : 0.326) }))
}
const fire = { id: 'fire', name: '烈焰冲锋', duration: 0.58, color: '#ff7424' }
export class Combo {
  constructor(rng = Math.random) {
    this.rng = rng
    this.bag = []
    this.reset()
  }
  reset() {
    this.power = 1
    this.next = null
    this.crash = null
    this.time = -1
    this.combo = 0
    this.gap = 0
    this.pending = false
    this.goal = 0
    this.kind = null
    this.marks = []
    this.total = 0
    this.split = { homes: 0, cars: 0 }
    this.fallen = 0
    this.drops = []
    this.bonus = false
  }
  get active() {
    return this.time >= 0
  }
  get id() {
    return this.kind?.id
  }
  get duration() {
    return this.crash ? this.crash.time + 1.06 : this.kind?.duration || 0
  }
  hit() {
    if (this.active || this.pending) return
    if (!this.combo) {
      this.goal = 3 + Math.floor(this.rng() * 5)
      if (!this.bag.length) this.bag = skills.slice()
      let j = Math.floor(this.rng() * this.bag.length)
      if (this.bag.length > 1 && this.bag[j] === this.last) j = (j + 1) % this.bag.length
      this.next = this.bag[j]
    }
    this.combo++
    this.gap = chainWindow
    if (this.combo >= this.goal) {
      this.last = this.kind = this.next
      this.bag.splice(this.bag.indexOf(this.next), 1)
      this.pending = true
    }
  }
  ignite(power = 1) {
    if (this.active || this.pending) return false
    this.power = sat(power)
    this.kind = fire
    this.pending = true
    return true
  }
  begin(town, p) {
    if (!this.pending) return false
    this.origin = { x: p.x, z: p.z, yaw: p.yaw }
    this.marks = this.id === 'stars' || this.id === 'bolt' ? marks(town, p, this.id) : []
    this.combo = this.gap = this.total = 0
    this.pending = false
    this.time = this.lastPulse = 0
    this.previous = { x: p.x, z: p.z }
    return true
  }
  tick(dt) {
    if (!this.active && this.gap > 0 && !this.pending) {
      this.gap = Math.max(0, this.gap - dt)
      if (!this.gap) {
        this.combo = this.goal = 0
        this.next = null
      }
    }
  }
  step(dt, p, hit, beat) {
    const prev = this.time,
      t = (this.time = Math.min(this.duration, this.time + dt))
    const o = this.origin
    const crossed = (at) => prev < at && t >= at
    const pulse = (a, b, r) => hit({ ...a, radius: r, effect: this.id }, b)
    const at = (m, r) => pulse(m, m, r)
    const end = t === this.duration
    if (this.id === 'slam' && crossed(0.89)) {
      at(landing(o, this.id), 6.35)
      beat(0)
    }
    if (this.id === 'hole' && crossed(1.34)) {
      at(landing(o, this.id), 6.15)
      beat(0)
    }
    if (this.id === 'stars' || this.id === 'bolt') {
      this.marks.forEach((m, i) => {
        if (crossed(m.time)) {
          at(m, this.id === 'stars' ? 2.18 : 1.34)
          beat(i)
        }
      })
    }
    if (this.id === 'spin') {
      const turn = Math.floor((angleAt(t) / Math.PI) * 0.5)
      if (!prev || (turn > Math.floor((angleAt(prev) / Math.PI) * 0.5) && turn < 7)) beat(turn)
    }
    if (this.id === 'boomerang' && crossed(0.29)) beat(0)
    if (this.id === 'boomerang' && crossed(1.59)) beat(1)
    if (this.id === 'rift' && crossed(0.49)) beat(0)
    if (!prev || t - this.lastPulse >= 0.081 || end) {
      const a = this.lastPulse
      if (this.id === 'spin') pulse(this.previous, p, 2.38)
      if (this.id === 'boomerang' && t >= 0.29 && a < 1.59) pulse(flight(o, a), flight(o, t), 1.52)
      if (this.id === 'rift' && t >= 0.49 && a < 1.33)
        for (let i = -1; i <= 1; i++) pulse(fork(o, a, i), fork(o, t, i), 1.13)
      this.lastPulse = t
      this.previous = { x: p.x, z: p.z }
    }
    return end
  }
  save() {
    if (!this.active && !this.pending) return null
    return {
      id: this.id,
      power: this.power,
      fallen: this.fallen,
      drops: this.drops,
      bonus: this.bonus,
      time: Math.max(this.time, 0),
      crash: this.crash,
      origin: this.active ? this.origin : null,
      marks: this.marks,
      total: this.total,
      split: this.split,
    }
  }
  restore(save, town, pos) {
    this.reset()
    if (!save) return
    const kind = save.id === 'fire' ? fire : skills.find((s) => s.id === save.id)
    if (
      !kind ||
      !Number.isFinite(save.time) ||
      save.time < 0 ||
      save.time >= (save.crash ? save.crash.time + 1.06 : kind.duration)
    )
      return
    this.kind = this.last = kind
    this.pending = true
    this.begin(town, pos)
    this.power = Number.isFinite(save.power) ? sat(save.power) : 1
    this.crash = save.crash || null
    this.lastPulse = this.time = save.time
    this.total = save.total || 0
    this.split = save.split ?? (this.total ? null : this.split)
    this.fallen = save.fallen || 0
    this.drops = save.drops || []
    this.bonus = !!save.bonus
    if (save.origin) {
      this.origin = save.origin
      this.marks = save.marks || []
    }
  }
}
