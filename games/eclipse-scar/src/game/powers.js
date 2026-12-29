import { earn } from './covenants.js'
import { weapons, school, grade } from './arsenal.js'
import { matches } from './relics.js'
import { at, distance, heading, clamp, delta, hasSight } from './dungeon.js'
import { interrupt, contains } from './foes.js'

const amber = 0xffc867,
  blue = 0x6ae1ff,
  rose = 0xff4841,
  star = 0xba95ff
const xy = (p) => ({ x: p.x, z: p.z })
const push = (p, e, value) => {
  if (e.boss || e.object || e.lock > 0) return
  const angle = heading(p, e)
  e.vx += Math.sin(angle) * value
  e.vz += Math.cos(angle) * value
}
const freeze = (s, e, duration) => {
  if (e.boss) {
    e.slow = Math.max(e.slow, duration * 1.22)
    return
  }
  if (e.object) return
  interrupt(s, e, duration * 0.44)
  e.cc = Math.max(e.cc, duration)
  s.fx('frost', e, { tint: blue, r: e.radius })
}
function burn(s, loc, n, r, power, type) {
  const o = xy(loc)
  s.fx('burn', o, { tint: rose, r, life: n * 0.395 })
  for (let i = 0; i < n; i++)
    s.later(0.1 + i * 0.395, () => {
      for (const e of s.targets(o, r)) s.hit(e, power, type, rose)
    })
}
function bolt(s, loc, n, dmg, type, tint) {
  let tail = loc
  for (const [i, e] of s.targets(loc, 10).slice(0, n).entries()) {
    const p = xy(tail)
    s.later(0.076 * i, () => {
      if (e.hp <= 0) return
      s.fx('arc', p, { to: xy(e), tint, r: 1.3 })
      s.hit(e, dmg * Math.max(0.57, 1 - i * 0.055), type, tint)
    })
    tail = e
  }
}
function rays(s, p, a, n, spread, reach, power, tint, limit = 2) {
  const used = new Map()
  for (let i = 0; i < n; i++) {
    const angle = a + (n === 1 ? 0 : i / (n - 1) - 0.5) * spread
    s.fx('bolt', p, { to: at(p, angle, reach), tint, r: 0.07, life: 0.23 })
    for (const e of s.targets(p, reach)) {
      const count = used.get(e) || 0
      if (count >= limit || !contains({ ...p, shape: 'line', a: angle, r: reach, width: 1.2 + e.radius }, e))
        continue
      used.set(e, count + 1)
      s.hit(e, power, 'relic', tint)
    }
  }
}
export function relicsOn(s, event, target = s.p, tag = s.save.weapon, schoolId = school(s.save, tag)) {
  if (s.final || s.failed || s.won) return
  const p = s.p
  for (const mod of s.attr.mods) {
    if (!matches(mod, event, schoolId) || (s.cool[mod.id] || 0) > s.time) continue
    const a = mod.id < 100 ? s.save.kit[mod.slot] : null
    const factor = a ? 1 + 0.055 * (a.tier - 1) + 0.1 * a.temper + 0.12 * a.asc : 1.36
    const power = 14 * factor,
      n = mod.n,
      tint = [amber, blue, star, blue, rose, amber, star, 0x73efbf, amber][mod.house]
    const foes = s.targets(p),
      best = foes.slice().sort((a, b) => b.max - a.max)[0]
    const anchor = target === p ? foes[0] || p : target
    // Rare effects have their own internal cooldown independent of a weapon swap.
    s.cool[mod.id] = s.time + (event === 'dash' ? 2.2 : 0.62)
    s.stat.procs++
    s.fx('proc', target, { id: mod.id, tint, power: mod.power })
    if (a && grade(a) === 5) {
      s.fx('echo', p, { tint: 0x69ffd9, r: 2.85 })
      if (best) s.hit(best, 12, 'relic', tint)
      s.heal(1)
    }
    switch (mod.power) {
      case 'ward':
        s.shield(n * factor, 2.6)
        break
      case 'haste':
        s.haste = Math.max(s.haste, n)
        break
      case 'refund':
        s.cd[tag] = Math.max(0, s.cd[tag] - n)
        break
      case 'leech':
        s.heal(n * factor)
        break
      case 'mark':
        if (anchor !== p) anchor.brand = Math.max(anchor.brand, n)
        break
      case 'burn':
        burn(s, anchor, n, 3.55, power * 0.57, 'relic')
        break
      case 'freeze':
        for (const e of foes) if (distance(p, e) <= 5.7) freeze(s, e, n)
        s.pulse(p, blue, 5, 0.43)
        break
      case 'cut':
        if (best) {
          s.fx('rend', best, { tint, r: 1.72, a: p.a })
          s.hit(best, power * n * 0.024, 'relic', tint)
        }
        break
      case 'pull':
      case 'nova': {
        const r = n / 22.5
        s.pulse(p, tint, r, 0.46)
        for (const e of s.targets(p, r)) {
          if (mod.power === 'nova') s.hit(e, power * 1.8, 'relic', tint)
          push(p, e, mod.power === 'nova' ? 10 : -clamp(distance(p, e) - 1, 0, r) * 7)
        }
        break
      }
      case 'echo': {
        const o = xy(anchor)
        for (let j = 1; j <= n; j++)
          s.later(j * 0.26, () => {
            s.fx('echo', o, { tint, r: 3.18 })
            for (const e of s.targets(o, 3.18)) s.hit(e, power * 0.82, 'relic', tint)
          })
        break
      }
      case 'orbit':
        s.fx('orbit', p, { r: 2.45, n, tint, life: 2.66 })
        for (let i = 0; i < n; i++)
          s.later((i * 2.66) / n, () => {
            for (const e of s.targets(p, 3.8)) s.hit(e, power * 0.56, 'relic', tint)
          })
        break
      case 'storm':
        bolt(s, p, n, power * 1.7, 'relic', tint)
        break
      case 'execute':
        for (const e of foes)
          if (e.hp / e.max <= n / 100) {
            s.fx('comet', e, { tint, r: 1.08 })
            s.hit(e, e.boss ? power * 3 : e.hp * 3, 'relic', tint)
          }
        break
      case 'twin':
        for (const e of foes.slice(-n)) {
          s.fx('bolt', p, { tint, to: xy(e), r: 0.19, life: 0.15 })
          s.hit(e, power * 1.61, 'relic', tint)
        }
        break
      case 'mirror':
        rays(s, p, p.a + Math.PI, n, 1.38, 7.7, power * 1.4, tint)
        break
      case 'shard':
        rays(s, p, p.a, n, 1.86, 6.14, power * 0.65, tint)
        break
      case 'rays':
        rays(s, p, p.a, n, 2.3, 8.9, power, tint)
        break
    }
  }
}

