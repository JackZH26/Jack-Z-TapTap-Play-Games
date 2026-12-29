const paint = ['#abc2c9', '#7b9c8b', '#7099be', '#cc6941', '#a79ac4', '#dfbf72']

export function silhouette(c, k, x, y, w, quiet = !1) {
  c.save()
  c.translate(x, y)
  c.scale(w / 480, w / 480)
  const steel = c.createLinearGradient(0, -13, 0, 22)
  steel.addColorStop(0, '#798489')
  steel.addColorStop(0.18, '#343d44')
  steel.addColorStop(0.46, '#141a21')
  steel.addColorStop(0.8, '#313a3f')
  steel.addColorStop(1, '#080d12')
  const dark = '#0b1117',
    trim = paint[k]
  const path = (d, color, stroke = !1) => {
    const p = new Path2D(d)
    c.fillStyle = color
    c.fill(p)
    if (stroke) {
      c.strokeStyle = '#cce6f755'
      c.lineWidth = 1.2
      c.stroke(p)
    }
  }
  const rect = (x, y, w, h, color) => {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  c.shadowColor = '#020709ad'
  c.shadowOffsetY = 4
  c.shadowBlur = 5
  rect(304, -7, 137, 9, steel)
  rect(303, -7, 134, 1, '#bdcaca')
  if (quiet) {
    rect(414, -12, 62, 19, steel)
    rect(419, -12, 2, 19, trim)
    rect(417, -12, 55, 1, '#cad6d8')
    for (let i = 0; i < 8; i++) {
      rect(429 + 5 * i, -8, 2, 12, dark)
    }
  } else {
    rect(430, -9, 21, 13, steel)
    for (let i = 0; i < 3; i++) {
      rect(435 + 5 * i, -7, 2, 7, dark)
    }
  }
  const length = [320, 351, 338, 309, 361, 343][k]
  path(
    'M21 -7 L123 -6 L144 -14 H' + length + ' L' + (length - 17) + ' 9 L224 14 L208 21 H140 L116 13 L35 35 H19 Z',
    steel,
    !0,
  )
  path('M125 7L156 14L145 49L124 45L131 24L113 15Z', steel, !0)
  path('M175 9L205 10L200 39L174 36Z', dark, !0)
  path(k % 2 ? 'M18 -9H121L101 3H48L38 26L19 34Z' : 'M20 -11L112 -10L123 1L96 9L35 28H21Z', trim, !0)
  rect(14, -8, 9, 46, dark)
  rect(24, -6, 4, 32, '#515a5c')
  path('M48 -4H102L84 3H51Z', dark)
  path('M215 -11H' + (length - 3) + 'L' + (length - 16) + ' 3H237L222 8Z', trim)
  rect(126, -12, 78, 5, '#a9babe')
  rect(139, -6, 78, 13, dark)
  rect(145, -4, 32, 6, steel)
  rect(157, -3, 6, 4, trim)
  for (let i = 0; i < 6 + k; i++) {
    rect(244 + 8 * i, -8, 4, 8, dark)
  }
  for (let i = 0; i < 5; i++) {
    rect(179 + 5 * i, 20, 2, 13, '#5c6467')
  }
  rect(104, -17, 144, 6, dark)
  rect(139, -33, 10, 18, steel)
  rect(203, -33, 10, 18, steel)
  const h = 28 + 1.5 * k
  c.translate(0, -h)
  path('M99 -10H131L147 -6H208L228 -14H254V13H228L208 5H143L131 10H99Z', steel, !0)
  rect(99, -10, 7, 20, dark)
  rect(112, -10, 3, 20, trim)
  rect(239, -14, 4, 27, trim)
  rect(250, -13, 5, 25, dark)
  rect(166, -15, 21, 11, steel)
  rect(162, -8, 29, 17, steel)
  c.fillStyle = trim
  c.beginPath()
  c.arc(177, 0, 5, 0, 2 * Math.PI)
  c.fill()
  rect(148, -5, 58, 1, '#cedee1')
  c.restore()
}

export function arsenal(c, k, quiet) {
  const w = c.canvas.width,
    h = c.canvas.height
  const bg = c.createLinearGradient(0, 0, w, h)
  bg.addColorStop(0, '#152128')
  bg.addColorStop(0.5, '#364348')
  bg.addColorStop(1, '#0e161d')
  c.fillStyle = bg
  c.fillRect(0, 0, w, h)
  c.fillStyle = '#b8c6c910'
  for (let i = 0; i < w; i += 26) {
    c.fillRect(i, 0, 1, h)
  }
  for (let j = 0; j < h; j += 26) {
    c.fillRect(0, j, w, 1)
  }
  for (let i = 0; i < w; i += 12) {
    c.fillStyle = '#ebf9fa6b'
    c.fillRect(i, h - 1, 1, i % 60 ? -10 : -5)
  }
  c.fillStyle = paint[k]
  c.fillRect(0, 0, 4, h)
  c.font = '600 16px monospace'
  c.fillText('BW   /   0' + (k + 1), 21, 24)
  c.save()
  c.translate(0.065 * w, 0.62 * h)
  c.rotate(-0.062)
  silhouette(c, k, 0, 0, 0.875 * w, quiet)
  c.restore()
}

export function impact(c, step, x, y, scale, reduce) {
  if (!step) {
    return
  }
  const t = (performance.now() - step.at) / 1000
  if (t > 0.63) {
    return
  }
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  if (!reduce && t < 0.095 && !step.quiet) {
    const f = c.createRadialGradient(0, 70, 0, 0, 70, 190)
    f.addColorStop(0, '#fff5cba8')
    f.addColorStop(0.46, '#ffb1463c')
    f.addColorStop(1, '#e28f3700')
    c.globalAlpha = 1 - t / 0.095
    c.fillStyle = f
    c.fillRect(-210, -135, 420, 420)
  }
  c.globalAlpha = Math.min(1, Math.max(0, 4 * (0.63 - t)))
  const hue = step.head ? '#ffc652' : step.bad ? '#ff7455' : '#ebfaff'
  if (!step.miss) {
    const r = 12 + 7 * Math.min(1, 11 * t)
    for (let i = 0; i < 4; i++) {
      c.rotate(0.5 * Math.PI)
      c.beginPath()
      c.moveTo(0.53 * r, 0.53 * r)
      c.lineTo(r, r)
      c.strokeStyle = '#06090b'
      c.lineWidth = 5
      c.stroke()
      c.strokeStyle = hue
      c.lineWidth = 2.8
      c.stroke()
    }
    if (!reduce) {
      for (let j = 0; j < 18; j++) {
        const a = 2.4 * j,
          d = 18 + (42 + (j % 5) * 14) * Math.sqrt(t)
        c.fillStyle = j % 3 ? hue : '#ffe6b1'
        c.fillRect(d * Math.cos(a), d * Math.sin(a) + 55 * t * t, 2.4, 1.7)
      }
    }
  }
  const w = Math.max(122, 10 * step.label.length + 38)
  c.fillStyle = '#080f16e3'
  c.fillRect(-w / 2, -88, w, 30)
  c.fillStyle = hue
  c.fillRect(-w / 2, -88, 3, 30)
  c.font = '800 15px system-ui'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText(step.label, 0, -73)
  c.restore()
}
