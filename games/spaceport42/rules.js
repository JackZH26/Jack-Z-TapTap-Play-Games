export const goods = [
  ['建材箱', 16, 3600, 1, 10, 'M'],
  ['储水罐', 30, 7900, 2, 8, 'W'],
  ['望远镜', 12, 6800, 1, 5, 'O'],
  ['客运舱', 18, 9200, 2, 5.5, 'P'],
  ['树苗舱', 8, 5100, 1, 6, 'G'],
  ['工程车', 42, 12800, 2, 11, 'R'],
  ['补给箱', 10, 2800, 1, 9, 'S'],
]

export const routes = [
  ['锚港', '均衡装载', 32, [0, 4, -6, 8, -9, 6, -4, 0], 3, 28],
  ['净水站', '水箱回摆', 43, [0, -6, 10, 3, -12, 7, 10, -8, 0], 2, 48],
  ['天文台', '持续右偏', 49, [0, 6, 12, 7, 14, 9, 12, 5, 0], 2, 50],
  ['旅居舱', '客运反风', 52, [0, 6, 12, -9, -13, 8, -10, 5, 0], 2, 60],
  ['温室', '高空乱流', 56, [0, 9, -5, 11, -10, 13, -11, 9, -13, 6, 0], 2, 58],
  ['船坞', '重载接驳', 62, [0, -9, 6, -12, 14, 5, -10, 12, -8, 8, -6, 0], 1, 76],
]

export const clamp = (v, a, b) => Math.min(b, Math.max(v, a))

export const type = (p) => p.id % 7

export const g = (p) => goods[type(p)]

export function cells(p) {
  const c = [p.x + 4 * p.y]
  2 === g(p)[3] && c.push(c[0] + (p.rot % 2 ? 4 : 1))
  return c
}

export function base(p) {
  let len = g(p)[3] - 1
  return [p.x + len * (1 - (p.rot % 2)) * 0.5 - 1.5, p.y + len * (p.rot % 2) * 0.5 - 0.5]
}

export function weight(list) {
  return list.reduce((s, p) => s + g(p)[1], 0)
}

export function fit(list, p) {
  if (
    weight([...list, p]) > 100 ||
    p.x < 0 ||
    p.y < 0 ||
    p.x > 3 ||
    p.y > 1 ||
    (2 === g(p)[3] && (p.rot % 2 ? p.y > 0 : p.x > 2))
  ) {
    return !1
  }
  const hit = list.filter((a) => cells(a).some((c) => cells(p).includes(c)))
  return 0 === hit.length
    ? {
        ...p,
        z: 0,
      }
    : 1 === hit.length &&
        0 === type(hit[0]) &&
        !hit[0].z &&
        1 === g(p)[3] && {
          ...p,
          z: 1,
        }
}

export const blocked = (l, p) => !p.z && l.some((q) => q.z && cells(p).includes(cells(q)[0]))

export function load(l) {
  let x = 0,
    y = 0,
    h = 0,
    w = weight(l)
  for (const p of l) {
    let [a, b] = base(p),
      kg = g(p)[1],
      f = 5 === type(p) ? 0.29 : 0
    x += (a + f * Math.cos((p.rot * Math.PI) / 2)) * kg
    y += (b + f * Math.sin((p.rot * Math.PI) / 2)) * kg
    h += 0.09 * p.z + (4 === type(p) ? 0.09 : 0)
  }
  return {
    bias: (16 * x) / (64 + w),
    pitch: (10 * y) / (64 + w),
    factor: 1 + h + 0.002 * w,
    water: l.some((a) => 1 === type(a)),
    w,
  }
}

export const briefs = [
  ['均衡装载', '两侧分载', '叠放无损', [0, 6], [1, 6, 0]],
  ['水箱回摆', '纵放减晃', '静水入港', [1, 0, 4], [1, 3, 6]],
  ['持续右偏', '左置重货', '稳像四秒', [2, 5, 1, 4], [2, 0, 6, 3]],
  ['客运反风', '缓移配重', '平稳客运', [3, 1, 0], [3, 4, 2, 6]],
  ['温室中转', '先卸水罐', '护苗无损', [4, 1, 0, 6], [4, 1, 3, 2]],
  ['重载双送', '先卸水或建材', '重载精运', [5, 1, 0, 2, 4], [5, 0, 6, 3]],
]

