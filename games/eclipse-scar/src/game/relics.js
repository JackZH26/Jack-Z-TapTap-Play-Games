// IDs 0..9 and slot order are part of the original scarSave2 format.
export const slots = ['圣器', '面具', '胸甲', '靴', '戒指', '圣印']
export const quality = ['凡品', '魔法', '稀有', '传奇', '神话']
export const hues = ['#d8e5ec', '#69c3ff', '#c698ff', '#ffc563', '#ff8964']
export const houses = ['斩钟', '贯星', '回澜', '霜翼', '烬轮', '天罚', '三影', '护盾', '连斩']
export const colors = [
  '#ffd788',
  '#9fe7ff',
  '#a9b8ff',
  '#7ce5ff',
  '#ff8653',
  '#ffeab6',
  '#c8a3ff',
  '#96e5d5',
  '#ffd2ae',
]
const former = [
  '末爆穿透',
  '二影盾消退时留一影',
  '涉水时不减速',
  '破盾冷却返还半秒',
  '第三爆重演，护盾缩短',
  '孤立精英前两击增伤',
  '长跑停步留下冰面',
  '红月轮斩变为高伤外环',
  '单影也能引爆',
  '逆序影爆，首响强化',
]
const texts = {
  rays: (n) => '射出 ' + n + ' 束穿透圣光',
  nova: (n) => '震荡周围 ' + (n / 22.5).toFixed(1) + ' 米',
  ward: (n) => '获得 ' + n + ' 点护盾',
  cut: (n) => '最强敌人受 ' + n + '% 追斩',
  burn: (n) => '在目标处燃烧 ' + n + ' 段',
  freeze: (n) => '冻结近敌 ' + n + ' 秒，首领减速',
  haste: (n) => '移速提升 35%，持续 ' + n + ' 秒',
  pull: (n) => '牵引 ' + (n / 22.5).toFixed(1) + ' 米内的杂兵',
  leech: (n) => '回复 ' + n + ' 生命',
  refund: (n) => '主技冷却缩短 ' + n + ' 秒',
  storm: (n) => '落雷连锁 ' + n + ' 个目标',
  orbit: (n) => '召唤 ' + n + ' 枚环绕剑刃',
  mark: (n) => '目标易伤 30%，持续 ' + n + ' 秒',
  echo: (n) => '延迟引爆 ' + n + ' 次',
  mirror: (n) => '向身后打出 ' + n + ' 道光刃',
  shard: (n) => '向前扇射 ' + n + ' 枚冰刺',
  execute: (n) => '追击生命低于 ' + n + '% 的敌人',
  twin: (n) => '闪击最远的 ' + n + ' 个敌人',
}
const calls = {
  cast: '施放主技',
  third: '连斩第三击',
  full: '三影回爆',
  guard: '收影成盾',
  dash: '奔跑停步',
  block: '剑返',
  break: '护盾破裂',
  wound: '受到伤害',
  double: '收取第二影',
  first: '连斩起手',
}
export const relics = []
function add(name, slot, q, house, on, power, n) {
  const id = relics.length
  relics.push({
    id,
    name,
    slot,
    q,
    house,
    on,
    power,
    n,
    when: calls[on] || houses[house],
    desc: texts[power](n),
    legacy: former[id] || '',
  })
}
// Chapter relics keep their original powers and gain a signature activation.
add('彩窗圣印', 5, 3, 1, 'cast', 'rays', 5)
add('缄默胸甲', 2, 3, 7, 'guard', 'orbit', 4)
add('泥行靴', 3, 3, 2, 'dash', 'pull', 146)
add('沉骨戒', 4, 3, 7, 'break', 'nova', 132)
add('遗容', 1, 3, 6, 'full', 'echo', 2)
add('赎金戒', 4, 3, 8, 'third', 'cut', 170)
add('冻土靴', 3, 3, 3, 'dash', 'shard', 7)
add('空钟', 0, 3, 0, 'cast', 'nova', 138)
add('焦冠', 1, 3, 4, 'cast', 'burn', 4)
add('逆祷', 0, 3, 5, 'full', 'storm', 6)
// Each line is a build. Columns are intentionally authored as a pool of
// alternatives, including competing slots. Two pieces activate a resonance.
const rows = [
  `晚祷铃 0 ward 3
报晓指环 4 refund .15
回声铁靴 3 haste 1.8
守钟人 2 pull 108
暮鸦 1 echo 1
破晓之印 5 storm 3
鸣沙戒 4 freeze .65
裂钟胸甲 2 rays 4
丧钟 0 orbit 5
无声弥撒 5 echo 3`,
  `星石 5 cut 35
猎户戒 4 haste 1.2
逆光面具 1 mirror 2
北辰靴 3 refund .28
瞭望者 2 mark 2.5
陨星 0 echo 1
天穹之眼 1 twin 3
裂帛指环 4 shard 6
长夜刻印 5 storm 5
白昼彗星 0 rays 9`,
  `渡船铃 0 leech 1
涟漪 4 ward 3
夜航者 3 freeze .45
潮汐面具 1 haste 2
河床胸甲 2 nova 86
亡舟之印 5 burn 2
漩涡戒 4 echo 2
深井之足 3 storm 4
溺王之心 2 pull 194
吞海 0 orbit 7`,
  `霜花 4 ward 4
冰棘面具 1 cut 45
雪行靴 3 haste 2.2
冻枝刻印 5 refund .24
北境银甲 2 nova 96
融雪戒 4 leech 4
白鸟之喙 1 rays 3
寒潮之步 3 mirror 5
冰棺 0 freeze 1.4
永夜极光 5 shard 11`,
  `火种 5 haste 1.3
煤灰指环 4 cut 40
焚风靴 3 pull 102
守炉甲 2 ward 7
赤瞳 1 mark 3
琥珀火舌 0 rays 4
焦土之印 5 echo 2
熔金戒 4 leech 6
灰烬王袍 2 execute 24
不熄之日 0 burn 7`,
  `斑驳圣像 0 ward 4
闪银戒 4 refund .18
判官靴 3 nova 82
云幕胸甲 2 haste 2.4
神谕之眼 1 cut 90
雷痕 5 twin 3
赦免戒 4 mark 4
断罪之靴 3 echo 2
天秤 1 execute 31
末日审判 5 storm 8`,
  `遗影 1 ward 5
夜露戒 4 haste 1.6
寻迹靴 3 pull 118
失名者 2 leech 3
雾中镜 0 mirror 4
缚魂印 5 freeze .9
银月戒 4 refund .72
三相面具 1 rays 6
葬夜胸甲 2 storm 7
蚀月之心 0 echo 4`,
  `灰布甲 2 leech 1
巡礼靴 3 haste 1.5
誓言指环 4 refund .25
静默之印 5 ward 5
悔罪面具 1 freeze .7
殉道之钟 0 nova 107
荆棘胸甲 2 burn 3
回天戒 4 storm 4
不屈之路 3 orbit 5
圣骸 5 rays 8`,
  `旧勋章 5 cut 32
铁卫 2 ward 3
疾行靴 3 haste 1.4
琉璃片 4 refund .22
流亡面具 1 twin 2
狼牙铃 0 burn 2
灰狼戒 4 execute 18
夜猎者 3 mirror 4
千面之王 1 orbit 5
王血誓约 0 rays 7`,
]
rows.forEach((r, g) =>
  r.split('\n').forEach((line, i) => {
    const [name, slot, power, value] = line.split(' ')
    add(
      name,
      +slot,
      Math.floor(i / 2),
      g,
      g < 6 ? 'skill' : g === 6 ? 'full' : g === 7 ? 'guard' : 'third',
      power,
      +value,
    )
  }),
)
export const bonds = [
  ['余音', 'echo', 1],
  ['星雨', 'twin', 3],
  ['逆流', 'pull', 155],
  ['冰葬', 'nova', 112],
  ['复燃', 'burn', 3],
  ['雷暴', 'storm', 4],
  ['影刃', 'orbit', 4],
  ['庇佑', 'ward', 8],
  ['剑鸣', 'rays', 3],
].map(([name, power, n], house) => ({
  id: 100 + house,
  name,
  house,
  n,
  power,
  desc: texts[power](n),
  when: houses[house],
  on: house < 6 ? 'skill' : ['full', 'guard', 'third'][house - 6],
}))
export const baseName = ['晚祷', '泪痕', '誓约', '渡鸦', '旧梦', '余烬']
export const rank = (a) => relics[a?.id]?.q ?? (a?.roll ? 2 : 0)
export const make = (id, i, slot = 0, roll) => ({
  id,
  slot: relics[id]?.slot ?? slot,
  tier: i + 1,
  roll: roll ?? [0, 1, 3, 6, 8][relics[id]?.q || 0],
})
export const nameOf = (a) =>
  a ? relics[a.id]?.name || bonds[a.id - 100]?.name || baseName[a.slot] + slots[a.slot] : '未穿戴'
