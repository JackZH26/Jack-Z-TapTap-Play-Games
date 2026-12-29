import { tr } from './locale.js'

import { makeFish } from './fish.js'

import { pearl } from './tide.js'

const canvas = document.querySelector('canvas'),
  sea = document.createElement('canvas')

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

let fish, ctx, scale, ox, oy, px

try {
  fish = makeFish()
} catch {
  fish = null
}

const pi = Math.PI,
  tau = 2 * pi,
  sin = Math.sin,
  cos = Math.cos

const milk = '#fffae3',
  gold = '#ffdc76',
  dark = '#052849'

function fill(col) {
  ctx.fillStyle = col
  ctx.fill()
}

function stroke(col, w) {
  ctx.strokeStyle = col
  ctx.lineWidth = w
  ctx.stroke()
}

function oval(x, y, w, h, c, b, l = 1) {
  ctx.beginPath()
  ctx.ellipse(x, y, w, h, 0, 0, tau)
  c && fill(c)
  b && stroke(b, l)
}

function box(x, y, w, h, r, c, b, l = 1) {
  ctx.beginPath()
  ctx.roundRect(x - w / 2, y - h / 2, w, h, r)
  fill(c)
  b && stroke(b, l)
}

function poly(c, ...v) {
  ctx.beginPath()
  ctx.moveTo(v[0], v[1])
  for (let i = 2; i < v.length; i += 2) {
    ctx.lineTo(v[i], v[i + 1])
  }
  ctx.closePath()
  fill(c)
}

function text(s, x, y, size, c = milk) {
  ctx.fillStyle = c
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'center'
  ctx.font = 'bold ' + size + 'px "Trebuchet MS","Microsoft YaHei",sans-serif'
  ctx.fillText(s, x, y, 68 === x ? 174 : -82 === x ? 114 : 316)
}

function tint(g, cols) {
  cols.forEach((c, i) => g.addColorStop(i / (cols.length - 1), c))
  return g
}

function grad(x, y, X, Y, ...cols) {
  return tint(ctx.createLinearGradient(x, y, X, Y), cols)
}

function glow(x, y, r, c) {
  oval(x, y, r, r, tint(ctx.createRadialGradient(x, y, 0, x, y, r), [c, c.slice(0, 7) + '00']))
}

function star(x, y, r, c) {
  ctx.beginPath()
  for (let i = 0; i < 8; i++) {
    let a = (pi * i) / 4,
      d = i % 2 ? 0.31 * r : r
    ctx.lineTo(x + d * cos(a), y + d * sin(a))
  }
  fill(c)
}

function coral(x, y, a, len, n, col) {
  let X = x + sin(a) * len,
    Y = y - cos(a) * len
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.quadraticCurveTo(X, y - 0.34 * len, X, Y)
  stroke(col, 2.3 * n)
  if (n > 1) {
    coral(X, Y, 0.45 * a - 0.6, 0.71 * len, n - 1, col)
    coral(X, Y, 0.65 * a + 0.48, 0.82 * len, n - 1, col)
  } else {
    oval(X, Y, 1.7, 3.6, '#61dfde')
  }
}

