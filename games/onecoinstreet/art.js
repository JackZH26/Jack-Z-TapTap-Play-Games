import { line as caption } from './language.js'

export const ink = '#20181c',
  cream = '#fff4d9',
  red = '#f54423',
  gold = '#ffcb29',
  ice = '#95dedf',
  pink = '#ff8890',
  sea = '#23898d',
  rust = '#97361d',
  navy = '#141627'

let c

export function context(canvas) {
  c = canvas.getContext('2d')
  c.lineJoin = 'round'
  c.lineCap = 'round'
  return c
}

function finish(fill, w, color) {
  if (fill) {
    c.fillStyle = fill
    c.fill()
  }
  if (w) {
    c.lineWidth = w
    c.strokeStyle = color
    c.stroke()
  }
}

export function path(p, fill, w = 1.65, color = ink) {
  const d = new Path2D(p)
  if (fill) {
    c.fillStyle = fill
    c.fill(d)
  }
  if (w) {
    c.lineWidth = w
    c.strokeStyle = color
    c.stroke(d)
  }
}

export function rect(x, y, w, h, f, r = 0, s = 1.6, b = ink) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  finish(f, s, b)
}

export function oval(x, y, a, b, f, w = 1.6, color = ink) {
  c.beginPath()
  c.ellipse(x, y, a, b, 0, 0, 2 * Math.PI)
  finish(f, w, color)
}

export function line(x, y, X, Y, w = 1.5, col = ink) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(X, Y)
  c.strokeStyle = col
  c.lineWidth = w
  c.stroke()
}

export function at(x, y, scale, rotate, fn) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  c.rotate(rotate)
  fn()
  c.restore()
}

export function text(t, x, y, size, color = ink, width = 999, stroke = 0, edge = ink, align = 'center') {
  t = caption(t)
  c.font = '1000 ' + size + 'px "Arial Black", "Microsoft YaHei", sans-serif'
  c.textAlign = align
  c.textBaseline = 'middle'
  if (stroke) {
    c.strokeStyle = edge
    c.lineWidth = stroke
    c.strokeText(t, x, y, width)
  }
  c.fillStyle = color
  c.fillText(t, x, y, width)
}

function face(x, y, z, happy = !0) {
  at(x, y, z, 0, () => {
    for (const k of [-1, 1]) {
      oval(11 * k, 3, 3, 1.7, pink, 0)
      oval(6 * k, -2, 1.8, 3, ink, 0)
      oval(6 * k - 0.45, -3, 0.55, 0.8, cream, 0)
    }
    path(happy ? 'M-6 3Q0 5 6 2Q2 14 -6 3Z' : 'M-5 7Q0 3 4 6', happy ? ink : null, 1.3)
    happy && oval(1, 6, 2, 1, pink, 0)
  })
}

export function star(x, y, size, col = gold, rot = 0) {
  at(x, y, size / 10, rot, () => path('M0 -11L3 -4L11 -3L5 2L7 10L0 6L-7 10L-5 2L-11 -3L-3 -4Z', col, 1.5))
}

export function coin(x, y, size = 1, t = 0) {
  at(x, y, size, 0.12 * Math.sin(6 * t), () => {
    oval(1, 2, 15, 15, '#b65716', 1.9)
    for (let i = -9; i <= 10; i += 4) {
      line(i, 11, i + 1, 15, 1.2)
    }
    oval(0, -1, 15, 15, gold, 2)
    oval(0, -1, 12, 12, '#ffb200', 1.2)
    oval(0.4, -0.4, 10.6, 10.5, '#ffda37', 0)
    path('M-12 -5Q-9 -13 1 -13', null, 2.3, cream)
    face(0, -1, 0.8)
    star(11, -10, 3.7, cream, 0.3)
  })
}

