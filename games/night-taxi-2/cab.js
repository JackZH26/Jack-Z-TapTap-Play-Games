'use strict'

const c = hud.getContext('2d'),
  amber = '#ffb25f',
  paper = '#f6ecdb',
  faint = '#b4bebe',
  mint = '#85e0c5'

const serif = '"Kaiti SC",KaiTi,STKaiti,"Songti SC",serif',
  sans = '"PingFang SC","Microsoft YaHei",sans-serif'

function box(x, y, w, h, r, col, stroke) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  if (col) {
    c.fillStyle = col
    c.fill()
  }
  if (stroke) {
    c.lineWidth = 1.6
    c.strokeStyle = stroke
    c.stroke()
  }
}

function line(x, y, u, v, w, col) {
  c.strokeStyle = col
  c.lineWidth = w
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(u, v)
  c.stroke()
}

function rim(cc, x, y, r, w, a, b, col) {
  cc.beginPath()
  cc.arc(x, y, r, a, b)
  cc.lineWidth = w
  cc.strokeStyle = col
  cc.stroke()
}

function label(str, x, y, size, col = paper, weight = 500, align = 'center', face = sans, maxw = 630) {
  'en' === document.documentElement.lang &&
    (face === sans ? (face = 'Arial,sans-serif') : face === serif && (face = 'Georgia,"Times New Roman",serif'))
  c.textAlign = align
  c.textBaseline = 'middle'
  c.fillStyle = col
  c.font = weight + ' ' + size + 'px ' + face
  c.fillText(nightText.line(str), x, y, maxw)
}

function returnHint(s, passed) {
  return passed
    ? '一段只换必要的次数，再贴近白巾刹车。'
    : null == s.practiceLeg
      ? '核对椅号，停稳按住。三段送对才算通过。'
      : nightText.text(
          'timeout' === s.miss ? 'practiceGate' : 'wrong' === s.miss ? 'practiceWrong' : 'practiceMiss',
        )
}

function shade(y, h, start, end, bleed = !1) {
  let g = c.createLinearGradient(0, y, 0, y + h)
  g.addColorStop(0, start)
  g.addColorStop(1, end)
  c.fillStyle = g
  c.fillRect(bleed ? -stage.left : 0, y, bleed ? stage.width : 648, h)
}

let shell, cargoArt, wideShell

function initCab() {
  let src = pics.cargo,
    w = src.width
  cargoArt = canvas(w, w)
  let ctx = cargoArt.getContext('2d')
  ctx.drawImage(src, 0, 0)
  let data = ctx.getImageData(0, 0, w, w),
    rgba = data.data
  for (let j = 0; j < rgba.length; j += 4) {
    let other = max(rgba[j], rgba[j + 2])
    let excess = rgba[j + 1] - other
    rgba[j + 3] = 255 * unit((130 - excess) / 105)
    excess > 12 && (rgba[j + 1] = other + 6)
  }
  ctx.putImageData(data, 0, 0)
  let p = pics.cab
  shell = canvas(p.width, p.height)
  let k = shell.getContext('2d')
  k.drawImage(p, 0, 0)
  let im = k.getImageData(0, 0, p.width, Math.ceil(0.13 * p.height)),
    a = im.data
  for (let j = 0; j < a.length; j += 4) {
    let v = max(a[j], a[j + 2])
    if (a[j + 1] - v > 24) {
      a[j + 3] = clamp(255 - 1.52 * (a[j + 1] - v), 0, 255)
      a[j + 1] = v
    }
  }
  k.putImageData(im, 0, 0)
  wideShell = canvas(p.width, p.height)
  const edge = wideShell.getContext('2d')
  edge.drawImage(shell, 0, 0)
  edge.globalCompositeOperation = 'destination-in'
  const mount = edge.createLinearGradient(0, 0, p.width, 0)
  mount.addColorStop(0.61, '#000')
  mount.addColorStop(0.725, '#0000')
  edge.save()
  edge.beginPath()
  edge.rect(0, 0, p.width, 0.431 * p.height)
  edge.clip()
  edge.fillStyle = mount
  edge.fillRect(0, 0, p.width, p.height)
  edge.restore()
  const fade = edge.createLinearGradient(0, 0, p.width, 0)
  fade.addColorStop(0.92, '#000')
  fade.addColorStop(1, '#0000')
  edge.fillStyle = fade
  edge.fillRect(0, 0, p.width, p.height)
}

