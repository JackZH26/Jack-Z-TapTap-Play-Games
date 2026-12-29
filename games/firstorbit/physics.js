export const slots = ['主机', '主燃料', '助推组', '上面级', '护罩']

export const parts = [
  [
    ['轻型', 2, 1, 33, 6.4],
    ['标准', 4, 2, 50, 6.2],
    ['重型', 7, 3.5, 72, 5.95],
    ['集群', 11, 5, 91, 5.85],
  ],
  [
    ['短箱', 2, 1, 12],
    ['中箱', 3, 1.7, 20],
    ['长箱', 5, 2.5, 29],
    ['满箱', 7, 3.5, 39],
  ],
  [
    ['空位', 0, 0, 0, 0],
    ['双联', 3, 2, 18, 3],
    ['四联', 6, 4, 36, 6],
  ],
  [
    ['微型', 2, 1.1, 3.4, 5.5, 12],
    ['标准', 4, 1.6, 6, 6, 20],
    ['远航', 7, 2, 10, 6.9, 26],
    ['深空', 10, 3, 14, 9.5, 33],
  ],
  [
    ['裸装', 0, 0, 1.6, 0],
    ['轻壳', 2, 0.65, 0.67, 1],
    ['隔振', 4, 1.45, 0.53, 2],
  ],
]

const goals = {
  轨: ['近地入轨', 1, 6, 0, 0],
  柔: ['精密护送', 1, 3, 1, 0],
  轻: ['小型载荷', 1, 5, 0, 0],
  展: ['展开载荷', 1, 3.7, 2, 0],
  人: ['载人入轨', 1, 2.7, 1, 0],
  高: ['高椭圆轨道', 1.26, 5, 1, 0],
  接: ['交会准备', 1, 2.8, 1, 0],
  补: ['货运交会', 1, 4, 2, 0],
  舱: ['重型舱段', 1, 4.5, 1, 0],
  月: ['地月转移', 1.37, 5, 1, 0],
  奔: ['载人奔月', 1.37, 3, 1, 0],
  逃: ['地球逃逸', 1.417, 5, 1, 0],
  远: ['深空注入', 1.48, 4, 2, 0],
  回: ['回收留量', 1, 4, 1, 3],
  试: ['亚轨道试飞', 0.89, 4, 1, 5],
}

export function contract(m) {
  let [name, k, limit, shield, reserve] = goals[m[5]]
  'webb' == m[4] && (k = 1.39)
  return {
    name,
    k,
    limit,
    shield,
    reserve,
    cargo: 0.8 + 0.53 * Number(m[6]) + 0.01 * (m[13] || 0),
    capacity: m[14] || 100,
    extra:
      {
        接: 1.4,
        补: 1,
        舱: 0.6,
      }[m[5]] || 0,
  }
}

export const dt = 1 / 60

const R = 48,
  mu = R * R

export function create(m, choice) {
  const c = contract(m),
    p = choice.map((j, i) => parts[i][j]),
    [e, t, b, u, s] = p
  let lower = e[2] + t[2] + b[2],
    fuel = t[3] + b[4],
    upper = u[2] + u[3] + c.cargo + s[2],
    thrust = e[3] + b[3],
    mass = lower + fuel + upper
  let speed = e[4] - 0.12 * choice[2]
  return {
    c,
    choice: [...choice],
    price: p.reduce((n, v) => n + v[1], 0),
    twr: thrust / mass,
    mass,
    upper,
    thrust,
    speed,
    u,
    s,
    fuel,
    start: fuel,
    stage: 1,
    t: 0,
    x: 0,
    y: R,
    vx: 0,
    vy: 0,
    h: 0,
    v: 0,
    peak: 0,
    q: 0,
    peri: -R,
    ratio: 0,
    left: u[3],
    wait: !1,
    done: !1,
    ok: !1,
    reason: '',
    tip: '',
  }
}

function finish(g, ok, reason, tip) {
  g.ok = ok
  g.done = !0
  g.reason = reason
  g.tip = tip
  return g
}

export function separate(g) {
  if (!(g.done || 1 !== g.stage || g.t < 0.3)) {
    if (g.fuel + 1e-7 < g.c.reserve) {
      return finish(g, !1, '回收余量不足', '为下级多留燃料')
    }
    if (g.h < [0, 0, 1.1, 1.78][g.choice[3]]) {
      return finish(g, !1, '上面级点火过低', '远航和深空级需要更稀薄的空气，延后分离或增大主燃料箱')
    }
    g.drop = g.fuel
    g.stage = 2
    g.split = g.t
    g.mass = g.upper
    g.wait = !1
  }
}

