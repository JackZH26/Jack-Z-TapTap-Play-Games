import {
  context,
  at,
  rect,
  oval,
  line,
  text,
  path,
  coin,
  star,
  machine,
  glove,
  basket,
  hop,
  booth,
  crowd,
  saucer,
  red,
  cream,
  ice,
  ink,
  navy,
  pink,
  gold,
  rust,
} from './art.js'

import { timing, position, acts, labels } from './pulse.js'

export function heart(x, y, z, color = red) {
  at(x, y, z, 0, () => {
    path('M0 26C-10 17 -36 2 -29 -17Q-20 -34 0 -18Q19 -35 29 -17C37 2 12 17 0 26Z', color, 2.5)
    path('M-22 -10Q-21 -17 -14 -17', null, 4, cream)
  })
}

export function beast(x, y, z, t, mouth = 0) {
  at(x, y, z, 0.065 * Math.sin(3 * t), () => {
    for (const side of [-1, 1]) {
      at(25 * side, 1, 0.75, side * Math.sin(6 * t) * 0.45, () => {
        path(
          side < 0
            ? 'M5 -4L-25 -22Q-25 -8 -16 -7L-22 -7Q-20 6 -10 5Q-14 14 6 8Z'
            : 'M-5 -4L25 -22Q25 -8 16 -7L22 -7Q20 6 10 5Q14 14 -6 8Z',
          cream,
          2,
        )
      })
    }
    heart(0, 2, 1, rust)
    heart(0, 0, 1)
    for (const side of [-1, 1]) {
      oval(10 * side, -8, 6.8, 8, cream, 1.5)
      oval(9 * side, -6 + mouth, 3, 4, ink, 0)
      oval(9 * side - 1, -7, 1, 1, cream, 0)
      oval(19 * side, 0, 3, 1.5, pink, 0)
    }
    at(0, 5 + 2 * mouth, 0.64 + 0.5 * mouth, 0, () => {
      oval(0, 0, 12, 4 + 5 * mouth, ink, 1.6)
      oval(0, 2 + 3 * mouth, 6, 1.8 + mouth, pink, 0)
      path('M-9 -3L-6 1L-4 -4M9 -3L6 1L4 -4', cream, 0.8)
    })
  })
}

function bus(x, y, z, a) {
  at(x, y, z, a, () => {
    for (const k of [-1, 1]) {
      oval(20 * k, 17, 8, 8, ink)
      oval(20 * k, 17, 4, 4, ice)
    }
    rect(-34, -18, 68, 34, gold, 7, 2)
    rect(-34, 6, 68, 7, red, 2)
    for (let i = -1; i <= 1; i++) {
      rect(21 * i - 9, -14, 18, 17, ice, 3)
      line(21 * i - 6, -5, 21 * i, -11, 1.6, cream)
    }
    rect(-10, -23, 20, 8, ink, 2)
    text('GO!', 0, -18, 7, gold)
    oval(29, 10, 3, 3, cream)
    path('M-12 8Q-4 19 6 8Q-1 12 -12 8Z', ink)
  })
}

function volcano(x, y, z, open) {
  at(x, y, z, 0, () => {
    path('M-40 25L-12 -25H12L42 25Q0 31 -40 25Z', red, 2.4)
    path('M-26 0L-12 -25H12L28 2L11 -9Q7 8 2 -13L-5 -4L-10 -12Z', cream, 1.3)
    oval(0, -24, 13, 5, ink)
    oval(0, -22, 10, 2, open ? gold : rust, 0)
    for (const i of [-1, 1]) {
      oval(10 * i, 8, 2, 3, ink, 0)
    }
    oval(0, 15, 5, open ? 7 : 3, ink)
  })
}