function beginCab() {
  const { left, top, width, height } = stage
  c.setTransform(res, 0, 0, res, left * res, top * res)
  c.clearRect(-left, -top, width + 1, height + 1)
}

function coverCab() {
  c.fillRect(-stage.left, -stage.top, stage.width + 1, stage.height + 1)
}

function windscreen(s) {
  const { left, top, width } = stage
  c.save()
  c.translate(-left, -top)
  c.scale(width / 648, 1 + top / (445 + extra))
  glass(c, s)
  c.restore()
  const tint = c.createLinearGradient(0, -top, 0, wide ? 110 : 195)
  tint.addColorStop(0, '#05080adb')
  tint.addColorStop(1, '#090c0e00')
  c.fillStyle = tint
  c.fillRect(-left, -top, width, top + (wide ? 110 : 195))
}

function dashboard(s) {
  const { left, width, height, top } = stage
  const size = wide ? clamp(W / 1250, 0.68, 1.24) : 1
  const y = H - (wide ? 236 : 535) + 0.42 * s.bob
  c.save()
  c.translate(-left, y)
  const bottom = height - top - y + 1,
    g = c.createLinearGradient(0, -12, 0, bottom)
  for (const [t, col] of [
    [0, '#08101900'],
    [0.03, '#070f16'],
    [0.05, '#263642'],
    [0.07, '#122839'],
    [0.15, '#202e39'],
    [0.41, '#0d171e'],
    [0.48, '#303942'],
    [0.49, '#07090c'],
    [0.6, '#16222b'],
    [1, '#05090e'],
  ]) {
    g.addColorStop(t, col)
  }
  c.fillStyle = g
  c.fillRect(0, -12, width + 1, bottom + 12)
  const vent = width - 300
  box(vent, 86, 274, 84, 16, '#060a0e', '#34434a')
  for (let i = 0; i < 6; i++) {
    line(vent + 10, 98 + 11 * i, width - 36, 98 + 11 * i, 3, '#27333a')
  }
  line(vent + 142, 93, vent + 142, 162, 7, '#25333c')
  c.scale(size, size)
  c.translate(0, -91)
  const art = wide || left > 0.01 ? wideShell : shell
  const img = () => c.drawImage(art, 0, 0, 648, 810)
  img()
  c.save()
  let turn = 0.65 * s.steer
  c.translate(205, 328)
  c.rotate(turn)
  c.translate(-205, -328)
  c.clip(
    new Path2D(
      'M0 145L43 128L78 142 Q170 53 283 106 Q410 148 435 303 L450 320L459 366L431 430L393 464 Q323 590 165 574 Q60 550 0 464Z M95 193L107 291L278 265L370 319L386 294 Q339 82 117 171Z',
    ),
    'evenodd',
  )
  img()
  c.restore()
  box(205, 205, 67, 49, 12, '#110f0c')
  let angle = 2.73 + 0.021 * s.v
  line(239, 233, 239 + 53 * cos(angle), 233 + 47 * sin(angle), 3.5, '#ff992c')
  label(String(Math.round(s.v)), 239, 224, 27, '#ffd598', 700)
  label('km/h', 239, 244, 12, amber)
  const f = s.flow
  if (s.time < f.blink && sin(12 * (f.blink - s.time)) > 0) {
    const x = f.lane ? 189 : 289,
      d = f.lane ? -10 : 10
    line(x, 215, x + d, 224, 4, mint)
    line(x + d, 224, x, 233, 4, mint)
  }
  box(478, 487, 92, 40, 3, '#200f0c')
  c.shadowColor = '#f21'
  c.shadowBlur = 9
  label(
    (s.job.fare * unit(trip(s) / (s.job.end - s.job.at))).toFixed(2),
    524,
    510,
    27,
    '#ff4323',
    600,
    'center',
    'monospace',
  )
  c.shadowBlur = 0
  c.restore()
  if (wide) {
    return
  }
  c.save()
  c.translate(0, y - 91)
  c.globalAlpha = 0.13 + 0.29 * s.night
  shade(86, 530, '#011323', '#03070f', !0)
  c.globalAlpha = 1
  let light = 0.16 * Math.exp(-((((s.z % 48) - 24) / 6) ** 2))
  if (light > 0.001) {
    c.globalAlpha = light
    shade(91, 479, '#ff9844', '#e8913a22', !0)
    c.globalAlpha = 1
  }
  c.translate(427, -62)
  box(-9, 180, 217, 66, 8, '#080a0b', '#414142')
  box(0, 0, 200, 399, 24, '#060707', '#667071')
  box(7, 7, 186, 382, 19, '#10191e', '#1d3037')
  phone(s)
  c.restore()
}

