const ink = '#142946',
  sun = '#ffce42',
  milk = '#fff8d9',
  reef = '#12d4c5',
  fruit = '#ff5662'

function rect(c, color, x, y, w, h) {
  c.fillStyle = color
  c.fillRect(x, y, w, h)
}

function disc(c, x, y, r, color) {
  c.beginPath()
  c.arc(x, y, r, 0, 2 * Math.PI)
  c.fillStyle = color
  c.fill()
}

function arc(c, x, y, r, start, end, weight, color) {
  c.beginPath()
  c.arc(x, y, r, start, end)
  c.strokeStyle = color
  c.lineWidth = weight
  c.stroke()
}

function path(c, color, outline) {
  c.fillStyle = color
  c.fill(new Path2D(outline))
}

function type(c, text, x, y, size, color, outline = '') {
  c.save()
  c.translate(x, y)
  c.transform(1, 0, -0.22, 1, 0, 0)
  c.font = '900 ' + size + 'px "Arial Black",Arial,sans-serif'
  c.lineJoin = 'round'
  c.textAlign = 'center'
  if (outline) {
    c.lineWidth = 0.12 * size
    c.strokeStyle = outline
    c.strokeText(text, 0, 0)
  }
  c.fillStyle = color
  c.fillText(text, 0, 0)
  c.restore()
}

function brand(c, x, y, scale) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  c.rotate(-0.078)
  disc(c, 4, -24, 103, ink)
  disc(c, 4, -24, 96, milk)
  disc(c, 4, -24, 88, sun)
  path(c, fruit, 'M-81 -42H89L91 -29H-83Z M-82 -20H91L84 3H-75Z')
  path(c, ink, 'M-235 16L-83 -7Q-49 -93 37 -73Q-8 -73 0 -45Q16 -15 69 -34L184 -51L134 28L-150 66Z')
  path(c, reef, 'M-162 6L-76 -4Q-51 -69 13 -69Q-32 -61 -9 -24Q5 -5 88 -24L-81 31Z')
  path(c, milk, 'M-65 -12Q-39 -58 -15 -59Q-35 -45 -28 -36Q-38 -39 -65 -12')
  for (const [dx, dy, r] of [
    [-73, -58, 6],
    [-59, -79, 4],
    [-90, -35, 4],
    [29, -47, 6],
    [49, -55, 3],
  ]) {
    disc(c, dx, dy, r, milk)
  }
  type(c, 'TIDELINE', -2, 45, 73, ink, ink)
  type(c, 'TIDELINE', -1, 37, 73, milk, ink)
  type(c, 'B E A C H   C U P', 0, 70, 19, sun, ink)
  c.restore()
}

function frond(c, angle, length, color) {
  c.save()
  c.rotate(angle)
  c.scale(length / 100, length / 100)
  const y = (t) => t * (72 * t - 51)
  c.strokeStyle = c.fillStyle = color
  c.lineWidth = 1.3
  c.beginPath()
  c.moveTo(0, 0)
  c.quadraticCurveTo(50, -25.5, 100, 21)
  c.stroke()
  for (let i = 0; i < 23; i++) {
    const t = i / 25,
      x = 100 * t,
      w = Math.sin(Math.PI * (0.1 + 0.9 * t)),
      bend = y(t)
    const sway = 3 * Math.sin(36 * i + angle)
    for (const sign of [-1, 1]) {
      const tipX = x + 7 + 11 * w + sway
      const tipY = bend + (1 === sign ? 22 : -12) * w + 17 * t - 4
      c.beginPath()
      c.moveTo(x, bend + sign)
      c.quadraticCurveTo(x + 9, bend + 12 * sign * w + 6 * t, tipX, tipY + sway)
      c.quadraticCurveTo(x + 11, bend + 4 * sign * w + 5 * t, x + 4, bend - 0.5 * sign)
      c.fill()
    }
  }
  c.restore()
}

