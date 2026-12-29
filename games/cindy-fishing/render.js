'use strict'

const cv = $('sea'),
  c = cv.getContext('2d', {
    alpha: !1,
  }),
  tau = 2 * Math.PI

let W = 390,
  H = 844,
  T = 0,
  B = 0,
  U = 844,
  S = 1,
  focusWidth = 390,
  padX = 0,
  ratio = 1,
  small = !1

function resize() {
  const a = $('app').getBoundingClientRect(),
    r = $('safe').getBoundingClientRect()
  W = a.width
  H = a.height
  T = r.top - a.top
  U = r.height
  B = T + U
  focusWidth = Math.min(W, Math.max(0.648 * U, 0.59 * H))
  padX = r.left - a.left + 0.76 * r.width
  S = Math.min(focusWidth / 390, U / 690)
  small = U < 630
  ratio = Math.min(devicePixelRatio || 1, 2.5, Math.max(1350, Math.min(2560, W)) / W)
  const width = Math.round(W * ratio),
    height = Math.round(H * ratio)
  cv.width !== width && (cv.width = width)
  cv.height !== height && (cv.height = height)
  c.setTransform(ratio, 0, 0, ratio, 0, 0)
  $('app').classList.toggle('small', small)
  $('app').style.setProperty('--u', U / 100 + 'px')
  ready && panel && scene()
}

function ellipse(x, y, w, h, color, stroke = !1, l = 1) {
  c.beginPath()
  c.ellipse(x, y, Math.max(0.01, w), Math.max(0.01, h), 0, 0, tau)
  if (stroke) {
    c.lineWidth = l
    c.strokeStyle = color
    c.stroke()
  } else {
    c.fillStyle = color
    c.fill()
  }
}

function draw(k, x, y, w, h = w) {
  images[k] && c.drawImage(images[k], x, y, w, h)
}

function grad(y, h, ...colors) {
  let g = c.createLinearGradient(0, y, 0, y + h)
  colors.forEach((a, i) => g.addColorStop(i / (colors.length - 1), a))
  return g
}

function ring(x, y, rad, phase = 0, str = 1) {
  const m = phase % 1
  c.save()
  c.globalAlpha = clamp(str * (1 - m))
  ellipse(x, y, rad * (0.3 + m), rad * (0.085 + 0.29 * m), '#fffee3', !0, 1.8 * S)
  ellipse(x, y + 2, rad * (0.3 + m), rad * (0.085 + 0.29 * m), '#177475', !0, 0.8 * S)
  c.restore()
}

function gleam(x, y, r) {
  c.beginPath()
  c.moveTo(x, y - r)
  for (let j = 0; j < 4; j++) {
    let a = (Math.PI / 2) * j
    c.quadraticCurveTo(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r)
  }
  c.fillStyle = '#fffedf'
  c.fill()
}

function splat(x, y, age, size = 1) {
  if (!(age < 0 || age > 0.65)) {
    for (let j = 0; j < 13; j++) {
      let v = (90 + ((73 * j) % 104)) * S * size,
        p = age * (1 + (j % 3) * 0.05),
        dx = (((31 * j) % 115) - 57) * S * 2
      let dy = p * (340 * p - v)
      dy < 0 &&
        ellipse(x + dx * p, y + dy, (2 + (j % 3)) * S * (1 - age), (3 + (j % 4)) * S * (1 - age), '#f7fffaeb')
    }
    ring(x, y, 74 * S, age / 0.66)
  }
}

function air(now) {
  if (P.light) {
    return
  }
  const z = P.z
  c.save()
  for (let j = 0; j < [8, 11, 13, 34, 22][z]; j++) {
    const p = (0.61803 * j + now * (0.021 + (j % 6) * 0.0024)) % 1
    const x = W * ((0.387 * j + 0.041 * Math.sin(30 * j + 0.56 * now) + 1) % 1),
      y = T + U * (0.008 + 0.37 * p)
    const r = (0.8 + (j % 4) * 0.52) * S
    c.globalAlpha = Math.sin(p * Math.PI) * (0.41 + 0.22 * Math.sin(1.6 * now + j))
    if (3 !== z) {
      if (1 !== z) {
        if (2 === z || 4 === z) {
          const core = 4 === z ? '#adfffe' : '#ffe579'
          ellipse(
            x,
            y,
            5 * r,
            5 * r,
            spotColor(x, y, 5 * r, [core, 4 === z ? '#77ddff55' : '#ffd85533', '#fff0']),
          )
          ellipse(x, y, r, r, '#ffffe6')
        } else {
          j % 2 === 0 && gleam(x, y, 2 * r)
        }
      } else {
        c.save()
        c.translate(x, y)
        c.rotate(1.2 * now + j)
        ellipse(0, 0, 0.86 * r, 2 * r, '#ffd4d7')
        c.restore()
      }
    } else {
      ellipse(x, y, r, r, '#ffffff')
    }
  }
  c.restore()
}

