export function room(canvas, W, H, cx, cy, k) {
  canvas.width = W
  canvas.height = H
  const c = canvas.getContext('2d')
  c.translate(cx, cy)
  c.scale(k, k)
  let seed = 13
  function random() {
    seed = (16807 * seed) % 2147483647
    return seed / 2147483647
  }
  function box(x, y, w, h, col) {
    c.fillStyle = col
    c.fillRect(x, y, w, h)
  }
  function oval(x, y, w, h, col, a = 0) {
    c.fillStyle = col
    c.beginPath()
    c.ellipse(x, y, w, h, a, 0, 7)
    c.fill()
  }
  function grad(y, h, ...colors) {
    const g = c.createLinearGradient(0, y, 0, y + h)
    colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col))
    return g
  }
  box(-2200, -1800, 4400, 3600, '#302021')
  box(-1400, -580, 2800, 800, grad(-420, 530, '#63372b', '#995338', '#402225'))
  box(-600, -520, 695, 533, grad(-420, 455, '#e9af70', '#ffe8ab', '#eda260', '#bf6640'))
  for (let i = 0; i < 110; i++) {
    oval(
      730 * random() - 610,
      480 * random() - 469,
      5 + 54 * random(),
      4 + 51 * random(),
      ['#a0653030', '#fff7b546', '#fffed774', '#53645450'][i % 4],
    )
  }
  for (let x = -610; x < 140; x += 90) {
    box(x, -550, 8, 590, '#6a3329')
  }
  for (let y = -470; y <= 10; y += 117) {
    box(-610, y, 733, 7, '#673926')
  }
  for (const x of [-620, -253, 83, 109]) {
    box(x, -600, 22, 670, '#462022')
  }
  for (let y = 10; y < 130; y += 19) {
    box(-900, y, 1800, 16, '#36181c')
  }
  for (let i = 0; i < 12; i++) {
    let x = -217,
      y = 94
    const l = 380 * random() + 58,
      dx = 302 * random() - 170
    for (let j = 1; j <= 20; j++) {
      const u = j / 20,
        nx = dx * u * u - 217,
        ny = 94 - l * u
      c.strokeStyle = '#422520'
      c.lineWidth = 4 - 3 * u
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(nx, ny)
      c.stroke()
      j > 9 && random() > 0.4 && oval(nx, ny, 23, 5, random() < 0.55 ? '#334437' : '#596139', 3 * random())
      x = nx
      y = ny
    }
  }
  for (let j = 0; j < 3; j++) {
    const y = 95 - 204 * j
    for (let x = 210; x < 920; x += 148) {
      const h = 55 + 53 * random()
      oval(x, y - 0.75 * h, 55, 0.86 * h, j % 2 ? '#354440' : '#643933')
      box(x - 22, y - 1.78 * h, 44, 60, '#593331')
      oval(x, y - 1.78 * h, 27, 4, '#bd8256')
      oval(x - 28, y - h, 11, 22, '#f7cc9257')
    }
    box(116, y, 920, 24, '#34191b')
    box(116, y, 920, 4, '#af7250')
  }
  box(-1800, 96, 3600, 1600, grad(96, 400, '#572a21', '#a65430', '#572921', '#24151a'))
  for (let i = 0; i < 600; i++) {
    box(1700 * random() - 880, 460 * random() + 96, 280 * random(), 2 * random(), '#f8c07522')
  }
  for (let i = 0; i < 5; i++) {
    oval(14, 166, 196 - 12 * i, 34 - 3 * i, '#1b090d37')
  }
  for (let i = 0; i < 62; i++) {
    oval(980 * random() - 490, 590 * random() - 315, 4 * random(), 3, '#ffdc82aa')
  }
  const g = c.createRadialGradient(0, 0, 52, 0, 0, 423)
  g.addColorStop(0, '#2310170a')
  g.addColorStop(1, '#180911bd')
  box(-2000, -1600, 4000, 3200, g)
}
