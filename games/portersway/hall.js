export function hall(canvas, w, h, cx, cy, k) {
  const g = canvas.getContext('2d'),
    r = Math.min(devicePixelRatio, 1.8)
  canvas.width = w * r
  canvas.height = h * r
  g.scale(k * r, k * r)
  g.translate(cx / k, cy / k)
  let seed = 127
  const rand = () => (seed = (16807 * seed) % 2147483647) / 2147483647
  const rect = (c, x, y, a, b) => {
    g.fillStyle = c
    g.fillRect(x, y, a, b)
  }
  function grad(y, end, ...cols) {
    let v = g.createLinearGradient(0, y, 0, end)
    cols.forEach((c, i) => v.addColorStop(i / (cols.length - 1), c))
    return v
  }
  function stroke(c, t, ...pts) {
    g.beginPath()
    for (let i = 0; i < pts.length; i += 2) {
      g.lineTo(pts[i], pts[i + 1])
    }
    g.strokeStyle = c
    g.lineWidth = t
    g.stroke()
  }
  function dot(c, x, y, r) {
    g.fillStyle = c
    g.beginPath()
    g.arc(x, y, r, 0, 2 * Math.PI)
    g.fill()
  }
  const dark = '#173e42',
    sun = '#ffdf94'
  rect(grad(-10, 2, '#699d9a', '#ffdfa6', '#fff1bb', '#f6b86c'), -24, -22, 48, 44)
  for (let layer = 0; layer < 2; layer++) {
    for (let x = -18; x < 18;) {
      const y = 1.4 * layer - 3 + 1.8 * rand(),
        a = rand() + 0.5,
        c = layer ? '#ca9e76' : '#dfbc8c'
      rect(c, x, y, a, 6)
      rect(c, x + 0.1, y - 0.9 * rand(), 0.2, 2)
      for (let j = 0.09; j < a - 0.12; j += 0.28) {
        rect('#ffe5a4', x + j, y + 0.26, 0.13, 0.33)
      }
      x += a
    }
  }
  for (let x = -18; x <= 18; x += 0.94) {
    rect('#38675b52', x, -15, 0.039, 15)
  }
  for (let y = -11; y < 0; y += 1.4) {
    rect('#684f3b38', -22, y, 44, 0.05)
  }
  for (const side of [-1, 1]) {
    g.save()
    g.scale(side, 1)
    rect('#805c45', 5.13, -2.28, 17, 2.87)
    rect('#b86843', 5.18, -2.16, 17, 2.64)
    rect('#f4cf83', 5.18, -0.7, 17, 0.105)
    rect('#824f36', 5.18, 0.19, 17, 0.16)
    for (let x = 5.71; x < 20; x += 1.32) {
      rect('#f7cf8f', x - 0.052, -1.94, 1.17, 1.08)
      rect('#52716c', x, -1.89, 1.07, 0.97)
      rect('#acb596', x, -1.85, 1.07, 0.23)
      stroke('#c6c19788', 0.09, x + 0.24, -1.04, x + 0.88, -1.75)
      dot('#573e31', x, 0.56, 0.24)
    }
    g.restore()
  }
  for (let x = -11; x <= 12; x += 11) {
    g.save()
    g.translate(x, 0)
    for (let i = 0; i < 25; i++) {
      const a = (Math.PI * i) / 24
      stroke(
        '#35625b',
        0.052,
        5.36 * Math.cos(a),
        -2.4 - 5.36 * Math.sin(a),
        6.2 * Math.cos(a + 0.127),
        -2.4 - 6.2 * Math.sin(a + 0.127),
      )
    }
    for (const radius of [5.36, 5.52, 6.15, 6.33]) {
      g.beginPath()
      g.arc(0, -2.4, radius, Math.PI, 2 * Math.PI)
      g.strokeStyle = 5.36 === radius ? sun : dark
      g.lineWidth = 5.36 === radius ? 0.05 : 0.15
      g.stroke()
    }
    for (let side of [-1, 1]) {
      g.save()
      g.scale(side, 1)
      rect(dark, 4.97, -15, 0.71, 17)
      rect('#35625b', 5.06, -15, 0.21, 17)
      rect(sun, 4.99, -8, 0.055, 9)
      for (let y of [-4.85, -4.67, -4.43, -0.84, -0.72]) {
        rect(dark, 4.69, y, 1.14, 0.14)
      }
      for (let i = 0; i < 7; i++) {
        const x = 3.2 + 1.8 * rand()
        let start = -2.4 - Math.sqrt(28 - x * x),
          n = 2.4 * rand()
        stroke('#35625b', 0.023, x, start, x, start + n)
        for (let y = start; y < start + n; y += 0.13) {
          g.save()
          g.translate(x, y)
          g.rotate(2 * rand() - 1)
          g.scale(0.58, 1)
          dot(['#386348', '#779352', '#97a950'][i % 3], 0, 0.084, 0.12)
          g.restore()
        }
      }
      g.restore()
    }
    g.restore()
  }
  rect('#815735', -22, 0.28, 44, 0.12)
  for (let x = -16; x < 17; x += 0.23) {
    rect('#866649', x, 0.39, 0.04, 0.7)
  }
  rect(grad(0.75, 7, '#e9ad6b', '#91583d', '#193b40', '#08232b'), -20, 0.75, 40, 22)
  for (let x = -40; x <= 40; x += 1.6) {
    stroke('#442f2b60', 0.044, 0.25 * x, 0.75, 3 * x, 12)
  }
  for (let y = 0.8; y < 14; y *= 1.45) {
    rect('#352e235e', -22, y, 44, 0.05)
  }
  for (let i = 0; i < 130; i++) {
    rect('#ffcb732e', 2.1 + 3 * rand() - 0.02 * i, 0.85 + 0.037 * i, 2 * rand(), 0.036)
  }
  const glow = g.createRadialGradient(2, -4, 0, 2, -4, 5)
  glow.addColorStop(0, '#ffffef')
  glow.addColorStop(0.32, '#ffffc0ac')
  glow.addColorStop(1, '#ffefb000')
  rect(glow, -4, -10, 12, 12)
  for (let i = 0; i < 26; i++) {
    stroke('#ffffdd12', 0.46 * rand(), 2 + 3 * rand(), -9, 4 * rand() - 6, 3)
  }
  for (let i = 0; i < 240; i++) {
    dot('#fffcc886', 13 * rand() - 6, 10 * -rand(), 0.013 + 0.035 * rand())
  }
  for (let x of [-3.14, 3.14]) {
    stroke(dark, 0.05, x, -12, x, -5.85)
    dot(dark, x, -5.82, 0.12)
    rect(dark, x - 0.17, -5.69, 0.34, 0.45)
    dot('#ffce5c', x, -5.4, 0.155)
    dot('#fffee3', x, -5.4, 0.09)
  }
  g.save()
  const room = cy / k
  if (room < 6.52) {
    g.translate(-6.4, 2.58)
  } else if (room < 7.12) {
    g.translate(0, -5.45)
    g.scale(0.72, 0.72)
    g.translate(0, 5.32)
  }
  stroke(dark, 0.078, 0, -13, 0, -6.81)
  for (let [i, c] of [dark, sun, '#703d26', '#ffebbc'].entries()) {
    dot(c, 0, -6.12, 0.84 - 0.065 * i)
  }
  for (let i = 0; i < 12; i++) {
    g.save()
    g.translate(0, -6.12)
    g.rotate((Math.PI * i) / 6)
    rect(dark, -0.025, -0.58, 0.05, 0.106)
    g.restore()
  }
  stroke(dark, 0.071, -0.19, -6.44, 0, -6.12, 0.39, -6.32)
  g.restore()
  rect(grad(-12, -5, '#083039', '#163a4155', '#163a4100'), -22, -24, 44, 19)
  g.save()
  g.translate(0, 1.74)
  g.scale(1, 0.105)
  const shadow = g.createRadialGradient(0, 0, 0, 0, 0, 5.5)
  shadow.addColorStop(0, '#161519e3')
  shadow.addColorStop(0.72, '#211713ba')
  shadow.addColorStop(1, '#40271600')
  dot(shadow, 0, 0, 5.5)
  g.restore()
  for (let i = 0; i < 20000; i++) {
    rect(i % 2 ? '#fff9bc12' : '#0c252812', 24 * rand() - 12, 26 * rand() - 13, 0.024, 0.024)
  }
}
