import { localeTag } from '../ui/locale.js'
import { checkpoint as oldJourney } from './progress.js'
import { readDiary } from './journal.js'
import { relics, make, bonds, houses, rank, worth, loadout, bestKit, recycle } from './relics.js'
import { clamp, rng, countSeals, rooms, backGate } from './dungeon.js'
export const weapons = [
  {
    cn: '烬誓剑',
    en: 'Cinder Vow',
    skill: '红月轮斩',
    action: 'Blood Moon',
    note: '三连斩，末击穿透。环斩近敌并回盾。',
    info: 'Three cuts, then a piercing edge. Cleave for a shield.',
    reach: 3.21,
    cd: 4.7,
    pace: 0.436,
    power: 17,
    tint: 0xff593a,
    school: 0,
  },
  {
    cn: '霜棘枪',
    en: 'Rime Thorn',
    skill: '寒星贯阵',
    action: 'Piercing Star',
    note: '连刺穿透。冰枪贯穿直线，远端更强。',
    info: 'Piercing thrusts. The ice lance hits harder at range.',
    reach: 5.2,
    cd: 5,
    pace: 0.56,
    power: 23,
    tint: 0x42dfff,
    school: 1,
  },
  {
    cn: '葬钟槌',
    en: 'Grave Toll',
    skill: '断钟震地',
    action: 'Knell',
    note: '慢挥重击。震碎护幕，打断蓄力。',
    info: 'Slow and heavy. Shatter veils and interrupt attacks.',
    reach: 3.52,
    cd: 6.28,
    pace: 0.785,
    power: 36,
    tint: 0xffbd53,
    school: 5,
  },
  {
    cn: '夜星杖',
    en: 'Vesper Star',
    skill: '坠星牵引',
    action: 'Eventide',
    note: '远射星火。召唤引力井，聚敌再坍缩。',
    info: 'Fire starbolts. A collapsing well draws in the pack.',
    reach: 8.65,
    cd: 6.5,
    pace: 0.65,
    power: 17,
    tint: 0xc085ff,
    school: 2,
  },
]
export const glyphs = [
  [
    ['血契', '斩中多名敌人额外回血', 'Blood Pact', 'Heal on cleaving a crowd'],
    ['回响', '短暂延迟后再次环斩', 'Reprise', 'A second cut follows the first'],
    ['刃狱', '掷出一圈飞刃', 'Fan of Steel', 'Send blades in all directions'],
  ],
  [
    ['霜缚', '命中后冻结敌人', 'Hoarfrost', 'Freeze on hit'],
    ['三棱', '额外两道斜向穿刺', 'Trident', 'Two flanking lances'],
    ['碎星', '远端命中追落冰锥', 'Comet', 'Distant hits call down ice'],
  ],
  [
    ['厚土', '命中获得强韧护盾', 'Bulwark', 'Gain a heavy shield on hit'],
    ['余震', '断钟再响两次', 'Quake', 'Two trailing aftershocks'],
    ['天坠', '向远处目标投下钟槌', 'Skyfall', 'Drop the hammer at range'],
  ],
  [
    ['长夜', '延长引力井并扩大范围', 'Nightfall', 'A larger, longer gravity well'],
    ['焚星', '引燃坍缩处的敌人', 'Wildfire', 'Set the impact site ablaze'],
    ['裂隙', '坍缩后产生连锁星雷', 'Rift', 'Chain lightning after collapse'],
  ],
]
export const contracts = [
  ['远征', '无额外约束', 'Pilgrimage', 'Original campaign'],
  ['逆锋誓约', '剑返前，首领减伤。剑返回血。', 'Retaliation', 'Counter to expose bosses and heal.'],
  ['迁徙誓约', '停步过久会引来地火。', 'Exodus', 'Staying still attracts fire.'],
  ['轻羽誓约', '生命减半，闪现冷却大幅缩短。', 'Feather', 'Half health, much faster dashes.'],
  ['夜尽誓约', '每场限时，击杀敌人续时。', 'Nightfall', 'Time limit. Kills extend it.'],
]
export const activeWeek = (ms = Date.now()) => (((Math.floor((ms - 345600000) / 604800000) % 4) + 4) % 4) + 1
export const key = 'scarVespers3'
export const qualities = ['凡品', '魔法', '稀有', '传奇', '神话', '蚀铸']
export const rarityEn = ['Plain', 'Magic', 'Rare', 'Legendary', 'Mythic', 'Eclipsed']
export const gradeColor = ['#c8c9cf', '#68c5f9', '#cfa2ff', '#ffc060', '#ff846c', '#7cf4da']
export const affixes = [
  ['锐刃', 'Edge', 'atk'],
  ['强韧', 'Vigor', 'hp'],
  ['疾风', 'Gale', 'haste'],
  ['星芒', 'Reach', 'area'],
  ['轻羽', 'Flight', 'step'],
  ['回响', 'Chime', 'cdr'],
]
export const grade = (a) => (a ? Math.min(5, rank(a) + (a.asc || 0)) : -1)
const gear = (a) =>
  a &&
  Number.isInteger(a.id) &&
  a.id < 100 &&
  a.id >= -1 &&
  Number.isInteger(a.slot) &&
  a.slot >= 0 &&
  a.slot < 6 &&
  (a.id === -1 || relics[a.id].slot === a.slot)
