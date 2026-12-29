const tau = 2 * Math.PI

const gold = '#f8d38d',
  ice = '#74fffc'

export const arrows = {
  U: [0, -245],
  D: [0, 245],
  L: [-245, 0],
  R: [245, 0],
}

function ctx(id, n) {
  const el = document.getElementById(id)
  el.width = el.height = n
  const c = el.getContext('2d')
  c.setTransform(n / 600, 0, 0, n / 600, n / 2, n / 2)
  return c
}

function circle(c, r, fill, line, w = 1) {
  c.beginPath()
  c.arc(0, 0, r, 0, tau)
  if (fill) {
    c.fillStyle = fill
    c.fill()
  }
  if (line) {
    c.lineWidth = w
    c.strokeStyle = line
    c.stroke()
  }
}

function grad(c, ...colors) {
  const g = c.createLinearGradient(-160, -230, 170, 230)
  colors.forEach((x, i) => g.addColorStop(i / (colors.length - 1), x))
  return g
}

function star(c, r, col) {
  c.beginPath()
  for (let j = 0; j < 8; j++) {
    const a = (j * tau) / 8,
      s = j % 2 ? 0.22 * r : r
    c.lineTo(s * Math.cos(a), s * Math.sin(a))
  }
  c.closePath()
  c.fillStyle = col
  c.fill()
}

export function sky() {
  const el = document.getElementById('dust'),
    c = el.getContext('2d')
  const w = (el.width = innerWidth),
    h = (el.height = innerHeight)
  let seed = 345
  const rand = () => (seed = (16807 * seed) % 2147483647) / 2147483647
  for (let j = 0; j < (w * h) / 660; j++) {
    c.save()
    c.translate(rand() * w, rand() * h)
    c.globalAlpha = 0.7 * rand() + 0.15
    j % 23 ? circle(c, 1.1 * rand(), '#a2dfff') : star(c, 5 * rand() + 2, '#ffe9b0')
    c.restore()
  }
  for (const sign of [-1, 1]) {
    c.save()
    c.translate(w * (0.5 + 0.43 * sign), h * (0.5 + 0.39 * sign))
    c.rotate(-0.6)
    c.scale(1, 0.45)
    for (let i = 0; i < 6; i++) {
      circle(c, w * (0.32 + 0.012 * i), null, '#9ecbea20')
    }
    c.restore()
  }
}

let base, fx

export function scale(n) {
  base = ctx('plate', n)
  fx = ctx('glow', n)
}

