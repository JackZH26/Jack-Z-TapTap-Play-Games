import { makeBug } from './jewel.js'

const i18n = window.localText

const tr = (key, vars) => i18n.t('ui.' + key, vars)

const parts = ['tip', 'pin', 'spots']

const bug = makeBug(),
  canvas = document.querySelector('canvas'),
  bg = document.createElement('canvas')

let scale,
  x,
  y,
  dpr,
  px,
  wide,
  c = canvas.getContext('2d')

const gold = '#f4cf82',
  ink = '#132e30',
  mint = '#6effd0',
  rose = '#ff7c73',
  tau = 2 * Math.PI

const fill = (color) => {
  c.fillStyle = color
  c.fill()
}

function edge(color, w = 1) {
  c.lineWidth = w
  c.strokeStyle = color
  c.stroke()
}

function disc(x, y, r, col, stroke, w) {
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  col && fill(col)
  stroke && edge(stroke, w)
}

function box(x, y, w, h, r, col, stroke, l) {
  c.beginPath()
  c.roundRect(x - w / 2, y - h / 2, w, h, r)
  fill(col)
  stroke && edge(stroke, l)
}

function label(txt, x, y, size, color = gold, maxWidth) {
  c.fillStyle = color
  c.font = '800 ' + size + 'px "Segoe UI","Microsoft YaHei",sans-serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  maxWidth ? i18n.drawFitText(c, txt, x, y, maxWidth) : c.fillText(txt, x, y)
}

function gradient(g, colors) {
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
  return g
}

function shade(y, h, ...cols) {
  return gradient(c.createLinearGradient(0, y - h / 2, 0, y + h / 2), cols)
}

function glow(x, y, r, ...cols) {
  disc(x, y, r, gradient(c.createRadialGradient(x, y, 0, x, y, r), cols))
}

function shape(x, y, r, k, color, stroke, w = 1.6) {
  c.save()
  c.translate(x, y)
  c.beginPath()
  if ('heart' === k) {
    c.moveTo(0, r)
    c.bezierCurveTo(-1.95 * r, -0.3 * r, -0.64 * r, -1.48 * r, 0, -0.6 * r)
    c.bezierCurveTo(0.64 * r, -1.48 * r, 1.95 * r, -0.3 * r, 0, r)
  } else {
    for (let i = 0; i < 2 * k; i++) {
      let a = (Math.PI * i) / k,
        d = i % 2 ? r * (5 === k ? 0.5 : 0.7) : r
      c.lineTo(Math.sin(a) * d, -Math.cos(a) * d)
    }
  }
  c.closePath()
  fill(color)
  stroke && edge(stroke, w)
  c.restore()
}

function grove() {
  const w = innerWidth / scale,
    h = innerHeight / scale
  c.fillStyle = '#051920'
  c.fillRect(-w, -h, 2 * w, 2 * h)
  glow(0, 315, Math.max(520, 0.69 * w), '#308479', '#0c393b', '#041420')
  let seed = 123,
    rand = () => (seed = (16807 * seed) % 2147483647) / 2147483647
  for (let i = 0; i < 125; i++) {
    let a = rand() * tau,
      r = 190 + rand() * Math.max(w, h) * 0.7
    c.save()
    c.translate(Math.cos(a) * r, 324 + Math.sin(a) * r)
    c.rotate(a + 1.8 * rand() - 0.9)
    let l = 60 + 150 * rand()
    c.beginPath()
    c.moveTo(0, 0)
    c.quadraticCurveTo(0.34 * l, 0.35 * -l, l, 0)
    c.quadraticCurveTo(0.47 * l, 0.27 * l, 0, 0)
    fill(shade(0, 0.3 * l, '#31928077', '#07524799', '#00131fea'))
    edge('#8cd39620')
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(l, 0)
    edge('#e0cc7526', 1.6)
    c.restore()
  }
  for (let i = 0; i < 175; i++) {
    let a = rand() * w - w / 2,
      b = rand() * h + 320 - h / 2
    glow(a, b, 25 * rand() + 2, i % 3 ? '#b6ed792c' : '#ffbd5161', '#fbe65a00')
  }
  c.translate(wide ? 172 : 0, wide ? 166 : 326)
  wide && c.scale(0.94, 0.94)
  glow(0, 9, 210, '#000', '#010d17cf', '#03182000')
  const brass = gradient(c.createLinearGradient(-110, -150, 100, 151), [
    '#9e5d1d',
    '#ffedab',
    '#755130',
    '#ffc975',
    '#673310',
  ])
  disc(0, 0, 165, brass, '#382517', 3)
  disc(0, 0, 157, '#0c2b30', '#ffe5a4', 1.5)
  disc(0, 0, 140, '#10363b', brass, 2)
  glow(0, 0, 138, '#66b598', '#2f8178', '#155257', '#09323b')
  for (let i = 0; i < 120; i++) {
    c.rotate(tau / 120)
    c.fillStyle = i % 5 ? '#a7955a' : '#fbe293'
    c.fillRect(-0.8, 144, 1.6, i % 5 ? 4 : 9)
    i % 15 === 0 && shape(0, 148, 6, 4, gold)
    if (i % 10 === 0) {
      c.beginPath()
      c.arc(0, -73, 60, 1.09 * Math.PI, 1.91 * Math.PI)
      edge('#dbf5b526')
    }
  }
  disc(0, 0, 125, null, '#ffdf8436')
}

