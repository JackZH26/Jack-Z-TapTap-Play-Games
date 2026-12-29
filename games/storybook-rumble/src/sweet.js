import { M, cap, go } from './sim.js'

import { PlayerGame } from './player.js'

import { routesFor } from './trails.js'

const profiles = [
  [
    3.42,
    0.36,
    0.052,
    0.49,
    2.29,
    {
      arc: 2.06,
    },
    {
      length: 5.66,
      halfWidth: 1.29,
      blast: 2.35,
      windup: 0.094,
      travel: 0.211,
    },
  ],
  [
    3.74,
    0.6,
    0.112,
    0.82,
    1.26,
    {
      arc: 2.36,
    },
    {
      range: 4.65,
    },
  ],
  [
    8.45,
    0.56,
    0.074,
    0.9,
    3.31,
    {
      projectileSpeed: 23.5,
      radius: 0.23,
    },
    {
      range: 12.35,
      halfWidth: 0.71,
    },
  ],
  [
    6.88,
    0.56,
    0.085,
    0.72,
    2.21,
    {
      radius: 1.71,
    },
    {
      range: 5.72,
      radius: 3.64,
    },
  ],
  [
    3.39,
    0.35,
    0.054,
    0.55,
    1.17,
    {},
    {
      blast: 4.17,
    },
  ],
  [
    7.64,
    0.46,
    0.06,
    0.61,
    1.19,
    {
      projectileSpeed: 17.6,
      radius: 0.326,
    },
    {
      length: 5.26,
      halfWidth: 1.32,
      blast: 2.62,
      windup: 0.1,
      travel: 0.28,
    },
  ],
  [
    3.98,
    0.34,
    0.046,
    0.46,
    1.12,
    {
      arc: 1.91,
    },
    {
      length: 4.74,
      radius: 2.32,
      windup: 0.134,
      delayAfterBlink: 0.34,
    },
  ],
  [
    7.58,
    0.5,
    0.069,
    0.64,
    2.93,
    {
      projectileSpeed: 16.54,
      radius: 0.34,
    },
    {
      range: 7.59,
      halfLength: 3.16,
      halfWidth: 0.73,
      arm: 0.3,
    },
  ],
]

function onBoard(a, dir, d) {
  const edge = M.hardRadius - 0.1
  const along = (v, u) => (Math.abs(u) < 1e-6 ? 1 / 0 : (Math.sign(u) * edge - v) / u)
  return cap(d, 0, Math.min(along(a.x, Math.cos(dir)), along(a.y, Math.sin(dir))))
}

export class SweetGame extends PlayerGame {
  brain(a) {
    if (this.trail && this.pathCount !== this.boxes.length) {
      this.routes = routesFor(this.trail, this.boxes)
      this.pathCount = this.boxes.length
    }
    super.brain(a)
  }
  startTakeover() {
    if (!this.strikes) {
      for (const item of [...this.shots, ...this.fields]) {
        item.a === this.me && ((item.f ?? item).player = !1)
      }
      this.setAuto(!1)
      this.strikes = new Map()
    }
  }
  setAuto(auto) {
    this.auto = auto
    this.control(this.me, !auto)
  }
  damage(a, b, value, basic, dir) {
    const n = this.hits.length
    super.damage(a, b, value, basic, dir)
    if (!this.strikes || a !== this.me || b.box || this.hits.length === n) {
      return
    }
    const { v } = this.hits[n],
      prev = this.strikes.get(b)
    ;(prev?.frame === this.frame && prev.v >= v) ||
      this.strikes.set(b, {
        frame: this.frame,
        v,
        human: this.playerHit(a),
      })
  }
  personalKO(b) {
    return b.dead && b.last === this.me && (!this.strikes || this.strikes.get(b)?.human)
  }
  get personalKOs() {
    return this.strikes ? this.people.filter((b) => this.personalKO(b)).length : this.me.ko
  }
  basicPlan(a, aim, power = 0) {
    const p = super.basicPlan(a, aim, power)
    if (4 === a.id) {
      p.d = onBoard(a, p.dir, p.d)
      p.to = go(a, p.dir, p.d)
    }
    return p
  }
  superPlan(a, aim = null) {
    if ((4 === a.id || 8 === a.id) && aim) {
      const r = a.h.super.range
      aim = {
        ...aim,
        reach: onBoard(a, aim.dir, r * aim.reach) / r,
      }
    }
    return super.superPlan(a, aim)
  }
  constructor(...args) {
    super(...args)
    this.setAuto(this.auto)
    for (const a of this.people) {
      const [range, interval, windup, time, extra, base, skill] = profiles[a.id - 1]
      const h = a.h
      a.h = {
        ...h,
        ...base,
        range,
        interval,
        windup,
        charge: {
          ...h.charge,
          time,
          extra,
        },
        super: {
          ...h.super,
          ...skill,
        },
      }
    }
  }
  release(aim = null, a = this.me) {
    super.release(aim, a)
    a.order &&
      !this.bot(a) &&
      a.ammo >= 0.99 &&
      (a.order.expires = this.t + Math.min(0.36, Math.max(0.19, a.shotAt - this.t + 0.045)))
  }
}

export function welcome(g) {
  const locations = [
    [0, -12.9, -0.48],
    [4.68, -14.39, 2.79],
    [-7.4, -15.12, 0.67],
    [-1.83, -6.34, -0.7],
    [-15, -9.1, 0.4],
    [15, -9.1, 2.61],
    [14, 10.3, -2.47],
    [-14, 10.3, -0.55],
  ]
  let group = [
    g.me,
    ...[1, 4, 6, 2, 3, 7, 8, 5].filter((i) => i !== g.me.id).map((id) => g.people.find((a) => a.id === id)),
  ]
  group.forEach((a, i) => {
    const [x, y, dir] = locations[i]
    Object.assign(a, {
      x,
      y,
      dir,
      face: dir,
      energy: 72,
    })
    if (i) {
      a.energy = 0
      a.aiAt = i < 4 ? 1.12 + 0.26 * i : 0.25
      a.shotAt = i < 4 ? 2.8 + 0.53 * i : 1.15
    }
  })
  g.chips.push({
    x: 1.92,
    y: -14.56,
    end: 12,
  })
}
