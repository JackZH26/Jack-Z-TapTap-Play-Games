import {
  CONFIG,
  TYPES,
  ATTACK_TYPES,
  BOSS_NAMES,
  clone,
  field,
  bench,
  cap,
  teamLevel,
  chapterOf,
  goldUnit,
  makeUnit,
  refreshRoster,
  autoMerge,
  autoDeploy,
  merge,
  mergeGroups,
  unlocked,
  shuffled,
  procurePrice,
  updateStats,
} from './rules.js'

import { roll, eventById, classify, battleBonus } from './spin.js'

import { ART_LIBRARY } from './config/art-library.js'

import { waveSpec } from './campaign.js'

import { prepareBattle, stepBattle } from './combat.js'

export const VERSION = 'pets-spin-v04-1'

export function createRun(seed = Date.now() >>> 0) {
  seed = seed >>> 0 || 20261211
  const s = {
    version: VERSION,
    seed,
    rng: seed,
    offerRng: (0xa511e9b3 ^ seed) >>> 0,
    unitRng: (0x43fd9b27 ^ seed) >>> 0,
    waveRng: (0x92f015a1 ^ seed) >>> 0,
    battleRng: (0x1fda7651 ^ seed) >>> 0,
    nextId: 0,
    cleared: 0,
    gold: 0,
    kills: 0,
    score: 0,
    merges: 0,
    failures: 0,
    recruitMiss: 0,
    wish: 1,
    wishMiss: 0,
    roster: [],
    status: 'ready',
    event: null,
    battle: null,
    pending: null,
    camp: null,
    discovered: [],
    lastMerge: null,
    rewardHistory: [],
    lastVictory: null,
  }
  const positions = [
    [4, 11],
    [3, 11],
    [5, 11],
    [3, 14],
    [5, 14],
    [4, 14],
  ]
  CONFIG.roster.starterTemplateIds.forEach((type, i) => {
    const u = makeUnit(s, type, {
      place: 'field',
      col: positions[i][0],
      row: positions[i][1],
    })
    u.captain = 0 === i
    s.roster.push(u)
    s.discovered.push(type)
  })
  return s
}

export function spin(s) {
  if ('ready' !== s.status || s.cleared >= 400 || !field(s).length) {
    return !1
  }
  s.event = roll(s)
  s.status = 'spinning'
  s.lastMerge = null
  return !0
}

export function finishSpin(s) {
  if ('spinning' !== s.status) {
    return !1
  }
  const e = eventById(s.event.id)
  if (e.choice) {
    s.status = 'choice'
    return !0
  }
  s.gold += (e.goldG || 0) * goldUnit(s)
  s.event.claimed = !0
  beginBattle(s)
  return !0
}

function finalizeIntake(s, trial, returnTo) {
  s.roster = trial.roster
  s.nextId = trial.nextId
  s.unitRng = trial.unitRng
  s.merges = trial.merges
  s.lastMerge = trial.lastMerge
  for (const u of s.roster) {
    s.discovered.includes(u.type) || s.discovered.push(u.type)
  }
  if ('battle' === returnTo) {
    s.event.claimed = !0
    beginBattle(s)
  } else {
    s.status = returnTo
  }
  s.pending = null
}

function intake(s, type, count, returnTo, source) {
  const trial = clone(s)
  trial.status = 'choice'
  for (let i = 0; i < count; i++) {
    trial.roster.push(makeUnit(trial, type))
  }
  autoMerge(trial)
  if (bench(trial).length <= 8) {
    finalizeIntake(s, trial, returnTo)
    return !0
  }
  const priceChapter = 'spin' === source ? chapterOf(s) : (s.camp?.chapter ?? chapterOf(s))
  s.pending = {
    kind: 'intake',
    type,
    count,
    returnTo,
    source,
    trial: {
      roster: trial.roster,
      nextId: trial.nextId,
      unitRng: trial.unitRng,
      merges: trial.merges,
      lastMerge: trial.lastMerge,
    },
    conversion: Math.floor(procurePrice(type, priceChapter + 1) * count * 0.25),
  }
  s.status = 'capacity'
  return !1
}