export function resize(s = {}) {
  const left = s.left || 0,
    top = s.top || 0
  const w = innerWidth - left - (s.right || 0),
    h = innerHeight - top - (s.bottom || 0)
  wide = w >= 1.24 * h
  const width = wide ? 700 : 360,
    height = wide ? 430 : 644
  scale = Math.max(0.1, Math.min(w / width, h / height))
  x = left + w / 2
  y = top + (h - height * scale) / 2
  const span = (width - 16) * scale
  Object.assign(document.querySelector('#anchor').style, {
    left: x - span / 2 + 'px',
    width: span + 'px',
    top: y + 'px',
    height: height * scale + 'px',
  })
  dpr = Math.min(devicePixelRatio, 2, Math.sqrt(2400000 / (innerWidth * innerHeight)))
  bg.width = canvas.width = Math.round(innerWidth * dpr)
  bg.height = canvas.height = Math.round(innerHeight * dpr)
  px = Math.min(720, Math.round(scale * dpr * 375))
  c = bg.getContext('2d')
  c.setTransform(scale * dpr, 0, 0, scale * dpr, x * dpr, y * dpr)
  grove()
  c = canvas.getContext('2d')
}

export function point(a, b) {
  return [(a - x) / scale, (b - y) / scale]
}

function pass(p, bad) {
  box(0, 101, 320, 91, 15, '#011d23ab')
  box(0, 96, 320, 90, 14, shade(96, 90, '#fff4cd', '#f6dda4', '#dfb16f'), '#975522', 2)
  box(0, 96, 309, 79, 10, '#fff4cd41', '#ac713b')
  for (let s of [-1, 1]) {
    disc(160 * s, 96, 9, ink)
    for (let i = 0; i < 8; i++) {
      box(49 * s, 68 + 8 * i, 1.5, 4, 1, '#b5884a')
    }
  }
  for (let i of [0, 1, 2]) {
    let xx = 97 * (i - 1)
    bad === i && box(xx, 96, 84, 76, 12, '#ff67559d', '#c52723', 3)
    label(tr(parts[i]), xx, 121, 18, '#63401e', 89)
  }
  for (let s of [-1, 1]) {
    c.beginPath()
    c.moveTo(-97, 102)
    c.quadraticCurveTo(5 * s - 97, 87, 18 * s - 97, 81)
    edge(ink, 3)
    p.tip
      ? shape(18 * s - 97, 80, 14, 5, '#ffbb19', '#743b17')
      : disc(18 * s - 97, 80, 11, '#ed2945', '#822427', 2)
  }
  shape(0, 84, 19, p.pin ? 'heart' : 4, p.pin ? '#ff3683' : '#27bfff', p.pin ? '#9a133b' : '#174078', 2)
  for (let i = 0; i < p.spots; i++) {
    disc(97 + 22 * (i - (p.spots - 1) / 2), 86, 8.8, '#14202b', '#a67031', 2)
  }
}

