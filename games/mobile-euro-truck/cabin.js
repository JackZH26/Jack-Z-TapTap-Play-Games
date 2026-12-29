const ctx = hud.getContext('2d')

let shell, spokes, coat, shade, material, gaugeFaces

const leftGrip = new Path2D(
  'M0 522 Q9 508 22 497 Q36 462 47 455 L59 441 L78 433 Q98 424 109 436 Q97 443 103 463 Q112 466 124 458 Q141 454 137 470 Q136 477 125 482 Q105 509 88 513 Q60 521 44 556 L0 650Z',
)

const rightGrip = new Path2D(
  'M345 711 Q335 680 354 650 Q359 625 385 632 L381 651 Q398 650 412 647 L421 637 Q429 637 433 655 Q440 658 437 673 Q450 687 437 700 Q434 725 412 743 L380 739 L343 727Z',
)

const wrist = new Path2D('M335 771 Q339 726 353 717 Q367 710 394 719 Q421 731 417 760 L404 788 L336 777Z')

const arm = new Path2D('M285 866 Q327 812 341 745 Q367 711 405 753 Q425 875 406 927 Q399 963 360 973 L299 969Z')

const spokeMirrorClip = new Path2D('M-40 540L0 520L1 643L-40 676Z')

const spokeEdge = ctx.createLinearGradient(-24, 0, 24, 0)

spokeEdge.addColorStop(0, '#120e0e')

spokeEdge.addColorStop(0.4, '#302b29')

spokeEdge.addColorStop(1, '#0d0c0b')

const dispGrad = ctx.createLinearGradient(0, 0, 140, 124)

dispGrad.addColorStop(0, '#32282a')

dispGrad.addColorStop(0.67, '#0e0e12')

dispGrad.addColorStop(1, '#191921')

const cockpitGlow = ctx.createLinearGradient(0, 60, 420, 325)

cockpitGlow.addColorStop(0, '#ffca7869')

cockpitGlow.addColorStop(0.59, '#fdd99005')

cockpitGlow.addColorStop(1, '#fff2b000')

const cockpitDim = ctx.createLinearGradient(0, 350, 0, 958)

cockpitDim.addColorStop(0, 'rgba(15,24,44,0)')

cockpitDim.addColorStop(0.74, 'rgba(10,18,40,1)')

cockpitDim.addColorStop(1, 'rgba(9,18,35,.58)')

const segMap = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgecd', 'abc', 'abcdefg', 'afgbcd']

const segDefs = [
  ['a', 1, 0, 0],
  ['b', 16, 1, 1],
  ['c', 16, 16, 1],
  ['d', 1, 30, 0],
  ['e', 0, 16, 1],
  ['f', 0, 1, 1],
  ['g', 1, 15, 0],
]

const segHex = new Path2D('M0 0L1.6 -1.56L12.4 -1.56L14 0L12.4 1.56L1.6 1.56Z')

function maskPath(c, shape) {
  c.save()
  c.clip(shape)
  cabImage(c)
  c.restore()
}

function rim(c, x, y, r, w, a, b, col) {
  c.beginPath()
  c.arc(x, y, r, a, b)
  c.lineWidth = w
  c.strokeStyle = col
  c.stroke()
}

function rig(c, turn) {
  let t = clamp(turn, -0.183, 0.183)
  c.save()
  c.translate(231, 588)
  c.rotate(t)
  c.translate(-231, -588)
  c.fillStyle = '#18150f'
  for (let [x, y, k] of [
    [205, 728, 0.19],
    [366, 576, -1.65],
    [99, 538, 1.94],
  ]) {
    c.save()
    c.translate(x, y)
    c.rotate(k)
    c.fillStyle = spokeEdge
    c.beginPath()
    c.roundRect(-23, -8, 46, 39, 7)
    c.fill()
    line(-19, 1, 19, 1, 0.9, '#8c6c47')
    line(-20, 5, 19, 5, 0.6, '#9b7b58')
    line(-2, 6, -2, 26, 0.6, '#16161c')
    c.restore()
  }
  maskPath(c, spokes)
  c.save()
  c.clip(spokeMirrorClip)
  c.scale(-1, 1)
  cabImage(c)
  c.restore()
  maskPath(c, leftGrip)
  maskPath(c, rightGrip)
  c.restore()
  let x = 231 + 144 * cos(t) - 148 * sin(t),
    y = 588 + 144 * sin(t) + 148 * cos(t)
  c.save()
  c.translate(x, y)
  c.rotate(atan((x - 357) / (945 - y)) - atan(18 / 209))
  c.translate(-375, -736)
  maskPath(c, arm)
  maskPath(c, wrist)
  c.restore()
  maskPath(c, coat)
}

