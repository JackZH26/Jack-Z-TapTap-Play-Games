'use strict'

const tailoring = {
  A1: [
    264,
    149,
    304,
    163,
    278,
    180,
    310,
    261,
    340,
    220,
    203,
    267,
    300,
    352,
    278,
    '#f0c495',
    '#986044',
    '#bf4731',
  ],
  A2: [
    236,
    149,
    275,
    163,
    251,
    180,
    287,
    261,
    319,
    218,
    195,
    268,
    299,
    356,
    260,
    '#9aab99',
    '#536565',
    '#eed6b9',
  ],
  A3: [
    238,
    150,
    275,
    164,
    254,
    181,
    288,
    261,
    319,
    218,
    193,
    267,
    300,
    351,
    263,
    '#fecb53',
    '#bb7226',
    '#e7a532',
  ],
  B2: [
    248,
    144,
    289,
    155,
    264,
    170,
    297,
    256,
    329,
    209,
    191,
    260,
    298,
    345,
    266,
    '#fae3c0',
    '#aa6237',
    '#ffdca3',
  ],
  A4: [
    265,
    140,
    303,
    151,
    279,
    168,
    311,
    249,
    343,
    210,
    210,
    254,
    289,
    350,
    292,
    '#a1bde0',
    '#445fa0',
    '#7c98cb',
  ],
  B1: [
    282,
    144,
    322,
    155,
    298,
    171,
    330,
    249,
    364,
    210,
    225,
    259,
    299,
    357,
    302,
    '#885b43',
    '#452c26',
    '#a1aed6',
  ],
  B3: [
    238,
    141,
    280,
    152,
    254,
    169,
    288,
    257,
    322,
    209,
    178,
    263,
    296,
    353,
    261,
    '#b8513f',
    '#702427',
    '#932534',
  ],
  A5: [
    237,
    138,
    277,
    149,
    254,
    168,
    287,
    246,
    321,
    207,
    188,
    252,
    289,
    348,
    264,
    '#5a3526',
    '#261813',
    '#bc9077',
  ],
  B5: [
    250,
    135,
    291,
    147,
    265,
    163,
    296,
    245,
    328,
    202,
    191,
    252,
    288,
    346,
    266,
    '#4a4260',
    '#211d34',
    '#39334e',
  ],
  B4: [
    282,
    133,
    324,
    145,
    298,
    163,
    330,
    245,
    363,
    201,
    225,
    254,
    289,
    349,
    305,
    '#dfd6d0',
    '#756975',
    '#c5bfd7',
  ],
  B6: [
    238,
    136,
    278,
    146,
    254,
    163,
    288,
    245,
    322,
    201,
    184,
    254,
    289,
    344,
    259,
    '#594339',
    '#322623',
    '#6b5449',
  ],
  A6: [
    240,
    141,
    280,
    153,
    254,
    170,
    288,
    248,
    319,
    208,
    184,
    255,
    290,
    348,
    262,
    '#f69a9c',
    '#be425c',
    '#fbb0b9',
  ],
}

const rad = Math.PI / 180

function ease(x) {
  x = clamp(x)
  return x * x * (3 - 2 * x)
}

function beat(time, start, peak, end) {
  return time <= start || time >= end
    ? 0
    : ease(time < peak ? (time - start) / (peak - start) : (end - time) / (end - peak))
}

const rig = {
  q: {},
  v: {},
  joints: null,
  age: 0,
}

function track(name, goal, omega = 19, damping = 0.85) {
  const q = rig.q,
    v = rig.v
  if (void 0 === q[name] || rig.snap) {
    q[name] = goal
    v[name] = 0
    return goal
  }
  const w = omega / 60
  v[name] = (v[name] + w * w * (goal - q[name])) / (1 + 2 * damping * w)
  return (q[name] += v[name])
}

