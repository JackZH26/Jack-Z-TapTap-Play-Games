const { PI, cos, sin } = Math

const milk = '#fff5d5'

export const flavors = [
  '',
  '#ff8244',
  '#cc7d47',
  '#ffce52',
  '#56e5b6',
  '#ff5361',
  '#64c9ff',
  '#d171f7',
  '#ffc543',
]

const seals = [
  '',
  'M-1.55 -.66L-.45 -.38L-.45 .38L-1.55 .66L-1.29 0Z M1.55 -.66L.45 -.38L.45 .38L1.55 .66L1.29 0Z',
  'M-1 -.64L-.77 -.96H.81L1 -.61V.78L.76 .98H-.79L-1 .72Z',
  'M1.37 0L-.14 -1.06L-1.15 -.62L-.77 0L-1.15 .62L-.14 1.06Z',
  'M0 -1Q1.06 -1 1 0Q1 1 0 1Q-1 1 -1 0Q-1 -1 0 -1Z',
  'M0 -1.29L.32 -.59L.69 -.82L.6 -.27L1.16 -.39L1 .17L1.17 .29L.48 .69L.61 .91L.09 .81L0 1.29L-.09 .81L-.61 .91L-.48 .69L-1.17 .29L-1 .17L-1.16 -.39L-.6 -.27L-.69 -.82L-.32 -.59Z',
  'M0 -1.17L.99 -.55L.99 .55L0 1.17L-.99 .55L-.99 -.55Z',
  'M-.38 .34V-1L.96 -1.24V.45A.5 .5 0 1 1 .64 -.02V-.72L-.08 -.57V.76A.54 .54 0 1 1 -.38 .34Z',
  'M-.16 -.84Q-.07 -1.44 .16 -.84Q.9 -.55 .81 .35L1 .67H-1L-.81 .35Q-.91 -.55 -.16 -.84Z',
]

const paths = 'undefined' === typeof Path2D ? [] : seals.map((p) => new Path2D(p))

const palette = ['', '#f86836', '#935240', '#f7ab2e', '#29c799', '#f24351', '#70bfee', '#af5ce5', '#ed9a20']

function stripe(c, path, col, width) {
  c.strokeStyle = col
  c.lineWidth = width
  c.stroke(new Path2D(path))
}

export function stamp(c, id, x, y, r, turn = 0, rim = milk, back = !1) {
  c.save()
  c.translate(x, y)
  c.rotate(turn)
  c.scale(r, r)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  const shape = paths[id],
    base = back ? '#f6ab23' : palette[id]
  c.strokeStyle = '#59324a'
  c.lineWidth = 0.28
  c.stroke(shape)
  c.lineWidth = 0.164
  c.strokeStyle = rim
  c.stroke(shape)
  c.fillStyle = base
  c.fill(shape)
  const dot = (x, y, r, col) => {
    c.beginPath()
    c.arc(x, y, r, 0, 2 * PI)
    c.fillStyle = col
    c.fill()
  }
  if (1 === id) {
    dot(0, 0, 0.85, rim)
    dot(0, 0, 0.69, base)
    stripe(c, 'M-.45 -.27L0 .09L.45 -.27', milk, 0.15)
  } else if (2 === id) {
    stripe(c, 'M-.79 0H.79 M0 -.78V.78', '#663044', 0.14)
    stripe(c, 'M-.71 -.29V-.67H-.29 M.18 -.27V-.66H.64 M-.66 .66V.22H-.26', '#f8bd7e', 0.134)
  } else if (3 === id) {
    c.fillStyle = '#fff3ae'
    c.fill(new Path2D('M1.2 0L-.17 -.81L-.65 -.01Z'))
    stripe(c, 'M-1.05 0H1.13L-.21 .73', milk, 0.124)
  } else if (4 === id) {
    stripe(c, 'M0 -.014Q.19 -.19 .3 .08C.38 .5 -.53 .713 -.581 .017C-.61 -.84 .59 -1.03 .914 -.22', milk, 0.229)
  } else if (5 === id) {
    stripe(c, 'M0 .92V-.74 M-.684 -.11L0 .434L.692 -.11', '#fff0a3', 0.144)
  } else if (6 === id) {
    for (let j = 0; j < 6; j++) {
      c.rotate(PI / 3)
      stripe(c, 'M0 0V-.875L.221 -.628', milk, 0.134)
    }
  } else if (7 === id) {
    dot(-0.59, 0.61, 0.26, '#ffb3ee')
    dot(0.526, 0.412, 0.241, '#9cfff1')
  } else if (8 === id) {
    dot(0, 0.846, 0.181, base)
    stripe(c, 'M-.717 .358H.717 M-.4 -.28Q-.29 -.571 -.06 -.581', milk, 0.155)
  }
  7 !== id && dot(-0.303, -0.452, 0.119, '#fffde6e8')
  c.restore()
}

