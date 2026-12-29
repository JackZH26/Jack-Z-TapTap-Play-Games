import { MAPS } from './data.js'

import { CONFIG, CHAPTERS, TYPES, BOSS_NAMES, makeUnit, random } from './rules.js'

export const WAVE_NAMES = [
  '林间招呼',
  '伙伴同行',
  '成长试身手',
  '远方来客',
  '软团大巡游',
  '精英小队',
  '快乐大扫除',
  '营地守护战',
]

const pools = [
  [11, 13, 14, 15, 4],
  [12, 13, 14, 15, 16, 17, 18],
  [15, 16, 22, 23, 24, 25, 26, 28, 44],
  [17, 18, 24, 25, 27, 28, 29, 45, 46],
  [22, 23, 27, 28, 29, 30, 31, 44, 45, 46, 47, 48],
]

export const BOSS_GROUPS = [
  {
    id: 'solo',
    name: '独行巨兽',
    count: 0,
    hp: 1.25,
  },
  {
    id: 'guards',
    name: '近卫护送',
    count: 4,
    hp: 0.95,
  },
  {
    id: 'archers',
    name: '远程掩护',
    count: 3,
    hp: 1.05,
  },
  {
    id: 'swarm',
    name: '小怪围拥',
    count: 6,
    hp: 0.8,
  },
  {
    id: 'mixed',
    name: '混编小队',
    count: 4,
    hp: 0.9,
  },
]

const bossArts = ['B01', 'B02', 'B03', 'B05', 'B06', 'B07']

export function waveSpec(index, rhythm = 2) {
  if (!Number.isInteger(index) || index < 0 || index >= 400) {
    throw Error('Wave outside campaign')
  }
  const chapter = Math.floor(index / 80),
    camp = Math.floor((index % 80) / 8),
    wave = index % 8,
    chapterBoss = 9 === camp && 7 === wave,
    boss = 1 === rhythm ? chapterBoss : (index + 1) % 5 === 0
  const group = boss && !chapterBoss ? BOSS_GROUPS[(Math.floor((index + 1) / 5) - 1) % BOSS_GROUPS.length] : null
  const count =
    index < 3
      ? 6 + 2 * index
      : chapterBoss
        ? 8
        : group
          ? group.count
          : 4 === wave || 6 === wave
            ? 24 + 2 * chapter
            : 5 === wave
              ? 10 + chapter
              : 12 + chapter
  const source = MAPS[chapter].filter((r) => 2 === r[4] && Math.floor(r[1] / 160) === camp)
  return {
    index,
    chapter,
    camp,
    wave,
    boss,
    name: chapterBoss ? BOSS_NAMES[chapter] : group ? `Boss · ${group.name}` : WAVE_NAMES[wave],
    theme: CHAPTERS[chapter],
    count,
    level: Math.max(0, Math.floor(index / 2) - 5),
    sourceChapter: chapter,
    sourceSegment: camp,
    sourceRecords: source.length,
    pool: pools[chapter],
    ...(2 === rhythm
      ? {
          rhythm,
          chapterBoss,
          encounter: chapterBoss ? 'royal' : group?.id || 'normal',
        }
      : {}),
  }
}

export function createEnemies(s, spec) {
  const result = []
  for (let i = 0; i < spec.count; i++) {
    let pool = spec.pool
    const role = 'mixed' === spec.encounter ? (i < 2 ? 'guards' : 'archers') : spec.encounter
    'guards' === role
      ? (pool = pool.filter((t) => [11, 12, 17, 18, 22, 26, 29, 31].includes(t)))
      : 'archers' === role
        ? (pool = pool.filter((t) => TYPES.get(t).damage_channel >= 3 && TYPES.get(t).damage_channel < 7))
        : 'swarm' === role && (pool = pool.filter((t) => TYPES.get(t).damage_channel < 3))
    pool.length || (pool = spec.pool)
    const type = spec.index < 3 ? (i % 4 === 3 ? 13 : 11) : pool[Math.floor(random(s, 'waveRng') * pool.length)]
    const elite = 5 === spec.wave && 0 === i
    const u = makeUnit(s, type, {
      team: 2,
      place: 'enemy',
      level: Math.max(0, spec.level - (elite ? 0 : 3)),
      quality: 1,
      hpScale: elite ? 0.9 : 0.65,
    })
    u.elite = elite
    if (spec.index > 7 && i % 3 === 0) {
      const variants = [
        'C01',
        'C03',
        'C04',
        'C05',
        'C06',
        'C16',
        'C17',
        'C18',
        'C19',
        'C20',
        'C21',
        'C22',
        'C23',
        'C24',
        'C25',
        'C26',
        'C27',
        'C28',
        'C29',
        'C30',
        'C31',
        'C32',
        'C33',
        'C34',
        'C35',
        'C36',
        'C37',
        'C38',
        'C39',
        'C40',
        'C41',
        'C42',
        'C43',
        'C44',
        'C45',
        'C46',
        'C47',
        'C48',
        'C49',
        'C50',
        'C51',
      ]
      u.art = variants[(3 * spec.index + i) % variants.length]
    }
    u.source = {
      chapter: spec.sourceChapter,
      segment: spec.sourceSegment,
      template: type,
    }
    result.push(u)
  }
  if (spec.boss) {
    const group = 2 !== spec.rhythm || spec.chapterBoss ? null : BOSS_GROUPS.find((g) => g.id === spec.encounter),
      progress = ((spec.index % 80) + 1) / 80
    const health = CONFIG.comfortPrototype.bossHealth,
      type = 66 + spec.chapter
    const sourceScale =
      (group ? (0.22 + 0.35 * progress) * group.hp : CONFIG.comfortPrototype.enemyHpScale.boss) *
      health.sourceMultiplier
    const waveHp =
      health.waveBase * (spec.index + 1) ** health.waveExponent * (group ? group.hp : health.chapterMultiplier)
    const hpScale = Math.max(sourceScale, waveHp / TYPES.get(type).life_base)
    const u = makeUnit(s, type, {
      team: 2,
      place: 'enemy',
      quality: 1,
      hpScale,
    })
    u.boss = !0
    u.name = BOSS_NAMES[spec.chapter]
    if (group) {
      u.encounterScale = 0.45 + 0.45 * progress
      u.stats[0] *= u.encounterScale
      for (let n = 8; n < 18; n++) {
        u.stats[n] *= u.encounterScale
      }
      const look = (Math.floor((spec.index + 1) / 5) - 1 + spec.chapter) % bossArts.length
      u.art = bossArts[look]
      u.name = BOSS_NAMES[look] || '虹彩巨角王'
    } else if (4 === spec.chapter && s.seed % 2) {
      u.art = 'B07'
      u.name = '虹彩巨角王'
    }
    result.unshift(u)
  }
  return result
}
