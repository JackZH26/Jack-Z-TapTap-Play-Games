import {
  CONFIG,
  ATTACK_TYPES,
  field,
  clone,
  traits,
  traitOf,
  random,
  clamp,
  isRanged,
  attackRange,
  REAR_GAP,
} from './rules.js'

import { createEnemies } from './campaign.js'

import { battleBonus } from './spin.js'

export const TICK_SECONDS = 0.1

export const alive = (u) => u.hp > 0

export const channel = (u) => ATTACK_TYPES[u.attack][0]

export { isRanged }

export function cells(u, col = u.col, row = u.row) {
  const radius = u.boss ? 1 : 0,
    a = []
  for (let y = -radius; y <= radius; y++) {
    for (let x = -radius; x <= radius; x++) {
      a.push([col + x, row + y])
    }
  }
  return a
}

export function distance(a, b) {
  return Math.max(
    0,
    Math.max(Math.abs(a.col - b.col), Math.abs(a.row - b.row)) - (a.boss ? 1 : 0) - (b.boss ? 1 : 0),
  )
}

export function occupied(units, ignore = -1) {
  const set = new Set()
  for (const u of units) {
    if (alive(u) && u.id !== ignore) {
      for (const [c, r] of cells(u)) {
        set.add(10 * r + c)
      }
    }
  }
  return set
}

export function canPlace(u, col, row, occ) {
  return cells(u, col, row).every(([c, r]) => c >= 0 && c < 10 && r >= 0 && r < 16 && !occ.has(10 * r + c))
}

function spawnBatch(b, events) {
  const available = 18 - b.units.filter((u) => 2 === u.team && alive(u)).length
  if (!b.reserve.length || available < 4) {
    return
  }
  const occ = occupied(b.units)
  let added = 0
  while (b.reserve.length && added < available) {
    const u = b.reserve[0]
    let found = null
    const rows = u.boss ? [5, 4, 3] : isRanged(u) ? [2, 1, 0, 3, 4, 5, 6] : [5, 6, 4, 3, 2, 1, 0]
    for (const r of rows) {
      for (const c of [4, 6, 2, 8, 0, 5, 3, 7, 1, 9]) {
        if (canPlace(u, c, r, occ)) {
          found = [c, r]
          break
        }
      }
      if (found) {
        break
      }
    }
    if (!found) {
      break
    }
    b.reserve.shift()
    ;[u.col, u.row] = found
    u.cooldown = 4 + (added % 4)
    u.shield = 0
    u.attacks = 0
    b.units.push(u)
    for (const [c, r] of cells(u)) {
      occ.add(10 * r + c)
    }
    added++
  }
  if (added) {
    b.batch++
    events.push({
      kind: 'batch',
      batch: b.batch,
      count: added,
    })
  }
}

export function prepareBattle(s, spec) {
  const bonus = battleBonus(s.event?.id)
  const traitLevels = Object.fromEntries(traits(s).map((t) => [t.id, t.tier]))
  const units = field(s).map((u) => ({
    ...clone(u),
    col: u.formation.col,
    row: u.formation.row,
    cooldown: 1,
    shield: 0,
    attacks: 0,
  }))
  const front = [...new Set(units.map((u) => u.row))].sort((a, b) => a - b).slice(0, 2)
  for (const u of units) {
    const missing = u.maxHp - u.hp
    u.hp = Math.min(u.maxHp, u.hp + u.maxHp * bonus.heal)
    const overflow = Math.min(bonus.overflow, Math.max(0, u.maxHp * bonus.heal - missing) / u.maxHp)
    const role = traitOf(u.type)?.id
    u.shield =
      u.maxHp *
      Math.min(
        0.35,
        bonus.shield +
          overflow +
          (front.includes(u.row) ? bonus.frontShield : 0) +
          ('guard' === role ? [0, 0.1, 0.18][traitLevels.guard] : 0),
      )
  }
  const battle = {
    tick: 0,
    waveId: s.event?.waveId,
    spec,
    bonus,
    traitLevels,
    units,
    reserve: createEnemies(s, spec),
    pending: [],
    batch: 0,
    lastDamageTick: 0,
    damage: 0,
  }
  spawnBatch(battle, [])
  for (let n = 0; n < bonus.advance; n++) {
    const allies = units.filter((u) => 1 === u.team),
      occ = occupied(battle.units.filter((u) => 2 === u.team))
    if (allies.every((u) => canPlace(u, u.col, u.row - 1, occ))) {
      for (const u of allies) {
        u.row--
      }
    }
  }
  return battle
}