function palm(c, x, y, scale, dir, shade = !1) {
  c.save()
  c.translate(x, y)
  c.scale(dir * scale, scale)
  if (!shade) {
    path(c, '#664458', 'M-77 362Q-41 232 -17 84L-7 -3L7 0Q-10 192 -48 362Z')
    path(c, '#dc875d', 'M-72 357Q-39 219 -9 39L-6 -1H1Q-19 178 -72 357Z')
    for (let i = 1; i < 12; i++) {
      rect(c, '#8f5051', -10 - i * i * 0.3, 20 * i, 12 + i, 0.6 + 0.32 * i)
    }
  }
  for (const [i, a] of [-3.0, -2.58, -1.88, -1.39, -0.65, -0.13, 0.18, 0.56, 0.96, 1.81, 2.42, 2.94].entries()) {
    const len = 117 + 35 * Math.sin(13.5 * i + x)
    frond(c, a, len, shade ? '#12466c' : ['#146472', '#124469', '#1c7a7e', '#137578'][i % 4])
    shade || frond(c, a - 0.064, 0.88 * len, i % 3 ? '#4cb193' : '#9dce6b')
  }
  c.restore()
}

export function surface(c, w, h) {
  c.scale(w / 1410, h / 2010)
  const fill = c.createLinearGradient(0, 0, 0, 2010)
  fill.addColorStop(0, '#268da4')
  fill.addColorStop(0.5, '#42c3c0')
  fill.addColorStop(1, '#278bac')
  rect(c, fill, 0, 0, 1410, 2010)
  for (const sign of [1, -1]) {
    c.save()
    c.translate(705, 1005)
    c.scale(sign, sign)
    const tone = sign > 0 ? '#7cffff' : '#ffd7af'
    path(
      c,
      tone + '26',
      'M-705 0L-705 -1005H705V-576Q481 -694 315 -506Q483 -590 588 -452Q354 -548 102 -289Q-63 -121 -398 -131Q-185 -154 -82 -281Q-402 -111 -705 -199Z',
    )
    path(
      c,
      '#003d6d17',
      'M-705 -163Q-331 -52 -47 -256Q-136 -71 -625 -58L-705 -28Z M705 -526Q503 -646 334 -537Q515 -701 705 -602Z',
    )
    for (let row = 0; row < 15; row++) {
      for (let col = 0; col < 17 - row; col++) {
        disc(c, 640 - 17 * col - (row % 2) * 8, 17 * row - 905, 0.38 * (15 - row - 0.34 * col), '#f6fff238')
      }
    }
    arc(c, 0, -1030, 440, 0, Math.PI, 40, '#f9fffc15')
    arc(c, 0, -1030, 425, 0, Math.PI, 4, '#fff8e999')
    arc(c, 0, -1030, 345, 0, Math.PI, 3, '#fff8e954')
    c.save()
    c.globalAlpha = 0.22
    palm(c, -715, -921, 2.23, 1, !0)
    c.restore()
    for (const k of [-1, 1]) {
      c.save()
      c.translate(662 * k, 0)
      c.scale(k, 1)
      rect(c, '#153a6699', 11, -1005, 32, 1005)
      rect(c, sign > 0 ? reef : fruit, 16, -1005, 13, 1005)
      for (let y = 0; y < 20; y++) {
        rect(c, milk, 21, 50 * -y - 4, y % 5 ? 7 : 16, 4)
      }
      for (let j = 0; j < 4; j++) {
        rect(c, milk, -29, -560 - 15 * j, 26, 6)
      }
      c.restore()
    }
    c.setLineDash([30, 15])
    rect(c, '#fcffdf17', -664, -682, 1328, 18)
    c.strokeStyle = '#fffbe1a8'
    c.lineWidth = 4
    c.beginPath()
    c.moveTo(-664, -664)
    c.lineTo(664, -664)
    c.stroke()
    c.setLineDash([])
    rect(c, ink, -705, -1005, 1410, 28)
    rect(c, sign > 0 ? reef : fruit, -705, -1005, 1410, 13)
    if (1 === sign) {
      type(c, 'T I D E L I N E', 0, -913, 36, '#fdffe5bf')
    } else {
      for (let i = -2; i <= 2; i++) {
        c.save()
        c.translate(51 * i, -935)
        c.rotate(Math.PI / 4)
        rect(c, '#fffad2b0', -10, -10, 20, 20)
        c.restore()
      }
    }
    for (let i = 0; i < 12; i++) {
      const x = 510 + 12 * i
      c.save()
      c.translate(x, -976)
      c.transform(1, 0, -0.45, 1, 0, 0)
      rect(c, milk, 0, 0, 6, 33)
      c.restore()
    }
    c.restore()
  }
  c.strokeStyle = milk
  c.lineWidth = 9
  c.strokeRect(43, 45, 1324, 1920)
  rect(c, milk, 38, 1001, 1334, 8)
  disc(c, 705, 1005, 192, '#37aab6')
  arc(c, 705, 1005, 190, 0, 2 * Math.PI, 8, milk)
  arc(c, 705, 1005, 174, 0, 2 * Math.PI, 3, '#f7fff69c')
  c.save()
  c.globalAlpha = 0.63
  brand(c, 705, 1025, 0.77)
  c.restore()
  let r = 113
  for (let i = 0; i < 14500; i++) {
    r = (Math.imul(r, 1664525) + 1013904223) >>> 0
    rect(c, 1 & r ? '#ffffff12' : '#10417212', r % 1410, (r >>> 14) % 2010, 2, 1.4)
  }
}

