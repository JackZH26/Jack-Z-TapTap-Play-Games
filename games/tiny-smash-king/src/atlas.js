import { dist, reward } from './structure.js'
import { approachCars } from './streets.js'
const $ = (s) => document.getElementById(s)
const scale = 9.74
export const marks = [
  ['星糖高地', ['星糖塔', '云朵饼屋', '黑莓旅店']],
  ['东港午茶', ['焦糖船坞', '柠檬水吧', '贝壳剧院']],
  ['西岸巡游', ['西湾灯塔', '开心果风车', '松露茶亭']],
  ['南湾远航', ['南堤风车', '帆船俱乐部', '南岸旋律亭']],
]
export const missions = ['连倒两栋含星糖塔', '冲刺拆焦糖船坞', '护车拆西湾灯塔', '星锤拆南堤风车']
export function markSpecial(save, index, fallen, method, undamaged) {
  const [label, names] = marks[index]
  if (save.stamps?.[label] || !fallen.includes(names[0])) return false
  const success = [fallen.length >= 2, method === 'fire', undamaged, method === 'starHammer'][index]
  if (!success) return false
  save.stamps ??= {}
  save.stamps[label] = true
  return true
}
// Walking pace plus a stop and a swing per post. Detours are illustrative
// estimates, never deducted from time or used to move the character.
export function cascadeValue(risk) {
  // Only the remaining structure is guaranteed at preview time. Count
  // each joint once, excluding vehicles, paving and unplanned follow-ups.
  let points = 0
  for (const s of risk.falls.keys())
    if (s.main) for (const p of s.parts) if (!p.gone) points += p.beans.length
  return points
}
// A tram or bus may stop with just its cab gone. Sum the actual intact
// sections so that a player can compare the chase with another target.
export function vehicleLeft(s, points = false) {
  const parts = s.parts.filter((p) => !p.gone)
  return (
    '车身剩余 ' +
    parts.length +
    '/' +
    s.parts.length +
    (points ? ' · ' + reward(parts).toLocaleString('en-US') + ' 分' : '')
  )
}
export function routeSeconds(length, posts = 1) {
  return Math.max(1, Math.ceil(length / 7.54 + posts * 0.72))
}
export const week = Math.floor((Date.now() + 259200000) / 604800000)
export const outing = marks[week % 4]
export const todo = (town) => town.buildings.filter((s) => !s.down && outing[1].includes(s.name)).length
export function collected(save) {
  if (save.week === week) return outing[1]
  return save.tour?.week === week ? save.tour.visited : []
}
export function weekBest(save) {
  return save.precision?.week === week ? save.precision.hits : 0
}
export function visitStops(town, save, hits = 0) {
  const stops = new Set(collected(save))
  for (const s of town.buildings) if (s.down && outing[1].includes(s.name)) stops.add(s.name)
  save.tour = { week, visited: [...stops] }
  // Only a single intact run qualifies for the fewest-hits record. The
  // regular stamp book continues to accumulate across separate sessions.
  if (hits > 0 && !todo(town) && (!weekBest(save) || hits < weekBest(save))) {
    save.precision = { week, hits }
    return true
  }
  return false
}
// Put route labels away from closely spaced column bases. The small dots
// mark the real stopping points. The label positions have no effect on travel.
export function callouts(stops, focus, avoid) {
  const labels = []
  for (const [i, a] of stops.entries()) {
    const angle = Math.atan2(a.z - focus.z, a.x - focus.x)
    let best = Infinity,
      slot
    for (let r = 6; r <= 20; r += 2)
      for (let k = 0; k < 24; k++) {
        const theta = angle + (Math.PI * k) / 12
        const x = a.x + r * Math.cos(theta),
          z = a.z + r * Math.sin(theta)
        if (x < -44 || x > 45 || z < -45 || z > 44) continue
        if (labels.some((b) => dist(b.x - x, b.z - z) < 7.7)) continue
        const score =
          r +
          5 * (1 - Math.cos(theta - angle)) +
          [...avoid, ...stops, focus].reduce((n, b) => n + Math.max(0, 6.5 - dist(b.x - x, b.z - z)) * 8, 0)
        if (score < best) {
          best = score
          slot = { x, z, a, i }
        }
      }
    if (slot) labels.push(slot)
  }
  return labels
}
// With a full star, a single area strike replaces the ordinary sequence
// of post hits. Select a post whose actual blast tips the intended roof.
export function starLink(town, s, from) {
  let best,
    minimum = Infinity
  if (s.down) return
  for (const p of s.feet)
    if (!p.gone) {
      const b = p.hulls[0],
        risk = town.forecast([b], true)
      if (!risk.falls.has(s)) continue
      const other = [...risk.falls.keys()].find((k) => k !== s && k.main)
      if (!other) continue
      const cost = dist(from.x - b.x, from.z - b.z) + risk.cars.length * 10 - risk.falls.size * 5
      if (cost < minimum) {
        minimum = cost
        best = { s, other, collapse: true, footings: [b], risk, star: true }
      }
    }
  return best
}
export function pathLegs(town, start, foot, plan, firstRoute) {
  const path = [start],
    stops = []
  let length = 0,
    first = 0,
    from = start,
    goal = foot,
    blocked = false
  const legs = new Map()
  const remaining = new Set(plan?.footings || [foot])
  while (goal) {
    const via = firstRoute && !stops.length ? firstRoute : town.pursuit(from, goal)
    if (via.clearWay || via.retry) blocked = true
    const leg = [from, ...via, goal]
    let left = 1.9
    while (leg.length > 1 && left > 0) {
      const b = leg.at(-1),
        a = leg.at(-2),
        d = dist(b.x - a.x, b.z - a.z)
      if (left >= d) {
        leg.pop()
        left -= d
      } else {
        leg[leg.length - 1] = { x: b.x + ((a.x - b.x) * left) / d, z: b.z + ((a.z - b.z) * left) / d }
        left = 0
      }
    }
    const walked = length
    for (const q of leg.slice(1)) {
      length += dist(q.x - from.x, q.z - from.z)
      path.push(q)
      from = q
    }
    legs.set(goal, length - walked)
    if (!stops.length) first = length
    stops.push(from)
    remaining.delete(goal)
    const cost = (h) => dist(h.x - from.x, h.z - from.z)
    goal = [...remaining].sort((a, b) => cost(a) - cost(b))[0]
  }
  return { path, stops, length, first, blocked, legs }
}
export function atlas(
  town,
  player,
  enter,
  go,
  resume,
  visited = () => [],
  challenge = () => null,
  charged = () => false,
  timeLeft = () => null,
  retryStop = () => null,
) {
  const vehicles = town.sites.filter((s) => s.kind === 'car')
  let filter = 'all',
    plans = new Map(),
    highlight,
    approach
  const guided = () => filter === 'link' || filter === 'tour'
  const allowed = (s) =>
    filter === 'all' ||
    (filter === 'link'
      ? plans.has(s)
      : filter === 'tour'
        ? outing[1].includes(s.name)
        : filter === 'car'
          ? s.kind === 'car'
          : s.main)
  function pick(e) {
    const b = $('map').getBoundingClientRect(),
      pos = player()
    const x = (((e.clientX - b.left) * 960) / b.width - 475) / scale,
      z = (((e.clientY - b.top) * 960) / b.height - 487) / scale
    let closest,
      minimum = Infinity
    const star = retryStop()
    const pin = star && !star.down && allowed(star) && dist(x - star.x, z - star.z) < 3.07 ? star : null
    for (const s of town.sites)
      if (!s.down && allowed(s) && (!pin || pin === s)) {
        const d = dist(s.x - x, s.z - z) - (s.main ? 0.79 : s.kind === 'car' ? 0.62 : 0)
        if (d >= minimum) continue
        const items = s.parts.filter((p) => !p.gone).flatMap((p) => p.hulls)
        const cost = (h) => dist(h.x - pos.x, h.z - pos.z) + (h.p.kind === 'pier' ? 0 : 3.8)
        if (items.length) {
          closest = items.sort((a, b) => cost(a) - cost(b))[0]
          minimum = d
        }
      }
    if (filter === 'all' && town.cleared === 49 && minimum > 2)
      for (const t of town.roads)
        if (!t.gone && dist(t.x - x, t.z - z) < minimum) {
          closest = t
          minimum = dist(t.x - x, t.z - z)
        }
    return closest
  }
  const guide = (s) =>
    s?.fork
      ? '金红两柱 · 金蓝侧三柱'
      : s?.spire
        ? '红白单柱带倒风车'
        : s?.kind === 'pavilion'
          ? '六脚均衡，敲相邻三柱'
          : s?.kind === 'shell'
            ? '五脚圆顶，拆相邻两柱'
            : s?.kind === 'wharf'
              ? '避开斜撑，打侧柱'
              : s?.cross
                ? s.parts.find((p) => p.kind === 'pin').gone
                  ? '补打红柱'
                  : '蓝扣断对角，再补红柱'
                : s?.kind === 'ice'
                  ? '红扣断双柱'
                  : s?.kind === 'blue'
                    ? '偏重，拆红白双柱'
                    : s?.kind === 'mac'
                      ? '居中，拆相邻三柱'
                      : ''
  const target = (s, plan) => {
    const pos = player()
    let aims = plan?.footings
    if (!aims) {
      if (s.spire && !s.feet[0].gone) aims = s.feet[0].hulls
      if (s.kind === 'ice') aims = s.parts.find((p) => p.kind === 'pin' && !p.gone)?.hulls
      if (s.kind === 'blue')
        aims = s.feet
          .slice(0, 2)
          .filter((p) => !p.gone)
          .map((p) => p.hulls[0])
      if (s.kind === 'wharf')
        aims = s.feet.filter((p) => !p.gone && p.hulls[0].x < s.x).map((p) => p.hulls[0])
    }
    const cost = (h) => dist(h.x - pos.x, h.z - pos.z)
    return aims?.slice().sort((a, b) => cost(a) - cost(b))[0]
  }
  // Estimate the whole chain while the map is paused. Each leg ends at
  // hammer reach so the next search starts outside the intact facade.
  function itinerary(foot, plan) {
    const { path, stops, length, first, blocked, legs } = pathLegs(town, player(), foot, plan)
    if (plan) plan.legs = legs
    const cars = approachCars(vehicles, path[0], path.slice(1), path.at(-1))
    return { path, stops, cars, length, first, blocked }
  }
  function hint(e) {
    const item = pick(e)
    if (e.pointerId === pointer) preview = { x: e.clientX, y: e.clientY, item }
    if (!item) return
    const s = item.p?.s
    if (highlight !== s) {
      highlight = s
      approach = null
      const foot = guided() && plans.has(s) && target(s, plans.get(s))
      if (foot) {
        approach = itinerary(foot, plans.get(s))
      } else if (s?.kind === 'car' || s?.main) {
        const aim = s.main ? target(s, null) || item : item
        const via = town.pursuit(player(), aim)
        approach = {
          length: Math.max(0, via.metres - (s.main ? 1.9 : 0)),
          blocked: via.clearWay || via.retry,
          path: [player(), ...via, aim],
          cars: [],
        }
      }
      draw()
    }
    const plan = plans.get(s),
      note = guide(s)
    const extra = plan && [...plan.risk.falls.keys()].filter((q) => q.main && q !== s && q !== plan.other)
    const third = extra?.length ? ' + ' + extra.map((q) => q.name).join(' + ') : ''
    const tip =
      s?.kind === 'car'
        ? vehicleLeft(s)
        : plan && guided()
          ? (plan.star ? '星锤带倒' : plan.footings.length + ' 柱带倒') +
            plan.other.name +
            third +
            ' · ' +
            (plan.risk.cars.length ? '落区 ' + plan.risk.cars.length + ' 车' : '落区无车') +
            (approach?.cars.length ? '\n途中 ' + approach.cars.length + ' 车或绕行' : '')
          : note || (plan ? '可带倒' + plan.other.name : '')
    const estimate =
      approach && (guided() || s?.kind === 'car' || s?.main)
        ? '\n' +
          (approach.stops?.length > 1 ? '首站 ' + Math.ceil(approach.first) + ' 米 · ' : '') +
          '全程约 ' +
          Math.ceil(approach.length) +
          ' 米' +
          (approach.blocked ? ' · 需开路' : '')
        : ''
    const left = timeLeft()
    const onFoot = approach && guided() && plan
    const cost = approach && s?.main ? routeSeconds(approach.length, approach.stops?.length || 1) : 0
    const time = cost
      ? ' · 约 ' +
        cost +
        ' 秒' +
        (left == null ? '' : left < cost ? ' · 时间不足' : ' · 余 ' + Math.ceil(left) + ' 秒')
      : ''
    const reserve =
      onFoot && (approach.cars.length || approach.blocked || approach.stops.length > 1)
        ? '\n绕行每 15 米多约 2 秒'
        : ''
    const single = s ? reward(s.parts.filter((p) => !p.gone)) : 4
    const pair = onFoot ? cascadeValue(plan.risk) : 0
    const value =
      (s?.main ? '单栋 ' : '') +
      single.toLocaleString('en-US') +
      (pair ? ' · 预计楼分 ' + pair.toLocaleString('en-US') : '') +
      ' 分'
    $('legend').textContent =
      (s?.name || '糖砖') +
      ' · ' +
      value +
      time +
      estimate +
      (tip ? '\n' + tip : '') +
      reserve +
      (pair ? '\n逐锤计分 · 车和路面另计' : '')
  }
  function draw() {
    const ctx = $('map').getContext('2d'),
      pos = player()
    ctx.fillStyle = '#47b7d3'
    ctx.fillRect(0, 0, 960, 960)
    ctx.save()
    ctx.translate(475, 487)
    ctx.scale(scale, scale)
    for (const t of town.plan.cells) {
      ctx.fillStyle = t.bridge ? '#bd875e' : t.shore < 2 ? '#ffe69e' : t.r < 18 ? '#fffae1' : '#c1e6aa'
      ctx.fillRect(t.x - 0.53, t.z - 0.53, 1.09, 1.09)
    }
    for (const line of town.traffic.lines) {
      ctx.strokeStyle = line.rail ? '#6c418b' : '#6599aa'
      ctx.lineWidth = line.rail ? 0.72 : 1.16
      ctx.beginPath()
      for (let i = 0; i <= line.length; i += 0.38) {
        const a = line.at(i)
        ctx.lineTo(a.x, a.z)
      }
      ctx.stroke()
    }
    const dot = (x, z, r, col, edge) => {
      ctx.beginPath()
      ctx.arc(x, z, r, 0, Math.PI * 2)
      ctx.fillStyle = col
      ctx.fill()
      if (edge) {
        ctx.lineWidth = 0.26
        ctx.strokeStyle = edge
        ctx.stroke()
      }
    }
    // Show actual widths and reach for the selected chain of falling roofs.
    if (guided() && highlight)
      for (const [s, fall] of plans.get(highlight)?.risk.falls || []) {
        ctx.save()
        ctx.translate(s.x, s.z)
        ctx.rotate(Math.atan2(fall.z, fall.x))
        ctx.fillStyle = '#e3adffb0'
        ctx.strokeStyle = '#8750aa'
        ctx.lineWidth = 0.22
        ctx.fillRect(0, -fall.width, fall.length, fall.width * 2)
        ctx.strokeRect(0, -fall.width, fall.length, fall.width * 2)
        ctx.restore()
      }
    for (const s of town.sites) {
      if (!allowed(s)) {
        if (s.main) dot(s.x, s.z, 0.88, '#99b798')
        continue
      }
      if (filter === 'tour') {
        dot(s.x, s.z, 2.76, s.down ? '#087261' : '#8442b4', '#fff')
        if (s.down) {
          ctx.beginPath()
          ctx.moveTo(s.x - 1.4, s.z)
          ctx.lineTo(s.x - 0.4, s.z + 0.91)
          ctx.lineTo(s.x + 1.45, s.z - 1.1)
          ctx.strokeStyle = '#fff'
          ctx.lineWidth = 0.56
          ctx.stroke()
        } else if (visited().includes(s.name)) dot(s.x, s.z, 0.85, '#ffde79')
      } else if (s.main)
        dot(
          s.x,
          s.z,
          s.down ? 0.71 : filter === 'all' ? 1.56 : 2.44,
          s.down ? '#98aa9e' : filter === 'tour' ? '#8548ce' : '#ffba22',
          s.down ? '#d8e7c8' : '#593a2c',
        )
      else if (!s.down && filter === 'car') {
        const active = s === highlight
        dot(
          s.x,
          s.z,
          active ? 2.2 : 1.7,
          active ? '#ffbb25' : s.motion?.line.rail ? '#803db7' : s.motion?.L >= 5 ? '#09526c' : '#e62b42',
          '#fff',
        )
        dot(s.x, s.z, 0.45, active ? '#6a400e' : '#fff')
      } else if (!s.down)
        dot(s.x, s.z, s.kind === 'car' ? 1.17 : 0.46, s.kind === 'car' ? '#f63037' : '#137f73')
    }
    const suggested = retryStop()
    const pin = suggested && !highlight && !suggested.down && allowed(suggested)
    if (pin) {
      const { x, z } = suggested
      dot(x, z, 3.07, '#b01662', '#fff')
      ctx.fillStyle = 'white'
      ctx.textAlign = 'center'
      ctx.font = 'bold 4.4px sans-serif'
      ctx.fillText('1', x, z + 1.55)
    }
    const chosen = guided() && plans.get(highlight)
    if (chosen)
      for (const s of chosen.risk.falls.keys())
        if (s !== highlight && s !== chosen.other && s.main) {
          ctx.beginPath()
          ctx.arc(s.x, s.z, 2.91, 0, Math.PI * 2)
          ctx.lineWidth = 0.84
          ctx.strokeStyle = '#ffffff'
          ctx.stroke()
          ctx.lineWidth = 0.45
          ctx.strokeStyle = '#8735ac'
          ctx.stroke()
        }
    if (filter === 'link' || highlight)
      for (const [s, { other }] of plans) {
        if (highlight && s !== highlight) continue
        ctx.save()
        ctx.translate(s.x, s.z)
        ctx.rotate(Math.atan2(other.z - s.z, other.x - s.x))
        const end = dist(s.x - other.x, s.z - other.z) - 1.03
        ctx.strokeStyle = '#6c3288'
        ctx.fillStyle = '#6c3288'
        ctx.lineWidth = 0.56
        ctx.beginPath()
        ctx.moveTo(0.6, 0)
        ctx.lineTo(end - 1, 0)
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(end, 0)
        ctx.lineTo(end - 1.98, -1.17)
        ctx.lineTo(end - 1.98, 1.17)
        ctx.fill()
        ctx.restore()
      }
    if (filter === 'link' || (filter === 'tour' && highlight && approach)) {
      if (highlight && approach) {
        ctx.save()
        ctx.lineWidth = 0.64
        ctx.strokeStyle = approach.blocked ? '#ac5611' : '#117869'
        ctx.lineCap = 'round'
        ctx.setLineDash([0.94, 0.86])
        ctx.beginPath()
        for (const a of approach.path) ctx.lineTo(a.x, a.z)
        ctx.stroke()
        ctx.restore()
        for (const car of approach.cars) {
          dot(car.x, car.z, 1.75, '#ff8421', '#fff7d3')
          ctx.fillStyle = '#402039'
          ctx.font = '900 2.42px sans-serif'
          ctx.textAlign = 'center'
          ctx.fillText(document.documentElement.lang === 'en' ? '!' : '车', car.x, car.z + 0.86)
        }
      }
      const danger = new Set()
      for (const [s, p] of plans)
        if (!highlight || s === highlight) for (const car of p.risk.cars) danger.add(car)
      for (const car of danger) {
        dot(car.x, car.z, 1.94, '#cf3541', 'white')
        ctx.fillStyle = 'white'
        ctx.textAlign = 'center'
        ctx.font = 'bold 3.4px sans-serif'
        ctx.fillText('!', car.x, car.z + 1.14)
      }
    }
    if (highlight?.kind === 'car' && approach) {
      ctx.save()
      ctx.lineWidth = 0.77
      ctx.strokeStyle = approach.blocked ? '#ac5611' : '#15586c'
      ctx.setLineDash([1.6, 0.9])
      ctx.beginPath()
      for (const a of approach.path) ctx.lineTo(a.x, a.z)
      ctx.stroke()
      ctx.restore()
    }
    if (highlight) {
      ctx.beginPath()
      ctx.arc(highlight.x, highlight.z, 3.14, 0, Math.PI * 2)
      ctx.strokeStyle = '#523773'
      ctx.lineWidth = 0.5
      ctx.stroke()
    }
    if (filter === 'all' && town.cleared === 49)
      for (const t of town.roads) if (!t.gone) dot(t.x, t.z, 0.33, '#965e3c')
    ctx.save()
    ctx.translate(pos.x, pos.z)
    ctx.rotate(pos.yaw)
    ctx.beginPath()
    ctx.moveTo(0, -2.33)
    ctx.lineTo(-1.43, 1.75)
    ctx.lineTo(0, 1.17)
    ctx.lineTo(1.43, 1.75)
    ctx.closePath()
    ctx.fillStyle = '#1e4275'
    ctx.fill()
    ctx.strokeStyle = 'white'
    ctx.lineWidth = 0.39
    ctx.stroke()
    ctx.restore()
    if (guided() && highlight && approach?.stops && plans.has(highlight)) {
      const labels = callouts(approach.stops, highlight, [
        pos,
        plans.get(highlight).other,
        ...approach.cars,
        ...plans.get(highlight).risk.cars,
      ])
      for (const { x, z, a } of labels) {
        ctx.beginPath()
        ctx.moveTo(a.x, a.z)
        ctx.lineTo(x, z)
        ctx.lineWidth = 0.98
        ctx.strokeStyle = 'white'
        ctx.stroke()
        ctx.lineWidth = 0.52
        ctx.strokeStyle = '#145364'
        ctx.stroke()
        dot(a.x, a.z, 0.92, '#145364', 'white')
      }
      for (const { x, z, i } of labels) {
        dot(x, z, 3.37, '#153c56', 'white')
        ctx.fillStyle = 'white'
        ctx.textAlign = 'center'
        ctx.font = '900 4.62px sans-serif'
        ctx.fillText(String(i + 1), x, z + 1.62)
      }
    }
    ctx.restore()
    // Give a fingertip a magnified view of nearby vehicles. The inset
    // never changes map hit coordinates, and lives opposite the selection.
    if (filter === 'car' && highlight) {
      const x = 475 + scale * highlight.x,
        z = 487 + scale * highlight.z
      const a = x > 480 ? 149 : 811,
        b = z > 480 ? 149 : 811
      ctx.save()
      ctx.beginPath()
      ctx.arc(a, b, 127, 0, Math.PI * 2)
      ctx.clip()
      ctx.fillStyle = '#47b7d3'
      ctx.fillRect(a - 127, b - 127, 254, 254)
      ctx.drawImage(ctx.canvas, x - 57, z - 57, 114, 114, a - 127, b - 127, 254, 254)
      ctx.lineWidth = 12
      ctx.strokeStyle = 'white'
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(a, b, 53, 0, Math.PI * 2)
      ctx.lineWidth = 6
      ctx.strokeStyle = '#512660'
      ctx.stroke()
      ctx.restore()
    }
    const cars = town.sites.filter((s) => s.kind === 'car' && !s.down)
    $('legend').textContent =
      filter === 'link'
        ? plans.size
          ? '按住预览倒向，松手导航\n橙色为途中车辆，红色为落区车辆'
          : '目前没有可连倒的组合'
        : filter === 'tour'
          ? '本周累计 ' +
            outing[0] +
            ' · ' +
            visited().length +
            '/3' +
            (visited().length === 3 ? '\n' + challenge() + '\n下周一 · ' + marks[(week + 1) % 4][0] : '')
          : filter === 'car'
            ? '还剩 ' + cars.length + ' 辆车'
            : filter === 'home'
              ? '还剩 ' + (town.buildings.length - town.cleared) + ' 座'
              : '按住看分值，松手导航'
    if (filter === 'tour') $('legend').textContent += '\n绿勾本局已拆 · 紫点本局待拆'
    if (pin) $('legend').textContent = '重试目标 · ' + suggested.name + '\n点 1 定位'
    for (const el of $('filters').children) el.classList.toggle('on', el.dataset.kind === filter)
  }
  function openMap() {
    filter = 'all'
    highlight = null
    plans.clear()
    enter()
    for (const s of town.buildings) {
      const best = charged() ? starLink(town, s, player()) : town.plans(s).find((p) => p.collapse)
      if (best) {
        best.risk ||= town.forecast(best.footings)
        plans.set(s, best)
      }
    }
    draw()
  }
  $('mapButton').onclick = openMap
  $('filters').onclick = (e) => {
    if (e.target.dataset.kind) {
      filter = e.target.dataset.kind
      highlight = null
      draw()
    }
  }
  $('returnGame').onclick = resume
  // A touch drag ends with pointerup and often no synthetic click.
  // A finger can cover adjacent markers. Keep the last preview under a
  // resting finger even if the legend or safe area changes while pressed.
  let pointer = null,
    preview = null
  const canvas = $('map')
  canvas.onpointerdown = (e) => {
    if (pointer != null || e.button > 0) return
    pointer = e.pointerId
    canvas.setPointerCapture(pointer)
    hint(e)
  }
  canvas.onpointermove = (e) => {
    if (e.pointerId === pointer || (e.pointerType === 'mouse' && pointer == null)) hint(e)
  }
  canvas.onlostpointercapture = canvas.onpointercancel = (e) => {
    if (pointer === e.pointerId) {
      pointer = null
      preview = null
    }
  }
  canvas.onpointerup = (e) => {
    if (pointer !== e.pointerId) return
    pointer = null
    const box = canvas.getBoundingClientRect()
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) return
    const still = preview && dist(e.clientX - preview.x, e.clientY - preview.y) < 4
    const item = still ? preview.item : pick(e),
      s = item?.p?.s
    preview = null
    if (!item) return
    const plan = guided() || retryStop() === s ? plans.get(s) : null
    const tip =
      s?.kind === 'car'
        ? vehicleLeft(s, true)
        : plan?.star
          ? '星锤带倒' + plan.other.name
          : plan
            ? '朝' + plan.other.name + '侧拆 ' + plan.footings.length + ' 柱'
            : guide(s)
    go((s && target(s, plan)) || item, tip, plan)
  }
  return (name, prepare = false) => {
    const s = town.buildings.find((t) => t.name === name)
    if (!s || s.down) return
    openMap()
    const plan = plans.get(s)
    const aim = target(s, plan) || s.feet.find((p) => !p.gone)?.hulls[0]
    if (aim) go(aim, plan ? '带倒' + plan.other.name : guide(s), plan, prepare)
    else resume()
  }
}