function animateCast(reset = !1) {
  const q = rig.q,
    light = P.light,
    now = light ? 0 : clock
  rig.snap = reset || light
  const on = 'pull' === state,
    cast = 'cast' === state,
    wait = 'wait' === state,
    bite = 'bite' === state,
    miss = 'lost' === state
  const home = 'land' === state || 'won' === state,
    winTime = 'land' === state ? t : t + 0.64
  const hooked = on && f.latched && t < 0.15
  const settle = home && !light ? ease((winTime - 1.17) / 0.59) : 0
  const admire = home && !light ? beat(winTime, 1.38, 1.98, 2.95) : 0
  const comfort = miss && !light ? beat(t, 0.58, 1.03, 1.55) : 0
  const answer = miss && !light ? beat(t, 1.03, 1.37, 1.78) : 0
  const load = on ? clamp(line / 100) : 0
  const assist = on ? +held : 0
  const react = wait ? Math.max(0, ...f.noises.map((a) => beat(t, a - 0.04, a + 0.11, a + 0.38))) : 0
  const anticipate = wait ? ease((t - f.wait + 0.23) / 0.23) : 0
  const back = cast ? beat(t, 0, 0.108, 0.29) : 0
  const toss = cast ? beat(t, 0.115, 0.272, 0.42) : 0
  const jump = home ? beat(winTime, 0.065, 0.31, 0.62) : 0
  const surge = on ? +!!f.rush : 0
  const recover = miss ? beat(t, 0, 0.39, 1.4) : 0
  const heave = on ? beat(t, 0, 0.12, 0.31) : 0
  const breathe = light ? 0 : Math.sin(2.15 * now) + 0.2 * Math.sin(4.3 * now + 0.5)
  const haul = track('haul', assist, 36, 0.83)
  const tension = track('strain', load, 29, 0.85)
  const pull = haul * (0.6 + 0.33 * tension) + 0.21 * tension
  const turnCycle = light ? 0 : Math.sin(turn) * haul
  const extra = track('rush', surge, 28, 0.7)
  const biteUp = track('surprise', bite || hooked ? 1 : 0, 39, 0.75)
  const happy = track('happy', home && winTime > 0.12 ? 1 - settle : 0, 30, 0.78)
  const rebound = home ? beat(winTime, 0, 0.085, 0.255) : 0
  const tired = track('sad', miss ? Math.max(0.06, recover) : 0, 21)
  const joy = light ? 0 : jump + 0.46 * (home ? beat(winTime, 0.5, 0.73, 1.06) : 0)
  const shift = light ? 0.5 : 1
  const impulse = back + heave + rebound
  const waist = track(
    'waist',
    shift *
      (-10.7 * pull +
        2.15 * extra -
        5 * impulse +
        7 * toss +
        2.9 * biteUp +
        4.8 * tired -
        2.4 * happy -
        4 * joy +
        0.58 * breathe -
        1.2 * turnCycle),
    32,
    0.73,
  )
  const arm = track(
    'arm',
    shift *
      (-14.2 * pull -
        6 * impulse +
        5 * toss +
        2.6 * biteUp +
        1.5 * extra +
        3 * turnCycle +
        4 * happy -
        2.2 * joy -
        0.75 * breathe),
    42,
    0.72,
  )
  const nod = track(
    'nod',
    shift *
      (-5.6 * pull +
        2.5 * extra -
        6.3 * impulse +
        3 * toss +
        3.4 * react +
        1.3 * anticipate -
        7.4 * biteUp +
        8.1 * tired -
        8 * happy +
        5.8 * admire -
        5.7 * answer -
        6.2 * joy +
        0.86 * breathe +
        1.4 * Math.sin(1.1 * now)),
    23,
    0.72,
  )
  track(
    'hair',
    clamp(-0.16 * (waist - nod) + -2.8 * (rig.v.nod || 0) + 1.24 * Math.sin(2.8 * now), -6, 6),
    17,
    0.55,
  )
  track('breath', -2 * breathe - 4 * joy - 1.3 * haul + 1.6 * tired, 25)
  track(
    'lowerL',
    shift * (-12 * pull + 1.6 * extra - 6 * impulse - 13 * happy - 5 * joy + 2.6 * Math.sin(2.12 * now)),
    15,
    0.62,
  )
  track(
    'lowerR',
    shift * (-16 * pull + 2.4 * extra - 7 * impulse - 20 * happy - 8 * joy + 3.1 * Math.sin(2.12 * now - 0.7)),
    15,
    0.59,
  )
  track('flex', shift * (18 * load + 7 * extra + 6 * biteUp + 2 * turnCycle - 6 * heave), 26, 0.57)
  track('back', back, 48, 0.65)
  track('toss', toss, 46, 0.65)
  track('concentrate', on ? clamp(0.58 * haul + 0.56 * tension + 0.19 * extra) : 0, 32)
  track('fist', home && winTime > 0.135 ? 1 - settle : 0, 24, 0.77)
  track('pout', miss ? beat(t, 0, 0.24, 0.83) : 0, 22)
  track('smile', 0.43 * settle + 0.33 * answer, 22)
  const glancing = light ? 0 : 'idle' === state ? beat(now % 8.7, 4.35, 4.91, 5.65) : answer
  const softBlink = light
    ? 0
    : Math.max(...[1.43, 4.57, 4.87, 8.09].map((a) => beat(now % 10.37, a, a + 0.068, a + 0.176)))
  q.blink = softBlink * (1 - clamp(haul + biteUp + happy))
  q.blink = Math.max(
    q.blink,
    miss ? Math.max(beat(t, 0.06, 0.17, 0.37), beat(t, 1.23, 1.33, 1.47)) : 0,
    home ? beat(winTime, 0.14, 0.22, 0.38) : 0,
  )
  track('lookX', clamp(0.25 * extra - glancing - 0.18 * happy, -1, 1), 37)
  track('lookY', 0.44 * biteUp + 0.54 * admire + 0.27 * pull - 0.44 * happy + 0.47 * tired - 0.25 * glancing, 29)
  const excited = track('catReach', bite || hooked || (on && line > 75) ? 1 : 0.78 * comfort, 31, 0.76)
  track(
    'catNod',
    shift *
      (2.5 * breathe +
        8 * react +
        6 * anticipate -
        9 * excited +
        9 * extra +
        10 * tired -
        7 * happy -
        9 * comfort +
        7 * admire +
        4 * toss),
    23,
    0.7,
  )
  track(
    'catLean',
    shift * (1.3 * breathe - 8 * excited + 4 * extra + 6 * tired - 4 * happy + 6 * comfort),
    18,
    0.65,
  )
  track(
    'tail',
    shift * (6.3 * Math.sin(2.16 * now) + 2.4 * Math.sin(3.7 * now) - 7 * excited + 4 * tired + 8 * joy),
    19,
    0.61,
  )
  track('catUp', 59 * -joy + 6 * recover, 34, 0.66)
  q.catBlink = Math.max(
    light ? 0 : beat(now % 4.6, 2.15, 2.23, 2.4) * (1 - excited),
    happy,
    0.8 * tired,
    ease((comfort - 0.64) / 0.33),
  )
  q.cheer = joy
  q.headTilt = nod - waist
  q.armAngle = arm
}

