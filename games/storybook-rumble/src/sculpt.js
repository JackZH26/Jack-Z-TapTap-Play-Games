import { T, mesh } from './shapes.js'

export function form(g, c, rows, n = 16, face = !1) {
  let pos = [],
    ids = [],
    col = [],
    uv = []
  for (let [j, [y, w, d = w, z = 0, tone = 1, x = 0]] of rows.entries()) {
    for (let k = 0; k <= n; k++) {
      let th = 2 * (k / n - 0.5) * Math.PI,
        u = Math.sin(th),
        v = Math.cos(th)
      pos.push(x + w * u, y, z + d * v)
      col.push(tone, tone, tone)
      face &&
        uv.push(Math.min(0.94, Math.max(0.06, 0.5 + 0.435 * th)), Math.min(0.96, Math.max(0.05, 0.5 + 0.82 * y)))
      if (j && k) {
        let p = j * (n + 1) + k
        ids.push(p - n - 2, p - n - 1, p, p - n - 2, p, p - 1)
      }
    }
  }
  let b = new T.BufferGeometry()
  b.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  b.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  face && b.setAttribute('paintUV', new T.Float32BufferAttribute(uv, 2))
  b.userData.rings = [n + 1, rows.length, !1, !1]
  b.setIndex(ids)
  b.computeVertexNormals()
  return mesh(g, b, c)
}

export function portrait(i, skin) {
  if ('undefined' === typeof document) {
    return
  }
  const a = document.createElement('canvas')
  a.width = a.height = 512
  const p = a.getContext('2d'),
    ink = '#291323',
    iv = '#fff6df',
    big = 4 === i || 6 === i,
    hair = 2 === i || 8 === i ? iv : 5 === i ? '#752124' : '#341729'
  p.scale(512 / 600, 512 / 600)
  const path = (c, d) => {
    p.fillStyle = c
    p.fill(new Path2D(d))
  }
  const oval = (c, x, y, r, h = r) => {
    p.fillStyle = c
    p.beginPath()
    p.ellipse(x, y, r, h, 0, 0, 2 * Math.PI)
    p.fill()
  }
  const air = (x, y, r, c) => {
    let g = p.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, c)
    g.addColorStop(1, c.slice(0, 7) + '00')
    oval(g, x, y, r)
  }
  p.fillStyle = '#' + skin.toString(16)
  p.fillRect(0, 0, 600, 600)
  air(300, 302, 228, '#ffcf8840')
  air(300, 363, 55, '#dd4c3599')
  for (let d of [-1, 1]) {
    p.save()
    p.translate(300 + 109 * d, 302)
    p.scale(d, 1)
    air(15, 64, 99, '#ef583e74')
    air(-2, -17, 118, '#7023393d')
    if (1 === i || 5 === i || 8 === i) {
      for (let k = 0; k < 6; k++) {
        oval('#912623a0', 14 * k - 27, 56 + ((17 * k) % 23), k % 2 ? 3 : 4)
      }
    }
    let squint = 3 === i || 5 === i
    p.scale(big ? 1.08 : 1, big ? 1.15 : 2 === i ? 0.66 : squint ? 0.69 : 1)
    if (8 === i || (7 === i && 1 === d)) {
      path(ink, 'M-53 15 Q-4 -61 54 11 Q5 -25 -53 15')
      path('#a6453566', 'M-38 22 Q1 34 38 16 Q6 45 -38 22')
    } else {
      let shape = 'M-58 16 C-56 -51 16 -72 58 -9 C48 34 -9 44 -58 16'
      p.save()
      p.clip(new Path2D(shape))
      p.fillStyle = iv
      p.fillRect(-80, -80, 160, 160)
      let x = (4 === i || 6 === i ? 13 * d : 5 === i ? -11 * d : 0) - 14,
        y = big ? -13 : squint ? -20 : -5
      oval(ink, x, y, 39, 46)
      oval(4 === i ? '#247361' : 3 === i ? '#562c48' : '#91411d', x, y + 1, 35, 41)
      oval('#1b1121', x, y - 4, 27, 33)
      oval('#fff', x - 13 * d, y - 13, 10, 11)
      oval('#ffde9c', x + 15 * d, y + 20, 5)
      air(0, -56, 71, '#35122b56')
      p.restore()
      path(ink, 'M-59 16 C-55 -58 15 -77 59 -16 L80 -19 Q72 -6 52 2 C17 -58 -46 -42 -59 16')
      ;(squint || 7 === i) && path(ink, 'M39 -27 L75 -36 L55 -9 Z')
    }
    let f = 5 === i || 1 === i || 2 === i
    p.translate(-3, f ? -64 : 8 === i ? -55 : -77)
    p.rotate(f ? -0.32 : -1 === d ? 0.11 : -0.05)
    ;(2 !== i && 8 !== i) || p.scale(1.04, 1.5)
    path(hair, 'M-58 7 C-72 -25 13 -43 60 4 Q-3 -17 -36 6 Q-54 17 -58 7')
    p.restore()
  }
  air(302, 373, 29, '#92293656')
  oval('#fff1bb78', 294, 350, 12, 4)
  if (8 === i || 2 === i) {
    for (let d of [-1, 1]) {
      p.save()
      p.translate(300 + 149 * d, 317)
      p.scale(d, 1)
      path('#9024284a', 'M0 3 Q19 2 43 16 Q20 9 0 11 M0 20 Q25 17 28 32 Q14 22 0 25')
      p.restore()
    }
  }
  p.save()
  p.translate(300, 2 === i ? 414 : 403)
  p.rotate(1 === i ? -0.12 : 5 === i ? -0.09 : 0)
  if ([3, 5, 8].includes(i)) {
    path(8 === i ? '#823028' : '#a32628', 'M-70 0 Q-12 26 43 2 Q59 -1 69 -10 Q31 43 -35 20 Q-53 14 -70 0')
    oval('#fff0baaa', 8, 23, 15, 2)
  } else {
    p.scale(
      1 === i ? 1.21 : 2 === i ? 0.86 : 7 === i ? 1.18 : 1.05,
      6 === i || 7 === i ? 1.1 : 1 === i ? 0.88 : 2 === i ? 0.51 : 0.76,
    )
    let smile = 'M-77 -2 Q-25 17 78 -10 Q59 68 0 63 Q-48 60 -77 -2'
    path('#461421', smile)
    p.clip(new Path2D(smile))
    oval('#f56459', 11, 69, 50, 32)
    path(iv, 'M-72 -15 L70 -14 L51 17 Q-1 34 -55 21 Z')
    1 === i && path(iv, 'M-61 29 Q5 44 56 25 L39 56 L-31 59 Z')
  }
  p.restore()
  p.fillStyle = 'white'
  p.fillRect(0, 574, 23, 26)
  let tx = new T.CanvasTexture(a)
  tx.colorSpace = T.SRGBColorSpace
  tx.anisotropy = 4
  return tx
}
