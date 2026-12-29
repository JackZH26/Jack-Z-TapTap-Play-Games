import { skills, offers, rare, areas, bosses, desc } from './kit.js'

import { field, foot, X, Y, open, slide, sight, stop, route, stations, supplies } from './field.js'

import { bonusStats, mitigation, workshop, price, refreshCost } from './build.js'

const radius = (m) => (5 === m.type ? 0.94 : 4 === m.type ? 0.68 : foot)

const TAU = 2 * Math.PI

export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

export const clamp = (x, l, h) => Math.max(l, Math.min(h, x))

const angle = (a, b) => Math.atan2(b.y - a.y, b.x - a.x)

const point = ({ x, y }) => ({
  x,
  y,
})

const shift = (p, a, n) => ({
  x: p.x + Math.cos(a) * n,
  y: p.y + Math.sin(a) * n,
})

const near = (p, a, b) => {
  const x = b.x - a.x,
    y = b.y - a.y
  const t = clamp(((p.x - a.x) * x + (p.y - a.y) * y) / (x * x + y * y || 1), 0, 1)
  return Math.hypot(p.x - a.x - t * x, p.y - a.y - t * y)
}

export const colors = ['#ffb632', '#86efff', '#da9eff', '#ff7950', '#bdfff7', '#6bffcf']

