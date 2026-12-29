import { t as word } from './language.js'

import { aperture } from './portal.js'

import { compass } from './compass.js'

import { spellLight } from './spells.js'

import { air } from './air.js'

import { lite } from './lite.js'

import { clamp } from './combat.js'

const tau = 2 * Math.PI

export function draw(c, g, v, t, stick, demo, low) {
  const { w, h, u, ox, oy } = v
  c.clearRect(0, 0, w, h)
  v.lite && lite(c, g, v, t)
  const xy = (a, up = 0) => [a.x * u + ox, (0.8 * a.y - 0.6 * up) * u + oy]
  const line = (arr, col, width = 2) => {
    c.beginPath()
    for (const [x, y] of arr) {
      c.lineTo(x, y)
    }
    c.strokeStyle = col
    c.lineWidth = width
    c.stroke()
  }
  const dot = (x, y, r, col) => {
    c.beginPath()
    c.arc(x, y, r, 0, tau)
    c.fillStyle = col
    c.fill()
  }
  const halo = (x, y, r, col) => {
    if (low) {
      return
    }
    const k = c.createRadialGradient(x, y, 0, x, y, r)
    k.addColorStop(0, col + 'bb')
    k.addColorStop(1, col + '00')
    dot(x, y, r, k)
  }
  function ring(x, y, r, col, lw = 2, end = tau, start = 0, f = 0.8) {
    c.beginPath()
    c.ellipse(x, y, r, r * f, 0, start, end)
    c.strokeStyle = col
    c.lineWidth = lw
    c.stroke()
  }
  function label(x, y, s, col = '#fff6cc', sz = 12) {
    c.fillStyle = col
    c.strokeStyle = '#251a28'
    c.lineWidth = 3
    c.font = 'bold ' + sz + 'px system-ui'
    c.textAlign = 'center'
    c.strokeText(s, x, y)
    c.fillText(s, x, y)
  }
  const [px, py] = xy(g.p)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  function warning(a, impact = !1) {
    const [x, y] = xy(a.p),
      r = a.r * u,
      f = clamp(1 - a.left / a.delay, 0, 1)
    c.save()
    c.translate(x, y)
    c.scale(1, 0.8)
    c.beginPath()
    if ('zone' === a.kind) {
      c.rect(-r, -a.span * u, 2 * r, a.span * u * 2)
    } else if ('line' === a.kind) {
      const dx = (a.b.x - a.p.x) * u,
        dy = (a.b.y - a.p.y) * u
      c.rotate(Math.atan2(dy, dx))
      c.roundRect(-r, -r, Math.hypot(dx, dy) + 2 * r, 2 * r, r)
    } else if ('ring' === a.kind) {
      const st = a.gap + 0.63,
        en = a.gap + tau - 0.63
      c.arc(0, 0, r + 0.91 * u, st, en)
      c.arc(0, 0, r - 0.91 * u, en, st, !0)
      c.closePath()
    } else if ('fan' === a.kind) {
      c.moveTo(0, 0)
      c.arc(0, 0, r, a.gap - 0.61, a.gap + 0.61)
      c.closePath()
    } else {
      c.arc(0, 0, r, 0, tau)
    }
    c.fillStyle = impact ? '#fff7dcac' : a.left <= 0 ? '#fc493b9c' : 'rgba(214,29,52,' + (0.13 + 0.29 * f) + ')'
    c.fill()
    c.strokeStyle = '#3c1927'
    c.lineWidth = 4
    c.stroke()
    c.strokeStyle = '#ff6551'
    c.lineWidth = 2.5
    c.stroke()
    c.setLineDash([4, 6])
    c.strokeStyle = '#ffe9cc'
    c.lineDashOffset = 18 * -t
    c.lineWidth = 1.7
    c.stroke()
    c.clip()
    c.scale(1, 1.25)
    if ('circle' === a.kind) {
      ring(0, 0, (1 - f) * r, '#ffe1b4', 2)
    } else {
      for (let i = -v.w - 400; i < 2 * v.w; i += 20) {
        line(
          [
            [i, 3 * -v.h],
            [i - 1.5 * v.h, 3 * v.h],
          ],
          '#ffae917a',
          2,
        )
      }
    }
    c.restore()
  }
  const haze = c.createLinearGradient(0, 0, 0, h)
  haze.addColorStop(0, '#071627ab')
  haze.addColorStop(0.23, '#11142200')
  haze.addColorStop(0.74, '#10091a00')
  haze.addColorStop(1, '#081422ad')
  c.fillStyle = haze
  c.fillRect(0, 0, w, h)
  air(c, v, g.biome, t, low, halo)
  for (const k of g.caches) {
    if (!k.taken) {
      const [x, y] = xy(k),
        ash = 'ash' === k.kind,
        color = ash ? '#ffbc47' : '#84ffae'
      halo(x, y, 1.7 * u, color)
      ring(x, y, 1.28 * u, color, 2.4)
      label(x, y - 1.65 * u + 2 * Math.sin(3 * t), word(ash ? 'ore' : 'spring'), ash ? '#ffe598' : '#bcffd2', 13)
    }
  }
  if (g.gate) {
    const [x, y] = xy(g.gate)
    aperture(c, g, t, x, y, u, low, halo, label)
  }
  if (!low && 0 === g.idle && g.trail.length > 2) {
    const last = g.trail.slice(-8)
    for (let j = 0; j < last.length; j++) {
      const [sx, sy] = xy(last[j]),
        d = (j + 1) / last.length
      dot(sx, sy + 0.2 * u, d * u * 0.107, g.portalBoost ? '#95ffff' : '#ffdd8c')
    }
  }
  g.has('余烬线') &&
    g.trail.length > 1 &&
    line(
      g.trail.map((p) => xy(p)),
      '#ffe07687',
      3,
    )
  for (const a of g.queue) {
    'pool' === a.type && ring(...xy(a.p), u, '#ffeba3', 3)
  }
  for (const f of g.fx) {
    const [x, y] = xy(f),
      r = f.r * u,
      k = 1 - f.left / f.life
    c.save()
    c.globalAlpha = Math.min(1, 2 * (1 - k))
    low || spellLight(c, f, x, y, u, k, xy, line, dot, halo, ring)
    if ('number' === f.type) {
      const size = Math.max(12, Math.min(25, u * (f.crit ? 0.72 : 0.53))) * (1 + 0.17 * Math.sin(3.14 * k))
      label(x + 0.38 * u, y - u * (1.45 + 1.42 * k), (f.crit ? '✦ ' : '') + f.value, f.color, size)
    } else if ('nova' === f.type || 'cross' === f.type) {
      const s = 1 - (1 - k) ** 3,
        travel = 'cross' === f.type,
        n = low ? 6 : travel ? 28 : 15
      c.globalAlpha *= 1 - k
      ring(x, y, r * s, f.color, low ? 2 : 7)
      if (!low) {
        ring(x, y, r * (0.8 + 0.19 * s), '#ffffe1', 2)
        halo(x, y, r * (0.5 + s), f.color)
        for (let i = 0; i < n; i++) {
          const a = (i * tau) / n + 0.21,
            d = r * s * (0.65 + 0.45 * Math.sin(11 * i) ** 2)
          const dx = Math.cos(a) * d,
            dy = Math.sin(a) * d * 0.8
          line(
            [
              [x + dx, y + dy],
              [x + 1.3 * dx, y + 1.3 * dy],
            ],
            i % 2 ? f.color : '#fffdd7',
            2 + (i % 4),
          )
        }
      }
    } else if ('impact' === f.type) {
      warning(f.h, !0)
    } else if ('ring' === f.type) {
      const s = (0.33 + 0.67 * Math.sin(1.58 * k)) * r
      ring(x, y, s, f.color + '46', 0.24 * r)
      ring(x, y, s, f.color, 3.7)
      for (let j = 0; j < 3; j++) {
        ring(x, y, 0.97 * s, '#ffffdf', 2.4, (j * tau) / 3 + 5 * t + 1.36, (j * tau) / 3 + 5 * t)
      }
    } else if ('break' === f.type || 'spark' === f.type) {
      for (let j = 0; j < ('break' === f.type ? 10 : 4); j++) {
        const a = 2.4 * j + f.spin,
          d = r * (1 + (j % 3) * 0.37)
        const dx = x + Math.cos(a) * d * k,
          dy = y + Math.sin(a) * d * k - u * (0.25 + 0.5 * Math.sin(3.14 * k))
        line(
          [
            [dx, dy],
            [dx + Math.cos(a) * r * 0.32, dy + Math.sin(a) * r * 0.32],
          ],
          j % 2 ? f.color : '#fff4c1',
          2.4,
        )
      }
    } else if ('path' === f.type) {
      const p = f.path.map((b) => xy(b))
      line(p, '#ff5a1c99', 2 * r)
      line(p, '#ffc548', 8)
      line(p, '#fff4b2', 3)
    } else if (f.b) {
      const [ex, ey] = xy(f.b, 0.49),
        sy = y - 0.3 * u
      const pts = [[x, sy]]
      if ('arc' === f.type) {
        for (let j = 1; j < 8; j++) {
          pts.push([x + ((ex - x) * j) / 8 + 8 * Math.sin(8 * j), sy + ((ey - sy) * j) / 8 + 8 * Math.cos(4 * j)])
        }
      }
      pts.push([ex, ey])
      'dart' === f.type && (c.globalAlpha *= 0.51)
      const missile = 'shard' === f.type || 'disk' === f.type || 'beam' === f.type
      missile && (c.globalAlpha *= 0.52)
      line(pts, f.color + '61', r * (missile ? 1.95 : 3.3))
      line(pts, f.color, r * (missile ? 0.74 : 1.5))
      line(pts, '#fffbee', Math.max(1, r * (missile ? 0.28 : 0.52)))
      const ax = x + (ex - x) * k,
        ay = sy + (ey - sy) * k
      'disk' === f.type ? ring(ax, ay, 0.6 * u, f.color, 4) : dot(ax, ay, r + 1, '#fffff2')
    }
    c.restore()
  }
  for (const a of g.warn) {
    ;(a.owner && !g.enemies.some((e) => e.id === a.owner)) || warning(a)
  }
  for (const h of g.warn) {
    if (h.claw && h.left > 0) {
      const [x, y] = xy(h.p)
      label(
        x,
        clamp(y - 2 * u, v.top + v.head + 12, v.h - v.bottom - 36),
        word('claw') + '  ' + h.left.toFixed(1),
        '#fff0ac',
        14,
      )
    }
  }
  for (const m of g.enemies) {
    const [x, y] = xy(m, 5 === m.type ? 4.1 : 4 === m.type ? 2.7 : 1.63)
    if (m.sentry && m.age < 8) {
      const [gx, gy] = xy(m)
      ring(gx, gy, 1.04 * u, '#ffe27b', 3, tau * (1 - m.age / 8) - Math.PI / 2, -Math.PI / 2)
      label(x, y - 8, '◆ ' + Math.ceil(8 - m.age) + 's', '#ffed81', 14)
    }
    if (m.hp < m.max && 5 !== m.type) {
      const len = 4 === m.type ? 1.9 * u : 0.77 * u
      line(
        [
          [x - len / 2, y],
          [x + len / 2, y],
        ],
        '#201427',
        4,
      )
      line(
        [
          [x - len / 2, y],
          [x + len * (m.hp / m.max - 0.5), y],
        ],
        '#fa8052',
        2.3,
      )
    }
  }
  function jewel(x, y, size, on) {
    const p = []
    for (let i = 0; i <= 6; i++) {
      p.push([x + size * Math.sin((tau * i) / 6), y - size * Math.cos((tau * i) / 6)])
    }
    line(p, '#653924', 0.44 * size)
    c.fillStyle = on ? '#ffae14' : '#392530ab'
    c.fill()
    line(p, '#ffec83', 2)
    on && dot(x, y, 0.52 * size, '#fffce3')
  }
  const lead = !g.room && 1 === g.packed && !g.chains && g.clock < 5
  if (lead && g.lamps.length && g.beads.length < 3) {
    const points = [[px, py], ...g.lamps.filter((m) => m.lit).map((m) => xy(m))]
    if (points.length > 1) {
      c.save()
      c.setLineDash([3, 7])
      c.lineDashOffset = 24 * -t
      line(points, '#492510', 5)
      line(points, '#fff0a2', 2.5)
      c.restore()
      const f = low ? 0.5 : (0.84 * t) % 1
      dot(px + (points[1][0] - px) * f, py + (points[1][1] - py) * f, 4, '#ffffde')
    }
  }
  for (const m of [...g.enemies, ...g.lamps]) {
    if (m.lit && g.beads.length < 3) {
      const [x, y] = xy(m)
      lead && halo(x, y, u, '#ffb219')
      ring(x, y, 1.18 * u, lead ? '#fff5acdc' : '#fff4a79e', 1.8)
      jewel(x, y - u * (m.hp ? 1.22 : 0.24) + 2 * Math.sin(6 * t), Math.max(6, u * (lead ? 0.33 : 0.23)), !1)
    }
  }
  const beads = g.beads.map((a) => {
    const [x, y] = xy(a, 0.22)
    return Math.hypot(x - px, y - py) < u ? [px + (x < px ? -1 : 1) * u * 0.99, py - 0.73 * u] : [x, y]
  })
  if (beads.length) {
    const route = [...beads, [px, py - 0.6 * u]]
    line(route, '#ffab1e91', 8)
    line(route, '#fff59c', 2.5)
    for (const b of beads) {
      halo(...b, u, '#ffb51f')
      jewel(...b, 0.37 * u, !0)
    }
  }
  const lx = px + 0.68 * (Math.cos(g.aim) < 0 ? -1 : 1) * u
  halo(lx, py - 0.4 * u, 0.94 * u, '#ffc32b')
  if (g.shield > 0 || (g.warm > 0 && g.warmHP > 0)) {
    ring(px, py - 0.58 * u, u, '#86fff6', 3, tau, 0, 1)
    const x = px - 0.92 * u,
      y = py - 1.47 * u,
      r = Math.max(8, 0.26 * u)
    line(
      [
        [x - r, y - 0.7 * r],
        [x, y - r],
        [x + r, y - 0.7 * r],
        [x + 0.8 * r, y + 0.34 * r],
        [x, y + r],
        [x - 0.8 * r, y + 0.34 * r],
        [x - r, y - 0.7 * r],
      ],
      '#b2ffff',
      2,
    )
    c.fillStyle = '#145367'
    c.fill()
    line(
      [
        [x - 0.43 * r, y],
        [x - 0.06 * r, y + 0.32 * r],
        [x + 0.45 * r, y - 0.34 * r],
      ],
      '#92fff1',
      2,
    )
  }
  if (g.portalBoost || g.afterglow) {
    for (let i = 0; i < 3; i++) {
      ring(px, py + 0.13 * u, u, g.afterglow ? '#ffb12b' : '#92fbff', 3, 2.094 * i + 5 * t + 1, 2.094 * i + 5 * t)
    }
  }
  g.inv > 0.01 && ring(px, py, 1 * u, '#ffffffae')
  ring(px, py + 0.13 * u, 0.79 * u, '#29293a', 3)
  ring(
    px,
    py + 0.13 * u,
    0.79 * u,
    g.cd ? '#a7fff3' : '#fff4a8',
    2.4,
    tau * (1 - g.cd / g.cooldown) - Math.PI / 2,
    -Math.PI / 2,
  )
  if (g.clock < 4 && !g.room && !g.skillPicked && !stick && !demo) {
    ring(px, py + u, 10 + ((12 * t) % 20), '#fffad6c2', 2, tau, 0, 1)
    dot(px, py + u, 6, '#fff')
  }
  compass(c, g, v, t, xy)
  if (stick) {
    ring(stick.x, stick.y, 44, '#ffffff96', 2, tau, 0, 1)
    dot(stick.x + 38 * stick.dx, stick.y + 38 * stick.dy, 14, '#ffffffb8')
  }
  demo && dot(px + 17, py + 29, 9, '#fffffff0')
}