const validInt = (x, lo = 0, hi = 1e8) => Number.isInteger(x) && x >= lo && x <= hi
export function normalize(a) {
  if (!gear(a)) return null
  const from = rank(a),
    tier = clamp(a.tier | 0, 1, 5),
    asc = clamp(a.asc | 0, 0, 5 - from)
  return {
    id: a.id,
    slot: a.slot,
    tier,
    roll: clamp(a.roll | 0, 0, 28),
    locked: !!a.locked,
    asc,
    temper: clamp(a.temper | 0, 0, 3),
    rune: validInt(a.rune, 0, 5) ? a.rune : Math.abs(a.id * 11 + a.slot) % 6,
  }
}
export function fresh(seed = 47121) {
  return {
    v: 3,
    seed,
    run: 1,
    attempt: 0,
    room: 1,
    from: 0,
    cleared: [],
    seen: [1],
    ash: 0,
    kit: Array(6).fill(null),
    bag: [],
    found: [],
    stamps: [],
    pin: 0,
    focus: -1,
    weapon: 0,
    previous: 1,
    spell: 0,
    glyph: [0, 0, 0, 0],
    fails: 0,
    days: 0,
    winning: [],
    best: {},
    count: [0, 0, 0, 0],
    contract: 0,
    mastery: [0, 0, 0, 0],
    ach: [],
    kills: 0,
    tracks: [],
    dust: 0,
    hp: null,
    records: [],
    elapsed: 0,
    motion: 1,
    music: 0.57,
    sound: 0.83,
    quality: -1,
    lang: 'zh',
    muted: false,
    quietHud: false,
  }
}
export function restore(storage) {
  const parse = (name) => {
    try {
      return JSON.parse(storage.getItem(name))
    } catch {
      return null
    }
  }
  const old = parse('scarSave2')
  const raw = parse(key)
  const src = raw?.v === 3 ? raw : old
  const out = fresh()
  if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) out.motion = 0
  if (!src || typeof src !== 'object') return out
  if (raw?.v === 3) {
    for (const k of ['seed', 'attempt', 'days', 'ash', 'fails', 'kills', 'dust', 'run'])
      if (validInt(src[k], 0, 4294967295)) out[k] = src[k]
    const ids = (a) => (Array.isArray(a) ? [...new Set(a.filter((i) => validInt(i, 1, 16)))] : [])
    out.cleared = ids(src.cleared)
    out.seen = ids(src.seen)
    out.stamps = ids(src.stamps)
    if (validInt(src.focus, 0, 8) && out.cleared.includes(6)) out.focus = src.focus
    if (validInt(src.room, 1, 16)) out.room = src.room
    if (out.room === 16 && countSeals(out.cleared) < 4) out.room = 1
    if (validInt(src.pin, 1, 16) && src.pin !== out.room && (src.pin !== 16 || countSeals(out.cleared) === 4))
      out.pin = src.pin
    out.from = validInt(src.from, 1, 16) && backGate(rooms[out.room], src.from) ? src.from : 0
    for (const k of ['weapon', 'previous']) if (validInt(src[k], 0, 3)) out[k] = src[k]
    for (const k of ['glyph', 'count', 'mastery'])
      for (let i = 0; i < 4; i++) if (validInt(src[k]?.[i], 0, k === 'glyph' ? 2 : 1e8)) out[k][i] = src[k][i]
    if (Number.isFinite(src.hp) && src.hp > 0) out.hp = src.hp
    for (const k of ['motion', 'music', 'sound']) if (Number.isFinite(src[k])) out[k] = clamp(src[k], 0, 1)
    if (validInt(src.quality, -1, 3)) out.quality = src.quality
    if (validInt(src.contract, 0, 4)) out.contract = src.contract
    if (Number.isFinite(src.elapsed)) out.elapsed = Math.max(0, src.elapsed)
    out.quietHud = src.quietHud === true
    out.muted = !!src.muted
    out.lang = localeTag(src.lang) || 'zh'
    out.tracks = readDiary(src.tracks)
    if (Array.isArray(src.records))
      out.records = src.records
        .slice(-20)
        .filter((r) => validInt(r?.room, 1, 16))
        .map((r) => {
          const record = {
            room: r.room,
            won: !!r.won,
            cause: typeof r.cause === 'string' && /^[a-zA-Z]{1,24}$/.test(r.cause) ? r.cause : '',
            damage: {},
          }
          for (const k of [
            'weapon',
            'seconds',
            'kills',
            'hits',
            'counters',
            'explosions',
            'vaults',
            'lost',
            'grade',
            'skills',
            'evades',
            'missed',
            'bonus',
            'breaks',
          ])
            record[k] = Number.isFinite(r[k]) ? clamp(r[k], 0, 1e7) : 0
          record.weapon = validInt(record.weapon, 0, 3) ? record.weapon : 0
          record.trial = !!r.trial
          if (validInt(r.arts, 0, 15)) record.arts = r.arts
          else if (record.room === 16 && record.trial) record.arts = 15
          record.turns = Array.isArray(r.turns)
            ? r.turns.filter((n) => Number.isFinite(n) && n >= 0 && n <= record.seconds).slice(0, 2)
            : []
          record.byWeapon = [0, 1, 2, 3].map((i) => (validInt(r.byWeapon?.[i]) ? r.byWeapon[i] : 0))
          for (const k of ['blade', 'skill', 'shadow', 'counter', 'relic', 'seal', 'trap'])
            record.damage[k] = validInt(r.damage?.[k]) ? r.damage[k] : 0
          return record
        })
    if (Array.isArray(src.winning)) out.winning = src.winning.filter((x) => validInt(x, 0, 4)).slice(-64)
    for (let i = 0; i <= 4; i++) if (validInt(src.best?.[i])) out.best[i] = src.best[i]
    if (src.legacy) {
      out.legacy = true
      if (validInt(src.legacyRoom, 1, 20)) out.legacyRoom = src.legacyRoom
    }
  } else {
    out.legacy = true
    out.ash = validInt(src.ash) ? src.ash : 0
    // Old story and hunt progress remain available to the installed 20-room edition.
    const held = parse('scarContinue')
    const main = oldJourney(src, validInt(held?.lv, 1, 19) ? held : null)
    out.legacyRoom = (main?.lv ?? 0) + 1
    const mode = validInt(main?.spell, 0, 5) ? main.spell : validInt(src.spell, 0, 5) ? src.spell : 0
    out.weapon = [0, 1, 3, 1, 0, 2][mode]
    const shake = parse('ecShake')
    if (validInt(shake, 0, 2)) out.motion = shake / 2
  }
  out.spell = school(out)
  if (Array.isArray(src.ach)) out.ach = src.ach.filter((a) => typeof a === 'string').slice(-60)
  if (Array.isArray(src.found)) out.found = [...new Set(src.found.filter((a) => validInt(a, 0, 99)))]
  if (Array.isArray(src.bag)) out.bag = src.bag.map(normalize).filter(Boolean)
  for (let i = 0; i < 6; i++) {
    const a = normalize(src.kit?.[i])
    if (a && a.slot === i) out.kit[i] = a
  }
  // A restored or imported inventory is itself proof of a discovery.
  for (const item of out.kit.concat(out.bag))
    if (item && item.id >= 0 && !out.found.includes(item.id)) out.found.push(item.id)
  return out
}
export function resetJourney(s, contract = 0) {
  Object.assign(s, {
    run: s.run + 1,
    attempt: 0,
    room: 1,
    from: 0,
    cleared: [],
    seen: [1],
    fails: 0,
    hp: null,
    elapsed: 0,
    records: [],
    focus: -1,
    pin: 0,
    contract,
    seed: (s.seed + 75967) >>> 0,
  })
}
export function swapWeapon(save, id) {
  if (!validInt(id, 0, 3) || save.weapon === id) return false
  save.previous = save.weapon
  save.weapon = id
  save.spell = school(save)
  return true
}
export const bonus = (a) => Math.min(14, 2 + grade(a) * 2 + Math.floor((a.tier + a.temper) * 0.5))
export const cost = (a, quality = false) =>
  quality ? (grade(a) < 5 ? 12 + grade(a) * 9 : 0) : a.temper < 3 ? 3 + (grade(a) + a.temper) * 2 : 0
