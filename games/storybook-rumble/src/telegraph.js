import { cap, dist, angle, go, tau } from './sim.js'

const { sin, cos, PI } = Math

import { charm, stamp, flavors as tones } from './confections.js'

const cream = '#fff6c9'

export function showFields(g, ctx, sx, sy, P, Z, t, low, dense) {
  const a = g.me
  function draw(k, pt, to, r, dir, who, age, remaining, preview = !1, leaves) {
    let own = who === a,
      c = own ? '#7bfff2' : '#ff563d',
      tint = tones[k],
      alpha = preview ? 0.91 : dense && !own ? 0.75 : 1
    ctx.save()
    ctx.translate(sx(pt.x), sy(pt.y))
    ctx.scale(P, Z)
    ctx.globalAlpha = alpha
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    function path(d, col, w, fill) {
      if (fill) {
        ctx.fillStyle = fill
        ctx.fill(d)
      }
      if (col) {
        ctx.lineWidth = w
        ctx.strokeStyle = col
        ctx.stroke(d)
      }
    }
    function shape(points, col, w, fill, closed = !1) {
      let p = new Path2D()
      for (let [x, y] of points) {
        p.lineTo(x, y)
      }
      closed && p.closePath()
      path(p, col, w, fill)
    }
    function arc(x, y, r, col, w, from = 0, to = tau, fill) {
      let p = new Path2D()
      p.arc(x, y, Math.max(0.001, r), from, to)
      path(p, col, w, fill)
    }
    function gem(x, y, r, color) {
      shape(
        [
          [x, y - r],
          [x + 0.64 * r, y],
          [x, y + r],
          [x - 0.64 * r, y],
        ],
        cream,
        0.045,
        color,
        !0,
      )
    }
    function edge(p) {
      path(p, '#49243da1', 0.175, c + (dense ? '1f' : preview ? '35' : '48'))
      path(p, c, 0.101)
      if (!own) {
        ctx.setLineDash([0.34, 0.25])
        path(p, cream, 0.05)
        ctx.setLineDash([])
      }
    }
    function disk(x, y, r, charge) {
      let d = new Path2D()
      d.arc(x, y, r, 0, tau)
      edge(d)
      arc(x, y, 0.89 * r, cream, 0.049, 0.5 * -PI, 0.5 * -PI + tau * cap(charge))
      dense || arc(x, y, r * (0.38 + ((1.7 * age) % 1) * 0.48), tint + 'b0', 0.051)
      for (let j = 0; j < (dense ? 0 : 8); j++) {
        let u = (j * tau) / 8 + 0.43 * t
        preview || j % 2 !== 0
          ? gem(x + r * cos(u), y + r * sin(u), j % 2 ? 0.091 : 0.158, tint)
          : stamp(ctx, k, x + 0.91 * r * cos(u), y + 0.91 * r * sin(u), 0.238, u + PI / 2)
      }
    }
    if (4 === k) {
      disk(0, 0, r, (age + 0.7) % 1)
      ctx.rotate(0.36 * age)
      if (!dense) {
        for (let j = 0; j < 6; j++) {
          ctx.rotate(PI / 3)
          let q = new Path2D()
          q.moveTo(0, 0.83)
          q.quadraticCurveTo(-0.76, 1.68, 0, 2.51)
          q.quadraticCurveTo(0.76, 1.68, 0, 0.83)
          path(q, '#fff4cde3', 0.069, j % 2 ? '#7effcd54' : '#ffafd143')
          arc(0, 1.82, 0.19, cream, 0.049, 0, tau, j % 2 ? '#89eede' : '#ff9acd')
        }
      }
    }
    if (2 === k) {
      ctx.rotate(dir)
      let d = new Path2D()
      d.moveTo(0, 0)
      d.arc(0, 0, r, -1.22173, 1.22173)
      d.closePath()
      edge(d)
      let p = cap(age / 2.15)
      arc(0, 0, r - 0.24, cream, 0.07, -1.2217, 2.4434 * p - 1.2217)
      for (let j = -3; j <= 3; j++) {
        let u = 0.322 * j
        arc(0, 0, 2.97, tint, 0.175, u - 0.136, u + 0.136)
        dense || preview
          ? gem(2.76 * cos(u), 2.76 * sin(u), 0.162, cream)
          : charm(ctx, 2, 2.72 * cos(u), 2.72 * sin(u), 0.312, u)
      }
    }
    if (5 === k) {
      ;(preview || remaining < 0.5) && disk(0, 0, who.h.super.blast, 1 - remaining)
      for (let rr of [2.15 - 1.32, 2.15 + 1.32]) {
        arc(0, 0, rr, c + 'b6', 0.064)
      }
      if (preview) {
        for (let i = 0; i < 3; i++) {
          const u = (i * tau) / 3 + 2.7 * t
          stamp(ctx, 5, 2.15 * cos(u), 2.15 * sin(u), 0.42, u + 0.5 * PI)
        }
      }
      for (let l of leaves || []) {
        let u = angle(pt, l),
          x = l.x - pt.x,
          y = l.y - pt.y
        arc(x, y, 1.32, c + '91', 0.052, 0, tau, tint + '25')
        for (let j = 0; j < 6; j++) {
          arc(0, 0, 2.15, j < 2 ? cream : tint + 'b0', 0.258 - 0.034 * j, u - 0.22 * (j + 1), u - 0.211 * j)
        }
      }
    }
    if (to) {
      let L = dist(pt, to)
      ctx.rotate(angle(pt, to))
      ;(1 === k || 6 === k) &&
        age < who.h.super.windup + who.h.super.travel &&
        disk(L, 0, who.h.super.blast, age / 0.4)
      if (preview && (7 === k || 3 === k)) {
        const width = 7 === k ? 0.94 : 1.13
        ctx.setLineDash([0.23, 0.2])
        const echo = new Path2D()
        echo.moveTo(0, -width)
        echo.arc(L, 0, width, -PI / 2, PI / 2)
        echo.arc(0, 0, width, PI / 2, 1.5 * PI)
        echo.closePath()
        path(echo, '#fff8d5', 0.085)
        ctx.setLineDash([])
      }
      if (7 === k && age < who.h.super.windup + who.h.super.delayAfterBlink) {
        disk(0, 0, r, age / 0.6)
        disk(L, 0, r, age / 0.6)
        shape(
          [
            [0, 0],
            [0.41 * L, -0.343],
            [0.47 * L, 0.293],
            [L, 0],
          ],
          cream,
          0.125,
        )
      } else {
        let p = new Path2D()
        p.moveTo(0, -r)
        p.lineTo(L, -r)
        p.arc(L, 0, r, -PI / 2, PI / 2)
        p.lineTo(0, r)
        p.arc(0, 0, r, PI / 2, 1.5 * PI)
        edge(p)
        if (8 === k) {
          for (let y of [-0.17, 0.17]) {
            shape(
              [
                [0, y],
                [L, y],
              ],
              tint,
              0.087,
            )
          }
          for (let x of [0, L]) {
            charm(ctx, 8, x, 0, 0.555, -angle(pt, to) + 0.186 * sin(7 * t), cream)
          }
          for (let x = 0.49; x < L - 0.36; x += 0.356) {
            shape(
              [
                [x - 0.137, -0.146],
                [x + 0.117, 0.147],
              ],
              sin(11 * x) > 0 ? '#ff91a5' : cream,
              0.11,
            )
          }
        } else if (6 !== k || preview) {
          if (1 === k && !dense) {
            ctx.save()
            ctx.clip(p)
            for (let i = -2; i < L + 1; i += 0.774) {
              shape(
                [
                  [i, -r],
                  [i + 0.817, r],
                ],
                '#ff995796',
                0.38,
              )
            }
            ctx.restore()
          }
          for (let x = (2.8 * t) % 1.34; x < L; x += 1.34) {
            shape(
              [
                [x - 0.319, 0.43 * -r],
                [x, 0],
                [x - 0.319, 0.43 * r],
              ],
              cream,
              0.11,
            )
          }
          if (3 === k) {
            if (!dense) {
              for (let x = 0.62; x < L; x += 1.88) {
                stamp(ctx, 3, x, 0, 0.228, 0)
              }
            }
            let progress = age < 0.38 ? age / 0.38 : (age - 0.38) / 0.61
            for (let d of [-1, 1]) {
              shape(
                [
                  [0, r * d * 0.79],
                  [L * cap(progress), r * d * 0.79],
                ],
                tint,
                0.143,
              )
            }
          }
          !preview && k <= 3
            ? charm(ctx, k, L, 0, 1 === k ? 0.575 : 0.44, -angle(pt, to))
            : gem(L, 0, 0.312, tint)
        } else {
          path(p, null, 0, '#76dfff65')
          if (!dense) {
            ctx.save()
            ctx.clip(p)
            for (let i = -3; i < L + 2; i += 0.82) {
              shape(
                [
                  [i, -r],
                  [i + 0.73, r],
                ],
                '#fff9f380',
                0.36,
              )
            }
            for (let i = 0; i <= L; i += 1.563) {
              charm(ctx, 6, i, 0, 0.324, -angle(pt, to) + 0.135 * sin(i + 4 * t))
            }
            ctx.restore()
          }
          if (!dense) {
            for (let j = 0; j < 10; j++) {
              let x = (L * j) / 10,
                y = sin(2.4 * j) * r * 0.67
              shape(
                [
                  [x - 0.26, y + 0.32],
                  [x + 0.18, y],
                  [x + 0.26, y - 0.24],
                ],
                '#eaffffad',
                0.043,
              )
              gem(x, y, 0.123 + 0.056 * cos(j + 9 * t), cream)
            }
          }
        }
      }
    }
    ctx.restore()
  }
  if ((a.preview?.cancel || a.hold?.cancel) && !a.dead) {
    ctx.save()
    ctx.strokeStyle = '#ff6679'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.ellipse(sx(a.x), sy(a.y), 1.38 * P, 1.38 * Z, 0, 0, tau)
    ctx.stroke()
    ctx.restore()
  }
  if (a.preview && !a.preview.cancel && !a.dead) {
    const p = g.superPlan(a, a.preview.aim)
    if (4 === a.id || 8 === a.id) {
      ctx.save()
      ctx.lineWidth = 1.5
      ctx.setLineDash([5, 5])
      ctx.strokeStyle = p ? '#fffbdbdc' : '#ff735add'
      ctx.beginPath()
      ctx.ellipse(sx(a.x), sy(a.y), P * a.h.super.range, Z * a.h.super.range, 0, 0, tau)
      ctx.stroke()
      ctx.restore()
    }
    if (p) {
      draw(a.id, null != p.x ? p : a, p.to, p.r, p.dir, a, 0, 1, !0)
    } else {
      ctx.save()
      ctx.strokeStyle = '#ff563d'
      ctx.lineWidth = 4
      ctx.beginPath()
      for (const d of [-1, 1]) {
        ctx.moveTo(sx(a.x) - 10, sy(a.y) + 30 + 10 * d)
        ctx.lineTo(sx(a.x) + 10, sy(a.y) + 30 - 10 * d)
      }
      ctx.stroke()
      ctx.restore()
    }
  }
  !a.hold || a.hold.cancel || a.dead || g.auto || showAim(g, ctx, sx(a.x), sy(a.y), P, Z, t)
  for (let f of g.fields) {
    let k = f.kind
    k <= 8 &&
      draw(
        k,
        2 === k || 5 === k ? f.a : f,
        f.to,
        f.echo ? 0.94 : f.r,
        f.dir,
        f.a,
        g.t - f.start,
        f.end - g.t,
        !1,
        f.leaves,
      )
  }
}

