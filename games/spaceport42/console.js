import * as T from './three.js'

import { assembly, seal, carbon, alloy, Fe, ash, orange, chrome, green, sides } from './foundry.js'

import { insignia } from './port42.js'

import { clamp } from './rules.js'

const bezel = assembly(({ hull, box, cyl, pipe, link }) => {
  for (let i = -1; i <= 1; i++) {
    const x = 3.65 * i
    hull(carbon, x, 0, 0.004, 3.605, 1.516, 0.384, 0.102)
    hull(Fe, x, 0, 0.173, 3.568, 1.483, 0.112, 0.054)
    hull(seal, x, 0, 0.211, 3.499, 1.402, 0.127, 0.06)
    for (let s of sides) {
      box(ash, x, 0.719 * s, 0.214, 2.68, 0.032, 0.058)
      box(Fe, x + 1.744 * s, 0, 0.154, 0.088, 0.896, 0.133)
      box(0 === i ? orange : alloy, x + 1.389 * s, 0.697, 0.239, 0.276, 0.043, 0.076)
      box(Fe, x + 1.323 * s, -0.732, -0.049, 0.292, 0.171, 0.239)
      for (let q of sides) {
        cyl(chrome, x + 1.636 * s, 0.645 * q, 0.276, 0.042, 0.03, 'z', 8)
        box(seal, x + 1.636 * s, 0.645 * q, 0.293, 0.06, 0.017, 0.009, 0, 0, s * q * 0.39)
      }
      link(Fe, [x + 1.289 * s, -0.27, -0.132], [x + 1.289 * s, 0.037, -0.838], 0.131, 0.181)
    }
    box(orange, x - 1.53, -0.712, 0.173, 0.137, 0.041, 0.091)
  }
})

const mount = assembly(({ box, pipe, cyl }) => {
  for (let t of sides) {
    for (let i = 0; i < 3; i++) {
      let z = 4.385 + 0.064 * i
      pipe(
        1 === i ? orange : carbon,
        0.049,
        [
          [5.188 * t, -0.358, z],
          [5.65 * t, -0.431, z],
          [5.762 * t, -0.986, z],
          [5.534 * t, -1.159, 4.201],
          [5.307 * t, -1.197, 3.908],
        ],
        12,
      )
    }
    box(Fe, 5.678 * t, -0.739, 4.382, 0.128, 0.209, 0.487)
    cyl(alloy, 5.683 * t, -0.728, 4.636, 0.059, 0.037, 'z', 6)
  }
})

const bg = '#0b1513'

export function flightDeck(deck) {
  const group = new T.Group()
  group.position.set(0, -0.378, 4.465)
  group.rotation.x = -0.511
  group.add(bezel)
  deck.add(group, mount)
  const canvas = document.createElement('canvas')
  canvas.width = 1536
  canvas.height = 192
  const ctx = canvas.getContext('2d', {
    alpha: !1,
  })
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  tex.minFilter = T.LinearFilter
  tex.generateMipmaps = !1
  const mat = new T.MeshBasicMaterial({
    map: tex,
    toneMapped: !1,
    fog: !1,
  })
  for (let i = 0; i < 3; i++) {
    const screen = new T.PlaneGeometry(3.332, 1.202),
      uv = screen.attributes.uv
    for (let j = 0; j < uv.count; j++) {
      uv.setX(j, (i + 0.004 + 0.992 * uv.getX(j)) / 3)
    }
    const lcd = new T.Mesh(screen, mat)
    group.add(lcd)
    lcd.position.set(3.65 * (i - 1), 0, 0.278)
  }
  let key = ''
  function fill(col, x, y, w, h) {
    ctx.fillStyle = col
    ctx.fillRect(x, y, w, h)
  }
  function text(v, x, y, h, w, col, align = 'left') {
    ctx.font = 'bold ' + h + 'px Arial'
    ctx.fillStyle = col
    ctx.textAlign = align
    ctx.fillText(v, x, y, w)
  }
  return function draw(m) {
    const over = Math.abs(m.roll) > m.limit
    const color = 'STOP' === m.state || 'BRAKE' === m.state ? '#ff7245' : '#e3fb49'
    const deg = Math.abs(m.roll) < 0.05 ? '0.0' : (m.roll < 0 ? '−' : '+') + Math.abs(m.roll).toFixed(1)
    const next = [m.alt.toFixed(1), deg, Math.round(m.speed), m.state, over].join('/')
    if (next !== key) {
      key = next
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, 1536, 192)
      for (let i = 0; i < 3; i++) {
        ctx.save()
        ctx.translate(512 * i, 0)
        const tint = 0 === i ? '#c6edce' : 1 === i ? (over ? '#ff7245' : '#c6edce') : color
        fill(tint, 12, 11, 108, 162)
        if (1 === i) {
          insignia(ctx, 23, 25, 87, bg, bg)
          text('TILT', 66, 143, 49, 98, bg, 'center')
          text(deg + '°', 300, 128, 140, 371, tint, 'center')
          fill('#557362', 126, 151, 360, 7)
          fill('#c6edce', 306 - 9 * m.limit, 150, 18 * m.limit, 9)
          fill('#ff7245', 300 + 9 * clamp(m.roll, -19, 19), 138, 13, 34)
        } else {
          text(0 === i ? 'ALT' : 'SPD', 66, 70, 54, 99, bg, 'center')
          text(0 === i ? 'KM' : 'M/S', 66, 145, 55, 99, bg, 'center')
          fill(bg, 22, 83, 88, 4)
          text(
            0 === i ? m.alt.toFixed(1) : String(Math.round(m.speed)).padStart(3, '0'),
            494,
            135,
            156,
            364,
            tint,
            'right',
          )
          const ratio = 0 === i ? m.travel : Math.min(1, m.speed / 200)
          for (let j = 0; j < 21; j++) {
            fill(j < Math.round(21 * ratio) ? tint : '#475952', 126 + 11 * j, 155, 8, 15)
          }
          text(0 === i ? 'SP 42' : m.state, 493, 178, 42, 135, tint, 'right')
        }
        for (let j = 1; j < 192; j += 4) {
          fill('#04131015', 0, j, 512, 1)
        }
        ctx.restore()
      }
      tex.needsUpdate = !0
    }
  }
}