function pivot(x, y, angle) {
  c.translate(x, y)
  c.rotate(angle * rad)
  c.translate(-x, -y)
}

function spotColor(x, y, r, stops) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  stops.forEach((a, i) => g.addColorStop(i / (stops.length - 1), a))
  return g
}

function ink(path, color, w = 0) {
  let p = 'string' === typeof path ? new Path2D(path) : path
  if (w) {
    c.lineWidth = w
    c.strokeStyle = color
    c.stroke(p)
  } else {
    c.fillStyle = color
    c.fill(p)
  }
}

function part(k, path) {
  c.save()
  c.clip('string' === typeof path ? new Path2D(path) : path)
  draw(k, 0, 0, 480)
  c.restore()
}

function fromJoint(x, y) {
  const m = c.getTransform()
  return [(x * m.a + y * m.c + m.e) / ratio, (x * m.b + y * m.d + m.f) / ratio]
}

function eye(x, y, far, q) {
  const strain = clamp(q.concentrate),
    joy = clamp(q.happy),
    wow = clamp(q.surprise)
  const closed = clamp(
    Math.max(q.blink, ease((joy - 0.18) / 0.61), far ? ease((strain - 0.56) / 0.39) : 0.24 * strain),
  )
  c.save()
  c.translate(x, y)
  c.rotate(far ? -0.48 : 0.39)
  far && c.scale(0.84, 0.76)
  const arch = -12 - 2 * wow + closed * (13 + 2.5 * joy)
  const bend = 1 + 3 * joy + 1.6 * wow
  if (closed < 0.7) {
    c.save()
    c.globalAlpha = clamp(1 - 1.7 * closed)
    ellipse(1 + 3.2 * q.lookX, 4 * q.lookY - 2, 1.75 + wow, 1.8 + wow, '#fffce9')
    ellipse(4 + 2.3 * q.lookX, 6 + 3 * q.lookY, 1.3, 1.45, '#ffdf83ad')
    c.restore()
  }
  if (closed > 0.01) {
    c.save()
    c.globalAlpha = clamp(3.7 * closed)
    const flesh = grad(-16, 32, '#d6864e', '#ffc994', '#ffce9e')
    c.beginPath()
    c.moveTo(-17, -7)
    c.quadraticCurveTo(-15, -17, 3, -15)
    c.quadraticCurveTo(12, -14, 15, -4)
    c.lineTo(16, arch + 7)
    c.quadraticCurveTo(0, arch - 6 - bend, -16, arch + 6)
    c.closePath()
    c.fillStyle = flesh
    c.fill()
    const bottom = 13 - 12 * closed
    c.beginPath()
    c.moveTo(-15, bottom - 1)
    c.quadraticCurveTo(-1, bottom + 5 * (1 - closed) - 7 * joy, 15, bottom - 1)
    c.lineTo(16, 11)
    c.quadraticCurveTo(1, 21, -16, 11)
    c.closePath()
    c.fillStyle = grad(-1, 17, '#ffcc9c', '#ffd4a6', '#ffc094')
    c.fill()
    c.restore()
  }
  if (closed > 0.51) {
    c.save()
    c.globalAlpha = ease((closed - 0.51) / 0.22)
    let cover = spotColor(0, 0, 21, ['#ffd1a0', '#ffd1a0', '#ffcd9b', '#ffcb9800'])
    ellipse(0, 0, 21, 20, cover)
    c.restore()
  }
  if (closed < 0.03) {
    c.restore()
    return
  }
  c.rotate(far ? 0.61 * ease((closed - 0.12) / 0.6) : -0.21 * closed)
  c.globalAlpha = clamp(3 * closed)
  const outer = arch + 5 + (far ? 1 : 0),
    inner = arch + 6 + 1.2 * strain
  c.beginPath()
  c.moveTo(-15, outer)
  c.quadraticCurveTo(-1, arch - 5 - bend, 14, inner)
  c.strokeStyle = '#512519'
  c.lineCap = 'round'
  c.lineWidth = closed > 0.6 ? 3.5 : 3.15
  c.stroke()
  if (!far) {
    c.beginPath()
    c.moveTo(-11, outer - 1)
    c.lineTo(-17, outer - 3)
    c.lineTo(-14, outer + 2)
    c.fillStyle = '#482118'
    c.fill()
  }
  c.restore()
}

