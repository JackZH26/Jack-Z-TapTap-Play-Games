import { TEMPLATES, ATTACK_TYPES, MAPS, BOSS_SPAWNS, SPECIAL_SPAWNS } from './data.js'

export const RULES = 'jelly-war-1/pc105-tables/rea010'

export const MAX_ARMY = 70,
  MAX_UNITS = 400

export const templates = new Map(TEMPLATES.map((t) => [t.original_id, t]))

export const DIFFICULTIES = ['极难', '困难', '普通', '简单', '极易']

export const CHAPTERS = ['汽泡果园', '奶冻遗迹', '焦糖沙海', '冷凝晶洞', '熔糖王庭']

export const CHANNELS = ['斩击', '穿刺', '打击', '箭矢', '火', '雷', '冰', '治疗']

export const STAT_NAMES = ['str', 'life', 'dex', 'critical', 'double_attack', 'block', 'parry', 'iq']

const DEF_NAMES = [
  'slash',
  'pierce',
  'blow',
  'arrow',
  'fire',
  'thunder',
  'ice',
  'channel7',
  'channel8',
  'channel9',
]

const XP = [0.6, 0.8, 1, 1.5, 2],
  GOLD = [0.3, 0.5, 1, 2, 2.5]

const f = Math.fround

const clamp = (n, a, b) => Math.max(a, Math.min(b, n))

const key = (c, r) => 10 * r + c

export const boss = (u) => u.type >= 66

export const price = (u) => templates.get(u.type).base_price * (u.level + 1) + 20000 * Math.floor(u.level / 20)

export const threshold = (u) => 1000 * (u.level + 1) * templates.get(u.type).xp_requirement_factor

export const channel = (u) => ATTACK_TYPES[u.attack][0]

export const splash = (u) => 1 === ATTACK_TYPES[u.attack][2]

export const alive = (u) => !1 !== u.alive

export const army = (s) => s.units.filter((u) => alive(u) && 1 === u.team)

export const enemies = (s) => s.units.filter((u) => alive(u) && 2 === u.team)

export const segment = (s) => Math.min(9, Math.floor(s.frontier / 160))

export const progress = (s) => 1600 * s.chapter + s.frontier

export function random(s) {
  s.rng = (Math.imul(s.rng, 214013) + 2531011) >>> 0
  return (((s.rng >>> 16) & 32767) % 10000) / 10000
}

export function levelUp(s, u, events = []) {
  if (boss(u)) {
    return !1
  }
  u.xp = 0
  if (++u.level > 200) {
    u.level = 200
    return !1
  }
  const t = templates.get(u.type)
  if (50 === u.level) {
    const mode = ATTACK_TYPES[u.attack][3]
    if (1 === mode) {
      u.range = 3
    } else if (2 === mode) {
      if (100 * random(s) < 50) {
        u.attack++
        u.promotion = 'area'
      } else {
        u.range = 3
        u.promotion = 'range'
      }
    }
    mode &&
      events.push({
        kind: 'promotion',
        id: u.id,
        area: splash(u),
      })
  }
  const g = u.level < 30 ? t.growth_1_29 : u.level < 60 ? t.growth_30_59 : t.growth_60_200
  for (let i = 0; i < u.stats.length; i++) {
    u.stats[i] = f(u.stats[i] + g * u.growth[i] * (i >= 8 ? 4 : 1))
  }
  u.hp = u.stats[1]
  events.push({
    kind: 'level',
    id: u.id,
    level: u.level,
  })
  return !0
}

export function makeUnit(s, type, col, row, team = 2, level = 0, quality = null) {
  const t = templates.get(type)
  if (!t) {
    throw new Error('Unknown template')
  }
  const used = new Set(s.units.filter(alive).map((u) => u.slot))
  let slot = 0
  while (used.has(slot)) {
    slot++
  }
  if (slot >= 400) {
    return null
  }
  const u = {
    id: ++s.nextId,
    slot,
    type,
    col,
    row,
    team,
    level: 0,
    xp: 0,
    hp: 0,
    attack: t.attack_type,
    range: t.range,
    stats: [],
    growth: [],
    promotion: '',
    alive: !0,
  }
  const q = () => (null === quality ? 1 + 0.3 * random(s) : quality)
  for (const name of STAT_NAMES) {
    u.stats.push(f(t[name + '_base'] * q()))
    u.growth.push(f(t[name + '_growth'] * q()))
  }
  for (const name of DEF_NAMES) {
    u.stats.push(f(t['def_' + name] * q()))
    u.growth.push(f(t['def_' + name + '_growth'] * q()))
  }
  u.hp = u.stats[1]
  for (let i = 0; i < level && !boss(u); i++) {
    levelUp(s, u)
  }
  s.units.push(u)
  s.discovered.includes(type) || s.discovered.push(type)
  return u
}