export function choose(s, index) {
  if (
    'choice' !== s.status ||
    !Number.isInteger(index) ||
    index < 0 ||
    index >= s.event.choices.length ||
    s.event.claimed
  ) {
    return !1
  }
  const option = s.event.choices[index],
    e = eventById(s.event.id)
  if (option.coins) {
    s.gold += option.coins * goldUnit(s)
    s.event.claimed = !0
    beginBattle(s)
    return !0
  }
  if (e.recruitCopies) {
    0 === s.cleared && (s.tutorialPick = option.type)
    return intake(s, option.type, e.recruitCopies, 'battle', 'spin')
  }
  const u = s.roster.find((u) => u.id === option.unitId)
  if (!u || u.training >= 10 || teamLevel(s) + u.training >= 200) {
    return !1
  }
  u.training = Math.min(10, u.training + ('triple_U' === s.event.id ? 3 : 1))
  updateStats(u, Math.min(200, teamLevel(s) + u.training), !1)
  s.event.claimed = !0
  beginBattle(s)
  return !0
}

export function resolveCapacity(s, replaceId = null, convert = !1) {
  if ('capacity' !== s.status || !s.pending) {
    return !1
  }
  const p = s.pending
  if (convert) {
    if ('shop' === p.source) {
      s.gold += p.cost
      const offer = s.camp?.offers.find((x) => x.id === p.offerId)
      offer && (offer.sold = !1)
    } else {
      s.gold += p.conversion
    }
    const next = p.returnTo
    s.pending = null
    if ('battle' === next) {
      s.event.claimed = !0
      beginBattle(s)
    } else {
      s.status = next
    }
    return !0
  }
  const trial = clone(p.trial)
  const target = trial.roster.find((u) => u.id === replaceId && 'bench' === u.place)
  if (!target || target.captain) {
    return !1
  }
  trial.roster = trial.roster.filter((u) => u.id !== replaceId)
  if (bench(trial).length > 8) {
    p.trial = trial
    return !0
  }
  finalizeIntake(s, trial, p.returnTo)
  return !0
}

export function beginBattle(s) {
  if (!s.event?.claimed) {
    return !1
  }
  autoMerge(s)
  const spec = waveSpec(s.cleared)
  s.retrySnapshot = {
    waveRng: s.waveRng,
    unitRng: s.unitRng,
    nextId: s.nextId,
    battleRng: s.battleRng,
  }
  s.battle = prepareBattle(s, spec)
  s.status = 'battle'
  return !0
}

export function tick(s) {
  const events = stepBattle(s)
  'won' === s.status && settleVictory(s)
  return events
}

export function retry(s) {
  if ('defeat' !== s.status) {
    return !1
  }
  for (const u of s.roster) {
    u.hp = u.maxHp
  }
  const beforeWave = s.battle.spec
  if (s.retrySnapshot) {
    s.waveRng = s.retrySnapshot.waveRng
    s.unitRng = s.retrySnapshot.unitRng
    s.nextId = s.retrySnapshot.nextId
    s.battleRng = s.retrySnapshot.battleRng
  }
  s.battle = prepareBattle(s, beforeWave)
  s.status = 'battle'
  return !0
}

function campOffers(s, chapter) {
  const pool = unlocked(s),
    types = [
      s.wish,
      ...shuffled(
        s,
        pool.filter((t) => t !== s.wish),
        'offerRng',
      ).slice(0, 2),
    ]
  return types.map((type, id) => ({
    id,
    type,
    price: procurePrice(type, chapter + 1),
    sold: !1,
  }))
}