const ink = '#170f0a',
  coal = '#091416ec',
  bronze = '#b88e5d'

function button(str, x, y, w, h, lit = !1, small = 27) {
  box(x, y, w, h, 0.46 * h, lit ? amber : coal, lit ? null : bronze)
  label(str, x + w / 2, y + 0.48 * h, small, lit ? ink : paper, 600, 'center', sans, w - 28)
}

const slots = [
  'bowl',
  'tin',
  'tape',
  'scarf',
  'coat',
  'collar',
  'tag',
  'robe',
  'card',
  'pair',
  'cup',
  'key',
  'jacket',
  'shoe',
  'candle',
  'boot',
]

function object(id, x, y, size) {
  let i = slots.indexOf('guest' === id ? 'bowl' : id)
  if (i < 0) {
    return
  }
  let a = cargoArt.width / 4
  c.save()
  c.shadowColor = '#000d'
  c.shadowBlur = 6
  c.shadowOffsetY = 2
  c.drawImage(
    cargoArt,
    a * (i % 4) + 2,
    a * floor(i / 4) + 2,
    a - 4,
    a - 4,
    x - 0.5 * size,
    y - 0.5 * size,
    size,
    size,
  )
  c.restore()
}

function phone(s) {
  const j = s.job,
    offer = 'offer' === s.phase,
    a = nearby(s),
    target = station(s)
  const distance = a && enabled(s, a) ? a.at - trip(s) : target ? target - s.z : j.end - s.z
  label(j.time, 21, 37, 21, amber, 700, 'left', sans, 106)
  label(num(s.run ? s.id : s.n), 170, 37, 20, faint, 600, 'right')
  line(20, 60, 180, 60, 1, '#608083')
  label(
    s.run ? (s.practice ? '练习' : '本周') + ' · ' + (s.part + 1) + '/4' : j.name,
    100,
    97,
    29,
    paper,
    700,
    'center',
    serif,
    161,
  )
  const map = s.run
    ? s.points + ' 分'
    : offer
      ? '¥ ' + j.fare.toFixed(2)
      : s.departed
        ? '已送达'
        : s.boarded
          ? loads[s.cargo]
          : j.from
  label(map, 100, 138, 22, faint, 500, 'center', sans, 167)
  if (offer) {
    line(100, 170, 100, 203, 3, amber)
    rim(c, 100, 169, 6, 3, 0, 7, amber)
    label(j.from, 100, 232, 24, paper, 500, 'center', sans, 167)
    label('去 ' + j.to, 100, 272, 25, mint, 600, 'center', sans, 167)
  } else if (door(s) && s.taken && !s.done) {
    let late = s.run ? leg(s).late : 6 === s.n
    let fraction = late ? unit((s.clock - 6) / 6) * unit((21 - s.clock) / 2) : unit((13 - s.clock) / 13)
    box(37, 171, 126, 87, 2, '#061010', bronze)
    c.save()
    c.beginPath()
    c.rect(38, 172, 124, 85)
    c.clip()
    for (let y = 176 - 89 * fraction; y < 258 - 89 * fraction; y += 9) {
      line(38, y, 162, y, 7, late ? '#71302a' : '#556469')
    }
    c.restore()
    label(
      !1 === s.open ? '错过' : s.open ? '进门' : late ? '等开门' : '快关门',
      100,
      285,
      23,
      gateOpen(s) ? mint : amber,
      600,
    )
  } else {
    const tag = a && enabled(s, a) ? a.name : s.run ? loads[leg(s).goal] : s.boarded ? j.to : '上车点'
    label(tag, 100, 191, 25, mint, 600, 'center', sans, 166)
    label(s.locked ? '咔 哒' : s.departed ? '—' : max(0, Math.ceil(distance)) + ' m', 100, 236, 30, paper, 700)
    label(
      musicSwitch(s)
        ? '▏▊▎ ▋▌▎▉'
        : s.radio
          ? 'FM  97.4'
          : s.run
            ? loads[s.cargo]
            : s.flow.lane
              ? '借道'
              : s.flow.passes
                ? '已超 ' + s.flow.passes + ' 辆'
                : '乡道  041',
      100,
      280,
      20,
      amber,
      500,
      'center',
      sans,
      165,
    )
  }
  const primary = offer || near(s) || musicSwitch(s) || s.locked
  let title = offer
    ? '接 单'
    : s.locked
      ? '转头看'
      : near(s)
        ? s.boarded
          ? '送 达'
          : '接 人'
        : musicSwitch(s)
          ? s.radio
            ? '关电台'
            : '开电台'
          : s.braking
            ? '制 动'
            : s.departed
              ? '结 单'
              : '巡 航'
  button(title, 19, 311, 162, 61, primary, 26)
}