function button(s, active, guide) {
  let x = 84 * s,
    col = s > 0 ? mint : rose
  guide && box(x, 585, 160, 87, 36, '#fff0a3', '#f8cb71', 2)
  box(x, 588, 151, 74, 32, '#04151c', gold, 2)
  box(
    x,
    583,
    145,
    64,
    30,
    shade(583, 64, ...(s > 0 ? ['#17b995', '#086659'] : ['#e76055', '#922e3c'])),
    active ? 'white' : col,
    active ? 5 : 1.5,
  )
  label(tr(s > 0 ? 'admit' : 'reject'), x + 19, 584, 23, '#fff8d6', 74)
  c.save()
  c.translate(x - 35, 583)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.beginPath()
  if (s > 0) {
    c.moveTo(-11, 0)
    c.lineTo(-3, 9)
    c.lineTo(12, -10)
  } else {
    c.moveTo(-9, -9)
    c.lineTo(9, 9)
    c.moveTo(-9, 9)
    c.lineTo(9, -9)
  }
  edge('#fffadd', 5)
  c.restore()
}

function feedback(f, diff) {
  return f.ok
    ? tr(f.dir > 0 ? 'admitted' : 'spotted', {
        points: f.points,
      })
    : diff < 0
      ? tr(f.timeout ? 'timeoutMatch' : 'match')
      : tr(f.timeout ? 'timeoutMismatch' : 'mismatch', {
          part: tr(parts[diff]),
        })
}

export function isRanking(x, y) {
  return wide ? Math.abs(x - 172) < 145 && Math.abs(y - 365) < 35 : Math.abs(x) < 148 && Math.abs(y - 534) < 31
}

function header(q) {
  c.save()
  wide && c.translate(-170, 7)
  label(String(q.index + 1).padStart(2, '0') + ' / 18', -116, 26, 20)
  label(q.score, 0, 25, 29, '#fff7dc')
  for (let i = 0; i < 3; i++) {
    shape(92 + 26 * i, 25, 11, 'heart', i < q.lives ? '#ff5866' : '#25494c', i < q.lives ? '#ffc6a1' : '#678081')
  }
  c.restore()
}

function bugDial(q, t, motion) {
  const f = q.fx,
    ratio = q.time / q.limit
  if (q.index && !f) {
    c.beginPath()
    c.arc(0, 326, 160, -tau / 4, -tau / 4 + tau * ratio)
    edge(ratio < 0.32 ? rose : mint, 6)
  }
  c.save()
  c.translate(211 * motion, 326 + q.enter * q.enter * 29)
  c.scale(1 - 0.15 * q.enter, 1 - 0.15 * q.enter)
  c.save()
  c.scale(1, 1.21)
  glow(2, 7, 107, '#010d16fa', '#021719ac', '#00000000')
  c.restore()
  c.drawImage(bug(q.bug, t, motion, px), -145, -145, 290, 290)
  c.restore()
  if (f) {
    for (let i = 0; i < 14; i++) {
      let r = 104 + 60 * (1 - f.left / f.span),
        a = 2.4 * i
      shape(Math.sin(a) * r, 326 + Math.cos(a) * r, (6 * f.left) / f.span, 4, f.ok ? gold : rose)
    }
  }
}

function review(q, x, y) {
  const speed = q.speed || 0
  const goal = (q.practiceWeek || 0) % 4
  const value = [Math.min(6, q.chain), Math.min(5, q.denied), Math.min(500, speed), q.chain][goal]
  const name = ['Run', 'Fakes', 'Speed', 'Perfect'][goal]
  label(
    tr('count', {
      n: q.denied,
      speed,
    }),
    x,
    y,
    21,
    '#fff6d4',
    286,
  )
  box(x, y + 42, 246, 2, 1, '#b79c5c')
  label(tr('goal'), x, y + 77, 19, gold, 275)
  label(
    tr('target' + name, {
      n: value,
    }),
    x,
    y + 112,
    25,
    mint,
    280,
  )
  label(tr('focus' + name), x, y + 151, 18, '#fff1ca', 286)
}

