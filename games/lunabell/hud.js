import { tr } from './locale.js'

import { position } from './flight.js'

export function panel(a, s, score, record, time, ai) {
  const width = a.canvas.width,
    wide = width > 800,
    margin = (width - 800) / 2
  a.resetTransform()
  a.clearRect(0, 0, width, 1200)
  a.translate(margin, 0)
  const ice = '#81ffec',
    red = '#ff6e58',
    honey = '#ffcf6a',
    ink = '#091932ed'
  function box(x, y, w, h, r, c) {
    a.fillStyle = c
    a.beginPath()
    a.roundRect(x, y, w, h, r)
    a.fill()
  }
  function text(str, x, y, n = 32, c = 'white') {
    a.fillStyle = c
    a.font = '800 ' + n + 'px system-ui, sans-serif'
    a.textAlign = 'center'
    a.textBaseline = 'middle'
    a.fillText(
      str,
      x,
      y,
      wide && n >= 51 && 400 !== x
        ? margin - 64
        : 1130 === y
          ? 406
          : 561 === y
            ? 349
            : 247 === y
              ? 89
              : 64 === y
                ? 226
                : 552,
    )
  }
  function chevron(x, y, c) {
    a.beginPath()
    a.moveTo(x - 17, y)
    a.lineTo(x, y + 12)
    a.lineTo(x + 17, y)
    a.lineWidth = 8
    a.lineCap = 'round'
    a.strokeStyle = c
    a.stroke()
  }
  if (s.fire) {
    const v = 998 - 99.43 * s.h + 3,
      r = 85
    const glow = a.createRadialGradient(400, v, 0, 400, v, r)
    glow.addColorStop(0, '#40ebff84')
    glow.addColorStop(1, '#00aaff00')
    a.fillStyle = glow
    a.fillRect(400 - r, v - r, 2 * r, 2 * r)
    if (s.h < 1.65) {
      for (let j = 0; j < 18; j++) {
        const u = (2 * time + 0.137 * j) % 1
        box(
          400 + (j % 2 ? 1 : -1) * (64 + 154 * u),
          997 - 49 * u * u - 12 * Math.sin(j),
          12 * (1 - u) + 2,
          4,
          2,
          '#aafffacc',
        )
      }
    }
  }
  const ready = 'ready' === s.status,
    fly = 'fly' === s.status,
    ok = 'land' === s.status
  const warn = s.v > s.limit,
    brake = s.h < 1.2 + (s.v * s.v) / 7.2
  const p = position(s),
    aligned = Math.abs(p) <= s.margin
  const foot = 998 - 99.43 * s.h
  if (wide) {
    box(14 - margin, 56, margin - 28, 330, 46, ink)
    text(tr('counter') + (s.i + 1) + '/8', -margin / 2, 118, 57, honey)
    text(String(score).padStart(4, '0'), -margin / 2, 216, 88)
    text(record, -margin / 2, 316, 51, ice)
  } else {
    box(32, 16, 736, 97, 42, ink)
    text(tr('counter') + (s.i + 1) + '/8', 164, 64, 36, honey)
    text(String(score).padStart(4, '0'), 399, 62, 54)
    text(record, 631, 64, 32, ice)
  }
  if (ready || fly) {
    const c = warn ? red : ice
    a.save()
    if (wide) {
      a.translate(-margin / 2, 790)
      a.scale(1.2, 1.2)
      a.translate(-90, -500)
    }
    box(36, 199, 108, 528, 46, ink)
    text(tr('fuel'), 90, 247, 31, honey)
    for (let j = 0; j < 12; j++) {
      box(67, 661 - 32 * j, 46, 23, 6, (12 * s.fuel) / s.tank > j ? (j < 3 ? red : honey) : '#253658')
    }
    box(30, 740, 120, 58, 26, ink)
    text(s.t.toFixed(2) + 's', 90, 768, 29, ice)
    a.restore()
    const y = foot - 157
    if (warn && brake && !s.fire && s.h > 0.42) {
      const r = 44 + 9 * Math.sin(9 * time)
      box(334 - r, foot + 12, 132 + 2 * r, 11, 5, red)
      box(366 - r, foot + 31, 68 + 2 * r, 7, 3, red)
    }
    a.save()
    if (wide) {
      a.translate(800 + margin / 2, 405)
      a.scale(2, 2)
      a.translate(-658, -y)
    }
    box(561, y - 66, 194, 132, 34, ink)
    text('↓ ' + s.v.toFixed(2), 658, y - 22, 42, c)
    text('≤ ' + s.limit.toFixed(2), 658, y + 28, 30, ice)
    a.restore()
    for (let j = 0; j < (warn ? 3 : 1); j++) {
      chevron(545, foot - 72 + 19 * j, c)
    }
    if (foot < 780 && !s.fire) {
      for (let j = foot + 64 + ((80 * time) % 52); j < 929; j += 52) {
        chevron(400, j, aligned ? '#abfff9ac' : '#ffad90cc')
      }
    }
    Math.abs(p) > 0.06 && s.h > 0.68 && text(p > 0 ? '◀' : '▶', 400, 951, 36, aligned ? ice : red)
    const label = ready
      ? tr('help')
      : s.fuel < 0.01
        ? tr('empty')
        : warn
          ? s.fire
            ? tr('slowing')
            : tr(brake ? 'hold' : 'fall')
          : aligned
            ? s.fire
              ? tr('thrust')
              : tr('coast')
            : tr('wait')
    if (wide) {
      box(810, 610, margin - 20, 164, 52, brake && warn ? red : ink)
      text(label, 800 + margin / 2, 692, 58)
    } else {
      box(179, 1091, 442, 81, 40, brake && warn ? red : ink)
    }
    wide || text(label, 400, 1130, 36)
    if (ai && s.fire) {
      a.beginPath()
      a.arc(684, 782, 34, 0, 7)
      a.fillStyle = '#fff'
      a.fill()
      a.beginPath()
      a.arc(684, 782, 45 + 8 * Math.sin(13 * time), 0, 7)
      a.strokeStyle = '#ffffff88'
      a.stroke()
    }
    return
  }
  if (ok && s.wait < 0.65) {
    a.beginPath()
    a.ellipse(400, 995, 80 + 310 * s.wait, 9 + 32 * s.wait, 0, 0, 2 * Math.PI)
    a.strokeStyle = 'rgba(112,255,210,' + (1 - s.wait / 0.65) + ')'
    a.lineWidth = 8
    a.stroke()
  }
  if (s.wait < 0.85) {
    for (let j = 0; j < 34; j++) {
      const t = s.wait,
        u = Math.sin(51 * j) * (90 + 9 * j) * t
      box(400 + u, 984 - t * (160 + 13 * j) + 340 * t * t, 10, 18, 4, ok ? (j % 2 ? ice : honey) : red)
    }
  }
  if (!(s.wait < 0.38)) {
    if (wide) {
      a.translate(800 + margin / 2, 593)
      const scale = Math.min((margin - 22) / 590, 1.52)
      a.scale(scale, scale)
      a.translate(-400, -464)
    }
    box(105, 286, 590, 355, 58, ink)
    text(
      ok ? (7 === s.i ? tr('home') : tr('landed')) : 'miss' === s.status ? tr('miss') : tr('fast'),
      400,
      369,
      62,
      ok ? ice : red,
    )
    text(
      ok
        ? '+' + s.gain + tr('left') + Math.round((100 * s.fuel) / s.tank) + '%'
        : 'miss' === s.status
          ? tr('lights')
          : tr('early'),
      400,
      465,
      36,
    )
    box(210, 520, 380, 85, 42, honey)
    text(ok && s.i < 7 ? tr('next') : tr('retry'), 400, 561, 37, ink)
  }
}
