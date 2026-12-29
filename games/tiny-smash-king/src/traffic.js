import { separation } from './streets.js'
const { PI, sin, cos, min, max, abs, hypot, atan2 } = Math,
  tau = 2 * PI
const glass = 0x204366,
  rubber = 0x2e2340,
  chrome = 0xdde7f1,
  ice = 0x86dbff,
  white = 0xfff8ed,
  stop = 0xff1a33
// Arc-length parametrisation. Tangents match exactly where each bend joins
// the straight. Local forward is +Z, and distance is measured in metres.
function loop(l, r, a, b, radius) {
  const line = r - l - 2 * radius,
    depth = b - a - 2 * radius,
    curve = PI * 0.5 * radius
  const length = 2 * (line + depth) + 4 * curve
  function at(d) {
    d = ((d % length) + length) % length
    for (let i = 0; i < 4; i++) {
      const n = i % 2 ? depth : line,
        rot = i * PI * 0.5,
        x = i < 2 ? r - radius : l + radius,
        z = i === 0 || i === 3 ? a + radius : b - radius
      if (d < n)
        return {
          x: x + sin(rot) * radius + cos(rot) * (d - n),
          z: z - cos(rot) * radius + sin(rot) * (d - n),
          yaw: PI / 2 - rot,
          bend: 0,
        }
      d -= n
      if (d < curve) {
        const t = rot + d / radius
        return { x: x + radius * sin(t), z: z - radius * cos(t), yaw: PI / 2 - t, bend: 1 }
      }
      d -= curve
    }
  }
  return { length, at }
}
const shuttle = { length: 27.6, rail: true, at: (d) => ({ x: d - 18, z: 24, yaw: PI / 2, bend: 0 }) }
const styles = {
  fast: [4.02, 1.78, 1.46],
  coupe: [3.87, 1.84, 1.29],
  touring: [4.31, 1.9, 1.71],
  bug: [3.19, 1.64, 1.51],
  bus: [5.4, 1.94, 2.39],
  double: [5.5, 1.96, 3.26],
  tram: [8.9, 1.94, 2.4],
}
// Three independently breakable sections per vehicle. The sweet coordinates
// stay in local space until posed, including the rotating beads of the hubs.
function vehicle(town, name, style, paint, line, offset, cruise) {
  const [L, W, H] = styles[style],
    bus = style === 'bus' || style === 'double',
    rail = style === 'tram',
    tall = bus || rail,
    double = style === 'double'
  const s = town.site(name, 0, 0, 'car')
  const f = (s.motion = {
    style,
    L,
    W,
    height: H,
    line,
    offset,
    cruise,
    discs: [],
    beans: [],
    speed: cruise,
    phase: 0,
  })
  const size = L / 3
  for (let i = -1; i <= 1; i++) {
    const p = town.part(s, 'car', [[0, 0, W * 0.47]])
    const h = p.hulls[0]
    h.localZ = i * size
    f.discs.push(h)
    if (rail)
      for (const sign of [-1, 1]) {
        const extra = { x: 0, z: 0, r: 0.83, p, localZ: h.localZ + sign * 0.64 }
        p.hulls.push(extra)
        f.discs.push(extra)
        town.blockers.push(extra)
      }
  }
  const add = (u, y, v, r, c, a = 0, lit = 0, wheel = 0) => {
    const p = s.parts[Math.max(0, Math.min(2, Math.floor((v + L * 0.5) / size)))]
    const b = {
      x: 0,
      y,
      z: 0,
      r,
      c,
      yaw: 0,
      up: 0,
      lit,
      tint: 0.965 + 0.035 * sin(u * 9 + v * 7),
      u,
      v,
      a,
      wheel,
      base: y,
    }
    f.beans.push(b)
    p.beans.push(b)
  }
  const half = L * 0.5,
    width = W * 0.5,
    step = tall ? 0.158 : 0.132,
    cols = Math.round(W / step),
    rows = 2 * Math.round(half / step)
  const wheelR = tall ? 0.399 : 0.338,
    axle = L * 0.315
  for (let j = 0; j <= rows; j++) {
    const v = (j * L) / rows - half,
      t = v / half,
      s = abs(t)
    const nose = t > 0.43,
      tip = j === 0 || j === rows
    const pane = style === 'bug' ? 0.74 : style === 'touring' ? 0.86 : style === 'fast' ? 0.77 : 0.7
    const cabin = min(1, max(0, (pane - abs(t + 0.083)) / (style === 'coupe' ? 0.466 : 0.365)))
    const top = tall
      ? H - 0.124 * max(0, 10 * (s - 0.9))
      : (style === 'touring' ? 1.06 : 0.86) +
        cabin * (H - (style === 'touring' ? 1.06 : 0.86)) -
        0.153 * s * s
    const w = width * (1 - (tall ? 0.07 : 0.18) * s ** 6)
    const levels = Math.round((top - 0.26) / step)
    const join = rail && abs(abs(v) - L / 6) < 0.146
    for (let i = 0; i <= levels; i++) {
      const y = 0.256 + (i * (top - 0.256)) / levels,
        roof = i === levels
      const span = w * (1 - (tall ? 0.033 : 0.176) * max(0, (y - 0.82) / max(0.53, H - 0.82)))
      const glazing = tall
        ? (y > 1.02 && y < (double ? 1.78 : H - 0.234)) || (double && y > 2.04 && y < 3.02)
        : y > (style === 'touring' ? 1.02 : 0.863)
      const pillar = tall ? j % 6 === 1 || s > 0.95 : abs(t + 0.18) < 0.044
      for (let k = 0; k <= cols; k++) {
        const side = k === 0 || k === cols
        if (!tip && !side && !roof && i) continue
        const u = (2 * k) / cols - 1
        const insideWheel = abs(abs(v) - axle) < wheelR * 0.91 && y < wheelR * 1.88
        if (insideWheel && side) continue
        let c = i === 0 ? rubber : i === 1 ? chrome : paint,
          lit = 0
        if (roof) {
          if (tall) c = white
          else if (cabin > 0.06 && cabin < 0.984 && abs(u) < 0.82) c = glass
          else if (style === 'fast' && cabin > 0.94 && abs(u) < 0.76) c = 0x385575
          else if (style === 'touring' && abs(u) > 0.71 && cabin > 0.95) c = chrome
        } else if (glazing && (!pillar || (tip && abs(u) < 0.88)) && (!tall || i < levels - 1))
          c = (i + j) % 9 === 1 ? 0x4072a3 : glass
        if (tall && ((y > 0.75 && y < 0.97) || (double && y > 1.8 && y < 2.03)))
          c = rail ? 0x077b9e : 0xffebaf
        if (tip && y > 0.41 && y < (tall ? 0.92 : 0.78)) {
          if (abs(u) > 0.47) {
            c = nose ? 0xfffdda : stop
            lit = 0.54
          } else if (nose && (style !== 'fast' || y < 0.57)) c = rubber
          else if (!nose && y > 0.59 && style === 'coupe') c = stop
        }
        if (tip && i === 1 && abs(u) < 0.27) c = 0xffd144
        if (join) c = 0x404155
        add(
          u * span,
          y - (roof ? 0.048 * u * u : 0),
          v,
          step * 0.703,
          c,
          side ? (Math.sign(u) * PI) / 2 : v > 0 ? 0 : PI,
          lit,
        )
      }
    }
  }
  for (const side of [-1, 1])
    for (const v of rail ? [-3.43, -2.36, -0.73, 0.73, 2.36, 3.43] : [-axle, axle]) {
      for (let ring = 0; ring < 3; ring++)
        for (let k = 0; k < (ring ? 14 : 8); k++) {
          const a = (tau * k) / (ring ? 14 : 8),
            d = wheelR * [0.32, 0.58, 0.845][ring]
          add(
            side * (width + 0.008 - 0.014 * ring),
            wheelR + d * sin(a),
            v + d * cos(a),
            ring === 2 ? 0.093 : 0.073,
            ring === 2 ? rubber : k % 2 ? 0x6a7789 : chrome,
            (side * PI) / 2,
            0,
            v,
          )
        }
      add(side * (width + 0.034), wheelR, v, 0.1, 0xffbc43, (side * PI) / 2)
    }
  for (const i of [-1, 1]) {
    if (!rail)
      add((width + 0.095) * i, tall ? 1.61 : 0.98, tall ? half - 0.25 : 0.74, 0.116, paint, (PI * i) / 2)
    if (style === 'coupe' || style === 'bug')
      for (let j = 0; j < 9; j++) {
        const a = (tau * j) / 9
        add(i * 0.48 + 0.117 * cos(a), 0.757 + 0.13 * sin(a), half - 0.022, 0.056, ice, 0, 0.55)
      }
    if (style === 'coupe')
      for (let j = -4; j <= 4; j++) add(i * 0.34 + j * 0.079, 0.91, -half + 0.13, 0.076, paint, PI)
  }
  if (rail) {
    for (let j = 0; j < 19; j++) {
      const a = (tau * j) / 19
      add(0, H + 0.24 + 0.25 * sin(a), 0.63 * cos(a), 0.071, rubber, PI / 2)
    }
    for (let j = -5; j <= 5; j++) add(j * 0.104, H + 0.51, 0, 0.068, 0xff9232)
  }
  if (tall)
    for (let k = -3; k <= 3; k++) add(k * 0.106, double ? 1.86 : 2.03, half + 0.07, 0.076, 0xffd23a, 0, 0.75)
  return s
}
function pose(s) {
  const f = s.motion,
    a = f.line.at(f.d),
    u = cos(a.yaw),
    v = sin(a.yaw)
  s.x = a.x
  s.z = a.z
  f.yaw = a.yaw
  for (const h of f.discs) {
    h.x = a.x + h.localZ * v
    h.z = a.z + h.localZ * u
  }
  const height = f.lift + 0.014 * sin(f.d * 5) * min(1, f.speed)
  const w = f.phase,
    cw = cos(w),
    sw = sin(w)
  for (const b of f.beans) {
    let z = b.v,
      y = b.base
    if (b.wheel) {
      const r = f.L >= 5 ? 0.399 : 0.338,
        dx = z - b.wheel,
        dy = y - r
      z = b.wheel + dx * cw + dy * sw
      y = r + dy * cw - dx * sw
    }
    b.x = a.x + b.u * u + z * v
    b.z = a.z + z * u - b.u * v
    b.y = height + y
    b.yaw = b.a + a.yaw
  }
}