export function glove(x, y, z = 1, angle = 0) {
  at(x, y, z, angle, () => {
    path('M-17 13C-34 -4 -24 -24 -10 -25Q17 -30 17 -7C28 -10 26 5 16 14Z', red, 2.2)
    path('M-21 -8Q-17 7 0 9L17 7L15 13H-16Z', '#b92117', 0)
    path('M17 -7Q8 -8 8 1M17 -7Q18 -2 15 1', null, 1.6)
    path('M-18 -11Q-15 -21 -6 -20', null, 3.6, cream)
    rect(-18, 10, 35, 13, cream, 3, 2)
    rect(-9, 13, 17, 7, ink, 1, 0.6)
    text('POW', -0.5, 17, 6, cream, 15)
  })
}

function mountain(x, y, z, col) {
  at(x, y, z, 0, () => {
    path('M-85 5Q-53 -62 -15 -117Q-1 -136 13 -117Q43 -73 78 2Z', col, 1.6)
    path('M-62 4L-12 -104L-35 -28L-20 -28L-29 4Z', '#ffffff45', 0)
    path(
      'M-37 -82L-15 -117Q-1 -136 13 -117L36 -77Q30 -73 19 -91L17 -83Q13 -76 7 -94Q-1 -110 -1 -84Q-5 -75 -9 -92L-16 -98Q-39 -65 -37 -82Z',
      cream,
      1.25,
    )
    path('M-82 -3L-17 -5L-33 -15L43 -7L71 -11L81 3L-85 7Z', cream, 0)
    face(6, -46, 1.2)
  })
}

function cloud(x, y, z) {
  at(x, y, z, 0, () =>
    path(
      'M-45 1Q-44 -3 -31 -3Q-33 -12 -19 -10Q-7 -30 8 -9Q16 -12 24 -4Q47 -4 45 2L28 2Q23 7 5 5L-45 5Z',
      cream,
      1.15,
    ),
  )
}

function tree(x, y, z, col) {
  at(x, y, z, 0, () => {
    oval(-5, 1, 19, 5, '#54251250', 0)
    rect(-3, -14, 7, 15, '#934226', 2)
    path('M-22 -7L-11 -24H-18L-8 -39H-13L0 -63L14 -39H9L20 -23H13L23 -7Q2 -1 -22 -7Z', col)
    path('M-11 -24Q-3 -20 13 -23M-8 -39L0 -38H9', null, 1.1)
    face(0, -30, 0.73)
    for (let i = -1; i < 2; i++) {
      oval(9 * i, -12, 1.6, 1.6, cream, 0.8)
    }
    if (col === ice) {
      rect(-9, -47, 19, 4, red, 2)
      oval(0, -62, 3, 3, cream, 1)
    }
  })
}

function pedestrian(x, y, z, col, flip, headphones = !1) {
  at(x, y, z, 0, () => {
    flip && c.scale(-1, 1)
    oval(-2, 2, 17, 4, '#63331a59', 0)
    path('M-6 -20L-9 -4M5 -21L9 -3', null, 4)
    rect(-13, -5, 10, 6, cream, 3)
    rect(6, -5, 12, 6, cream, 3)
    path('M-10 -32Q-25 -19 -22 -42M10 -31Q24 -17 23 -37', null, 3)
    for (const k of [-1, 1]) {
      oval(22 * k, k < 0 ? -41 : -36, 4, 5, cream)
    }
    path('M-13 -35Q-18 -63 -3 -65Q10 -69 14 -40L17 -18Q3 -11 -15 -18Z', col)
    face(1, -45, 0.92)
    if (headphones) {
      path('M-14 -45Q-19 -74 -2 -73Q14 -74 16 -48', null, 3)
      for (const k of [-1, 1]) {
        rect(14 * k - 4, -52, 8, 16, red, 4)
      }
      path('M-20 -50Q-27 -43 -20 -29C-8 -14 -18 -3 -24 0', null, 1.3)
    } else {
      path('M-13 -57Q-7 -75 10 -62L13 -57L22 -55L-12 -53Z', gold)
    }
    path('M-11 -34Q0 -21 11 -34', null, 1.3)
    oval(0, -27, 5, 5, gold, 1)
    text('★', 0, -27, 7)
  })
}

