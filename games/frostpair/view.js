import { tr } from './locale.js'

import { fjord } from './sky.js'

import { stage } from './winter.js'

import { x, z } from './logic.js'

const el = (id) => document.getElementById(id),
  c = el('ui').getContext('2d')

const scene = el('scene'),
  world = stage(scene)

const gold = '#ffdf78',
  white = '#f2fcff'

const arrows = ['←', '↑', '↓', '→'],
  pi = Math.PI

const center = (n, k) => [(x(n) - 2) * k, (z(n) - 2) * k * 0.8]

function panel(a, b, w, h, r, fill, line) {
  c.fillStyle = fill
  c.beginPath()
  c.roundRect(a - w / 2, b - h / 2, w, h, r)
  c.fill()
  if (line) {
    c.lineWidth = 1.4
    c.strokeStyle = line
    c.stroke()
  }
}

function text(value, a, b, size, col = white, width = 600) {
  c.fillStyle = col
  c.font = 'bold ' + size + 'px system-ui,"Microsoft YaHei",sans-serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText(value, a, b, width)
}

function circle(x, y, r, color) {
  c.fillStyle = color
  c.beginPath()
  c.arc(x, y, r, 0, 2 * pi)
  c.fill()
}

let L,
  hits = []

export function hit(x, y) {
  return hits.findLast((b) => Math.abs(x - b.x) <= b.w / 2 && Math.abs(y - b.y) <= b.h / 2)?.id
}

export function locate(a, b) {
  const dx = a - L.cx,
    dy = b - L.cy
  return Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 0 : 3) : dy < 0 ? 1 : 2
}

export function layout(safe, index) {
  const { top = 0, bottom = 0, left = 0, right = 0 } = safe,
    W = innerWidth,
    H = innerHeight
  const w = W - left - right,
    h = H - top - bottom,
    cx = left + w / 2,
    cy = top + h / 2
  const side = w > 1.23 * h,
    panelWidth = side ? Math.min(330, 0.35 * w) : Math.min(450, w - 8)
  const u = side
    ? Math.min(h / 5.22, (w - panelWidth - 42) / 5.22, 169)
    : Math.min(w / 5.46, (h - 188) / 4.96, 150)
  const k = Math.max(18, u),
    size = 6 * k
  const bx = side ? cx - panelWidth / 2 - 12 : cx,
    by = cy + (side ? 0 : -35)
  const px = side ? bx + 2.61 * k + 24 + panelWidth / 2 : cx
  L = {
    W,
    H,
    w,
    h,
    cx: bx,
    cy: by,
    px,
    k,
    side,
    panelWidth,
    top,
    bottom,
    mid: cy,
  }
  const dpr = Math.min(2, devicePixelRatio, 1800 / Math.max(W, H))
  for (const id of ['sky', 'ui']) {
    const a = el(id)
    a.width = W * dpr
    a.height = H * dpr
    a.getContext('2d').scale(dpr, dpr)
  }
  fjord(el('sky').getContext('2d'), W, H, Math.floor(index / 12))
  const anchor = el('board')
  Object.assign(anchor.style, {
    position: 'absolute',
    width: 5.15 * k + 'px',
    height: 4.9 * k + 'px',
    left: bx - 2.575 * k + 'px',
    top: by - 2.45 * k + 'px',
  })
  Object.assign(scene.style, {
    left: bx - size / 2 + 'px',
    top: by - size / 2 + 'px',
    width: size + 'px',
    height: size + 'px',
  })
  world.resize(size, Math.min(2, Math.max(1, devicePixelRatio), 1024 / size))
}

function button(id, label, x, y, w, h, accent = !1, lit = !1) {
  hits.push({
    id,
    x,
    y,
    w,
    h: Math.max(h, 40),
  })
  panel(x, y + 3, w - 4, h, 14, accent ? '#bc5435' : '#081735')
  panel(
    x,
    y,
    w - 4,
    h,
    14,
    lit ? gold : accent ? '#ff7954' : '#173460',
    lit ? white : accent ? '#ffbd80' : '#568bae',
  )
  text(
    label,
    x,
    y - 1,
    'number' === typeof id ? Math.min(32, 0.65 * h) : Math.min(17, 0.42 * h),
    lit ? '#10234a' : white,
    w - 10,
  )
}