export function traffic(town) {
  const market = loop(-24.16, 16.14, -4.69, 4.41, 3.4)
  const bay = loop(26.14, 33.94, -10.17, 6.12, 3.58)
  const lines = [market, bay, shuttle],
    lanes = []
  const grid = new Map(town.roads.map((p) => [p.z * 128 + p.x, p]))
  const tile = (x, z) => grid.get(Math.round(z) * 128 + Math.round(x))
  for (const line of lines)
    for (let k = 0; k < line.length; k += 0.15) {
      const pt = line.at(k)
      lanes.push(pt)
      for (let z = -2; z <= 2; z++)
        for (let x = -2; x <= 2; x++) {
          const p = tile(pt.x + x, pt.z + z)
          if (!p || hypot(p.x - pt.x, p.z - pt.z) > 1.61) continue
          p.lane = line.rail ? 'rail' : 'road'
          p.c = line.rail ? 0x8c8292 : 0x71728a
        }
    }
  // Relocate old stalls and parked vehicles to a free nearby shoulder.
  // Keep the same parts, save IDs and individual light ownership.
  const distance = (x, z, r) => lanes.every((p) => (p.x - x) ** 2 + (p.z - z) ** 2 > r * r)
  for (const s of town.sites
    .filter((s) => !s.main)
    .sort((a, b) => Number(b.kind === 'car') - Number(a.kind === 'car'))) {
    const big = s.kind === 'car',
      size = big ? 1.92 : 0.76
    if (distance(s.x, s.z, size + 1.16)) continue
    const spots = town.plan.cells
      .filter((p) => p.shore >= (big ? 2 : 1))
      .sort((a, b) => (a.x - s.x) ** 2 + (a.z - s.z) ** 2 - (b.x - s.x) ** 2 - (b.z - s.z) ** 2)
    const q = spots.find(
      (p) =>
        distance(p.x, p.z, size + 1.21) &&
        town.shells.every((h) => separation(h, p.x, p.z) > size - 0.45) &&
        town.sites.every(
          (o) => o.main || o === s || hypot(o.x - p.x, o.z - p.z) > size + (o.kind === 'car' ? 1.92 : 0.67),
        ),
    )
    if (!q) continue
    const dx = q.x - s.x,
      dz = q.z - s.z
    const move = (b) => {
      b.x += dx
      b.z += dz
    }
    move(s)
    s.lights.forEach(move)
    for (const p of s.parts) {
      p.beans.forEach(move)
      p.hulls.forEach(move)
    }
  }
  const fleet = [
    ['赤焰溜背轿跑', 'fast', 0xeb1933, market, 2, 4.61],
    ['柠黄蛙眼跑车', 'coupe', 0xffb800, market, 15, 4.92],
    ['海风双层巴士', 'double', 0xf41c34, market, 30, 3.42],
    ['冰蓝旅行车', 'touring', 0x34bddd, market, 44, 4.08],
    ['薄荷环岛巴士', 'bus', 0x01b4a2, market, 57, 3.78],
    ['莓果小钢炮', 'bug', 0xea457f, market, 69, 4.33],
    ['银翼电动轿跑', 'fast', 0xe2f1ff, market, 80, 4.65],
    ['珊瑚海湾跑车', 'coupe', 0xfa3821, bay, 5, 4.69],
    ['落日猎装车', 'touring', 0xff8323, bay, 23, 3.5],
    ['海蓝微型车', 'bug', 0x208ced, bay, 35, 4.08],
    ['海糖湾轻轨', 'tram', 0x65e6de, shuttle, 14, 4.5],
  ].map((row) => vehicle(town, ...row))
  const rails = fleet.at(-1)
  const reset = (state) => {
    for (const [i, s] of fleet.entries()) {
      const f = s.motion,
        [d, v, dir, wait, lift] = state?.[i] || []
      f.d = d ?? f.offset
      f.speed = v ?? f.cruise
      f.lift = lift || 0
      f.dir = dir || 1
      f.wait = wait || 0
      f.phase = 0
      pose(s)
    }
  }
  const save = () => fleet.map(({ motion: f }) => [f.d, f.speed, f.dir, f.wait, f.lift])
  function step(dt, hero, post) {
    // Cars yield at the edge of the next crossing when a walker is
    // following a marked post along a narrow shopfront. The front car
    // already inside the crossing clears it first. Never move a hitbox.
    const crossing = post && hero && hypot(hero.x - post.x, hero.z - post.z) < 15 ? post.p.s : null
    for (const s of fleet) {
      if (s.down) continue
      const f = s.motion,
        rail = f.line.rail,
        at = f.line.at(f.d),
        len = f.line.length
      const brake = s.parts.some((p) => p.gone),
        vel = brake ? 0 : f.cruise
      let goal = at.bend ? vel * 0.72 : vel
      let gap = Infinity
      if (rail) {
        if (f.wait > 0) {
          f.wait -= dt
          if (f.wait <= 0) f.dir *= -1
          goal = 0
        } else if (!brake) {
          const left = (f.dir === 1 ? len - f.d : f.d) - 4.54
          goal = min(goal, Math.sqrt(6 * max(0, left)))
          if (left < 0.071) {
            f.wait = 1.5
            goal = 0
          }
          gap = left
        }
        if (f.discs.some((h) => tile(h.x, h.z)?.gone)) goal = 0
      } else
        for (const other of fleet) {
          if (other === s || other.down || other.motion.line !== f.line) continue
          const x = (other.motion.d - f.d + len) % len
          gap = min(gap, x - (other.motion.L + f.L) * 0.5 - 1.14)
        }
      if (crossing && !rail && !at.bend) {
        const dx = crossing.x - at.x,
          dz = crossing.z - at.z
        const along = dx * sin(at.yaw) + dz * cos(at.yaw) - f.L * 0.5
        const lateral = abs(dx * cos(at.yaw) - dz * sin(at.yaw))
        if (lateral < 6.1 && along > 4.15) gap = min(gap, along - 4.24)
      }
      if (hero && hypot(hero.x - s.x, hero.z - s.z) < 10) {
        const dx = hero.x - at.x,
          dz = hero.z - at.z
        const ahead = (dx * sin(at.yaw) + dz * cos(at.yaw)) * f.dir
        const side = abs(dx * cos(at.yaw) - dz * sin(at.yaw))
        // Leave room beside the front corners for a player who is
        // crossing, especially where the harbour facade meets the lane.
        // A player beside the doors is already past the bumper. Stopping
        // there would trap both objects against the neighbouring shop.
        // A long train may slide past someone by the front doors.
        // Brake for a person ahead of the cab, not beside it.
        if (ahead > f.L * (rail ? 0.43 : 0.37) && side < 1.84) gap = min(gap, ahead - f.L * 0.5 - 0.83)
      }
      goal = min(goal, max(0, gap * 1.47))
      f.speed += max(-dt * 10, min(dt * 3.75, goal - f.speed))
      if (brake) f.speed = 0
      const delta = f.dir * max(0, min(gap, dt * f.speed))
      f.d = rail ? f.d + delta : (f.d + delta + len) % len
      f.phase += delta / (f.L >= 5 ? 0.399 : 0.338)
      const drop = tile(s.x, s.z)?.gone ? -0.245 : 0
      f.lift += (drop - f.lift) * min(1, dt * 9)
      if (delta || abs(f.lift - drop) > 0.00001) pose(s)
    }
  }
  reset()
  return { fleet, lines, rails, step, reset, save }
}