function pine(x, y, z, ang) {
  at(x, y, z, ang, () => {
    rect(-5, 10, 10, 29, rust, 2)
    path('M-30 23L-16 1H-24L-10 -16H-15L0 -43L17 -16H11L24 3H16L30 23Q0 31 -30 23Z', ice, 2)
    path('M-16 1Q-1 7 16 2M-11 -16Q-1 -11 11 -16', null)
    for (const i of [-1, 1]) {
      oval(8 * i, -6, 1.7, 3, ink, 0)
    }
    path('M-6 10Q2 20 7 9Z', pink)
    star(0, -40, 9, gold, 0.3)
  })
}

function station(k, x, y, t, power, used) {
  at(x, y, 0.89 + 0.24 * power, 0.027 * Math.sin(4 * t) + 0.095 * power, () => {
    oval(0, 41, 45, 8, '#59231c60', 0)
    if ('F' === k || 'B' === k) {
      at(0, 10, 0.81, 0, () => machine(k, 0, 0, '↑', used, !0, !1, t, power))
      'F' === k ? glove(0, 3, 0.88, 0.35) : basket(0, 4, 0.88)
    } else if ('C' === k) {
      bus(0, 4, 1.22 + 0.3 * power, -0.09 - 0.45 * power)
    } else if ('D' === k) {
      crowd(0, 42, 1.18 + 0.4 * power, ice, !0)
      text('♫', 29, -30, 25, cream, 28, 3)
    } else {
      'T' === k ? pine(0, 0, 1.09, 0.05 + 0.4 * power) : volcano(0, 0, 1.07 + 0.35 * power, power)
    }
    used && star(-29, -27, 9, gold, -0.23)
  })
}

function banner(x, y, msg, bg = ink, fg = cream, size = 14, width = 120) {
  rect(x - width / 2 + 1, y - 11, width, 27, ink, 6)
  rect(x - width / 2, y - 14, width, 26, bg, 6, 2, bg === ink ? cream : ink)
  text(msg, x, y, size, fg, width - 8)
}

function spectacle(c, p, t, still) {
  const fx = p.fx
  if (!fx) {
    return
  }
  const h = (p.tick - fx.tick) / 60,
    z = Math.min(1, 5 * h) * Math.min(1, p.special / 22)
  if (p.special > 0) {
    const { x, y } = fx
    const v = still ? 0 : h,
      spin = Math.sin(12 * v)
    c.save()
    c.globalAlpha = Math.min(2 * z, 1)
    for (let j = 0; j < 12; j++) {
      const r = 42 + 110 * v,
        angle = 0.524 * j
      star(
        x + r * Math.sin(angle),
        y - r * Math.cos(angle) + v * v * 44,
        3 + (j % 6),
        [cream, gold, pink, ice][j % 4],
        5 * v + j,
      )
    }
    switch (p.show) {
      case 'piano':
        for (let j = 0; j < 6; j++) {
          text('♪', 46 + 60 * j, 520 - 190 * v + 24 * Math.sin(j), 43, j % 2 ? gold : cream, 50, 4)
        }
        break

      case 'F':
      case 'dunk':
        at(193, 332, 1.28 * z, -0.53, () => {
          for (let i = 0; i < 8; i++) {
            oval(18 * i - 146, 0, 13, 29, i % 2 ? cream : ice, 2.8)
          }
          glove(8, 0, 2.39, 1.6)
          if ('dunk' === p.show) {
            basket(72, -24, 2.3, 0.55)
            coin(75, 91 * v - 85, 1.7, t)
          }
          for (const side of [-1, 1]) {
            at(51 + 41 * v, side * (49 + 56 * v), 1, side * v * 1.8, () => {
              rect(-36, -15, 66, 32, navy, 4, 3)
              text(side < 0 ? 'HE' : 'ART', -3, 1, 22, gold)
            })
          }
        })
        break

      case 'B':
        basket(195, 339, 3.9, -0.25 * spin)
        break

      case 'T':
        pine(199, 364, 3, 0.24 * spin)
        break

      case 'C':
      case 'orbit':
        at(195, 395 - 151 * v, 2.4, -0.46, () => {
          beast(0, -29, 1.2, t, 1)
          bus(0, 0, 1, 0)
        })
        break

      case 'V':
      case 'corn':
        volcano(195, 408, 2.45, 1)
        for (let j = 0; j < 15; j++) {
          const d = (v + 0.09 * j) % 1
          at(195 + Math.sin(4 * j) * d * 197, 340 - 672 * d * (1 - d), 0.78, 6 * d, () => {
            if ('corn' === p.show) {
              oval(-7, 0, 9, 10, cream)
              oval(7, 0, 9, 9, cream)
              oval(1, -8, 9, 9, cream)
              oval(0, 1, 6, 6, gold, 0.9)
            } else {
              coin(0, 0)
            }
          })
        }
        break

      case 'D':
      case 'vinyl':
        oval(194, 322, 108, 108, ink)
        for (let i = 0; i < 9; i++) {
          oval(194, 322, 43 + 7 * i, 43 + 7 * i, null, 1.6, ice)
        }
        crowd(195, 413, 2.9, ice, !1)
        glove(105, 280 + 30 * spin, 1.44)
        glove(279, 271 - 30 * spin, 1.5)
        break

      case 'ufo':
        path('M161 216L77 504Q192 545 323 494L231 216Z', '#fff9be9c', 2, cream)
        at(195, 436 - 150 * v, 1.17, 0.4 * v, () => booth(0, 0, cream, 'HELP!'))
        saucer(195, 204, 2.33, !0, t)
    }
    c.restore()
  }
  if (h < 0.86 && fx.name) {
    const x = Math.max(90, Math.min(300, fx.x)),
      y = Math.max(146, fx.y - 56 - 21 * h)
    at(x, y, 1 + 0.24 * Math.sin(Math.min(5 * h, 1) * Math.PI), -0.095, () => {
      const msg = fx.name + (fx.bonus ? ' +' + fx.bonus : '')
      text(msg, 0, 0, 24, 'oops' === fx.type ? cream : gold, 175, 6)
    })
  }
}