function selection(s) {
  const { cx, cy, k, h, w } = L
  const dx = Math.min(64, (5.12 * k) / 6, (h - 62) / 6),
    dy = Math.min(62, (h - 65) / 6)
  panel(cx, cy, 6 * dx + 6, 6 * dy + 56, 18, '#091c3bf9', '#80d7e9')
  text(tr('mapTitle') + s.total + ' / 108', cx - 0.55 * dx, cy - 3 * dy, 16, gold)
  button('map', '×', cx + 2.5 * dx, cy - 3 * dy, dx, 34)
  for (let n = 0; n < 36; n++) {
    const a = cx + ((n % 6) - 2.5) * dx,
      b = cy + (Math.floor(n / 6) - 2.5) * dy + 20
    const open = 0 === n || s.stars[n - 1] > 0
    panel(a, b, dx - 4, dy - 4, 10, n === s.i ? '#bd5134' : open ? '#24527e' : '#132847')
    text(n + 1, a, b - (s.stars[n] ? 6 : 0), Math.min(17, 0.4 * dy), open ? white : '#637e98')
    open &&
      hits.push({
        id: 'go' + n,
        x: a,
        y: b,
        w: dx,
        h: dy,
      })
    text('★'.repeat(s.stars[n]), a, b + 0.21 * dy, Math.min(13, dx / 4), gold)
  }
}

