import { tr } from './locale.js'

import { layout, render } from './reef.js'

import { gap } from './tide.js'

const [sea, path, hud] = ['sea', 'path', 'hud'].map((id) => document.getElementById(id).getContext('2d'))

const pi = Math.PI,
  sin = Math.sin,
  cos = Math.cos

let k, cx, cy, top, bottom, width

function oval(c, x, y, w, h, fill, rot = 0) {
  c.fillStyle = fill
  c.beginPath()
  c.ellipse(x, y, w, h, rot, 0, 2 * pi)
  c.fill()
}

function shine(c, x, y, r, col) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, col)
  g.addColorStop(1, col.slice(0, 7) + '00')
  oval(c, x, y, r, r, g)
}

function line(c, x, y, X, Y, w, color) {
  c.strokeStyle = color
  c.lineWidth = w
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(X, Y)
  c.stroke()
}

function reef(w, h) {
  const c = sea
  let seed = 761
  function rnd() {
    seed = (16807 * seed) % 2147483647
    return seed / 2147483647
  }
  const g = c.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, '#043c64')
  g.addColorStop(0.39, '#018dae')
  g.addColorStop(0.71, '#2cd1bb')
  g.addColorStop(1, '#ffda8b')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
  c.save()
  c.translate(cx, cy)
  c.scale(k, k)
  for (let i = 0; i < 30; i++) {
    let x = 26 * rnd() - 13
    c.fillStyle = '#aefff90a'
    c.beginPath()
    c.moveTo(x, -18)
    c.lineTo(x + 2 * rnd(), -18)
    c.lineTo(x + 9, 11)
    c.lineTo(x + 6, 11)
    c.fill()
  }
  const distort = (x, y) => [
    x + 0.35 * sin(1.4 * y + x) + 0.1 * sin(5 * y),
    y + 0.14 * cos(2 * x + y) + 0.08 * sin(4 * x),
  ]
  for (let j = -16; j < 18; j++) {
    for (let i = -12; i < 12; i++) {
      const x = 1.62 * (i + (j % 2) * 0.5),
        y = 0.94 * j
      c.beginPath()
      c.moveTo(...distort(x - 0.88, y))
      for (let n = 1; n < 7; n++) {
        const a = pi + (n * pi) / 3
        c.quadraticCurveTo(
          ...distort(x + 0.61 * cos(a - pi / 6), y + 0.47 * sin(a - pi / 6)),
          ...distort(x + 0.88 * cos(a), y + 0.66 * sin(a)),
        )
      }
      c.lineWidth = 0.014 + 0.043 * rnd()
      c.strokeStyle = '#cbfff61a'
      c.stroke()
    }
  }
  for (let i = 0; i < 650; i++) {
    const x = 32 * rnd() - 16,
      y = 22 * rnd() - 11
    oval(c, x, y, 0.015 + 0.04 * rnd(), 0.021, rnd() < 0.5 ? '#e2fff34d' : '#06477e29')
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 100; j++) {
      const x = s * (4.99 + 12 * rnd()),
        y = 26 * rnd() - 13,
        r = 0.33 + 0.97 * rnd()
      shine(c, x, y, 1.7 * r, '#002b4177')
      oval(c, x, y, r, 0.79 * r, '#064b61', x)
      oval(c, x - 0.08, y - 0.15, 0.95 * r, 0.68 * r, '#127389', x)
      oval(c, x - 0.13, y - 0.27, 0.78 * r, 0.51 * r, '#258c93', x)
      c.lineCap = 'round'
      if (j % 3) {
        for (let i = -3; i < 4; i++) {
          const a = 0.44 * i + x,
            b = r * (0.45 + 0.51 * rnd())
          oval(
            c,
            x + sin(a) * b * 0.46,
            y - cos(a) * b * 0.46,
            0.163 * b,
            0.56 * b,
            i % 2 ? '#0e6371' : '#0e9e94',
            a,
          )
          line(c, x, y, x + sin(a) * b * 0.8, y - cos(a) * b * 0.8, 0.027, '#55deaf')
        }
      } else {
        for (let i = 0; i < 6; i++) {
          const X = x + 0.87 * rnd() - 0.43,
            Y = y + 0.74 * rnd() - 0.37,
            a = 0.11 + 0.16 * rnd()
          oval(c, X, Y, a, 1.25 * a, '#a0465a')
          oval(c, X - 0.03, Y - 0.074, a, a, '#fd8a73')
          oval(c, X - 0.04, Y - 0.112, 0.72 * a, 0.7 * a, '#8f3759')
          oval(c, X - 0.04, Y - 0.066, 0.56 * a, 0.45 * a, '#d75364')
        }
      }
    }
  }
  function twig(x, y, len, a, n) {
    const X = x + sin(a) * len,
      Y = y - cos(a) * len
    for (let pass = 0; pass < 3; pass++) {
      const d = 0.028 * pass
      line(
        c,
        x - d,
        y - d,
        X - d,
        Y - d,
        0.048 * n - 0.016 * pass + 0.028,
        ['#803555', '#fa6556', '#ffb084'][pass],
      )
    }
    if (n > 1) {
      for (const s of [-1, 1]) {
        twig(X, Y, len * (0.66 + 0.17 * rnd()), a + s * (0.27 + 0.52 * rnd()), n - 1)
      }
    } else {
      oval(c, X - 0.065, Y - 0.065, 0.056, 0.057, '#ffdf9b')
    }
  }
  for (let s of [-1, 1]) {
    twig(5.24 * s, 8.35, 0.74, 0.64 * -s, 4)
    twig(5.39 * s, s > 0 ? -4.32 : -3.59, 0.79, 0.38 * -s, 4)
    for (let j = 0; j < 14; j++) {
      let x = s * (1.9 + 5 * rnd()),
        y = h / 2 / k - 0.82 * rnd()
      oval(c, x + 0.04, y + 0.066, 0.22, 0.104, '#91654854')
      oval(c, x, y, 0.225, 0.12, '#eba55f')
      oval(c, x - 0.014, y - 0.04, 0.204, 0.108, '#fff0b1')
    }
  }
  c.restore()
}