export function forge(s, a, quality = false) {
  if (!a || a.locked || (!s.bag.includes(a) && !s.kit.includes(a))) return false
  const n = cost(a, quality)
  if (!n || s.ash < n) return false
  s.ash -= n
  if (quality) a.asc++
  else a.temper++
  return true
}
export function salvage(s, a) {
  if (!a || a.locked || !s.bag.includes(a)) return false
  s.ash += worth(a) + a.temper + 3 * a.asc
  s.bag.splice(s.bag.indexOf(a), 1)
  return true
}
export function equip(s, a) {
  if (!a || a.locked || !s.bag.includes(a) || s.kit[a.slot]?.locked) return false
  const k = s.kit[a.slot]
  s.kit[a.slot] = a
  s.bag.splice(s.bag.indexOf(a), 1)
  if (k) s.bag.push(k)
  return true
}

export function school(save, id = save.weapon) {
  return [
    [0, 0, 4],
    [3, 1, 1],
    [5, 0, 5],
    [2, 4, 5],
  ][id][save.glyph[id]]
}
export function attributes(s) {
  const { mods, count } = loadout(s.kit)
  let raw = { atk: 0, hp: 0, haste: 0, area: 0, step: 0, cdr: 0 }
  let ward = 0,
    legend = 0
  for (const a of s.kit)
    if (a) {
      const value = a.tier + 0.7 * a.temper + 0.65 * a.asc
      raw.atk += (a.slot === 0 ? 3.7 * value : 0) + a.roll * 0.42
      if (a.slot === 1 || a.slot === 2) raw.hp += value * 4.5
      if (a.slot === 3) raw.step += value * 1.34
      if (a.slot === 4) raw.area += value * 2.15
      if (a.slot === 5) ward += value * 0.092
      if (grade(a) > 0) raw[affixes[a.rune][2]] += bonus(a)
      if (grade(a) === 5) legend++
    }
  return {
    hp: Math.floor((120 + raw.hp) * (s.contract === 3 ? 0.5 : 1)),
    atk: 1 + Math.min(1, raw.atk / 100),
    speed: 5.97 * (1 + Math.min(0.28, raw.step / 100)),
    pace: 1 / (1 + Math.min(0.52, raw.haste / 100)),
    area: 1 + Math.min(0.38, raw.area / 100),
    cdr: 1 - Math.min(0.4, raw.cdr / 100),
    ward,
    legend,
    mods,
    count,
  }
}
export function drops(s, r) {
  const rand = rng(s.seed + r.id * 1445),
    items = []
  const guaranteed =
    r.id === 1
      ? [0, 10]
      : r.boss
        ? { 4: [1, 19], 8: [7, 49], 11: [5, 99], 13: [2, 39], 16: [9, 79] }[r.id]
        : []
  const n = r.id === 6 ? 1 : r.boss ? 4 : r.id === 1 ? 3 : 2
  const tier = Math.min(5, 1 + countSeals(s.cleared) + (r.boss ? 1 : 0))
  for (let j = 0; j < n; j++) {
    const favored = rand() < 0.48 ? school(s) : Math.floor(rand() * 9)
    const q = clamp(Math.floor(rand() * 3.5 + tier * 0.21 + (r.boss ? 0.7 : 0)), 0, 4)
    let id = guaranteed[j] ?? 10 + favored * 10 + 2 * q + Math.floor(rand() * 2)
    if (r.id !== 6 && s.focus >= 0 && s.cleared.includes(6) && j === n - 1) {
      // The forge binds one drop per new chamber to a house. Prefer a missing
      // partner in that quality pair so a same-slot duplicate cannot block a bond.
      const lo = 10 + s.focus * 10 + 2 * q,
        select = [lo, lo + 1]
      const owned = s.kit.concat(s.bag).filter((a) => a && relics[a.id]?.house === s.focus)
      const usable = select.filter((k) => !owned.some((a) => a.slot === relics[k].slot))
      const novel = select.filter((k) => !s.found.includes(k))
      const pool = usable.length ? usable : novel.length ? novel : select
      id = pool[Math.floor(rand() * pool.length)]
    }
    const a = make(id, tier - 1)
    a.rune = Math.floor(rand() * 6)
    a.roll += Math.floor(rand() * (2 + q))
    if (r.id === 16 && j === 0) a.asc = 5 - rank(a)
    items.push(normalize(a))
  }
  return items
}
export function grant(save, r) {
  if (save.cleared.includes(r.id)) return []
  const items = drops(save, r)
  save.cleared.push(r.id)
  save.ash += r.boss ? 16 : r.id === 6 ? 9 : 6
  for (const a of items) {
    recycle(save)
    save.bag.push(a)
    if (!save.found.includes(a.id)) save.found.push(a.id)
  }
  return items
}
export function autoPlan(s) {
  // Prefer active two-piece effects and preserve the stats of tempered pieces.
  s.spell = school(s)
  const plan = bestKit(s)
  const before = attributes(s),
    after = attributes({ ...s, kit: plan.items })
  const relevant = (data) => data.count.flatMap((n, i) => (n >= 2 && (i >= 6 || i === s.spell) ? [i] : []))
  const now = relevant(before),
    next = relevant(after)
  return {
    ...plan,
    gain: next.filter((i) => !now.includes(i)),
    loss: now.filter((i) => !next.includes(i)),
    before,
    after,
  }
}
export function commitPlan(s, plan) {
  if (!plan.swaps) return null
  const prev = { kit: s.kit, bag: s.bag }
  const take = new Set(plan.items.filter((a, i) => a !== s.kit[i]))
  s.bag = s.bag.filter((a) => !take.has(a)).concat(s.kit.filter((a, i) => a && plan.items[i] !== a))
  s.kit = plan.items
  return prev
}
