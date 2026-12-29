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

function faceFor(text, face) {
  return 'en' !== document.documentElement.lang
    ? face
    : face === serif
      ? 'Georgia,"Times New Roman",serif'
      : face === sans
        ? 'Arial,sans-serif'
        : face
}

function label(str, x, y, size, col = paper, weight = 500, align = 'center', face = sans, maxw = 630) {
  str = taxiText.line(str)
  c.textAlign = align
  c.textBaseline = 'middle'
  c.fillStyle = col
  c.font = weight + ' ' + size + 'px ' + faceFor(str, face)
  c.fillText(str, x, y, maxw)
}

function shade(y, h, start, end, bleed = !1) {
  let g = c.createLinearGradient(0, y, 0, y + h)
  g.addColorStop(0, start)
  g.addColorStop(1, end)
  c.fillStyle = g
  c.fillRect(bleed ? -stage.left : 0, y, bleed ? stage.width : 648, h)
}

let shell, wideShell

function initCab() {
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

function phone(s) {
  let offer = 'offer' === s.phase,
    get = 'pickup' === s.phase,
    on = station(s),
    arrive = near(s),
    end = s.ending >= 0
  let dist = on ? max(0, Math.ceil(on - s.z)) : 0
  const { from, fare } = s.job,
    to = 9 === s.n && trip(s) > 101 ? '回家' : s.job.to
  label(
    s.n ? s.job.time : s.night > 0.92 ? '19:04' : s.night > 0.25 ? '18:51' : '18:42',
    22,
    28,
    17,
    paper,
    600,
    'left',
  )
  for (let i = 0; i < 4; i++) {
    line(146 + 7 * i, 33, 146 + 7 * i, 29 - 3 * i, 4, paper)
  }
  line(20, 47, 178, 47, 1, '#415158')
  label(
    offer
      ? '滴滴 · 新订单'
      : end
        ? '行程结束'
        : get
          ? '去接乘客'
          : 'board' === s.phase
            ? '乘客上车'
            : '送往目的地',
    100,
    74,
    23,
    offer ? amber : mint,
    700,
  )
  if (offer || end) {
    for (let i = 0; i < 2; i++) {
      rim(c, 29, 118 + 62 * i, 6, 4, 0, 7, i ? amber : mint)
      label(i ? to : from, 46, 119 + 62 * i, 25, paper, 600, 'left', sans, 132)
    }
    line(29, 132, 29, 166, 1.4, '#697775')
    line(22, 211, 178, 211, 1, '#425054')
    label(
      4 === s.ending
        ? '已退款'
        : s.n
          ? '¥ ' + fare.toFixed(2)
          : end && 2 === s.ending
            ? '未结算'
            : end && 0 === s.ending
              ? '¥ 37.20'
              : '¥ 18.60',
      100,
      249,
      32,
      amber,
      700,
    )
    label(end ? '夜间订单' : '预估车费', 100, 283, 19, faint)
  } else {
    label(get ? from : to, 100, 117, 29, paper, 700, 'center', sans, 171)
    label(
      on
        ? taxiText.text('meters', {
            n: dist,
          })
        : '已到达',
      100,
      161,
      24,
      amber,
      600,
    )
    box(17, 187, 166, 116, 10, '#192931')
    c.save()
    box(17, 187, 166, 116, 10)
    c.clip()
    for (let j = -3; j < 6; j++) {
      let offset = ((2 * s.z) % 40) + 40 * j
      line(15, 190 + offset, 190, 130 + offset, 3, '#283a42')
      line(0 + 48 * j, 184, 66 + 48 * j, 306, 3, '#25363d')
    }
    c.beginPath()
    for (let i = 0; i < 135; i++) {
      let x = 98 + 24 * sin(0.037 * (s.z + i)) - 20 * sin(0.037 * s.z),
        y = 305 - i
      c.lineTo(x, y)
    }
    c.strokeStyle = mint
    c.lineWidth = 7
    c.stroke()
    c.restore()
    c.fillStyle = paper
    c.fill(new Path2D('M100 239L85 275L100 267L115 275Z'))
  }
  let special = eventWindow(s) && ((4 === s.n && !s.chosen) || 7 === s.n)
  let cmd = special
    ? 4 === s.n
      ? '关电台'
      : '闪远光'
    : offer
      ? '接 单'
      : end
        ? '已结束'
        : s.stop
          ? '减速中'
          : arrive
            ? '靠边停车'
            : 'board' === s.phase
              ? '已接到'
              : input < 0
                ? '制 动'
                : input > 0
                  ? '加 速'
                  : '巡航中'
  box(17, 318, 166, 57, 15, offer || arrive || special ? amber : '#26383f')
  label(cmd, 100, 347, 26, offer || arrive || special ? '#272019' : paper, 700)
}

function mirror(s) {
  const k = s.zoom,
    [x, y, w, h] = mirrorBounds(s)
  c.save()
  box(298, -stage.top, 52, y + 22 + stage.top, 11, '#0c0d0d')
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
  line(x + 14, y + 2, x + w - 14, y + 2, 2, '#b7d6e755')
  c.restore()
  if (!paused && 'offer' !== s.phase && 'end' !== s.phase && 'coda' !== s.phase && k < 0.4) {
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

function title(s) {
  c.save()
  c.translate(324, H - 246)
  label(chapters[s.n] + '    /    ' + num(s.n) + '    ' + s.job.name, 0, -27, 23, amber, 600)
  c.shadowColor = '#100701'
  c.shadowBlur = 12
  label('我在夜里开滴滴', 0, 48, 79, '#fff1d9', 700, 'center', serif, 594)
  c.shadowBlur = 0
  box(-187, 117, 374, 79, 40, '#f6ad60')
  label(memory(s.n) ? '再跑一趟' : '接单出发', 0, 157, 33, '#261810', 700)
  c.restore()
}

function dialogue(value, col, x = 324, y = H - 211, width = 598) {
  const str = taxiText.line(value)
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

function drivingHint(s) {
  let hint =
    'board' === s.phase
      ? s.n
        ? ''
        : '轻点后视镜，查看后排'
      : null !== s.stop
        ? '正在靠边停车'
        : near(s)
          ? '下拉或点此停车'
          : 'pickup' === s.phase
            ? s.n > 1
              ? s.job.from + ' · ' + s.job.to
              : '上推加速     下拉制动     松手巡航'
            : eventWindow(s)
              ? eventWindow(s)
              : !s.n && 'ride' === s.phase && s.z < 230
                ? '轻点后视镜，查看后排'
                : shutter(s)
                  ? '敲窗声响了，点后视镜'
                  : 0 === s.n && 'ride' === s.phase && s.z > 305 && s.z < 357
                    ? '第二次看见我，再停车。'
                    : ''
  'ride' !== s.phase || hint || (hint = num(s.n) + '   /   ' + s.job.name)
  'ride' === s.phase &&
    9 === s.n &&
    near(s) &&
    !s.stop &&
    (hint = station(s) === s.job.end ? '到车库交班' : '停在渡口   ·   直行回车库')
  return hint
}

function cockpit(s) {
  beginCab()
  windscreen(s)
  let edge = c.createLinearGradient(-stage.left, 0, stage.width - stage.left, 0)
  for (let [pct, col] of [
    [0, '#000b'],
    [0.09, '#0000'],
    [0.91, '#0000'],
    [1, '#000b'],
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
  if (s.flash && !gentle) {
    c.fillStyle = 'rgba(244,233,208,' + 0.68 * s.flash + ')'
    coverCab()
  }
  if (ledger) {
    return drawBook()
  }
  if (canResume(s)) {
    box(378, 204, 245, 62, 29, '#081015da', '#a3885b')
    label('续跑第 ' + num(min(9, cleared())) + ' 单', 500, 234, 24, amber)
  }
  if ('coda' === s.phase) {
    return closing(s)
  }
  if ('offer' === s.phase) {
    box(24, 204, 153, 60, 28, '#081015ca', '#a3885b')
    label(gentle ? '轻缓模式' : '原版惊吓', 100, 234, 22, paper)
  }
  if ('offer' === s.phase || 'end' === s.phase) {
    box(464, 204, 158, 60, 28, '#081015ca', '#a3885b')
    label('夜班簿 ' + cleared() + '/10', 543, 234, 22, paper)
  }
  if ('offer' === s.phase) {
    return title(s)
  }
  if ('end' === s.phase) {
    let e = s.n >= 2 ? nightEnding(s) : ends[s.ending]
    shade(194, H - 194, '#050b0d33', '#04070afa', !0)
    box(40, H - 618, 568, 417, 12, '#080f12ed', '#dfc39a55')
    label(num(s.n) + '   ' + s.job.to + '    /    夜 班 小 票', 324, H - 562, 23, amber, 500, 'center', sans, 520)
    label(e[0], 324, H - 482, 63, paper, 700, 'center', serif, 520)
    label(e[1], 324, H - 395, 29, paper, 500, 'center', sans, 520)
    label(e[2], 324, H - 344, 29, paper, 500, 'center', sans, 520)
    line(88, H - 308, 560, H - 308, 1, '#625343')
    label(e[3], 324, H - 257, 26, amber, 500, 'center', sans, 520)
    box(42, H - 162, 255, 79, 40, '#10181a', amber)
    label('重跑本单', 170, H - 122, 29, amber, 600)
    box(322, H - 162, 283, 79, 40, amber)
    label(9 === s.n ? '收车' : '接下一单', 463, H - 122, 30, '#211609', 700)
    return
  }
  if (paused) {
    c.fillStyle = '#02060ae8'
    coverCab()
    label('临时停车', 324, 0.5 * H - 232, 58, paper, 700, 'center', serif)
    label('上推加速 · 下拉制动 · 松手巡航', 324, 0.5 * H - 142, 29)
    label('点后视镜看乘客，进站时下拉停车', 324, 0.5 * H - 90, 27, faint)
    box(145, 0.5 * H - 41, 358, 82, 42, amber)
    label('继续行程', 324, 0.5 * H, 34, '#24190f', 700)
    label('重跑本单', 324, 0.5 * H + 111, 29)
    label('夜班簿  ·  选单', 324, 0.5 * H + 211, 29)
    label(gentle ? '惊吓强度   轻缓' : '惊吓强度   原版', 324, 0.5 * H + 310, 27, amber)
    return
  }
  if (s.until > s.time && s.line) {
    let col = '我' === s.speaker ? paper : '后排' === s.speaker ? '#ffc099' : mint
    c.save()
    c.globalAlpha = clamp(5 * min(s.until - s.time, s.time - s.said), 0, 1)
    shade(H - 340, 160, '#01030900', '#010309d9', !0)
    shade(H - 180, 120, '#010309d9', '#01030900', !0)
    label(s.speaker, 324, H - 273, 24, col, 600, 'center', sans, 98)
    line(221, H - 273, 272, H - 273, 1.5, col)
    line(376, H - 273, 427, H - 273, 1.5, col)
    dialogue(s.line, col)
    c.restore()
  }
  const hint = drivingHint(s)
  if (!human && s.time - s.finger < 1) {
    let age = s.time - s.finger,
      y = 'pickup' === s.phase ? H - 110 : 125
    rim(c, 324, y, 24 + 40 * age, 4, 0, 7, '#ffffffaa')
    box(309, y - 15, 30, 30, 15, '#fff')
  }
  if (hint) {
    let active = near(s) && null === s.stop
    shutter(s) && rim(c, 324, 201, 8, 4, 0, 7, amber)
    active && box(105, H - 152, 438, 85, 44, amber)
    label(
      hint,
      324,
      H - 108,
      active ? 32 : 26,
      active ? '#271809' : shutter(s) || eventWindow(s) ? amber : faint,
      active ? 700 : 500,
      'center',
      sans,
      active ? 415 : 604,
    )
  }
}

function bookY() {
  return H / 2 - 343
}

function drawBook() {
  const y = bookY()
  c.fillStyle = '#050c0ef2'
  coverCab()
  if (page >= 0) {
    const last = receipts[page][leaf],
      record = page < 2 ? ends[page ? last + 3 : last] : tales[page].results[last]
    const cy = 0.5 * H
    box(35, cy - 381, 578, 757, 22, '#112128', '#967755')
    label(
      num(page) + '     /     ' + orders[page].time + '     /     ' + orders[page].name,
      324,
      cy - 316,
      26,
      amber,
    )
    label(orders[page].from + ' · ' + orders[page].to, 324, cy - 247, 31, paper, 500, 'center', sans, 531)
    line(80, cy - 194, 568, cy - 194, 1, '#8c7859')
    label(record[0], 324, cy - 126, 55, paper, 600, 'center', serif, 531)
    label(record[1], 324, cy - 40, 28, paper, 500, 'center', sans, 531)
    label(record[2], 324, cy + 16, 28, paper, 500, 'center', sans, 531)
    label(memory(page, last), 324, cy + 97, 29, mint, 500, 'center', sans, 531)
    let count = receipts[page].length
    label(count > 1 ? '点击换票    ' + (leaf + 1) + ' / ' + count : '已收录  1  张', 324, cy + 172, 25, amber)
    label('返回', 175, cy + 281, 30)
    box(305, cy + 236, 257, 90, 46, amber)
    label('再跑这单', 433, cy + 281, 28, '#291a11', 700)
    return
  }
  label('夜 班 簿', 54, y - 103, 54, paper, 700, 'left', serif)
  label('白水镇  ·  乡道 041', 590, y - 104, 24, amber, 500, 'right')
  label('点订单翻看小票或重跑，圆点代表已收录结果', 54, y - 40, 22, faint, 500, 'left')
  for (let j = 0; j < 10; j++) {
    const job = orders[j],
      row = y + 75 * j,
      clue = memory(j),
      open = j <= cleared()
    line(54, row, 594, row, 1, '#a5b7b442')
    label(job.time, 54, row + 37, 22, open ? amber : '#617173', 500, 'left', 'monospace')
    label(open ? job.name : '···', 166, row + 37, 31, open ? paper : '#56615d', 600, 'left', serif, 181)
    label(
      clue || (open ? '接单' : '未派单'),
      550,
      row + 37,
      23,
      clue ? mint : open ? paper : '#617173',
      500,
      'right',
      sans,
      192,
    )
    for (let k = 0; k < receipts[j].length; k++) {
      rim(c, 573 + 12 * k, row + 37, 2, 4, 0, 7, amber)
    }
  }
  label('返回    ×', 324, y + 811, 29, amber, 600)
}

function closing(s) {
  shade(190, H - 190, '#070c0e33', '#03090afa', !0)
  box(40, H - 743, 568, 528, 14, '#080e10ee', '#c29f7166')
  label('00:01     /     白 水 镇', 324, H - 682, 24, amber)
  label('交 班 簿', 324, H - 594, 56, paper, 700, 'center', serif)
  let lines = [
    '清点失物，座位底下还有',
    taxiText.text('coda', {
      a: taxiText.line(memory(2) || '一封信'),
      b: taxiText.line(memory(7) || '一盏灯'),
    }),
    s.chosen ? '水那头，有人在试我的喇叭。' : '墙上挂钟往回走了一格。',
    '手机亮了。槐树坪，一位乘客。',
  ]
  lines.forEach((str, j) =>
    label(str, 324, H - 497 + 58 * j, 28, 3 === j ? mint : paper, 500, 'center', sans, 520),
  )
  label('我在夜里开滴滴    ·    完', 324, H - 258, 25, amber, 600)
  box(114, H - 163, 420, 78, 39, amber)
  label('翻看十张小票', 324, H - 124, 29, '#241808', 700)
}