function block(x, y, z, col, n) {
  at(x, y, z, 0, () => {
    path('M-29 -76L-10 -89H41L26 -76Z', cream)
    path('M26 -76L41 -89V-8L26 2Z', rust)
    rect(-29, -76, 55, 78, col)
    rect(-23, -70, 42, 14, navy, 2)
    text(n, -2, -62, 10, gold, 39)
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < 3; i++) {
        rect(15 * i - 22, 16 * j - 50, 9, 10, (i + j) % 3 ? ink : cream, 1, 0.85)
      }
    }
    for (let i = 0; i < 4; i++) {
      line(30, 5 * i - 44, 37, 5 * i - 50, 1.4)
    }
    line(-7, -87, -12, -99, 1.9)
    oval(-12, -99, 3, 3, red)
  })
}

function cone(x, y, z) {
  at(x, y, z, 0, () => {
    rect(-11, -3, 22, 5, red, 1)
    path('M-8 -3L0 -25L8 -3Z', red, 1.25)
    path('M-5 -10L-3 -16H3L5 -10Z', cream, 0.85)
  })
}

function record(x, y, z) {
  at(x, y, z, -0.24, () => {
    oval(0, 0, 19, 19, ink, 1)
    oval(0, 0, 13, 13, null, 1, '#57646b')
    path('M-14 -8L-6 -3L-5 -6L-10 -14M14 8L6 3L5 6L10 14', cream, 0)
    oval(0, 0, 6, 6, red)
    oval(0, 0, 1.5, 1.5, cream, 0.5)
  })
}