export function occupiedCells(u, dc = 0, dr = 0) {
  const radius = boss(u) ? 1 : 0,
    cells = []
  for (let r = -radius; r <= radius; r++) {
    for (let c = -radius; c <= radius; c++) {
      cells.push([u.col + dc + c, u.row + dr + r])
    }
  }
  return cells
}

export function occupancy(s) {
  const map = new Map()
  for (const u of s.units) {
    if (alive(u)) {
      for (const [c, r] of occupiedCells(u)) {
        map.set(key(c, r), u)
      }
    }
  }
  return map
}

export function canPlace(u, dc, dr, map, ignored = new Set([u.id])) {
  return occupiedCells(u, dc, dr).every(
    ([c, r]) =>
      c >= 0 && c < 10 && r >= 0 && r < 1600 && (!map.has(key(c, r)) || ignored.has(map.get(key(c, r)).id)),
  )
}

export function loadPage(s, page) {
  if (page < 0 || page >= 100 || s.pages.includes(page)) {
    return
  }
  const records = MAPS[s.chapter].filter((r) => Math.floor(r[1] / 16) === page && (0 === s.chapter || 1 !== r[4]))
  if (!(s.units.filter(alive).length + records.length > 400)) {
    for (const [c, r, type, lv, team] of records) {
      makeUnit(s, type, c, r, team, lv)
    }
    s.pages.push(page)
  }
}

export function createRun(seed = 11035, difficulty = 2) {
  const s = {
    version: 1,
    rules: RULES,
    rng: seed >>> 0,
    seed: seed >>> 0,
    difficulty: clamp(Math.trunc(difficulty), 0, 4),
    chapter: 0,
    turn: 0,
    gold: 0,
    kills: 0,
    recruits: 0,
    losses: 0,
    nextId: 0,
    frontier: 1,
    units: [],
    pages: [],
    discovered: [],
    bossPhase: 0,
    reinforcementCount: 0,
    status: 'playing',
    completed: [],
    score: 0,
    checkpoint: null,
    groupSlots: Array.from(
      {
        length: 10,
      },
      () => [],
    ),
  }
  loadPage(s, 0)
  loadPage(s, 1)
  markCheckpoint(s)
  return s
}

function advanceFrontier(s, events) {
  const friends = army(s)
  if (!friends.length) {
    s.status = 'defeat'
    return !1
  }
  const rear = Math.min(1580, ...friends.map((u) => u.row))
  const advanced = rear > s.frontier
  if (advanced) {
    s.frontier = rear
    for (const u of friends) {
      u.hp = f(Math.min(u.stats[1], u.hp + 0.1 * u.stats[1]))
    }
    for (const u of enemies(s)) {
      u.row < rear - 2 && !boss(u) && (u.alive = !1)
    }
    events.push({
      kind: 'supply',
      row: rear,
    })
  }
  const page = Math.min(99, Math.floor(s.frontier / 16) + 1)
  for (let p = 0; p <= page; p++) {
    loadPage(s, p)
  }
  if (2 !== s.bossPhase && enemies(s).some((u) => boss(u) && u.row < s.frontier + 16)) {
    s.bossPhase = 2
    s.reinforcementCount = 0
    events.push({
      kind: 'boss-enter',
      id: enemies(s).find(boss).id,
    })
  }
  return advanced
}