export class Hunt {
  constructor(seed = 1, first = !0, week = 0) {
    Object.assign(this, {
      seed,
      origin: seed,
      first,
      week,
      room: week ? [0, 0, 4, 8, 16][week] : 0,
      kit: ['焰轮', null, null, null, null, null, null],
      marks: {},
      rolls: 0,
      imprinted: !1,
      stats: {},
      pref: null,
      hp: 100,
      ash: 0,
      trained: 0,
      pity: 0,
      seen: [],
      revive: !0,
      hits: 0,
      score: 0,
      demoScore: 0,
      time: 0,
      chains: 0,
      guards: 0,
      guardsOnWin: !0,
      kills: 0,
      skillPicked: !!week,
      ui: '',
      focus: 6,
      risk: !1,
      log: [],
      fx: [],
      events: [],
      practice: !1,
    })
    if (week) {
      this.kit = ['冰梭', '扇列', '蓄步', '霜铃', '蜂蜡', '风衣', '裂响铃']
      this.hp = this.max
    }
    this.enter()
  }
  get personalScore() {
    return this.practice ? 0 : Math.max(0, this.score - this.demoScore)
  }
  get map() {
    return field(this.room)
  }
  get stops() {
    return stations(this.room, this.mirror, 1 === this.week)
  }
  migrate() {
    if (2 === this.terrain) {
      return this
    }
    this.terrain = 2
    this.caches = supplies(this.room, this.mirror, 1 === this.week)
    Object.assign(this.p, open(this.map, this.p))
    for (const m of [...this.enemies, ...this.lamps]) {
      Object.assign(m, open(this.map, m, radius(m)))
    }
    this.gate && (this.gate = this.stops[this.packed / 3 - 1])
    this.warn = []
    this.trail = []
    this.queue = []
    return this
  }
  get stage() {
    return this.room >> 2
  }
  get biome() {
    return (this.stage + Math.floor(Math.max(0, this.packed - 1) / 3)) % 5
  }
  get destination() {
    return (this.biome + 1) % 5
  }
  get build() {
    return bonusStats(this.kit, this.marks)
  }
  get runSpeed() {
    return 8 * (1 + (this.has('风衣') ? 0.12 : 0) + (this.haste > 0 ? 0.1 : 0) + this.build.speed / 100)
  }
  get interval() {
    return (this.has('蜂蜡') ? 0.28 : 0.36) / (1 + this.build.rate / 100)
  }
  get boss() {
    return this.room % 4 === 3
  }
  get power() {
    return [1, 1.28, 1.6, 1.96, 2.35][this.stage]
  }
  get base() {
    return [100, 120, 145, 175, 210][this.stage]
  }
  get max() {
    return Math.round(this.base * (1 + this.bonus('生命') + this.build.hp / 100) * (this.has('纸壳') ? 0.75 : 1))
  }
  get cooldown() {
    return (1.06 * (this.has('急奏') ? 0.75 : 1) * (this.has('纸壳') ? 0.8 : 1)) / (1 + this.build.cadence / 100)
  }
  get title() {
    return this.boss ? bosses[this.stage] : areas[this.biome]
  }
  bonus(s) {
    return Object.values(this.stats).reduce(
      (n, o) => n + (o.stat === s ? (o.rank + 1) * ('普攻' === s ? 0.05 : 0.04) : 0),
      0,
    )
  }
  has(s) {
    return this.kit.includes(s)
  }
  rand() {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0
    return this.seed / 4294967296
  }
  signal(type, v) {
    this.events.push({
      type,
      v,
    })
  }
  effect(type, p, color, r = 1, life = 0.35, extra = {}) {
    this.fx.push({
      type,
      ...point(p),
      color,
      r,
      life,
      left: life,
      ...extra,
    })
    this.fx.length > 130 && this.fx.shift()
  }
  msg(v) {
    this.note = v
    this.noteTime = 1.8
  }
  enter() {
    const r = this.room % 4
    Object.assign(this, {
      p: {
        x: 0,
        y: 3,
      },
      aim: -Math.PI / 2,
      trail: [],
      lamps: [],
      beads: [],
      enemies: [],
      warn: [],
      queue: [],
      fx: [],
      idle: 0,
      rolls: 0,
      imprinted: !1,
      afterglow: 0,
      quake: 0,
      portalBoost: 0,
      cd: 0,
      shot: 0.09,
      walk: 0,
      casts: 0,
      stay: 0,
      shots: 0,
      bell: 0,
      inv: 0,
      shield: 0,
      guard: 0,
      warm: 0,
      warmHP: 0,
      haste: 0,
      pressure: 0,
      coat: 0,
      clock: 0,
      step: 0,
      ui: '',
      note: '',
      noteTime: 0,
      bounty: !1,
      gate: !1,
      depart: 0,
      packed: 0,
      next: 0,
      guarded: !1,
      seaHit: !1,
      seaFull: !1,
      waves: this.boss ? 1 : [8, 8, 9][r] + (this.stage > 0 ? 1 : 0) + (1 === r && this.risk ? 1 : 0),
      clear: 0,
      spawnId: 0,
      phase: 0,
      env: 18 === this.room ? 0.1 : 3,
      deadBy: '',
      rerolled: !1,
      undo: null,
    })
    this.mirror = this.rand() < 0.5 ? -1 : 1
    this.terrain = 2
    this.caches = supplies(this.room, this.mirror, 1 === this.week)
    this.spawn()
    this.signal('enter', this.room)
  }
  spawn() {
    if (this.packed) {
      this.heal(0.115)
      this.effect('ring', this.p, '#84ffbe', 1, 0.34)
    }
    this.packed++
    const t = this.stage,
      r = this.room % 4,
      elite = 2 === r && this.packed === this.waves
    const intro = 0 === this.room && 1 === this.packed
    const sentry = !this.bounty && this.packed % 3 === 0 && this.packed < this.waves
    const n = this.boss
      ? 1
      : intro
        ? 6
        : elite
          ? 11 + t
          : 12 + Math.floor(4 * this.rand()) + t + (this.risk && 1 === r ? 2 : 0)
    const turn = this.rand() * TAU
    const positions = [
      [1.82, 1.1],
      [0.6, -0.75],
      [-1.42, -1.95],
    ]
    for (let i = 0; i < n; i++) {
      const a = turn + (i * TAU) / n,
        rad = 4.8 + 3 * this.rand()
      const o = shift(this.p, a, rad)
      if (i < 3 && (intro || (18 === this.room && 1 === this.packed))) {
        o.x = positions[i][0] * (18 === this.room ? -1 : 1)
        o.y = positions[i][1]
        18 === this.room && 2 === i && (o.x = 3.9)
      }
      if (intro && i < 3) {
        this.lamps.push({
          ...point(o),
          lit: !0,
          until: 50,
        })
        o.x += 0 === i ? 1.65 : 1 === i ? 0 : -1.65
        o.y -= 1 === i ? 2.1 : 0.55
      }
      if (intro && i >= 3) {
        o.x = [-4.15, -3.6, 4.2][i - 3]
        o.y = [1.2, 5.6, 4.8][i - 3]
      }
      if (this.boss) {
        o.x = 0
        o.y = -2.5
      }
      this.mob(
        o,
        this.boss ? 5 : (!elite && !sentry) || i ? (intro ? 0 : i % 6 === 3 ? 2 : i % 4 === 1 ? 1 : 0) : 4,
        i < 3 && !this.boss && !intro,
        sentry && !i,
      )
    }
    this.noteTime = 0
    sentry
      ? this.msg('金印守卫 · 8 秒内击败得 1 炉灰')
      : this.boss
        ? this.msg(
            this.title +
              '  ·  ' +
              ['横移避开冲锋', '走进环上的缺口', '等第三拍炉门开', '分开扇形花粉', '走出巨钳红圈，趁破甲反击'][t],
          )
        : intro ||
          1 !== this.packed ||
          this.msg(
            this.map.name +
              ' · ' +
              ['借矿车挡住冲撞', '留意冰环缺口', '绕到刚喷完的一侧', '借树根挡住远攻', '躲开带齿的潮沟'][t],
          )
  }
  mob(p, type, lit = !1, sentry = !1) {
    const t = this.stage,
      heavy = type >= 4
    const hp =
      5 === type
        ? [10900, 17300, 24000, 32500, 41200][t]
        : [118, 212, 310, 430, 580][t] *
          (sentry ? 6.5 : 4 === type ? 11 : 2 === type ? 2.1 : 1 === type ? 0.82 : 0.65)
    const intro = !this.room && 1 === this.packed
    const r = radius({
        type,
      }),
      map = this.map
    let pos = open(map, p, r)
    if (!intro && !this.boss) {
      const a = angle(this.p, p),
        reach = distance(this.p, p)
      for (let i = 0; i < 25; i++) {
        if (
          distance(pos, this.p) > 3.35 &&
          this.enemies.every((e) => distance(e, pos) > 1.03) &&
          (i >= 12 || this.enemies.length > 3 || sight(map, this.p, pos))
        ) {
          break
        }
        pos = open(map, shift(this.p, a + 2.4 * (i + 1), Math.max(4.6, reach - (i % 3) * 0.6)), r)
      }
      distance(pos, this.p) < 3.35 &&
        (pos = open(
          map,
          shift(
            this.p,
            angle(this.p, {
              x: 0,
              y: 0,
            }),
            6,
          ),
          r,
        ))
    }
    this.enemies.push({
      id: ++this.spawnId,
      ...pos,
      type,
      lit,
      sentry,
      hp,
      max: hp,
      wait: 0.7 + 1.4 * this.rand(),
      face: 1,
      speed: heavy ? 1.24 : 1.62 + 0.71 * this.rand() + (1 === this.biome ? 0.28 : 0),
      flash: 0,
      slow: 0,
      lock: intro ? 2.6 : 18 === this.room && 1 === this.packed ? 5 : 0.32,
      beat: 0,
      weak: 0,
      age: 0,
    })
  }
  collect() {
    if (3 !== this.beads.length) {
      for (const m of [...this.enemies, ...this.lamps]) {
        if (this.beads.length >= 3) {
          break
        }
        if (m.lit && !(distance(this.p, m) > 1.3) && sight(this.map, this.p, m)) {
          m.lit = !1
          this.beads.push(point(m))
          this.signal('light', this.beads.length)
          this.effect('ring', m, '#fff094', 1, 0.24)
        }
      }
    }
  }
  release() {
    const n = this.beads.length
    if (n) {
      if (3 === n) {
        this.chains++
        this.heal(0.05)
        this.signal('burst')
        this.build.fire && (this.afterglow = 5)
        this.effect('nova', this.p, '#ffe253', 2.1, 0.52)
        this.msg(this.afterglow ? '炽火 · 5 秒强化' : '三灯回燃')
        this.has('风衣') && (this.haste = 1)
        const id = ++this.step
        this.beads.forEach((a, i) =>
          this.queue.push({
            type: 'fire',
            at: this.clock + 0.09 * i,
            p: a,
            id,
            index: i,
          }),
        )
      } else {
        this.shield = Math.max(this.shield, this.max * n * 0.04)
        this.guard = 1.6
        this.double = 2 === n
        this.effect('ring', this.p, '#76ffdf', 1.35, 0.34)
        this.signal('guard')
        this.msg('收灯护盾  +' + 4 * n + '%')
      }
      this.beads = []
    }
  }
  strike(m, d, c, skill = !1) {
    if (!m || m.hp <= 0) {
      return
    }
    m.weak > 0 && (d *= 1.35)
    if (skill) {
      this.has('独照') && m.type >= 4 && (d *= 1.3)
      this.has('远星') && distance(m, this.p) >= 4 && (d *= 1.3)
      this.has('黑曜扣') && m.hp < 0.4 * m.max && (d *= 1.25)
    }
    this.hitSeed = (Math.imul(1664525, this.hitSeed ?? this.origin) + 1013904223) >>> 0
    const crit = this.hitSeed / 4294967296 < this.build.crit / 100
    const damage = d * this.power * (crit ? 1.8 : 1)
    m.hp -= damage
    m.flash = 0.085
    if (crit || (skill && m.type >= 4)) {
      this.effect('number', m, crit ? '#ffdf54' : '#fffed5', 1, 0.54, {
        value: Math.round(damage),
        crit,
      })
      crit && this.signal('crit')
    }
    this.effect('spark', m, c, 0.42, 0.24, {
      spin: 3.41 * m.id + this.clock,
    })
  }
  blast(p, r, d, c, fn) {
    this.effect('ring', p, c, r)
    for (const m of this.enemies) {
      m.hp > 0 && distance(p, m) <= r + (5 === m.type ? 0.8 : 0.18) && (fn ? fn(m) : this.strike(m, d, c))
    }
  }
  nearest(p, range, list = this.enemies) {
    let target,
      score = -1 / 0
    for (const m of list) {
      if (m.hp <= 0) {
        continue
      }
      const d = distance(p, m)
      if (d > range + (5 === m.type ? 0.6 : 0) || !sight(this.map, p, m)) {
        continue
      }
      const v = (m.type >= 4 ? 1.25 : 0) + (m.wait < 0.35 ? 0.65 : 0) - d
      if (v > score) {
        target = m
        score = v
      }
    }
    return target
  }
  ray(a, b, c, r = 0.1, kind = 'beam') {
    this.effect(kind, a, c, r, 0.23, {
      b: point(b),
    })
  }
  attack() {
    const m = this.nearest(this.p, 6.25)
    if (!m) {
      return
    }
    this.aim = angle(this.p, m)
    if (this.shot <= 0) {
      this.shot += this.interval / (this.portalBoost ? 1.35 : 1)
      this.shots++
      this.signal('dart', Math.cos(this.aim))
      const dart = 23 * (1 + this.bonus('普攻') + this.build.dart / 100)
      this.ray(this.p, m, '#9aedff', 0.068, 'dart')
      this.strike(m, dart, '#ffcb63')
      if (this.build.wind && this.shots % 4 === 0) {
        const other =
          this.nearest(
            this.p,
            7,
            this.enemies.filter((e) => e !== m),
          ) || m
        if (other.hp > 0) {
          this.ray(this.p, other, '#86ffad', 0.15, 'dart')
          this.strike(other, 1.6 * dart, '#86ffad')
          this.signal('volley')
        }
      }
      if (this.has('追星') && this.shots % 5 === 0) {
        const mark = this.enemies.find((x) => x.type >= 4 && x.hp > 0) || m
        this.strike(mark, 85, '#fffdcf')
        this.ray(shift(mark, -1.8, 4), mark, '#fffac3', 0.2)
      }
    }
    if (this.idle < 0.09999 || this.cd > 1e-6 || m.hp <= 0) {
      return
    }
    const key = this.kit[0],
      area = this.has('外扩') ? 1.45 : this.has('压心') ? 0.75 : 1
    if ('焰轮' === key && !this.nearest(this.p, 2.8 * area + 0.18)) {
      return
    }
    let aim = this.aim,
      mark = point(m),
      best = -1
    if (['冰梭', '风盘', '陨针'].includes(key)) {
      for (const e of this.enemies) {
        if (e.hp <= 0 || distance(this.p, e) > 6.3 || !sight(this.map, this.p, e)) {
          continue
        }
        const a = angle(this.p, e),
          end = stop(this.map, this.p, shift(this.p, a, 6.4))
        let score = 0
        for (const u of this.enemies) {
          ;('陨针' === key ? distance(e, u) < 1.8 * area : near(u, this.p, end) < 0.61) &&
            (score += u.type >= 4 ? 3 : 1)
        }
        if (score > best) {
          best = score
          aim = a
          mark = point(e)
        }
      }
    }
    const charge = this.walk
    this.cd = this.cooldown
    this.stay++
    this.casts++
    this.walk = 0
    if (this.build.rock && 1 === this.stay && !this.quake) {
      this.quake = 3
      this.signal('quake')
      this.blast(this.p, 3.3, 82, '#9afcff')
    }
    const mult =
      (1 + 0.1 * this.trained + this.bonus('主技') + this.build.spell / 100 + (this.afterglow ? 0.45 : 0)) *
      (this.has('外扩') ? 0.9 : this.has('压心') ? 1.45 : 1) *
      (this.has('急奏') ? 0.86 : 1) *
      (this.has('蓄步') && charge >= 4 ? 1.4 : 1) *
      (this.has('坚守') && this.stay >= 2 ? 1.3 : 1) *
      (this.has('群星') && this.enemies.filter((e) => distance(this.p, e) <= 6).length >= 5 ? 1.35 : 1) *
      (this.has('双生芯') ? 0.9 : 1)
    const path = [point(this.p)]
    let len = 0
    for (let j = this.trail.length - 1; j >= 0 && len < 6; j--) {
      len += distance(path.at(-1), this.trail[j])
      path.push(point(this.trail[j]))
    }
    ;(len < 2 || !this.enemies.some((u) => path.some((p) => distance(u, p) < 1))) &&
      path.splice(1, path.length, shift(this.p, aim, 3))
    const act = {
      type: 'cast',
      p: point(this.p),
      aim,
      mark,
      key,
      area,
      path,
      mult,
      serial: this.casts,
      short: len < 2,
      at: this.clock + ('陨针' === key ? 0.32 : 0),
    }
    if ('陨针' === key) {
      this.effect('ring', mark, '#acfaff', 1.8 * area, 0.32)
      this.effect('fall', mark, '#bdfff7', 1, 0.32)
    }
    this.queue.push(act)
    this.has('回声') &&
      this.queue.push({
        ...act,
        echo: !0,
        mult: 0.45 * mult,
        at: act.at + 0.35,
      })
    this.has('复写') &&
      this.queue.push({
        ...act,
        echo: !0,
        mult: 0.55 * mult,
        at: act.at + 0.55,
      })
    this.has('双生芯') &&
      this.casts % 3 === 0 &&
      this.queue.push({
        ...act,
        echo: !0,
        mult: 0.8 * mult,
        at: act.at + 0.2,
      })
    if (this.has('余温衣') && this.coat <= 0) {
      this.coat = 4
      this.warm = 0.8
      this.warmHP = 0.15 * this.max
    }
    this.has('返潮') &&
      this.stay % 2 === 0 &&
      this.blast(this.p, 3, 72, '#79f7fa', (u) => {
        this.strike(u, 72, '#79f7fa')
        if (u.type < 5) {
          const a = angle(this.p, u)
          slide(this.map, u, Math.cos(a), Math.sin(a), radius(u))
        }
      })
    if (this.has('巡灯') && charge >= (this.has('脚铃') ? 3 : 5)) {
      for (const f of [0.15, 0.5, 0.95]) {
        this.queue.push({
          type: 'pool',
          p: path[Math.floor((path.length - 1) * f)],
          at: this.clock,
          until: this.clock + 2,
          hit: [],
        })
      }
    }
    this.signal('cast', skills.indexOf(key))
  }
  cast(a) {
    const { p, mark, aim, area, path, key, echo } = a,
      c = colors[skills.indexOf(key)],
      hit = new Set()
    let firstKill
    const harm = (u, n) => {
      if (!(u.hp <= 0)) {
        this.strike(u, n * a.mult, c, !0)
        hit.add(u)
        !firstKill && u.hp <= 0 && (firstKill = point(u))
      }
    }
    '焰轮' === key &&
      this.blast(p, 2.8 * area, 0, c, (u) => harm(u, 128 * (distance(u, p) >= 2.2 * area ? 1.25 : 1)))
    if ('陨针' === key) {
      this.signal('crack')
      this.ray(shift(mark, -1.65, 6), mark, c, 0.28)
      this.blast(mark, 1.8 * area, 0, c, (u) => harm(u, distance(u, mark) <= area ? 188 : 112))
    }
    if ('余烬线' === key) {
      this.effect('path', p, c, 0.58, 0.41, {
        path,
      })
      for (const u of this.enemies) {
        path.some((b, i) => i && near(u, path[i - 1], b) < 1.18) && harm(u, a.short ? 101 : 152)
      }
    }
    if ('跳电' === key) {
      let first,
        prev,
        from = p,
        limit = this.has('长弧') ? 7 : 4
      for (let i = 0; i < limit; i++) {
        const u = this.nearest(
          from,
          i ? (7 === limit ? 4.5 : 3.5) : 6.4,
          this.enemies.filter((v) => !hit.has(v)),
        )
        if (!u) {
          if (first && this.has('倒流铜芯')) {
            harm(first, 21.6 * (limit - i))
            this.effect('ring', first, c, 0.95)
          }
          break
        }
        first || (first = u)
        this.ray(from, u, c, 0.11, 'arc')
        harm(u, 90 * 0.85 ** i * (6 === i ? 2 : 1))
        prev = u
        from = prev
      }
    }
    if ('冰梭' === key || '风盘' === key) {
      const fan = this.has('扇列'),
        single = this.has('合流镜'),
        disk = '风盘' === key
      for (const i of fan && !single ? [0, -1, 1, -2, 2] : [0]) {
        const end = stop(this.map, p, shift(p, aim + 0.227 * i, disk ? 5 : 7))
        this.ray(a.back ? end : p, a.back ? p : end, c, echo ? 0.09 : 0.17, disk ? 'disk' : 'shard')
        const targets = this.enemies
          .filter((u) => u.hp > 0 && sight(this.map, p, u) && near(u, p, end) < (5 === u.type ? 1.1 : 0.61))
          .sort((u, v) => distance(u, p) - distance(v, p))
        const cap = single ? 1 : (disk ? 5 : 4) + (this.has('穿心') ? 3 : 0)
        targets.slice(0, cap).forEach((u, j) => {
          if (!hit.has(u)) {
            harm(
              u,
              (disk ? (a.back ? 73 : 67) : 113) *
                (fan ? 0.72 : 1) *
                (single ? 1.72 : 1) *
                (!j && this.has('穿心') ? 1.3 : 1),
            )
            disk || (u.slow = 1)
          }
        })
      }
      disk &&
        !a.back &&
        this.queue.push({
          ...a,
          back: !0,
          at: this.clock + 0.34,
        })
    }
    if (echo || !hit.size) {
      return
    }
    const list = [...hit]
    if (!a.back && this.has('霜铃') && (++this.bell >= 3 || hit.size >= 4)) {
      this.bell = 0
      const center = list[3] || list[0]
      this.blast(center, 2.4, 64, '#9afcff')
      if (this.has('裂响铃')) {
        const rest = this.enemies
          .filter((u) => u !== center && u.hp > 0)
          .sort((u, v) => distance(u, center) - distance(v, center))
        for (const m of rest.slice(0, 2)) {
          this.blast(m, 1.7, 28.8, '#9afcff')
        }
      }
    }
    if (firstKill && this.has('燃纸') && this.burn !== a.serial) {
      this.burn = a.serial
      this.queue.push({
        type: 'burn',
        at: this.clock + 0.3,
        p: firstKill,
      })
    }
    if (this.has('断章')) {
      const sorted = list.sort((u, v) => v.type - u.type)
      for (const u of sorted) {
        if (u.serial !== a.serial) {
          u.count = u.serial === a.serial - 1 ? u.count + 1 : 1
          u.serial = a.serial
          if (u.count >= 3 && this.broken !== a.serial) {
            this.broken = a.serial
            u.count = 0
            this.blast(u, 1, 160, c)
          }
        }
      }
    }
  }
  resolve() {
    const todo = this.queue
    this.queue = []
    for (const a of todo) {
      if (a.at > this.clock) {
        this.queue.push(a)
      } else {
        'cast' === a.type && this.cast(a)
        'burn' === a.type && this.blast(a.p, 2, 95, '#ff723e')
        if ('pool' === a.type) {
          for (const u of this.enemies) {
            if (!a.hit.includes(u.id) && distance(u, a.p) < 1.25) {
              this.strike(u, 42, '#ffccaa')
              a.hit.push(u.id)
            }
          }
          a.until > this.clock && this.queue.push(a)
        }
        if ('fire' === a.type) {
          this.blast(a.p, 1.8, 0, '#ffca36', (m) => {
            if (m.chain !== a.id) {
              m.chain = a.id
              m.zaps = 0
            }
            ++m.zaps <= 2 && this.strike(m, 74 * (1 + this.build.flare / 100), '#ffca36')
          })
          this.signal('pop', a.index)
        }
      }
    }
  }
  danger(p, r, delay, kind = 'circle', more = {}) {
    if (this.warn.length >= 3) {
      return !1
    }
    this.warn.push({
      p: point(p),
      r,
      left: delay,
      delay,
      kind,
      ...more,
    })
    return !0
  }
  hurt(h) {
    if (this.inv > 0 || this.hp <= 0) {
      return
    }
    h.sea && (this.seaHit = !0)
    let n = this.base * (h.damage || 0.09) * mitigation(this.build.armor) * (this.has('岩背') ? 0.85 : 1)
    const block = this.double && this.shield > 0 && this.has('岩背')
    if (this.shield > 0) {
      if (this.double && !this.guarded) {
        this.guarded = !0
        this.signal('blocked')
      }
      const lost = Math.min(n, this.shield)
      n -= lost
      this.shield -= lost
    }
    if (this.warm > 0) {
      const lost = Math.min(n, this.warmHP)
      n -= lost
      this.warmHP -= lost
    }
    this.inv = 0.93
    if (h.push && !block) {
      const a = angle(h.p, this.p)
      slide(this.map, this.p, 0.92 * Math.cos(a), 0.92 * Math.sin(a))
    }
    if (!(n <= 0)) {
      this.hp -= n
      this.hits++
      this.signal('hurt')
      this.deadBy = h.sea ? '潮沟' : h.name || '怪群夹击'
      this.effect('ring', this.p, '#ff5740', 1.1, 0.24)
      0 !== this.room || this.skillPicked || (this.hp = Math.max(this.hp, 1))
      if (this.hp <= 0 && this.revive) {
        this.hp = 0.45 * this.max
        this.revive = !1
        this.inv = 2
        this.msg('续灯  ·  最后一次机会')
        this.signal('revive')
      }
    }
  }
  hazards(dt) {
    const t = this.biome
    this.env -= dt
    if (this.env <= 0 && this.warn.length < 2 && (t > 0 || 1 === this.week)) {
      this.env = 4 === t ? 6.5 : 5.5
      if (4 === t) {
        const edge = (this.phase++ % 2 === 0 ? 1 : -1) * (4 === this.week ? -1 : 1)
        const lane = clamp(7.3 * Math.round(this.p.x / 7.3) + 3.65 * edge, -10.95, 10.95)
        this.danger(
          {
            x: lane,
            y: 0,
          },
          2.65,
          1.3,
          'zone',
          {
            sea: !0,
            damage: 0.19,
            span: Y,
            duration: 1.5,
          },
        )
      } else if (2 === t) {
        const lane = clamp(Math.round(this.p.x / 3.7) + (this.phase++ % 3) - 1, -3, 3)
        this.danger(
          {
            x: 3.7 * lane,
            y: 0,
          },
          1.75,
          1.3,
          'zone',
          {
            damage: 0.19,
            span: Y,
            name: '热流',
          },
        )
      } else if (1 === t) {
        const center = {
          x: 7 * Math.round(this.p.x / 7),
          y: 7 * Math.round(this.p.y / 7),
        }
        this.danger(center, 3.6, 1.4, 'ring', {
          gap: angle(center, this.p) + 0.95,
          push: !0,
          name: '冰裂',
        })
      } else {
        this.danger(this.p, 1.5, 1.15, 'circle', {
          name: '花粉',
          push: !0,
        })
      }
    }
    const hurting = []
    for (const h of this.warn) {
      h.left -= dt
      if (h.left > 0) {
        continue
      }
      const d = distance(this.p, h.p)
      let inHit = d < h.r
      'line' === h.kind && (inHit = near(this.p, h.p, h.b) < h.r)
      'zone' === h.kind && (inHit = Math.abs(this.p.x - h.p.x) < h.r && Math.abs(this.p.y - h.p.y) < h.span)
      'ring' === h.kind && (inHit = Math.abs(d - h.r) < 0.91 && Math.cos(angle(h.p, this.p) - h.gap) < 0.81)
      'fan' === h.kind && (inHit = inHit && Math.cos(angle(h.p, this.p) - h.gap) > 0.82)
      const owner = h.owner && this.enemies.find((m) => m.id === h.owner && m.hp > 0)
      if (!h.owner || owner) {
        if (!h.fired) {
          h.fired = !0
          if (h.claw && owner && !inHit) {
            this.signal('stagger')
            owner.weak = 2.5
            owner.lock = 1.8
            this.msg('巨钳落空 · 破甲 2.5 秒')
            this.effect('ring', owner, '#95ffe6', 2, 0.5)
          }
          if (h.dash && owner) {
            Object.assign(owner, h.b)
            owner.weak = 2.4
            owner.lock = 2.4
          }
          this.effect('impact', h.p, '#ff5846', h.r, 0.23, {
            h,
          })
        }
        if (inHit && !h.hit) {
          hurting.push(h)
          h.hit = !0
        }
      } else {
        h.spent = !0
      }
    }
    this.warn = this.warn.filter((h) => !h.spent && h.left > -(h.duration || 0))
    hurting.length && this.hurt(hurting.sort((a, b) => (b.damage || 0.09) - (a.damage || 0.09))[0])
  }
  bossTurn(m) {
    const a = angle(m, this.p),
      t = this.stage,
      beat = ++m.beat
    const opt = {
      owner: m.id,
      name: this.title,
      damage: 0 === t ? 0.13 : 0.18,
      push: !0,
    }
    m.wait = m.hp < 0.4 * m.max ? 3.17 : 3.64
    if (4 === t && (this.idle > 2 || beat % 3 === 0)) {
      this.danger(this.p, 2.15, 1.45, 'circle', {
        ...opt,
        claw: !0,
        damage: 0.31,
        name: '锁潮钳',
        push: !1,
      })
      this.msg('锁潮钳 · 走出红圈，停下反击')
      m.wait = 3.75
    } else if (0 === t || (4 === t && m.hp < 0.3 * m.max && beat % 2)) {
      const b = stop(this.map, m, shift(m, a, 9), radius(m))
      this.danger(m, 1.35, 0 === t ? 1.4 : 1.2, 'line', {
        ...opt,
        b,
        dash: !0,
      })
      m.wait = 4.4
    } else if (1 === t) {
      this.danger(m, clamp(distance(this.p, m), 1.7, 6), 1.42, 'ring', {
        ...opt,
        gap: a + 1,
      })
      if (beat % 2 === 0) {
        m.weak = 3.6
        m.wait = 4
      }
    } else if (2 === t) {
      if (beat % 3 === 0) {
        m.weak = 2.6
        this.msg('炉心暴露  ·  伤害 +35%')
      } else {
        this.danger(
          {
            x: -X,
            y: this.p.y,
          },
          1.42,
          1.45,
          'line',
          {
            ...opt,
            b: {
              x: X,
              y: this.p.y,
            },
            push: !1,
            name: '横扫炉火',
          },
        )
        this.msg('横扫炉火 · 向上或下避开')
      }
    } else if (3 === t) {
      this.danger(m, 7, 1.35, 'fan', {
        ...opt,
        gap: a,
      })
      beat % 3 === 0 && (m.weak = 2.4)
    } else {
      if (m.hp < 0.65 * m.max && m.hp >= 0.3 * m.max) {
        const left = clamp(this.p.x + (this.p.x >= 0 ? -3.9 : 3.9), -11, 11)
        this.danger(
          {
            x: left,
            y: 0,
          },
          2.38,
          1.5,
          'zone',
          {
            ...opt,
            span: Y,
            duration: 1.25,
            sea: !0,
          },
        )
        m.weak = 3.3
      } else {
        this.danger(this.p, 2.1, 1.35, 'circle', opt)
      }
      beat % 2 === 0 && (m.weak = 2.8)
    }
    if ((beat % 4 === 1 || (3 === t && beat % 3 === 1)) && this.enemies.length < 5) {
      for (const sign of [-1, 1]) {
        this.mob(
          {
            x: m.x + 4 * sign,
            y: m.y + (m.y < 0 ? 3 : -3),
          },
          3 === t ? 1 : 0,
          !0,
        )
      }
    }
    m.lock = 0 === t ? 1.6 : 1.42
    this.signal('danger')
  }
  enemiesMove(dt) {
    const map = this.map
    for (let i = 0; i < this.enemies.length; i++) {
      const m = this.enemies[i]
      if (m.hp <= 0) {
        continue
      }
      m.age += dt
      m.wait -= dt
      m.slow -= dt
      m.flash -= dt
      m.weak -= dt
      m.lock -= dt
      if (m.lock > 0) {
        continue
      }
      const a = angle(m, this.p),
        d = distance(m, this.p),
        boss = 5 === m.type,
        bulk = m.type >= 2
      m.face = a
      const r = radius(m),
        visible = sight(map, m, this.p)
      const range = boss ? 2.3 : 1 === m.type ? 4.1 : bulk ? 1.6 : 1
      if (d > range || !visible) {
        let target = this.p
        if (sight(map, m, this.p, r)) {
          m.corner = null
        } else {
          if (
            !m.corner ||
            this.clock >= m.repath ||
            distance(m, m.corner) < 0.015 ||
            !sight(map, m, m.corner, r)
          ) {
            m.corner = route(map, m, this.p, r)[0]
            m.repath = this.clock + 0.32
          }
          target = m.corner || this.p
        }
        const flank = target === this.p && 1 === this.biome && 0 === m.type && d > 2 ? (m.id % 2 ? 0.4 : -0.4) : 0
        let facing = angle(m, target) + flank
        if (flank) {
          const probe = shift(m, facing, 0.6)
          ;(sight(map, m, probe, r) && sight(map, probe, target, r)) || (facing = a)
        }
        const n = Math.min(distance(m, target), m.speed * dt * (m.slow > 0 ? 0.8 : 1))
        m.face = facing
        slide(map, m, Math.cos(facing) * n, Math.sin(facing) * n, r)
      }
      for (let j = 0; j < i; j++) {
        const v = this.enemies[j],
          min = (v.type >= 4 ? 1.2 : 0.45) + (bulk ? 0.68 : 0.41)
        if (Math.abs(m.x - v.x) > min || Math.abs(m.y - v.y) > min) {
          continue
        }
        const l = distance(m, v)
        if (l < min) {
          const push = angle(v, m),
            n = 0.46 * (min - l)
          slide(map, m, Math.cos(push) * n, Math.sin(push) * n, r)
        }
      }
      if (
        !(!visible || m.wait > 0 || this.warn.length >= 3 || d > 7.7 || Math.abs(m.x - this.p.x) > 5.85) &&
        sight(map, m, this.p)
      ) {
        if (boss) {
          this.bossTurn(m)
        } else if (d < range + 0.42 && m.age > 0.62 && this.pressure <= 0) {
          const big = bulk,
            delay = big ? 1 : 0.74
          const charge = big && 0 === this.biome
          const spot = shift(m, a, Math.min(d, range))
          if (
            this.danger(
              charge ? m : spot,
              big ? 1.27 : 1 === m.type ? 1.02 : 0.86,
              delay,
              charge ? 'line' : 'circle',
              {
                damage: big ? 0.09 : 0.048,
                push: big,
                owner: m.id,
                b: stop(map, m, this.p, r),
                dash: charge,
                name: ['荒野冲撞', '冰原伏击', '炉渣', '毒蕊', '砂蟹'][this.biome],
              },
            )
          ) {
            this.pressure = 1.23 - 0.069 * this.stage
            m.lock = delay + 0.12
            m.wait = delay + 1.25 + 0.9 * this.rand()
          }
        }
      }
    }
  }
  choose() {
    this.ui = this.skillPicked ? 'reward' : 'skill'
    this.rolls = 0
    this.cards = offers(this)
    this.signal('choice')
  }
  reroll() {
    const price = refreshCost(this)
    if (!['skill', 'reward'].includes(this.ui) || this.rolls >= 3 || this.ash < price) {
      return !1
    }
    this.ash -= price
    this.rolls++
    this.seen = this.cards.map((c) => c.name)
    this.cards = offers(this)
    return !0
  }
  imprint(i) {
    if (
      !['next', 'camp', 'fork'].includes(this.ui) ||
      this.imprinted ||
      !workshop(this).includes(i) ||
      this.ash < price(this, i)
    ) {
      return !1
    }
    const ratio = this.hp / this.max
    this.ash -= price(this, i)
    this.imprinted = !0
    this.marks[i] = (this.marks[i] || 0) + 1
    this.hp = ratio * this.max
    return !0
  }
  equip(o) {
    const start = 'skill' === this.ui,
      old = this.max,
      oldCd = this.cooldown
    if (o.i >= 0) {
      if (o.i >= 4) {
        this.kit[o.i] && this.ash++
        delete this.stats[o.i]
        o.stat &&
          (this.stats[o.i] = {
            rank: o.rank,
            stat: o.stat,
          })
      }
      this.kit = o.kit.slice()
      this.hp *= this.max / old
      this.cd *= this.cooldown / oldCd
    } else if ('研习' === o.name) {
      this.trained++
    } else {
      this.hp = Math.min(this.max, this.hp + 0.25 * this.max)
      this.ash += 2
    }
    this.seen = this.cards.map((c) => c.name)
    this.cards.some((c) => rare.includes(c.name))
      ? (this.pity = 0)
      : this.cards.some((c) => c.i >= 4) && this.pity++
    this.shots = this.bell = this.stay = 0
    this.msg(o.name + '  ·  已装配')
    if (start) {
      this.skillPicked = !0
      this.ui = ''
      this.cd = 0
      this.inv = 1.5
    } else {
      this.ui = this.room % 4 === 0 ? 'fork' : this.boss ? 'camp' : 'next'
    }
  }
  advance(risk = !1) {
    const health = this.hp / this.max
    if (this.room % 4 === 0) {
      this.risk = risk
      this.focus = this.spec || [risk ? 6 : 5, risk ? 4 : 5, risk ? 4 : 5, 6, risk ? 4 : 5][this.stage]
      this.spec = 0
    }
    this.room++
    3 === this.week && 9 === this.room && (this.room = 12)
    this.hp = this.max * health
    this.enter()
  }
  finish(win) {
    this.signal(win ? 'win' : 'fail', this.room)
    this.warn = []
    this.queue = []
    this.beads = []
    this.lamps = []
    if (win) {
      !this.guarded || this.mid || this.week || this.practice || this.guards++
      this.score += 50 + (this.boss ? 200 : 0)
      this.heal(this.boss ? 0.55 : this.room % 4 !== 1 || this.risk ? 0.23 : 0.48)
      if (
        this.practice ||
        19 === this.room ||
        (this.week &&
          (1 === this.week ||
            2 === this.week ||
            (3 === this.week && 12 === this.room) ||
            (4 === this.week && 18 === this.room)))
      ) {
        this.ui = 'won'
      } else {
        this.ash += 1 + this.build.yield + (this.room % 4 === 1 && this.risk ? 2 : 0)
        this.choose()
      }
    } else {
      this.ui = 'lost'
    }
  }
  heal(f) {
    this.hp = Math.min(this.max, this.hp + this.max * f)
  }
  tick(dt, dx, dy) {
    if (this.ui) {
      return
    }
    this.time += dt
    this.clock += dt
    for (const k of [
      'cd',
      'inv',
      'pressure',
      'haste',
      'guard',
      'warm',
      'coat',
      'noteTime',
      'afterglow',
      'portalBoost',
      'quake',
    ]) {
      this[k] > 0 && (this[k] = Math.max(0, this[k] - dt))
    }
    this.guard || (this.shield = 0)
    this.shot = Math.max(-dt, this.shot - dt)
    for (const f of this.fx) {
      f.left -= dt
    }
    this.fx = this.fx.filter((f) => f.left > 0)
    this.lamps = this.lamps.filter((l) => l.lit && l.until > this.clock)
    const p = this.p,
      len = Math.hypot(dx, dy),
      speed = this.runSpeed
    if (len > 0.01) {
      this.idle = 0
      this.stay = 0
      const prev = point(p)
      slide(this.map, p, (dx * speed * dt) / Math.max(1, len), (dy * speed * dt) / Math.max(1, len))
      const d = distance(p, prev)
      this.walk += d
      if (d > 0) {
        for (const c of this.caches) {
          if (!(c.taken || distance(p, c) > 1.45)) {
            c.taken = !0
            if ('ash' === c.kind) {
              this.ash += 2
              this.msg('矿藏 · 炉灰 +2')
            } else {
              this.heal(0.24)
              this.msg('泉水 · 恢复 24% 生命')
            }
            this.effect('ring', c, 'ash' === c.kind ? '#ffcd58' : '#75ffc8', 1.85, 0.48)
            this.signal('choice')
          }
        }
        this.collect()
        ;(!this.trail.length || distance(p, this.trail.at(-1)) > 0.19) &&
          this.trail.push({
            ...point(p),
            at: this.clock,
          })
      }
    } else {
      this.idle += dt
      if (this.idle >= 0.09999 && this.beads.length) {
        18 === this.room && 3 === this.beads.length && (this.seaFull = !0)
        this.release()
      }
    }
    while (this.trail.length && this.clock - this.trail[0].at > 1.6) {
      this.trail.shift()
    }
    if (this.gate) {
      if (distance(p, this.gate) < 1.43) {
        this.gate = !1
        this.trail = []
        this.inv = Math.max(this.inv, 1)
        this.spawn()
        this.portalBoost = 4
        this.env = 2.8
        this.phase = 0
        this.signal('portal', this.biome)
        this.effect('cross', p, '#7dffec', 4, 0.67)
        this.msg(areas[this.biome] + ' · 四秒疾射')
      }
    } else {
      this.attack()
      this.resolve()
      for (const m of this.enemies) {
        if (m.hp <= 0) {
          if (m.sentry && m.age < 8 && !this.bounty) {
            this.bounty = !0
            this.ash++
            this.signal('choice')
            this.msg('击破金印 · 炉灰 +1')
            this.effect('ring', m, '#ffcf54', 2.3, 0.48)
          }
          this.score += m.type >= 4 ? 15 : 1
          this.kills++
          this.boss && 5 !== m.type && this.heal(0.09)
          m.lit &&
            this.lamps.push({
              ...point(m),
              lit: !0,
              until: this.clock + (0 === this.room && 1 === this.packed ? 50 : 3),
            })
          this.effect('break', m, '#ffdc86', m.type >= 4 ? 1.6 : 0.72, 0.42, {
            spin: m.id,
          })
          this.signal('kill')
        }
      }
      this.enemies = this.enemies.filter((u) => u.hp > 0)
      this.boss && !this.enemies.some((e) => 5 === e.type) && (this.enemies = [])
      this.enemiesMove(dt)
      this.enemies.length && this.hazards(dt)
      if (this.hp <= 0) {
        this.finish(!1)
      } else if (!this.skillPicked && this.clock >= 10) {
        this.choose()
      } else if (this.enemies.length) {
        this.clear = 0
      } else {
        this.warn = []
        this.clear += dt
        if (!(this.clear < 0.55)) {
          if (this.packed >= this.waves) {
            this.finish(!0)
          } else {
            this.clear = 0
            if (this.packed % 3 === 0) {
              this.gate = this.stops[this.packed / 3 - 1]
              this.signal('summon')
              this.msg('光门 · ' + areas[this.destination])
              this.beads = []
              this.queue = []
            } else {
              this.spawn()
            }
          }
        }
      }
    }
  }
}

export function resumeData(o) {
  if (
    !o ||
    !Array.isArray(o.kit) ||
    7 !== o.kit.length ||
    o.room < 0 ||
    o.room > 19 ||
    o.kit.some((k) => k && !Object.hasOwn(desc, k))
  ) {
    return null
  }
  const run = Object.assign(new Hunt(), JSON.parse(JSON.stringify(o)), {
    events: [],
    fx: [],
    terrain: o.terrain,
  }).migrate()
  o.guardsOnWin || (run.guards = 0)
  o.rerolled && null == o.rolls && (run.rolls = 1)
  return run
}