function cabImage(c) {
  c.drawImage(material || pics.cab, 0, 0, 648, 1152)
}

function cabin() {
  const f = opening ? 1 : 2
  material = null
  let raw = canvas(648 * f, 1152 * f),
    c = raw.getContext('2d', {
      willReadFrequently: !0,
    })
  c.scale(f, f)
  cabImage(c)
  let im = c.getImageData(0, 0, 648 * f, 490 * f),
    a = im.data
  for (let i = 0; i < a.length; i += 4) {
    let x = ((i / 4) % (648 * f)) / f,
      y = floor(i / 4 / (648 * f)) / f
    if (y > 426 && x > 60) {
      continue
    }
    let g = a[i + 1],
      m = max(a[i], a[i + 2])
    let key = clamp((g - m - 12) / 184, 0, 1)
    if (key > 0) {
      a[i + 3] = 255 * (1 - key)
      a[i + 1] = min(g, m + 5)
    }
  }
  c.putImageData(im, 0, 0)
  material = raw
  shell = canvas(648 * f, (1152 + extra) * f)
  c = shell.getContext('2d')
  c.scale(f, f)
  c.drawImage(raw, 0, 0, 648 * f, 150 * f, 0, 0, 648, 150)
  extra && c.drawImage(raw, 0, 149 * f, 648 * f, 2 * f, 0, 149, 648, extra + 2)
  c.translate(0, extra)
  c.drawImage(raw, 0, 150 * f, 648 * f, 1002 * f, 0, 150, 648, 1002)
  spokes = new Path2D(
    'M100 523 L176 548 Q192 553 207 544 Q238 527 269 552 Q283 567 311 563 L365 558 L369 591 L289 610 Q280 613 275 623 Q262 641 251 645 L221 736 L184 732 L197 655 Q201 635 184 619 L176 599 Q175 593 164 589 L94 553 Z',
  )
  c.save()
  c.lineWidth = 7
  c.strokeStyle = '#0c0b09'
  c.stroke(spokes)
  c.fillStyle = '#0c0b09'
  c.fill(spokes)
  c.restore()
  let ring = c.createRadialGradient(230, 585, 48, 230, 585, 107)
  ring.addColorStop(0, '#221f1d')
  ring.addColorStop(0.8, '#0e0d0bdd')
  ring.addColorStop(1, '#100e0b00')
  c.fillStyle = ring
  c.fillRect(121, 535, 220, 162)
  c.fillStyle = '#0d0c0a'
  c.strokeStyle = '#0d0c0a'
  c.lineWidth = 6
  for (let shape of [leftGrip, rightGrip, wrist, arm]) {
    c.fill(shape)
    c.stroke(shape)
  }
  c.fillStyle = '#100f0e'
  c.beginPath()
  c.moveTo(0, 514)
  c.lineTo(47, 445)
  c.lineTo(65, 468)
  c.lineTo(0, 675)
  c.fill()
  let leather = c.createRadialGradient(229, 588, 150, 229, 588, 200)
  leather.addColorStop(0, '#070707')
  leather.addColorStop(0.27, '#1b191a')
  leather.addColorStop(0.69, '#111014')
  leather.addColorStop(0.85, '#25211d')
  leather.addColorStop(1, '#805a2c')
  for (let [a, b] of [
    [3.4, 4.03],
    [0.235, 0.88],
  ]) {
    rim(c, 230, 588, 179, 38, a, b, leather)
    rim(c, 230, 588, 194, 1.4, a, b, '#956939')
    c.setLineDash([4, 3])
    rim(c, 229, 588, 164, 1, a, b, '#73553b')
    c.setLineDash([])
  }
  for (let [start, end, sample] of [
    [0.195, 0.91, -0.72],
    [3.36, 4.07, 2.42],
  ]) {
    c.save()
    c.translate(230, 588)
    c.beginPath()
    c.arc(0, 0, 198, start, end)
    c.arc(0, 0, 160, end, start, !0)
    c.closePath()
    c.clip()
    c.rotate(start - sample)
    c.scale(1.014, 1.014)
    c.translate(-230, -588)
    cabImage(c)
    c.restore()
  }
  c.strokeStyle = '#1b1813'
  c.lineWidth = 12
  c.beginPath()
  c.ellipse(229, 588, 168, 160, 0, 1.21, 2.05)
  c.stroke()
  c.strokeStyle = '#a07747'
  c.lineWidth = 0.8
  c.setLineDash([3, 3])
  c.stroke()
  c.setLineDash([])
  coat = new Path2D(
    'M0 689 Q16 706 43 709 Q68 711 78 727 Q137 732 157 756 Q191 747 204 778 Q242 787 245 813 Q267 817 281 858 L305 873 Q348 942 399 949 Q305 1090 220 1112 L0 1152Z',
  )
  for (let [x, y] of [
    [192.6, 500],
    [322, 503],
  ]) {
    let g = c.createRadialGradient(x, y, 2, x, y, 29)
    g.addColorStop(0, '#101113')
    g.addColorStop(1, '#0a090a')
    c.fillStyle = g
    c.beginPath()
    c.arc(x, y, 27.6, 0, 2 * PI)
    c.fill()
  }
  c.fillStyle = '#0d1011'
  c.fillRect(229, 455, 58, 17)
  shade = c.createLinearGradient(0, 380, 0, 1152)
  shade.addColorStop(0, '#12203900')
  shade.addColorStop(0.69, '#0c0d140d')
  shade.addColorStop(1, '#08070985')
  gaugeFaces = canvas(210 * f, 80 * f)
  const gc = gaugeFaces.getContext('2d')
  gc.scale(f, f)
  gc.translate(-156, -462)
  for (const [gx, gy, top, unit] of [
    [192.6, 500, 160, 'km/h'],
    [322, 503, 32, '×100 rpm'],
  ]) {
    gc.save()
    gc.translate(gx, gy)
    gc.fillStyle = '#0e1012'
    gc.beginPath()
    gc.arc(0, 0, 32.5, 0, 7)
    gc.fill()
    for (let i = 0; i <= 40; i++) {
      gc.save()
      gc.rotate((((264 * i) / 40 - 132) * PI) / 180)
      gc.lineWidth = i % 5 ? 0.66 : 1.34
      gc.strokeStyle = i > 34 ? '#ff5640' : '#edece4'
      gc.beginPath()
      gc.moveTo(0, -32)
      gc.lineTo(0, i % 5 ? -30 : -28)
      gc.stroke()
      gc.restore()
      let a = (((264 * i) / 40 - 132) * PI) / 180
      if (!(i % 5)) {
        gc.font = '600 5.1px Arial'
        gc.fillStyle = '#fffcf2'
        gc.textAlign = 'center'
        gc.fillText(Math.round((i * top) / 40), 23.6 * sin(a), 23.6 * -cos(a) + 1.85)
      }
    }
    gc.font = '600 4.4px Arial'
    gc.fillStyle = '#ccc7be'
    gc.textAlign = 'center'
    gc.fillText(unit, 0, 14)
    gc.restore()
  }
}