function water(now) {
  let bg = images[env[P.z]] || images.places0
  if (!bg) {
    return
  }
  const seam = T + 0.413 * U
  const sourceH = Math.min(bg.height, (bg.width * H * 1.17) / W)
  const sourceY = (bg.height - sourceH) * [0.318, 0.3, 0.3, 0.27, 0.24][P.z]
  c.drawImage(bg, 0, sourceY, bg.width, sourceH, 0, 0, W, H)
  if (!P.light) {
    const d = H - seam
    for (let i = 0; i < 32; i++) {
      let y = seam + (d * i) / 32,
        a = 1.2 * Math.sin(1.7 * i + 2.4 * now)
      c.drawImage(
        bg,
        0,
        sourceY + (y / H) * sourceH,
        bg.width,
        (sourceH * d) / (32 * H),
        -2 + a,
        y,
        W + 4,
        d / 32 + 0.4,
      )
    }
  }
  c.fillStyle = grad(
    T + 0.47 * U,
    H - T - 0.47 * U,
    '#0b5c6100',
    4 === P.z ? '#0c244433' : '#127f8533',
    4 === P.z ? '#0b1e45b3' : '#00555c99',
  )
  c.fillRect(0, T + 0.47 * U, W, H)
  if (!P.light) {
    for (let i = 0; i < 26; i++) {
      let x = (((107 * i) % 389) / 390) * W,
        y = T + (0.453 + ((53 * i) % 298) * 0.001) * U
      let s = Math.max(0, Math.sin(1.85 * now + 4.51 * i)) ** 6
      ;(Math.abs(x - stageX(0.62)) < 0.18 * focusWidth && y < T + 0.61 * U) ||
        (s > 0.05 && gleam(x, y, s * (2 + (i % 4)) * S))
    }
  }
}

function pole(x, y, tx, ty, arc) {
  c.save()
  c.lineCap = 'round'
  let mx = x + 0.55 * (tx - x),
    my = Math.min(y, ty) - arc
  function pt(u) {
    return [
      (1 - u) ** 2 * x + 2 * (1 - u) * u * mx + u * u * tx,
      (1 - u) ** 2 * y + 2 * (1 - u) * u * my + u * u * ty,
    ]
  }
  function strand(a, b, width, color, offset = 0) {
    const p = pt(a),
      q = pt(b),
      mid = pt(0.5 * (a + b))
    c.beginPath()
    c.moveTo(p[0], p[1] + offset)
    c.quadraticCurveTo(
      2 * mid[0] - 0.5 * (p[0] + q[0]),
      2 * mid[1] - 0.5 * (p[1] + q[1]) + offset,
      q[0],
      q[1] + offset,
    )
    c.strokeStyle = color
    c.lineWidth = width * S
    c.stroke()
  }
  for (let i = 0; i < 3; i++) {
    strand(i / 3, (i + 1) / 3, 6 - 1.55 * i, '#ab6f2c')
    strand(i / 3, (i + 1) / 3, 4.2 - 1.44 * i, '#ffd479', -0.48 * S)
  }
  strand(0, 1, 1, '#fff8c8', -S)
  for (let a of [0, 0.34, 0.68, 0.96]) {
    strand(a, a + 0.033, 6.5 - 3.1 * a, '#23615c')
    strand(a, a + 0.033, 4.7 - 3 * a, '#69b399', -0.64 * S)
  }
  ellipse(tx, ty, 4 * S, 4 * S, '#23615c', !0, 2 * S)
  c.restore()
}

function stageX(u) {
  return 0.5 * W + (u - 0.5) * focusWidth
}

