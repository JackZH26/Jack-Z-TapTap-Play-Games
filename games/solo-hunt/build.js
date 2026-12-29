const houses = [
  ['冰梭', '风盘', '扇列', '穿心', '急奏', '蓄步', '追星', '巡灯', '蜂蜡', '风衣', '脚铃', '合流镜'],
  ['焰轮', '跳电', '外扩', '长弧', '回声', '群星', '燃纸', '霜铃', '双生芯', '纸壳', '裂响铃', '倒流铜芯'],
  ['陨针', '余烬线', '压心', '复写', '独照', '坚守', '断章', '返潮', '远星', '岩背', '余温衣', '黑曜扣'],
]

export const crests = ['疾风', '炽火', '磐石']

export const traits = [
  ['攻速 +18%', '每四次普攻追加一枚追矢'],
  ['主技 +16%', '三灯后 5 秒主技再加 45%'],
  ['护甲 +3', '停步首发震出余震，冷却 3 秒'],
]

export const kind = (k) => houses.findIndex((a) => a.includes(k))

export function sets(kit) {
  const totals = [0, 0, 0]
  for (const k of kit) {
    const n = kind(k)
    n >= 0 && totals[n]++
  }
  return totals
}

export const seals = [
  {
    name: '响箭',
    effect: '普攻 +32% · 主技 −9%',
    dart: 32,
    spell: -9,
  },
  {
    name: '碎星',
    effect: '暴击 +12% · 护甲 −2',
    crit: 12,
    armor: -2,
  },
  {
    name: '流光',
    effect: '攻速 +24% · 普攻 −9%',
    rate: 24,
    dart: -9,
  },
  {
    name: '烈印',
    effect: '主技 +20% · 生命 −8%',
    spell: 20,
    hp: -8,
  },
  {
    name: '复调',
    effect: '施法速度 +18% · 攻速 −8%',
    cadence: 18,
    rate: -8,
  },
  {
    name: '沉铁',
    effect: '护甲 +4 · 移速 −6%',
    armor: 4,
    speed: -6,
  },
  {
    name: '春芽',
    effect: '生命 +18% · 主技 −5%',
    hp: 18,
    spell: -5,
  },
  {
    name: '长风',
    effect: '移速 +12% · 三灯伤害 +40%',
    speed: 12,
    flare: 40,
  },
  {
    name: '余利',
    effect: '每房多得 1 灰 · 普攻 −8%',
    yield: 1,
    dart: -8,
  },
]

export function bonusStats(kit, marks) {
  const [wind, fire, rock] = sets(kit)
  const stats = {
    dart: 0,
    spell: fire >= 2 ? 16 : 0,
    rate: wind >= 2 ? 18 : 0,
    armor: rock >= 2 ? 3 : 0,
    crit: 5,
    cadence: 0,
    hp: 0,
    speed: 0,
    flare: 0,
    yield: 0,
    wind: wind >= 4,
    fire: fire >= 4,
    rock: rock >= 4,
  }
  for (const [i, n] of Object.entries(marks)) {
    for (const k of Object.keys(seals[i] || {})) {
      'number' === typeof seals[i][k] && (stats[k] += n * seals[i][k])
    }
  }
  return stats
}

export function mitigation(armor) {
  return armor >= 0 ? 20 / (20 + armor) : 1 - armor / (20 - armor)
}

export function workshop(g) {
  const available = (i) => (g.marks[i] || 0) < 2 && (8 !== i || g.room < 15)
  const stock = []
  for (const pool of [
    [0, 1, 2, 3, 4],
    [5, 6, 7, 8],
    [0, 1, 2, 3, 4, 5, 6, 7, 8],
  ]) {
    const a = pool.filter((i) => available(i) && !stock.includes(i))
    a.length && stock.push(a[(g.origin + 7 * g.room + 3 * stock.length) % a.length])
  }
  return stock
}

export const price = (g, i) => (8 === i ? 5 : 3) + 2 * (g.marks[i] || 0)

export const refreshCost = (g) => 2 + g.rolls
