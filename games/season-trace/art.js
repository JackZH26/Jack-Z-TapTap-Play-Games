import { dyes, wardrobe } from './cast.js'

const { PI, sin, cos } = Math

export const ink = '#143348',
  cream = '#fffaeb',
  sun = '#ffd461'

export function dot(c, x, y, r, color, line = 0) {
  c.beginPath()
  c.arc(x, y, r, 0, 2 * PI)
  if (line) {
    c.lineWidth = line
    c.strokeStyle = color
    c.stroke()
  } else {
    c.fillStyle = color
    c.fill()
  }
}

export function textAt(c, x, y, txt, col, size) {
  c.fillStyle = col
  c.font = '800 ' + size + 'px system-ui'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText(txt, x, y)
}

const portraits = new Image()

let tile = 0

portraits.onload = () => {
  const size = portraits.naturalWidth / 6
  Number.isInteger(size) && 7 * size === portraits.naturalHeight && (tile = size)
}

portraits.src = './nature/portraits.webp'

function sketch(c, k, bad) {
  const col = dyes[k]
  const hair = '#' + wardrobe[k][0].toString(16).padStart(6, '0')
  function line(x, y, u, v, color, w) {
    c.strokeStyle = color
    c.lineWidth = w
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(u, v)
    c.stroke()
  }
  0 === k && c.translate(13, -3)
  dot(c, 0, 46, 36, k ? col : ink)
  dot(c, 0, -9, 26, hair)
  c.fillStyle = hair
  c.fillRect(-26, -10, 52, 26)
  dot(c, 0, -6, 21, '#ffd8bb')
  for (const j of [-1, 1]) {
    dot(c, 8 * j, -3, 3, ink)
    line(10 * j, -26, 6 * j, -14, hair, 15)
  }
  ;[1, 6, 7].includes(k) && line(-25, -22, 25, -22, col, 16)
  if (0 === k) {
    c.lineCap = 'round'
    line(-21, 16, 22, 16, col, 12)
    line(-16, 16, -53, -4, col, 10)
    bad || line(-16, 16, -46, 30, col, 9)
  } else if (1 === k) {
    c.fillStyle = cream
    bad ? dot(c, 0, -38, 10, cream) : c.fillRect(-10, -48, 20, 20)
    line(0, -46, 0, -30, ink, 3)
  } else if (2 === k) {
    line(-25, 41, 17, 18, '#204d3c', 18)
    line(4, 16, 12, 31, cream, 6)
    bad || line(-18, 28, -10, 43, cream, 6)
  } else if (3 === k || 11 === k) {
    dot(c, -9, 28, 16, ink)
    dot(c, -9, 28, 13, 3 === k ? sun : cream)
    bad || dot(c, 3 === k ? -4 : -9, 3 === k ? 23 : 28, 9, ink)
  } else if ([4, 6, 10].includes(k)) {
    c.translate(3, 28)
    10 === k && c.rotate(PI / 4)
    c.fillStyle = 10 === k ? '#6bffed' : sun
    c.fillRect(-13, -13, 26, 26)
    c.fillStyle = ink
    if (bad) {
      dot(c, 0, 0, 8, ink)
    } else if (4 === k) {
      c.fillRect(-13, -13, 13, 13)
      c.fillRect(0, 0, 13, 13)
    } else {
      c.fillRect(-7, -7, 14, 14)
    }
  } else if (5 !== k || bad) {
    if (7 === k) {
      line(-24, -4, 24, -4, ink, 18)
      for (const j of [-1, 1]) {
        line(0, 0, 19 * j, bad ? 0 : -9, sun, 5)
      }
    } else if (8 === k) {
      for (let j = -1; j <= (bad ? 0 : 1); j++) {
        dot(c, 14 * j - 7, j ? 26 : 22, 6, '#b4285a')
      }
    } else if (9 === k) {
      for (let j = -1; j <= 1; j++) {
        line((bad ? 3 : -6) + 12 * j, 20, 3 + 12 * j, 39, sun, 5)
      }
    }
  } else {
    textAt(c, 11, 30, '▲', cream, 24)
  }
}

export function portrait(c, k, x, y, r, t = 0, bad = !1, crew = k < 12) {
  const i = crew ? k + (bad ? 12 : 0) : 24 + k
  const w = tile
  c.save()
  dot(c, x, y, r, '#dce7e4')
  c.clip()
  if (w) {
    c.drawImage(
      portraits,
      (i % 6) * w,
      Math.floor(i / 6) * w,
      w,
      w,
      x - r,
      y - r + 0.018 * r * sin(3 * t),
      2 * r,
      2 * r,
    )
    c.restore()
  } else {
    c.translate(x, y)
    c.scale(r / 50, r / 50)
    sketch(c, crew ? k : 12 + (k % 4), bad)
    c.restore()
  }
}

export function leaf(c, x, y, r, a, col) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.fillStyle = col
  c.beginPath()
  for (let i = 0; i < 14; i++) {
    const d = r * (i % 2 ? 0.44 : 1),
      an = (i * PI) / 7
    c.lineTo(d * cos(an), d * sin(an))
  }
  c.fill()
  c.restore()
}