function mirror(s) {
  const k = s.zoom,
    [x, y, w, h] = mirrorBounds(s)
  c.save()
  box(W / 2 - 26, -stage.top, 52, y + 22 + stage.top, 11, '#0c0d0d')
  c.shadowColor = '#000a'
  c.shadowBlur = 15
  c.shadowOffsetY = 10
  box(x - 10, y - 10, w + 20, h + 20, 28, '#070909', '#535858')
  c.shadowBlur = 0
  c.shadowOffsetY = 0
  box(x, y, w, h, 19, '#111')
  c.clip()
  c.clearRect(x - 1, y - 1, w + 2, h + 2)
  c.globalAlpha = 0.045 + 0.1 * max(0, cos(((s.z - 24) * PI) / 24))
  shade(y, h, '#ffbe78', '#c9e1fa11')
  c.globalAlpha = 1
  if (s.boarded && !s.departed && !s.locked) {
    let pos = x + w * (4 === seatRow(s) ? 0.32 : 0.71)
    object(s.cargo, pos, y + 0.69 * h, 0.83 * h)
  }
  line(x + 14, y + 2, x + w - 14, y + 2, 2, '#b7d6e755')
  c.restore()
  if (!wide && !paused && 'offer' !== s.phase && 'end' !== s.phase && 'coda' !== s.phase && k < 0.4) {
    box(563, 71, 65, 65, 32, '#070b0e99', '#fffcde44')
    for (let a of [589, 602]) {
      line(a, 92, a, 115, 6, paper)
    }
    box(20, 71, 65, 65, 33, '#070b0e99', '#fffcde44')
    c.fillStyle = paper
    c.fill(new Path2D('M37 99 L44 99L54 90L54 116L44 108L37 108Z'))
    if (muted) {
      line(34, 89, 68, 119, 3, amber)
    } else {
      rim(c, 51, 103, 11, 2, -0.86, 0.86, paper)
      rim(c, 51, 103, 17, 2, -0.86, 0.86, paper)
    }
  }
}

function marker(s) {
  let m = s.marker
  if (!m) {
    return
  }
  let { seat, scale, x, y, fake } = m
  const dist = seat.at - trip(s),
    inside = abs(dist) <= radius(s)
  c.save()
  c.translate(x, y)
  if (fake) {
    c.globalAlpha = 0.37
    c.scale(-1, 1)
    c.save()
    c.scale(scale / 62, scale / 62)
    box(-22, -98, 44, 56, 6, null, paper)
    box(6, -98, 16, 46, 3, paper)
    for (let dx of [-20, 20]) {
      line(dx, -47, dx, 0, 6, paper)
    }
    line(-23, -44, 23, -44, 7, paper)
    c.restore()
  }
  if ('guest' === seat.item) {
    object('coat', 0, 1.08 * -scale, 1.07 * scale)
    object('bowl', 0, 0.89 * -scale, 0.48 * scale)
  } else {
    object(seat.item, 0, -0.93 * scale, 0.85 * scale)
  }
  s.run || 0 !== s.n || object(seat.id ? 'boot' : 'shoe', -0.64 * scale, -0.14 * scale, 0.63 * scale)
  s.run || 2 !== s.n || object('candle', 0.63 * scale, -0.29 * scale, 0.74 * scale)
  if (!seat.used) {
    let d = clamp(0.81 * scale, 24, 70)
    c.save()
    c.scale(1, 0.29)
    rim(c, 0, 3, d, 6, 0, 7, inside ? amber : '#f9ebcbaf')
    c.restore()
    s.charge > 0 && rim(c, 0, -scale, d + 7, 6, -PI / 2, -PI / 2 + (2 * PI * s.charge) / 0.75, mint)
    if (!s.run && 0 === s.n && dist > 2) {
      const y = 1.65 * -scale - 34 + 6 * sin(5 * s.time)
      for (let i of [-1, 1]) {
        line(0, y, 15 * i, y - 13, 4, amber)
      }
    }
  }
  c.restore()
}

