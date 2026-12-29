import { kind, sets } from './build.js'

export const areas = ['西部荒野', '松林雪原', '熔岩山谷', '热带雨林', '白沙海滩']

export const bosses = ['辔轮牛', '负钟鹿', '三眼炉主', '逆生花', '驮灯巨蟹']

export const weeks = ['逆行驿路', '静钟', '熄炉', '双潮']

export const slots = ['主技', '辅助', '辅助', '触发', '灯芯', '外衣', '饰品']

export const skills = ['焰轮', '冰梭', '跳电', '余烬线', '陨针', '风盘']

export const links = [
  '外扩',
  '压心',
  '扇列',
  '穿心',
  '长弧',
  '复写',
  '回声',
  '急奏',
  '独照',
  '群星',
  '蓄步',
  '坚守',
]

export const triggers = ['霜铃', '追星', '燃纸', '返潮', '巡灯', '断章']

export const gear = [
  ['蜂蜡', '远星', '倒流铜芯', '双生芯'],
  ['岩背', '风衣', '余温衣', '纸壳'],
  ['脚铃', '黑曜扣', '裂响铃', '合流镜'],
]

export const rare = ['倒流铜芯', '双生芯', '余温衣', '纸壳', '裂响铃', '合流镜']

export const desc = {
  焰轮: '近身扫一圈，擦到外缘再加 25%',
  冰梭: '沿直线贯穿四只，减速一秒',
  跳电: '跳向另三只，每跳保留 85%',
  余烬线: '点燃最近六米足迹，短路改扫前方',
  陨针: '锁定密集点，延迟落冰，中心重击',
  风盘: '飞出五米再回到起点，来回各伤一次',
  外扩: '半径 +45%，单次伤害 −10%',
  压心: '半径 −25%，单次伤害 +45%',
  扇列: '扇形五束，各 72%，同段不重复',
  穿心: '多穿三只，首个目标多受 30%',
  长弧: '多跳三次，跳距 +1 米，第七跳翻倍',
  复写: '沿原路径重放 55% 伤害',
  回声: '0.35 秒后补放一次，伤害 45%',
  急奏: '冷却缩短 25%，伤害降低 14%',
  独照: '对精英和首领伤害 +30%',
  群星: '附近至少五敌，伤害 +35%',
  蓄步: '走满四米，下一发伤害 +40%',
  坚守: '原地连续施法，第二发起伤害 +30%',
  霜铃: '一招打四只触发冰环，三次命中保底',
  追星: '普攻命中五次，追击强敌',
  燃纸: '主技击杀后，首次倒地处炸开火印',
  返潮: '原地每两发，震开周围敌人',
  巡灯: '走满五米再施法，沿路留下三个光点',
  断章: '连续三招击中同一敌人，追加重击',
  蜂蜡: '基础普攻间隔 0.28 秒',
  远星: '主技打四米外敌人多 30%',
  倒流铜芯: '空跳折回首敌，每跳返还基础 24%',
  双生芯: '每三发多放 80% 副本，本体 −10%',
  岩背: '减伤 15%，两珠盾免击退',
  风衣: '移速 +12%，三珠后额外加速一秒',
  余温衣: '施法获得短盾，每四秒一次',
  纸壳: '冷却缩短 20%，最大生命 −25%',
  脚铃: '巡灯只需走三米',
  黑曜扣: '主技打四成血以下敌人多 25%',
  裂响铃: '冰环向附近两敌再扩散',
  合流镜: '五束合一，副束各补 18%，失去穿透',
  研习: '主技能伤害加成 +10%',
  修补: '恢复 25% 生命，得 2 炉灰',
}

export const shape = {
  焰轮: ['外扩', '压心'],
  陨针: ['外扩', '压心'],
  冰梭: ['扇列', '穿心'],
  风盘: ['扇列', '穿心', '复写'],
  跳电: ['长弧'],
  余烬线: ['复写'],
}

export function valid(k) {
  const [s, a, b, t, c, , j] = k
  return (
    [a, b].filter((x) => links.slice(0, 6).includes(x)).length <= 1 &&
    [a, b].every((x) => !x || links.slice(6).includes(x) || shape[s].includes(x)) &&
    (!a || a !== b) &&
    ('倒流铜芯' !== c || '跳电' === s) &&
    ('脚铃' !== j || '巡灯' === t) &&
    ('裂响铃' !== j || '霜铃' === t) &&
    ('合流镜' !== j || k.includes('扇列'))
  )
}

