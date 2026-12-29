import { Game, M, dist, rad, go } from './sim.js'

import { inside, separation } from './grid.js'

export const BLINK_FRAMES = 600

export class PlayerGame extends Game {
  control(a, human) {
    if (!!a.player !== human) {
      for (const item of [...this.shots, ...this.fields]) {
        if (item.a === a) {
          const attack = item.f ?? item
          attack.player ??= !!a.player
        }
      }
      a.fire && (a.fire.player ??= !!a.player)
      a.player = human
      a.max = human ? 2 * a.max : a.max / 2
      a.hp = human ? 2 * a.hp : a.hp / 2
    }
  }
  loot() {
    if (!this.chips.length) {
      return super.loot()
    }
    const before = this.people.map((a) => a.max)
    super.loot()
    for (const a of this.alive) {
      if (a.player) {
        const growth = a.max - before[a.i]
        a.max += growth
        a.hp += growth
      }
    }
  }
  onHit(s, b) {
    this.source = s.f ?? s
    const start = this.fields.length
    super.onHit(s, b)
    for (let i = start; i < this.fields.length; i++) {
      this.fields[i].player = this.source.player ?? !!s.a.player
    }
    this.source = null
  }
  updateField(f) {
    this.source = f
    super.updateField(f)
    this.source = null
  }
  playerHit(a) {
    const origin = this.source ?? this.fields.find((f) => 10 === f.kind && f.a === a)
    return origin?.player ?? a.player
  }
  damage(a, b, value, basic, dir) {
    super.damage(a, b, a && this.playerHit(a) ? 1.5 * value : value, basic, dir)
  }
  blink(a = this.me) {
    if (
      !a.player ||
      this.done ||
      a.dead ||
      a.hp <= 0 ||
      a.dash ||
      a.root > this.t ||
      this.frame < (a.blinkAt ?? 0)
    ) {
      return !1
    }
    const dir = Math.hypot(a.dx, a.dy) > 0.01 ? Math.atan2(a.dy, a.dx) : a.face
    for (let i = 100; i >= 20; i--) {
      const to = go(a, dir, (10 * a.r * i) / 100)
      if (
        !(rad(to) > M.hardRadius - a.r) &&
        !this.blocks.some((b) => 0 !== b.hp && (b.hx ? separation(to, b) : dist(to, b) - b.r) < a.r) &&
        !this.alive.some((b) => b !== a && dist(to, b) < a.r + b.r)
      ) {
        this.event(
          'blink',
          a,
          {
            a,
            to,
          },
          0.38,
        )
        a.x = to.x
        a.y = to.y
        a.vx = a.vy = 0
        a.face = a.dir = dir
        a.inCotton = this.cotton.some((p) => inside(p, a))
        a.hide = this.t >= a.reveal && (a.inCotton || this.grass.some((p) => inside(p, a)))
        a.blinkAt = this.frame + 600
        return !0
      }
    }
    return !1
  }
}