function wake(x, y, now, rush) {
  c.save()
  c.translate(x, y)
  c.scale(S, S)
  const radius = (rush ? 20 : 13) + 1.5 * Math.sin(12 * now)
  c.lineCap = 'round'
  for (let j = 0; j < 4; j++) {
    const angle = 2 * now + j * Math.PI * 0.5
    c.beginPath()
    c.ellipse(0, 0, radius, 0.36 * radius, 0, angle, angle + 1.03)
    c.strokeStyle = '#08657488'
    c.lineWidth = 4
    c.stroke()
    c.strokeStyle = '#f4fff5'
    c.lineWidth = 2
    c.stroke()
  }
  if (!P.light) {
    for (let j = 0; j < 9; j++) {
      const u = (now * (rush ? 2.6 : 1.6) + 0.37 * j) % 1
      const a = 2.4 * j
      const d = radius * (0.62 + u)
      const r = (rush ? 3.8 : 2.7) * (1 - u)
      ellipse(Math.cos(a) * d, Math.sin(a) * d * 0.36 - 24 * u * (1 - u), r, r, '#fffdec')
    }
  }
  c.restore()
}

function scene() {
  const now = P.light ? 0 : clock,
    roll = Math.sin(1.75 * now),
    pulse = Math.sin(3 * now)
  c.globalAlpha = 1
  water(now)
  air(now)
  const on = 'pull' === state,
    waiting = 'wait' === state,
    biteNow = 'bite' === state,
    casting = 'cast' === state,
    caught = 'land' === state,
    win = 'won' === state,
    lost = 'lost' === state
  const n = preview ?? P.look
  rig.joints || animateCast(!0)
  const q = rig.q
  const bw = Math.min(1.16 * W, 0.735 * U),
    bh = 0.5 * bw,
    bx = stageX(0.966) - bw,
    seat = T + 0.377 * U + roll * S * 2,
    by = seat - 0.713 * bh,
    base = by + 0.966 * bh
  const size = Math.min(0.358 * U, 0.666 * W),
    xx = stageX(0.474) - 0.5 * size,
    yy = seat - 0.724 * size
  const catSize = 0.388 * size,
    cx = stageX(0.153) - 0.5 * catSize
  const fighting = on || caught || (lost && f.ticks > 0)
  const contactTime = P.light ? 0 : caught || lost ? clock - t : clock
  const tug = on && !P.light ? ease(t / 0.2) : 1
  const fx = stageX(
      0.623 +
        ({
          浅: -0.067,
          岸: 0.05,
          深: 0.027,
        }[P.spot] || 0),
    ),
    fy = T + U * (0.558 - (fighting ? 0.033 * tug : 0))
  const drift = fighting ? clamp(1 - rem / f.distance) : 0
  const style = fighting ? f.a[5] : '',
    snap = f.rush ? 1 : 0.32
  const bob = 1.75 * Math.sin(3 * contactTime)
  const swim = fighting
    ? {
        慢游: 10 * Math.sin(2 * contactTime),
        点冲: Math.sin(7 * contactTime) * snap * 24,
        折返: 31 * Math.sin(1.7 * contactTime),
        潜沉: 9 * Math.sin(2 * contactTime),
        鼓气: 8 * Math.sin(3 * contactTime),
        巡航: 36 * Math.sin(2.6 * contactTime),
      }[style]
    : bob
  const x = fx + (bob + (swim - bob) * tug - 27 * drift) * S,
    y = fy + S * (2 * Math.sin(1.75 * contactTime) - 34 * drift + ('潜沉' === style && f.rush ? 11 : 0))
  const nib = waiting && f.noises.some((a) => t >= a && t < a + 0.19)
  const lift = caught ? clamp((t - 0.055) / 0.555) : 0
  const arc = 4 * lift * (1 - lift)
  const catchX = P.light ? W / 2 : x + (stageX(0.32) - x) * lift
  const catchY = P.light ? T + 0.53 * U : y + (T + 0.57 * U - y) * lift - arc * Math.min(108 * S, 0.115 * U)
  let ballX = x,
    ballY = y + (nib ? 5 * S : 0)
  let g = c.createRadialGradient(stageX(0.42), base, 1, stageX(0.42), base, 0.56 * focusWidth)
  g.addColorStop(0, '#0e494982')
  g.addColorStop(1, '#133c4000')
  ellipse(stageX(0.42), base, 0.54 * focusWidth, 16 * S, g)
  c.save()
  c.translate(0, base)
  c.scale(1, -0.25)
  c.globalAlpha = 4 === P.z ? 0.11 : 0.21
  draw('boat0', bx + 4 * roll, by - base, bw, bh)
  c.restore()
  for (let j = 0; j < 9; j++) {
    ellipse(
      stageX((j + 0.15) / 9),
      base + 3 * Math.sin(2 * now + j) * S,
      (9 + (j % 3) * 5) * S,
      1 * S,
      '#fffcdb99',
    )
  }
  draw('boat0', bx, by, bw, bh)
  if (4 === P.z) {
    c.save()
    let q = c.createRadialGradient(
      bx + 0.28 * bw,
      by + 0.19 * bh,
      0,
      bx + 0.28 * bw,
      by + 0.19 * bh,
      0.21 * focusWidth,
    )
    q.addColorStop(0, '#fff4b7be')
    q.addColorStop(1, '#ffcb6200')
    c.fillStyle = q
    c.fillRect(0, by, W, bh)
    c.restore()
  }
  ellipse(xx + 0.49 * size, seat, 0.17 * size, 5 * S, '#622d2366')
  ellipse(cx + 0.5 * catSize, seat, 0.31 * catSize, 4 * S, '#63311b77')
  companion(n, cx, seat, catSize)
  const {
    grip: [sx, sy],
    reel: [hx, hy],
  } = angler(n, xx, yy, size)
  if (4 === P.z || 3 === P.z || 2 === P.z) {
    c.fillStyle = grad(
      by,
      bh,
      '#19124300',
      4 === P.z ? '#2a226632' : 3 === P.z ? '#78beef12' : '#ff7f3819',
      '#19124300',
    )
    c.fillRect(0, by, W, bh)
  }
  {
    const p = casting ? t / 0.42 : 0
    const flex = q.flex
    let ex = Math.min(stageX(0.91), sx + 0.221 * focusWidth + (11 * q.haul - 45 * q.back + 12 * q.toss) * S)
    let ey = sy + S * (-29 + flex + 3 * roll - 50 * q.back + 16 * q.toss)
    if (casting) {
      let u = Math.sin(p * Math.PI)
      ballX = fx + 39 * u * S
      ballY = fy - u * U * 0.28
    }
    if (caught && !P.light) {
      ballX = catchX
      ballY = Math.min(y, catchY)
    } else if (lost || win) {
      ballX = ex - 12 * S + 5 * pulse * S
      ballY = ey + 69 * S
    }
    const fade = win ? 0 : caught ? 1 - ease(t / 0.24) : lost ? 1 - ease(t / 0.36) : casting ? ease(4 * p) : 1
    c.save()
    c.globalAlpha = fade
    c.beginPath()
    c.moveTo(ex, ey)
    c.quadraticCurveTo(
      (ex + ballX) / 2 + 4 * roll * S * (1 - q.haul),
      (ey + ballY) / 2 + S * (8 - 8 * q.haul),
      ballX,
      ballY,
    )
    c.lineWidth = 2.7 * S
    c.strokeStyle = '#5b493d59'
    c.stroke()
    c.lineWidth = 1.45 * S
    c.strokeStyle = '#fffbe4'
    c.stroke()
    c.restore()
    pole(sx, sy, ex, ey, (32 + 0.72 * flex) * S)
    c.save()
    if (on || waiting || casting) {
      const ang = turn + (casting ? 22 * t : 0)
      c.translate(hx, hy)
      c.rotate(ang)
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(7 * S, 0)
      c.strokeStyle = '#926224'
      c.lineWidth = 2.3 * S
      c.stroke()
      ellipse(0, 0, 2 * S, 2 * S, '#fae89b')
      ellipse(7 * S, 0, 2.4 * S, 2.4 * S, '#764524')
    }
    c.restore()
  }
  if ('idle' === state || waiting) {
    ring(x, y + 7 * S, 36 * S, 0.65 * now, 0.75)
    ring(x, y + 7 * S, 36 * S, 0.65 * now + 0.5, 0.58)
  }
  nib && ring(x, y + 7 * S, 24 * S, 3 * t, 0.8)
  if (on) {
    ring(x, y, 49 * S, 1.18 * now, 0.94)
    ring(x, y, 49 * S, 1.18 * now + 0.5, 0.85)
    wake(x, y, now, f.rush)
  }
  if (f.pre && on) {
    for (let j = 0; j < 3; j++) {
      let q = (2 * now + j / 3) % 1
      ellipse(x - 16 * S + 5 * j * S, y + (19 - 24 * q) * S, 3 * S, 3 * S, '#fffeca', !0, 1.5 * S)
    }
  }
  if (on && line >= 74) {
    c.save()
    c.lineWidth = 3 * S
    c.lineCap = 'round'
    for (let j = 0; j < 3; j++) {
      let a = 0.45 * j - 1.6
      c.beginPath()
      c.moveTo(x + 22 * S * Math.cos(a), y + 22 * S * Math.sin(a))
      c.lineTo(x + 33 * S * Math.cos(a), y + 33 * S * Math.sin(a))
      c.strokeStyle = '#fff4b4'
      c.stroke()
    }
    c.restore()
  }
  if (biteNow) {
    splat(x, y, t)
    ring(x, y, 64 * S, 1.85 * t, 1)
    ring(x, y, 45 * S, 1.85 * t + 0.4, 0.95)
  }
  on && f.rush && !P.light && splat(x, y, t % 0.45, 0.65)
  if (biteNow && !P.light) {
    c.save()
    c.translate(x, y)
    c.strokeStyle = '#fff4af'
    c.lineWidth = 3 * S
    c.lineCap = 'round'
    for (let j = 0; j < 5; j++) {
      let angle = 0.83 * -Math.PI + 0.5 * j,
        rad = S * (24 + 3 * Math.sin(11 * t))
      c.beginPath()
      c.moveTo(Math.cos(angle) * rad, Math.sin(angle) * rad)
      c.lineTo(Math.cos(angle) * (rad + 10 * S), Math.sin(angle) * (rad + 10 * S))
      c.stroke()
    }
    c.restore()
  }
  waiting && splat(x, y, t, 0.63)
  ;('idle' === state || casting || waiting) && bobber(ballX, ballY, nib ? 0.42 : 0.08 * roll)
  if (lift > 0) {
    const w = S * (P.light ? 145 : 104 + 65 * lift)
    c.save()
    if (!P.light && lift < 0.5) {
      c.beginPath()
      c.rect(0, 0, W, y + w * ease((lift - 0.2) / 0.3))
      c.clip()
    }
    c.translate(catchX, catchY + (P.light ? 0 : 0.5 * w * (1 - ease(lift / 0.24))))
    P.light || c.rotate(-0.84 * Math.sin(lift * Math.PI))
    draw(fishKey(f.i), -w / 2, -w / 2, w)
    c.restore()
  }
  ;(caught || lost) && splat(x, y, t, caught ? 1.3 : 0.8)
  if ((caught || (win && t < 1.2)) && !P.light) {
    for (let j = 0; j < 15; j++) {
      let a = (((149 * j) % 360) * Math.PI) / 180
      gleam(
        0.5 * W + 145 * Math.sin(a) * S,
        T + 0.5 * U + 124 * Math.cos(a) * S,
        (4 + 3 * Math.sin(7 * clock + j)) * S,
      )
    }
  }
  if (line >= 74 && on && !P.light && clock - shock < 0.28) {
    c.globalAlpha = 0.22 * (1 - (clock - shock) / 0.28)
    c.fillStyle = grad(B - 0.29 * U, 0.29 * U, '#ff471400', '#ff9944')
    c.fillRect(0, B - 0.29 * U, W, 0.29 * U)
    c.globalAlpha = 1
  }
  if (sceneTint > 0 && !P.light) {
    c.fillStyle = 'rgba(255,247,217,' + sceneTint + ')'
    c.fillRect(0, 0, W, H)
  }
  if (ai && (held || (casting && t < 0.22))) {
    const px = padX,
      py = T + 0.765 * U
    ellipse(px, py, 11 * S, 11 * S, '#ffffffc9')
    ellipse(px, py, 16 * S, 16 * S, '#ffffffdf', !0, 2)
  }
}

function bobber(x, y, tilt) {
  c.save()
  c.translate(x, y)
  c.rotate(tilt)
  c.scale(S, S)
  ellipse(0, 9, 16, 4, '#17565b55')
  ellipse(0, 8, 20, 5, '#fffde7aa', !0, 1.5)
  let r = c.createRadialGradient(-5, -8, 1, 0, -2, 15)
  r.addColorStop(0, '#ffaf67')
  r.addColorStop(0.42, '#ff593b')
  r.addColorStop(1, '#b42e19')
  ellipse(0, -3, 12, 13, r)
  c.beginPath()
  c.arc(0, -3, 12, 0, Math.PI)
  c.fillStyle = grad(-3, 12, '#fffced', '#ecd290')
  c.fill()
  ellipse(0, -16, 4, 3, '#db442b')
  ellipse(-4, -10, 2.3, 1.5, '#fff9cc')
  c.restore()
}