export const roman = (t) => 'ⅠⅡⅢⅣⅤ'[t - 1] || ''
export function statsOf(a) {
  if (!a) return ''
  let t = a.tier
  return (
    [
      '攻击 +' + [0, 6, 14, 24, 36, 50][t],
      '生命 +' + 5 * t,
      '生命 +' + 5 * t,
      '移速 +' + t + '%',
      '范围 +' + 2 * t + '%',
      '护盾时长 +' + t / 10 + '秒',
    ][a.slot] + (a.roll ? '　攻击 +' + a.roll + '%' : '')
  )
}
export const worth = (a) => [1, 2, 3, 8, 14][rank(a)]
export function loadout(kit) {
  const mods = kit.map((a) => relics[a?.id]).filter(Boolean)
  const count = houses.map((_, i) => mods.filter((v) => v.house === i).length)
  return {
    mods: [...mods, ...bonds.filter((b) => count[b.house] >= 2)],
    count,
    glow: mods.sort((a, b) => b.q - a.q).find((v) => v.q >= 3),
  }
}
export function matches(r, event, spell) {
  return r.on === event && (r.on !== 'skill' || r.house === spell)
}
export const chapterPool = (i) =>
  relics.filter((x) =>
    x.id < 10 ? x.id >> 1 === i : (x.house + Math.floor((x.id % 10) / 2) + (x.id % 2) * 2) % 5 === i,
  )

