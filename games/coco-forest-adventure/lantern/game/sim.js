import { tent, nearTent, outskirts } from './map.js'
import { navigation } from './camp.js'
import { companion } from './companion.js'
// Species order follows the model catalog. Friends have no combat profile.
const traits = [
  [1, 1.05],
  [2, 0.97],
  null,
  [1, 1.3],
  [2, 0.87],
  [2, 1.15],
  [2, 0.96],
  [1, 1.26],
  [3, 0.8],
  null,
  [1, 1.38],
  [2, 1.02],
  [1, 1.48],
  [1, 1.32],
  [2, 1.17],
  [3, 0.77],
  null,
  [3, 0.92],
  null,
  [2, 0.88],
]
export const vitality = (id) => traits[id]?.[0] || 1
export const pace = (id) => traits[id]?.[1] || 1
export const conversations = [
  [
    '嘘，松子的灯在打嗝。',
    '它一紧张就会这样。你知道怎么修吗？',
    '往灯芯上点一滴松脂，黑潮里就能看清脚印啦。',
    '谢谢！我会把第一滴留给松子。',
    '这滴最亮的送给你们。',
  ],
  [
    '你的鼻尖快冻成小红果了。',
    '我想把火留到天亮，给爸爸看。',
    '我把木头藏在雪下，里面还是干的。',
    '我可以拿一束回去吗？',
    '当然，记得给松子也留个暖和的位置。',
  ],
  [
    '抓紧绳子！水把小路冲走了。',
    '你打的结跟爸爸教我的一样。',
    '是那个戴旧手套的守林员教我的。',
    '他也来过这里？我要把钟摆系好！',
    '拿去吧。这根绳子，拉得越紧越牢。',
  ],
  [
    '猜猜我从树梢摘到了什么？',
    '闻起来甜甜的，松子已经在摇尾巴了。',
    '是蜜梨。藏在叶子后面，晒了整个夏天。',
    '我们一人一半，行吗？',
    '分我一颗梨核就好，明年这里会长出一棵树。',
  ],
]
import { profiles } from './motion.js'
import { restored, journal, mission, kindle, chapter, climate, dogRadius, litRadius } from './trail.js'
// Deterministic, serializable survival rules. All times are active seconds.
export const seasons = ['金秋', '霜冬', '雨春', '萤夏']
export const events = ['熟果纷落', '寒风加剧', '春汛漫道', '流萤热浪']
export const pals = [16, 9, 18, 2],
  gifts = [13, 18, 26, 2]