function label(t, x, y, size, col = '#fffcf2', align = 'center', bold = 600) {
  ctx.font = bold + ' ' + size + 'px Arial'
  ctx.fillStyle = col
  ctx.textAlign = align
  ctx.fillText(t, x, y)
}

function line(x, y, u, v, w, col) {
  ctx.lineWidth = w
  ctx.strokeStyle = col
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(u, v)
  ctx.stroke()
}

function gauge(x, y, val, top, unit, red) {
  let c = ctx
  c.save()
  c.translate(x, y)
  let angle = ((264 * clamp(val / top, 0, 1) - 132) * PI) / 180
  c.rotate(angle)
  c.shadowBlur = 5
  c.shadowColor = red ? '#ff3115' : '#c8eaff'
  line(0, 4, 0, -29, 1.45, red ? '#ff5536' : '#e5f6ff')
  c.shadowBlur = 0
  c.fillStyle = '#848583'
  c.beginPath()
  c.arc(0, 0, 3.35, 0, 7)
  c.fill()
  c.restore()
}

function navigatorMap(s) {
  let c = ctx
  c.save()
  c.transform(1, 0.113, -0.127, 1, 491, 447)
  c.beginPath()
  c.rect(0, 0, 128, 90)
  c.clip()
  c.fillStyle = '#10181e'
  c.fillRect(0, 0, 128, 90)
  let th = yaw(s.z)
  function project(z, offset = 0) {
    return [63 + 0.57 * (path(z) - path(s.z) - Math.tan(th) * (z - s.z) + offset), 76 - 0.36 * (z - s.z)]
  }
  for (let j = floor(s.z / 70) - 1; j <= floor(s.z / 70) + 4; j++) {
    let z = 70 * j,
      [x, y] = project(z)
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x - 14, y + 4)
    c.lineTo(x - 26, y)
    c.lineTo(x - 43, y + 7)
    c.lineTo(-15, y - 3)
    c.strokeStyle = '#41433f'
    c.lineWidth = 1
    c.stroke()
    c.fillStyle = '#293632'
    c.fillRect(x + 15, y, 36, 11)
  }
  c.beginPath()
  for (let k = -42; k < 285; k += 4) {
    c.lineTo(...project(s.z + k))
  }
  for (let [w, col] of [
    [5, '#0b0d0e'],
    [3.5, '#cf3627'],
    [1, '#ff9941'],
  ]) {
    c.lineWidth = w
    c.strokeStyle = col
    c.stroke()
  }
  c.fillStyle = '#fff'
  c.beginPath()
  c.moveTo(63, 67)
  c.lineTo(69, 80)
  c.lineTo(63, 77)
  c.lineTo(57, 80)
  c.fill()
  c.fillStyle = '#181a1b'
  c.fillRect(0, 0, 128, 17)
  label('↑', 9, 12, 12, '#ffd471')
  label('APT', 21, 12, 10, '#fff8eb', 'left')
  label(((LOOP - s.z) / 1000).toFixed(1) + ' km', 122, 12, 9, '#fff8eb', 'right')
  c.fillStyle = '#fff'
  c.strokeStyle = '#dc3e2c'
  c.lineWidth = 2
  c.beginPath()
  c.arc(14, 73, 10, 0, 7)
  c.fill()
  c.stroke()
  label(80, 14, 76, 9, '#202020')
  c.restore()
}

