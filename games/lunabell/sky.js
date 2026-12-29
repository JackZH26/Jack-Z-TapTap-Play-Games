export function scenery(c, x, y, k, i) {
  const w = innerWidth,
    h = innerHeight,
    r = Math.min(2, 1700 / Math.max(w, h), devicePixelRatio)
  c.width = w * r
  c.height = h * r
  const a = c.getContext('2d')
  a.scale(r, r)
  let seed = 309 + i,
    rand = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296
  const grad = (y, z, ...colors) => {
    const g = a.createLinearGradient(0, y, 0, z)
    colors.forEach((s, n) => g.addColorStop(n / (colors.length - 1), s))
    return g
  }
  function orb(x, y, r, color) {
    a.fillStyle = color
    a.beginPath()
    a.arc(x, y, r, 0, 7)
    a.fill()
  }
  function poly(col, ...p) {
    a.fillStyle = col
    a.beginPath()
    p.forEach(([x, y]) => a.lineTo(x, y))
    a.fill()
  }
  const dusk = i % 3 === 2
  a.fillStyle = grad(
    0,
    y + 4 * k,
    '#050f28',
    dusk ? '#392354' : '#132f59',
    dusk ? '#b55482' : '#227f9f',
    dusk ? '#ffb46d' : '#b7ffea',
  )
  a.fillRect(0, 0, w, h)
  for (let j = 0; j < (w * h) / 1400; j++) {
    let u = rand() * w,
      v = rand() * h,
      b = rand()
    orb(u, v, 1.15 * b, '#eeffff98')
    b > 0.974 &&
      poly(
        '#dcffff',
        [u - 4, v],
        [u - 0.6, v - 0.6],
        [u, v - 6],
        [u + 0.6, v - 0.6],
        [u + 4, v],
        [u + 0.6, v + 0.6],
        [u, v + 6],
        [u - 0.6, v + 0.6],
      )
  }
  a.save()
  a.translate(x + k * (i % 2 ? -3 : 3), y - 2.3 * k)
  a.rotate(-0.35)
  a.scale(k, k)
  function rings(start) {
    for (let j of [2.1, 2.23, 2.31, 2.36, 2.52, 2.68, 2.7, 2.88, 3.35]) {
      a.beginPath()
      a.ellipse(0, 0, j, 0.205 * j, 0, start, start + Math.PI)
      a.lineWidth = 2.52 === j ? 0.117 : 0.026
      a.strokeStyle = '#ffe3ae90'
      a.stroke()
    }
  }
  rings(Math.PI)
  let g = a.createRadialGradient(0.81, -0.98, 0.12, 0.33, -0.42, 2.02)
  ;['#fff9d7', '#ffd1a7', '#e48a90', '#774e86', '#23466a'].forEach((c, n) => g.addColorStop(n / 4, c))
  orb(0, 0, 1.57, g)
  a.save()
  a.clip()
  for (let j = 0; j < 90; j++) {
    const v = 3 * rand() - 1.5
    a.beginPath()
    a.moveTo(-2, v)
    a.quadraticCurveTo(0.1, v + 0.7, 2, v - 0.09)
    a.strokeStyle = j % 2 ? '#fff6c412' : '#7d336311'
    a.lineWidth = 0.085 * rand()
    a.stroke()
  }
  a.restore()
  rings(0)
  orb(-2.66, -1.54, 0.124, '#ffc693')
  a.restore()
  for (let j = 0; j < 4; j++) {
    const base = y + k * (2.32 + 0.92 * j)
    a.fillStyle = grad(base - k, base + 2 * k, ['#5698ac', '#29658a', '#173859', '#091934'][j], '#09172e')
    a.fillRect(0, base, w, h)
    for (let u = -2 * k; u < w + k;) {
      const dx = k * (1.58 * rand() + 0.27),
        v = base - k * (0.5 + 2.8 * rand()) * Math.min(1, 0.43 + Math.abs(u - x) / w)
      const b = u + 0.73 * dx
      const shade = ['#5295ae', '#2c688b', '#153859', '#091934'][j]
      poly(
        grad(v, base + 0.88 * k, shade, j < 2 ? '#83dece' : '#09172e'),
        [u - dx, base],
        [u, v + 0.43 * dx],
        [b, v],
        [b + 0.65 * dx, base],
        [b + dx, base + k],
        [u - dx, base + k],
      )
      poly(
        j < 2 ? '#a2ebdfb0' : '#4284a169',
        [u - dx, base],
        [u, v + 0.43 * dx],
        [b, v],
        [u + 0.24 * dx, v + 0.5 * dx],
        [u, v + 0.74 * dx],
      )
      poly(
        '#03193846',
        [b, v],
        [b + 0.65 * dx, base],
        [b - 0.25 * dx, base + 0.7 * k],
        [b - 0.1 * dx, v + 0.66 * dx],
      )
      u += dx
    }
  }
  a.fillStyle = grad(y + 2 * k, y + 4.7 * k, '#12264500', '#102844', '#08152c')
  a.fillRect(0, y + 2 * k, w, h)
  for (let j = 0; j < 24; j++) {
    const u = rand() * w,
      z = y + k * (3.9 + 0.78 * rand()),
      n = 0.45 * rand() * k
    poly(
      '#0b1c36',
      [u - 0.3 * k, z + n],
      [u - 0.09 * k, z],
      [u + 0.053 * k, z - 0.045 * k],
      [u + 0.21 * k, z + n],
    )
    orb(u, z - 2, 1.4, '#ffa06d')
  }
  for (let j = 0; j < 100; j++) {
    orb(rand() * w, y + k * (2.7 + 3 * rand()), 1.6 * rand(), '#8fffee75')
  }
}
