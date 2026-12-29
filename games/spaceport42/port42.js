const forty =
  'M119 8H139V46H146V59H139V72H124V59H81V47ZM100 46H124V22Z M151 8H196L204 16V35L196 43L166 53V59H204V72H150V49L158 41L188 31V21H166V29H151Z'

const polygon = (x, y, r) =>
  Array.from(
    {
      length: 6,
    },
    (_, i) =>
      (i ? 'L' : 'M') +
      (x + r * Math.cos((i * Math.PI) / 3)).toFixed(2) +
      ' ' +
      (y + r * Math.sin((i * Math.PI) / 3)).toFixed(2),
  ).join('') + 'Z'

const hub = Array.from(
  {
    length: 6,
  },
  (_, i) => {
    const a = (i * Math.PI) / 3,
      x = 38 + 27 * Math.sin(a),
      y = 40 + 27 * Math.cos(a)
    return polygon(x, y, 13.45) + polygon(x, y, 6.95)
  },
).join('')

const key = 'M28 40L38 30L48 40L38 50Z'

export function logo(fg = '#c6dcca', accent = '#ff7146', viewBox = '0 0 210 80') {
  const ns = 'http://www.w3.org/2000/svg',
    svg = document.createElementNS(ns, 'svg')
  svg.setAttribute('xmlns', ns)
  svg.setAttribute('viewBox', viewBox)
  svg.setAttribute('role', 'img')
  svg.setAttribute('aria-label', '42')
  for (const [d, fill] of [
    [hub + forty, fg],
    [key, accent],
  ]) {
    const path = document.createElementNS(ns, 'path')
    path.setAttribute('fill-rule', 'evenodd')
    path.setAttribute('fill', fill)
    path.setAttribute('d', d)
    svg.append(path)
  }
  return svg
}

export function brand() {
  for (const o of document.querySelectorAll('[data-port42]')) {
    o.replaceChildren(logo())
  }
  const icon =
    document.querySelector('link[rel=icon]') || document.head.appendChild(document.createElement('link'))
  icon.rel = 'icon'
  icon.href =
    'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(logo('#ff774b', '#e1fc38', '0 0 80 80').outerHTML)
}

export function insignia(ctx, x, y, w, fg = '#c6dcca', accent = '#ff7146', symbol = !1) {
  ctx.save()
  ctx.translate(x, y)
  const s = w / (symbol ? 80 : 210)
  ctx.scale(s, s)
  ctx.fillStyle = fg
  ctx.fill(new Path2D(symbol ? hub : hub + forty), 'evenodd')
  ctx.fillStyle = accent
  ctx.fill(new Path2D(key))
  ctx.restore()
}

export const manifest = [
  ['34', 'STRUCTURAL', 'FRAME KIT', '16 T'],
  ['52', 'POTABLE', 'H₂O / WATER', '30 T'],
  ['79', 'ORBITAL', 'OPTICS', '12 T'],
  ['12', 'TRANSFER', 'PAX / CABIN', '18 T'],
  ['08', 'BIOSPHERE', 'LIVE PLANT', '08 T'],
  ['62', 'GROUND', 'UNIT CGO', '42 T'],
  ['95', 'LIFE SUPPORT', 'SUPPLY', '10 T'],
]

const coal = '#232623',
  mint = '#c2d8c5',
  oxide = '#ff7145'