function displaySide(s) {
  let y = 0.44 * H,
    scale = gentle ? 2.37 : 2.45 + 0.019 * sin(2 * s.time)
  c.save()
  const offset = (W - 648) / 2 + stage.left
  c.fillStyle = '#03070a'
  c.fillRect(-offset, -stage.top, stage.width, stage.height)
  const w = max(648 * scale, stage.width / (gentle ? 0.72 : 1)),
    h = 0.5625 * w
  const x = clamp(324 - w * (gentle ? 0.48 : 0.598), stage.width - offset - w * (gentle ? 0.72 : 1), -offset)
  c.translate(x + (gentle ? 0 : 640 * (1 - s.turn)), y)
  gentle
    ? c.drawImage(
        pics.side,
        0,
        0.57 * pics.side.height,
        0.72 * pics.side.width,
        0.43 * pics.side.height,
        0,
        0.23 * -h,
        0.72 * w,
        0.43 * h,
      )
    : c.drawImage(pics.side, 0, 0.43 * -h, w, h)
  c.restore()
  c.save()
  c.translate((648 - W) / 2, 0)
  shade(y - h * (gentle ? 0.23 : 0.43) - 1, 0.17 * h, '#03070a', '#03070a00', !0)
  shade(y + h * (gentle ? 0.03 : 0.4), 0.17 * h + 2, '#03070a00', '#03070a', !0)
  c.restore()
  label(
    gentle ? '杯盖轻轻响了一声。' : s.turnAge > 1.25 ? '这杯子刚才没盖。' : '',
    324,
    H - 278,
    34,
    paper,
    600,
    'center',
    serif,
  )
  button('转回去', 178, H - 166, 292, 78, !1)
}

function dialogue(value, col, x = 324, y = H - 211, width = 598) {
  const str = nightText.line(value)
  const english = 'en' === document.documentElement.lang
  c.font = '600 36px ' + (english ? 'Georgia,"Times New Roman",serif' : serif)
  if (c.measureText(str).width <= width) {
    label(str, x, y, 36, col, 600, 'center', serif, width)
    return
  }
  const gap = english ? ' ' : '',
    parts = str.split(gap)
  let split = 1,
    cost = 1 / 0
  for (let i = 1; i < parts.length; i++) {
    if (/^[。，！？”、…]/.test(parts[i])) {
      continue
    }
    const w = max(c.measureText(parts.slice(0, i).join(gap)).width, c.measureText(parts.slice(i).join(gap)).width)
    if (w < cost) {
      cost = w
      split = i
    }
  }
  label(parts.slice(0, split).join(gap), x, y - 18, 30, col, 600, 'center', serif, width)
  label(parts.slice(split).join(gap), x, y + 18, 30, col, 600, 'center', serif, width)
}