export function changeKit(kit, i, name) {
  const k = kit.slice()
  k[i] = name
  if (0 === i) {
    for (const n of [1, 2]) {
      links.slice(0, 6).includes(k[n]) && (k[n] = shape[name][0])
    }
  }
  '跳电' !== k[0] && '倒流铜芯' === k[4] && (k[4] = '双生芯')
  ;(('脚铃' === k[6] && '巡灯' !== k[3]) ||
    ('裂响铃' === k[6] && '霜铃' !== k[3]) ||
    ('合流镜' === k[6] && !k.includes('扇列'))) &&
    (k[6] = '黑曜扣')
  return k
}

export function offers(g) {
  const k = g.kit,
    stage = Math.floor(g.room / 4),
    r = g.room % 4
  const pick = (a) => a[Math.floor(g.rand() * a.length)]
  if ('skill' === g.ui) {
    const a = g.first && !g.rolls ? skills.slice(0, 3) : skills.slice()
    if (!g.first || g.rolls) {
      for (let n = a.length - 1; n > 0; n--) {
        const i = Math.floor(g.rand() * (n + 1))
        ;[a[n], a[i]] = [a[i], a[n]]
      }
      if (g.pref && a.indexOf(g.pref) > 2) {
        a.splice(a.indexOf(g.pref), 1)
        a.unshift(g.pref)
      }
      a.slice(0, 3).some((s) => ['冰梭', '陨针', '跳电', '风盘'].includes(s)) || (a[2] = '冰梭')
    }
    return a.slice(0, 3).map((name) => ({
      name,
      i: 0,
      kit: changeKit(k, 0, name),
    }))
  }
  const options = [],
    result = []
  function add(i, name, w = 1) {
    if (k.includes(name)) {
      return
    }
    const next = changeKit(k, i, name)
    if (valid(next) && next[i] === name) {
      g.seen.includes(name) && (w *= 0.25)
      k[i] || (w *= 3)
      kind(name) >= 0 && [2, 4].includes(sets(next)[kind(name)]) && (w *= 1.55)
      options.push({
        i,
        name,
        w,
        kit: next,
      })
    }
  }
  for (const l of links) {
    for (const n of [1, 2]) {
      add(n, l, shape[k[0]].includes(l) ? 3 : 1)
    }
  }
  triggers.forEach((x) => add(3, x))
  gear.forEach((a, i) =>
    a.forEach((x) =>
      add(
        i + 4,
        x,
        (rare.includes(x) ? [0, 0.1, 0.17, 0.25, 0.33][stage] : 1) * (1 === r && g.focus === i + 4 ? 3 : 1),
      ),
    ),
  )
  stage && 3 === r && skills.forEach((x) => add(0, x))
  function draw(test, force = !1) {
    const a = options.filter((o) => test(o) && !result.some((y) => y.name === o.name) && (force || o.w > 0))
    if (!a.length) {
      return !1
    }
    let v = g.rand() * a.reduce((s, o) => s + (o.w || 1), 0)
    const o = a.find((o) => (v -= o.w || 1) <= 0) || a.at(-1)
    if (o.i >= 4 && !rare.includes(o.name)) {
      o.stat = pick(['主技', '普攻', '生命'])
      o.rank = pick(stage < 2 ? [1, 1, 2] : stage < 4 ? [1, 2, 2, 3] : [2, 3, 3])
    }
    result.push(o)
    return !0
  }
  const sup = (o) => 1 === o.i || 2 === o.i
  if (stage || (0 !== r && 3 !== r)) {
    if (stage || 2 !== r) {
      3 === r && stage && draw((o) => 0 === o.i)
      ;(2 === r || (1 === r && 4 === stage && g.risk) || g.pity >= 3) && draw((o) => rare.includes(o.name), !0)
      1 === r && draw((o) => o.i === g.focus)
      !r && stage >= 2 && draw(sup)
      draw((o) => o.i >= 4 && !k[o.i])
      result.length < 2 && draw((o) => o.i >= 4)
    } else {
      while (result.length < 3 && draw((o) => 3 === o.i)) {}
    }
  } else {
    r || draw((o) => sup(o) && shape[k[0]].includes(o.name))
    while (result.length < 3 && draw((o) => sup(o) && !k[o.i])) {}
  }
  while (result.length < 3 && draw((o) => o.i > 0)) {}
  for (const name of ['研习', '修补']) {
    result.length < 3 &&
      result.push({
        name,
        i: -1,
        kit: k,
      })
  }
  stage > 0 &&
    3 !== r &&
    result.length >= 3 &&
    g.rand() < 0.18 &&
    (result[2] = {
      name: g.hp < 0.55 * g.max ? '修补' : '研习',
      i: -1,
      kit: k,
    })
  return result.slice(0, 3)
}