export function movementDelta(s, u, target) {
  if (!target) {
    return [0, 0]
  }
  const t = templates.get(u.type),
    dr = target.row - u.row,
    dc = target.col - u.col
  const distance = Math.abs(dr) + Math.abs(dc)
  let code = t.movement_ai_code
  2 === code && (code = distance < 4 ? 1 : 0)
  4 === code && (code = distance < 6 ? 3 : 0)
  let x = 0,
    y = 0
  if (0 === code) {
    y = 100 * random(s) < 10 ? 1 : 0
    x = 100 * random(s) < 10 ? 1 : 0
    100 * random(s) < 50 && (y = -y)
    100 * random(s) < 50 && (x = -x)
  } else if (1 === code) {
    y = Math.sign(dr)
    u.row < target.row + 5 && (x = Math.sign(dc))
  } else if (3 === code) {
    y = Math.abs(dr) > 2 ? Math.sign(dr) : 0
    u.row < target.row + 5 && Math.abs(dc) > 2 && (x = Math.sign(dc))
  } else if (6 === code) {
    y = Math.sign(dr)
    0 === dr && (x = Math.sign(dc))
  } else if (7 === code) {
    y = Math.abs(dr) > 2 ? Math.sign(dr) : 0
    0 === dr && Math.abs(dc) > 2 && (x = Math.sign(dc))
  }
  return [x, y]
}

function moveEnemies(s, events) {
  let map = occupancy(s)
  const friends = army(s),
    pending = []
  for (const u of enemies(s).sort((a, b) => a.slot - b.slot)) {
    let target = null,
      best = 1 / 0
    for (const a of friends) {
      const distance = Math.abs(a.row - u.row) + Math.abs(a.col - u.col)
      if (distance < best) {
        target = a
        best = distance
      }
    }
    pending.push({
      u,
      delta: movementDelta(s, u, target),
    })
  }
  for (let pass = 0; pass < 400 && pending.length; pass++) {
    let moved = !1
    for (let i = 0; i < pending.length;) {
      const {
        u,
        delta: [dc, dr],
      } = pending[i]
      if (canPlace(u, dc, dr, map)) {
        const from = [u.col, u.row]
        u.col += dc
        u.row += dr
        ;(dc || dr) &&
          events.push({
            kind: 'move',
            id: u.id,
            from,
            to: [u.col, u.row],
          })
        map = occupancy(s)
        pending.splice(i, 1)
        moved = !0
      } else {
        i++
      }
    }
    if (!moved) {
      break
    }
  }
}

export function targetsFor(s, u, map = occupancy(s)) {
  const targets = [],
    healing = 7 === channel(u)
  for (let dr = -u.range; dr <= u.range; dr++) {
    for (let dc = -u.range; dc <= u.range; dc++) {
      const c = u.col + dc,
        r = u.row + dr
      if (c < 0 || c >= 10 || r < 0 || r >= 1600) {
        continue
      }
      const target = map.get(key(c, r))
      target &&
        alive(target) &&
        (healing ? target.team === u.team && target.hp < target.stats[1] : target.team !== u.team) &&
        targets.push(target)
    }
  }
  return targets
}

export function resolveHit(s, attacker, target, events = [], forcedDamage = null) {
  if (!alive(attacker) || !alive(target)) {
    return
  }
  const ch = channel(attacker),
    multiplier = XP[s.difficulty]
  if (7 === ch) {
    if (target.team !== attacker.team) {
      return
    }
    const healed = Math.max(0, Math.min(attacker.stats[0], target.stats[1] - target.hp))
    if (1 === attacker.team) {
      attacker.xp = f(attacker.xp + 5 * healed * multiplier)
      attacker.xp > 1000 * (attacker.level + 1) && levelUp(s, attacker, events)
    }
    target.hp = f(Math.min(target.stats[1], target.hp + healed))
    events.push({
      kind: 'heal',
      id: target.id,
      attacker: attacker.id,
      amount: healed,
    })
    return
  }
  if (target.team === attacker.team) {
    return
  }
  let damage = forcedDamage ?? Math.max(0, attacker.stats[0] - target.stats[8 + ch])
  let defense = '',
    critical = !1
  if (null === forcedDamage) {
    if (ch < 4 && 100 * random(s) < target.stats[5]) {
      damage = 0
      defense = '格挡'
    } else if (ch < 4 && 100 * random(s) < target.stats[6]) {
      damage = 0
      defense = '招架'
    } else if (100 * random(s) < attacker.stats[3]) {
      damage *= 2
      critical = !0
    }
  }
  const effective = Math.max(0, Math.min(target.hp, damage))
  1 === attacker.team && (attacker.xp = f(attacker.xp + 4 * effective * multiplier))
  for (const u of army(s).sort((a, b) => a.slot - b.slot)) {
    u.xp = f(u.xp + 0.4 * effective * multiplier)
    u.xp > threshold(u) && levelUp(s, u, events)
  }
  target.hp = f(target.hp - damage)
  events.push({
    kind: 'hit',
    id: target.id,
    attacker: attacker.id,
    amount: damage,
    defense,
    critical,
    channel: ch,
  })
  if (target.hp < 0) {
    target.alive = !1
    const gold = Math.trunc(
      3 *
        random(s) *
        templates.get(target.type).gold_base *
        (Math.floor(target.level / 10) + 1) *
        GOLD[s.difficulty],
    )
    s.gold += gold
    if (2 === target.team) {
      s.kills++
      s.score += Math.max(1, target.level + 1)
    } else {
      s.losses++
    }
    events.push({
      kind: 'death',
      id: target.id,
      type: target.type,
      team: target.team,
      col: target.col,
      row: target.row,
      gold,
    })
    if (boss(target)) {
      s.status = 4 === s.chapter ? 'victory' : 'chapter-clear'
      s.completed.includes(s.chapter) || s.completed.push(s.chapter)
      s.score += 1000
      events.push({
        kind: 'chapter-clear',
        chapter: s.chapter,
      })
    }
  }
}