export const enemies = [
  [0, 5, 12, 19],
  [1, 4, 6, 13],
  [3, 7, 10, 11],
  [8, 14, 15, 17],
]
export const offerings = [
  [1, 1],
  [18, 2],
  [26, 1],
  [36, 1],
]
export const recipes = [
  [18, 2, { 17: 1 }],
  [25, 1, { 17: 1 }],
  [26, 1, { 11: 2 }],
  [27, 1, { 12: 2 }],
  [33, 1, { 10: 1, 27: 1 }],
  [34, 1, { 9: 1, 36: 1 }],
  [31, 1, { 5: 1, 36: 1 }],
  [28, 1, { 17: 1 }],
  [42, 1, { 25: 2, 26: 1 }],
  [32, 1, { 1: 1 }, 42],
  [41, 1, { 25: 2, 26: 1 }],
  [43, 1, { 20: 3, 22: 1 }],
  [29, 1, { 23: 1, 28: 1 }, 43],
  [30, 1, { 24: 1, 28: 1 }, 43],
  [39, 1, { 29: 1, 30: 1 }, 43],
  [44, 1, { 25: 2, 26: 1 }],
  [35, 1, { 22: 2 }, 43],
  [40, 1, { 13: 1, 14: 1 }],
  [37, 1, { 17: 1, 21: 1, 26: 1 }],
  [38, 1, { 17: 1, 21: 2, 26: 1 }],
]
const food = [31, 1, 2, 3, 4, 7, 32]
const sites = [
  [45, 1.14, 1.52],
  [45, -3.73, 1.91],
  [45, 3.05, -1.67],
  [45, -0.58, -4.56],
  [45, 4.66, 3.27],
  [18, -1.46, 2.73],
  [18, 3.03, 1.16],
  [18, -0.95, -2.62],
  [13, 0.097, 3.66],
  [13, 3.254, -0.322],
  [13, -3.68, -0.62],
  [47, -2.94, 3.31],
  [47, -3.56, -1.64],
  [47, 1.43, -3.56],
  [3, -4.238, 0.41],
  [3, -0.97, 4.97],
  [3, -2.69, -3.2],
  [10, -3.89, 2.67],
  [10, 2.36, 4.03],
  [9, 4.16, 1.27],
  [9, 4.58, -0.59],
  [11, 3.4, 2.53],
  [11, 4.66, 2.05],
  [12, -2.25, 4.526],
  [12, -4.62, 1.38],
  [36, 4.082, 2.09],
  [36, 4.234, 0.27],
  [46, 2.65, -4.03],
  [46, -2.13, -4.342],
  [46, -3.72, -3.92],
  [46, 4.29, -3.191],
  [20, -0.81, -3.256],
  [20, 2.88, 3.914],
  [21, 1.52, -4.91],
  [22, 4.06, 3.38],
  [6, -4.88, -0.88],
  [7, -1.759, 3.92],
  [14, 3.49, -2.943],
  [8, 3.85, -0.885],
  [15, -4.65, -2.65],
  [4, -3.35, -2.67],
  [16, 2.935, -2.56],
  [22, 3.83, 2.814],
  [4, -1.38, -4.91],
  [7, -4.48, 3.163],
  [13, 1.406, 4.909],
  ...outskirts,
]
export const fire = { x: 0, z: 0, kind: 'fire' },
  bell = { x: 0.276, z: -1.65, kind: 'bell' }
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const need = (s, items) => Object.keys(items).every((id) => (s.bag[id] || 0) >= items[id])
const pt = (x, z) => ({ x, z }),
  dir = (a, b) => Math.atan2(b.x - a.x, b.z - a.z)