function expression(n, q) {
  const [x, y, rx, ry, mx, my] = tailoring[wear[n][0]]
  c.save()
  const joy = clamp(q.happy),
    wow = clamp(q.surprise),
    eff = clamp(q.concentrate),
    oops = clamp(q.pout)
  for (let j = 0; j < 2; j++) {
    const u = j ? rx - 4 : x - 10,
      v = j ? ry + 6 : y + 17
    c.save()
    c.globalAlpha = 0.36 + 0.45 * joy + 0.17 * eff
    ellipse(u, v, 14, 8, spotColor(u, v, 14, ['#ff685990', '#ff75644c', '#ff987000']))
    c.restore()
  }
  eye(x, y, !1, q)
  eye(rx, ry, !0, q)
  if (eff + wow + oops > 0.02) {
    c.save()
    c.translate(x, y)
    c.lineCap = 'round'
    c.globalAlpha = clamp(eff + wow + oops)
    ink('M-12 -26 Q-5 ' + (-28 - 4 * wow) + ' 10 ' + (6 * eff - 22 - 4 * oops - 3 * wow), '#51291e', 2.7)
    c.restore()
  }
  c.translate(mx, my)
  c.rotate(0.31)
  const sorrow = clamp(q.sad)
  const mouth = clamp(0.83 * wow + 0.66 * eff + joy + 0.46 * oops + q.smile)
  const closeLip = sorrow * (1 - clamp(1.95 * oops))
  if (mouth > 0.015 || q.sad > 0.01) {
    c.save()
    c.globalAlpha = clamp(3 * mouth + 1.3 * sorrow)
    ellipse(0, 0, 15, 10, spotColor(0, 0, 14, ['#ffd19f', '#ffce9b', '#ffca9500']))
    c.globalAlpha = clamp(3 * mouth) * (1 - closeLip)
    let w = 6.1 - 1.6 * wow + 3.8 * joy + 1.7 * eff - 2 * oops + 2 * q.smile,
      top = -1.6 - 4.8 * mouth,
      bottom = 1.7 + 6.4 * mouth
    c.beginPath()
    c.moveTo(-w, top + 0.8 + 3.3 * wow)
    c.bezierCurveTo(
      0.4 * -w,
      top + 3 * joy - 2 * wow + 4 * q.smile,
      0.6 * w,
      top + 3 * joy - 2 * wow + 4 * q.smile,
      w,
      top + 0.6 + 3.3 * wow,
    )
    c.bezierCurveTo(w + 0.4, bottom + 2, 0.2 - w, bottom + 2, -w, top + 0.8)
    c.closePath()
    c.fillStyle = grad(top, bottom - top, '#6e271e', '#a63222', '#e25b40')
    c.fill()
    c.lineWidth = 1.3
    c.strokeStyle = '#b3482c'
    c.stroke()
    c.clip()
    ellipse(0, bottom + 1, 0.76 * w, 3.6, '#ff9982')
    ;(joy > 0.4 || eff > 0.3) && ellipse(0, top - 0.5, 0.93 * w, 3.6, '#fff2da')
    c.restore()
    if (closeLip > 0.02) {
      c.globalAlpha = clamp(1.4 * closeLip)
      c.lineCap = 'round'
      ink('M-6 2 Q0 -4 6 1', '#8d4126', 2.1)
    }
  }
  c.restore()
}

