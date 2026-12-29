import { TEMPLATES, ATTACK_TYPES } from './data.js'

import { CONFIG } from './config/spin-config.js'

import { ALLY_ART } from './config/ally-art.js'

import { ART_LIBRARY } from './config/art-library.js'

export { CONFIG, ATTACK_TYPES }

export const TYPES = new Map(TEMPLATES.map((t) => [t.original_id, t]))

export const CHAPTERS = ['汽泡果园', '奶冻遗迹', '焦糖沙海', '冷凝晶洞', '熔糖王庭']

export const CHANNELS = ['斩击', '穿刺', '打击', '箭矢', '火焰', '雷电', '冰霜', '治疗']

export const ART = {
  0: 'J01',
  1: 'J02',
  2: 'R01',
  3: 'R02',
  4: 'J03',
  11: 'J05',
  12: 'C03',
  13: 'J08',
  14: 'R03',
  15: 'J07',
  16: 'R04',
  17: 'R05',
  18: 'R06',
  22: 'R07',
  23: 'R08',
  24: 'R09',
  25: 'R10',
  26: 'R11',
  27: 'R12',
  28: 'R13',
  29: 'R14',
  30: 'R15',
  31: 'R16',
  33: 'J09',
  34: 'R19',
  35: 'J10',
  36: 'J04',
  44: 'R17',
  45: 'R18',
  46: 'J11',
  47: 'R20',
  48: 'C24',
  66: 'B01',
  67: 'B02',
  68: 'B03',
  69: 'B05',
  70: 'B06',
}

export const BOSS_NAMES = ['碧绒领结王', '赤焰双角王', '冰斑巨绒王', '紫绒獠牙王', '青焰绒毛王']

export const traitOf = (type) => CONFIG.traits.find((t) => t.templateIds.includes(type))

export const field = (s) => s.roster.filter((u) => 'field' === u.place)

export const bench = (s) => s.roster.filter((u) => 'bench' === u.place)

export const chapterOf = (s) => Math.min(4, Math.floor(s.cleared / 80))

export const cap = (s) => CONFIG.roster.fieldCapByChapter[chapterOf(s)]

export const teamLevel = (s) => Math.min(200, Math.floor(s.cleared / 2))

export const goldUnit = (s) => CONFIG.economy.GByChapter[chapterOf(s)]

export const isAlly = (u) => 2 !== u?.team && ALLY_ART.has('number' === typeof u ? u : u?.type)

export const unitName = (u) => {
  const type = 'number' === typeof u ? u : u?.type
  return isAlly(u)
    ? ALLY_ART.get(type).name
    : u?.name || BOSS_NAMES[type - 66] || TYPES.get(type)?.jelly_name || '怪物'
}

const enemySprites = new Map(
  ART_LIBRARY.map(({ id }) => [id, `${id.startsWith('C') ? 'packs' : 'assets'}/units/${id}.webp`]),
)

export const imageOf = (u) => {
  const type = 'number' === typeof u ? u : u?.type
  return isAlly(u)
    ? `assets/allies/${ALLY_ART.get(type).id}.webp`
    : enemySprites.get(u?.art) || enemySprites.get(ART[type]) || 'assets/units/J05.webp'
}

export const clone = (x) => JSON.parse(JSON.stringify(x))

export const clamp = (n, a, b) => Math.max(a, Math.min(b, n))

export const isRanged = (u) => ATTACK_TYPES[u.attack][0] >= 3

export const attackRange = (u) => (isRanged(u) ? Math.max(5, u.range + 3) : u.range)

export const REAR_GAP = 3

export function random(s, key = 'rng') {
  let x = s[key] >>> 0
  x ^= x << 13
  x ^= x >>> 17
  x ^= x << 5
  s[key] = x >>> 0 || 0x6d2b79f5
  return s[key] / 4294967296
}