export function backdrop(canvas, w, h, ox, oy, z, level) {
  const ctx = context(canvas)
  ctx.save()
  ctx.translate(ox, oy)
  ctx.scale(z, z)
  const l = -ox / z - 10,
    r = (w - ox) / z + 10,
    top = -oy / z - 10,
    bottom = (h - oy) / z + 10
  rect(l, top, r - l, bottom - top, navy, 0, 0)
  for (let i = 0; i < 140; i++) {
    const x = ((277 * i) % 1421) - 505,
      y = 170 - ((53 * i) % 470)
    i % 9 === 0 ? star(x, y, 4, cream) : oval(x, y, 0.7, 0.7, cream, 0)
  }
  oval(115, 94, 38, 38, '#ffdb58')
  face(106, 75, 0.9)
  for (let i = -6; i <= 6; i++) {
    mountain(68 + 120 * i, 196 + (i % 3) * 11, 1 + 0.12 * Math.cos(i), [ice, red, '#ffd23f'][(i + 6) % 3])
    cloud(20 + 131 * i, 112 + 28 * Math.sin(11 * i), 0.64)
  }
  path('M' + l + ' 174Q70 132 394 198L' + r + ' 164V' + bottom + 'H' + l + 'Z', '#ffbd50')
  for (let i = -10; i <= 10; i++) {
    tree(42 * i + 11, 179 + 11 * Math.cos(i), 0.42 + 0.12 * Math.sin(i), [red, gold, ice, pink][(i + 12) % 4])
  }
  for (let i = 0; i < 4; i++) {
    at(190, 273 + 195 * i, 1, -0.15, () => {
      rect(-1600, 0, 3200, 141, '#9b3e20', 0, 1)
      rect(-1600, -6, 3200, 141, i % 2 ? '#f97832' : '#f66229', 0, 1)
      for (let n = -45; n <= 45; n++) {
        line(34 * n, 117, 34 * n + 18, 117, 2.6, '#ffb144')
      }
    })
  }
  for (let i = -9; i <= 9; i++) {
    if (!(i >= 0 && i <= 3)) {
      for (let j = 0; j < 4; j++) {
        const x = 104 * i + (j % 2) * 31,
          y = 253 + 169 * j + 20 * Math.cos(8 * i + j)
        block(x, y, 1.45, [cream, ice, gold, pink][(i + j + 40) % 4], ['BOP', 'RELAY', 'PLAY', 'CLUB'][j])
        tree(x - 37, y + 41, 0.97, j % 2 ? gold : red)
        pedestrian(x + 33, y + 55, 0.8, ice, !1, j % 2)
      }
    }
  }
  if (level.arcade) {
    for (const side of [0, 1]) {
      block(side ? 363 : 19, 230, 0.91, side ? gold : cream, side ? '24 H' : 'HOT!')
      tree(side ? 346 : 26, 343, 0.79, side ? pink : ice)
      pedestrian(side ? 364 : 24, 398, 0.65, side ? pink : cream, side, !1)
      block(side ? 363 : 24, 565, 0.82, side ? pink : ice, 'BEAT')
      cone(side ? 333 : 61, 555, 0.82)
    }
    path('M131 185Q192 196 257 184M131 190Q192 201 257 189', null, 1.3)
  } else if (1 === level.id) {
    block(32, 318, 1.18, cream, '24:00')
    block(344, 290, 1.16, gold, 'RADIO')
    block(306, 326, 0.84, ice, 'FM')
    tree(80, 311, 0.9, red)
    tree(350, 335, 0.85, ice)
    tree(28, 383, 1.12, ice)
    tree(296, 270, 0.65, gold)
    tree(72, 417, 0.67, gold)
    pedestrian(76, 359, 0.78, pink, !1)
    pedestrian(313, 395, 0.9, cream, !0, !0)
    cone(270, 391, 0.82)
    cone(48, 426, 0.7)
    path('M345 520C415 585 300 591 308 612S364 624 369 586', null, 3)
    at(321, 514, 1.24, -0.09, () => {
      path('M-40 4L-20 -11H41L20 4Z', cream)
      path('M20 4L41 -11V38L20 55Z', rust)
      rect(-40, 4, 60, 51, ice, 3)
      record(-11, 30, 1)
      rect(-30, -16, 38, 14, gold, 1)
      text('DISCO', -11, -9, 9)
      for (let i = 0; i < 3; i++) {
        line(26, 11 + 5 * i, 35, 4 + 5 * i, 1.7)
      }
    })
    pedestrian(317, 510, 1.27, ice, !0, !0)
    block(31, 543, 1, red, 'GO!')
    tree(46, 589, 1.33, pink)
    pedestrian(96, 592, 0.87, gold, !1)
    cloud(148, 146, 0.65)
    star(255, 224, 7, gold)
  } else {
    for (const [x, y, k] of [
      [21, 236, ice],
      [364, 247, red],
      [20, 421, gold],
      [373, 464, ice],
      [113, 615, pink],
      [232, 585, gold],
    ]) {
      Object.values(level.ports).some(([a, b]) => Math.hypot(a - x, b - y) < 75) || tree(x, y, 0.68, k)
    }
    if (level.id < 4) {
      3 === level.id && block(37, 545, 1.1, cream, 'RADIO')
      pedestrian(136, 541, 1.16, ice, !0, !0)
      tree(25, 572, 1.12, red)
      tree(264, 593, 0.85, gold)
      block(355, 406, 0.69, pink, 'BOP')
    }
    if (2 === level.id) {
      block(287, 540, 1.37, gold, 'DISCO')
      pedestrian(262, 572, 0.98, pink, !1, !0)
    }
    if (level.id >= 4) {
      pedestrian(35, 405, 0.62, pink, !0)
      cone(339, 411, 0.74)
      cone(363, 409, 0.52)
    }
  }
  for (let i = 0; i < 9; i++) {
    const x = (131 * i + 12) % 390,
      y = 215 + ((73 * i) % 391)
    if (Object.values(level.ports).every(([X, Y]) => Math.hypot(X - x, Y - y) > 69)) {
      path('M' + x + ' ' + y + 'l6 -4h7v7l-5 4h-8Z', '#ff9f29', 1)
      line(x, y, x + 8, y, 1)
      line(x + 8, y, x + 8, y + 7, 1)
    }
  }
  for (const [x, y, X, Y] of level.blocks) {
    const h = Y - y,
      w = X - x
    rect(x + 2, y + 4, w, h, '#6b3222', 2)
    rect(x, y, w, h, ink, 3)
    at(x + (w < h ? w : 0), y, 1, w < h ? Math.PI / 2 : 0, () => {
      for (let i = 4; i < Math.max(w, h) - 19; i += 22) {
        path('M' + i + ' 4h10l7 ' + (Math.min(w, h) - 8) + 'h-10Z', '#ffbd22', 0)
      }
    })
    for (const [a, b] of [
      [x + 4, y + 4],
      [X - 4, Y - 4],
    ]) {
      oval(a, b, 1.8, 1.8, cream, 0.7)
    }
  }
  festival(level)
  ctx.restore()
}