export function settleVictory(s) {
  if ('won' !== s.status) {
    return !1
  }
  const id = s.event.waveId
  if (s.rewardHistory.includes(id)) {
    return !1
  }
  const spec = s.battle.spec
  for (const u of s.roster) {
    const current = s.battle.units.find((x) => 1 === x.team && x.id === u.id)
    current && (u.hp = current.hp)
  }
  const chapterBoss = spec.chapterBoss ?? spec.boss,
    reward = CONFIG.economy.GByChapter[spec.chapter] * (spec.boss && !chapterBoss ? 3 : 1)
  s.gold += reward
  s.rewardHistory.push(id)
  s.cleared++
  s.score += 50
  s.lastVictory = {
    ...spec,
    gold: reward,
    kills: s.battle.units.filter((u) => 2 === u.team && u.hp <= 0).length,
  }
  refreshRoster(s)
  for (const u of s.roster) {
    u.hp = Math.min(u.maxHp, Math.max(0.5 * u.maxHp, u.hp + 0.2 * u.maxHp))
  }
  s.battle = null
  s.retrySnapshot = null
  s.event = null
  s.status = 'ready'
  autoDeploy(s)
  if (s.cleared % 8 === 0) {
    const G = CONFIG.economy.GByChapter[spec.chapter]
    s.gold += (chapterBoss ? 8 : 3) * G
    for (const u of s.roster) {
      u.hp = u.maxHp
    }
    const done = 400 === s.cleared
    s.camp = {
      chapter: spec.chapter,
      number: spec.camp + 1,
      boss: chapterBoss,
      offers: campOffers(s, spec.chapter),
      giftType: s.wish,
      giftCount: chapterBoss ? 3 : 1,
      finished: done,
    }
    intake(s, s.wish, chapterBoss ? 3 : 1, done ? 'finished' : 'camp', 'camp')
  }
  return !0
}

export function leaveCamp(s) {
  if ('camp' !== s.status) {
    return !1
  }
  s.status = 'ready'
  s.camp = null
  autoDeploy(s)
  return !0
}

export function buy(s, offerId) {
  if ('camp' !== s.status) {
    return !1
  }
  const offer = s.camp.offers.find((o) => o.id === offerId)
  if (!offer || offer.sold || s.gold < offer.price) {
    return !1
  }
  s.gold -= offer.price
  offer.sold = !0
  const accepted = intake(s, offer.type, 1, 'camp', 'shop')
  if (!accepted) {
    s.pending.cost = offer.price
    s.pending.offerId = offer.id
  }
  return !0
}

export function setWish(s, type) {
  if (!['ready', 'camp', 'defeat'].includes(s.status) || !unlocked(s).includes(type)) {
    return !1
  }
  if (s.wish !== type) {
    s.wish = type
    s.wishMiss = 0
  }
  return !0
}

export function manualMerge(s, ids) {
  if (!['ready', 'camp', 'defeat'].includes(s.status)) {
    return !1
  }
  const result = merge(s, ids, !0)
  result && autoDeploy(s)
  return !!result
}

export function pack(s) {
  return clone(s)
}

const uint = (x) => Number.isInteger(x) && x >= 0 && x <= 4294967295

const finiteArray = (a, n) => Array.isArray(a) && a.length === n && a.every(Number.isFinite)

const artIds = new Set(ART_LIBRARY.map((u) => u.id))

function validUnit(u, roster = !1) {
  return (
    !(
      !(u && TYPES.has(u.type) && uint(u.id) && 0 !== u.id && uint(u.star)) ||
      u.star > 3 ||
      !uint(u.training) ||
      u.training > 10
    ) &&
    !(!artIds.has(u.art) || (u.name && !BOSS_NAMES.includes(u.name) && '虹彩巨角王' !== u.name)) &&
    !(roster && (TYPES.get(u.type).is_boss || 1 !== u.team || !['field', 'bench'].includes(u.place))) &&
    !(
      !finiteArray(u.base, 18) ||
      !finiteArray(u.growth, 18) ||
      !finiteArray(u.stats, 18) ||
      ![u.hp, u.maxHp, u.level, u.promotionRoll, u.range].every(Number.isFinite) ||
      u.hp < 0 ||
      u.hp > u.maxHp ||
      u.maxHp <= 0 ||
      !uint(u.level) ||
      u.level > 200 ||
      u.promotionRoll < 0 ||
      u.promotionRoll >= 1 ||
      u.range < 1 ||
      !uint(u.attack) ||
      u.attack >= ATTACK_TYPES.length
    ) &&
    !!u.formation &&
    [u.formation.col, u.formation.row].every(Number.isInteger) &&
    u.formation.col >= 0 &&
    u.formation.col < 10 &&
    u.formation.row >= 10 &&
    u.formation.row < 16
  )
}

function validRoster(s, list, limit = 18) {
  if (
    !Array.isArray(list) ||
    list.length < 1 ||
    list.length > limit ||
    list.some((u) => !validUnit(u, !0)) ||
    new Set(list.map((u) => u.id)).size !== list.length
  ) {
    return !1
  }
  const deployed = list.filter((u) => 'field' === u.place)
  return (
    deployed.length > 0 &&
    deployed.length <= cap(s) &&
    new Set(deployed.map((u) => 10 * u.formation.row + u.formation.col)).size === deployed.length
  )
}