export function start() {
  let s = {
    trail: journal(),
    version: 1,
    time: 0,
    run: 0,
    best: 0,
    p: { x: -0.18, z: 1.483, yaw: 0.53 },
    dog: { x: -0.82, z: 1.86, yaw: 1.4, mode: 'follow' },
    hp: 100,
    food: 3,
    oil: 60,
    fire: 100,
    fear: 0,
    bag: { 37: 1, 38: 1 },
    built: [],
    open: true,
    night: 1,
    season: 0,
    marks: [],
    reward: false,
    years: 0,
    nodes: sites.map(([id, x, z], i) => ({ id, x, z, i, kind: 'node', hits: 0, back: 0 })),
    mobs: [],
    trails: [],
    hurt: 0,
    cool: 0,
    down: false,
    friend: { x: -1.95, z: 1.33, kind: 'friend' },
    lesson: 0,
    read: [],
    gifts: 0,
    cut: 0,
    repel: 0,
  }
  return s
}
export function engine(s, emit = () => {}) {
  s.trail = Object.assign(journal(), s.trail)
  const r = () => s.trail
  let destination = null,
    action = null
  function threat() {
    return nearest(s.mobs.filter((m) => m.phase !== 'away' && m.phase !== 'strike' && m.phase !== 'counter'))
  }
  function foe() {
    return nearest(s.mobs.filter((m) => m.phase !== 'away' && dist(m, s.p) < 2.56))
  }
  function station() {
    const w = mission(s)
    return w.active ? w.point : null
  }
  function away(m) {
    m.phase = 'away'
    m.wind = 0
    m.stun = 0
    m.age = 0
  }
  const { walk, slide, free, displace } = navigation(s, fire, bell, () => litRadius(s))
  const say = (text, sound = 'note', target = null, id = 0) => emit({ text, sound, target, id })
  function add(id, n = 1) {
    // Store dry rations or cook fresh ingredients. Overflow is shared at camp.
    const existing = s.bag[id] || 0,
      cap = s.built.includes(41) ? 10 : 5
    if (n > 0 && [1, 2, 3, 5, 7, 8, 9, 10, 36].includes(+id)) n = Math.min(n, Math.max(0, cap - existing))
    s.bag[id] = existing + n
    return n
  }
  const season = () => s.season,
    span = () => s.time % 60
  function enabled(v) {
    return v.back <= s.time && (v.id !== 16 || season() === 1) && (v.id !== 8 || season() === 3)
  }
  function choices() {
    const post = station()
    return [
      fire,
      ...(post ? [post] : []),
      ...(s.marks.includes(season()) ? [] : [bell]),
      ...(!s.reward ? [s.friend] : []),
      ...s.nodes.filter(enabled),
    ]
  }
  function nearest(list = choices(), p = s.p) {
    let best,
      limit = Infinity
    for (const v of list) {
      const dx = v.x - p.x,
        dz = v.z - p.z,
        d = dx * dx + dz * dz
      if (d < limit) {
        limit = d
        best = v
      }
    }
    return best
  }
  const nearFire = () => dist(s.p, fire) < litRadius(s)
  const safe = () =>
    (nearFire() && s.fire > 0) ||
    (s.lit && s.oil > 0 && dist(s.dog, s.p) < dogRadius(s)) ||
    s.trails.some((v) => dist(v, s.p) < 0.83)
  function craft(j) {
    const [id, n, c, building] = recipes[j]
    if ((building && !s.built.includes(building)) || !need(s, c) || s.built.includes(id)) return false
    for (let key in c) add(key, -c[key])
    if (id >= 41) s.built.push(id)
    else add(id, n)
    if (id === 18 && s.lesson === 2) s.lesson = 3
    if (id === 39) s.oil = Math.min(96, s.oil + 18)
    say('制作完成', 'craft', null, id)
    return true
  }
  function eat(id) {
    if (!s.bag[id]) return false
    if (food.includes(id) && s.food < 6) s.food = Math.min(6, s.food + (id === 31 ? 2 : 1))
    else if (id === 8 || id === 33) s.hp = Math.min(100, s.hp + (id === 8 ? 12 : 20))
    else if (id === 9 || id === 34 || id === 36 || id === 16) {
      s.fear = Math.max(0, s.fear - (id === 34 ? 88 : 34))
      s.coolUntil = s.time + 25
    } else if ((id === 13 || id === 40) && s.oil < 96) s.oil = Math.min(96, s.oil + (id === 13 ? 36 : 55))
    else if (id === 6) {
      s.decoy = s.time + 12
    } else if (id === 15) {
      const tree = s.nodes.find((n) => n.id === 45 && !enabled(n))
      if (!tree) return false
      tree.back = s.time
    } else return false
    add(id, -1)
    say('已使用', 'drink', null, id)
    return true
  }
  function harvest(v, dog = false) {
    if (!enabled(v)) return
    let id = v.id,
      n = 1,
      sound = 'pick'
    if (id === 45) {
      if (dog) return
      v.hits++
      sound = 'cut'
      if (v.hits === 1) {
        v.fruitAt = s.time + 90
        if (s.lesson === 0) s.lesson = 1
        id = season() === 3 ? 2 : season() === 1 ? 4 : 1
        n = season() === 0 && s.night % 4 !== 1 ? 3 : 2
      } else if (v.hits === 2) {
        say('树干裂开了，再砍一次', 'cut', v)
        return
      } else {
        id = 17
        n = 2
        v.back = s.time + 150
        v.hits = 0
        s.cut++
        add(19)
        sound = 'fall'
        if (s.lesson < 2) s.lesson = 2
      }
    } else {
      if (id === 46) {
        if (restored(s, 5)) s.hp = Math.min(100, s.hp + 4)
        if (climate(s) === 5 && s.dark) s.oil = Math.min(96, s.oil + 14)
        add(v.i % 2 ? 23 : 24)
        id = 20
        sound = 'mine'
      }
      if (id === 47) id = 5
      n = dog
        ? 1
        : (id === 36 && s.bag[35]) ||
            id === 11 ||
            id === 12 ||
            id === 20 ||
            ((id === 5 || id === 10) && season() === 2)
          ? 2
          : 1
      v.back = s.time + (id === 20 ? 93 : id === 36 ? 12 : 48)
    }
    if (dog) {
      s.dog.carry = id
      return
    }
    const taken = add(id, n)
    say(taken ? '拾取 × ' + taken : '鲜物已满，分给旅人', sound, v, id)
  }
  function finishLine() {
    if (!s.talk || s.reward || s.down) return
    if (++s.talk.line < conversations[s.season].length) return
    delete s.talk
    const id = gifts[season()]
    s.gifts++
    s.reward = true
    if (!add(id)) s.bag[id]++ // a present always fits
    say('收到了礼物', 'gift', s.friend, id)
  }
  function interact(v) {
    if (v?.kind === 'tent') {
      if (!nearTent(s.p)) return say('走到帐篷旁，再点帐篷休息')
      if (foe() || s.attack) return say('先离开战斗再休息')
      if (!s.down && !s.talk) say('松子陪你一起休息', 'sleep', tent)
      return
    }
    if (s.down || s.cool > 0 || !v) return
    if (dist(s.p, v) > 1.17) {
      destination = v
      action = v
      return
    }
    s.cool = 0.45
    destination = action = null
    if (v.kind === 'post') return kindle(s, v, emit)
    if (v.kind === 'node') {
      s.p.yaw = dir(s.p, v)
      harvest(v)
    }
    if (v.kind === 'friend' && !s.reward) {
      s.p.yaw = dir(s.p, v)
      s.talk = { line: 0 }
      say('', 'talk', s.friend)
    }
    if (v.kind === 'fire') {
      if (s.fire >= 156 && s.lesson !== 3) return say('火还很旺，先留着柴')
      if (!s.bag[18] && s.bag[17]) craft(0)
      if (!s.bag[18]) return say('缺干柴，采枯枝或砍树')
      add(18, -1)
      const fuel = restored(s, 3) ? 46 : 40
      s.fire = Math.min(160, s.fire + fuel)
      if (s.lesson >= 2 && s.lesson < 4) s.lesson = 4
      say('炉料增加 ' + fuel, 'fire', fire)
    }
    if (v.kind === 'bell') {
      if (s.marks.includes(season())) return say('这季的钟已经响了')
      const [id, n] = offerings[season()]
      if (s.bag[39]) {
        add(39, -1)
        s.hp = Math.min(100, s.hp + 20)
      } else if (!need(s, { [id]: n })) return say('敲钟还需要 × ' + n, 'note', v, id)
      else add(id, -n)
      if (restored(s, 9)) {
        s.oil = Math.min(96, s.oil + 30)
        s.fire = Math.min(160, s.fire + 30)
      }
      s.p.yaw = dir(s.p, bell)
      s.marks.push(season())
      s.lesson = 5
      const final = s.marks.length === 4
      if (final) s.years++
      say(
        final
          ? '听到了！我们还在路上！'
          : ['钟里有爸爸的脚步声。', '冰化了，钟声越过了山。', '河对岸有人喊可可！', '一盏灯在远处亮了。'][
              season()
            ],
        final ? 'final' : 'bell',
        v,
      )
    }
  }
  function act() {
    if (s.down || s.cool > 0) return
    const m = threat()
    if (foe() && (!m || dist(m, s.p) >= 1.54)) {
      if (m && dist(m, s.p) < 2.56) {
        destination = m
        action = m
      }
      return
    }
    if (m && dist(m, s.p) < 1.54) {
      s.p.yaw = dir(s.p, m)
      // Capture the counter on input, resolve the hit at the contact frame.
      // The player may pre-fold for a faster strike.
      const close = s.open
      s.open = false
      s.attack = { at: s.time, contact: close ? 0.255 : 0.155, length: close ? 0.53 : 0.43 }
      m.phase = 'counter'
      m.yaw = dir(m, s.p)
      m.wind = 0
      m.age = 0
      s.cool = s.attack.length
      say(close ? '收伞挥击' : '挥伞驱赶', 'windup', m)
      return
    }
    // The UI confirms landmarks explicitly. A generic attack/harvest input
    // must not walk to a landmark and spend its offering on arrival.
    const v = nearest()
    if (v.kind !== 'bell' && v.kind !== 'post') interact(v)
  }
  // A search follows a scent stop, the pickup, then the moving player. All
  // deadlines use active time so a pause or reload can't skip the outing.
  function scent(id = 0, origin = s.p) {
    let best,
      score = Infinity
    for (const v of s.nodes) {
      if (!enabled(v) || v.id === 45 || v.id === 46 || v.id === 6) continue
      if (id && v.id !== (id === 5 ? 47 : id)) continue
      const range = dist(origin, v)
      const cost = Math.abs(range - 11.8)
      if (cost < score) {
        score = cost
        best = v
      }
    }
    return best
  }
  function whistle(wanted = 0) {
    const d = s.dog
    if (d.mode !== 'follow') {
      d.mode = 'return'
      d.trip = null
      d.idle = ''
      say('循着爪印走', 'whistle')
      return
    }
    const n = scent(wanted)
    if (!n) return say('松子没有闻到附近的物资')
    // Choose a real scent along a roughly 30 m loop. Nearby quest items
    // still get a wide scouting leg. Very long direct routes need no stop.
    const range = dist(s.p, n),
      home = Math.max(1.6, Math.min(6.5, range / 2.4))
    let via,
      score = Infinity
    if (range < 15)
      for (const v of s.nodes) {
        if (!enabled(v) || v.id === 45 || v.id === 46 || v === n) continue
        const a = dist(d, v),
          b = dist(v, n)
        if (a < 5 || b < 3) continue
        const cost = Math.abs(a + b + range - 30) + 0.25 * Math.abs(a - b)
        if (cost < score) {
          score = cost
          via = v
        }
      }
    const pickup = s.time + 15 - home
    const stop = via ? s.time + ((pickup - s.time - 2.1) * dist(d, via)) / (dist(d, via) + dist(via, n)) : 0
    d.trip = { wanted, via: via?.i, stop, pickup, home: pickup + home / (restored(s, 7) ? 1.25 : 1) }
    d.mode = 'seek'
    d.target = n.i
    d.idle = ''
    say('松子去远处寻物了，约 15 秒回来', 'send')
  }
  function hurt(n) {
    if (s.hurt > 0) return
    r().hit = s.night
    r().injuries++
    s.hp = Math.max(0, s.hp - n)
    s.hurt = 1.05
    say('体力 −' + n, 'hit', s.p)
    if (s.hp <= 0) {
      s.down = true
      r().falls++
      s.best = Math.max(s.best, s.run)
      say('松子找到了你', 'down')
    }
  }
  function rescue() {
    if (!s.down) return
    s.attack = null
    r().leg = 0
    s.down = false
    s.p = { x: -0.18, z: 1.22, yaw: 0 }
    s.dog = { x: 0.38, z: 1.51, mode: 'follow', yaw: 0 }
    s.food = Math.max(1, s.food)
    s.oil = Math.max(18, s.oil)
    s.fire = Math.max(42, s.fire)
    s.run = 0
    s.hp = 60
    s.fear = 0
    s.mobs = []
    s.trails = []
    s.hurt = 4
    destination = action = null
  }
  function nextNight() {
    s.night++
    s.season = Math.floor((s.night - 1) / 4) % 4
    if (s.night % 4 === 1) {
      s.reward = false
      if (restored(s, 6)) s.food = Math.min(6, s.food + 1)
      if (s.marks.length === 4) s.marks = []
    }
    s.mobs = s.mobs.filter((m) => m.phase === 'counter')
    r().leg = 0
    const meals = climate(s) === 6 && (chapter(s) === 9 || s.night % 4 === 1) ? 2 : 1
    for (let j = 0; j < meals && !s.down; j++) {
      if (s.food <= 0) {
        const id = food.find((i) => s.bag[i])
        if (id) eat(id)
      }
      if (s.food > 0) s.food--
      else hurt(12)
    }
    if (s.down) return
    say(seasons[s.season] + ' · 第 ' + s.night + ' 夜', 'dawn')
  }
  const follow = companion(s, walk, slide, free, emit)
  function dogStep(dt) {
    const d = s.dog,
      was = { x: d.x, z: d.z }
    slide(d)
    follow(dt)
    const trip = d.trip
    if (d.mode === 'seek') {
      let node = s.nodes[d.target]
      if (!node || !enabled(node)) {
        // A player may have taken the item first. Never harvest it twice.
        const id = trip?.wanted
        node = nearest(
          s.nodes.filter(
            (v) => enabled(v) && ![45, 46, 6].includes(v.id) && (!id || v.id === (id === 5 ? 47 : id)),
          ),
          d,
        )
        if (node) d.target = node.i
        else {
          d.mode = 'return'
          d.trip = null
        }
      }
      if (node) {
        const stop = s.nodes[trip?.via],
          goal = stop || node
        const due = stop ? trip.stop : (trip?.pickup ?? s.time) - 1.15
        const distance = dist(d, goal)
        if (distance > 0.34 && (!trip || s.time < trip.pickup + 2)) {
          const speed = trip
            ? Math.min(4.65, Math.max(1.6, (distance - 0.3) / Math.max(0.05, due - s.time)))
            : 3.65
          walk(d, goal, dt * speed)
        } else if (distance > 0.34) {
          d.mode = 'return'
          d.trip = null
        } else {
          d.idle = 'sniff'
          if (stop) {
            if (s.time >= trip.stop + 0.95) delete trip.via
          } else if (!trip || s.time >= trip.pickup) {
            harvest(node, true)
            d.mode = 'return'
            d.idle = ''
            say('松子衔到了物资', 'bark')
          }
        }
      }
    } else if (d.mode === 'return') {
      const distance = dist(d, s.p),
        boost = restored(s, 7) ? 1.25 : 1
      const speed = trip
        ? Math.min(5.6 * boost, Math.max(1.45, (distance - 0.5) / Math.max(0.05, trip.home - s.time)))
        : 4 * boost
      const arrived = walk(d, s.p, speed * dt) || dist(d, s.p) < 0.56
      if (s.oil > 0 && (!s.trails.length || dist(s.trails.at(-1), d) > 0.206))
        s.trails.push({ x: d.x, z: d.z, yaw: d.yaw, until: s.time + (r().kit === 3 ? 10 : 6) })
      if (arrived) {
        d.mode = 'follow'
        d.trip = null
        delete d.target
        if (d.carry) {
          const id = d.carry
          d.carry = null
          r().dog = s.night
          const n = add(id)
          say(n ? '松子带回' : '鲜物已满，松子送给了旅人', 'gift', d, id)
        }
      }
    }
    d.moving = dist(was, d) > 0.0001
    s.trails = s.trails.filter((v) => v.until > s.time)
  }
  function spawn(j) {
    const k = (s.night - 1 + j) % 4,
      id = enemies[k][(Math.floor((s.night - 1) / 4) + j) % 4]
    let a = 2.39 * s.night + j * pi
    if (Math.hypot(s.p.x - Math.sin(a) * 5.69, s.p.z - Math.cos(a) * 5.69) < 3.7) a += pi
    r().seen |= 1 << id
    let x = Math.sin(a) * 5.69,
      z = Math.cos(a) * 5.69
    if (dist(s.p, { x, z }) > 7.8) {
      a = dir(s.p, fire) + 0.93 * Math.sin(a)
      x = s.p.x + Math.sin(a) * 5.37
      z = s.p.z + Math.cos(a) * 5.37
    }
    s.mobs.push({
      kind: 'mob',
      x,
      z,
      hp: vitality(id),
      maxHp: vitality(id),
      id,
      k,
      phase: 'chase',
      age: 0,
      yaw: a + Math.PI,
      wind: 0,
      stun: 0,
    })
    slide(s.mobs.at(-1))
    say(['有人盯上了口粮', '当心惊吓', '它要扑灭灯', '小心冲撞'][k], 'warn', s.mobs.at(-1))
  }
  function monsters(dt) {
    const zone = climate(s),
      rank = Math.min(1, chapter(s) / 8 + 0.07 * Math.min(3, s.years))
    for (let i = s.mobs.length - 1; i >= 0; i--) {
      const m = s.mobs[i],
        spec = profiles[m.id]
      m.maxHp ??= vitality(m.id)
      m.hp ??= m.maxHp
      slide(m) // Handles regrowth and old saves inside obstacles.
      const d = dist(s.p, m)
      m.age = (m.age || 0) + dt
      if (m.phase === 'counter') {
        if (!s.attack || s.time - s.attack.at >= s.attack.contact) {
          if (--m.hp <= 0) {
            away(m)
            r().repelled = s.night
            s.repel++
            say('赶走了捣乱鬼', 'swing', m)
          } else {
            m.phase = 'recoil'
            m.age = 0
            m.stun = 0.33
            say('击中，还需 ' + m.hp + ' 次', 'impact', m)
          }
        }
        continue
      }
      if (m.phase === 'recoil') {
        m.stun = Math.max(0, 0.33 - m.age)
        const knock = Math.max(0, 1 - m.age / 0.24) * dt * 2.75
        displace(m, -Math.sin(m.yaw) * knock, -Math.cos(m.yaw) * knock)
        if (!m.stun) m.phase = 'chase'
        continue
      }
      if (m.phase === 'away') {
        displace(m, -Math.sin(m.yaw) * dt * 1.75, -Math.cos(m.yaw) * dt * 1.75)
        if (m.age >= 0.54) s.mobs.splice(i, 1)
        continue
      }
      if (m.phase === 'strike') {
        const u = Math.min(1, m.age / spec[4]),
          jump = spec[5] * Math.sin(Math.PI * Math.min(0.5, u))
        const prev = spec[5] * Math.sin(Math.PI * Math.min(0.5, Math.max(0, (m.age - dt) / spec[4])))
        displace(m, (m.aim.x - m.from.x) * (jump - prev), (m.aim.z - m.from.z) * (jump - prev))
        if (u >= 0.5 && !m.landed) {
          m.landed = true
          if (dist(s.p, m.aim) < m.radius && (!nearFire() || !s.fire)) {
            if (m.k === 0 && s.built.includes(41)) say('储物箱保住了口粮', 'shield', m)
            if (m.k === 0 && !s.built.includes(41)) {
              const had = s.food > 0
              s.food = Math.max(0, s.food - 1)
              say(had ? '丢了一餐' : '口袋空空，它跑了', 'hit', m)
            }
            if (m.k === 1) {
              s.fear += 59
              say('受到惊吓', 'hit', m)
            }
            if (m.k === 2) {
              s.oil = Math.max(0, s.oil - 12)
              say('灯油 −12 秒', 'hit', m)
            }
            if (m.k === 3) hurt(22)
          } else say('躲开了', 'miss', m)
        }
        if (u >= 1) away(m)
        if (s.down) return
        continue
      }
      if (m.stun > 0) {
        m.stun -= dt
        continue
      }
      if (m.wind > 0) {
        m.wind = Math.max(0, m.wind - dt)
        if (!m.wind) {
          m.phase = 'strike'
          m.age = 0
          m.from = pt(m.x, m.z)
          m.radius ??= 1.21
        }
      } else if (d < 1.22) {
        m.duration =
          Math.max(1.07, spec[3] - (zone === 7 ? 0.17 : 0) - rank * 0.077) + (restored(s, 4) ? 0.2 : 0)
        m.wind = m.duration
        m.aim = pt(s.p.x, s.p.z)
        m.yaw = dir(m, s.p)
        m.radius = [1.02, 1.39, 1.13, 1.21][m.k] + 0.04 * (m.id % 3)
        say('离开红圈，或收伞反击', 'alert', m)
      } else if ((s.decoy || 0) < s.time) {
        const speed = (0.476 + s.season * 0.039 + rank * 0.307) * pace(m.id)
        const sway = [0.46, 0, -0.26, 0.11][m.k] * Math.sin(m.age * 2.83 + m.id)
        walk(m, s.p, speed * dt, sway)
      }
    }
  }
  function step(dt, x = 0, z = 0) {
    if (s.down || s.talk || s.page === 'sleep') return
    const old = span()
    s.time += dt
    s.run += dt
    s.best = Math.max(s.best, s.run)
    if (span() < old) nextNight()
    if (s.down) return
    for (const tree of s.nodes) if (tree.id === 45 && tree.hits && tree.fruitAt <= s.time) tree.hits = 0
    const t = span(),
      cross = (v) => old < v && t >= v
    if (cross(24))
      say(s.oil ? '黑潮将至，靠近营火或松子' : s.fire ? '灯油耗尽，回到火边' : '灯油耗尽，快找松脂', 'alarm')
    if (cross(32)) say(s.oil || s.fire ? '黑潮 · 保持在光里' : '快取松脂，点亮扇灯', 'tide')
    if (cross(50)) say('潮退了，清点物资', 'dawn')
    if (cross(s.night === 1 ? 26 : 14)) spawn(0)
    const zone = climate(s)
    if (
      cross(zone === 7 ? 25 : 36) &&
      (s.night % 4 === 3 || zone === 7 || (chapter(s) >= 3 && s.night % 4 === 2))
    )
      spawn(1)
    if (r().leg && r().until <= s.time) {
      r().leg = 0
      say('引火熄灭，回第一站再试')
    }
    s.cool = Math.max(0, s.cool - dt)
    s.hurt = Math.max(0, s.hurt - dt)
    const rain = ((season() === 2 && s.p.x > 2.6) || (zone === 1 && s.p.x < -2.6)) && !s.built.includes(44)
    const hot = season() === 3 && t < 32 && s.p.x < 3.6 && !s.open && (s.coolUntil || 0) < s.time
    const speed = dt * (rain ? (restored(s, 1) ? 2.4 : 1.74) : hot ? 2.26 : 3)
    const p = s.p,
      last = pt(p.x, p.z)
    if (s.attack && s.time - s.attack.at >= s.attack.length) s.attack = null
    if (s.attack && s.time - dt - s.attack.at < s.attack.contact) {
      /* Plant feet until impact. */
    } else if (x || z) {
      destination = action = null
      const a = Math.atan2(x, z)
      displace(p, Math.sin(a) * speed, Math.cos(a) * speed)
      p.yaw = a
    } else if (destination?.kind === 'mob') {
      if (
        !s.mobs.includes(destination) ||
        ['strike', 'away'].includes(destination.phase) ||
        dist(p, destination) > 2.8
      )
        destination = action = null
      else if (dist(p, destination) < 1.48) {
        destination = action = null
        act()
      } else walk(p, destination, speed)
    } else if (destination) {
      // A buffered gathering tap must not walk into the trunk while the axe
      // is still swinging. If the dog took the pickup, cancel the pending tap.
      if (action?.kind === 'node' && !enabled(action)) destination = action = null
      else if (
        destination.buffered ||
        dist(p, destination) < (action || destination.approach ? 0.84 : 0.057)
      ) {
        if (destination.approach) {
          p.yaw = dir(p, destination)
          destination = action = null
        } else if (action) {
          if (s.cool <= 0) {
            const v = action
            destination = action = null
            interact(v)
          }
        } else destination = null
      } else walk(p, destination, speed)
    }
    slide(p)
    p.moving = dist(last, p) > 0.0001
    dogStep(dt)
    monsters(dt)
    if (s.down) return
    s.fire = Math.max(
      0,
      s.fire -
        (season() === 1 ? 1.25 : 1) *
          (zone === 3 ? 1.3 : zone === 8 ? 0.86 : 1) *
          (r().kit === 2 ? 0.88 : 1) *
          dt,
    )
    s.dark = t >= 32 && t < 50
    s.lit = (s.dark || s.dog.mode !== 'follow') && s.oil > 0
    if (s.lit)
      s.oil = Math.max(0, s.oil - dt * (zone === 2 && !nearFire() ? 1.3 : 1) * (restored(s, 2) ? 0.85 : 1))
    if (!s.oil && (s.dark || s.dog.mode !== 'follow')) eat(s.bag[40] ? 40 : 13)
    s.lit = (s.dark || s.dog.mode !== 'follow') && s.oil > 0
    const safety = safe()
    if (s.fear >= 100) {
      s.fear = 44
      hurt(12)
      if (s.down) return
    }
    s.fear = Math.max(0, s.fear + dt * (s.dark && !safety ? 14 : hot ? 2.4 : -30))
    if (s.fear >= 100) {
      s.fear = 44
      hurt(12)
    }
    if (!s.fire && season() === 1 && cross(51)) hurt(12)
  }
  return {
    step,
    threat,
    foe,
    finishLine,
    station,
    safe,
    scent,
    act,
    eat,
    craft,
    enabled,
    rescue,
    choices,
    nearest,
    interact,
    whistle,
    span,
    nearFire,
    approach(v) {
      destination = { x: v.x, z: v.z, approach: true }
      action = null
    },
    buffer(v) {
      destination = { buffered: true }
      action = v
    },
    go(v, auto) {
      if (!auto) slide(v, s.p)
      destination = v
      action = auto ? v : null
    },
    cancel() {
      destination = action = null
    },
    toggle() {
      if (s.attack) return
      s.open = !s.open
      say(s.open ? '撑伞 · 防晒避雨' : '收伞 · 快速挥击', s.open ? 'unfurl' : 'fold')
    },
  }
}
const pi = Math.PI