function driveHint(s) {
  if (null !== s.stop) {
    return '正在靠边停车'
  }
  if (near(s)) {
    return s.boarded ? '靠边送达' : '靠边接人'
  }
  if ('pickup' === s.phase) {
    return '上推加速     下拉制动     松手巡航'
  }
  if ('board' === s.phase) {
    return '轻点后视镜，看看后排'
  }
  if ('ride' !== s.phase) {
    return ''
  }
  if (s.locked) {
    return '点右边转头     上推离开'
  }
  if (fork(s)) {
    return (s.left ? '左侧内弯' : '右侧外弯') + '     左右滑动选路'
  }
  if (musicSwitch(s)) {
    return '点手机' + (s.radio ? '关台，送值班室' : '开台，送塔下')
  }
  let a = nearby(s)
  if (s.hold > 0) {
    return 'none' === s.cargo ? '已放下  ·  松手开车' : '带上了' + loads[s.cargo] + '  ·  松手开车'
  }
  if (a && enabled(s, a)) {
    let d = a.at - trip(s)
    return s.charge > 0
      ? '稳住刹车…'
      : -1 === input && d > radius(s) + 1 && s.v < 2
        ? '早了  ·  松手再往前挪 ' + Math.ceil(d - radius(s)) + ' 米'
        : d <= radius(s) + 1
          ? '继续下拉，按住换物'
          : '白巾椅   ' + Math.ceil(d) + ' m    ·    靠近后刹停'
  }
  if (door(s) && s.taken && null == s.open) {
    return (s.run ? leg(s).late : 6 === s.n) ? '轻拉慢行  ·  等幕布升起' : '上推加速  ·  赶在关门前'
  }
  const cue = drivingCue(s)
  return (
    cue ||
    (s.run
      ? '四段连送    ·    完成三段过关'
      : s.n || s.done
        ? s.changed || s.done
          ? '送往  ·  ' + s.job.to
          : 8 === s.n && trip(s) > 580
            ? ''
            : s.job.to + '     /     ' + num(s.n)
        : '白手巾下停车  ·  下拉到底，按住刹车')
  )
}

