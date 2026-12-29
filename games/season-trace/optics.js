const tau = 2 * Math.PI

export function reticle(c, x, y, r, z, locked) {
  const t = Math.min(1, Math.max(0, (z - 1.04) / 0.83))
  const a = t * t * (3 - 2 * t)
  c.save()
  c.translate(x, y)
  if (a > 0) {
    const radius = r * (1.46 - 0.32 * a)
    const shade = c.createRadialGradient(0, 0, 0, 0, 0, 2.12 * radius)
    for (const [d, alpha] of [
      [0, 0],
      [0.29, 0],
      [0.37, 0.034],
      [0.43, 0.122],
      [0.49, 0.31],
      [0.56, 0.54],
      [0.68, 0.7],
      [0.83, 0.76],
      [1, 0.84],
    ]) {
      shade.addColorStop(d, 'rgba(0,0,0,' + a * alpha + ')')
    }
    c.fillStyle = shade
    c.fillRect(-x, -y, innerWidth, innerHeight)
    c.globalAlpha = a
    for (let j = 0; j < 4; j++) {
      c.rotate(tau / 4)
      const reach = 1.29 * radius
      const line = c.createLinearGradient(0, 0, reach, 0)
      for (const [p, col] of [
        [0, '#090807ec'],
        [0.66, '#050607d8'],
        [1, '#05060800'],
      ]) {
        line.addColorStop(p, col)
      }
      c.fillStyle = line
      c.fillRect(7, -0.58, reach - 7, 1.16)
      c.fillRect(0.57 * radius, -1.52, reach - 0.57 * radius, 3.04)
      for (let i = 1; i <= 4; i++) {
        const h = 3 === i ? 4 : 2.25
        c.fillRect(radius * (0.087 + 0.09 * i), -h, 1, 2 * h)
      }
    }
    c.globalAlpha = 1
  }
  c.lineCap = 'round'
  if (a < 1) {
    c.globalAlpha = 1 - a
    for (let j = 0; j < 4; j++) {
      c.rotate(tau / 4)
      c.beginPath()
      c.arc(0, 0, 12, -0.54, 0.54)
      c.moveTo(14, 0)
      c.lineTo(22, 0)
      c.lineWidth = 3.4
      c.strokeStyle = '#090f17'
      c.stroke()
      c.lineWidth = 1.55
      c.strokeStyle = locked ? '#ffc455' : '#fffaef'
      c.stroke()
    }
    c.globalAlpha = 1
  }
  c.beginPath()
  c.arc(0, 0, 1.9, 0, tau)
  c.fillStyle = locked ? '#ff6928' : '#fff5da'
  c.strokeStyle = '#090f17'
  c.lineWidth = 2
  c.stroke()
  c.fill()
  c.restore()
}