function lining(d) {
  const [x, y, rx, ry, mx, my, hx, hy, tx, ty, ex, ey, lap, knee, split, lit, dark, trim] = d
  c.save()
  const r = hx - 32,
    w = r - ex
  c.beginPath()
  c.moveTo(ex - 18, ey - 22)
  c.lineTo(r - 6, ey - 28)
  c.quadraticCurveTo(r + 18, ey + 7, r + 1, lap + 27)
  c.lineTo(ex - 18, lap + 23)
  c.closePath()
  c.fillStyle = grad(ey - 18, lap - ey + 39, dark, dark, lit, lit, dark)
  c.fill()
  c.clip()
  c.save()
  for (let j = 0; j < 7; j++) {
    c.lineWidth = j % 2 ? 1 : 2
    c.strokeStyle = j % 2 ? '#ffeed83b' : '#51261219'
    c.beginPath()
    c.moveTo(ex + 11 * j, ey)
    c.quadraticCurveTo(ex + 8 + 11 * j, ey + 15, ex + 3 + 11 * j, lap + 14)
    c.stroke()
  }
  c.setLineDash([2, 2])
  c.lineWidth = 1.5
  c.strokeStyle = '#fff2c67a'
  c.beginPath()
  c.moveTo(ex, lap - 2)
  c.quadraticCurveTo(ex + 30, lap - 6, r, lap - 4)
  c.stroke()
  c.restore()
  c.fillStyle = spotColor(r - 13, lap - 10, 22, ['#fff3c454', '#f8ddb400'])
  c.fillRect(ex, ey, w, lap - ey)
  ellipse(r - 12, lap - 7, 4, 4, '#623b22')
  ellipse(r - 12, lap - 8, 3.4, 3.4, grad(lap - 12, 8, '#ffdf94', '#bb7431', '#eed896'))
  c.strokeStyle = '#4a211d4a'
  c.lineWidth = 2
  c.beginPath()
  c.moveTo(r - 6, lap - 41)
  c.lineTo(r - 6, lap + 15)
  c.stroke()
  c.restore()
}

