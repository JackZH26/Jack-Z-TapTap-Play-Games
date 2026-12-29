import { X, Y, route } from './field.js'

export function compass(c, g, v, t, xy) {
  const { w, h, u, top, right, bottom, ox, oy } = v
  const small = h < 620
  const scale = small ? 1.31 : h < 760 ? 1.52 : 1.81
  const left = w - right - 2 * X * scale - 14,
    up = top + (v.wide ? 60 : (h <= 480 ? 92 : small ? 117 : 139) + (g.boss ? 19 : 0))
  const path = g.gate ? route(g.map, g.p, g.gate) : []
  if (path.length) {
    c.save()
    c.beginPath()
    c.rect(v.left, top + v.head, w - right - v.left, v.playH)
    c.clip()
    const [px, py] = xy(g.p)
    c.beginPath()
    c.rect(0, 0, w, h)
    c.moveTo(px + u, py - 0.35 * u)
    c.arc(px, py - 0.35 * u, u, 0, 2 * Math.PI)
    c.clip('evenodd')
    c.beginPath()
    c.moveTo(px, py)
    for (const p of path) {
      c.lineTo(...xy(p))
    }
    c.globalAlpha = 0.67
    c.lineWidth = 5
    c.strokeStyle = '#104244'
    c.stroke()
    c.globalAlpha = 1
    c.setLineDash([2, 9])
    c.lineDashOffset = 21 * -t
    c.strokeStyle = '#8ffff2'
    c.lineWidth = 3.5
    c.stroke()
    c.setLineDash([])
    let prev = g.p
    for (const p of path) {
      const [x, y] = xy(prev),
        [a, b] = xy(p)
      const d = Math.hypot(a - x, b - y)
      c.save()
      c.translate(x, y)
      c.rotate(Math.atan2(b - y, a - x))
      for (let i = Math.min(1.8 * u, 0.66 * d); i < d - 6; i += 2.4 * u) {
        c.beginPath()
        c.moveTo(i - 6, -6)
        c.lineTo(i + 1, 0)
        c.lineTo(i - 6, 6)
        c.lineWidth = 6
        c.strokeStyle = '#154045'
        c.stroke()
        c.lineWidth = 3
        c.strokeStyle = '#adfff4'
        c.stroke()
      }
      c.restore()
      prev = p
    }
    c.restore()
  }
  c.save()
  c.translate(left + X * scale, up + Y * scale)
  const a = X * scale,
    b = Y * scale
  c.beginPath()
  c.rect(-a - 4, -b - 4, 2 * a + 8, 2 * b + 8)
  c.fillStyle = '#081d29c2'
  c.fill()
  c.strokeStyle = '#ddefb4c2'
  c.lineWidth = 1.2
  c.stroke()
  c.beginPath()
  c.rect(-a, -b, 2 * a, 2 * b)
  c.clip()
  c.fillStyle = '#879c9e35'
  c.fillRect(-a, -b, 2 * a, 2 * b)
  const sx = (v.left - ox) / u,
    sy = (top + v.head - oy) / (0.8 * u),
    sw = (w - right - v.left) / u,
    sh = v.playH / (0.8 * u)
  c.fillStyle = '#fff0cc26'
  c.fillRect(sx * scale, sy * scale, sw * scale, sh * scale)
  c.strokeStyle = '#fff9cb9e'
  c.lineWidth = 0.86
  c.strokeRect(sx * scale, sy * scale, sw * scale, sh * scale)
  for (const k of g.map.blocks) {
    c.fillStyle = '#091722ed'
    c.fillRect(k.l * scale, k.t * scale, k.w * scale, k.h * scale)
    c.fillStyle = '#c4b492a8'
    c.fillRect(k.l * scale, k.t * scale, k.w * scale, 1)
  }
  function pip(p, color, r, box = !1) {
    const x = p.x * scale,
      y = p.y * scale
    c.beginPath()
    box ? c.rect(x - r, y - r, 2 * r, 2 * r) : c.arc(x, y, r, 0, 2 * Math.PI)
    c.lineWidth = 1.6
    c.strokeStyle = '#071823'
    c.stroke()
    c.fillStyle = color
    c.fill()
  }
  if (path.length) {
    c.beginPath()
    c.moveTo(g.p.x * scale, g.p.y * scale)
    for (const p of path) {
      c.lineTo(p.x * scale, p.y * scale)
    }
    c.strokeStyle = '#99fff0'
    c.lineWidth = 1.5
    c.stroke()
    pip(g.gate, '#64ffee', 3.3 + 0.55 * Math.sin(5 * t))
  }
  for (const k of g.caches) {
    k.taken || pip(k, 'ash' === k.kind ? '#ffc449' : '#79ff9b', 2.3, !0)
  }
  for (const m of g.enemies) {
    pip(m, 5 === m.type ? '#ff3661' : '#ff7865', 5 === m.type ? 3.1 : 1.55)
  }
  pip(g.p, '#fff6d7', 3)
  c.restore()
}