export function promenade(c, w, h) {
  rect(c, '#eead7e', 0, 0, w, h)
  for (let i = 0; i < w; i += 18) {
    rect(c, ['#ffd49c', '#f9c495', '#ffcf9a', '#facd94'][(i / 18) % 4], i, 0, 16, h)
    for (let j = 0; j < 6; j++) {
      rect(c, '#79475866', i, 201 * j + (i % 137), 17, 1)
    }
  }
  for (const dir of [-1, 1]) {
    c.save()
    c.translate(w / 2, h / 2)
    c.scale(dir, dir)
    rect(c, ink, -550, -600, 1100, 19)
    rect(c, '#fff3d7', -550, -581, 1100, 5)
    rect(c, '#944551', -414, -507, 828, 1014)
    rect(c, ink, -408, -529, 816, 1058)
    rect(c, '#136076', -394, -521, 788, 1042)
    rect(c, reef, -379, -511, 758, 1022)
    if (1 === dir) {
      type(c, 'TIDELINE   /   BEACH  CUP', 0, 568, 29, '#ae6755')
    } else {
      for (let i = -8; i <= 8; i++) {
        rect(c, '#a7544e88', 28 * i - 8, 539, 16, 14)
      }
    }
    c.restore()
  }
}

export function banner(c, w, h) {
  rect(c, ink, 0, 0, w, h)
  for (let j = 0; j < 2; j++) {
    const x = j ? w : 0
    c.save()
    c.translate(x, h / 2)
    c.scale(j ? -1 : 1, 1)
    const color = j ? fruit : reef
    rect(c, color, 0, -h / 2, 0.33 * w, h)
    for (let i = 0; i < 8; i++) {
      arc(c, 190, -34, 166 + 26 * i, 0, 2 * Math.PI, 10, '#fff8dd5c')
    }
    for (let i = 0; i < 6; i++) {
      c.save()
      c.translate(0.33 * w + 27 * i, 0)
      c.transform(1, 0, -0.49, 1, 0, 0)
      rect(c, 0 === i ? milk : color, -11, -h / 2, 22 - 2 * i, h)
      c.restore()
    }
    for (let i = 0; i < 22; i++) {
      rect(c, i % 2 ? milk : sun, 36 * i, h / 2 - 11, 36, 10)
    }
    c.restore()
  }
  for (const x of [240, w - 240]) {
    type(c, '3×3', x, 0.7 * h, 0.63 * h, milk, ink)
  }
  brand(c, w / 2, 0.6 * h, h / 202)
}

export function palms(c, w, h) {
  c.scale(w / 2400, h / 900)
  for (const k of [-1, 1]) {
    c.save()
    c.translate(1200, 0)
    c.scale(k, 1)
    palm(c, 411, 395, 1.39, -1)
    palm(c, 674, 257, 2, 1)
    for (let i = 0; i < 2; i++) {
      const x = 360 + 245 * i,
        y = 671 - 42 * i
      rect(c, ink, x - 5, y, 10, 230)
      for (let j = 0; j < 8; j++) {
        const left = x - 159 + 40 * j
        c.beginPath()
        c.moveTo(x - 4, y - 49)
        c.lineTo(left, y + 18)
        c.quadraticCurveTo(left + 16, y + 37, left + 40, y + 18)
        c.fillStyle = j % 2 ? milk : i ? reef : fruit
        c.fill()
      }
    }
    c.restore()
  }
}