function portrait(n, q, k) {
  const d = tailoring[wear[n][0]]
  const [x, y, rx, ry, mx, my, hx, hy, tipX, tipY, ex, ey, lap, knee, split] = d
  const back = x - 116
  const neck = x - 13
  c.save()
  pivot(neck, my + 7, 0.78 * q.headTilt)
  const edge =
    'M0 0H480V' +
    (tipY - 10) +
    'L' +
    (tipX - 10) +
    ' ' +
    (tipY - 10) +
    'L' +
    (tipX - 28) +
    ' ' +
    (tipY + 1) +
    'H' +
    (x + 30) +
    'L' +
    (x + 9) +
    ' ' +
    (my + 17) +
    ' Q' +
    (x - 11) +
    ' ' +
    (my + 13) +
    ' ' +
    (x - 29) +
    ' ' +
    (my + 8) +
    'L' +
    (x - 59) +
    ' ' +
    (my + 6) +
    'L' +
    (x - 83) +
    ' ' +
    (my + 21) +
    'H0Z'
  const ribbon = 'B3' === wear[n][0],
    flow = ribbon ? 141 : back + 34
  c.save()
  c.beginPath()
  c.rect(0, 0, flow + 5, 260)
  c.clip()
  pivot(flow - 1, y - 6, q.hair)
  part(k, ribbon ? 'M0 0H167V196L131 204L123 230H0Z' : edge)
  c.restore()
  c.save()
  c.beginPath()
  c.rect(flow - (ribbon ? 6 : 1), 0, 480, 300)
  c.clip()
  part(k, edge)
  c.restore()
  expression(n, q)
  if (!P.light && Math.sin(3.24 * clock + 0.6) > 0.91) {
    const a = clamp((Math.sin(3.24 * clock + 0.6) - 0.91) / 0.09)
    c.globalAlpha = 0.62 * a
    gleam(x - 52, y + 26, 4.7 * a)
  }
  c.restore()
}

function denim(k, d, q) {
  const [x, y, rx, ry, mx, my, hx, hy, tipX, tipY, ex, ey, lap, knee, split] = d
  const skirt = ['crewA1', 'crewB0', 'crewB2'].includes(k),
    boundary = split - (skirt ? 46 : 61)
  const bend = skirt ? 359 : knee
  const lower = skirt ? 354 : knee - 7
  part(
    k,
    'M0 ' +
      (lap - 1) +
      ' Q' +
      ex +
      ' ' +
      (lap - 6) +
      ' ' +
      (hx + 12) +
      ' ' +
      (lap + 1) +
      'H480V' +
      (bend + 3) +
      'H' +
      (boundary + 2) +
      'L' +
      (boundary + 1) +
      ' ' +
      (bend + 6) +
      'H0Z',
  )
  c.save()
  pivot(split, bend + 2, (q.lowerR + q.lowerL) * (skirt ? 0.305 : 0.43))
  part(
    k,
    'M' +
      (boundary + 6) +
      ' ' +
      lower +
      ' Q' +
      split +
      ' ' +
      (lower - 4) +
      ' ' +
      (split + 86) +
      ' ' +
      (bend - 3) +
      'H480V480H' +
      (boundary - 24) +
      'V' +
      (bend + 28) +
      'Q' +
      (boundary + 4) +
      ' ' +
      (bend + 24) +
      ' ' +
      (boundary + 6) +
      ' ' +
      lower +
      'Z',
  )
  c.restore()
}

const fistOffset = {
  A1: [348, 162],
  A2: [326, 162],
  A3: [326, 162],
  A4: [342, 146],
  A5: [320, 150],
  A6: [324, 149],
  B1: [350, 161],
  B2: [324, 160],
  B3: [310, 160],
  B4: [358, 157],
  B5: [325, 160],
  B6: [308, 156],
}