function reef(w, h) {
  let seed = 17
  const rnd = () => (seed = (16807 * seed) % 2147483647) / 2147483647
  ctx.lineCap = 'round'
  ctx.fillStyle = grad(0, -110, 0, 695, '#8dffe2', '#14b7c9', '#09649b', '#092963', '#061936')
  ctx.fillRect(-w, -h, 2 * w, 2 * h)
  glow(-44, -55, 382, '#b7ffe48a')
  for (let i = 0; i < 33; i++) {
    let x = rnd() * w * 2 - w
    poly(
      grad(0, -146, 0, 431, '#fcffd648', '#bcffff00'),
      x,
      -h,
      x + 6 + 78 * rnd(),
      -h,
      x - 240,
      480,
      x - 316,
      480,
    )
  }
  for (let i = 0; i < 95; i++) {
    let x = rnd() * w * 2 - w,
      y = 148 * rnd() - 102
    oval(x, y, 8 + 65 * rnd(), 1 + 4 * rnd(), '#cffff62a')
  }
  for (let i = 0; i < 90; i++) {
    const x = rnd() * w * 2 - w,
      y = 115 * rnd() - 42
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.bezierCurveTo(x + 26, y - 6, x + 38, y + 12, x + 64, y + 4)
    stroke('#ebffff40', 3 * rnd())
  }
  for (let i = -Math.ceil(w / 280); i < Math.ceil(w / 280); i++) {
    let x = 144 + 288 * i
    const shade = grad(x - 18, 0, x + 18, 0, '#117b9380', '#00608374', '#1155825c')
    ctx.beginPath()
    ctx.arc(x + 144, 274, 144, pi, tau)
    stroke('#10578939', 29)
    for (let j = 0; j <= 22; j++) {
      const a = pi + (pi * j) / 22
      ctx.save()
      ctx.translate(x + 144 + 144 * cos(a), 274 + 144 * sin(a))
      ctx.rotate(a)
      box(0, 0, 28, 18, 2, '#064d7d21', '#92fff834')
      star(0, 0, j % 3 === 2 ? 6 : 2, '#93fff852')
      ctx.restore()
    }
    box(x, 380, 36, 246, 4, shade)
    for (let j = -1; j <= 1; j++) {
      box(x + 11 * j, 385, 4, 217, 2, '#60eade1c')
    }
    for (let j = 0; j < 3; j++) {
      box(x, 273 - 8 * j, 46 + 6 * j, 8, 2, '#0f678895', '#6adfd938')
    }
    coral(x - 13, 252, 0.05, 17, 3, '#0c7993')
  }
  for (let i = 0; i < 180; i++) {
    let x = rnd() * w * 2 - w,
      y = rnd() * h
    oval(x, y, 1, 1, '#bcfff76b')
  }
  for (let side of [-1, 1]) {
    ctx.save()
    ctx.scale(side, 1)
    for (let i = 0; i < 38; i++) {
      let x = 138 + rnd() * w,
        y = 512 - rnd() * Math.min(275, x - 86)
      oval(x, y + 96, 42, 106, '#083f69')
      ctx.beginPath()
      ctx.moveTo(x, y + 24)
      ctx.quadraticCurveTo(x + 62, y - 58, x - 5, y - 88)
      ctx.quadraticCurveTo(x + 19, y - 43, x - 14, y + 24)
      fill('#08718a')
    }
    for (let i = 0; i < 16; i++) {
      let x = 174 + rnd() * w,
        y = 500 - rnd() * Math.min(235, x - 95)
      oval(x, y + 98, 56, 127, '#062450')
      coral(x, y, -0.24, 30, 4, i % 2 ? '#157b9f' : '#0da2ae')
    }
    for (let i = 0; i < Math.ceil((w - 185) / 78); i++) {
      let x = 221 + 78 * i,
        y = 491 - 47 * sin(4 * i + side)
      for (let j = 0; j < 7; j++) {
        const h = 74 + 104 * (0.5 + 0.5 * sin(i + 45 * j + side))
        ctx.save()
        ctx.translate(x + 7 * j, y + 24)
        ctx.rotate(0.15 * (j - 3))
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.bezierCurveTo(-40, 0.5 * -h, 17, 0.7 * -h, 0, -h)
        ctx.bezierCurveTo(46, 0.6 * -h, -10, 0.5 * -h, 0, 0)
        fill(grad(0, -h, 0, 0, j % 2 ? '#12799a' : '#0d94a4', '#063668', '#06214a'))
        ctx.restore()
      }
      oval(x + 28, 526, 74, 56, '#072651')
      coral(x + 33, 507, 0.2, 34, 4, i % 2 ? '#2393ab' : '#3769b0')
      for (let j = 0; j < 5; j++) {
        let xx = x + 9 * j,
          yy = 482 + 18 * sin(4 * i + j)
        box(xx, yy + 30, 11, 60, 5, grad(xx - 6, yy, xx + 6, yy, '#132e6b', '#5768b6', '#242769'))
        oval(xx, yy, 6, 3, '#13143f', '#8c9cf4', 2)
      }
    }
    coral(194, 530, -0.82, 44, 5, '#37c5bf')
    ctx.restore()
  }
  ctx.fillStyle = grad(0, 508, 0, 720, '#072145', '#041431')
  ctx.fillRect(-w, 509, 2 * w, h)
  for (let i = 0; i < 120; i++) {
    let x = rnd() * w * 2 - w,
      y = 560 + 165 * rnd()
    oval(x, y, 9 + 27 * rnd(), 5 + 9 * rnd(), '#0d376067', '#10688f45', 1)
  }
  for (let side of [-1, 1]) {
    coral(202 * side, 704, 0.3 * -side, 64, 5, '#0b5471')
    coral(183 * side, 730, 0.4 * -side, 50, 5, '#144772')
  }
  for (let i = -8; i <= 8; i++) {
    let x = 19 * i,
      y = 494 + 3 * cos(4 * i)
    poly(grad(x - 9, 0, x + 9, 0, '#9a234e', '#ff5560', '#aa1a59'), x - 12, 521, x, y, x + 11, 521)
    poly('#ffb179', x - 7, 511, x, y, x - 1, 506)
    oval(x, 520, 11, 5, '#361b48')
  }
}