export function restore(raw) {
  try {
    const s = 'string' === typeof raw ? JSON.parse(raw) : clone(raw)
    if (
      s?.version !== VERSION ||
      !Number.isInteger(s.cleared) ||
      s.cleared < 0 ||
      s.cleared > 400 ||
      !['ready', 'spinning', 'choice', 'capacity', 'battle', 'defeat', 'camp', 'finished'].includes(s.status)
    ) {
      return null
    }
    for (const key of [
      'seed',
      'rng',
      'offerRng',
      'unitRng',
      'waveRng',
      'battleRng',
      'nextId',
      'gold',
      'score',
      'kills',
      'merges',
      'failures',
      'recruitMiss',
      'wishMiss',
    ]) {
      if (!Number.isFinite(s[key]) || s[key] < 0) {
        return null
      }
    }
    for (const key of ['seed', 'rng', 'offerRng', 'unitRng', 'waveRng', 'battleRng', 'nextId']) {
      if (!uint(s[key])) {
        return null
      }
    }
    if (!validRoster(s, s.roster) || bench(s).length > 8 || s.roster.some((u) => u.id > s.nextId)) {
      return null
    }
    if (
      !Array.isArray(s.discovered) ||
      s.discovered.some((t) => !TYPES.has(t)) ||
      !Array.isArray(s.rewardHistory) ||
      s.rewardHistory.length !== s.cleared ||
      s.rewardHistory.some((id, i) => id !== `${s.seed}:${i}`) ||
      !unlocked(s).includes(s.wish)
    ) {
      return null
    }
    if (s.event) {
      const e = eventById(s.event.id)
      if (
        !e ||
        s.event.waveId !== `${s.seed}:${s.cleared}` ||
        classify(s.event.reels) !== e.id ||
        !Array.isArray(s.event.choices) ||
        s.event.choices.length !== (e.choice ? 3 : 0) ||
        'boolean' !== typeof s.event.claimed
      ) {
        return null
      }
      if (
        s.event.choices.some(
          (o) =>
            !o ||
            !(e.recruitCopies
              ? unlocked(s).includes(o.type)
              : 3 === o.coins ||
                (uint(o.unitId) &&
                  o.unitId > 0 &&
                  o.unitId <= s.nextId &&
                  (s.event.claimed || s.roster.some((u) => u.id === o.unitId)))),
        )
      ) {
        return null
      }
    }
    if (['spinning', 'choice', 'battle', 'defeat'].includes(s.status) && !s.event) {
      return null
    }
    if (['spinning', 'choice'].includes(s.status) && s.event.claimed) {
      return null
    }
    if (['battle', 'defeat'].includes(s.status)) {
      const b = s.battle
      if (
        !s.event.claimed ||
        !b ||
        b.spec?.index !== s.cleared ||
        b.waveId !== s.event.waveId ||
        !uint(b.tick) ||
        !uint(b.lastDamageTick) ||
        !Number.isFinite(b.damage) ||
        !b.bonus ||
        !b.traitLevels ||
        !Array.isArray(b.units) ||
        b.units.length > 60 ||
        !Array.isArray(b.reserve) ||
        b.reserve.length > 40 ||
        !Array.isArray(b.pending) ||
        b.pending.length > 80 ||
        !s.retrySnapshot
      ) {
        return null
      }
      if (
        !['waveRng', 'unitRng', 'nextId', 'battleRng'].every((key) => uint(s.retrySnapshot[key])) ||
        4 !== Object.keys(s.retrySnapshot).length
      ) {
        return null
      }
      if (void 0 !== b.spec.rhythm && 2 !== b.spec.rhythm) {
        return null
      }
      const expectedSpec = waveSpec(s.cleared, 2 === b.spec.rhythm ? 2 : 1),
        expectedBonus = battleBonus(s.event.id),
        specKeys = [
          'chapter',
          'camp',
          'wave',
          'boss',
          'count',
          'level',
          ...(2 === b.spec.rhythm ? ['chapterBoss', 'encounter'] : []),
        ]
      if (
        Object.keys(expectedBonus).some((k) => b.bonus[k] !== expectedBonus[k]) ||
        CONFIG.traits.some((t) => !uint(b.traitLevels[t.id]) || b.traitLevels[t.id] > t.thresholds.length) ||
        specKeys.some((k) => b.spec[k] !== expectedSpec[k])
      ) {
        return null
      }
      const all = [...b.units, ...b.reserve]
      if (
        all.some((u) => !validUnit(u)) ||
        new Set(all.map((u) => u.id)).size !== all.length ||
        all.some((u) => u.id > s.nextId)
      ) {
        return null
      }
      if (
        b.units.some(
          (u) =>
            ![u.col, u.row, u.cooldown, u.shield, u.attacks].every(Number.isFinite) ||
            u.col < 0 ||
            u.col > 9 ||
            u.row < 0 ||
            u.row > 15 ||
            u.shield < 0,
        )
      ) {
        return null
      }
      if (
        b.pending.some(
          (p) =>
            !uint(p.at) ||
            !finiteArray(p.from, 2) ||
            !finiteArray(p.to, 2) ||
            !Array.isArray(p.hits) ||
            p.hits.some((h) => !uint(h.id) || !Number.isFinite(h.amount) || h.amount < 0),
        )
      ) {
        return null
      }
    }
    if ('capacity' === s.status) {
      const p = s.pending
      if (
        !p ||
        'intake' !== p.kind ||
        !['spin', 'shop', 'camp'].includes(p.source) ||
        !['battle', 'camp', 'finished'].includes(p.returnTo) ||
        !validRoster(s, p.trial?.roster, 22) ||
        !uint(p.trial.nextId) ||
        !uint(p.trial.unitRng) ||
        !uint(p.trial.merges) ||
        !Number.isFinite(p.conversion) ||
        p.conversion < 0
      ) {
        return null
      }
      if ('battle' === p.returnTo && (!s.event || s.event.claimed)) {
        return null
      }
      if (
        'shop' === p.source &&
        (!Number.isFinite(p.cost) || p.cost < 0 || !s.camp?.offers.some((o) => o.id === p.offerId))
      ) {
        return null
      }
    }
    return !s.camp ||
      (Array.isArray(s.camp.offers) &&
        3 === s.camp.offers.length &&
        !s.camp.offers.some(
          (o) =>
            !unlocked(s).includes(o.type) ||
            !Number.isFinite(o.price) ||
            o.price < 0 ||
            'boolean' !== typeof o.sold,
        ))
      ? ('camp' === s.status && (!s.camp || s.cleared % 8)) ||
        ('finished' === s.status && 400 !== s.cleared) ||
        (400 === s.cleared && !['capacity', 'finished'].includes(s.status))
        ? null
        : s
      : null
  } catch {
    return null
  }
}