export function resize(safe) {
  const w = innerWidth,
    h = innerHeight,
    d = Math.min(2, devicePixelRatio, Math.sqrt(1550000 / (w * h)))
  const a = safe.top || 0,
    b = h - (safe.bottom || 0),
    v = w - (safe.right || 0)
  k = Math.min(v / 10, (b - a) / 14.9)
  cx = v / 2
  cy = (a + b) / 2
  top = (a - cy) / k
  bottom = (b - cy) / k
  width = Math.min(9.6, v / k - 0.28)
  for (let c of [sea, path, hud]) {
    c.canvas.width = Math.round(w * d)
    c.canvas.height = Math.round(h * d)
    c.setTransform(d, 0, 0, d, 0, 0)
  }
  const toy = document.getElementById('toy')
  const fieldW = 10 * k,
    fieldH = 14.9 * k
  Object.assign(toy.style, {
    left: cx - fieldW / 2 + 'px',
    top: cy - fieldH / 2 + 'px',
    width: fieldW + 'px',
    height: fieldH + 'px',
  })
  layout(fieldW, fieldH, fieldW / 2, fieldH / 2, k)
  reef(w, h)
}

export function point(x, y) {
  return [(x - cx) / k, (y - cy) / k]
}

function panel(x, y, w, h, col) {
  hud.fillStyle = col
  hud.beginPath()
  hud.roundRect(x - w / 2, y - h / 2, w, h, 0.42 * h)
  hud.fill()
}

function label(str, x, y, size, color = '#fff9dc', max = 9) {
  hud.save()
  hud.scale(1 / k, 1 / k)
  hud.font = '900 ' + size * k + 'px system-ui,sans-serif'
  hud.textAlign = 'center'
  hud.textBaseline = 'middle'
  hud.fillStyle = color
  hud.fillText(str, x * k, y * k, max * k)
  hud.restore()
}