function angler(n, xx, yy, size) {
  let k = lookKey(n)
  if (!images[k]) {
    k = 'crewA0'
    n = 0
  }
  const d = tailoring[wear[n][0]],
    q = rig.q
  const [x, y, rx, ry, mx, my, hx, hy, tx, ty, ex, ey, lap, knee, split] = d
  c.save()
  c.translate(xx, yy)
  c.scale(size / 480, size / 480)
  const seat = fromJoint(ex + 17, lap)
  c.save()
  c.translate(0, q.breath)
  pivot(ex + 17, lap, q.waist)
  const yay = clamp(q.fist)
  if (yay > 0.01) {
    const hero = lookKey(n, 'happy'),
      [dx, dy] = fistOffset[wear[n][0]]
    c.save()
    const curve = 4 * yay * (1 - yay)
    const wx = (hx + 3 - 10 * (1 - ease(yay / 0.24))) * (1 - yay) + (x + 92.7) * yay + 17 * curve - 4 * q.cheer
    const wy = (hy + 15) * (1 - yay) + (my - 3) * yay + 7 * curve - 6 * q.cheer
    c.translate(wx, wy)
    c.rotate(rad * (67 - 59 * yay - 5 * q.cheer))
    c.translate(-dx, -dy)
    c.globalAlpha = ease(yay / 0.062)
    part(
      hero,
      'M' +
        (dx - 53) +
        ' ' +
        (dy + 42) +
        'L' +
        (dx - 17) +
        ' ' +
        (dy + 9) +
        'Q' +
        (dx - 23) +
        ' ' +
        (dy - 22) +
        ' ' +
        dx +
        ' ' +
        (dy - 24) +
        'H' +
        (dx + 32) +
        'V' +
        (dy + 92) +
        'H' +
        (dx - 60) +
        'Z',
    )
    c.restore()
  }
  const neck = fromJoint(x - 13, my + 7)
  ellipse(x - 14, my + 11, 16, 18, grad(my - 4, 32, '#7f3f20', '#f6b474'))
  lining(d)
  const shoulder =
    'M' +
    (x - 65) +
    ' ' +
    (my + 2) +
    'L' +
    (x - 13) +
    ' ' +
    (my + 1) +
    'L' +
    (x + 15) +
    ' ' +
    (my + 18) +
    'L' +
    (hx - 14) +
    ' ' +
    (hy + 1) +
    'L' +
    (ex + 18) +
    ' ' +
    (ey + 1) +
    'L' +
    (ex + 8) +
    ' ' +
    (lap + 6) +
    'H0V' +
    (my + 17) +
    'H' +
    (x - 85) +
    'Z'
  part(k, shoulder)
  c.restore()
  denim(k, d, q)
  c.translate(0, q.breath)
  pivot(ex + 17, lap, q.waist)
  const elbow = fromJoint(ex, ey)
  portrait(n, q, k)
  pivot(ex, ey, q.armAngle)
  const grip = fromJoint(tx, ty),
    reel = fromJoint(hx, hy)
  const sleeve =
    'M' +
    (ex - 38) +
    ' ' +
    (ey - 12) +
    'Q' +
    (ex - 2) +
    ' ' +
    (ey - 32) +
    ' ' +
    (ex + 27) +
    ' ' +
    (ey - 12) +
    'L' +
    (hx - 30) +
    ' ' +
    (hy - 12) +
    ' L' +
    (tx - 13) +
    ' ' +
    (ty - 5) +
    'H480V' +
    (lap + 1) +
    'H' +
    (hx - 7) +
    ' Q' +
    (ex + 24) +
    ' ' +
    (lap - 4) +
    ' ' +
    (ex - 38) +
    ' ' +
    (lap - 1) +
    'Z'
  if (yay > 0.025) {
    const drop = hx + 29 - 48 * ease(2.4 * yay)
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(480, 0)
    c.lineTo(480, hy + 10)
    c.lineTo(hx + 17, hy + 10)
    c.quadraticCurveTo(hx + 8, hy + 22, drop, hy + 18)
    c.quadraticCurveTo(drop + 2, lap - 4, drop - 18, lap - 4)
    c.lineTo(0, lap - 2)
    c.closePath()
    c.clip()
  }
  part(k, sleeve)
  c.restore()
  rig.joints = {
    seat,
    neck,
    elbow,
    grip,
    reel,
  }
  return rig.joints
}