export function aiAction(s) {
  if ('ready' === s.status) {
    const merges = mergeGroups(s, !0)
    merges.length && manualMerge(s, merges[0])
    const wishUnits = s.roster.filter((u) => u.type === s.wish)
    if (wishUnits.some((u) => 3 === u.star)) {
      const choices = field(s)
        .filter((u) => u.star < 3)
        .sort((a, b) => a.star - b.star || a.id - b.id)
      choices.length && setWish(s, choices[0].type)
    }
    return spin(s)
  }
  if ('spinning' === s.status) {
    return finishSpin(s)
  }
  if ('choice' === s.status) {
    const options = s.event.choices
    let pick = options.findIndex((o) => o.type === s.wish)
    pick < 0 && (pick = options.findIndex((o) => o.type === s.tutorialPick))
    pick < 0 && (pick = 0)
    return choose(s, pick)
  }
  if ('capacity' === s.status) {
    const p = s.pending
    const replace = p.trial.roster
      .filter((u) => 'bench' === u.place && !u.captain && u.type !== s.wish)
      .sort((a, b) => a.star - b.star || a.training - b.training)[0]
    return resolveCapacity(s, replace?.id, !replace)
  }
  if ('defeat' === s.status) {
    return retry(s)
  }
  if ('camp' === s.status) {
    const wish = s.camp.offers.find((o) => o.type === s.wish && !o.sold && s.gold >= o.price)
    return wish ? buy(s, wish.id) : leaveCamp(s)
  }
  return !1
}
