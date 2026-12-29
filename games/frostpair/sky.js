export function fjord(c, w, h, season) {
  let seed = 187
  const rnd = () => (seed = (16807 * seed) % 2147483647) / 2147483647
  const p = [
      ['#0b1644', '#296298', '#59efcf', '#174974', '#061936'],
      ['#2c1754', '#935c9d', '#ffb096', '#5b4e8c', '#151237'],
      ['#10234a', '#187b99', '#ffe7b0', '#2c7290', '#12284c'],
    ][season % 3],
    sea = 0.42 * h
  const grad = c.createLinearGradient(0, 0, 0, h)
  ;[0, 0.22, 0.41, 0.45, 1].forEach((v, i) => grad.addColorStop(v, p[i]))
  c.fillStyle = grad
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < (w * h) / 2400; i++) {
    c.fillStyle = 'rgba(243,253,255,' + (0.24 + 0.7 * rnd()) + ')'
    c.beginPath()
    c.arc(w * rnd(), sea * rnd(), 0.25 + rnd(), 0, 7)
    c.fill()
  }
  c.globalCompositeOperation = 'screen'
  for (let j = 0; j < 2; j++) {
    for (let x = 0; x < w; x += 2) {
      const f = x / w,
        y = sea * (0.46 + 0.19 * Math.sin(6 * f + 1.3 * j) + 0.085 * Math.cos(11 * f) + 0.085 * j)
      const g = c.createLinearGradient(x, y - h * (0.08 + 0.09 * rnd()), x, y)
      g.addColorStop(0, '#67dfdf00')
      g.addColorStop(0.88, j ? '#48edce42' : '#6effae69')
      g.addColorStop(1, '#69ffd800')
      c.fillStyle = g
      c.fillRect(x, 0, 2, y)
    }
  }
  c.globalCompositeOperation = 'source-over'
  function poly(col, ...v) {
    c.fillStyle = col
    c.beginPath()
    for (let i = 0; i < v.length; i += 2) {
      c.lineTo(v[i], v[i + 1])
    }
    c.closePath()
    c.fill()
  }
  const unit = Math.min(w, h)
  for (let i = 0; i < 3; i++) {
    const r = unit * (0.27 - 0.052 * i)
    for (let x = -r; x < w + r; x += 0.6 * r) {
      const top = sea - r * (0.62 + 0.59 * rnd()),
        l = x - r,
        b = x + r
      poly(['#5186af', '#2d5a89', '#19395f'][i], l, sea, x, top, b, sea)
      poly(
        ['#add9ea', '#719bbb', '#3f668d'][i],
        l,
        sea,
        x,
        top,
        x - 0.09 * r,
        top + 0.29 * r,
        x + 0.14 * r,
        top + 0.39 * r,
        x - 0.23 * r,
        top + 0.48 * r,
      )
    }
  }
  for (let x = -5; x < w; x += 4 + 6 * rnd()) {
    const s = unit * (0.018 + 0.11 * rnd() * (0.2 + 1.72 * Math.abs(x / w - 0.5)))
    poly('#102947', x - 0.26 * s, sea, x, sea - s, x + 0.26 * s, sea)
    c.fillStyle = '#81cbea99'
    c.fillRect(x, sea, 0.45 * s, 1)
  }
  for (let j = 0; j < (w * h) / 720; j++) {
    c.fillStyle = rnd() > 0.5 ? '#93edff22' : '#040e3128'
    c.fillRect(rnd() * w, sea + rnd() * h * 0.58, unit * rnd() * 0.09, 1 + rnd())
  }
  for (let j = 0; j < 27; j++) {
    const x = rnd() * w,
      y = sea + rnd() * h * 0.65,
      r = (0.01 + 0.05 * rnd()) * unit
    poly('#397399', x - r, y, x, y - 0.36 * r, x + r, y, x + 0.32 * r, y + 0.5 * r, x - 0.64 * r, y + 0.27 * r)
    poly('#92cce2', x - r, y, x, y - 0.36 * r, x + r, y, x + 0.28 * r, y + 0.18 * r)
  }
}
