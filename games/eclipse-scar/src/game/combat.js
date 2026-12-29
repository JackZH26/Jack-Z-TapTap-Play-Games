import {
  rooms,
  at,
  heading,
  delta,
  distance,
  clamp,
  clampWalk,
  hasSight,
  landing,
  rng,
  passable,
  closestGate,
  countSeals,
  backGate,
  TAU,
} from './dungeon.js'
import { attributes, weapons, school, swapWeapon, grant } from './arsenal.js'
import {
  openHalls,
  updateFoe,
  crowd,
  roomMechanic,
  contains,
  finalBeat,
  BRACE_LEAD,
  resist,
  phaseChange,
  interrupt,
} from './foes.js'
import { earn, settleTrial, recordFall, recordDodge } from './covenants.js'
import { footfall } from './footing.js'
import { normal, special, detonate, relicsOn, vault } from './powers.js'

export const FIXED = 1 / 90
export const sources = ['blade', 'skill', 'shadow', 'counter', 'relic', 'seal', 'trap']
export const available = (e) => e.hp > 0 && e.spawn <= 0 && e.appear > 0.48
const point = (p) => ({ x: p.x, z: p.z })
const identity = () => {}
const idle = { x: 0, z: 0 }
// Find an intact triangle, even if the last hit drove the boss into a pier.
// Individually pushing each pickup out of a wall can strand it inside a second solid.
export function eclipseShards(r, e, p) {
  const angle = heading(e, p)
  for (let i = 0; i <= 12; i++) {
    const center = { x: (e.x * (12 - i)) / 12, z: (e.z * (12 - i)) / 12 }
    for (let k of [0, 1, -1, 2, -2, 3, -3, 4]) {
      const tri = [-1, 0, 1].map((j) => at(center, angle + (j * TAU) / 3 + (k * TAU) / 24, 4.08))
      if (
        tri.every(
          (a) =>
            distance(a, e) >= 2.05 &&
            distance(a, clampWalk(r, { ...a }, 0.96)) < 0.001 &&
            !r.solids.some((o) => distance(a, o) < o.r + 0.96),
        )
      )
        return tri
    }
  }
  // Central plaza is always reserved in the eclipse room.
  return [-1, 0, 1].map((j) => at({ x: 0, z: 0 }, angle + (j * TAU) / 3, 4.08))
}
export class Raid {
  constructor(save, id = save.room, from = save.from, events = identity) {
    const r = rooms[id]
    this.room = r
    this.r = id - 1
    this.save = save
    this.events = events
    this.from = backGate(r, from) ? from : 0
    save.room = id
    save.from = this.from
    if (save.pin === id) save.pin = 0
    if (!save.seen.includes(id)) save.seen.push(id)
    const pos = landing(r, this.from)
    this.won = save.cleared.includes(id)
    this.revisit = this.won
    this.failed = false
    this.final = false
    this.started = false
    this.warp = null
    this.seq = 0
    this.rand = rng((save.seed + id * 20039) >>> 0)
    this.clock = 0
    this.time = 0
    this.wave = 0
    this.kills = 0
    this.hits = 0
    this.explosions = 0
    this.triples = 0
    this.counters = 0
    this.stat = {
      loss: 0,
      gain: 0,
      combo: 0,
      procs: 0,
      skills: 0,
      vaults: 0,
      dash: 0,
      evade: 0,
      guards: 0,
      marks: 0,
      turns: [],
      breaks: 0,
      damage: Object.fromEntries(sources.map((k) => [k, 0])),
      steps: 0,
      miss: 0,
      weapon: [0, 0, 0, 0],
    }
    this.schoolMask = 0
    this.burstKills = 0
    this.trial = false
    this.strikeTag = null
    this.ashBonus = 0
    this.en = []
    this.haz = []
    this.scheduled = []
    this.marks = []
    this.remnants = []
    this.queue = []
    this.boss = null
    this.prizes = []
    this.cool = {}
    this.cd = [0, 0, 0, 0]
    this.auto = 0
    this.combo = 0
    this.last = -10
    this.busy = 0
    this.haste = 0
    this.shake = 0
    this.freeze = 0
    this.red = 0
    this.evade = 0
    this.veil = 0
    this.shieldTime = 0
    this.guard = -5
    this.safe = 1.36
    this.markTime = 0
    this.lastReturn = -1
    this.idle = 0
    this.activeFor = 0
    this.lastMove = 0
    this.hazardAt = 2.81
    this.hazardIndex = 0
    this.nextWave = 6.4
    this.remaining = r.boss ? 82 : 42
    this.anchor = point(pos)
    this.still = 0
    this.attr = attributes(save)
    save.spell = school(save)
    this.p = {
      id: 0,
      hero: true,
      x: pos.x,
      z: pos.z,
      a: pos.yaw,
      model: 'argent',
      height: 2.09,
      radius: 0.42,
      appear: 1,
      run: 0,
      stride: 0,
      pace: 0,
      max: this.attr.hp,
      hp: clamp(save.hp ?? this.attr.hp, this.attr.hp * 0.54, this.attr.hp),
      running: false,
      dash: 0,
      dashCd: 0,
      motion: null,
      hit: 0,
      death: 0,
      inv: 0,
      move: pos.yaw,
      streak: 0,
    }
    if (id === 6 || save.fails > 0) this.p.hp = this.attr.hp
    this.p.hp = Math.round(this.p.hp)
    this.startHP = this.p.hp
    this.gateLock = 1.12
    this.passage = null
    this.retreatAt = null
    if (id === 6)
      this.keeper = {
        id: -1,
        kind: 'keeper',
        model: 'rowan',
        height: 2.04,
        appear: 1,
        spawn: 0,
        hit: 0,
        death: 0,
        phase: 1,
        x: -3.36,
        z: -3.12,
        a: 0.68,
        cn: '罗温的旧影',
        en: 'Rowan’s Echo',
        tint: 0x80f0e4,
      }
    openHalls(this)
  }
  get atForge() {
    return this.won && !!this.keeper && distance(this.p, this.keeper) < 3.24
  }
  get moving() {
    return this.p.running || this.p.dash > 0
  }
  get grade() {
    return this.hits === 0 ? 3 : this.hits <= 2 ? 2 : 1
  }
  get resistance() {
    return resist(this)
  }
  get alive() {
    return this.en.filter(available)
  }
  get nearest() {
    return closestGate(this)
  }
  // The attacker owns the warning. A heavy or elite can be parried even
  // when there is no boss in the room.
  // A third automatic harvest should not steal a prepared two-shadow
  // counter. Stay inside an announced major strike to keep the pair. Walking
  // out or dashing frees the next pickup; this never changes the hit window.
  get brace() {
    if (this.p.dash > 0 || this.p.inv > 0 || this.marks.length !== 2 || this.failed || this.won || this.final)
      return null
    let soonest = null,
      remaining = 0
    for (const h of this.haz) {
      const left = h.len - h.age
      if (
        !h.major ||
        left < 0 ||
        left > finalBeat(h) + BRACE_LEAD ||
        !(h.owner?.hp > 0) ||
        !contains(h, this.p)
      )
        continue
      if (!soonest || left < remaining) {
        soonest = h
        remaining = left
      }
    }
    return soonest
  }
  get canVault() {
    return (
      !this.final &&
      this.boss &&
      available(this.boss) &&
      distance(this.p, this.boss) <= 6.4 &&
      hasSight(this.room, this.p, this.boss) &&
      this.p.dash <= 0 &&
      this.p.motion?.name !== 'vault'
    )
  }
  get near() {
    return this.targets(this.p)[0]
  }
  get bonus() {
    return this.save.fails >= 2 ? 0.8 : 1
  }
  peek() {
    return {
      room: this.room.id,
      from: this.from,
      hp: this.p.hp,
      x: this.p.x,
      z: this.p.z,
      time: this.time,
      clock: this.clock,
      won: this.won,
      wave: this.wave,
      marks: this.marks.length,
      failed: this.failed,
      doors: this.room.doors.map((g) => [g.to, passable(this, g)]),
      boss: this.boss?.hp,
      enemies: this.en.filter((e) => e.hp > 0).length,
      weapon: this.save.weapon,
      damage: this.stat.damage,
    }
  }
  refresh() {
    const prev = this.p.max
    this.attr = attributes(this.save)
    this.save.spell = school(this.save)
    this.p.max = this.attr.hp
    this.p.hp = this.failed ? 0 : clamp((this.p.hp * this.p.max) / prev, 1, this.p.max)
    if (this.p.max !== prev) this.veil = Math.min(this.veil, Math.floor(this.p.max * 0.6))
    this.startHP = clamp(Math.round((this.startHP * this.p.max) / prev), 1, this.p.max)
    if (!this.failed) this.save.hp = this.won ? this.p.hp : this.startHP
  }
  has(id) {
    return this.save.kit.some((a) => a?.id === id)
  }
  fx(type, p, opt = {}) {
    this.events({ type, x: p.x, z: p.z, at: this.clock, ...opt }, this)
  }
  later(delay, run) {
    if (delay <= 0) run()
    else this.scheduled.push({ when: this.time + delay, run, tag: this.strikeTag ?? this.save.weapon })
  }
  kick(shake, time) {
    this.shake = Math.max(this.shake, shake)
    this.freeze = Math.max(this.freeze, time)
  }
  pulse(p, tint, r, life = 0.41) {
    this.fx('pulse', p, { tint, r, life })
  }
  targets(p, r = Infinity) {
    return this.en
      .filter((e) => available(e) && distance(p, e) <= r + e.radius * 0.6 && hasSight(this.room, e, p))
      .sort((a, b) => distance(a, p) - distance(b, p))
  }
  start() {
    if (this.started || this.failed || this.won) return
    this.started = true
    this.save.attempt++
    this.fx('start', this.p, { id: this.room.id, attempt: this.save.attempt })
  }
  cancel(owner) {
    this.haz = this.haz.filter((h) => h.owner !== owner)
  }
  tell(h) {
    const mark = {
      id: ++this.seq,
      age: 0,
      a: 0,
      inner: 0,
      major: false,
      arc: TAU,
      width: 0,
      owner: null,
      ...h,
    }
    this.haz.push(mark)
    this.fx('tell', mark, { name: h.name, major: h.major, len: h.len, shape: h.shape, r: h.r, a: h.a })
    return mark
  }
  expose(e, life) {
    if (e.veil) {
      this.stat.breaks++
      this.fx('shatter', e, { tint: e.tint, r: 2.43 })
    }
    e.veil = false
    e.expose = life
  }
  resolve(h) {
    if (h.owner?.hp <= 0 || this.won || this.failed || this.final) return
    const p = this.p,
      e = h.owner
    const inside = contains(h, p),
      parry = inside && h.major && this.guard >= this.time
    const dodge = inside && p.inv > 0
    recordDodge(this, h, inside)
    if (
      e &&
      h.major &&
      e.veil &&
      (parry || dodge || (!inside && e.lockPoint && distance(e.lockPoint, p) > 1.02))
    )
      this.expose(e, parry ? 3.1 : 2.18)
    this.fx('impact', h, {
      shape: h.shape,
      r: h.r,
      width: h.width,
      a: h.a,
      arc: h.arc,
      inner: h.inner,
      name: h.name,
      major: h.major,
      sender: e?.id,
      tint: parry ? 0xffde7e : h.owner?.tint || 0xff5b34,
      shot: h.shot,
    })
    if (parry && e) {
      this.guard = -1
      this.counters++
      p.inv = 0.53
      p.reply = { kind: 'counter', at: this.time, a: heading(p, e) }
      if (e.boss && this.room.id === 4) earn(this)
      this.fx('counter', p, { boss: e.boss, to: point(e), tint: 0xffefb1 })
      this.pulse(p, 0xffe798, 4.24, 0.34)
      this.kick(0.165, 0.084)
      this.expose(e, 3.1)
      interrupt(this, e, 1.7)
      this.hit(e, 114, 'counter', 0xffebb2)
      if (this.save.contract === 1) this.heal(21)
      relicsOn(this, 'block', e)
      return
    } else if (inside) {
      if (dodge && this.evade <= 0) {
        this.evade = 0.42
        this.stat.evade++
        this.fx('evade', p, { a: p.move, tint: 0x74eaff })
      } else if (!dodge) this.hurt(h.strength, h.name)
    }
    if (h.name === 'briar' && !this.failed) {
      this.blades ??= []
      this.blades[h.bank] = this.clock
      for (const foe of this.alive)
        if (contains(h, foe)) {
          earn(this)
          this.hit(foe, 84, 'trap', 0xff9537)
          if (foe.hp > 0) interrupt(this, foe, foe.boss ? 0.67 : 1.28)
        }
    }
  }
  hit(e, amt, source = 'blade', tint = 0xffeca1, quiet = false) {
    if (e.hp <= 0 || this.won || this.failed || this.final || amt <= 0) return
    if (e.boss) {
      amt *= 1 - this.resistance
      if (e.veil) amt *= 0.25
      else if (e.expose > 0) amt *= 1.38
      if (this.save.contract === 1 && !this.counters) amt *= 0.46
      if (source === 'relic') {
        if (this.time >= (e.repeat || 0)) {
          e.repeat = this.time + 0.75
          e.book = 0
        }
        if (++e.book > 2) amt *= 0.47
      }
    }
    if (
      (e.boss || e.kind === 'elite') &&
      this.has(5) &&
      !this.en.some((z) => z !== e && available(z) && distance(z, e) < 4) &&
      (e.bonus || 0) < 2
    ) {
      e.bonus = (e.bonus || 0) + 1
      amt *= 1.6
    }
    const min = e.boss && this.room.id === 16 ? 1 : 0
    const dmg = Math.min(e.hp - min, Math.max(1, Math.round(amt * this.attr.atk * (e.brand > 0 ? 1.3 : 1))))
    e.hp -= dmg
    e.hit = quiet ? 0.061 : 0.142
    if (!quiet && !e.object) {
      const angle = heading(e, this.p) - e.a
      e.recoil = {
        at: this.time,
        side: Math.sin(angle),
        forward: Math.cos(angle),
        force: amt >= 42 ? 1 : 0.56,
      }
    }
    this.stat.damage[source] += dmg
    if (source !== 'trap' && source !== 'seal') this.stat.weapon[this.strikeTag ?? this.save.weapon] += dmg
    if (!quiet || dmg > 7 || e.hp === 0)
      this.fx('hit', e, { to: e.id, tint, amount: dmg, source, height: e.height, heavy: amt >= 42 })
    if (e.hp <= 0) {
      e.death = 0.001
      e.motion = null
      e.elevation = 0
      this.kills++
      this.cancel(e)
      recordFall(this, e, source)
      if (this.save.contract === 4) this.remaining += 2.46
      this.fx('death', e, { to: e.id, tint: e.tint, boss: e.boss, obj: e.object, r: e.radius })
      if (e.guard && this.resistance === 0) {
        this.expose(this.boss, 2.91)
        this.fx('unguarded', this.boss)
      }
      if (e.boss) {
        if (this.room.id === 14) {
          this.ashBonus = 4 * this.en.filter((o) => o.kind === 'pact' && o.hp > 0).length
          if (this.ashBonus) earn(this)
        }
        this.win()
      } else if (!e.object && this.room.id !== 2) this.heal(1)
    } else if (e.boss && e.hp === 1 && min === 1) {
      this.finishAt = this.clock
      this.final = true
      this.haz.length = 0
      this.scheduled.length = 0
      this.marks.length = 0
      e.motion = null
      e.elevation = 0
      e.veil = false
      for (const pos of eclipseShards(this.room, e, this.p)) this.remnants.push({ ...pos, id: ++this.seq })
      this.fx('finish', e, { tint: e.tint })
    } else if (e.boss) phaseChange(this, e)
  }
  shield(amt, time) {
    this.veil = Math.min(this.p.max * 0.6, Math.round(this.veil + amt))
    this.shieldTime = Math.max(this.shieldTime, time + this.attr.ward)
    this.fx('ward', this.p, { tint: 0x66d6fa, r: 1.27 })
  }
  heal(amt) {
    const p = this.p,
      prev = p.hp
    if (p.hp <= 0) return
    p.hp = Math.min(p.max, p.hp + Math.round(amt))
    this.stat.gain += p.hp - prev
    if (p.hp - prev > 1) this.fx('heal', p, { tint: 0x57facb, amount: p.hp - prev })
  }
  hurt(amt, name, force = false) {
    const p = this.p
    if (this.won || this.failed || this.final || (!force && (p.inv > 0 || this.safe > 0))) return
    amt = Math.round(amt * this.bonus)
    this.safe = 0.46
    if (this.veil > 0) {
      const lost = Math.min(amt, this.veil)
      this.veil -= lost
      amt -= lost
      this.fx('absorb', p, { tint: 0x9de7ff, amount: lost })
      if (!this.veil) {
        if (this.has(3)) this.cd[this.save.weapon] = Math.max(0, this.cd[this.save.weapon] - 0.5)
        relicsOn(this, 'break')
      }
    }
    const min = !force && this.room.id === 1 && this.wave === 1 ? 1 : 0
    const value = Math.min(amt, p.hp - min)
    if (value <= 0) return
    if (name === 'pipe') this.pipeBurn = true
    p.hp -= value
    p.hit = 0.27
    this.hits++
    this.red = 0.41
    this.stat.loss += value
    this.stat.last = { name, at: this.time, amt: value }
    this.kick(0.082, 0.039)
    this.fx('hurt', p, { tint: 0xff583f, amount: value, name })
    if (p.hp <= 0) {
      this.failed = true
      this.save.fails++
      this.save.hp = null
      this.haz.length = 0
      this.scheduled.length = 0
      this.p.death = 0.001
      this.fx('fail', p, { name })
    } else relicsOn(this, 'wound')
  }
  win() {
    if (this.won || this.failed || !this.boss || this.boss.hp > 0) return
    this.won = true
    this.final = false
    this.retreatAt = null
    this.haz.length = 0
    this.scheduled.length = 0
    this.queue.length = 0
    // An undefeated idol dissolves with its master. It awards no kill, trial,
    // healing, or extra time. Do this before the results and next-door preview.
    if (this.boss)
      for (const guard of this.en)
        if ((guard.guard || guard.kind === 'pact') && guard.hp > 0) {
          guard.hp = 0
          guard.death = 0.001
          this.fx('released', guard, { tint: guard.tint, r: guard.radius })
        }
    const s = this.save
    s.fails = 0
    const gain = s.ash
    settleTrial(this)
    s.ash += this.ashBonus
    this.prizes = grant(s, this.room)
    this.ash = s.ash - gain
    const id = this.room.id
    this.clearAt = this.clock
    this.gateLock = id === 16 ? 4.72 : 0.47
    this.heal(Math.ceil(this.p.max * (this.room.boss ? 0.63 : id === 6 ? 1 : 0.32)))
    s.hp = this.p.hp
    s.kills += this.kills
    s.mastery[s.weapon]++
    const result = this.record()
    s.records.push(result)
    s.records = s.records.slice(-20)
    if (id === 16) {
      s.winning.push(s.contract)
      s.best[s.contract] = Math.min(s.best[s.contract] || Infinity, Math.round(s.elapsed))
    }
    this.fx('victory', this.boss || this.p, { id, prizes: this.prizes, ash: this.ash, wonGame: id === 16 })
  }
  record() {
    const round = (v) => Math.round(v * 10) / 10
    return {
      room: this.room.id,
      weapon: this.save.weapon,
      arts: this.schoolMask,
      seconds: round(this.time),
      kills: this.kills,
      hits: this.hits,
      counters: this.counters,
      explosions: this.explosions,
      damage: { ...this.stat.damage },
      lost: this.stat.loss,
      grade: this.grade,
      won: this.won,
      vaults: this.stat.vaults,
      skills: this.stat.skills,
      cause: this.stat.last?.name || '',
      evades: this.stat.evade,
      missed: this.stat.miss,
      trial: this.trial && this.won,
      bonus: this.ashBonus,
      breaks: this.stat.breaks,
      turns: this.stat.turns.map((t) => t.at),
      byWeapon: [...this.stat.weapon],
    }
  }
  takeMark(e) {
    const p = this.p
    this.marks.push({ ...point(e), source: e.id, at: this.time })
    this.stat.marks++
    this.markTime = this.time + 0.19
    this.fx('mark', e, {
      to: point(p),
      id: e.id,
      n: this.marks.length,
      tint: this.marks.length === 3 ? 0xffcd72 : 0x9aeaff,
    })
    if (this.marks.length === 2) relicsOn(this, 'double', e)
  }
  harvest() {
    const p = this.p
    if (this.marks.length >= 3 || this.time < this.markTime || this.won || this.failed) return
    if (this.final) {
      for (let i = 0; i < this.remnants.length; i++) {
        const q = this.remnants[i]
        if (distance(p, q) < 1.74) {
          this.takeMark(q)
          this.remnants.splice(i, 1)
          break
        }
      }
      return
    }
    if (!this.moving && this.time - this.lastMove > 0.18) return
    if (this.brace) return
    for (const e of this.targets(p, 3.77)) {
      if ((e.nextMark || 0) > this.time) continue
      const used = this.marks.filter((x) => x.source === e.id).length
      if (
        !e.boss &&
        used &&
        this.en.some((z) => z !== e && available(z) && !this.marks.some((m) => m.source === z.id))
      )
        continue
      e.nextMark = this.time + (e.boss ? 0.69 : 1.23)
      this.takeMark(e)
      break
    }
  }
  release(manual = false) {
    const n = this.marks.length,
      p = this.p
    if (this.won || !n || this.failed) return false
    if (this.final) {
      if (n < 3) return false
      this.explosions++
      this.triples++
      this.daybreak = {
        start: this.clock,
        until: this.clock + 4.46,
        origin: point(p),
        target: point(this.boss),
        shards: this.marks.splice(0),
      }
      this.p.dash = 0
      this.p.streak = 0
      this.p.running = false
      this.p.a = heading(p, this.boss)
      this.p.motion = {
        name: ['spin', 'thrust', 'smite', 'seal'][this.save.weapon],
        start: this.time,
        dur: 1.02,
        wind: 0.276,
        tag: this.save.weapon,
        a: p.a,
        skill: true,
        turn: 0,
      }
      this.fx('release', p, { tint: 0xffe691, n: 3 })
      this.fx('dawn', p, { tint: 0xffd887 })
      this.fx('death', this.boss, { to: this.boss.id, tint: this.boss.tint, boss: true, r: 2 })
      this.boss.hp = 0
      this.boss.death = 0.001
      this.stat.damage.shadow++
      this.stat.weapon[this.save.weapon]++
      this.kills++
      this.kick(0.124, 0.058)
      this.win()
      return true
    }
    if (this.room.id === 1 && this.wave === 1 && !this.explosions && n < 3 && !manual) {
      this.earlyLift = true
      return false
    }
    const prepared = this.brace,
      points = this.marks.splice(0)
    this.lastReturn = this.time
    if (n === 3 || (n === 1 && this.has(8))) {
      this.explosions++
      this.burstKills = 0
      if (n === 3) this.triples++
      if (!vault(this, points, this.save.weapon)) {
        p.reply = { kind: 'burst', at: this.time, a: p.a }
        this.fx('release', p, { tint: weapons[this.save.weapon].tint, n })
        detonate(this, points, this.save.weapon)
      }
    } else {
      p.reply = { kind: 'guard', at: this.time, a: prepared?.owner ? heading(p, prepared.owner) : p.a }
      this.stat.guards++
      if (prepared && prepared.len - prepared.age <= finalBeat(prepared)) {
        this.guard = this.time + 0.34
        this.fx('armed', p, { tint: 0xffde96 })
      } else if (n === 2 && this.boss) {
        this.stat.miss++
        this.fx('early', p)
      }
      this.shield(this.p.max * n * 0.055, 2.47 - (this.has(4) ? 0.8 : 0))
      this.returnMark = n === 2 && this.has(1)
      relicsOn(this, 'guard')
    }
    return true
  }
  get closing() {
    return !!this.daybreak && this.clock < this.daybreak.until
  }
  command(key, value) {
    if (this.warp || this.passage || this.closing) return false
    if (key === 'weapon') {
      if (!swapWeapon(this.save, value)) return false
      this.save.spell = school(this.save)
      this.combo = 0
      this.queue = this.queue.filter((q) => q.key !== 'skill')
      this.fx('swap', this.p, { tag: value, tint: weapons[value].tint })
      return true
    }
    if (this.failed) return false
    if (key === 'enter') return this.walkGate(true)
    if (!['skill', 'dash', 'release', 'stop', 'normal'].includes(key)) return false
    this.start()
    if (key === 'release' || key === 'stop') return this.release(key === 'release')
    if (this.queue.some((q) => q.key === key)) return false
    if (key === 'skill' && (this.won || this.final || this.cd[this.save.weapon] > 0.205)) return false
    if (key === 'dash' && this.p.dashCd > 0.185) return false
    // Cover the current wind-up even on the third hammer swing. Tapping a
    // cooling art must never starve the automatic attack loop.
    const m = this.p.motion
    const buffer =
      key === 'skill'
        ? Math.max(0.225, m ? m.start + m.wind - this.time + 0.071 : 0)
        : key === 'dash'
          ? 0.19
          : 0.22
    this.queue.push({ key, value, expire: this.time + buffer })
    return true
  }
  stepQueue(x, z) {
    const p = this.p
    this.queue = this.queue.filter((q) => {
      if (q.expire < this.time) return false
      if (q.key === 'dash') {
        if (p.dashCd > 0) return true
        p.move = q.value != null ? q.value : x || z ? Math.atan2(x, z) : p.a
        p.dashUntil = this.time + 0.261
        p.dash = 0.195
        p.inv = Math.max(p.inv, 0.261)
        p.dashCd = this.save.contract === 3 ? 0.51 : 1.32 * this.attr.cdr
        this.stat.dash++
        this.fx('dash', p, { tint: 0xbdefff, a: p.move })
        return false
      }
      if (q.key === 'skill') return !special(this)
      if (q.key === 'normal') return !normal(this, true)
      return false
    })
  }
  walkGate(manual = false, dx = 0, dz = 0, dt = 0) {
    if (this.failed || this.final || this.warp || this.passage || this.gateLock > 0) return false
    // Fighting at the threshold must never abandon the encounter. The first
    // explicit press warns of a reset. Only another press at this door commits.
    if (!this.won && !manual && this.retreatAt == null) return false
    const gate = closestGate(this, manual || !this.won ? 2.32 : 1.36)
    if (!gate || !passable(this, gate)) {
      this.gateHold = 0
      this.retreatAt = null
      return false
    }
    if (!this.won) {
      if (this.retreatAt != null && this.clock - this.retreatAt > 2.6) this.retreatAt = null
      if (!manual) return false
      if (this.retreatAt == null) {
        this.retreatAt = this.clock
        return false
      }
      if (this.clock - this.retreatAt < 0.16) return false
      this.retreatAt = null
    } else if (!manual) {
      const headingOut = gate.dx * dx + gate.dz * dz
      this.gateHold = headingOut > 0.42 ? (this.gateHold || 0) + dt : 0
      if (this.gateHold < 0.097) return false
    }
    this.passage = gate
    this.fx('portal', gate, { to: gate.to, side: gate.side })
    return true
  }
  tick(dt, input = idle) {
    const p = this.p
    this.clock += dt
    this.red = Math.max(0, this.red - dt)
    this.shake *= Math.exp(-dt * 16)
    this.gateLock -= dt
    if (this.failed) {
      p.death += dt
      return
    }
    if (this.warp || this.passage) return
    if (this.freeze > 0) {
      this.freeze -= dt
      return
    }
    if (!this.started && (input.x || input.z)) this.start()
    if (!this.started && !this.won) return
    this.time += dt
    if (!this.won) {
      this.save.elapsed += dt
      this.remaining -= dt
    }
    this.auto -= dt
    this.haste -= dt
    this.safe -= dt
    this.evade -= dt
    this.shieldTime -= dt
    if (this.shieldTime <= 0 && this.veil) {
      this.veil = 0
      if (this.returnMark && this.marks.length < 3 && !this.final && !this.won) {
        this.returnMark = false
        this.takeMark(p)
      }
    }
    this.cd = this.cd.map((c) => Math.max(0, c - dt))
    p.inv -= dt
    p.hit = Math.max(0, p.hit - dt)
    p.dashCd = Math.max(0, p.dashCd - dt)
    if (p.motion && this.time - p.motion.start >= p.motion.dur) p.motion = null
    if (this.closing) input = idle
    const x = input.x || 0,
      z = input.z || 0,
      d = Math.hypot(x, z),
      len = Math.max(1, d)
    this.stepQueue(x, z)
    const wasMoving = p.running,
      beforeX = p.x,
      beforeZ = p.z,
      dashing = p.dash > 0
    p.running = d > 0.045
    const vaulting = p.motion?.name === 'vault' && this.time < p.motion.start + p.motion.wind
    p.elevation = 0
    if (vaulting) {
      const m = p.motion
      const t = clamp((this.time - m.start - 0.033) / (m.wind - 0.033), 0, 1)
      p.elevation = 4 * t * (1 - t) * [2.67, 2.73, 2.24, 2.49][m.tag]
      // Slide a little towards the target without taking the stick away.
      // Keep collision and other room mechanics on the fixed-step ground plane.
      const offset = t * t * (3 - 2 * t) * m.reach
      const travel = offset - (m.displaced || 0)
      m.displaced = offset
      if (p.dash <= 0) {
        p.x += Math.sin(m.a) * travel
        p.z += Math.cos(m.a) * travel
        clampWalk(this.room, p)
      }
    }
    if (p.dash > 0 || p.running) {
      const dash = p.dash > 0
      p.move = dash ? p.move : Math.atan2(x, z)
      p.a = p.motion && this.time - p.motion.start < p.motion.wind + 0.045 ? p.a : p.move
      const slow = this.room.id === 5 && Math.abs(p.x) > 2.08 && Math.abs(p.x) < 9 && !this.has(2)
      const speed = dash
        ? 22.47
        : (this.attr.speed * (vaulting ? 0.72 : 1) * (this.haste > 0 ? 1.35 : 1) * (slow ? 0.72 : 1) * d) /
          len
      const travel = speed * dt
      p.x += Math.sin(p.move) * travel
      p.z += Math.cos(p.move) * travel
      clampWalk(this.room, p)
      p.run += travel
      p.streak += travel
      this.stat.steps += travel
      this.lastMove = this.time
      p.dash = Math.max(0, p.dash - dt)
    } else if (wasMoving) {
      if (p.streak > 3.49 && !this.won) {
        relicsOn(this, 'dash')
        if (this.has(6) && p.streak > 7) {
          this.fx('frost', p, { r: 3.59, tint: 0x90eeff })
          for (const e of this.targets(p, 3.59)) e.slow = 1.8
        }
      }
      p.streak = 0
    }
    if (this.keeper && this.won) {
      const q = this.keeper,
        d = distance(p, q)
      if (d < 0.88) {
        const a = d > 0.001 ? heading(q, p) : p.move
        p.x = q.x + 0.88 * Math.sin(a)
        p.z = q.z + 0.88 * Math.cos(a)
      }
      if (d < 8) q.a = heading(q, p)
    }
    footfall(this, beforeX, beforeZ, dt, dashing || vaulting)
    if (this.walkGate(false, x, z, dt)) return
    for (let e of this.en) updateFoe(this, e, dt)
    this.en = this.en.filter((x) => x.death < 1.34 || x.boss)
    if (this.won) return
    crowd(this, dt)
    this.harvest()
    const due = this.scheduled.filter((q) => q.when <= this.time)
    this.scheduled = this.scheduled.filter((q) => q.when > this.time)
    for (const item of due)
      if (!this.won && !this.failed && !this.final) {
        this.strikeTag = item.tag
        try {
          item.run()
        } finally {
          this.strikeTag = null
        }
      }
    if (this.won || this.failed) return
    for (const h of [...this.haz]) {
      if (!this.haz.includes(h)) continue
      h.age += dt
      // Resolve the audible and visible invitation on the same fixed step.
      // One pair of simultaneous crossing cuts should not ring twice.
      if (
        h.major &&
        !h.heard &&
        h.len - h.age <= finalBeat(h) &&
        h.len - h.age >= 0.084 &&
        this.brace === h
      ) {
        h.heard = true
        if ((this.rungAt ?? -1) + 0.14 < this.time) {
          this.rungAt = this.time
          this.fx('riposteCue', p, { attack: h.name })
        }
      }
      if (h.age >= h.len) {
        this.haz.splice(this.haz.indexOf(h), 1)
        this.resolve(h)
        if (this.won || this.failed) return
      }
    }
    if (
      !this.final &&
      !this.queue.some((q) => q.key === 'skill') &&
      (p.running ||
        this.time - this.lastMove < 1.07 ||
        this.room.id !== 1 ||
        this.explosions > 0 ||
        this.wave > 1)
    )
      normal(this)
    roomMechanic(this, dt)
  }
}