function swallow(c, p, t, still) {
  const a = still || 'finale' !== p.status ? 1 : Math.min(1, p.age / 38),
    open = 'bank' === p.status || 'won' === p.status
  const jaws = open ? Math.max(0, 1 - p.age / 45) : a
  c.save()
  c.globalAlpha = 0.68 * a
  rect(-200, 50, 800, 610, navy, 0, 0)
  c.restore()
  beast(195, 246, 1.4 + 2.45 * a, t, jaws)
  for (let i = 0; i < 10; i++) {
    const k = still ? 0.55 : open ? Math.min(1, (p.age + 3 * i) / 68) : ((p.age + 8 * i) % 80) / 80
    const f = open ? 1 - k : k
    at(
      195 + (1 - f) * (i % 2 ? -163 : 163),
      281 + (1 - f) * (158 + 17 * i),
      0.9 - 0.7 * f,
      f * (i % 2 ? 2 : -2),
      () => {
        i % 3 === 1
          ? bus(0, 0, 1, 0)
          : i % 3 === 2
            ? booth(0, 0, i % 2 ? cream : gold, '?!')
            : crowd(0, 0, 1.7, ice, !1)
      },
    )
    open && coin(195 + Math.cos(8 * i) * k * 190, 273 - 140 * Math.sin(3 * k) + 260 * k * k, 1.13, t)
  }
  coin(195, open ? 224 : 457 - 159 * a, 1.5, t)
  open && text((p.bet ? '双倍！' : '入袋！') + ' +' + p.payout, 195, 414, 34, gold, 310, 7)
}

