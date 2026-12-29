import { CONFIG, random, shuffled, unlocked, field, teamLevel } from './rules.js'

export const SYMBOLS = {
  A: {
    name: '脚印',
    color: '#7ba17b',
  },
  C: {
    name: '金币',
    color: '#d1a35e',
  },
  U: {
    name: '训练',
    color: '#8bafbf',
  },
  E: {
    name: '伙伴',
    color: '#c8979e',
  },
  H: {
    name: '爱心',
    color: '#d78b9c',
  },
  S: {
    name: '护盾',
    color: '#8aafc7',
  },
}

export function classify(reels) {
  if (3 !== reels.length || reels.some((x) => !SYMBOLS[x])) {
    throw Error('Invalid reels')
  }
  const counts = {}
  for (const x of reels) {
    counts[x] = (counts[x] || 0) + 1
  }
  const triple = Object.keys(counts).find((k) => 3 === counts[k])
  if (triple) {
    return 'triple_' + triple
  }
  const pair = Object.keys(counts).find((k) => 2 === counts[k])
  if (pair) {
    return 'pair_' + pair
  }
  const mixed = 'mixed_' + [...reels].sort().join('')
  return CONFIG.events.some((e) => e.id === mixed) ? mixed : 'mixed_default'
}

export const eventById = (id) => CONFIG.events.find((e) => e.id === id)

export function weighted(s, exclude = null) {
  const list = CONFIG.symbols.filter((x) => x.id !== exclude),
    total = list.reduce((n, x) => n + x.weight, 0)
  let x = random(s) * total
  for (const item of list) {
    x -= item.weight
    if (x < 0) {
      return item.id
    }
  }
  return list.at(-1).id
}

export function candidates(s, event) {
  if (event.recruitCopies) {
    if (0 === s.cleared) {
      return [1, 4, 11].map((type) => ({
        type,
      }))
    }
    if (2 === s.cleared) {
      return [s.tutorialPick || 1, 33, 4, 11]
        .filter((v, i, a) => a.indexOf(v) === i)
        .slice(0, 3)
        .map((type) => ({
          type,
        }))
    }
    const pool = unlocked(s)
    let chosen
    chosen =
      pool.includes(s.wish) && (s.wishMiss >= 2 || random(s, 'offerRng') < 0.5)
        ? [
            s.wish,
            ...shuffled(
              s,
              pool.filter((x) => x !== s.wish),
              'offerRng',
            ).slice(0, 2),
          ]
        : shuffled(s, pool, 'offerRng').slice(0, 3)
    s.wishMiss = chosen.includes(s.wish) ? 0 : s.wishMiss + 1
    return chosen.map((type) => ({
      type,
    }))
  }
  if (event.choice) {
    const list = shuffled(
      s,
      field(s).filter((u) => u.training < 10 && teamLevel(s) + u.training < 200),
      'offerRng',
    )
      .slice(0, 3)
      .map((u) => ({
        unitId: u.id,
      }))
    while (list.length < 3) {
      list.push({
        coins: 3,
      })
    }
    return list
  }
  return []
}

export function roll(s) {
  let reels,
    reason = 'random'
  if (s.cleared < 3) {
    reels = 1 === s.cleared ? ['U', 'U', 'C'] : ['E', 'E', 'C']
    reason = 'tutorial'
  } else if (s.recruitMiss >= 2) {
    reels = shuffled(s, ['E', 'E', weighted(s, 'E')])
    reason = 'pity'
  } else {
    reels = [weighted(s), weighted(s), weighted(s)]
  }
  const event = eventById(classify(reels))
  s.recruitMiss = event.recruitCopies ? 0 : s.recruitMiss + 1
  return {
    waveId: `${s.seed}:${s.cleared}`,
    id: event.id,
    reels,
    reason,
    choices: candidates(s, event),
    claimed: !1,
  }
}

export function battleBonus(id) {
  return {
    advance: 0,
    first: 0,
    damage: 0,
    heal: 0,
    shield: 0,
    frontShield: 0,
    overflow: 0,
    ...{
      triple_A: {
        advance: 2,
        first: 0.2,
      },
      pair_A: {
        advance: 1,
        first: 0.1,
      },
      triple_H: {
        heal: 0.5,
        overflow: 0.1,
      },
      pair_H: {
        heal: 0.25,
        overflow: 0.05,
      },
      triple_S: {
        shield: 0.2,
      },
      pair_S: {
        shield: 0.1,
      },
      mixed_ACE: {
        frontShield: 0.05,
      },
      mixed_AEU: {
        damage: 0.05,
      },
      mixed_AHS: {
        heal: 0.1,
        shield: 0.05,
      },
      mixed_CEU: {
        damage: 0.05,
      },
      mixed_CHS: {
        heal: 0.1,
      },
      mixed_HSU: {
        damage: 0.05,
        shield: 0.05,
      },
      mixed_ACU: {
        first: 0.1,
      },
      mixed_AEH: {
        heal: 0.15,
        frontShield: 0.05,
      },
      mixed_CES: {
        frontShield: 0.05,
      },
      mixed_default: {
        heal: 0.05,
      },
    }[id],
  }
}