function cockpit(s) {
  beginCab()
  marker(s)
  windscreen(s)
  let edge = c.createLinearGradient(-stage.left, 0, stage.width - stage.left, 0)
  for (let [pct, col] of [
    [0, '#000a'],
    [0.09, '#0000'],
    [0.91, '#0000'],
    [1, '#000a'],
  ]) {
    edge.addColorStop(pct, col)
  }
  c.fillStyle = edge
  coverCab()
  dashboard(s)
  const foot = c.createLinearGradient(0, H - 411, 0, H + 24)
  foot.addColorStop(0, '#01040600')
  foot.addColorStop(1, '#010305f5')
  c.fillStyle = foot
  c.fillRect(-stage.left, H - 411, stage.width, stage.height - stage.top - H + 412)
  if (s.zoom > 0) {
    c.fillStyle = 'rgba(0,0,0,' + 0.28 * s.zoom + ')'
    coverCab()
  }
  mirror(s)
  s.side && displaySide(s)
  if (ledger) {
    return drawBook()
  }
  if (paused) {
    c.fillStyle = '#02060ae8'
    coverCab()
    let y = H / 2
    label('临时停车', 324, y - 376, 54, paper, 700, 'center', serif)
    label('上推加速  ·  轻拉慢行  ·  拉到底刹车', 324, y - 300, 26)
    label('上键加速   S 慢行   下键刹车   M 看镜子   回车操作', 324, y - 257, 22, faint)
    ;[
      '继续行程',
      '重跑本单',
      '夜班簿  ·  选单',
      '惊吓强度    ' + (gentle ? '轻缓' : '原版'),
      '好友目标    ' + (hideGoal ? '隐藏' : '显示'),
    ].forEach((str, i) => button(str, 121, y - 210 + 88 * i, 406, 73, 0 === i))
    label('轻缓模式会避开正脸，减弱惊吓和晃动', 324, y + 279, 23, faint)
    return
  }
  if (s.side) {
    return
  }
  if ('ride' === s.phase && warning(s)) {
    const y = H - 815
    box(202, y - 23, 244, 46, 15, '#2b1010d4', '#f89b63')
    label(s.flow.lane ? '来车    ·    靠右' : '来车   ·   正在并回', 324, y, 24, '#ffd6a6', 700)
  }
  if ('coda' === s.phase) {
    return closing()
  }
  if ('offer' === s.phase || 'end' === s.phase) {
    button(gentle ? '轻缓模式' : '原版惊吓', 23, 202, 168, 62, !1, 23)
    button('回程周题', 225, 202, 198, 62, !1, 23)
    button('夜班簿 ' + cleared() + '/10', 456, 202, 171, 62, !1, 22)
    if ('end' === s.phase) {
      return ending(s)
    }
    shade(H - 399, 399, '#01020400', '#020508f8', !0)
    const cont = !!safeRide
    if (cont) {
      button('从上个弯继续', 40, H - 272, 329, 79, !1, 27)
    } else {
      label(
        s.run ? (s.practice ? '练习 · ' : '本周 · ') + s.job.name : '第 ' + num(s.n) + ' 单   /   ' + s.job.name,
        208,
        H - 301,
        26,
        amber,
        600,
        'center',
        sans,
        375,
      )
      label(
        s.run ? '四段连送 · 三段过关' : '我在夜里开滴滴 2',
        324,
        H - 225,
        s.run ? 43 : 64,
        paper,
        700,
        'center',
        serif,
        596,
      )
    }
    button(s.run ? '开始回程' : '接单出发', 123, H - 157, 402, 90, !0, 34)
    return
  }
  canResume(s) && button(safeRide ? '接着上次跑' : '续跑第 ' + num(offered()) + ' 单', 363, 204, 260, 62, !1, 24)
  if (s.locked) {
    box(466, H - 534, 130, 54, 9, '#1f1814', '#5c504c')
    box(485, H - 523, 92, 30, 6, '#c73a24')
    label('安全带', 531, H - 509, 17, paper, 700)
  }
  if (s.until > s.time && s.line) {
    let col = '我' === s.speaker ? paper : '后排' === s.speaker ? '#ffc099' : mint
    c.save()
    c.globalAlpha = unit(6 * min(s.until - s.time, s.time - s.said))
    shade(H - 340, 160, '#01030900', '#010309ed', !0)
    shade(H - 180, 120, '#010309ed', '#01030900', !0)
    label(s.speaker, 324, H - 273, 24, col, 600, 'center', sans, 575)
    line(221, H - 273, 272, H - 273, 1.5, col)
    line(376, H - 273, 427, H - 273, 1.5, col)
    dialogue(s.line, col)
    c.restore()
  }
  let hint = driveHint(s)
  hint &&
    (near(s) && null === s.stop
      ? button(hint, 104, H - 152, 440, 85, !0, 32)
      : label(hint, 324, H - 109, 28, warning(s) ? '#ffad77' : s.charge ? mint : paper, 600, 'center', sans, 601))
  if (s.run) {
    if (s.zoom < 0.3) {
      box(44, 209, 560, 62, 22, coal, '#5d807d')
      label(promptLeg(s), 324, 239, 26, amber, 600, 'center', sans, 520)
    }
    let next = s.flags.filter((f) => f.value > s.points).sort((a, b) => a.value - b.value)[0]
    label(
      s.segments.map((v) => (v ? '●' : '○')).join('  ') +
        (next ? '   距好友 ' + (next.value - s.points) + ' 分' : ''),
      324,
      H - 54,
      22,
      mint,
    )
  }
  if (!human && s.time - s.finger < 1) {
    let age = s.time - s.finger,
      y = 'pickup' === s.phase ? H - 110 : 125
    rim(c, 324, y, 24 + 40 * age, 4, 0, 7, '#ffffffaa')
    box(309, y - 15, 30, 30, 15, '#fff')
  }
}

function stub(n, i, y) {
  const e = orders[n].results[i]
  label(num(n) + '    ' + orders[n].to + '    /    夜 班 小 票', 324, y, 23, amber, 500, 'center', sans, 520)
  label(e[0], 324, y + 76, 56, paper, 700, 'center', serif, 514)
  label(e[1], 324, y + 154, 29, paper, 500, 'center', sans, 520)
  label(e[2], 324, y + 202, 29, paper, 500, 'center', sans, 520)
  line(86, y + 247, 560, y + 247, 1, bronze)
  label('留下了   ' + e[3], 324, y + 296, 26, amber, 500, 'center', sans, 520)
}

