import { dist, clamp, random } from './structure.js'
// Stable per-sweet flavour. The shell only changes colour on release,
// leaving load-bearing chunks and intact buildings in the selected palette.
export const flavours = [
  0xff304a, 0xff8b22, 0xffda26, 0x80db26, 0x00d1a4, 0x21bafb, 0x4561f3, 0xb454ef, 0xff55ab,
]
function flavour(b) {
  const k = Math.abs(Math.sin(11.79 * b.x + 47.33 * b.y - 29.15 * b.z + 2.7 * b.r) * 5198.39)
  return flavours[Math.floor(k) % flavours.length]
}
const STEP = 1 / 90,
  G = 18,
  S = 480
const idx = (x, z) => Math.floor((x + 60) * 4) + Math.floor((z + 60) * 4) * S
export class Debris {
  constructor(town) {
    this.town = town
    this.live = []
    this.rest = []
    this.field = new Float32Array(S * S)
    this.head = new Int32Array(S * S)
    this.next = new Int32Array(175000)
    this.rnd = random(571)
    this.acc = 0
    this.tiles = new Map(town.roads.map((p) => [p.z * 128 + p.x, p]))
  }
  surface(x, z) {
    const t = this.tiles.get(Math.round(z) * 128 + Math.round(x))
    return t ? (t.gone ? (t.bridge ? -0.72 : -0.265) : 0) : -0.91
  }
  reset() {
    this.rest.length = 0
    this.live.length = 0
    this.field.fill(0)
    this.acc = 0
    // Reconstruct settled rubble from the destroyed joints after loading.
    this.rnd = random(571)
    for (const p of this.town.parts)
      if (p.gone)
        this.pieces(p, (b) => {
          const angle = this.rnd() * 6.28,
            d = Math.sqrt(this.rnd()) * (1.2 + b.y * 0.61)
          this.park({ ...b, c: flavour(b), x: b.x + Math.sin(angle) * d, z: b.z + Math.cos(angle) * d })
        })
  }
  pieces(p, spawn) {
    if (p.kind === 'road') {
      for (const u of [-0.25, 0.25])
        for (const v of [-0.25, 0.25])
          spawn({ x: p.x + u, y: 0.07, z: p.z + v, r: 0.155, c: p.c, up: 1.4, yaw: 0, tint: p.tint, lit: 0 })
    } else p.beans.forEach(spawn)
  }
  burst(hit) {
    for (const { p, mode, delay } of hit.removed) {
      const fall = p.s?.fall
      const kick = mode === 'blow' || mode === 'pave',
        tip = mode === 'tip'
      this.pieces(p, (b) => {
        const a = this.rnd() * 6.283,
          mag = (kick ? 3.1 : 1.32) * (0.45 + this.rnd())
        const q = dist(b.x - hit.x, b.z - hit.z) + 0.15
        const force = kick ? 2.2 : 0.42
        const swirl = hit.spinning && kick ? 3.85 : 0
        this.live.push({
          ...b,
          colour: flavour(b),
          lit: b.lit * 0.5,
          oy: b.y,
          spin: this.rnd() * 13 - 6,
          vx: Math.sin(a) * mag + ((b.x - hit.x) * force + (b.z - hit.z) * swirl) / q,
          vz: Math.cos(a) * mag + ((b.z - hit.z) * force - (b.x - hit.x) * swirl) / q,
          vy: kick ? 2 + this.rnd() * 4.7 : -(this.rnd() * 0.44),
          tip,
          fall,
          delay: delay + this.rnd() * (kick ? 0.035 : 0.07),
          age: 0,
          bounces: 0,
          split: tip ? 0.42 + this.rnd() * 0.45 : 0,
          lever: tip ? (b.x - p.s.x) * fall.x + (b.z - p.s.z) * fall.z : 0,
        })
      })
    }
    // The shock also lifts loose sweets in the impact area.
    let lifted = 0
    for (let j = this.rest.length - 1; j >= 0 && lifted < 98; j--) {
      const b = this.rest[j],
        x = b.x - hit.x,
        z = b.z - hit.z
      if (x * x + z * z > 3.24) continue
      const id = idx(b.x, b.z)
      this.field[id] = Math.max(0, this.field[id] - b.r * 0.65)
      this.live.push({
        ...b,
        delay: 0,
        split: 0,
        age: 0,
        bounces: 0,
        vx: x * 2.12,
        vy: 3 + this.rnd() * 2,
        vz: z * 2.12,
        spin: this.rnd() * 16 - 8,
      })
      this.rest[j] = this.rest[this.rest.length - 1]
      this.rest.pop()
      lifted++
    }
  }
  park(b) {
    if (Math.abs(b.x) > 54 || Math.abs(b.z) > 54) return
    let key = idx(b.x, b.z)
    // Distribute into lower adjacent cells rather than stacking a vertical spike.
    for (let i = 0; i < 3; i++) {
      let k = key
      for (const d of [-1, 1, -S, S]) if (this.field[key + d] + 0.135 < this.field[k]) k = key + d
      if (k === key) break
      b.x += Math.abs(k - key) === 1 ? (k - key) * 0.25 : 0
      b.z += Math.abs(k - key) === S ? ((k - key) * 0.25) / S : 0
      key = k
    }
    b.y = this.surface(b.x, b.z) + this.field[key] + b.r * 0.51
    b.up = 1.57 + (this.rnd() - 0.5) * 0.94
    b.yaw = this.rnd() * 6.28
    this.field[key] = Math.min(0.73, this.field[key] + b.r * 0.65)
    this.rest.push(b)
  }
  update(dt) {
    if (!this.live.length) {
      this.acc = 0
      return 0
    }
    this.acc += Math.min(dt, 0.105)
    let impacts = 0
    while (this.acc >= STEP) {
      this.acc -= STEP
      impacts += this.step()
    }
    return impacts
  }
  attract(center, dt, pull) {
    for (const b of this.live) {
      if (b.delay > 0 || b.split > b.age) continue
      const x = center.x - b.x,
        z = center.z - b.z,
        r = Math.hypot(x, z)
      if (r > 7 || r < 0.03) continue
      const f = dt * pull * (1 - r / 8)
      b.vx += ((x * 22 - z * 15) / r - b.vx) * f
      b.vz += ((z * 22 + x * 15) / r - b.vz) * f
      b.vy += ((2.5 - b.y) * 5 + 3 - b.vy) * f
    }
  }
  step() {
    const h = STEP,
      live = this.live,
      field = this.field
    let count = 0,
      impacts = 0
    this.head.fill(-1)
    for (let i = 0; i < live.length; i++) {
      const b = live[i]
      if ((b.delay -= h) > 0) {
        live[count++] = b
        continue
      }
      const t = (b.age += h)
      if (t < b.split) {
        // Coherent free fall plus angular acceleration, then shear into beans.
        const w = 1.31 * t
        b.x += b.fall.x * w * b.oy * h
        b.z += b.fall.z * w * b.oy * h
        b.vy -= G * h
        b.y += (b.vy - b.lever * w) * h
        b.up -= w * h
        if (b.y > 0.72) {
          live[count++] = b
          continue
        }
        b.split = 0
      }
      if (b.colour) {
        b.c = b.colour
        b.colour = 0
        b.lit = 0
        b.tint = 1
      }
      b.vy -= G * h
      b.x += b.vx * h
      b.z += b.vz * h
      b.y += b.vy * h
      b.up += b.spin * h
      b.yaw += b.spin * h * 0.65
      if (Math.abs(b.x) > 54 || Math.abs(b.z) > 54) continue
      const id = idx(b.x, b.z),
        ground = this.surface(b.x, b.z) + field[id] + b.r * 0.71
      if (b.y <= ground && b.vy < 0) {
        if (b.vy < -3) impacts++
        b.y = ground
        const strength = Math.min(3.7, -b.vy * 0.26)
        b.vx = b.vx * 0.68 + strength * (this.rnd() - 0.5) * 1.94
        b.vz = b.vz * 0.68 + strength * (this.rnd() - 0.5) * 1.94
        b.vy = -b.vy * (0.25 + this.rnd() * 0.19)
        b.spin *= 0.76
        if (++b.bounces > 4 || (b.vy < 0.48 && Math.abs(b.vx) + Math.abs(b.vz) < 1.15)) {
          this.park(b)
          continue
        }
      }
      // Spatial hash, bounded contacts per body to avoid quadratic debris storms.
      if (b.y < 1.85) {
        let contacts = 0
        for (let j = this.head[id]; j >= 0 && contacts < 3; j = this.next[j], contacts++) {
          const a = live[j],
            dx = b.x - a.x,
            dy = b.y - a.y,
            dz = b.z - a.z,
            d2 = dx * dx + dy * dy + dz * dz
          const R = (b.r + a.r) * 0.79
          if (d2 >= R * R || d2 < 0.00001) continue
          const velocity = (b.vx - a.vx) * dx + (b.vz - a.vz) * dz + (b.vy - a.vy) * dy
          const impulse = Math.min(22, Math.max(0, (-0.51 * velocity) / d2) + 0.88)
          b.vx += dx * impulse
          b.vz += dz * impulse
          b.vy += dy * impulse
          a.vx -= dx * impulse
          a.vz -= dz * impulse
          a.vy -= dy * impulse
        }
        this.next[count] = this.head[id]
        this.head[id] = count
      }
      live[count++] = b
    }
    live.length = count
    return impacts
  }
}