function companion(n, cx, seat, size) {
  const q = rig.q,
    k = P.accessory && images[catKey(n)] ? catKey(n) : 'cat0'
  const plain = 'cat0' === k,
    neck = plain ? 260 : 287,
    blink = clamp(q.catBlink),
    paw = Math.max(q.catReach, q.happy)
  c.save()
  c.translate(cx + 0.5 * size, seat)
  c.scale(size / 480, size / 480)
  c.translate(-240, -(plain ? 428 : 456) + q.catUp)
  pivot(281, 435, q.catLean)
  if (paw > 0.001) {
    c.save()
    c.translate(337, neck + 35)
    c.rotate(rad * (111 - 114 * clamp(paw) - 14 * q.happy - 7 * q.cheer))
    c.translate(-324, -281)
    part('cat2', 'M322 257L405 195L475 201L475 332L339 325Z')
    c.restore()
  }
  const tail = 'kit8' !== k && 'kit11' !== k && 'kit4' !== k
  if (tail) {
    c.save()
    pivot(150, 366, q.tail)
    part(k, 'M0 145H141L157 205L186 237L185 291L151 357L150 427H0Z')
    c.restore()
  }
  const mask = tail
    ? plain
      ? 'M0 249H198Q269 278 356 252L480 242V480H0Z'
      : 'M0 250H162Q298 311 379 264L480 244V480H0Z'
    : 'M0 0H110L176 255L298 285L379 264L480 244V480H0Z'
  c.save()
  if (tail) {
    c.beginPath()
    c.moveTo(174, 245)
    c.lineTo(194, 290)
    c.lineTo(145, 356)
    c.lineTo(148, 460)
    c.lineTo(480, 480)
    c.lineTo(480, 225)
    c.closePath()
    c.clip()
  }
  part(k, mask)
  c.restore()
  ellipse(287, neck - 6, 66, 12, '#281815')
  c.save()
  pivot(290, neck - 10, q.catNod)
  const lower = plain ? 'Q345 289 217 260' : 'Q336 310 199 278'
  part(
    k,
    tail
      ? 'M142 0H480V244L389 ' + (neck - 26) + ' ' + lower + 'L169 ' + (neck - 4) + 'L150 188Z'
      : 'M98 0H480V244L389 261Q336 310 199 278L169 260L103 175Z',
  )
  const eyes = plain
    ? [
        [313, 183, 27, 26],
        [382, 153, 16, 25],
      ]
    : [
        [305, 212, 34, 30],
        [389, 179, 19, 30],
      ]
  for (const [x, y, w, h] of eyes) {
    c.save()
    c.translate(x, y)
    c.rotate(-0.33)
    if (blink > 0.015) {
      c.save()
      c.beginPath()
      c.ellipse(0, 0, w + 4, h + 3, 0, 0, tau)
      c.clip()
      c.fillStyle = grad(-h, 2 * h, '#563828', '#36211b', '#472c1f')
      c.fillRect(-w - 5, -h - 4, 2 * w + 10, (h + 4) * blink)
      c.fillRect(-w - 5, (h + 4) * (1 - blink), 2 * w + 10, (h + 4) * blink + 2)
      c.restore()
      c.globalAlpha = clamp(1.5 * blink)
      c.strokeStyle = '#130f0f'
      c.lineWidth = 7
      c.lineCap = 'round'
      c.beginPath()
      c.moveTo(0.81 * -w, 4 - (1 - blink) * h)
      c.quadraticCurveTo(0, -18, 0.75 * w, 4 - (1 - blink) * h)
      c.stroke()
    } else {
      q.surprise > 0.1 && ellipse(1, -8, 4.6 * q.surprise, 4.6 * q.surprise, '#fff4d2')
    }
    c.restore()
  }
  if (q.happy > 0.01) {
    c.globalAlpha = clamp(q.happy)
    c.save()
    c.translate(plain ? 373 : 376, plain ? 201 : 237)
    c.rotate(-0.48)
    ellipse(0, 0, 13, 12, '#220f0e')
    ellipse(0, 5, 10, 7, '#ff8c78')
    c.restore()
  }
  c.restore()
  c.restore()
}
