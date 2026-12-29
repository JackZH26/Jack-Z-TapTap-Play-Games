// A seal is earned by hand. A missed night changes neither the chapter nor its objective.
export const chapters = [
  [
    '烛果坡',
    '先敲响一季的钟，再去林边点灯。',
    '松子在树洞里扒出一只铁皮信箱。|信封上画着两只一大一小的手套。|大的那只手写着，别把火借给风。|小的那只手，可可刚好能戴上。|第一排路灯亮了，河面浮出半张地图。',
  ],
  [
    '渡鸦滩',
    '河滩移向西岸，便桥可消除泥泞。',
    '松子把湿地图摊在石头上。|地图北面缺了一角，边沿全是牙印。|渡鸦用树枝在沙上划了一道弯。|河对岸有人举起一把旧伞。|伞骨上刻着爸爸的名字。',
  ],
  [
    '枯井街',
    '离火时，扇灯多耗三成油。',
    '井底传来一长两短的哨声。|松子叫了一声，井里也叫了一声。|井壁有通风口，下面竟有条地道。|可可用线拴住灯，慢慢放下。|地底的墙上画着一排背灯的小狗。',
  ],
  [
    '风琴岭',
    '横风吹火，炉料消耗增加三成。',
    '风灌进空树干，吹出四个音。|第三个音短了一截。|可可把树皮塞进裂缝，山谷唱了起来。|远处有一把口琴在应和。|松子朝着歌声一路跑上山脊。',
  ],
  [
    '雾港',
    '浓雾缩小犬灯范围，脚印仍然安全。',
    '山那边竟是片白茫茫的海。|旧渡船的缆绳缠着红围巾的一根线。|雾笛响了，船上只有一篮空饭盒。|最底下的饭盒还暖着。|盒盖上写着，三十个人都已过河。',
  ],
  [
    '萤石巷',
    '矿石发亮，黑潮中采矿能回灯油。',
    '岩壁上有一条一闪一闪的细缝。|可可熄了手边的灯，石头里有星星。|小小的萤火虫带她钻进矿道。|出口的路牌背面有新的刻痕。|最后一笔是松子歪歪扭扭的爪印。',
  ],
  [
    '空松原',
    '口粮紧缺，每四夜多吃一餐。',
    '风把空饭盒吹得叮当响。|老松下有个埋在雪里的小灶。|掀开锅盖，里面留着两颗橡实。|可可种下一颗，把另一颗装进口袋。|新芽朝着温暖的南方弯了腰。',
  ],
  [
    '逆月桥',
    '桥上怪物更早结伴，蓄势时间缩短。',
    '河里的月亮逆着水往上游。|仔细看，是一盏漂走的灯。|松子叼起提手，露出灯下的小木牌。|上面是迷路的人们写给守林员的谢谢。|木牌的背面，刻着回家的近路。',
  ],
  [
    '长雪站',
    '火边安全区缩小，柴火能多烧一会儿。',
    '雪里埋着一串大脚印。|每走七步，就有一个圆圆的坑。|那是爸爸拄着伞爬山的样子。|脚印在最后一座车站停了。|长椅上，两只大手套还沾着松脂。',
  ],
  [
    '日出林',
    '雾、风和饥饿轮换，最后一灯须集齐过四音。',
    '松子闻到了熟悉的味道。|山坡下有个人在为最后一位旅客点灯。|可可用力挥动那把亮绿的伞。|远处有人跑过来，围巾被风吹得好长。|“爸爸！”松子先一步扑进他怀里。太阳升起时，三双脚印一起回了家。',
  ],
]
export const tasks = [
  '携松子同行',
  '当夜带回一件物资',
  '退潮后点灯',
  '黑潮中撑伞',
  '收伞轻行',
  '守住旺火',
  '循着爪印',
  '驱赶一只怪物',
  '在黑潮中避开伤害',
  '为赶路人备餐',
  '趁潮前穿林',
  '带满灯油',
]
const supplies = [18, 3, 11, 12, 20, 10, 9, 36, 5, 17, 22, 13, 26, 25, 27, 28, 34, 31, 33, 40]
export const posts = [
  ['西南坡', -4.88, 2.13],
  ['断崖', -5.23, -1.83],
  ['北谷', -0.95, -5.43],
  ['石门', 2.14, -4.95],
  ['东滩', 5.25, -1.51],
  ['苇湾', 5.42, 1.45],
  ['南径', 2.41, 5.11],
  ['旧码头', -2.84, 4.65],
]
// One permanent restoration per chapter. Any route can finish without these.
export const works = [
  ['木桩路标', { 25: 2, 26: 1 }, '接力多 3 秒'],
  ['芦苇栈道', { 11: 4, 25: 3, 26: 2 }, '泥地步速从 1.74 提到 2.4'],
  ['铜灯芯', { 29: 1, 13: 3 }, '扇灯省油 15%'],
  ['树皮顶棚', { 19: 4, 26: 2, 25: 3 }, '干柴多添 6 点火'],
  ['雾中风铃', { 30: 1, 23: 2, 27: 2 }, '怪物蓄势多 0.2 秒'],
  ['回暖石', { 20: 6, 28: 2, 22: 2 }, '采矿恢复 4 体力'],
  ['干粮仓', { 32: 3, 25: 4, 26: 2 }, '每季初补一餐'],
  ['寻路结', { 26: 4, 27: 3, 10: 2 }, '松子返回速度提升 25%'],
  ['雪挡墙', { 30: 2, 20: 6, 25: 3 }, '营火半径多 0.36 米'],
  ['归途钟塔', { 39: 1, 29: 1, 25: 5 }, '敲钟额外补充 30 灯油和 30 炉料'],
]
export const restored = (s, index) => !!(s.trail.works & (1 << index))
export function repair(s, index) {
  if (!works[index] || index > chapter(s) || restored(s, index)) return false
  const items = Object.entries(works[index][1])
  if (!items.every(([id, n]) => s.bag[id] >= n)) return false
  for (const [id, n] of items) s.bag[id] -= n
  s.trail.works |= 1 << index
  return true
}
export const TOTAL = 600
export function journal() {
  return {
    seals: 0,
    last: 0,
    field: 0,
    paid: 0,
    leg: 0,
    until: 0,
    dog: 0,
    repelled: 0,
    hit: 0,
    kit: 0,
    falls: 0,
    seen: 0,
    perfect: 0,
    works: 0,
    injuries: 0,
  }
}
export const chapter = (s) => Math.min(9, Math.floor(s.trail.seals / 60))
export function climate(s) {
  const c = chapter(s)
  return s.trail.seals >= TOTAL ? 0 : c === 9 ? [3, 4, 6, 7][(s.night - 1) % 4] : c
}
export const litRadius = (s) => (climate(s) === 8 ? 1.38 : 1.95) + (restored(s, 8) ? 0.36 : 0)
export const dogRadius = (s) => (climate(s) === 4 ? 1.08 : 1.93) + (s.trail.kit === 1 ? 0.42 : 0)
export function mission(s) {
  const r = s.trail,
    i = r.seals,
    c = chapter(s),
    j = i % 60,
    l = j % 12
  const type = (l * [1, 5, 7, 11, 5][Math.floor(j / 12)] + c * 5 + Math.floor(j / 12) * 3) % 12
  // The step must be coprime to the number of possible materials.
  const stride = c === 2 ? 5 : 7
  const item = supplies[(j * stride + c * 3) % Math.min(20, 10 + 2 * c)]
  const quantity = c >= 4 && item < 25 && j % 3 === 2 ? 2 : 1
  const stage = j % 12 === 11,
    relay = c > 0 && (stage || j % 4 === 3 || (c >= 5 && j % 2 === 0))
  const lane = (i * 3 + Math.floor(i / 8) * 5 + c) % 8
  const start = posts[lane],
    end = posts[(lane + 3 + (i % 3)) % 8]
  const leg = !!(relay && r.leg && r.until > s.time)
  const [name, x, z] = leg ? end : start
  const t = s.time % 60
  let req = [
    [s.dog.mode === 'follow' && Math.hypot(s.p.x - s.dog.x, s.p.z - s.dog.z) < 1.7, '等松子靠近'],
    [r.dog === s.night, '派松子寻物，等它带回'],
    [t >= 50, '剩余 10 秒内点灯'],
    [s.dark && s.open, '黑潮时撑伞点灯'],
    [!s.open, '收伞点灯'],
    [s.fire >= 100, '添柴至营火 100 以上'],
    [s.trails.some((v) => Math.hypot(s.p.x - v.x, s.p.z - v.z) < 1.15), '在灯旁寻物再召回，踩亮爪印'],
    [r.repelled === s.night, '靠近后用收起的伞挥击'],
    [t >= 40 && r.hit !== s.night, '当夜无伤，剩余 20 秒内点灯'],
    [s.food >= 3, '吃到至少 3 餐'],
    [t < 24, '开夜 24 秒内点灯'],
    [s.oil >= 64, '用松脂补至 64 油'],
  ][type]
  const locked = (!s.marks.length && !s.years) || (i === 599 && !s.years)
  return {
    i,
    c,
    j,
    name,
    type,
    task: tasks[type],
    ready: !!req[0],
    hint: req[1],
    item,
    quantity,
    paid: s.bag[item] >= quantity,
    locked,
    relay,
    leg,
    start: start[0],
    end: end[0],
    stage,
    active: i < TOTAL && r.last !== s.night && !locked,
    point: { kind: 'post', x, z, seal: i, leg },
    seconds: Math.ceil(r.until - s.time),
    limit: (stage ? 9 : 13) + (restored(s, 0) ? 3 : 0),
  }
}
export function chapterText(i) {
  return chapters[Math.floor(i / 5)][2].split('|')[i % 5]
}
export function kindle(s, v, emit) {
  const r = s.trail,
    w = mission(s)
  if (
    !w.active ||
    v.seal !== w.i ||
    v.leg !== w.leg ||
    Math.hypot(s.p.x - w.point.x, s.p.z - w.point.z) > 1.17
  )
    return
  if (s.dark && !s.lit && !s.trails.some((p) => Math.hypot(p.x - s.p.x, p.z - s.p.z) < 0.83))
    return emit({ sound: 'note', text: '黑潮里需要灯油或爪印，潮退再来也行' })
  if (w.relay && !w.leg) {
    r.leg = 1
    r.until = s.time + w.limit
    return emit({ sound: 'relay', text: '引火成功 · ' + w.limit + ' 秒内抵达' + w.end, target: v })
  }
  if (!w.ready && !w.paid)
    return emit({ sound: 'note', text: w.hint + '，或带 ' + w.quantity + ' 份', id: w.item })
  if (!w.ready) {
    s.bag[w.item] -= w.quantity
    r.paid++
  } else {
    r.field++
    if (r.hit !== s.night) r.perfect++
  }
  r.lamps = (r.lamps || 0) | (1 << posts.findIndex((p) => p[0] === w.name))
  r.leg = 0
  r.until = 0
  r.last = s.night
  r.seals++
  s.hp = Math.min(100, s.hp + (w.ready ? 5 : 2))
  if (w.stage) {
    s.fire = Math.min(160, s.fire + 35)
    s.oil = Math.min(96, s.oil + 22)
  }
  emit({
    sound: r.seals === TOTAL ? 'home' : w.stage ? 'letter' : 'seal',
    text: w.name + '亮了 · ' + (w.ready ? '试炼成功' : '交付物资') + ' · ' + r.seals + '/600',
    target: v,
  })
}