export function plate(target, occupied, left, budget, hint) {
  const c = base
  c.clearRect(-300, -300, 600, 600)
  const brass = grad(c, '#995331', '#fff0af', '#966032', '#543021', '#ffd581', '#a86238', '#fff1b5')
  c.save()
  c.shadowBlur = 18
  c.shadowColor = '#000a'
  c.shadowOffsetY = 9
  circle(c, 276, '#080f22', brass, 6)
  c.restore()
  circle(c, 269, grad(c, '#275076', '#101934', '#071225', '#244461'), brass, 2)
  circle(c, 260, null, '#ffe59950')
  circle(c, 227, null, brass, 2)
  circle(c, 218, grad(c, '#020e23', '#10335a', '#08213e', '#091126'), brass, 5)
  for (let j = 0; j < 120; j++) {
    c.rotate(tau / 120)
    c.fillStyle = j % 5 ? '#f8db9066' : gold
    c.fillRect(-1, -258, 2, j % 5 ? 7 : 17)
    if (j % 15 === 0) {
      c.save()
      c.translate(0, -243)
      star(c, 11, gold)
      c.restore()
    }
  }
  for (let j = 0; j < 12; j++) {
    c.rotate(tau / 12)
    c.save()
    c.translate(0, -118)
    circle(c, 89, null, '#78cfe025', 1)
    c.restore()
    c.save()
    c.translate(0, -196)
    star(c, 8, '#a0dae49c')
    c.restore()
  }
  for (let i = 0; i < 4; i++) {
    c.save()
    c.rotate((i * tau) / 4 + tau / 8)
    c.translate(0, -208)
    for (let j = -4; j <= 4; j++) {
      c.save()
      c.rotate(0.25 * j)
      c.beginPath()
      c.moveTo(0, 0)
      c.quadraticCurveTo(-10, -18, 0, 3 * Math.abs(j) - 38)
      c.quadraticCurveTo(10, -18, 0, 0)
      c.fillStyle = j % 2 ? '#1f475b' : '#285870'
      c.fill()
      c.strokeStyle = '#e3bb7b'
      c.lineWidth = 1.2
      c.stroke()
      c.restore()
    }
    circle(c, 9, '#0f4a61', gold, 2)
    star(c, 7, ice)
    c.restore()
  }
  for (let j = 0; j < 9; j++) {
    const x = 100 * ((j % 3) - 1),
      y = 100 * (1 - Math.floor(j / 3))
    c.save()
    c.translate(x, y)
    const on = (target >> j) & 1,
      hit = (occupied >> j) & 1
    if (on) {
      c.shadowColor = hit ? '#ffb032' : '#08fffe'
      c.shadowBlur = 12
      circle(c, 46, hit ? '#71422e' : '#004356', hit ? gold : ice, hit ? 3 : 5)
      c.shadowBlur = 0
      circle(c, 36, '#071933', hit ? gold : '#45cbd8', 2)
      star(c, 23, ice)
      star(c, 11, '#fff')
    } else {
      circle(c, 5, '#224567', '#6096b3', 1.5)
    }
    c.restore()
  }
  for (const [dir, [x, y]] of Object.entries(arrows)) {
    c.save()
    c.translate(x, y)
    c.rotate(Math.atan2(y, x))
    const lit = hint === dir
    if (lit) {
      c.shadowBlur = 20
      c.shadowColor = ice
    }
    circle(c, 40, lit ? ice : '#09203c', lit ? 'white' : gold, 3)
    c.shadowBlur = 0
    circle(c, 34, null, '#baab78aa')
    c.beginPath()
    c.moveTo(-6, -15)
    c.lineTo(10, 0)
    c.lineTo(-6, 15)
    c.strokeStyle = lit ? '#032435' : gold
    c.lineWidth = 7
    c.lineJoin = 'round'
    c.lineCap = 'round'
    c.stroke()
    c.restore()
  }
  for (let i = 0; i < budget; i++) {
    c.save()
    c.rotate(0.097 * (i - (budget - 1) / 2) + 0.75)
    c.translate(0, -292)
    c.rotate(Math.PI / 4)
    c.fillStyle = i < left ? (left <= 2 ? '#ff655f' : gold) : '#16243c'
    c.fillRect(-6, -6, 12, 12)
    c.strokeStyle = gold
    c.lineWidth = 1
    c.strokeRect(-6, -6, 12, 12)
    c.restore()
  }
}

export function glints(points, target, phase, burst) {
  const c = fx
  c.clearRect(-300, -300, 600, 600)
  if (phase < 0) {
    return
  }
  const cells = new Map(),
    counts = new Map()
  for (const [x, y, z] of points) {
    const key = 4 + x + 3 * y
    counts.set(key, (counts.get(key) || 0) + 1)
    ;(cells.get(key)?.[2] ?? -3) < z && cells.set(key, [x, y, z])
  }
  for (const [key, [x, y, z]] of cells) {
    c.save()
    c.translate(100 * x, 100 * -y)
    const glow = 0.5 * (1 + Math.sin(3 * phase + key))
    if ((target >> key) & 1) {
      c.shadowColor = '#fff397'
      c.shadowBlur = 6
      star(c, 6 + 8 * glow, '#fffadc')
    }
    if (counts.get(key) > 1) {
      c.save()
      c.translate(29, 23)
      circle(c, 16, '#130e29', gold, 2)
      c.fillStyle = gold
      c.textAlign = 'center'
      c.font = 'bold 23px sans-serif'
      c.fillText(counts.get(key), 0, 8)
      c.restore()
    }
    c.translate(-17 - 2 * z, -19 - 3 * z)
    star(c, 4 + 6 * glow, 'white')
    c.restore()
  }
  if (burst > 0) {
    c.save()
    c.globalAlpha = 1 - burst
    for (let j = 0; j < 32; j++) {
      c.rotate(tau / 32)
      c.save()
      c.translate(0, 130 + burst * (100 + (j % 4) * 20))
      star(c, 6 + (j % 5) * 2, j % 2 ? gold : ice)
      c.restore()
    }
    c.restore()
  }
}