function digit(n, x, y, k) {
  let c = ctx,
    on = segMap[n]
  c.save()
  c.translate(x, y)
  c.transform(k, 0, -0.055 * k, k, 0, 0)
  for (let [i, tx, ty, a] of segDefs) {
    c.save()
    c.translate(tx, ty)
    a && c.rotate(PI / 2)
    c.fillStyle = on?.includes(i) ? '#fff5db' : '#332723'
    c.fill(segHex)
    c.restore()
  }
  c.restore()
}

function display(s) {
  let c = ctx
  c.save()
  c.transform(1, 0.12, -0.096, 1, 460, 687)
  c.beginPath()
  c.rect(0, 0, 202, 104)
  c.clip()
  c.fillStyle = dispGrad
  c.fillRect(0, 0, 210, 105)
  function curve() {
    c.beginPath()
    c.moveTo(0, 64)
    c.bezierCurveTo(51, 9, 74, 11, 117, 11)
    c.lineTo(210, 11)
  }
  for (let [w, col] of [
    [17, '#e53948'],
    [14, '#241720'],
  ]) {
    curve()
    c.lineWidth = w
    c.strokeStyle = col
    c.stroke()
  }
  c.save()
  c.beginPath()
  c.rect(0, 0, (s.rpm / 2400) * 200, 95)
  c.clip()
  curve()
  c.lineWidth = 11
  c.strokeStyle = '#fd4853'
  c.stroke()
  c.lineWidth = 0.56
  c.strokeStyle = '#230d18bb'
  c.beginPath()
  for (let i = 0; i < 206; i += 4) {
    c.moveTo(i, 0)
    c.lineTo(i, 80)
  }
  c.stroke()
  c.restore()
  label('KM/H', 66, 51, 8, '#fff0df')
  label('GEAR', 144, 32, 8, '#fff0df')
  c.shadowColor = '#ff986777'
  c.shadowBlur = 2
  let speed = String(Math.round(s.v))
  for (let i = 0; i < speed.length; i++) {
    digit(speed[i], 85 - 27 * (speed.length - i), 59, 1.17)
  }
  let g = String(s.gear)
  for (let i = 0; i < g.length; i++) {
    digit(g[i], 164 - 23 * (g.length - i), 40, 1)
  }
  c.shadowBlur = 0
  label(s.braking ? 'BRAKE' : 'AUTO', 145, 87, 8, s.braking ? '#ff7165' : '#ffbfa0')
  c.restore()
}