export const variants = ['叠装逆风', '横浪供水', '反向稳像', '夜航客运', '逆风育苗', '逆风船坞']

export const orderKey = (s) => (s.special ? 'x' + s.r : s.week >= 0 ? 'w' + s.week : s.r)

export const cargoOf = (s) => (s.dropped ? [...s.list, s.dropped] : s.list)

export const packing = (s) => s.manifest || s.list

export const trimLabel = (n) =>
  Math.abs(n) < 0.05 ? '平衡' : (n > 0 ? '右' : '左') + Math.abs(n).toFixed(1) + '°'

export const rate = (s, id) => (!s.v || briefs[s.r][s.special ? 4 : 3].includes(id % 7) ? 1 : 0.4)

export const quote = (s, id) => Math.round(goods[id % 7][2] * rate(s, id))

export const stopAt = (s) => 0.58 * (routes[s.r][2] - 5)

export const inStop = (s) => null != s.stop && s.stop < 3

export const stopOptions = (s) =>
  s.r < 4 ? [] : s.list.filter((p) => (1 === type(p) || (5 === s.r && 0 === type(p))) && !blocked(s.list, p))

export function firstDrop(s) {
  const options = stopOptions(s)
  return options.find((p) => p.id === s.dropId) || options[0]
}

export const afterDrop = (s, id) => load(s.list.filter((p) => p.id !== id)).bias

export function specialty(s) {
  if (!s.v) {
    return !1
  }
  const main = s.list.find((p) => type(p) === s.r)
  switch (s.r) {
    case 0:
      return s.list.some((p) => p.z) && s.list.every((p) => p.loss < 0.1)

    case 1:
      return Math.abs(s.swing) < 0.12 && main.loss < 1

    case 2:
      return s.steadyBest >= 4

    case 3:
      return s.comfort >= 92

    case 4:
      return main.loss < 0.1

    case 5:
      return weight(cargoOf(s)) >= 90 && cargoOf(s).every((p) => p.loss < 5)
  }
}

export function flightHint(s) {
  if (2 === s.r) {
    return wind(s, Math.max(0, 8 - (s.t || 0))) > 0 ? '持续右推 · 重货偏左' : '持续左推 · 重货偏右'
  }
  if (s.r >= 4) {
    const p = firstDrop(s)
    if (!p) {
      return 4 === s.r ? '加装水罐 · 中转卸水' : '中转需水罐或空顶建材'
    }
    const n = wind(
      {
        ...s,
        t: stopAt(s),
      },
      2.4,
    )
    return (
      '卸后' + trimLabel(afterDrop(s, p.id)) + ' · ' + (n > 0 ? '右推' : '左推') + Math.abs(n).toFixed(0) + '°'
    )
  }
  return ['点亮色必运件 · 拖动换位', '纵放减晃 · 横放留整排', '', '提前缓移 · 避免急转'][s.r]
}

export function lesson(s) {
  if (!s.v) {
    return ''
  }
  if (s.r >= 4 && s.dropped) {
    const before = load(s.manifest).bias,
      after = load(s.list).bias
    return (
      '卸下' +
      g(s.dropped)[0] +
      ' · ' +
      trimLabel(before) +
      ' 变为 ' +
      trimLabel(after) +
      '。' +
      (Math.abs(after) > 3
        ? '首卸件可尝试靠中线。'
        : 4 === s.r
          ? '专长需树苗无损。'
          : '满 90 吨且各件损耗低于 5%。')
    )
  }
  return 2 === s.r
    ? '稳像最长 ' + s.steadyBest.toFixed(1) + ' / 4 秒。高轨保持 ±3°，镜筒放内侧底层。'
    : 3 === s.r
      ? '舒适度 ' + Math.floor(s.comfort) + '% · 目标 92%。反风前慢推，避免快速回摆。'
      : 1 === s.r
        ? '液面回摆 ' + Math.abs(s.swing).toFixed(2) + '° · 目标低于 0.12°，水罐损耗低于 1%。'
        : 0 === s.r
          ? '用建材托起一件单格货，全单无损可获叠装印记。'
          : '重载精运需满 90 吨且每件损耗低于 5%。'
}