function check(g) {
  const { c } = g
  const r = Math.hypot(g.x, g.y),
    v2 = g.vx ** 2 + g.vy ** 2,
    L = g.y * g.vx - g.x * g.vy
  const ecc = Math.sqrt(Math.max(0, 1 + ((v2 - 4608 / r) * L * L) / (mu * mu)))
  g.peri = (L * L) / mu / (1 + ecc) - R
  g.h = r - R
  g.v = Math.sqrt(v2)
  g.ratio = L / Math.sqrt(mu * r)
  return g.h < -0.002
    ? finish(g, !1, '轨迹回落', '提高离架推重比，或等主级燃尽再分离')
    : g.peak > c.limit + 0.001
      ? finish(g, !1, '过载超限', '检查主机与上面级的搭配，过载随质量减轻而升高')
      : g.h > 0.5 && g.s[4] < c.shield
        ? finish(g, !1, '载荷受损', '本次至少需要' + parts[4][c.shield][0] + '保护')
        : 2 == g.stage && g.h >= 3 && g.ratio >= c.k && (c.k < 1 ? g.peri < 0 : g.peri >= 2)
          ? g.left < c.extra
            ? finish(g, !1, '交付余量不足', '换更大上面级，给交付后机动留出燃料')
            : finish(g, !0, c.name + '达成', '')
          : g.left < 1e-7 || g.t > 24
            ? finish(
                g,
                !1,
                '上面级耗尽',
                g.drop > c.reserve + 1 ? '分离太早，主级还有可用燃料' : '增加上面级容量，或减轻护罩',
              )
            : void 0
}

export function step(g) {
  if (g.done || g.wait) {
    return
  }
  if (1 == g.stage && !g.t && g.mass > g.c.capacity) {
    return finish(g, !1, '超出承重', '发射台承重不足，缩短主燃料箱或减少助推')
  }
  if (g.twr <= 1) {
    return finish(g, !1, '未能离架', '推力小于或等于总重。减小油箱，或加装助推组')
  }
  const low = 1 === g.stage,
    ve = low ? g.speed : g.u[4]
  let a = low ? g.thrust / g.mass : Math.min(g.u[5] / g.mass, 0.96 * g.c.limit)
  const avail = low ? g.fuel - g.c.reserve : g.left
  const h = Math.min(dt, (Math.max(0, avail) * ve) / (a * g.mass)),
    dm = (h * a * g.mass) / ve
  function acc(x, y, vx, vy, mass) {
    const r = Math.hypot(x, y),
      nx = x / r,
      ny = y / r,
      vr = vx * nx + vy * ny,
      vt = vx * ny - vy * nx
    const v = Math.hypot(vx, vy),
      drag = (0.46 * g.s[3] * Math.exp(-Math.max(0, r - R) / 1.35) * v) / mass
    const gravity = mu / (r * r),
      force = (a * g.mass) / mass
    let radial = gravity - (vt * vt) / r + 1.65 * (Math.min(1.75, 0.78 * Math.max(0, 5.4 - (r - R))) - vr)
    radial = Math.max(0.8 * -force, Math.min(force, radial))
    const lateral = Math.sqrt(Math.max(0, force * force - radial * radial))
    return [
      (radial - gravity) * nx + lateral * ny - drag * vx,
      (radial - gravity) * ny - lateral * nx - drag * vy,
    ]
  }
  const [ax, ay] = acc(g.x, g.y, g.vx, g.vy, g.mass),
    u = g.vx + (h * ax) / 2,
    v = g.vy + (h * ay) / 2
  const [bx, by] = acc(g.x + (h * g.vx) / 2, g.y + (h * g.vy) / 2, u, v, g.mass - dm / 2)
  g.x += h * u
  g.y += h * v
  g.vx += h * bx
  g.vy += h * by
  g.mass -= dm
  g.t += h
  g.peak = Math.max(g.peak, a)
  if (low) {
    g.fuel = Math.max(g.c.reserve, g.fuel - dm)
    g.fuel - g.c.reserve < 1e-7 && (g.wait = !0)
  } else {
    g.left = Math.max(0, g.left - dm)
  }
  check(g)
}

export function predict(m, choice, early = 0) {
  let g = create(m, choice)
  for (let n = 0; n < 1600 && !g.done; n++) {
    ;(g.wait || (early && 1 === g.stage && g.fuel / g.start <= early)) && separate(g)
    step(g)
  }
  return g
}
