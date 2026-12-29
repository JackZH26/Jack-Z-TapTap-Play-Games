export function alley(canvas, w, h, d) {
  canvas.width = w * d
  canvas.height = h * d
  const c = canvas.getContext('2d')
  c.scale(d, d)
  let seed = 815
  const rand = () => (seed = (16807 * seed) % 2147483647) / 2147483647
  const rect = (x, y, a, b, col) => {
    c.fillStyle = col
    c.fillRect(x, y, a, b)
  }
  function poly(col, ...p) {
    c.beginPath()
    for (let i = 0; i < p.length; i += 2) {
      c.lineTo(p[i], p[i + 1])
    }
    c.closePath()
    c.fillStyle = col
    c.fill()
  }
  function line(col, b, ...p) {
    c.beginPath()
    for (let i = 0; i < p.length; i += 2) {
      c.lineTo(p[i], p[i + 1])
    }
    c.lineWidth = b
    c.strokeStyle = col
    c.stroke()
  }
  function glow(x, y, r, col) {
    let g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, col)
    g.addColorStop(1, '#ffc58300')
    rect(x - r, y - r, 2 * r, 2 * r, g)
  }
  const grad = c.createLinearGradient(0, 0, 0, h)
  ;['#142346', '#3c5992', '#899bc6', '#ffbcad', '#ffe2aa', '#394068', '#142036'].forEach((v, i) =>
    grad.addColorStop([0, 0.22, 0.43, 0.62, 0.735, 0.77, 1][i], v),
  )
  rect(0, 0, w, h, grad)
  const u = Math.min(w / 400, h / 620),
    horizon = 0.75 * h
  c.translate(w / 2, horizon)
  for (let j = 0; j < 26; j++) {
    let x = (rand() - 0.5) * w,
      y = -(0.05 + 0.66 * rand()) * h
    for (let k = 0; k < 32; k++) {
      c.beginPath()
      c.ellipse(x + 140 * (rand() - 0.5) * u, y + 11 * rand() * u, 50 * rand() * u, 7 * rand() * u, -0.08, 0, 7)
      c.fillStyle = j % 2 ? '#fff3d419' : '#ffbcad13'
      c.fill()
    }
  }
  for (let i = 0; i < 90; i++) {
    let x = (rand() - 0.5) * w,
      y = 45 * rand() * u
    rect(x, -y, 21 * u, y, '#85708d')
    rect(x, -y - 9 * u, u, 12 * u, '#85708d')
    rect(x + 4 * u, 0.6 * -y, 4 * u, 2 * u, '#ffe4ae')
  }
  glow(0, -24 * u, 86 * u, '#ffc384ee')
  for (let side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    poly('#292b47', 0, 0, w, 0, w, h, 1.9 * h, h)
    for (let i = 0; i < 11; i++) {
      let z = 17 * 1.4 ** i * u,
        x = 0.82 * z,
        y = 0.21 * z,
        r = z * (0.79 + 0.44 * rand())
      let wall = ['#796680', '#625270', '#444362', '#353653', '#242846', '#192039'][Math.min(5, i)]
      poly(wall, x, y, x, -r, x + z, 1.55 * -r, x + z, 2 * y)
      poly('#121b32', x - 0.1 * z, -r, x + 0.48 * z, 1.53 * -r, x + z, 1.45 * -r, x + z, 1.18 * -r)
      line('#ab8294', 1, x - 0.1 * z, -r, x + 0.48 * z, 1.53 * -r)
      for (let j = 0; j < 7; j++) {
        let X = x + z * j * 0.062
        rect(X, -r, 0.008 * z, r + y, '#12182e77')
        if (j > 0 && j < 6) {
          let lit = rand() > 0.26
          rect(X, 0.78 * -r, 0.055 * z, 0.21 * r, lit ? '#ffbf76' : '#303552')
          rect(X, 0.67 * -r, 0.055 * z, 0.018 * r, '#423049')
          lit && glow(X, 0.68 * -r, 0.19 * z, '#ff924942')
        }
        j % 2 && rect(X, 0.28 * -r, 0.052 * z, 0.39 * r, '#0f192e')
      }
      poly('#101b33', x - 0.08 * z, 0.38 * -r, x + 0.54 * z, 0.51 * -r, x + 0.59 * z, 0.42 * -r, x, 0.31 * -r)
      line('#875b6c', 1, x, 0.31 * -r, x + 0.55 * z, 0.42 * -r)
      line('#10182b', 0.043 * z, x, y, x, 1.35 * -r)
      line('#131b34', 0.025 * z, x - 0.15 * z, 1.22 * -r, x + 0.14 * z, 1.22 * -r)
      for (let a = -1; a <= 1; a += 2) {
        rect(x + z * a * 0.1, 1.29 * -r, 0.024 * z, 0.07 * z, '#1e223a')
        c.beginPath()
        c.moveTo(x + z * a * 0.1, 1.29 * -r)
        c.quadraticCurveTo(0.7 * x, 0.51 * -r, 0.4 * x, 0.55 * -r)
        c.strokeStyle = '#1b2841'
        c.lineWidth = Math.max(0.5, 0.006 * z)
        c.stroke()
      }
      rect(x - 0.038 * z, 0.33 * -r, 0.075 * z, 0.12 * z, '#ffe296')
      glow(x, 0.28 * -r, 0.32 * z, '#ff8e37b0')
      for (let j = 0; j < 82; j++) {
        const q = rand(),
          Y = y + q * z * 0.68,
          X = x + (rand() - 0.5) * z * 0.32
        rect(X, Y, rand() * z * 0.13, 2 * rand() + 0.3, 'rgba(255,164,91,' + rand() * (1 - q) * 0.68 + ')')
      }
      if (rand() > 0.44) {
        for (let j = 0; j < 150; j++) {
          let a = 7 * rand(),
            b = rand() ** 0.5 * z * 0.31
          c.fillStyle = ['#17243c', '#1b3244', '#244454', '#47706b'][j % 4]
          c.beginPath()
          c.ellipse(x + 0.34 * z + Math.cos(a) * b, 0.94 * -r + Math.sin(a) * b, 0.042 * z, 0.022 * z, a, 0, 7)
          c.fill()
        }
      }
    }
    c.restore()
  }
  for (let i = 0; i < 3200; i++) {
    let y = rand() * h * 0.25,
      x = (rand() - 0.5) * w
    rect(
      x,
      y,
      u * rand() * 15,
      0.3 + 1.4 * rand(),
      Math.abs(x) < (9 * u + 0.22 * y) * rand() ? '#ffce8b99' : rand() > 0.5 ? '#a7abf02a' : '#09132d4d',
    )
  }
  for (let i = 0; i < 9000; i++) {
    rect(rand() * w - w / 2, rand() * h - horizon, 1, 1, '#fff5cd17')
  }
}