export function saucer(x, y, z, open, t) {
  at(x, y, z, 0, () => {
    oval(-2, 26, 41, 5, '#4018113d', 0)
    at(0, 2 * Math.sin(3 * t) - 4, 1, 0, () => {
      line(0, -26, 3, -40, 2)
      oval(3, -40, 4, 4, red)
      path('M-29 1Q-28 -34 0 -33Q27 -34 29 0Z', gold, 2)
      path('M-22 -16Q-20 -25 -12 -26', null, 3, cream)
      face(1, -16, 1.24, open)
      path('M-48 2Q-43 -9 0 -6Q43 -9 48 2L39 14Q0 24 -38 14Z', red, 2)
      path('M-48 2Q0 12 48 2L44 8Q0 17 -44 8Z', cream, 1.4)
      for (const k of [-1, 1]) {
        oval(35 * k, 3, 4, 3, open ? gold : ice, 1.25)
      }
      if (open) {
        oval(0, 12, 22, 13, ink, 2)
        oval(0, 16, 13, 6, pink, 0)
        path('M-14 4L-9 10L-6 3M6 3L10 10L14 4', cream, 1)
        for (const k of [-1, 1]) {
          star(55 * k, 4 * Math.sin(5 * t) - 6, 6, gold, t)
        }
      } else {
        rect(-18, 3, 36, 12, ink, 4)
        line(-11, 9, 11, 9, 2, cream)
        rect(-5, 4, 10, 9, gold, 2, 1)
        path('M-3 4V2Q0 -5 3 2V4', null, 2)
      }
    })
  })
}

export function basket(x, y, z, t = 0) {
  at(x, y, z, t, () => {
    path('M-19 1L-12 25Q0 29 12 25L19 1Z', '#b7e8df', 1.8)
    for (let i = -12; i <= 12; i += 8) {
      line(i - 4, 3, 0.6 * i + 5, 24, 3.2, ink)
      line(i + 4, 3, 0.6 * i - 5, 24, 3.2, ink)
      line(i - 4, 3, 0.6 * i + 5, 24, 1.8, cream)
      line(i + 4, 3, 0.6 * i - 5, 24, 1.8, cream)
    }
    oval(0, 0, 22, 6, red, 1.9)
    oval(0, -1, 17, 2.5, ink, 1)
  })
}

const schemes = {
  F: [cream, '#b53b23', 'K.O.!', red],
  B: [ice, '#286f81', 'SLAM', red],
  A: [gold, rust, 'DISCO', ice],
  D: [pink, rust, 'BOM!', gold],
  C: [cream, sea, 'REMIX', ice],
  G: [gold, rust, 'POP!', red],
  E: [ice, sea, 'BASS', pink],
}

export function arrow(x, y, dir, size, col = gold) {
  at(
    x,
    y,
    size,
    {
      '↑': 0,
      '→': Math.PI / 2,
      '↓': Math.PI,
      '←': -Math.PI / 2,
    }[dir],
    () => {
      path('M-6 13V0H-14L0 -15L14 0H6V13Z', col, 2.25)
      line(-5, -4, 0, -9, 1.75, cream)
    },
  )
}