export function shuffled(s, a, key = 'rng') {
  a = [...a]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random(s, key) * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const fields = ['str', 'life', 'dex', 'critical', 'double_attack', 'block', 'parry', 'iq']

const defs = ['slash', 'pierce', 'blow', 'arrow', 'fire', 'thunder', 'ice', 'channel7', 'channel8', 'channel9']

export function updateStats(u, level, preserve = !0) {
  const t = TYPES.get(u.type),
    ratio = u.maxHp ? u.hp / u.maxHp : 1
  u.level = t.is_boss ? 0 : clamp(level, 0, 200)
  u.stats = [...u.base]
  for (let l = 1; l <= u.level; l++) {
    const g = l < 30 ? t.growth_1_29 : l < 60 ? t.growth_30_59 : t.growth_60_200
    for (let i = 0; i < 18; i++) {
      u.stats[i] = Math.fround(u.stats[i] + g * u.growth[i] * (i >= 8 ? 4 : 1))
    }
  }
  u.attack = t.attack_type
  u.range = t.range
  if (u.level >= 50) {
    const mode = ATTACK_TYPES[u.attack][3]
    1 === mode ? (u.range = 3) : 2 === mode && (u.promotionRoll < 0.5 ? u.attack++ : (u.range = 3))
    u.promotionResolved = !0
  }
  u.maxHp = Math.max(1, Math.floor(u.stats[1] * CONFIG.stars.maxHpMultiplier[u.star || 0] * (u.hpScale || 1)))
  u.hp = preserve ? clamp(Math.floor(u.maxHp * ratio), 0, u.maxHp) : u.maxHp
  return u
}

export function makeUnit(
  s,
  type,
  {
    place = 'bench',
    col = 4,
    row = 13,
    level = teamLevel(s),
    team = 1,
    star = 0,
    quality = null,
    hpScale = 1,
    art,
  } = {},
) {
  const t = TYPES.get(type)
  if (!t) {
    throw Error('Unknown template ' + type)
  }
  const q = () => quality ?? 1 + 0.3 * random(s, 'unitRng')
  const base = fields
    .map((n) => Math.fround(t[n + '_base'] * q()))
    .concat(defs.map((n) => Math.fround(t['def_' + n] * q())))
  const growth = fields
    .map((n) => Math.fround(t[n + '_growth'] * q()))
    .concat(defs.map((n) => Math.fround(t['def_' + n + '_growth'] * q())))
  const u = {
    id: ++s.nextId,
    type,
    base,
    growth,
    star,
    training: 0,
    place,
    col,
    row,
    formation: {
      col,
      row,
    },
    team,
    promotionRoll: random(s, 'unitRng'),
    promotionResolved: !1,
    art: art || ART[type],
    hpScale,
  }
  return updateStats(u, level, !1)
}

export function refreshRoster(s) {
  for (const u of s.roster) {
    updateStats(u, Math.min(200, teamLevel(s) + u.training))
  }
}

export function traits(s) {
  const ids = new Set(field(s).map((u) => u.type))
  return CONFIG.traits.map((t) => {
    const count = t.templateIds.filter((x) => ids.has(x)).length
    const tier = t.thresholds.filter((x) => count >= x).length
    return {
      ...t,
      count,
      tier,
      next: t.thresholds.find((x) => x > count) || t.thresholds.at(-1),
    }
  })
}

export function procurePrice(type, chapter = 1) {
  return (0 === type ? 120 : 30 + 10 * Math.ceil(Math.log2(1 + TYPES.get(type).base_price / 100))) * chapter
}

export function unlocked(s) {
  return [
    [0, 1, 2, 3, 4, 11, 13, 14, 33, 34, 35, 36],
    [12, 15, 16, 17, 18],
    [22, 23, 24, 25, 26, 28],
    [27, 29, 44, 45, 46],
    [30, 31, 47, 48],
  ]
    .slice(0, chapterOf(s) + 1)
    .flat()
}

export function deployUnit(s, u) {
  if (!u || 'bench' !== u.place || field(s).length >= cap(s)) {
    return !1
  }
  const occupied = new Set(field(s).map((v) => 10 * v.formation.row + v.formation.col))
  const rows = isRanged(u) ? [14, 15, 13, 12, 11, 10] : [11, 10, 12, 13, 14, 15]
  for (const row of rows) {
    for (const col of [4, 5, 3, 6, 2, 7, 1, 8, 0, 9]) {
      if (!occupied.has(10 * row + col)) {
        u.place = 'field'
        u.formation = {
          col,
          row,
        }
        u.col = col
        u.row = row
        return !0
      }
    }
  }
  return !1
}

export function autoDeploy(s) {
  for (const u of bench(s)) {
    if (!deployUnit(s, u)) {
      break
    }
  }
}

export function mergeGroups(s, allowMultipleField = !1) {
  const groups = new Map()
  for (const u of s.roster) {
    if (u.star >= 3) {
      continue
    }
    const k = u.type + ':' + u.star
    groups.set(k, [...(groups.get(k) || []), u])
  }
  const result = []
  for (const units of groups.values()) {
    units.sort((a, b) => ('field' === a.place) - ('field' === b.place) || b.training - a.training || a.id - b.id)
    if (units.length >= 3) {
      const three = units.slice(0, 3)
      ;(allowMultipleField || three.filter((u) => 'field' === u.place).length <= 1) &&
        result.push(three.map((u) => u.id))
    }
  }
  return result
}

export function merge(s, ids, allowMultipleField = !1) {
  if ('battle' === s.status || 3 !== ids.length || 3 !== new Set(ids).size) {
    return null
  }
  const units = ids.map((id) => s.roster.find((u) => u.id === id))
  if (
    units.some((u) => !u) ||
    units[0].star >= 3 ||
    units.some((u) => u.star !== units[0].star || u.type !== units[0].type)
  ) {
    return null
  }
  if (!allowMultipleField && units.filter((u) => 'field' === u.place).length > 1) {
    return null
  }
  const master = [...units].sort(
    (a, b) => b.training - a.training || ('field' === b.place) - ('field' === a.place) || a.id - b.id,
  )[0]
  const anchor = units.find((u) => u.captain) || units.find((u) => 'field' === u.place)
  const ratio = units.reduce((sum, u) => sum + u.hp / u.maxHp, 0) / 3
  master.star++
  master.training = Math.max(...units.map((u) => u.training))
  master.captain = units.some((u) => u.captain)
  if (anchor) {
    master.place = anchor.place
    master.formation = {
      ...anchor.formation,
    }
    master.col = anchor.col
    master.row = anchor.row
  }
  s.roster = s.roster.filter((u) => !ids.includes(u.id) || u.id === master.id)
  updateStats(master, Math.min(200, teamLevel(s) + master.training), !1)
  master.hp = Math.floor(master.maxHp * ratio)
  s.merges++
  s.lastMerge = {
    id: master.id,
    type: master.type,
    star: master.star,
  }
  return master
}

export function autoMerge(s) {
  for (let i = 0; i < 50; i++) {
    const g = mergeGroups(s)[0]
    if (!g) {
      break
    }
    merge(s, g)
  }
  autoDeploy(s)
}

export function moveFormation(s, id, col, row) {
  if (
    !['ready', 'battle', 'camp', 'defeat'].includes(s.status) ||
    !Number.isInteger(col) ||
    !Number.isInteger(row) ||
    col < 0 ||
    col >= 10 ||
    row < 10 ||
    row >= 16
  ) {
    return !1
  }
  const u = s.roster.find((x) => x.id === id)
  if (!u) {
    return !1
  }
  const other = field(s).find((x) => x.formation.col === col && x.formation.row === row)
  if ('bench' === u.place && !other && field(s).length >= cap(s)) {
    return !1
  }
  const wasField = 'field' === u.place
  const previous = {
    ...u.formation,
  }
  u.place = 'field'
  u.formation = {
    col,
    row,
  }
  if (other && other.id !== u.id) {
    other.place = wasField ? 'field' : 'bench'
    wasField && (other.formation = previous)
  }
  return !0
}

export function toBench(s, id) {
  if (!['ready', 'camp', 'defeat'].includes(s.status) || bench(s).length >= 8 || field(s).length <= 1) {
    return !1
  }
  const u = field(s).find((x) => x.id === id)
  if (!u) {
    return !1
  }
  u.place = 'bench'
  return !0
}