function result(q, best, ranking) {
  const demo = q.score - q.personal,
    px = wide ? 172 : 0,
    py = wide ? 2 : 14
  if (wide) {
    box(-170, 258, 320, 176, 20, '#051c25f7', gold, 2)
    c.save()
    c.translate(-170, 258)
    c.scale(1, 0.85)
    review(q, 0, -75)
    c.restore()
  }
  box(px, wide ? 215 : 326, 318, wide ? 390 : 570, 25, '#051c25fa', gold, 3)
  label(tr(q.lives ? 'clear' : 'lost'), px, py + 64, 30, q.lives ? mint : rose, 286)
  label(q.score, px, py + 117, 50, '#fff1b2')
  demo &&
    label(
      tr('split', {
        own: q.personal,
        demo,
      }),
      px,
      py + 166,
      19,
      '#fff1b2',
      284,
    )
  label(
    tr('best', {
      best,
      chain: q.chain,
    }),
    px,
    py + (demo ? 199 : 171),
    20,
    gold,
    284,
  )
  wide || review(q, 0, 254)
  const by = wide ? 284 : 463
  box(px, by, 250, 68, 28, '#f6d284')
  label(tr('again'), px, by, 25, ink, 220)
  label(tr(ranking ? 'ranking' : 'retry'), px, wide ? 365 : 534, 19, mint, 279)
  label(
    tr(q.lives ? (18 === q.chain ? 'good' : 'completed') : 'mistakes'),
    wide ? -170 : 0,
    wide ? 385 : 580,
    19,
    gold,
    280,
  )
}

export function draw(q, t, human, drag, best, friend, ranking, paused) {
  c.resetTransform()
  c.drawImage(bg, 0, 0)
  c.setTransform(scale * dpr, 0, 0, scale * dpr, x * dpr, y * dpr)
  const f = q.fx,
    first = !q.index && !f
  ;(wide || !q.over || f) && header(q)
  if (paused && human && !q.over) {
    let cy = wide ? 213 : 326
    box(0, cy, 254, 100, 22, '#051c25', gold, 2)
    for (let side of [-1, 1]) {
      box(10 * side, cy - 20, 11, 25, 3, gold)
    }
    label(tr('paused'), 0, cy + 21, 23, '#fff1b2', 225)
    return
  }
  if (wide || !q.over || f) {
    c.save()
    wide && c.translate(-170, 19)
    pass(q.pass, f && !f.ok ? q.diff : -1)
    c.restore()
  }
  if (q.over && !f) {
    result(q, best, ranking)
    return
  }
  const motion = f ? f.dir * Math.pow(Math.max(0, 1 - f.left / 0.24), 2) : drag
  c.save()
  if (wide) {
    c.translate(172, 166)
    c.scale(0.94, 0.94)
    c.translate(0, -326)
    c.beginPath()
    c.rect(-177, 150, 351, 351)
    c.clip()
  }
  bugDial(q, t, motion)
  c.restore()
  let txt = f
    ? feedback(f, q.diff)
    : first
      ? tr('check')
      : q.streak >= 2
        ? tr('streak', {
            count: q.streak,
            phase: tr(q.index >= 12 ? 'night' : 'patrol'),
          })
        : tr('wrong')
  const color = f ? (f.ok ? mint : '#ff9a84') : '#fff0be'
  if (wide) {
    box(-170, 249, 321, 130, 20, '#031923e6', '#997143', 2)
    label(txt, -170, 224, 24, color, 298)
    let hint = first
      ? tr('aim')
      : f?.ok
        ? tr('risk', {
            speed: f.bonus,
            streak: f.points - 100 - f.bonus,
          })
        : tr(
            f
              ? 'compare'
              : 5 === q.index || 11 === q.index
                ? 'pace'
                : q.index >= 12
                  ? 'focusSpeed'
                  : q.streak >= 2
                    ? 'focusRun'
                    : 'bonus',
          )
    label(hint, -170, 274, 19, gold, 296)
    friend &&
      !q.over &&
      label(
        tr('friend', {
          name: friend,
        }),
        0,
        370,
        18,
        gold,
        206,
      )
  } else {
    box(0, 521, 309, 40, 18, '#031923e6', '#997143')
    label(txt, 0, 521, 19, color, 292)
    friend &&
      !q.over &&
      label(
        tr('friend', {
          name: friend,
        }),
        0,
        635,
        14,
        gold,
        300,
      )
  }
  for (let side of [-1, 1]) {
    c.save()
    if (wide) {
      c.translate(224 * side, 370)
      c.scale(1.33, 1.22)
      c.translate(84 * -side, -583)
    }
    const guide = first && human && side > 0
    button(side, (drag || f?.dir) * side > 0 || guide, guide)
    if (!human && q.wait < 0.62 && side === (q.diff < 0 ? 1 : -1)) {
      const x = 84 * side
      disc(x, 597 + 35 * q.wait, 16, '#ffffff70', '#fff', 2)
      disc(x, 597 + 35 * q.wait, 9, 'white')
    }
    c.restore()
  }
}
