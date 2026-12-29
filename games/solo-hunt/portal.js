import { t as word } from './language.js'

const hues = ['#ffac42', '#83eaff', '#ff6440', '#a9f366', '#5dffdb']

const skies = ['#b43327', '#3261ae', '#751332', '#084641', '#058cbd']

const tau = 2 * Math.PI

export function gateStones(g, t, put) {
  const { x, y: z } = g.gate,
    light = hues[g.destination]
  put('disc', '#0c2233', x, 0.025, z, 3.82, 1, 2.21)
  for (let i = 0; i < 2; i++) {
    const r = 3.12 - 0.5 * i
    put('halo', i ? light : '#fff2a6', x, 0.07, z, r, 0.57, 0.63 * r)
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const h = 0.42 + 0.87 * i
      put('box', i % 2 ? '#203038' : '#193c48', x + 1.5 * side, h, z, 0.42, 0.82, 0.59, 0, 0.03 * side)
      put('box', '#ffe7a3', x + 1.5 * side, h + 0.35, z, 0.57, 0.085, 0.72)
      put('glow', light, x + 1.5 * side, h, z + 0.34, 0.2, 0.4, 0.14)
    }
    put('glow', light, x + 1.5 * side, 3.96 + 0.14 * Math.sin(4 * t + side), z, 0.45, 0.98, 0.5, t)
  }
  for (let i = 0; i < 13; i++) {
    const a = (i * Math.PI) / 12,
      h = 3.25 + 2.05 * Math.sin(a)
    put('box', i % 2 ? '#315663' : '#183341', x + 1.52 * Math.cos(a), h, z, 0.49, 0.4, 0.5, 0, a)
    put('glow', 6 === i ? '#fff49b' : light, x + 1.52 * Math.cos(a), h, z + 0.31, 0.26, 0.22, 0.12, 0, a)
  }
}

export function aperture(c, g, t, x, y, u, low, halo, label) {
  if (x < 3 * -u || x > c.canvas.width + 3 * u || y < 2 * -u || y > c.canvas.height + 5 * u) {
    return
  }
  const n = g.destination,
    a = hues[n],
    b = skies[n]
  const wave = Math.sin(3.8 * t)
  halo(x, y - 1.6 * u, 3.25 * u, a)
  c.save()
  c.translate(x, y)
  c.scale(u, u)
  c.lineWidth = 0.085
  c.strokeStyle = '#adfff8'
  c.beginPath()
  c.ellipse(0, 0, 1.43, 0.78, 0, 0, tau)
  c.stroke()
  c.beginPath()
  c.roundRect(-1.24, -3.06, 2.48, 3.24, [1.23, 1.23, 0.34, 0.34])
  c.fillStyle = '#102430'
  c.fill()
  c.lineWidth = 0.28
  c.strokeStyle = '#0b3949'
  c.stroke()
  c.strokeStyle = a
  c.lineWidth = 0.13
  c.stroke()
  c.strokeStyle = '#ffffd4'
  c.lineWidth = 0.045
  c.stroke()
  c.save()
  c.clip()
  const sky = c.createLinearGradient(0, -3.05, 0, 0.08)
  sky.addColorStop(0, b)
  sky.addColorStop(0.62, a)
  sky.addColorStop(1, '#f5ffee')
  c.fillStyle = sky
  c.fillRect(-1.3, -3.1, 2.6, 3.4)
  c.fillStyle = '#fff7b5'
  c.beginPath()
  c.arc(0.37, 0.06 * wave - 1.94, 0.41, 0, tau)
  c.fill()
  for (let i = 0; i < 2; i++) {
    c.fillStyle = i ? '#102637bb' : b + 'a9'
    c.beginPath()
    c.moveTo(-1.4, 0.25)
    for (let j = -6; j <= 6; j++) {
      const h = (1 === n || 2 === n ? 0.87 : 0.49) * (0.5 + 0.5 * Math.cos(1.83 * j + 4 * i))
      c.lineTo(0.245 * j, -0.83 - h + 0.23 * i)
    }
    c.lineTo(1.4, 0.3)
    c.fill()
  }
  c.fillStyle = '#15313b'
  for (let i = 0; i < 2; i++) {
    c.save()
    c.translate(i ? 0.87 : -0.78, -0.68)
    c.scale(i ? -0.73 : 1, i ? 0.73 : 1)
    c.fillRect(-0.06, -1.02, 0.12, 1.11)
    if (1 === n || 3 === n) {
      for (let j = 0; j < 3; j++) {
        const w = 0.53 - 0.11 * j,
          z = -0.2 - 0.33 * j
        c.beginPath()
        c.moveTo(-w, z)
        c.lineTo(0, z - 0.76)
        c.lineTo(w, z)
        c.fill()
      }
    } else if (4 === n) {
      for (let j = 0; j < 5; j++) {
        c.beginPath()
        c.moveTo(0, -1)
        c.quadraticCurveTo(0.35, -1.65, 0.88, -1)
        c.quadraticCurveTo(0.5, -1.25, 0, -0.96)
        c.fill()
        c.translate(0, -1)
        c.rotate(1.12)
        c.translate(0, 1)
      }
    } else if (0 === n) {
      c.fillRect(-0.23, -0.62, 0.54, 0.13)
      c.fillRect(0.19, -0.87, 0.12, 0.29)
    } else {
      c.fillStyle = a
      c.fillRect(-0.15, -0.88, 0.31, 0.9)
    }
    c.restore()
  }
  const haze = c.createLinearGradient(0, -1.4, 0, 0.21)
  haze.addColorStop(0, '#ffffff00')
  haze.addColorStop(0.72, a)
  haze.addColorStop(1, '#fffdda')
  c.fillStyle = haze
  c.fillRect(-1.4, -1.4, 2.8, 1.7)
  if (!low) {
    for (let i = 0; i < 12; i++) {
      const v = (0.39 * i + 0.72 * t) % 1
      c.fillStyle = '#fffedeaa'
      c.fillRect(1.15 * Math.sin(38 * i), 2.6 * -v, 0.027, 0.08 + 0.42 * v)
    }
  }
  c.restore()
  c.translate(0, -1.43)
  if (!low) {
    for (let i = 0; i < 24; i++) {
      const k = (i * tau) / 24 + 0.62 * t,
        r = 1.75 + 0.095 * Math.sin(3 * k)
      c.save()
      c.translate(Math.cos(k) * r, Math.sin(k) * r)
      c.rotate(k + 0.785)
      c.fillStyle = i % 3 ? a : '#fffed1'
      const s = i % 3 ? 0.062 : 0.14
      c.fillRect(-s / 2, -s / 2, s, s)
      c.restore()
    }
  }
  c.restore()
  halo(x, y, 1.72 * u, '#87ffef')
  label(
    x,
    y - 3.98 * u,
    word('door', {
      area: word('area' + n),
    }),
    '#fff8ce',
    Math.max(12, Math.min(0.54 * u, 18)),
  )
}