export function draw(q, t, human, best, target, ranking) {
  const shift = q.drift * sin(pi * (1 - q.age / q.duration))
  const y = 3.35 - (0 === q.index ? 6.45 : 8.48) * (1 - q.age / q.duration)
  for (const c of [path, hud]) {
    c.clearRect(0, 0, innerWidth, innerHeight)
    c.save()
    c.translate(cx, cy)
    c.scale(k, k)
  }
  for (let i = 0; i < 23; i++) {
    let x = 7 * sin(57 * i) + 0.14 * sin(i + t),
      b = 10 - ((t * (0.65 + (i % 3) * 0.19) + 3.37 * i) % 21),
      r = 0.05 + (i % 5) * 0.023
    oval(path, x, b, r, r, '#adffff36')
    oval(path, x - 0.32 * r, b - 0.5 * r, 0.26 * r, 0.21 * r, '#feffffb3')
  }
  oval(path, q.x + 0.08, 5.28, 1.59, 0.74, '#00647159')
  for (let s of [-1, 1]) {
    const x = q.x + s * gap
    oval(path, x + 0.09, 3.66, 0.65, 0.61, '#0064794d')
    const color =
      !q.over && q.spikes.some((a) => Math.abs(a - x) < 0.76)
        ? '#ff5195'
        : Math.abs(q.star - x) <= 0.72
          ? '#fff791'
          : '#eafffe'
    path.strokeStyle = color
    path.lineWidth = 0.066
    path.beginPath()
    path.arc(x, 3.35, 0.8, 1.03 * pi, 1.97 * pi)
    path.stroke()
  }
  if (!q.over) {
    for (let dest of [...q.spikes, q.star]) {
      const gold = dest === q.star,
        x = dest + shift
      shine(path, x, y, 1.37, gold ? '#ffe240df' : '#44115777')
      oval(path, x + 0.095, y + 0.2, 0.54, 0.51, '#00365542')
      path.setLineDash([0.1, 0.17])
      path.beginPath()
      path.moveTo(x, y)
      for (let i = 1; i <= 20; i++) {
        const left = (1 - q.age / q.duration) * (1 - i / 20)
        path.lineTo(dest + q.drift * sin(pi * left), y + ((3.35 - y) * i) / 20)
      }
      path.lineWidth = 0.06
      path.strokeStyle = gold ? '#fff7ac' : '#49287093'
      path.stroke()
      path.setLineDash([])
      if (y < 2.1 && !q.drift) {
        const b = y + 0.99 + 0.09 * sin(6 * t)
        for (const s of [-1, 1]) {
          line(path, x + 0.17 * s, b, x, b + 0.14, 0.074, gold ? '#fff9b3' : '#542364')
        }
      }
    }
  }
  render(q, t, -y, shift)
  const h = Math.max(top + 0.84, -8.14)
  panel(0, h, width, 1.19, '#003454c9')
  label('★ ' + q.score, -3.04, h, 0.59, '#ffe788', 2.9)
  label(Math.min(16, q.index + (q.over ? 0 : 1)) + ' / 16', 0, h, 0.48)
  for (let i = 0; i < 3; i++) {
    label('♥', 2.31 + 0.81 * i, h, 0.74, i < q.hp ? '#ff716b' : '#548397')
  }
  !q.drift || q.over || target || label(tr('drift'), 0, h + 0.99, 0.44)
  target && label(target, 0, h + 1, 0.43, '#fffbd7', 6)
  if (q.flash) {
    const u = 1 - q.flash / 0.48,
      a = q.hit,
      x = Math.min(3.32, Math.max(a.x, -3.32))
    hud.globalAlpha = Math.min(1, 7 * q.flash)
    for (let i = 0; i < 11; i++) {
      let angle = (2 * pi * i) / 11,
        r = 0.4 + 1.08 * u
      oval(hud, a.x + r * cos(angle), 3.35 + r * sin(angle), 0.062, 0.14, a.ok ? '#fff590' : '#ed4387', angle)
    }
    panel(x, 2.12 - 0.75 * u, 3.06, 0.83, a.ok ? '#914919' : '#571754')
    label(
      a.ok ? (a.perfect ? tr('perfect') : '') + '+' + a.gain : 'miss' === a.reason ? tr('miss') : tr('ouch'),
      x,
      2.12 - 0.75 * u,
      0.48,
    )
    hud.globalAlpha = 1
  }
  if (q.over && !q.flash) {
    panel(0, -1.25, 8.35, 7.48, '#042f4cf5')
    label(q.hp ? tr('win') : tr('lost'), 0, -3.65, 0.91, '#ffdf78')
    label(
      tr('score', {
        n: q.score,
      }),
      0,
      -2.15,
      1.03,
    )
    label(
      tr('best', {
        n: q.personal,
        best,
      }),
      0,
      -0.98,
      0.45,
      '#9af3e4',
    )
    ranking && label(ranking.label || tr('rank'), 0, 0.04, 0.52, '#ffdc78', 7.4)
    panel(0, 1.61, 5.8, 1.39, '#ffcb55')
    label(tr('retry'), 0, 1.61, 0.63, '#542016')
  } else {
    const j = Math.min(bottom - 0.72, 7.16)
    panel(0, j, 7.65, 1.04, '#003857df')
    label(
      !q.playing || q.index < 2
        ? tr('start')
        : tr('combo', {
            n: q.combo,
            best,
          }),
      0,
      j,
      0.46,
    )
    if (!human) {
      oval(hud, q.aim, 5.75, 0.39, 0.39, '#ffffff66')
      oval(hud, q.aim, 5.75, 0.242, 0.242, 'white')
    }
  }
  path.restore()
  hud.restore()
}