export function shotIcon(ctx, b, x, y, v, u, P, Z, c, edge, t) {
  const id = b.id,
    r = Math.max(3, P * (b.lob ? 0.42 : b.r)),
    ang = Math.atan2(sin(b.dir) * Z, cos(b.dir) * P)
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(ang)
  if (b.lob) {
    ctx.rotate(-ang)
    for (let j = 1; j <= 5; j++) {
      const q = Math.max(0, u - 0.053 * j),
        v = u - q
      const dx = (b.x - b.to.x) * v * P,
        dy = (b.y - b.to.y) * v * Z + 2.1 * P * (sin(PI * u) - sin(PI * q))
      ctx.fillStyle = j % 2 ? '#fffceecc' : '#85fbd9ab'
      ctx.beginPath()
      ctx.arc(dx, dy, r * (0.67 - 0.106 * j), 0, tau)
      ctx.fill()
    }
  } else {
    let L = P * (3 === id ? 2.48 : 7 === id ? 1.89 : 1.48)
    let g = ctx.createLinearGradient(-L, 0, 0, 0)
    g.addColorStop(0, c + '00')
    g.addColorStop(0.7, c + 'ac')
    g.addColorStop(1, cream)
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.moveTo(-L, 0)
    ctx.lineTo(0, 0.917 * -r)
    ctx.lineTo(0, 0.917 * r)
    ctx.fill()
    ctx.strokeStyle = cream
    ctx.lineWidth = 1.3
    ctx.beginPath()
    ctx.moveTo(0.592 * -L, 0)
    if (7 === id) {
      ctx.lineTo(0.424 * -L, -r)
      ctx.lineTo(0.311 * -L, 0.4 * r)
    }
    ctx.lineTo(0, 0)
    ctx.stroke()
  }
  ctx.restore()
  charm(ctx, id, x, y, r * (3 === id ? 1.73 : 4 === id ? 1.31 : 1.44), 0.24 * sin(11 * t), edge)
}