function animate(s, tag, move, dur, wind, extra = {}) {
  s.p.motion = { name: move, tag, a: s.p.a, start: s.time, dur, wind, ...extra }
  s.auto = dur + 0.02
  s.fx('swing', s.p, {
    tag,
    name: move,
    tint: weapons[tag].tint,
    a: s.p.a,
    wind,
    skill: !!extra.skill,
    turn: extra.turn,
  })
}
export function normal(s, manual = false) {
  if (s.auto > 0.001 || s.final || s.p.dash > 0 || s.won || s.failed) return false
  const p = s.p,
    tag = s.save.weapon,
    profile = weapons[tag]
  const range = profile.reach * s.attr.area
  const foes = s.targets(p, range),
    target = foes[0]
  if (!target && !manual) return false
  const a = target ? heading(p, target) : p.a
  p.a = a
  const turn = (s.time - s.last > 1.47 ? 0 : s.combo) % 3
  s.combo = turn + 1
  s.last = s.time
  const last = turn === 2,
    tint = profile.tint
  const duration = profile.pace * s.attr.pace * (last ? 1.16 : 1),
    wind = duration * (tag === 2 ? 0.5 : 0.36)
  animate(s, tag, ['slash', 'thrust', 'slam', 'cast'][tag], duration, wind, { turn, target: target?.id })
  const active = school(s.save)
  s.later(wind, () => {
    if (s.final) return
    s.fx('edge', p, { a, tag, turn, tint })
    const reach = range * (last && tag === 0 ? 1.57 : 1)
    const strength = profile.power * (last ? 1.59 : 1)
    let n = 0
    if (tag === 3) {
      const enemy = target?.hp > 0 ? target : s.targets(p, range)[0],
        to = enemy ? xy(enemy) : at(p, a, reach)
      s.fx('bolt', p, {
        to,
        tint,
        tag,
        turn,
        level: enemy ? enemy.height * 0.52 + (enemy.elevation || 0) : 1.1,
        r: last ? 0.244 : 0.163,
        life: 0.22,
      })
      if (enemy && hasSight(s.room, p, enemy)) {
        s.hit(enemy, strength, 'blade', tint)
        n++
        if (last) bolt(s, enemy, 3, strength * 0.35, 'blade', tint)
      }
    } else {
      const width = tag === 1 ? 1.48 : 0,
        arc = tag === 2 ? (last ? 5.78 : 2.13) : last ? 3.67 : 2.53
      s.fx(tag === 1 ? 'pike' : 'rend', p, {
        tag,
        tint,
        a,
        r: reach,
        arc,
        width,
        heavy: last,
        turn,
        life: tag === 2 ? 0.32 : 0.23,
      })
      for (const e of s.targets(p, reach + 0.57)) {
        const da = Math.abs(delta(a, heading(p, e)))
        const forward =
          tag === 1
            ? contains({ ...p, shape: 'line', r: reach + 1, width: width + e.radius * 1.8, a }, e)
            : da < arc * 0.5
        if (!forward && distance(p, e) > 1.07) continue
        const mod = tag === 1 && distance(p, e) > 3.5 ? 1.25 : 1
        s.hit(e, strength * mod, 'blade', tint)
        n++
        if (tag === 2) push(p, e, last ? 7.85 : 2)
      }
    }
    if (n) {
      s.stat.combo++
      if (last || tag === 2) s.kick(0.052, 0.021)
      if (last || turn === 0) relicsOn(s, last ? 'third' : 'first', target || p, tag, active)
    }
  })
  return true
}
export function special(s) {
  const p = s.p,
    tag = s.save.weapon,
    profile = weapons[tag],
    g = s.save.glyph[tag],
    id = school(s.save)
  // A deliberate cast may cancel recovery, never the active strike. Leave
  // two simulation steps after impact so the blade and its contact agree.
  const link = p.motion && s.time - p.motion.start >= p.motion.wind + 0.026
  if (s.final || s.won || s.failed || s.cd[tag] > 0.001 || (s.auto > 0.085 && !link) || p.dash > 0)
    return false
  const { area, cdr } = s.attr,
    foes = s.targets(p),
    target = foes[0],
    tint = profile.tint
  if (target) p.a = heading(p, target)
  const a = p.a,
    wind = [0.156, 0.215, 0.36, 0.29][tag]
  const o = xy(p),
    loc = target && distance(p, target) < 10 ? xy(target) : at(p, a, 5.18)
  s.cd[tag] = profile.cd * cdr
  s.combo = 0
  s.stat.skills++
  s.save.count[tag]++
  s.schoolMask |= 1 << tag
  if (s.room.id === 16 && s.schoolMask === 15) earn(s)
  animate(s, tag, ['spin', 'lance', 'smite', 'seal'][tag], wind + 0.41, wind, {
    g,
    skill: true,
    target: target?.id,
    loc,
  })
  s.fx('cast', p, { tint, a, tag, g })
  s.later(wind, () => {
    if (s.final) return
    s.fx('edge', p, { a, tag, tint, skill: true })
    if (tag === 0) {
      const hollow = s.has(7),
        r = area * (hollow ? 6.7 : 5.15)
      const sweep = (scale = 1) => {
        s.fx('nova', p, {
          a,
          r,
          tint,
          art: 0,
          hand: scale === 1 ? 1 : -1,
          life: 0.487,
          inner: hollow ? 2.64 : 0,
        })
        let n = 0
        for (const e of s.targets(p, r)) {
          if (hollow && distance(p, e) < 2.64) continue
          s.hit(e, (hollow ? 118 : 75) * scale, 'skill', tint)
          push(p, e, 6.2)
          n++
        }
        if (n && scale === 1) {
          s.shield(9, 2.6)
          if (g === 0 && n >= 2) s.heal(Math.min(19, n * 5))
          s.kick(0.1, 0.034)
        }
      }
      sweep()
      if (g === 1) s.later(0.428, () => sweep(0.68))
      if (g === 2) {
        s.fx('orbit', p, { r: 5.45, life: 0.97, tint, n: 11 })
        s.later(0.19, () => {
          for (const e of s.targets(p, 7.93)) s.hit(e, 32, 'skill', tint)
        })
      }
    } else if (tag === 1) {
      let used = new Set()
      for (const offset of g === 1 ? [0, -0.47, 0.47] : [0]) {
        const angle = a + offset,
          reach = 14.25 * area,
          w = 2.41 * area
        s.fx('pike', o, { a: angle, r: reach, tint, art: 1, heavy: true, life: 0.634, width: w })
        for (const e of s.targets(o, reach)) {
          if (used.has(e) || !contains({ ...o, a: angle, shape: 'line', width: w + e.radius, r: reach }, e))
            continue
          used.add(e)
          const far = distance(o, e) >= 4.25
          s.hit(e, (far ? 122 : 82) * (offset ? 0.87 : 1), 'skill', tint)
          if (g === 0) freeze(s, e, 1.94)
          if (g === 2 && far) {
            const spot = xy(e)
            s.later(0.33, () => {
              s.fx('comet', spot, { tint, r: 2.56 })
              for (const n of s.targets(spot, 2.56)) s.hit(n, 49, 'skill', tint)
            })
          }
        }
      }
      if (used.size) s.kick(0.078, 0.039)
    } else if (tag === 2) {
      const pos = g === 2 ? loc : at(p, a, 2.08),
        r = 4.19 * area
      const impact = (scale) => {
        s.fx('comet', pos, { tint, r, life: 0.42 })
        s.fx('nova', pos, { tint, r, art: 2, life: 0.541 })
        let n = 0
        for (const e of s.targets(pos, r)) {
          if (scale === 1) {
            if (e.boss && e.veil) s.expose(e, 2.27)
            const winding = s.haz.some((h) => h.owner === e && h.major && h.len - h.age > 0.055)
            if (!e.boss || (winding && s.time >= (e.knellUntil || 0))) {
              interrupt(s, e, e.boss ? 0.68 : 1.73)
              if (e.boss) {
                e.knellUntil = s.time + 8.7
                s.fx('stun', e, { tint: e.tint })
              }
            }
            push(pos, e, 12)
          }
          s.hit(e, 119 * scale, 'skill', tint)
          n++
        }
        if (n && scale === 1) {
          if (g === 0) s.shield(25, 3.71)
          s.kick(0.17, 0.064)
        }
      }
      impact(1)
      if (g === 1) for (const t of [0.39, 0.8]) s.later(t, () => impact(0.335))
    } else {
      const r = (g === 0 ? 6.8 : 5.34) * area,
        span = g === 0 ? 2.27 : 1.45
      s.fx('well', loc, { tint, r, art: 3, life: span })
      for (let t = 0; t < span; t += 0.15)
        s.later(t, () => {
          for (const e of s.targets(loc, r)) {
            push(loc, e, -Math.min(12, 6 * distance(loc, e)))
            s.hit(e, 3.67, 'skill', tint, true)
          }
        })
      s.later(span, () => {
        s.fx('nova', loc, { r, tint, life: 0.41 })
        s.kick(0.091, 0.036)
        for (const e of s.targets(loc, r)) s.hit(e, 63, 'skill', tint)
        if (g === 1) burn(s, loc, 5, 3.66, 10, 'skill')
        if (g === 2) bolt(s, loc, 6, 39, 'skill', 0x97dcff)
      })
    }
    relicsOn(s, 'cast', target || p, tag, id)
    relicsOn(s, 'skill', target || p, tag, id)
  })
  return true
}