export function plate(g, kind, bg, ink) {
  const c = g.canvas
  const layout = (w, h, b) => {
    c.width = w
    c.height = h
    g.fillStyle = b
    g.fillRect(0, 0, w, h)
  }
  const rect = (x, y, w, h, color) => {
    g.fillStyle = color
    g.fillRect(x, y, w, h)
  }
  function txt(s, x, y, size, col = coal, weight = 600, max = 1900) {
    g.font = weight + ' ' + size + 'px Arial, "Microsoft YaHei", sans-serif'
    g.fillStyle = col
    g.fillText(s, x, y, max)
  }
  function hatch(x, y, n, k, col) {
    for (let i = 0; i < n; i++) {
      g.beginPath()
      g.moveTo(x + k * i, y)
      g.lineTo(x + k * (i + 0.59), y)
      g.lineTo(x + k * (i - 0.08), y + k)
      g.lineTo(x + k * (i - 0.68), y + k)
      g.fillStyle = col
      g.fill()
    }
  }
  function reticle(x, y, r, col) {
    for (const u of [-1, 1]) {
      for (const v of [-1, 1]) {
        rect(x + u * r, y + v * r, -u * r * 0.56, 3 * v, col)
        rect(x + u * r, y + v * r, 3 * u, -v * r * 0.56, col)
      }
    }
  }
  if ('@port' === kind || '@lift' === kind) {
    const wall = '@port' === kind
    layout(1600, 366, coal)
    rect(0, 20, 1600, 7, mint)
    rect(0, 342, 1600, 4, mint)
    rect(0, 58, 1600, 244, wall ? oxide : mint)
    insignia(g, 40, 78, 530, coal, wall ? mint : oxide)
    rect(600, 86, 5, 188, coal)
    txt(wall ? 'Spaceport' : 'Cargo Lift', 641, 202, 144, coal, 800, 724)
    txt(wall ? '四十二号太空港' : 'HEAVY    /    100 T', 651, 271, 49, coal, 500, 560)
    reticle(1500, 131, 41, coal)
    txt(wall ? 'D–01' : 'L–04', 1430, 260, 52)
    hatch(1137, 239, 10, 29, coal)
    return
  }
  if ('@42' === kind || '@white' === kind) {
    const fg = '@42' === kind ? mint : coal
    layout(650, 410, '@42' === kind ? coal : mint)
    rect(21, 27, 608, 7, fg)
    insignia(g, 17, 67, 620, fg, oxide)
    rect(21, 337, 608, 5, fg)
    txt('SP / 42', 28, 392, 39, fg)
    hatch(326, 360, 12, 25, fg)
    return
  }
  if (kind.startsWith('@unit') || kind.startsWith('@bay')) {
    const bay = kind.startsWith('@bay'),
      id = +kind.slice(bay ? 4 : 5)
    const [serial, a, b, t] = bay ? [String(id).padStart(2, '0'), 'ORBITAL', 'BERTH', 'SP 42'] : manifest[id]
    const surface = bay ? (id % 2 ? mint : oxide) : [mint, '#dafa34', oxide, mint, mint, '#dafa34', oxide][id]
    layout(1024, 576, surface)
    const line = (y) => rect(28, y, 968, 4, coal)
    line(22)
    line(469)
    insignia(g, 26, 48, 193, coal, coal)
    txt(a, 244, 83, 40)
    txt(b, 244, 121, 31, coal, 500)
    hatch(685, 54, 10, 22, coal)
    reticle(963, 80, 25, coal)
    rect(29, 145, 966, 2, coal)
    txt(serial, 18, 437, 383, coal, 800, 445)
    txt(bay ? 'Dock' : 'Unit', 503, 245, 94, coal, 750)
    txt(b, 506, 305, 44, coal, 600, 439)
    rect(505, 333, 479, 3, coal)
    txt(t, 507, 416, 64, coal, 500)
    for (let i = 0; i < 42; i++) {
      rect(786 + 4.64 * i, 361, 1 + ((7 * i) % 4), 61, coal)
    }
    txt('42   /   ' + (bay ? 'TRANSFER SYSTEM' : 'AUTOMATIC LOCK'), 28, 534, 37, coal, 500)
    txt('0' + (id + 1) + '   +   ' + serial, 812, 535, 39, coal, 700, 179)
    return
  }
  if ('@sign' === kind || '@caution' === kind) {
    layout(1420, 240, '@sign' === kind ? mint : '#dafa34')
    insignia(g, 24, 48, 340, coal, oxide)
    rect(396, 24, 5, 191, coal)
    txt('@sign' === kind ? 'Orbital System' : 'AUTO LOCK', 436, 151, 112, coal, 800, 732)
    txt('SP 42    /    CARGO  TRANSFER    +    06', 441, 209, 38, coal, 500)
    hatch(1206, 60, 6, 30, coal)
    txt('↗', 1301, 200, 87)
  }
}