export function init(r, list, week = -1, order = {}) {
  const manifest = list.map(({ id, x, y, z, rot }) => ({
    id,
    x,
    y,
    z,
    rot,
  }))
  const dropId = firstDrop({
    r,
    list,
    dropId: order.dropId,
  })?.id
  return {
    r,
    v: 2,
    manifest,
    dropId,
    special: !!order.special,
    comfort: 100,
    steady: 0,
    steadyBest: 0,
    fine: 0,
    list: manifest.map((p) => ({
      ...p,
      loss: 0,
      slip: 0,
    })),
    week,
    t: 0,
    trim: 0,
    target: 0,
    omega: 0,
    angle: 0.5 * load(list).bias,
    flow: 0,
    swing: 0,
    brake: 7,
    holding: !1,
    lock: 0,
    clips: routes[r][4],
    danger: 0,
    peak: 0,
    elapsed: 0,
    ok: null,
    aligned: 0,
    catching: !1,
  }
}

export function wind(s, ahead = 0) {
  const [, , duration, pattern] = routes[s.r],
    k = clamp(((s.t || 0) + ahead) / duration, 0, 0.999999) * (pattern.length - 1),
    i = Math.floor(k)
  let f = clamp((k - i - 0.36) / 0.64, 0, 1)
  f = f * f * (3 - 2 * f)
  const base = pattern[i] + (pattern[i + 1] - pattern[i]) * f
  if (s.special) {
    return -base * (1 === s.r ? 1.13 : 1)
  }
  if (s.v && s.week >= 0) {
    const t = (s.t || 0) + ahead,
      envelope = Math.sin(Math.PI * clamp(t / (duration - 5), 0, 1))
    return [
      -base,
      0.85 * base + 3 * envelope * Math.sin(1.35 * t),
      0.9 * -base - 3 * envelope,
      base + 3 * envelope * Math.cos(t),
    ][s.week]
  }
  return base * (s.week < 0 ? 1 : [-1, 1.08, -1.09, 1.14][s.week])
}