function targetFor(b, u) {
  const healing = 7 === channel(u)
  const list = b.units.filter(
    (t) => alive(t) && (healing ? t.team === u.team && t.hp < t.maxHp : t.team !== u.team),
  )
  list.sort((a, c) => {
    const da = distance(u, a),
      dc = distance(u, c)
    return healing
      ? (da <= attackRange(u) ? 0 : 1) - (dc <= attackRange(u) ? 0 : 1) ||
          a.hp / a.maxHp - c.hp / c.maxHp ||
          da - dc
      : da - dc || a.row - c.row || a.id - c.id
  })
  return list[0] || null
}

function nextStep(
  b,
  u,
  target,
  goal = (col, row) =>
    distance(
      {
        ...u,
        col,
        row,
      },
      target,
    ) <= attackRange(u),
  allowed = () => !0,
) {
  const occ = occupied(b.units, u.id),
    origin = 10 * u.row + u.col,
    queue = [[u.col, u.row, null]],
    seen = new Set([origin])
  for (let i = 0; i < queue.length && i < 160; i++) {
    const [col, row, first] = queue[i]
    if (first && goal(col, row)) {
      return first
    }
    const dy = Math.sign(target.row - row),
      dx = Math.sign(target.col - col)
    const deltas = [
      [dx, dy],
      [0, dy],
      [dx, 0],
      [1, 0],
      [-1, 0],
      [0, -1],
      [0, 1],
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ]
    for (const [dc, dr] of deltas) {
      if (!dc && !dr) {
        continue
      }
      const c = col + dc,
        r = row + dr,
        k = 10 * r + c
      if (!seen.has(k) && canPlace(u, c, r, occ) && allowed(c, r)) {
        seen.add(k)
        queue.push([c, r, first || [c, r]])
      }
    }
  }
  return null
}

function rearRow(b, u) {
  if (!isRanged(u)) {
    return null
  }
  const front = b.units.filter((v) => alive(v) && v.team === u.team && !isRanged(v))
  return front.length
    ? clamp(
        1 === u.team
          ? Math.min(...front.map((v) => v.row)) + REAR_GAP
          : Math.max(...front.map((v) => v.row)) - REAR_GAP,
        u.boss ? 1 : 0,
        u.boss ? 14 : 15,
      )
    : null
}

function moveUnit(u, next, events) {
  const from = [u.col, u.row]
  ;[u.col, u.row] = next
  events.push({
    kind: 'move',
    id: u.id,
    from,
    to: next,
  })
  u.cooldown = u.boss ? 4 : 2
}

function launch(s, b, u, t, events) {
  const ch = channel(u),
    healing = 7 === ch,
    area = 1 === ATTACK_TYPES[u.attack][2]
  const targets = area
    ? b.units.filter(
        (v) =>
          alive(v) &&
          (healing ? v.team === u.team : v.team !== u.team) &&
          cells(v).some(([c, r]) => Math.abs(c - t.col) <= 1 && Math.abs(r - t.row) <= 1),
      )
    : [t]
  const role = traitOf(u.type)?.id,
    tier = b.traitLevels[role] || 0
  let traitBonus = 0
  if (1 === u.team) {
    'assault' === role && u.attacks < 3 && (traitBonus = [0, 0.12, 0.24][tier])
    ;('archer' !== role && 'element' !== role) || (traitBonus = [0, 0.08, 0.16][tier])
    'heal' === role && (traitBonus = tier ? 0.15 : 0)
  }
  const extra = 1 === u.team ? traitBonus + b.bonus.damage + (u.attacks < 3 ? b.bonus.first : 0) : 0
  const critical = !healing && 100 * random(s, 'battleRng') < Math.min(65, u.stats[3])
  const hits = []
  for (const v of targets) {
    let amount = healing ? u.stats[0] : Math.max(0, u.stats[0] - v.stats[8 + ch])
    let blocked = !1
    if (
      !healing &&
      ch < 4 &&
      (100 * random(s, 'battleRng') < Math.min(35, v.stats[5]) ||
        100 * random(s, 'battleRng') < Math.min(35, v.stats[6]))
    ) {
      amount = 0
      blocked = !0
    }
    amount *= CONFIG.stars.outputMultiplier[u.star || 0] * (1 + extra) * (critical ? 2 : 1)
    if (!healing && 2 === u.team) {
      const balance = CONFIG.comfortPrototype
      amount = Math.min(
        amount * balance.enemyOutgoingDamageScale,
        v.maxHp * balance.maxHitFractionOfFriendlyMaxHp[u.boss ? 'boss' : u.elite ? 'elite' : 'normal'],
      )
    }
    hits.push({
      id: v.id,
      amount: Math.max(0, Math.floor(amount)),
      heal: healing,
      critical,
      blocked,
    })
  }
  const delay = healing ? 3 : isRanged(u) ? Math.max(2, Math.min(6, Math.ceil(1.2 * distance(u, t)))) : 2
  b.pending.push({
    at: b.tick + delay,
    attacker: u.id,
    hits,
    channel: ch,
    area,
    from: [u.col, u.row],
    to: [t.col, t.row],
  })
  events.push({
    kind: 'attack',
    id: u.id,
    target: t.id,
    from: [u.col, u.row],
    to: [t.col, t.row],
    channel: ch,
    area,
    duration: 0.1 * delay,
    team: u.team,
    boss: u.boss,
  })
  u.attacks++
  const double = 100 * random(s, 'battleRng') < Math.min(35, u.stats[4])
  u.cooldown = double ? 3 : Math.max(5, 10 - Math.floor(Math.min(1000, u.stats[2]) / 250))
}

