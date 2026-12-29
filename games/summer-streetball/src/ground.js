export const base = new URL('../assets/summer/', import.meta.url).href

export const ink = '#132443',
  milk = '#fff4cf',
  sun = '#ffcf41'

export function path(c, d, col, width = 6, fill = !1) {
  const p = new Path2D(d)
  if (fill) {
    c.fillStyle = col
    c.fill(p)
  } else {
    c.strokeStyle = col
    c.lineWidth = width
    c.stroke(p)
  }
}

export function ground(c, detail = !0) {
  c.save()
  c.scale(c.canvas.width / 1500, c.canvas.height / 2200)
  let seed = 24675
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const fill = (color, x, y, w, h) => {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  const disc = (x, y, r, col) => {
    c.beginPath()
    c.arc(x, y, r, 0, 2 * Math.PI)
    c.fillStyle = col
    c.fill()
  }
  const clay = c.createLinearGradient(0, 220, 1500, 1200)
  clay.addColorStop(0, '#ff8651')
  clay.addColorStop(0.51, '#e5643c')
  clay.addColorStop(1, '#c04834')
  fill(clay, 0, 0, 1500, 2200)
  c.translate(750, 1100)
  for (const end of [-1, 1]) {
    c.save()
    c.rotate(end > 0 ? Math.PI : 0)
    c.translate(0, -955)
    const blue = c.createLinearGradient(-250, 0, 250, 230)
    blue.addColorStop(0, '#077c89')
    blue.addColorStop(1, '#159ba6')
    fill(blue, -245, -145, 490, 580)
    path(c, 'M-660 -145V141.5 A675 675 0 0 0 660 141.5V-145', milk, 6)
    path(
      c,
      'M-245 -145V435H245V-145 M-125 -30V0A125 125 0 0 0 125 0V-30 M-180 435A180 180 0 0 0 180 435',
      milk,
      6,
    )
    c.setLineDash([22, 18])
    path(c, 'M-180 435A180 180 0 0 1 180 435', milk, 5)
    c.setLineDash([])
    for (const k of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        fill(milk, 245 * k, 76 + 93 * i, 18 * k, 6)
      }
    }
    c.restore()
  }
  fill(milk, -750, -3, 1500, 6)
  c.strokeStyle = milk
  c.lineWidth = 14
  c.strokeRect(-750, -1100, 1500, 2200)
  c.rotate(-Math.PI / 2)
  disc(0, 0, 195, milk)
  disc(0, 0, 189, '#077a8a')
  disc(10, -33, 98, '#ffbd38')
  path(
    c,
    'M-157 41 Q-80 40 -18 -27 Q51 -103 137 -47 Q34 -53 34 2 Q35 53 149 45 Q21 125 -40 67 Q-94 20 -157 41',
    '#0c526e',
    0,
    !0,
  )
  path(
    c,
    'M-152 28 Q-89 26 -34 -26 Q57 -115 133 -48 Q51 -70 27 -11 Q53 -34 88 -15 Q29 -4 56 27 Q74 49 146 44 Q68 72 4 45 Q-59 8 -152 28',
    milk,
    0,
    !0,
  )
  path(c, 'M-128 62Q-70 34 -7 71 Q47 101 116 77Q57 120 -12 92 Q-83 56 -128 62', '#45dbcd', 0, !0)
  for (let i = 0; i < 8; i++) {
    disc(12 * i - 110, -22 - 59 * rand(), 3 + 6 * rand(), milk)
  }
  if (!detail) {
    c.restore()
    return
  }
  for (let i = 0; i < 3200; i++) {
    const x = 2200 * rand() - 1100,
      y = 1500 * rand() - 750
    disc(x, y, 38 * rand(), rand() < 0.48 ? '#ffeac60a' : '#4a183008')
  }
  for (let i = 0; i < 35000; i++) {
    fill(i % 2 ? '#4c1f3021' : '#fff4ce2d', 2200 * rand() - 1100, 1500 * rand() - 750, 4 * rand() + 1, 3 * rand())
  }
  for (let i = 0; i < 420; i++) {
    c.save()
    c.translate(2200 * rand() - 1100, 1500 * rand() - 750)
    c.rotate(rand() * Math.PI)
    fill('#ffdfb733', 0, 0, 24 * rand(), 1.1)
    c.restore()
  }
  const glow = c.createRadialGradient(-525, -310, 50, -525, -310, 640)
  glow.addColorStop(0, '#ffc05d65')
  glow.addColorStop(1, '#ffb44700')
  fill(glow, -1100, -750, 2200, 1500)
  for (const [x, y, r] of [
    [970, 520, 260],
    [-1060, -525, 165],
    [-810, 800, 162],
    [690, -819, 132],
  ]) {
    c.save()
    c.translate(x, y)
    c.beginPath()
    for (let i = 0; i < 51; i++) {
      const a = 6.283 * rand(),
        d = Math.sqrt(rand()) * r
      const dx = Math.cos(a) * d,
        dy = Math.sin(a) * d
      for (let k = 0; k < 14; k++) {
        const lx = dx + 114 * rand() - 57,
          ly = dy + 98 * rand() - 49
        c.moveTo(lx, ly)
        c.ellipse(lx, ly, 32 * rand() + 8, 20 * rand() + 8, 3 * rand(), 0, 2 * Math.PI)
      }
    }
    c.fillStyle = '#291c4c42'
    c.fill()
    c.restore()
  }
  c.restore()
}