export function resolveBattle(s, events = []) {
  const actions = new Map(s.units.filter(alive).map((u) => [u.id, 0]))
  for (let safety = 0; safety < 800 && 'playing' === s.status; safety++) {
    let actor = null,
      best = -1
    for (const u of s.units.filter(alive).sort((a, b) => a.slot - b.slot)) {
      if ((actions.get(u.id) ?? 2) >= 2) {
        continue
      }
      const score = u.stats[2] * (1 + 0.2 * random(s))
      if (score > best) {
        best = score
        actor = u
      }
    }
    if (!actor) {
      break
    }
    const second = 1 === actions.get(actor.id)
    actions.set(actor.id, second || 100 * random(s) >= actor.stats[4] ? 2 : 1)
    const targets = targetsFor(s, actor)
    if (!targets.length) {
      continue
    }
    let target = targets.reduce((best, t) => (t.hp < best.hp ? t : best), targets[0])
    actor.stats[7] < 100 * random(s) && (target = targets[Math.floor(random(s) * targets.length)])
    events.push({
      kind: 'attack',
      id: actor.id,
      target: target.id,
      from: [actor.col, actor.row],
      to: [target.col, target.row],
      channel: channel(actor),
      area: splash(actor),
      second,
    })
    if (splash(actor)) {
      const center = [target.col, target.row]
      for (let dr = -1; dr <= 1 && 'playing' === s.status; dr++) {
        for (let dc = -1; dc <= 1 && 'playing' === s.status; dc++) {
          const [c, r] = [center[0] + dc, center[1] + dr]
          if (c < 0 || c >= 10 || r < 0 || r >= 1600) {
            continue
          }
          const victim = occupancy(s).get(key(c, r))
          victim && resolveHit(s, actor, victim, events)
        }
      }
    } else {
      resolveHit(s, actor, target, events)
    }
    if (!army(s).length) {
      s.status = 'defeat'
      break
    }
  }
}

export function reinforce(s, advanced, events = []) {
  let recipe = null
  if (advanced) {
    const page = Math.floor(s.frontier / 16)
    for (const [chapter, sourcePage, trigger, chance, type, level, first] of SPECIAL_SPAWNS) {
      if (chapter === s.chapter + 1 && sourcePage === page && 100 * random(s) < trigger) {
        recipe = [chance, type, level, first]
        break
      }
    }
  }
  const [trigger, chance, type, level, first] = BOSS_SPAWNS[s.chapter]
  2 === s.bossPhase &&
    s.reinforcementCount < 10 &&
    100 * random(s) < trigger &&
    (recipe = [chance, type, level, first])
  if (!recipe) {
    return
  }
  s.reinforcementCount++
  const [cellChance, unitType, unitLevel, firstRow] = recipe
  const map = occupancy(s)
  let count = 0
  for (let dr = 0; dr < (firstRow ? 1 : 16); dr++) {
    for (let col = 0; col < 10; col++) {
      const row = s.frontier - 1 + dr
      if (!(row < 0 || row >= 1600 || map.has(key(col, row))) && 100 * random(s) < cellChance) {
        const u = makeUnit(s, unitType, col, row, 2, unitLevel)
        if (u) {
          map.set(key(col, row), u)
          count++
        }
      }
    }
  }
  events.push({
    kind: 'reinforcements',
    count,
    attempts: s.reinforcementCount,
  })
}