function keyboard(x, y, bounce, active, t) {
  at(x, y, 1, 0, () => {
    rect(-131, -10, 262, 41, ink, 11, 2)
    rect(-131, -14, 262, 39, active ? ice : red, 9, 2)
    for (let j = 0; j < 15; j++) {
      const high = bounce ? 15 * Math.sin(10 * t + j) : active ? 4 : 0
      rect(16 * j - 120, -8 - high, 16, 26, active ? gold : cream, 2, 1.45)
      j % 7 !== 2 && j % 7 !== 6 && j < 14 && rect(16 * j - 110, -8 - high, 10, 14, ink, 1, 0.8)
    }
  })
}

function ring(c, x, y, r, col) {
  oval(x, y, r, r, null, 7, ink)
  oval(x, y, r, r, null, 3.7, col)
  for (let i = 0; i < 4; i++) {
    at(x, y, 1, (i * Math.PI) / 2, () => path('M-7 ' + (-r - 7) + 'h14l-7 11Z', col, 1.5))
  }
}

export function drawPulse(c, p, ui, reduce) {
  const t = reduce ? 0 : ui.time,
    r = timing(p),
    [x, y] = p.ports[p.target]
  const spike = 'spike' === r,
    live = ['early', 'late', 'perfect'].includes(r)
  const stage = 3 === p.mode ? '巨物周赛' : acts[p.rule],
    ready = 'ready' === p.status,
    air = 'flying' === p.status
  const finale = ['finale', 'choice', 'won', 'bank'].includes(p.status)
  const rescue = 'fall' === p.status
  const power = reduce ? 0 : Math.max(0, 1 - (p.tick - (p.fx?.tick ?? -99)) / 22)
  c.save()
  power > 0.5 && c.translate(3 * Math.sin(68 * t) * power, 2 * Math.cos(61 * t) * power)
  if (3 === p.rule) {
    rect(-55, 70, 500, 565, '#42237032', 0, 0)
    for (let i = 0; i < 18; i++) {
      oval((73 * i) % 390, 631 - ((47 * t + 53 * i) % 512), 2 + (i % 7), 2 + (i % 7), null, 1, cream)
    }
  }
  ;(1 !== p.rule && 4 !== p.rule) || 'taxi' === r || bus(465 - ((130 * t) % 540), 427, 0.72, -0.15)
  if (!finale) {
    beast(195, 98, (3 === p.mode ? 1.6 : 1.04) + 0.07 * Math.sin(6 * t), t, p.bet ? 0.88 : 0.2)
    banner(81, 99, p.bet ? '双倍追击' : p.stage + '  ' + stage, p.bet ? red : cream, p.bet ? cream : ink, 14, 120)
    banner(309, 99, '待收 ' + p.pot, gold, ink, 15, 111)
    for (let i = 0; i < p.need; i++) {
      heart(195 + 21 * (i - (p.need - 1) / 2), 139, 0.285, p.chain > i ? red : cream)
    }
  }
  for (const [k, [X, Y]] of Object.entries(p.ports)) {
    station(k, X, Y, t, p.fx?.key === k ? power : 0, p.used.includes(k))
  }
  for (let i = 0; i < Math.min(12, p.hits + 2); i++) {
    hop(i % 2 ? 367 - 27 * (i >> 1) : 23 + 27 * (i >> 1), 631, 6 * t + i, [cream, ice, gold, pink][i % 4])
  }
  keyboard(195, 582, 'piano' === p.show && p.special, rescue && 'save' === r, t)
  if (ready || air) {
    const aim = ui.aim || p.target,
      [X, Y] = p.ports[aim]
    c.save()
    c.setLineDash([2, 11])
    c.beginPath()
    c.moveTo(p.x, p.y)
    if (ready) {
      c.quadraticCurveTo((X + p.x) / 2, Math.min(Y, p.y) - 70, X, Y)
    } else {
      for (let i = p.age; i <= p.duration; i += 4) {
        c.lineTo(...position(p, i / p.duration))
      }
    }
    c.strokeStyle = ink
    c.lineWidth = 6
    c.stroke()
    c.strokeStyle = cream
    c.lineWidth = 3.8
    c.stroke()
    c.restore()
    if (ready) {
      ring(0, X, Y, 41 + 3 * Math.sin(4 * t), gold)
      p.hits || p.misses || text('心动时刻', 195, 63, 23, gold, 157, 6)
      banner(195, 513, p.misses ? '再投一次' : ui.drag ? '松手发射' : '点一下发射', ink, cream, 16, 122)
      for (let i = 0; i < 2; i++) {
        at(195, 541 - 11 * i - 4 * Math.sin(6 * t), 1, 0, () => path('M-9 4L0 -3L9 4', null, 4, cream))
      }
    } else {
      const rad = Math.max(31, 31 + 42 * (1 - p.age / p.duration))
      oval(x, y, 32, 32, null, 3.5, ink)
      ring(0, x, y, rad, spike ? red : live ? gold : cream)
      if (spike) {
        for (let i = 0; i < 12; i++) {
          at(x, y, 1, (i * Math.PI) / 6, () => path('M-8 -40L0 -57L8 -40Z', red, 2))
        }
      }
      live || spike
        ? banner(
            x,
            y + 59,
            spike ? '别点！' : 'perfect' === r ? '正中！' : '快点！',
            spike ? red : gold,
            ink,
            15,
            79,
          )
        : p.flash && banner(x, y + 58, '再等等', cream, ink, 14, 84)
    }
  }
  if (rescue) {
    banner(
      195,
      465,
      'save' === r ? '点！救回来' : '落到琴键再点',
      'save' === r ? gold : ink,
      'save' === r ? ink : cream,
      18,
      165,
    )
    for (let i = 0; i < 2; i++) {
      line(74, 496 + 88 * i, 316, 496 + 88 * i, 3, cream)
    }
  }
  ready || finale || spectacle(c, p, t, reduce)
  2 === p.streak && p.special && 'ufo' !== p.show && !finale && saucer(195, 197, 1.1, !0, t)
  if (air && ui.aim) {
    const [a, b] = p.ports[ui.aim]
    star(a + 28, b - 22, 13, ice, t)
    banner(a, b - 48, labels[ui.aim], ice, ink, 13, 73)
  }
  if ('taxi' === r) {
    bus(p.x, p.y + 27, 1, 0.07)
    banner(Math.max(78, Math.min(312, p.x)), p.y - 43, '点搭车 +120', ice, ink, 15, 119)
  }
  if (!finale) {
    const clues = ['拳馆接篮筐', '巴士接耳机', '松树接火山', '连续正中两拍']
    const challenge = clues[(p.stage - 1) % 4]
    const message =
      p.prev && p.chain ? '正中 × ' + p.streak + '   /   已接 ' + p.chain + ' 拍' : '试试  ' + challenge
    banner(195, 650, message, navy, cream, 14, 180)
  }
  if (finale) {
    'finale' === p.status && p.age < 34 && spectacle(c, p, t, reduce)
    swallow(c, p, t, reduce)
  } else if ('lost' !== p.status) {
    for (const [i, [X, Y]] of p.trail.entries()) {
      oval(X, Y, 2 + i, 2 + i, i % 2 ? gold : cream, 1.1)
    }
    const b = ready ? Math.min(ui.drag?.length || 0, 19) + 3 * Math.sin(5 * t) : 0
    oval(p.x, p.y + b, 22, 22, cream, 2.5)
    coin(p.x, p.y + b, 1.21, t)
    !ui.crowned ||
      ui.demo ||
      ui.replay ||
      at(p.x, p.y + b - 19, 0.83, -0.14, () => {
        path('M-12 0L-16 -14L-7 -8L0 -18L7 -8L16 -14L12 0Z', gold, 2.3)
        oval(0, -7, 3, 3, red, 1)
      })
    ;(ui.demo || ui.replay) && (live || ready) && glove(p.x + 38, p.y + 38, 1, -0.7)
  }
  c.restore()
}