// A running three-mark return can carry the player above a ground swing.
// Anchor rewind damage to the collected shadows, never to a newly selected item.
export function vault(s, points, tag) {
  if (points.length !== 3 || !s.canVault) return false
  const p = s.p,
    foe = s.boss,
    a = heading(p, foe),
    tint = 0x89caff
  const wind = [0.542, 0.532, 0.636, 0.584][tag]
  const reach = Math.min(2.28, Math.max(0, distance(p, foe) - foe.radius - 0.927))
  p.a = a
  p.motion = { name: 'vault', tag, start: s.time, dur: wind + 0.286, wind, reach, a, turn: 0 }
  p.inv = Math.max(p.inv, wind - 0.096)
  s.auto = wind + 0.114
  s.stat.vaults++
  s.fx('vault', p, { a, wind, tag, tint })
  s.later(wind, () => {
    s.fx('plunge', p, { a, tag, tint, r: tag === 2 ? 4.4 : 3.77 })
    s.kick(tag === 2 ? 0.176 : 0.139, tag === 2 ? 0.062 : 0.048)
    detonate(s, points, tag)
  })
  return true
}

export function detonate(s, points, tag) {
  const { p } = s,
    first = points.length === 1
  const tint = weapons[tag].tint
  const list = points.slice()
  if (!s.has(9)) list.reverse()
  const start = [xy(p), ...list.map(xy)]
  s.fx('reeve', p, { nodes: start, tint, life: 0.69 })
  const struck = new Map()
  for (const [i, spot] of list.entries()) {
    s.later(0.088 * i, () => {
      const r = s.attr.area * (tag === 2 ? 4.4 : 3.77)
      s.fx('echo', spot, { r, tint, life: 0.46 })
      const prev = start[i],
        d = distance(prev, spot),
        a = heading(prev, spot)
      for (const e of s.targets(p)) {
        const line = tag === 1 || (s.has(0) && i === 2)
        const along = line && contains({ ...prev, shape: 'line', a, width: 2.57, r: d + 4.5 }, e)
        if (!along && distance(e, spot) > r && e.id !== spot.source) continue
        const n = struck.get(e) || 0
        struck.set(e, n + 1)
        const dmg = (n === 0 ? 49 : 33) * (first ? 0.79 : 1) * (s.has(9) && i === 0 ? 1.54 : 1)
        if (tag === 2 && !e.boss) freeze(s, e, 0.61)
        if (tag === 3) push(spot, e, -16)
        s.hit(e, dmg, 'shadow', tint)
      }
      if (i === list.length - 1) {
        if (tag === 0) s.shield(6, 2.3)
        if (tag === 3) bolt(s, spot, 3, 18, 'shadow', tint)
        if (struck.size) s.kick(0.133, 0.054)
        if (i === 2 && s.has(4))
          s.later(0.34, () => {
            s.fx('echo', spot, { r, tint })
            for (let e of s.targets(spot, r)) s.hit(e, 32, 'shadow', tint)
          })
      }
    })
  }
  if (!first) relicsOn(s, 'full', p, tag)
}