export function machine(k, x, y, dir, lit, focus, must, t, power = 0) {
  const [base, side, label, accent] = schemes[k]
  at(x, y, 1, 0, () => {
    oval(-6, 61, 53, 9, '#511d1859', 0)
    c.scale(1 + 0.055 * power, 1 - 0.055 * power)
    path('M-40 -41L-26 -52H46L33 -41Z', cream)
    path('M33 -41L46 -52V-8L42 3L48 16V54L34 62L29 23Z', side, 1.9)
    path('M-40 -41H33V-6L30 7L35 20V59Q35 63 31 63H-36Q-41 63 -41 59V21L-36 6L-40 -5Z', base, 2)
    rect(-37, -38, 67, 16, ink, 2)
    text(label, -4, -29, 13.5, lit ? gold : cream, 46)
    for (let i = -1; i <= 1; i += 2) {
      oval(28 * i - 4, -30, 2, 2, lit ? red : '#77665c', 0)
      rect(25 * i - 5, 23, 10, 2.4, ink, 1, 0)
    }
    for (let i = 0; i < 3; i++) {
      line(37, 4 * i - 21, 42, 4 * i - 25, 1.5)
    }
    path('M-36 11H30L35 21H-41Z', accent)
    line(-26, 16, -27, 9, 2)
    oval(-27, 9, 3.4, 3.3, red, 1.2)
    for (let i = 0; i < 3; i++) {
      oval(5 + 7 * i, 16, 2.5, 1.8, i % 2 ? gold : cream, 0.9)
    }
    rect(-31, 29, 40, 26, ink, 3, 1.4)
    rect(14, 27, 14, 23, cream, 1, 1.2)
    rect(17, 30, 8, 11, ink, 1, 0.6)
    line(21, 32, 21, 38, 1.3, gold)
    rect(17, 44, 8, 3, red, 1, 0.8)
    for (let i = 0; i < 5; i++) {
      line(38, 27 + 4 * i, 44, 23 + 4 * i, 0.95)
    }
    if ('A' === k || 'C' === k) {
      record(-11, 42, 0.62)
    } else {
      for (const i of [-1, 1]) {
        oval(9 * i - 11, 42, 7.8, 7.8, side, 0.9)
        oval(9 * i - 11, 42, 5, 5, accent, 0.8)
        oval(9 * i - 11, 42, 2, 2, ink, 0)
      }
    }
    if ('F' === k || 'G' === k) {
      path('M-15 -49Q-20 -67 -5 -69Q12 -71 14 -49Z', pink)
      if (lit) {
        face(0, -58, 0.67)
      } else {
        path('M-8 -58q3 3 6 0M3 -58q3 3 6 0', null, 1.4)
        oval(0, -54, 1.5, 1.2, ink, 0)
      }
      glove(27 + 26 * power, -52, 1 + 0.22 * power, 1.25 + 0.3 * power)
    } else if ('B' === k) {
      rect(-20, -70, 42, 24, cream, 3)
      rect(-10, -66, 20, 17, null, 1, 1.7, red)
      basket(1, -55 - 10 * power, 0.88, 0.4 * -power)
    } else {
      'D' === k || 'E' === k
        ? at(2, -56 - 3 * power, 1, -0.09, () => {
            rect(-16, -6, 32, 15, red, 3)
            for (let i = 0; i < 3; i++) {
              path('M' + (10 * i - 15) + ' -3l5 10l5 -10', null, 1.6, gold)
            }
            oval(0, -6, 16, 5, cream)
            line(-20, -18, -3, -5, 2.6)
            line(22, -19, 4, -5, 2.6)
            oval(-20, -18, 3, 3, gold)
            oval(22, -19, 3, 3, gold)
          })
        : record(1, -58, 0.83)
    }
    rect(-33, -20, 59, 32, navy, 5, 2)
    if (lit) {
      focus || arrow(-2, -4, dir, 0.94, cream)
    } else {
      rect(-22, -9, 42, 13, '#4c3933', 6, 1.4, cream)
      rect(-17, -5, 32, 5, ink, 2, 0.7, gold)
      if (must) {
        star(26, -16, 9, gold, 0.1)
        oval(26, -16, 2, 2, cream, 0.6)
      }
    }
  })
}