function cockpit(s) {
  let c = ctx
  c.setTransform(res, 0, 0, res, 0, 0)
  c.clearRect(0, 0, 650, H + 1)
  opening && approach(c, s)
  glass(c, s)
  flakes(c, s)
  c.drawImage(shell, 0, 0, 648, H)
  c.translate(0, extra)
  c.save()
  c.globalAlpha = (1 - s.cloud) * (1 - s.dim)
  c.fillStyle = cockpitGlow
  c.fillRect(0, -extra, 648, H)
  c.restore()
  c.drawImage(gaugeFaces, 156, 462, 210, 80)
  gauge(192.6, 500, s.v, 160, 'km/h', !1)
  gauge(322, 503, s.rpm / 100, 32, '×100 rpm', !0)
  label('D' + s.gear, 257, 469, 10, '#8cef91')
  for (const dir of [-1, 1]) {
    let x = 258 + 23 * dir
    c.fillStyle =
      s.signal > s.time && (-1 === dir ? s.lane < 0 : 0 === s.lane) && sin(7.66 * (s.signal - s.time)) > 0
        ? '#56f894'
        : '#33483b'
    c.beginPath()
    c.moveTo(x + 4 * dir, 465)
    c.lineTo(x - 3 * dir, 461)
    c.lineTo(x - 3 * dir, 469)
    c.fill()
  }
  label(Math.round(s.v), 257, 497, 18)
  navigatorMap(s)
  display(s)
  rig(c, s.steer)
  c.fillStyle = shade
  c.fillRect(0, 380, 648, 772)
  let dim = shadeAt(s.z) * (1 - s.cloud) + 0.44 * s.cloud
  if (dim > 0) {
    c.save()
    c.globalAlpha = min(1, dim)
    c.fillStyle = cockpitDim
    c.fillRect(0, 350, 648, 802)
    c.restore()
  }
  if (s.cloud > 0) {
    c.fillStyle = 'rgba(24,45,74,' + 0.18 * s.cloud + ')'
    c.fillRect(0, -extra, 648, H)
  }
  cabLight(c, s)
  if (s.flash > 0) {
    c.fillStyle = 'rgba(210,45,16,' + 0.22 * s.flash + ')'
    c.fillRect(0, -extra, 648, H)
  }
}