export function resize(s = {}) {
  const w = innerWidth - (s.right || 0),
    h = innerHeight - (s.top || 0) - (s.bottom || 0)
  scale = Math.max(0.1, Math.min(w / 336, h / 632))
  ox = w / 2
  oy = (s.top || 0) + h / 2 - 316 * scale
  Object.assign(document.querySelector('#anchor').style, {
    left: ox - 163 * scale + 'px',
    width: 326 * scale + 'px',
    top: oy + 'px',
    height: 632 * scale + 'px',
  })
  const d = Math.min(devicePixelRatio, 2, Math.sqrt(2000000 / (innerWidth * innerHeight)))
  canvas.width = sea.width = Math.round(innerWidth * d)
  canvas.height = sea.height = Math.round(innerHeight * d)
  px = Math.min(360, Math.ceil(124 * d * scale))
  ctx = sea.getContext('2d')
  ctx.setTransform(scale * d, 0, 0, scale * d, d * ox, d * oy)
  reef(innerWidth / scale, innerHeight / scale + 650)
  ctx = canvas.getContext('2d')
  ctx.setTransform(scale * d, 0, 0, scale * d, d * ox, d * oy)
}

export function point(x, y) {
  return [(x - ox) / scale, (y - oy) / scale]
}

function jewel(x, y, t) {
  glow(x, y, 53, '#fff991b3')
  const pearl = tint(ctx.createRadialGradient(x - 6, y - 8, 2, x, y, 19), [
    '#ffffff',
    '#fffcd5',
    '#ffbad6',
    '#a082fb',
    '#60e7ff',
  ])
  oval(x, y, 18, 18, pearl, milk, 1.7)
  oval(x, y, 23, 23, null, '#ffe89dae', 1.2)
  star(x + 1, y, 11, '#ff9f3c')
  star(x, y - 1, 8, milk)
  star(x + 15, y - 15, 6 + 3 * sin(6 * t), milk)
}