function ending(s) {
  shade(285, H - 285, '#050b0d22', '#04070afa', !0)
  box(40, H - 694, 568, 412, 14, '#070f12f5', '#dfc39a66')
  s.run ||
    (!s.flow.passes && !s.flow.hits) ||
    label('超车 ' + s.flow.passes + '   ·   擦碰 ' + s.flow.hits, 324, H - 730, 24, amber, 600)
  if (s.run) {
    let passed = null != s.practiceLeg ? s.wins > 0 : 0 === s.ending
    label(
      (s.practice ? '练习  /  ' : '本周  /  ') + s.job.name,
      324,
      H - 638,
      28,
      amber,
      500,
      'center',
      sans,
      515,
    )
    label(
      (passed ? '送到' : '漏送') + '  ·  ' + s.points + ' 分',
      324,
      H - 560,
      44,
      paper,
      700,
      'center',
      sans,
      515,
    )
    label(
      s.segments.map((v, i) => i + 1 + (s.practiceLeg || 0) + '段 ' + v).join('     '),
      324,
      H - 487,
      25,
      mint,
      500,
      'center',
      sans,
      515,
    )
    label(returnHint(s, passed), 324, H - 423, 23, paper, 500, 'center', sans, 515)
    s.entry
      ? button(s.entry.label || '查看周榜', 107, H - 382, 434, 72, !0, 24)
      : label(
          s.practice ? '练习不计榜' : '个人最好   ' + (record[s.id] || 0),
          324,
          H - 340,
          23,
          faint,
          500,
          'center',
          sans,
          515,
        )
  } else {
    stub(s.n, s.ending, H - 640)
  }
  button(s.run ? '单练一段' : '从上个弯再试', 153, H - 254, 342, 75)
  button('重跑本单', 42, H - 153, 254, 84)
  button(s.run ? '选周题' : 9 === s.n ? '收车' : '下一单', 330, H - 153, 276, 84, !0)
}

function drawBook() {
  let y = H / 2
  c.fillStyle = '#02070af6'
  coverCab()
  if (page >= 0) {
    button('夜班簿', 36, y - 414, 185, 70)
    stub(page, receipts[page][leaf], y - 155)
    label('轻点翻页     ' + (leaf + 1) + ' / ' + receipts[page].length, 324, y + 194, 24, faint)
    ;['带上这张', '练上个弯', '重跑本单'].forEach((str, i) =>
      button(str, 18 + 210 * i, y + 254, 189, 82, 2 === i, 25),
    )
  } else {
    button('夜班簿  ' + receipts.flat().length + '/29', 32, y - 410, 280, 76, !tab)
    button('回程周题', 336, y - 410, 280, 76, !!tab)
    if (tab) {
      weekly.forEach((v, i) => {
        const y0 = y - 300 + 85 * floor(i / 2),
          x = 27 + (i % 2) * 305,
          current = weekInfo().id === i
        button(
          (current ? '本周  ' : num(i) + '   ') + v + '   ' + (record[i] || '—'),
          x,
          y0,
          286,
          74,
          current,
          22,
        )
      })
    } else {
      for (let i = 0; i < 10; i++) {
        let row = y - 271 + 68 * i,
          col = i <= cleared() ? paper : '#879293'
        label(num(i), 51, row, 23, col)
        label(orders[i].name, 151, row, 27, col, 600, 'center', serif, 139)
        label(
          memory(i) || (i === cleared() ? '接单出发' : '未接单'),
          241,
          row,
          23,
          i <= cleared() ? amber : faint,
          500,
          'left',
          257,
        )
        label(receipts[i].length + ' / ' + orders[i].results.length, 559, row, 21, col)
        line(40, row + 32, 604, row + 32, 1, '#9f9c7944')
      }
    }
    button('关 闭', 211, y + 403, 226, 70, !1, 25)
  }
}

function closing() {
  c.fillStyle = '#04070afa'
  coverCab()
  label('00 : 41     /     槐树坪', 324, 0.25 * H, 27, amber)
  label('今晚一共送了十趟。', 324, 0.34 * H, 41, paper, 600, 'center', serif)
  label('停车场里有十一台车。', 324, 0.41 * H, 41, paper, 600, 'center', serif)
  for (let i = 0; i < 3; i++) {
    label(
      ['第一单  ·  ' + memory(0), '山上  ·  ' + memory(8), '车里  ·  ' + memory(9)][i],
      324,
      0.54 * H + 51 * i,
      25,
      mint,
    )
  }
  button('翻开夜班簿', 130, H - 271, 388, 76)
  button('再跑趟回程', 130, H - 152, 388, 84, !0)
}