function showAim(g, ctx, x, y, P, Z, t) {
  const a = g.me,
    power = g.power(),
    f = g.basicPlan(a, a.hold.aim, power),
    c = f.full ? '#ffe275' : '#7bfff2'
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(P, Z)
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  function ink(p, fill = !1) {
    if (fill) {
      ctx.fillStyle = c + '45'
      ctx.fill(p)
    }
    ctx.strokeStyle = '#382344a6'
    ctx.lineWidth = 0.2
    ctx.stroke(p)
    ctx.strokeStyle = c
    ctx.lineWidth = 0.095
    ctx.stroke(p)
  }
  if (f.arc) {
    const d = new Path2D(),
      n = Math.ceil((48 * f.arc) / tau)
    const origin = f.slide ? go(a, f.dir, f.slide) : a,
      dx = origin.x - a.x,
      dy = origin.y - a.y
    if (f.slide) {
      const path = new Path2D()
      path.moveTo(0, 0)
      path.lineTo(dx, dy)
      ctx.setLineDash([0.24, 0.15])
      ink(path)
      ctx.setLineDash([])
      const stop = new Path2D()
      stop.arc(dx, dy, 0.17, 0, tau)
      ink(stop, !0)
    }
    f.arc < tau && d.moveTo(dx, dy)
    for (let i = 0; i <= n; i++) {
      const pt = g.clip(origin, f.dir + f.arc * (i / n - 0.5), f.range, 0)
      d.lineTo(pt.x - a.x, pt.y - a.y)
    }
    d.closePath()
    ink(d, !0)
    ctx.save()
    ctx.clip(d)
    ctx.rotate(f.dir)
    const sweep = (1.5 * t) % 1
    ctx.strokeStyle = cream
    ctx.globalAlpha = 0.76 * (1 - sweep)
    ctx.lineWidth = 0.134
    ctx.beginPath()
    ctx.arc(f.slide || 0, 0, f.range * (0.68 + 0.32 * sweep), -f.arc / 2, f.arc / 2)
    ctx.stroke()
    ctx.restore()
  } else if (4 === a.id) {
    const ring = new Path2D(),
      dx = f.to.x - a.x,
      dy = f.to.y - a.y
    ring.arc(dx, dy, f.r, 0, tau)
    ink(ring, !0)
    const arc = new Path2D()
    arc.moveTo(0, -0.5)
    arc.quadraticCurveTo(0.5 * dx, 0.5 * dy - 4.7, dx, dy)
    ctx.setLineDash([0.22, 0.25])
    ctx.lineDashOffset = 2 * -t
    ink(arc)
    ctx.setLineDash([])
    charm(ctx, a.id, dx, dy, 0.568, 0.153 * sin(5 * t))
  } else {
    for (const offset of 6 === a.id && f.full ? [-0.28, 0, 0.28] : [0]) {
      const dir = f.dir + offset,
        d = dist(a, g.clip(a, dir, f.range, f.r)),
        r = f.r
      const arrow = new Path2D()
      arrow.moveTo(0, -r)
      arrow.lineTo(Math.max(0, d - 0.51), -r)
      arrow.lineTo(d, 0)
      arrow.lineTo(Math.max(0, d - 0.51), r)
      arrow.lineTo(0, r)
      ctx.save()
      ctx.rotate(dir)
      ink(arrow, !0)
      d > 1.85 && charm(ctx, a.id, d, 0, 0.353, -dir)
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(d, 0)
      ctx.lineWidth = 0.082
      ctx.setLineDash([0.33, 0.56])
      ctx.lineDashOffset = 3 * -t
      ctx.strokeStyle = cream
      ctx.stroke()
      ctx.restore()
    }
  }
  if (8 === a.id) {
    const points = g.bellPath(a, f)
    ctx.setLineDash([0.31, 0.3])
    ctx.lineDashOffset = 1.8 * -t
    for (let i = 2; i < points.length; i++) {
      const p = points[i - 1],
        q = points[i],
        segment = new Path2D()
      segment.moveTo(p.x - a.x, p.y - a.y)
      segment.lineTo(q.x - a.x, q.y - a.y)
      ink(segment)
      stamp(ctx, 8, p.x - a.x, p.y - a.y, 0.27, 0)
    }
    ctx.setLineDash([])
  }
  if (power > 0) {
    ctx.beginPath()
    ctx.arc(0, 0, 1.45, 0.5 * -PI, tau * power - 0.5 * PI)
    ctx.strokeStyle = '#5f3555'
    ctx.lineWidth = 0.23
    ctx.stroke()
    ctx.strokeStyle = c
    ctx.lineWidth = 0.135
    ctx.stroke()
    f.full && stamp(ctx, a.id, 0, 1.49, 0.36 + 0.043 * sin(12 * t), 0)
  }
  ctx.restore()
}