export function selectedArmy(s, group = 'all') {
  const friends = army(s)
  return Array.isArray(group)
    ? friends.filter((u) => group.includes(u.id))
    : 'front' === group
      ? friends.filter((u) => channel(u) < 3)
      : 'ranged' === group
        ? friends.filter((u) => channel(u) >= 3 && channel(u) < 7)
        : 'healers' === group
          ? friends.filter((u) => 7 === channel(u))
          : 'number' === typeof group
            ? friends.filter((u) => u.id === group)
            : friends
}

export function previewMove(s, group, dc, dr) {
  const units = selectedArmy(s, group),
    map = occupancy(s),
    ignored = new Set(units.map((u) => u.id))
  const blocked = []
  for (const u of units) {
    ;(u.row + dr < s.frontier || u.row + dr > s.frontier + 13 || !canPlace(u, dc, dr, map, ignored)) &&
      blocked.push(u.id)
  }
  return {
    ok: units.length > 0 && 0 === blocked.length,
    blocked,
    ids: units.map((u) => u.id),
  }
}

export function command(s, input) {
  const events = []
  if ('playing' !== s.status) {
    return {
      ok: !1,
      reason: '请先完成结算',
      events,
    }
  }
  if (!input || !['move', 'wait', 'recruit', 'dismiss'].includes(input.kind)) {
    return {
      ok: !1,
      reason: '无法执行该指令',
      events,
    }
  }
  if ('recruit' === input.kind) {
    const u = s.units.find((u) => u.id === input.id && alive(u))
    if (!u || 2 !== u.team || boss(u) || price(u) <= 0 || u.row < s.frontier - 1 || u.row > s.frontier + 15) {
      return {
        ok: !1,
        reason: '这个目标无法招募',
        events,
      }
    }
    if (army(s).length >= 70) {
      return {
        ok: !1,
        reason: '军团已满70位伙伴',
        events,
      }
    }
    const cost = price(u)
    if (s.gold < cost) {
      return {
        ok: !1,
        reason: `还差${Math.ceil(cost - s.gold)}糖晶`,
        events,
      }
    }
    s.gold -= cost
    u.team = 1
    s.recruits++
    events.push({
      kind: 'recruit',
      id: u.id,
      cost,
    })
    advanceFrontier(s, events)
    return {
      ok: !0,
      events,
    }
  }
  if ('dismiss' === input.kind) {
    const u = army(s).find((u) => u.id === input.id)
    if (!u || 0 === u.type) {
      return {
        ok: !1,
        reason: '啵啵不能离开军团',
        events,
      }
    }
    u.alive = !1
    events.push({
      kind: 'dismiss',
      id: u.id,
    })
    advanceFrontier(s, events)
    s.units = s.units.filter(alive)
    return {
      ok: !0,
      events,
    }
  }
  if ('move' === input.kind) {
    const dc = input.dc,
      dr = input.dr
    if (![dc, dr].every((n) => Number.isInteger(n) && Math.abs(n) <= 1) || (!dc && !dr)) {
      return {
        ok: !1,
        reason: '每次移动相邻一格',
        events,
      }
    }
    const preview = previewMove(s, input.group, dc, dr)
    if (!preview.ok) {
      return {
        ok: !1,
        reason: preview.ids.length ? '前方有阻挡，换个编队或等待交战' : '这组还没有伙伴',
        blocked: preview.blocked,
        events,
      }
    }
    for (const u of selectedArmy(s, input.group)) {
      const from = [u.col, u.row]
      u.col += dc
      u.row += dr
      events.push({
        kind: 'move',
        id: u.id,
        from,
        to: [u.col, u.row],
      })
    }
  }
  const oldSegment = segment(s)
  const advanced = advanceFrontier(s, events)
  moveEnemies(s, events)
  resolveBattle(s, events)
  'playing' === s.status && reinforce(s, advanced, events)
  s.turn++
  s.units = s.units.filter(alive)
  army(s).length || (s.status = 'defeat')
  if ('playing' === s.status && segment(s) > oldSegment) {
    events.push({
      kind: 'checkpoint',
      segment: segment(s) + 1,
    })
    markCheckpoint(s)
  }
  return {
    ok: !0,
    events,
  }
}