export function step(s, dt) {
  if (null !== s.ok) {
    return
  }
  if (s.v && s.r >= 4 && null != s.dropId && s.t >= stopAt(s) && 3 !== s.stop) {
    s.stop = Math.min(3, (s.stop || 0) + dt)
    s.trim += clamp(s.target - s.trim, 1.35 * -dt, 1.35 * dt)
    s.angle *= Math.exp(5 * -dt)
    s.omega *= Math.exp(6 * -dt)
    s.flow *= Math.exp(4 * -dt)
    s.swing *= Math.exp(4 * -dt)
    if (s.stop >= 1.85 && !s.dropped) {
      s.dropped = s.list.find((p) => p.id === s.dropId)
      s.list = s.list.filter((p) => p.id !== s.dropId)
    }
    return
  }
  const a = load(s.list),
    braking = s.holding && s.brake > 0,
    locked = s.lock > 0
  const duration = routes[s.r][2]
  s.brake = Math.max(0, s.brake - (braking ? dt : 0))
  s.lock = Math.max(0, s.lock - dt)
  s.elapsed += dt
  s.t += dt * (braking ? 0.46 : 1)
  s.trim += clamp(s.target - s.trim, 1.35 * -dt, 1.35 * dt)
  const force = wind(s) * a.factor * (braking ? 0.45 : 1)
  if (a.water) {
    s.flow +=
      (10 * -s.swing -
        1.55 * s.flow +
        s.omega * (s.v ? (s.list.find((p) => 1 === type(p)).rot % 2 ? 0.52 : 1.26) : 0.82)) *
      dt
    s.swing += s.flow * dt
  }
  const torque =
    a.bias +
    force +
    s.trim * (18 - Math.abs(a.pitch)) +
    (a.water ? s.swing : 0) +
    s.list.reduce((v, p) => v + p.slip * g(p)[1] * 0.052, 0)
  s.omega += (9 * (torque - s.angle) - s.omega * (braking ? 7 : 4.2)) * dt
  s.angle += s.omega * dt
  let m = Math.abs(s.angle)
  if (s.v && 3 === s.r) {
    s.sway = (s.sway || 0) + (Math.abs(s.omega) - (s.sway || 0)) * (1 - Math.exp(6 * -dt))
    s.comfort = Math.max(0, s.comfort - dt * Math.max(0, s.sway - 4) * 0.46)
  }
  if (s.v && 2 === s.r && s.t >= 0.52 * duration && s.t < duration - 5) {
    s.steady = m <= 3 ? s.steady + dt : 0
    s.steadyBest = Math.max(s.steadyBest, s.steady)
  }
  s.peak = Math.max(s.peak, m)
  s.danger = clamp(s.danger + dt * (m > 14 ? 0.25 * (m - 13) : -0.9) * (locked ? 0.35 : 1), 0, 3)
  for (let p of s.list) {
    const tol = g(p)[4] - 1.5 * p.z + (s.v && 2 === type(p) && !p.z && Math.abs(base(p)[0]) < 1 ? 1.4 : 0)
    if (locked) {
      p.slip *= Math.exp(4 * -dt)
    } else {
      p.slip = clamp(p.slip + dt * (Math.sign(s.angle) * Math.max(0, m - tol) * 0.075 - 0.32 * p.slip), -0.9, 0.9)
      p.loss = clamp(p.loss + dt * (0.98 * Math.max(0, m - tol) + 1.3 * Math.abs(p.slip)), 0, 100)
    }
  }
  if (s.danger >= 3 || s.list.find((p) => type(p) === s.r).loss >= 65) {
    s.ok = !1
    s.reason = s.danger >= 3 ? '平台倾斜过久，保护停机' : '主货损耗超过 65%'
  }
  if (null === s.ok && s.t >= duration - 5) {
    s.catching && m <= (5 === s.r ? 3 : 5) ? (s.aligned += dt) : (s.aligned = Math.max(0, s.aligned - 1.65 * dt))
    s.v && (s.fine = s.catching && m <= 1.5 && Math.abs(s.omega) < 2 ? s.fine + dt : 0)
    if (s.aligned >= 1) {
      s.ok = !0
      s.reason = '接驳锁闭'
      return
    }
  }
  if (null === s.ok && s.t >= duration) {
    s.ok = !1
    s.reason = m > (5 === s.r ? 3 : 5) ? '入站倾角超过 ' + (5 === s.r ? 3 : 5) + '°' : '未按住接驳满 1 秒'
  }
}

export function pay(s) {
  return s.ok
    ? Math.round(
        cargoOf(s).reduce((v, p) => v + quote(s, p.id) * (1 - p.loss / 100), 0) +
          Math.max(0, 1000 - 100 * (s.elapsed - s.t)),
      )
    : 0
}

export function instruments(s, roll) {
  const live = 't' in s,
    span = routes[s.r][2] - 5
  const p = live ? clamp(s.t / span, 0, 1) : 0,
    braking = live && s.holding && s.brake > 0
  const split = s.v && null != s.dropId,
    leg = p < 0.58 ? 0.58 : 0.42,
    u = split ? (p < 0.58 ? p : p - 0.58) / leg : p
  const travel = (split && p >= 0.58 ? 0.58 : 0) + (split ? leg : 1) * u * u * (3 - 2 * u)
  const rate = (6 * (braking ? 0.46 : 1) * u * (1 - u)) / span
  const speed = null != s.ok || inStop(s) ? 0 : (420000 * rate) / 120
  const state = live
    ? !1 === s.ok
      ? 'STOP'
      : !0 === s.ok
        ? 'LOCK'
        : inStop(s) || p >= 1
          ? 'HOLD'
          : braking
            ? 'BRAKE'
            : 'ASC'
    : 'READY'
  return {
    alt: 420 * travel,
    speed,
    roll,
    travel,
    state,
    limit: 5 === s.r ? 3 : 5,
  }
}