export function slash(ctx, f, x, y, P, Z, u, c) {
  const arc = f.arc,
    reach = f.range * (0.69 + 0.31 * Math.min(1, 3 * u)),
    spin = f.reverse ? -1 : 1
  ctx.save()
  ctx.translate(x, y - 0.52 * Z)
  ctx.scale(P, Z * spin)
  ctx.rotate(spin * f.dir)
  const end = 0.5 * -arc + arc * (1 - (1 - u) ** 3)
  const start = Math.max(0.5 * -arc, end - arc * (1 - 0.84 * u))
  const trail = ctx.createRadialGradient(0, 0, 0.46 * reach, 0, 0, reach)
  trail.addColorStop(0, c + '00')
  trail.addColorStop(0.83, c + '69')
  trail.addColorStop(1, cream)
  ctx.fillStyle = trail
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.arc(0, 0, reach, start, end)
  ctx.closePath()
  ctx.fill()
  for (let n = 0; n < 2; n++) {
    ctx.beginPath()
    const d = reach * (1 - 0.117 * n)
    ctx.arc(0, 0, d, start, end)
    for (let i = 18; i >= 0; i--) {
      const t = i / 18,
        a = start + t * (end - start),
        width = (0.057 + 0.198 * t) * (1 - 0.8 * u) * (f.full ? 1.27 : 1)
      ctx.lineTo(d * (1 - width) * cos(a), d * (1 - width) * sin(a))
    }
    ctx.closePath()
    ctx.fillStyle = n ? c + '8c' : '#fff6d9d9'
    ctx.fill()
  }
  for (let j = 0; j < 3; j++) {
    ctx.beginPath()
    ctx.arc(0, 0, reach * (1 - 0.105 * j), start, end)
    ctx.strokeStyle = 1 === j ? c : cream
    ctx.lineWidth = (1 === j ? 0.175 : 0.077) * (1 - 0.65 * u)
    ctx.stroke()
  }
  for (let j = 0; j < 4; j++) {
    const a = end - ((end - start) * j) / 4.45,
      r = reach * (1 - 0.067 * j)
    const size = (f.full ? 0.51 : 0.384) * (1 - 0.145 * j) * (1 - 0.24 * u)
    j && 5 !== f.id
      ? stamp(ctx, f.id, r * cos(a), r * sin(a), 0.75 * size, a)
      : charm(ctx, f.id, r * cos(a), r * sin(a), size, a + 0.5 * PI)
  }
  ctx.restore()
}