export function stepBattle(s) {
  const b = s.battle
  if ('battle' !== s.status || !b) {
    return []
  }
  const events = []
  b.tick++
  for (const hit of b.pending.filter((p) => p.at <= b.tick)) {
    for (const h of hit.hits) {
      const target = b.units.find((u) => u.id === h.id)
      if (target && alive(target)) {
        if (h.heal) {
          const amount = Math.min(target.maxHp - target.hp, h.amount)
          target.hp += amount
          amount &&
            events.push({
              kind: 'heal',
              id: target.id,
              amount,
              col: target.col,
              row: target.row,
            })
        } else {
          const absorb = Math.min(target.shield, h.amount)
          target.shield -= absorb
          target.hp = Math.max(0, target.hp - (h.amount - absorb))
          if (h.amount) {
            b.lastDamageTick = b.tick
            b.damage += h.amount
          }
          events.push({
            kind: 'hit',
            id: target.id,
            amount: h.amount,
            critical: h.critical,
            blocked: h.blocked,
            col: target.col,
            row: target.row,
            channel: hit.channel,
          })
          if (!alive(target)) {
            events.push({
              kind: 'death',
              id: target.id,
              team: target.team,
              col: target.col,
              row: target.row,
              boss: target.boss,
            })
            if (2 === target.team) {
              s.kills++
              s.score += target.boss ? 500 : 5
            }
          }
        }
      }
    }
  }
  b.pending = b.pending.filter((p) => p.at > b.tick)
  if (!b.units.some((u) => 1 === u.team && alive(u))) {
    s.status = 'defeat'
    s.failures++
    return [
      ...events,
      {
        kind: 'defeat',
      },
    ]
  }
  if (!b.units.some((u) => 2 === u.team && alive(u)) && !b.reserve.length) {
    s.status = 'won'
    return [
      ...events,
      {
        kind: 'wave-clear',
      },
    ]
  }
  b.tick % 10 === 0 && spawnBatch(b, events)
  for (const u of [...b.units].filter(alive).sort((a, c) => c.stats[2] - a.stats[2] || a.id - c.id)) {
    if (--u.cooldown > 0) {
      continue
    }
    let target = targetFor(b, u)
    target ||
      7 !== channel(u) ||
      (target = b.units
        .filter((t) => alive(t) && t.team === u.team && channel(t) < 3)
        .sort((a, c) => a.row - c.row)[0])
    const rear = rearRow(b, u),
      inRear = (col, row) => null === rear || (1 === u.team ? row >= rear : row <= rear)
    const retreat = !inRear(u.col, u.row),
      inReach = (col, row) =>
        !target ||
        distance(
          {
            ...u,
            col,
            row,
          },
          target,
        ) <= attackRange(u)
    if (null !== rear && u.row !== rear && (retreat || inReach(u.col, u.row))) {
      const next = nextStep(
        b,
        u,
        {
          col: u.col,
          row: rear,
        },
        (col, row) => row === rear,
        (col, row) => retreat || (inRear(col, row) && inReach(col, row)),
      )
      if (next) {
        moveUnit(u, next, events)
        continue
      }
    }
    if (target) {
      if (distance(u, target) <= attackRange(u)) {
        7 !== channel(u) || target.hp < target.maxHp ? launch(s, b, u, target, events) : (u.cooldown = 3)
      } else {
        const next = nextStep(b, u, target, void 0, inRear)
        next ? moveUnit(u, next, events) : (u.cooldown = 2)
      }
    } else {
      u.cooldown = 2
    }
  }
  if (b.tick >= 1800 || b.tick - b.lastDamageTick >= 250) {
    s.status = 'defeat'
    s.failures++
    events.push({
      kind: 'defeat',
      reason: '调整阵型或伤害类型，再试一次',
    })
  }
  return events
}