export function crumbs(ctx, x, y, r, id, u, angle, n = 7) {
  ctx.save()
  ctx.translate(x, y)
  ctx.lineCap = 'round'
  for (let j = 0; j < n; j++) {
    let a = 2.399 * j + angle,
      l = r * (0.69 + (j % 4) * 0.17) * (1 - (1 - u) ** 2)
    let px = cos(a) * l,
      py = sin(a) * l * 0.65 - r * (0.73 + (j % 3) * 0.16) * 3.4 * u * (1 - u)
    let d = r * (1 - u) * 0.113,
      b = a + 8 * u
    ctx.lineWidth = Math.max(0.65, 0.89 * d)
    ctx.strokeStyle = [flavors[id] || '#ffc65c', '#fff6d8', '#ffa2c8', '#8ceadb'][j % 4]
    ctx.beginPath()
    ctx.moveTo(px - cos(b) * d, py - sin(b) * d)
    ctx.lineTo(px + cos(b) * d, py + sin(b) * d)
    ctx.stroke()
  }
  ctx.restore()
}

const charms = [
  '',
  'M-1 -.46Q-1 -.68 -.79 -.64H.79Q1 -.68 1 -.46V.54Q1 .7 .77 .7H-.77Q-1 .7 -1 .54Z',
  'M-.58 -.34C-1.18 -.56 -1.04 -1.22 -.46 -.86Q0 -1.13 .46 -.86C1.04 -1.22 1.18 -.56 .58 -.34C1.47 .65 .32 1.1 0 1C-.32 1.1 -1.47 .65 -.58 -.34Z',
  'M-.9 .28Q-1.28 -.42 -.67 -.11Q-.45 -1.11 .48 -.62L.58 -1Q1.27 -.76 .9 .09L1.29 .27L.84 .45Q.52 1.1 -.31 .87Q-.71 .7 -.9 .28Z',
  'M-.59 .08Q-.65 1.02 0 1.03Q.65 1.02 .59 .08C1.78 .3 .9 -1.11 0 -1.11C-.9 -1.11 -1.78 .3 -.59 .08Z',
  seals[5],
  'M-.52 -.37C-1.35 -1.84 -.22 -2.01 -.14 -.54L.12 -.54C.29 -2.01 1.35 -1.84 .52 -.37C1.38 .16 .74 1.01 0 .97C-.74 1.01 -1.38 .16 -.52 -.37Z',
  seals[7],
  'M-.84 .16L-.86 -.91L-.31 -.67Q0 -.8 .31 -.67L.86 -.91L.84 .16L1.06 .53H-1.06Z',
].map((d) => ('undefined' === typeof Path2D ? null : new Path2D(d)))

export function charm(c, id, x, y, r, angle = 0, rim = milk) {
  if (5 === id || 7 === id) {
    return stamp(c, id, x, y, r, angle, rim)
  }
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(r, r)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  const ink = '#663350',
    path = charms[id]
  const dot = (x, y, r, col) => {
    c.beginPath()
    c.arc(x, y, r, 0, 2 * PI)
    c.fillStyle = col
    c.fill()
  }
  const edge = (color, w) => {
    c.strokeStyle = color
    c.lineWidth = w
    c.stroke(path)
  }
  if (8 === id) {
    dot(0, 0.64, 0.328, ink)
    dot(0, 0.64, 0.244, '#ff954a')
  }
  edge(ink, 0.32)
  edge(rim, 0.192)
  c.fillStyle = ['', '#fff2c9', '#d78b55', '#fed25a', '#fff6d8', '', '#e1fcff', '', '#ffbd48'][id]
  c.fill(path)
  c.save()
  c.clip(path)
  if (1 === id) {
    stripe(c, 'M-1 -.6L0 .19L1 -.6M-1 .74L-.26 .03M1 .74L.26 .03', '#d36950', 0.124)
    dot(0, 0.13, 0.285, '#ff5a54')
    dot(-0.083, 0.03, 0.082, milk)
  }
  if (4 === id) {
    c.fillStyle = '#40c6a7'
    c.fillRect(-1.2, -1.2, 2.4, 1.35)
    dot(-0.556, -0.3, 0.195, milk)
    dot(0.043, -0.767, 0.162, milk)
    dot(0.526, -0.29, 0.148, milk)
  }
  6 === id && stripe(c, 'M-.35 -.57L-.55 -1.2M.35 -.57L.55 -1.2', '#ffabb8', 0.166)
  8 === id && stripe(c, 'M-.95 .35H.95', milk, 0.13)
  if (1 !== id) {
    const y = 4 === id ? 0.494 : 8 === id ? -0.2 : 0.132
    for (let s of [-1, 1]) {
      dot(0.26 * s, y, 0.098, ink)
      dot(0.418 * s, y + 0.151, 0.107, '#ff9c95')
    }
    stripe(c, 'M-.105 ' + (y + 0.117) + 'q.105 .158 .21 0', ink, 0.063)
  }
  c.restore()
  c.restore()
}