export function nextChapter(s) {
  if ('chapter-clear' !== s.status || s.chapter >= 4) {
    return !1
  }
  s.chapter++
  s.status = 'playing'
  s.frontier = 1
  s.pages = []
  s.bossPhase = 0
  s.reinforcementCount = 0
  const friends = army(s).sort((a, b) => channel(a) - channel(b) || a.slot - b.slot)
  const rows = Math.ceil(friends.length / 10)
  friends.forEach((u, i) => {
    u.row = rows - Math.floor(i / 10)
    u.col = i % 10
  })
  s.units = friends
  loadPage(s, 0)
  loadPage(s, 1)
  markCheckpoint(s)
  return !0
}

export function isThreatened(s, lookAhead = 5) {
  return enemies(s).some((e) =>
    army(s).some(
      (u) => Math.max(Math.abs(e.col - u.col), Math.abs(e.row - u.row)) <= lookAhead + (boss(e) ? 1 : 0),
    ),
  )
}

export function chooseAI(s) {
  if ('playing' !== s.status) {
    return {
      kind: 'chapter-clear' === s.status ? 'next' : 'retry',
    }
  }
  const friends = army(s),
    foes = enemies(s).filter((u) => u.row >= s.frontier - 1 && u.row <= s.frontier + 15)
  const healers = friends.filter((u) => 7 === channel(u)).length
  const candidates = foes.filter((u) => !boss(u) && price(u) > 0 && price(u) <= s.gold && friends.length < 70)
  candidates.sort((a, b) => {
    const value = (u) =>
      (7 === channel(u) && healers < 4 ? 1000 : 0) +
      (channel(u) >= 4 && channel(u) < 7 ? 70 : 0) +
      2 * u.level +
      (u.stats[0] / Math.max(1, price(u))) * 20
    return value(b) - value(a)
  })
  const recruit = candidates.find(
    (u) =>
      (7 === channel(u) && healers < 4) ||
      (friends.length < 35 && price(u) < 0.65 * s.gold) ||
      friends.length < 8,
  )
  if (recruit) {
    return {
      kind: 'recruit',
      id: recruit.id,
    }
  }
  if (previewMove(s, 'all', 0, 1).ok) {
    return {
      kind: 'move',
      group: 'all',
      dc: 0,
      dr: 1,
    }
  }
  const map = occupancy(s),
    moving = new Set(friends.filter((u) => u.row < s.frontier + 13).map((u) => u.id))
  let changed = !0
  while (changed) {
    changed = !1
    for (const u of friends) {
      if (moving.has(u.id)) {
        const ahead = map.get(key(u.col, u.row + 1))
        if (ahead && !moving.has(ahead.id)) {
          moving.delete(u.id)
          changed = !0
        }
      }
    }
  }
  if (moving.size) {
    return {
      kind: 'move',
      group: [...moving],
      dc: 0,
      dr: 1,
    }
  }
  const active = friends.filter(
    (u) => 7 !== channel(u) && targetsFor(s, u).some((t) => u.stats[0] > t.stats[8 + channel(u)]),
  )
  if (active.length) {
    return {
      kind: 'wait',
    }
  }
  for (const u of [...friends].sort((a, b) => a.row - b.row)) {
    for (const [dc, dr] of [
      [0, 1],
      [-1, 1],
      [1, 1],
      [-1, 0],
      [1, 0],
    ]) {
      if (previewMove(s, u.id, dc, dr).ok) {
        return {
          kind: 'move',
          group: u.id,
          dc,
          dr,
        }
      }
    }
  }
  return {
    kind: 'wait',
  }
}

export function pack(s, checkpoint = !0) {
  const result = {}
  for (const k of [
    'version',
    'rules',
    'rng',
    'seed',
    'difficulty',
    'chapter',
    'turn',
    'gold',
    'kills',
    'recruits',
    'losses',
    'nextId',
    'frontier',
    'pages',
    'discovered',
    'bossPhase',
    'reinforcementCount',
    'status',
    'completed',
    'score',
    'groupSlots',
  ]) {
    result[k] = structuredClone(s[k])
  }
  result.units = s.units.filter(alive).map((u) => ({
    ...u,
    stats: [...u.stats],
    growth: [...u.growth],
  }))
  checkpoint && s.checkpoint && (result.checkpoint = structuredClone(s.checkpoint))
  return result
}