function nozzle(lane, s, t) {
  const x = 102 * lane,
    on = s.lane === lane && s.jet > 0
  const brass = grad(x - 39, 0, x + 39, 0, '#9b4524', '#ffb23a', '#fff7ac', '#cf7a2e', '#783620')
  const lift = on ? (6 * s.jet) / 0.34 : 0
  if (on) {
    ctx.save()
    ctx.globalAlpha = Math.min(1, 5 * s.jet)
    for (let k = 0; k < 3; k++) {
      ctx.beginPath()
      ctx.moveTo(x + 7 * k - 7, 540)
      ctx.bezierCurveTo(x, 470, x, s.y + 63, s.x, s.y)
      stroke(['#00ddff65', '#62fff4ab', '#efffff'][k], [38, 21, 5][k])
    }
    for (let i = 0; i < (reduced ? 3 : 14); i++) {
      const p = (2 * t + 0.37 * i) % 1
      oval(x + (s.x - x) * p ** 3 + 24 * sin(53 * i + t), 530 - (530 - s.y) * p, 2, 4, '#d6fffa')
    }
    ctx.restore()
  }
  ctx.save()
  ctx.translate(0, lift)
  box(x, 564, 79, 72, 19, brass, dark, 3)
  box(x, 565, 69, 62, 16, grad(0, 533, 0, 598, on ? '#fff79c' : '#15e5d8', '#087696', '#062c60'), dark, 2)
  for (let side of [-1, 1]) {
    box(x + 32 * side, 563, 3, 26, 2, '#76ffed4a')
    for (let k of [548, 584]) {
      oval(x + 26 * side, k, 3, 3, brass, dark)
      oval(x + 26 * side - 1, k - 1, 1, 1, milk)
    }
  }
  for (let j = 0; j < 2; j++) {
    let y = 559 + 12 * j - 3 * sin(5 * t)
    poly(on ? gold : milk, x - 16, y + 6, x, y - 6, x + 16, y + 6, x + 16, y + 13, x, y + 2, x - 16, y + 13)
  }
  oval(x, 531, 42, 10, brass, dark, 2)
  oval(x, 528, 35, 6, on ? milk : '#07284a', gold, 2)
  oval(x, 527, 28, 2, '#7cfff4')
  if (!on) {
    for (let k = 0; k < 4; k++) {
      oval(x + 12 * sin(11 * k + t), 525 - ((26 * t + 7 * k) % 26), 1.8, 2.6, '#bffffdcc')
    }
  }
  ctx.restore()
}

function flatFish() {
  for (let i = -3; i <= 3; i++) {
    poly(
      gold,
      25 * sin(0.38 * i) - 6,
      -25 * cos(0.38 * i),
      40 * sin(0.38 * i),
      -40 * cos(0.38 * i),
      25 * sin(0.38 * i) + 6,
      -25 * cos(0.38 * i),
    )
  }
  oval(0, 0, 34, 32, grad(0, -30, 0, 24, gold, '#ff8016', '#ffefe1'))
  for (let k of [-1, 1]) {
    oval(37 * k, 4, 10, 6, '#ff8927')
    oval(13 * k, -5, 8, 10, milk)
    oval(13 * k, -5, 6, 8, dark)
    oval(13 * k - 1, -8, 2, 2, milk)
    oval(19 * k, 6, 5, 2, '#ff5154')
  }
  oval(0, 5, 4, 4, dark, '#ff5851', 2)
}

