export function landscape(canvas, w, h, cx, cy, k, stage) {
  const d = Math.min(2, devicePixelRatio, 1800 / Math.max(w, h))
  canvas.width = w * d
  canvas.height = h * d
  const c = canvas.getContext('2d')
  c.scale(d, d)
  let seed = 96
  const rand = () => (seed = (16807 * seed) % 2147483647) / 2147483647
  function wash(y, b, a, z) {
    const g = c.createLinearGradient(0, y, 0, b)
    g.addColorStop(0, a)
    g.addColorStop(1, z)
    return g
  }
  function oval(x, y, a, b, color) {
    c.fillStyle = color
    c.beginPath()
    c.ellipse(x, y, a, b, 0, 0, 7)
    c.fill()
  }
  const phase = Math.floor(stage / 2)
  c.fillStyle = wash(
    0,
    cy,
    ['#65b6cb', '#f59580', '#675896', '#142452'][phase],
    ['#ffdfa8', '#ffe290', '#ffc297', '#94ccda'][phase],
  )
  c.fillRect(0, 0, w, h)
  let sunX = cx - 2.72 * k,
    sunY = Math.max(k, cy - 4.37 * k)
  for (let i = 9; i >= 0; i--) {
    oval(sunX, sunY, k * (0.83 + 0.16 * i), k * (0.83 + 0.16 * i), i ? '#ffebac20' : '#fff7d5')
  }
  if (phase > 1) {
    for (let i = 0; i < 98; i++) {
      oval(rand() * w, rand() * cy, 0.017 * k, 0.018 * k, '#fffbd9')
    }
  }
  for (let i = 0; i < 50; i++) {
    oval(rand() * w, rand() * h * 0.5, k * rand() * 1.9, k * rand() * 0.054, '#fff6d779')
  }
  function pine(x, y, s, color) {
    c.fillStyle = color
    c.beginPath()
    c.moveTo(x, y - s)
    for (let i = 1; i <= 5; i++) {
      c.lineTo(x + s * i * 0.049, y - s + i * s * 0.19)
      c.lineTo(x + s * i * 0.021, y - s + i * s * 0.173)
    }
    c.lineTo(x, y)
    for (let i = 5; i >= 1; i--) {
      c.lineTo(x - s * i * 0.052, y - s + i * s * 0.19)
      c.lineTo(x - s * (i - 1) * 0.021, y - s + (i - 1) * s * 0.19)
    }
    c.fill()
  }
  ;['#afadb2', '#798fa4', '#43788b', '#255369', '#12394e'].forEach((color, i) => {
    let base = cy + k * (2 * i - 2.35),
      points = []
    const height = (x) =>
      base -
      k * (Math.sin((x / k) * 1.6 + i) + 0.62 * Math.cos((x / k) * 2.7 + i)) * 0.66 -
      Math.min(2.1 * k, 0.46 * Math.abs(x - cx))
    for (let x = 0; x < w + 4; x += 3) {
      let y = height(x) + rand() * k * 0.13
      points.push([x, y])
      i > 0 && pine(x, y + 3, (0.1 + 0.094 * rand() * i * i) * k, color)
    }
    c.beginPath()
    c.moveTo(0, h)
    points.forEach(([x, y]) => c.lineTo(x, y))
    c.lineTo(w, h)
    c.fillStyle = wash(base - 1.4 * k, base + 1.6 * k, color, 4 === i ? '#0a2537' : '#d5eadb')
    c.fill()
    if (i < 4) {
      for (let j = 0; j < 26; j++) {
        oval(rand() * w, base + rand() * k, k * (1 + rand()), k * rand() * 0.24, '#fcf4db33')
      }
    }
  })
  if (phase > 0) {
    c.fillStyle = ['', '#b51a2119', '#633d8a42', '#14286276'][phase]
    c.fillRect(0, 0, w, h)
  }
  if (phase < 3) {
    for (let i = 0; i < 9; i++) {
      const x = cx + (rand() - 0.5) * w,
        y = cy - (3 + 1.26 * rand()) * k
      const r = k * (0.05 + 0.073 * rand())
      c.strokeStyle = '#4f4859'
      c.lineWidth = 0.027 * k
      c.beginPath()
      c.moveTo(x - r, y - 0.4 * r)
      c.quadraticCurveTo(x - 0.37 * r, y - 0.4 * r, x, y)
      c.quadraticCurveTo(x + 0.5 * r, y - 0.75 * r, x + r, y - 0.65 * r)
      c.stroke()
    }
  }
  for (let side of [-1, 1]) {
    const x = side < 0 ? 0 : w
    for (let j = 0; j < 4; j++) {
      c.strokeStyle = '#412638'
      c.lineWidth = 0.09 * k
      c.beginPath()
      c.moveTo(x, h + 0.15 * k)
      c.quadraticCurveTo(
        x - side * k * (0.2 + 0.3 * j),
        h - 1.4 * k,
        x - side * k * (1.41 + 0.25 * j),
        h - k * (1.55 + 0.25 * j),
      )
      c.stroke()
    }
    for (let i = 0; i < 48; i++) {
      let dx = rand() * Math.min(2.6 * k, 0.24 * w)
      let y = h - 0.98 * dx - rand() * k * 1.24
      if (i < 6) {
        dx = 0.05 * k * i
        y = h - 0.2 * k
      }
      for (let j = 0; j < 23; j++) {
        oval(
          x - side * dx + rand() * k * 0.47,
          y + rand() * k * 0.52,
          0.145 * k,
          0.105 * k,
          [
            ['#9f373c', '#d65039', '#ef713e', '#ffaf50'],
            ['#9e2449', '#ce374a', '#f76a5c', '#ffb14c'],
            ['#642855', '#a53678', '#ed6b92', '#ffc0be'],
            ['#144258', '#236779', '#479498', '#96d9ba'],
          ][phase][j % 4],
        )
      }
    }
  }
}