export function paint(s) {
  const { W, H, cx, cy, k, px, side, panelWidth: w, top, mid, h } = L
  const t = s.time,
    phase = Math.min(1, s.age / 0.32)
  hits = []
  world.draw(s.m, s.from, s.pos, phase, t, 'loss' === s.end)
  c.clearRect(0, 0, W, H)
  for (let i = 0; i < 47; i++) {
    const a = ((0.61803 * i) % 1) * W + 8 * Math.sin(0.55 * t + i),
      b = (77 * i + t * (8 + (i % 9))) % H
    ;(Math.abs(a - cx) > 2.54 * k || Math.abs(b - cy) > 2.24 * k) &&
      circle(a, b, (i % 3) * 0.55 + 0.5, '#ffffffa0')
  }
  c.save()
  c.translate(cx, cy)
  const seen = new Set()
  for (const pair of s.history.slice(-7).reverse()) {
    pair.forEach((n, i) => {
      if (seen.has(n) || s.m.goal.includes(n) || s.pos.includes(n)) {
        return
      }
      seen.add(n)
      const [a, b] = center(n, k),
        color = i ? '#5e6ccc99' : '#d9623199'
      circle(a, b, 0.075 * k, color)
      for (let j = -1; j <= 1; j++) {
        circle(a + 0.089 * j * k, b - k * (j ? 0.09 : 0.128), 0.035 * k, color)
      }
    })
  }
  if (phase > 0.49 && phase < 1) {
    const u = (phase - 0.49) / 0.51
    s.pos.forEach((n, i) => {
      if (n === s.from[i] || s.m.ice.includes(n)) {
        return
      }
      const [a, b] = center(n, k)
      for (let j = 0; j < 9; j++) {
        const r = 0.698 * j
        circle(
          a + Math.cos(r) * k * (0.19 + 0.34 * u),
          b + k * (0.18 * Math.sin(r) - 0.25 * Math.sin(u * pi)),
          0.047 * k * (1 - u),
          '#ffffff',
        )
      }
    })
  }
  s.m.goal.forEach((n, i) => {
    const [a, b] = center(n, k),
      on = s.pos[i] === n && phase > 0.7
    if (on) {
      const offset = s.pos.includes(n - 5) ? 0.345 * k : 0
      const y = b - k * (offset ? 0.31 : 0.76)
      circle(a + offset, y, 0.15 * k, '#603a45')
      text('★', a + offset, y - 0.01 * k, 0.26 * k, gold)
    } else {
      c.beginPath()
      c.ellipse(
        a,
        b - 0.057 * k,
        (0.403 + 0.036 * Math.sin(4 * t)) * k,
        (0.32 + 0.03 * Math.sin(4 * t)) * k,
        0,
        0,
        2 * pi,
      )
      c.lineWidth = 0.038 * k
      c.strokeStyle = '#fffad6cf'
      c.stroke()
    }
  })
  if (!s.end && 1 === phase && (null != s.hint || (!s.history.length && 0 === s.i))) {
    const d = s.hint ?? 1
    s.pos.forEach((n, i) => {
      const [a, b] = center(n, k),
        dir = i ? [3, 1, 2, 0][d] : d
      const shift = k * (0.56 + 0.044 * Math.sin(5 * t))
      const u = a + (0 === dir ? -shift : 3 === dir ? shift : 0),
        v = b - 0.18 * k + (1 === dir ? -shift : 2 === dir ? shift : 0)
      circle(u, v, 0.196 * k, i ? '#4244bb' : '#da4820')
      text(arrows[dir], u, v - 0.018 * k, 0.349 * k)
    })
  }
  if (s.end) {
    const win = 'win' === s.end
    s.pos.forEach((n, i) => {
      if (!win && !s.m.ice.includes(n)) {
        return
      }
      const [a, b] = center(n, k),
        u = Math.max(0, s.age - 0.2)
      if (win) {
        if (u < 1) {
          for (let j = 0; j < 10; j++) {
            const r = 0.628 * j
            text(
              '✦',
              a + Math.cos(r) * u * k * 1.4,
              b - k * (0.5 + u * (1.8 + Math.sin(r)) - 0.65 * u * u),
              0.24 * k * (1 - u),
              j % 2 ? gold : white,
            )
          }
        }
      } else {
        c.strokeStyle = '#ff3c4b'
        c.lineWidth = 3
        c.beginPath()
        c.ellipse(a, b, k * (0.36 + 0.14 * Math.sin(6 * u)), 0.32 * k, 0, 0, 2 * pi)
        c.stroke()
      }
    })
  }
  c.restore()
  const gap = (h - 4.86 * k - 186) / 2
  const header = side ? mid - 100 : top + 26 + Math.max(0, 0.8 * gap)
  const row = side ? mid + 37 : cy + 2.43 * k + Math.max(0, 0.47 * gap) + 54
  const util = row + 49
  if ((side && h > 425) || (!side && gap > 66)) {
    c.save()
    c.shadowColor = '#10234a'
    c.shadowBlur = 8
    c.shadowOffsetY = 2
    text(tr('logo'), px, header - 55, 23, white, w - 24)
    c.restore()
  }
  panel(px, header, w - 4, 47, 22, '#0b1c43ec', '#568bac')
  text('❄  ' + (s.i + 1) + ' / 36', px - 0.333 * w, header, 16, white, 0.289 * w)
  text(s.history.length + tr('par') + s.m.par, px, header, 15, '#80ffe0', 0.34 * w)
  text(s.friend ? tr('friend') + s.friend.value : '★ ' + s.total, px + 0.335 * w, header, 16, gold, 0.248 * w)
  const note = s.showcase
    ? tr('preview')
    : s.end
      ? 'win' === s.end
        ? (35 === s.i ? tr('end') : tr('win')) + '★'.repeat(s.earned)
        : tr('wet')
      : s.msg || (s.assist ? tr('assist') : s.i ? tr('trees') : tr('guide'))
  const tip = side ? mid - 28 : row - 43
  panel(px, tip, w - 14, 29, 14, '#081c40eb')
  text(note, px, tip, 15, s.end ? gold : white, w - 24)
  if (s.end) {
    if (s.showcase) {
      button('retry', tr('play'), px, row, w, 42, !0)
    } else {
      button('retry', tr('retry'), px - 0.25 * w, row, w / 2, 42)
      button(
        'win' === s.end ? 'next' : 'undo',
        'win' === s.end ? (35 === s.i ? tr('stars') : tr('next')) : tr('back'),
        px + 0.25 * w,
        row,
        w / 2,
        42,
        !0,
      )
    }
  } else {
    arrows.forEach((a, d) =>
      button(d, a, px + ((d - 1.5) * w) / 4, row, w / 4, 42, 0 === d || 3 === d, s.hint === d),
    )
  }
  s.end
    ? button('map', tr('select') + s.total + ' / 108', px, util, w, 38)
    : ['map', 'undo', 'hint', 'retry'].forEach((id, i) =>
        button(
          id,
          [tr('map'), tr('undo'), tr('hint'), tr('reset')][i],
          px + ((i - 1.5) * w) / 4,
          util,
          w / 4,
          38,
        ),
      )
  if (null != s.demo) {
    const a = px + ((s.demo - 1.5) * w) / 4,
      b = row + 6 * Math.cos(5 * t)
    circle(a, b, 16, '#ffffff55')
    circle(a, b, 10, white)
  }
  if (s.map) {
    hits = []
    selection(s)
  }
}
