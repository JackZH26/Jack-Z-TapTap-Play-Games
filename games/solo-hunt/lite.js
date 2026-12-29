import { paint, palette, spanX, spanY } from './land.js'

let map, stage, room

export function lite(c, g, v, t) {
  const { w, h, ox, oy, u } = v
  if (g.room !== room || g.biome !== stage) {
    stage = g.biome
    room = g.room
    map = paint(stage, room, g.map)
  }
  c.save()
  c.fillStyle = palette[stage][0]
  c.fillRect(0, 0, w, h)
  c.translate(ox, oy)
  c.scale(u, u)
  c.drawImage(map, -spanX / 2, 0.4 * -spanY, spanX, 0.8 * spanY)
  function oval(x, y, a, b, color) {
    c.fillStyle = color
    c.beginPath()
    c.ellipse(x, y, a, b, 0, 0, 6.285)
    c.fill()
  }
  function poly(color, ...pts) {
    c.beginPath()
    for (const [x, y] of pts) {
      c.lineTo(x, y)
    }
    c.closePath()
    c.fillStyle = color
    c.fill()
  }
  for (const k of g.caches) {
    if (!k.taken) {
      oval(k.x, 0.8 * k.y, 0.8, 0.54, '#47352c')
      oval(k.x, 0.8 * k.y - 0.33, 0.67, 0.48, 'ash' === k.kind ? '#fbe78a' : '#7dffb7')
    }
  }
  for (const m of g.enemies) {
    const z = 5 === m.type ? 2.5 : 4 === m.type ? 1.6 : 2 === m.type ? 1.2 : 1
    c.save()
    c.translate(m.x, 0.8 * m.y)
    c.scale(z, z)
    oval(0.07, 0.02, 0.69, 0.36, '#2816326b')
    for (const s of [1, -1]) {
      const step = 0.1 * Math.sin(11 * t + m.id)
      poly('#282038', [0.25 * s, -0.52], [0.65 * s, -0.36], [s * (0.74 + step), 0.04], [0.27 * s, -0.2])
      if (5 === m.type && g.biome) {
        if (1 === g.biome) {
          poly(
            '#79d7ff',
            [0.2 * s, -0.43],
            [0.46 * s, -1.27],
            [0.56 * s, -0.97],
            [0.87 * s, -1.18],
            [0.4 * s, -0.4],
          )
        } else if (2 === g.biome) {
          poly('#853935', [0.25 * s, -0.47], [0.32 * s, -1], [0.68 * s, -1], [0.63 * s, -0.34])
          oval(0.5 * s, -1, 0.18, 0.09, '#ffc04a')
        } else if (3 === g.biome) {
          for (let n = 0; n < 3; n++) {
            oval(s * (0.18 + 0.22 * n), 0.2 * n - 0.79, 0.27, 0.33, 1 === n ? '#f78286' : '#ae274b')
          }
        } else {
          oval(0.72 * s, -0.44, 0.31, 0.3, '#c84424')
          for (const n of [-1, 1]) {
            poly('#fc9544', [0.72 * s, -0.57], [s * (0.72 + 0.25 * n), -0.98], [s * (0.72 + 0.22 * n), -0.58])
          }
        }
      } else {
        poly('#f3a653', [0.18 * s, -0.54], [s * (5 === m.type ? 0.83 : 0.41), -1.04], [0.47 * s, -0.35])
      }
    }
    oval(0, -0.33, 0.52, 0.45, m.flash > 0 ? '#fffce1' : 1 === m.type ? '#a43949' : '#362746')
    oval(0, -0.49, 0.37, 0.2, '#ffffff29')
    5 === m.type && 4 === g.biome && oval(0, -0.72, 0.15, 0.18, '#ffdc55')
    for (const s of [1, -1]) {
      oval(0.22 * s, -0.24, 0.09, 0.055, '#ff9538')
    }
    c.restore()
  }
  c.translate(g.p.x, 0.8 * g.p.y)
  oval(0.15, 0, 0.76, 0.32, '#201a2a80')
  poly('#115463', [-0.56, 0], [0, -1.19], [0.56, 0])
  poly('#e23e27', [-0.27, -0.59], [-1.53, 0.15 * Math.sin(5 * t) - 0.84], [-0.34, -0.84])
  poly(
    '#ffe6bc',
    [-0.64, -0.68],
    [-0.44, -1.31],
    [0.06, -1.67],
    [0.57, -1.42],
    [0.43, -1.22],
    [0.64, -0.69],
    [0, -0.47],
  )
  oval(0, -0.86, 0.46, 0.32, '#142029')
  for (const s of [1, -1]) {
    oval(0.18 * s, -0.87, 0.049, 0.111, '#ffda5e')
  }
  oval(Math.cos(g.aim) > 0 ? 0.67 : -0.67, -0.4, 0.2, 0.3, '#ffed65')
  c.restore()
}