// Manual suggestions and one-tap outfits share the same equipment weights.
export const capacity = 120
// Different affixes open different builds, even when the relic id matches.
const ident = (a) => (a.id < 0 ? 'legacy' + a.slot : a.id) + ':' + a.rune
function compatible(r, skill) {
  return r && (r.on !== 'skill' || r.house === skill)
}
// Use tenths so equal builds stay equal regardless of order.
function value(a, spell) {
  if (!a) return 0
  const r = relics[a.id]
  const base =
    (a.tier + 0.7 * (a.temper || 0) + 0.65 * (a.asc || 0)) * (a.slot === 0 ? 80 : 30) +
    (a.roll || 0) * 14 +
    (a.asc || 0) * 42 +
    (a.rune === 0 ? 15 : 0)
  return base + (compatible(r, spell) ? 50 + rank(a) * 30 + (r.house === spell ? 60 : 0) : 0)
}
function utility(kit, spell) {
  const score = kit.reduce((n, a) => n + value(a, spell), 0)
  return score + loadout(kit).mods.filter((r) => r.id >= 100 && compatible(r, spell)).length * 220
}

// Only the current skill and the three universal bonds can activate. Each
// count saturates at two. For a given prefix, at most 3^4 states can affect
// future slots. Keep the best one, preferring fewer changes on exact ties.
export function bestKit({ kit, bag, spell }) {
  const digit = houses.map((_, i) => (i === spell ? 1 : i >= 6 ? 3 ** (i - 5) : 0))
  const options = kit.map((a) => [a])
  for (const a of bag) if (!a.locked && options[a.slot] && !kit[a.slot]?.locked) options[a.slot].push(a)
  const better = (a, b) => !b || a.score > b.score || (a.score === b.score && a.swaps < b.swaps)
  let states = new Map([[0, { score: 0, swaps: 0, items: [] }]])
  for (const choices of options) {
    const next = new Map()
    for (const a of choices) {
      const step = digit[relics[a?.id]?.house] || 0,
        points = value(a, spell)
      for (const [id, path] of states) {
        const n = step ? Math.floor(id / step) % 3 : 2
        const key = n === 2 ? id : id + step
        const score = path.score + points + (n === 1 ? 220 : 0)
        const swaps = path.swaps + (a === choices[0] ? 0 : 1)
        if (better({ score, swaps }, next.get(key)))
          next.set(key, { score, swaps, items: [...path.items, a] })
      }
    }
    states = next
  }
  let best
  for (const state of states.values()) if (better(state, best)) best = state
  return best
}