export function markCheckpoint(s) {
  s.checkpoint = pack(s, !1)
}

export function retryCheckpoint(s) {
  if (!s.checkpoint) {
    return null
  }
  const restored = restore(s.checkpoint)
  restored && markCheckpoint(restored)
  return restored
}

export function restore(raw) {
  try {
    const d = 'string' === typeof raw ? JSON.parse(raw) : structuredClone(raw)
    const int = (n, a, b) => Number.isInteger(n) && n >= a && n <= b
    const number = (n, a = 0, b = 1e12) => Number.isFinite(n) && n >= a && n <= b
    if (
      !d ||
      1 !== d.version ||
      d.rules !== RULES ||
      !int(d.chapter, 0, 4) ||
      !int(d.difficulty, 0, 4) ||
      !int(d.rng, 0, 0xffffffff) ||
      !int(d.seed, 0, 0xffffffff)
    ) {
      return null
    }
    if (
      !int(d.frontier, 0, 1580) ||
      !int(d.turn, 0, 1e9) ||
      !int(d.nextId, 1, 1e9) ||
      !int(d.reinforcementCount, 0, 1e9) ||
      !int(d.bossPhase, 0, 2)
    ) {
      return null
    }
    if (!['playing', 'defeat', 'chapter-clear', 'victory'].includes(d.status)) {
      return null
    }
    if (!['gold', 'kills', 'losses', 'recruits', 'score'].every((k) => number(d[k]))) {
      return null
    }
    if (!Array.isArray(d.units) || d.units.length > 400) {
      return null
    }
    if (
      !Array.isArray(d.pages) ||
      d.pages.length > 100 ||
      !d.pages.every((p) => int(p, 0, 99)) ||
      new Set(d.pages).size !== d.pages.length
    ) {
      return null
    }
    if (
      !Array.isArray(d.discovered) ||
      d.discovered.length > 37 ||
      !d.discovered.every((id) => templates.has(id))
    ) {
      return null
    }
    if (!Array.isArray(d.completed) || !d.completed.every((c) => int(c, 0, 4))) {
      return null
    }
    if (
      !Array.isArray(d.groupSlots) ||
      ![4, 10].includes(d.groupSlots.length) ||
      !d.groupSlots.every((g) => Array.isArray(g) && g.length <= 70 && g.every((id) => int(id, 1, d.nextId)))
    ) {
      return null
    }
    while (d.groupSlots.length < 10) {
      d.groupSlots.push([])
    }
    const ids = new Set(),
      slots = new Set(),
      cells = new Set()
    for (const u of d.units) {
      if (
        !u ||
        !templates.has(u.type) ||
        !int(u.id, 1, d.nextId) ||
        ids.has(u.id) ||
        !int(u.slot, 0, 399) ||
        slots.has(u.slot) ||
        ![1, 2].includes(u.team) ||
        (boss(u) && 2 !== u.team)
      ) {
        return null
      }
      if (
        !int(u.col, 0, 9) ||
        !int(u.row, 0, 1599) ||
        !int(u.level, 0, boss(u) ? 0 : 200) ||
        !number(u.xp) ||
        !number(u.hp) ||
        !0 !== u.alive
      ) {
        return null
      }
      if (
        !int(u.range, 1, 4) ||
        !int(u.attack, 0, ATTACK_TYPES.length - 1) ||
        !['', 'range', 'area'].includes(u.promotion)
      ) {
        return null
      }
      if (![u.stats, u.growth].every((a) => Array.isArray(a) && 18 === a.length && a.every((v) => number(v)))) {
        return null
      }
      if (u.stats[1] <= 0 || u.hp > u.stats[1] + 0.01) {
        return null
      }
      for (const [c, r] of occupiedCells(u)) {
        if (c < 0 || c >= 10 || r < 0 || r >= 1600 || cells.has(key(c, r))) {
          return null
        }
        cells.add(key(c, r))
      }
      ids.add(u.id)
      slots.add(u.slot)
    }
    if (army(d).length > 70 || ('playing' === d.status && !army(d).length)) {
      return null
    }
    const checkpoint = d.checkpoint
      ? restore({
          ...d.checkpoint,
          checkpoint: null,
        })
      : null
    d.checkpoint = checkpoint ? pack(checkpoint, !1) : null
    return d
  } catch {
    return null
  }
}