export function draw(s, t, best, friend, rank, waiting, demo) {
  ctx.save()
  ctx.resetTransform()
  ctx.drawImage(sea, 0, 0)
  ctx.restore()
  for (let i = 0; i < 23; i++) {
    const x = ((101.2 * i) % 360) - 180 + 6 * sin(t + i),
      y = 495 - ((83 * i + t * (12 + i)) % 548),
      r = 2 + (i % 5)
    oval(x, y, r, r, null, '#baffff52')
    oval(x - 1, y - 0.65 * r, 1.2, 0.8, '#edffffbe')
  }
  for (let i = 0; i < 9; i++) {
    let x = ((14 * t + 27 * i) % 660) - 320,
      y = 199 + 34 * sin(44 * i) + 4 * sin(t)
    oval(x, y, 10, 4, '#015b8344')
    poly('#015b8344', x - 7, y, x - 15, y - 5, x - 15, y + 5)
  }
  if (s.y >= 405 && !s.over) {
    glow(s.x, 494, 76, '#ff5223dc')
    text('!', s.x + 42, s.y, 25, gold)
  }
  for (let i = -1; i <= 1; i++) {
    nozzle(i, s, t)
  }
  if (demo && s.jet > 0) {
    const x = 102 * s.lane
    oval(x, 575, 11, 11, '#ffffffed', '#0f557168', 2)
    oval(x, 575, 12 + 44 * (0.34 - s.jet), 12 + 44 * (0.34 - s.jet), null, '#ffffff9f', 2)
  }
  s.over || jewel(...pearl(s), t)
  if (waiting && !s.age) {
    for (let i = 0; i < 6; i++) {
      oval(0, 490 - 19 * i - ((25 * t) % 19), 3, 3, '#cefff8ce')
    }
    for (let i = 0; i < 4; i++) {
      oval(0, 294 - 18 * i, 2.6, 2.6, '#fff9beaa')
    }
  }
  if (s.ring) {
    let p = 1 - 2 * s.ring
    ctx.save()
    ctx.globalAlpha = Math.min(1, 4 * s.ring)
    oval(s.rx, s.ry, 21 + 47 * p, 21 + 47 * p, null, gold, 3 * (1 - p))
    for (let i = 0; i < (reduced ? 4 : 10); i++) {
      star(s.rx + cos(0.628 * i) * (37 + 38 * p), s.ry + sin(0.628 * i) * (37 + 38 * p), 6 * (1 - p), milk)
    }
    ctx.restore()
  }
  const home = s.hp && s.over ? Math.min(1, 2 * (0.56 - s.delay)) : 0
  const glide = home * home * (3 - 2 * home)
  ctx.save()
  ctx.translate(s.x * (1 - glide), s.y + (128 - s.y) * glide + (waiting ? 4 * sin(3 * t) : 0))
  glow(0, 0, 62, s.hurt ? '#ff284ce8' : '#14ffff80')
  fish ? ctx.drawImage(fish(s, t, px), -62, -62, 124, 124) : flatFish()
  ctx.restore()
  s.hurt && text('− ♥', s.x, s.y - 56, 23, '#ff9c98')
  if (s.ring) {
    const x = s.labelX,
      y = Math.max(97, s.ry - 60 - 40 * (0.5 - s.ring))
    box(x, y, 60, 26, 13, '#04244dcc')
    text('+' + s.gain, x, y, 17, gold)
  }
  box(0, 32, 306, 53, 26, '#04264ce8', '#89ffed9e', 1.7)
  for (let i = 0; i < 3; i++) {
    text('♥', 23 * i - 126, 31, 24, i < s.hp ? '#ff706a' : '#386284')
  }
  text(s.score, 0, 29, 26, gold)
  oval(75, 31, 8, 8, '#ffdce3', milk, 2)
  text(s.count + ' / 12', 111, 32, 16)
  for (let i = 0; i < 12; i++) {
    oval(13 * (i - 5.5), 69, 4, 4, i < s.count ? gold : dark, '#adfff3')
  }
  friend && !s.over && text(friend, -82, 619, 13, milk)
  s.over ||
    text(
      waiting && !s.age
        ? tr('tip')
        : s.bonus
          ? tr('bonus', {
              n: s.bonus,
            })
          : s.count >= 8
            ? tr('drift')
            : tr('best', {
                n: best,
              }),
      friend ? 68 : 0,
      619,
      15,
      s.bonus ? gold : '#7cfff4',
    )
  if (s.over && !s.delay) {
    if (s.hp) {
      star(-66, 127, 11, gold)
      star(66, 127, 11, gold)
    }
    box(0, 292, 274, 222, 38, '#041f40f7', gold, 3)
    text(s.hp ? tr('win') : tr('fail'), 0, 227, 27, gold)
    text(
      tr('summary', {
        score: s.score,
        n: s.count,
      }),
      0,
      273,
      19,
    )
    box(0, 328, 188, 50, 25, grad(0, 303, 0, 353, '#fff0a2', '#ffa936'))
    text(tr('retry'), 0, 327, 21, dark)
    text(
      rank
        ? tr('rank')
        : tr('record', {
            n: best,
          }),
      0,
      378,
      15,
      '#7cfff4',
    )
  }
}