export function hand(x, y, t, stretch, dir, showCoin = !0) {
  const bob = 2 * Math.sin(4 * t)
  at(x, y, 1, 0, () => {
    oval(-3, 63, 45, 7, '#55131160', 0)
    rect(-35, 35, 70, 25, rust, 7, 2)
    rect(-36, 32, 72, 23, red, 7, 2)
    rect(-31, 37, 62, 12, cream, 3, 1.2)
    for (let i = -2; i <= 2; i++) {
      line(11 * i - 2, 40, 11 * i + 2, 46, 2)
    }
    const xx = -Math.cos(dir) * stretch,
      yy = -Math.sin(dir) * stretch + bob
    for (let j = 0; j < 5; j++) {
      const k = j / 5
      oval(xx * k, 34 + (yy - 32) * k, 14, 4, ice, 1.8)
    }
    glove(xx - 3, yy + 6, 1.16, -0.2)
    showCoin && coin(xx, yy - 7, 1.07, t)
  })
}

export function ripple(x, y, amt, col) {
  oval(x, y, 26 + 18 * amt, 26 + 18 * amt, null, 2.5, col)
  for (let i = 0; i < 8; i++) {
    const a = 0.25 * Math.PI * i,
      r = 31 + 19 * amt
    line(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * (r + 9), y + Math.sin(a) * (r + 9), 3, col)
  }
}

export function booth(x, y, color, title) {
  at(x, y, 1, 0, () => block(0, 0, 1.4, color, title))
}

export function crowd(x, y, z, col, flip) {
  pedestrian(x, y, z, col, flip, !0)
}

function festival(level) {
  path('M-62 -4Q189 114 455 -14', null, 1.6, cream)
  for (let i = 0; i < 14; i++) {
    const t = 0.136 + 0.056 * i
    const x = -62 * (1 - t) ** 2 + 378 * t * (1 - t) + 455 * t * t,
      y = -4 * (1 - t) ** 2 + 228 * t * (1 - t) - 14 * t * t
    at(x, y, 0.8, 0.35 - 0.74 * t, () => {
      path('M-8 0H8L2 15Z', [gold, red, ice, cream][i % 4], 1.3)
      oval(0, 4, 1, 1, ink, 0)
    })
  }
  if (level.arcade) {
    for (const side of [0, 1]) {
      tree(side ? 367 : 17, 735, 1.17, side ? pink : ice)
      block(side ? 307 : 86, 776, 1.07, side ? gold : cream, side ? 'BOOM' : 'BEAT')
      pedestrian(side ? 261 : 126, 744, 1.06, side ? ice : pink, side, !0)
      record(side ? 339 : 49, 697, 1.09)
    }
    path('M180 680C95 694 202 718 178 738S284 735 201 694', null, 3.1)
  } else if (8 !== level.id && 12 !== level.id) {
    at(197, 688, 1, -0.09, () => {
      path('M-81 -20H66L71 -10V14H-76Z', rust)
      rect(-81, -21, 147, 30, gold, 4, 2)
      for (let i = 0; i < 11; i++) {
        rect(9 * i - 77, -17, 9, 22, cream, 1, 0.95)
        i % 7 !== 2 && i % 7 !== 6 && rect(9 * i - 71, -17, 5, 13, ink, 1, 0.8)
      }
      for (let i = 0; i < 3; i++) {
        oval(31 + 13 * i, -7, 5, 5, [red, ice, pink][i])
      }
      path('M70 4C115 50 145 -12 98 11S67 56 84 65', null, 3)
    })
    if (2 !== level.id) {
      pedestrian(159, 661, 0.75, pink, !0, !0)
      pedestrian(237, 658, 0.6, cream, !1)
      star(207, 625, 6, gold, 0.23)
    }
    cone(80, 697, 1)
    cone(55, 687, 0.73)
    tree(349, 716, 0.9, ice)
  }
}

export function hop(x, y, t, col) {
  at(x, y, 1, 0, () => {
    line(-5, 0, 0, -4, 2, ink)
    line(0, -4, 6, 0, 2, ink)
    at(0, -13 - 5 * Math.abs(Math.sin(t)), 1, 0.18 * Math.sin(t), () => {
      path('M-11 6Q-15 -7 -6 -12Q13 -17 12 5Q5 11 -11 6Z', col, 1.25)
      face(0, -4, 0.65)
      line(-10, -2, -16, -9, 1.6)
      line(11, -2, 15, -11, 1.6)
    })
  })
}