export function equipBest(save) {
  const { items, swaps } = bestKit(save)
  if (!swaps) return null
  const previous = { kit: save.kit, bag: save.bag }
  const incoming = new Set(items.filter((a, i) => a !== save.kit[i]))
  const outgoing = save.kit.filter((a, i) => a && items[i] !== a)
  save.bag = save.bag.filter((a) => !incoming.has(a)).concat(outgoing)
  save.kit = items
  return { previous, incoming }
}
export function recommend(save) {
  const { kit, spell } = save,
    before = utility(kit, spell),
    strongest = new Map(),
    book = loadout(kit)
  for (const a of save.bag) {
    const r = relics[a.id],
      prior = kit[a.slot]
    if (!prior && !compatible(r, spell) && !a.roll && a.tier === 1) continue
    const trial = kit.slice()
    trial[a.slot] = a
    const gain = utility(trial, spell) - before
    if (gain < 10 || strongest.get(a.slot)?.gain >= gain) continue
    const pair =
      r &&
      book.count[r.house] === 1 &&
      relics[prior?.id]?.house !== r.house &&
      compatible(bonds[r.house], spell)
    const reason = pair
      ? '激活「' + bonds[r.house].name + '」'
      : r?.house === spell
        ? '契合「' + houses[spell] + '」'
        : !prior
          ? '填补' + slots[a.slot] + '空位'
          : ident(prior) === ident(a)
            ? '同名属性更高'
            : rank(a) > rank(prior) && compatible(r, spell)
              ? '品质提升'
              : '综合收益提升'
    strongest.set(a.slot, { a, gain, reason })
  }
  const picks = new Map([...strongest.values()].sort((a, b) => b.gain - a.gain).map((v) => [v.a, v.reason]))
  // A low-tier partner can complete a different skill before the next ritual.
  // Point it out without treating a dormant bonus as active.
  for (const [school, n] of book.count.entries()) {
    if (n !== 1 || school === spell || school >= 6) continue
    const partner = save.bag
      .filter((a) => relics[a.id]?.house === school && relics[kit[a.slot]?.id]?.house !== school)
      .sort((a, b) => rank(b) - rank(a) || b.tier - a.tier || b.roll - a.roll)[0]
    if (partner) picks.set(partner, '换用' + houses[school] + '可共鸣')
  }
  return picks
}
export function recycle(save) {
  const removed = [],
    result = { removed, ash: 0 }
  if (save.bag.length < capacity) return result
  const protect = recommend(save),
    best = new Map()
  for (const a of [...save.kit, ...save.bag]) {
    if (!a) continue
    const same = best.get(ident(a))
    if (!same || a.tier > same.tier || (a.tier === same.tier && a.roll > same.roll)) best.set(ident(a), a)
  }
  // A weak copy is disposable only when a retained copy dominates BOTH stats.
  const spare = save.bag
    .filter((a) => {
      const b = best.get(ident(a))
      return (
        b !== a &&
        !a.temper &&
        !a.asc &&
        rank(a) <= 2 &&
        !a.locked &&
        !protect.has(a) &&
        a.tier <= b.tier &&
        (a.roll || 0) <= (b.roll || 0)
      )
    })
    .sort((a, b) => rank(a) - rank(b) || a.tier - b.tier || a.roll - b.roll)
  for (const a of spare) {
    if (save.bag.length <= capacity - 24) break
    save.bag.splice(save.bag.indexOf(a), 1)
    result.ash += worth(a)
    removed.push(a)
  }
  save.ash += result.ash
  return result
}
