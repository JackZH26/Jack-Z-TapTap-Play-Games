import { X, Y } from './field.js'

const tau = 2 * Math.PI

const rand = (i) => (((43117 * Math.sin(976.31 * i)) % 1) + 1) % 1

const motes = Array.from(
  {
    length: 88,
  },
  (_, i) => [rand(i + 3), rand(i + 143), rand(i + 333), rand(i + 77)],
)

export function air(c, v, stage, t, low, halo) {
  const { u, ox, oy, w, h } = v
  c.save()
  c.translate(ox, oy)
  c.scale(u, u)
  const dot = (x, y, r, col, b = r) => {
    c.beginPath()
    c.ellipse(x, y, r, b, 0, 0, tau)
    c.fillStyle = col
    c.fill()
  }
  function stroke(x, y, len, col, lw) {
    c.strokeStyle = col
    c.lineWidth = lw
    c.beginPath()
    c.moveTo(x, y)
    c.quadraticCurveTo(x + 0.5 * len, y - 0.115, x + len, y)
    c.stroke()
  }
  if (2 === stage || 4 === stage) {
    const sea = 4 === stage
    for (const side of [-1, 1]) {
      for (let n = 0; n < (sea ? 3 : 2); n++) {
        const phase = (t * (sea ? 0.19 : 0.27) + 0.32 * n) % 1
        const front = 0.8 * (Y + 1.15) + (sea ? 0.49 * Math.cos(phase * tau) : 0.3 * Math.sin(3 * t))
        const offset = side * front
        c.beginPath()
        for (let i = -40; i <= 40; i++) {
          const x = 0.35 * i,
            dx = 0.12 * Math.sin(0.9 * i + 1.7 * t) + 0.07 * Math.cos(0.44 * i + t) + 0.09 * Math.sin(2.41 * i)
          const y = offset + side * (dx - 0.32 * Math.min(1, (x / 13) ** 4) + 0.15 * n)
          ;(-1 === side && Math.abs(x) < 2.5) || (sea && 1 === side && Math.abs(x + 2.6) < 1.2)
            ? c.moveTo(x, y)
            : c.lineTo(x, y)
        }
        c.strokeStyle = sea ? '#fffefaac' : '#ff8621'
        c.globalAlpha = 0.4 + 0.38 * Math.sin(phase * Math.PI)
        c.lineWidth = 0.06 + 0.029 * n
        c.stroke()
        if (!n) {
          c.lineWidth = 0.62
          c.globalAlpha = 0.26
          c.strokeStyle = sea ? '#479c95' : '#ff622a'
          c.stroke()
        }
        c.globalAlpha = 1
      }
    }
    for (const side of [-1, 1]) {
      for (let n = 0; n < 2; n++) {
        c.beginPath()
        const shift = sea ? 0.31 * Math.sin(2 * t + 2 * n) : 0.1 * Math.cos(3 * t)
        for (let i = -76; i <= 76; i++) {
          const x =
            side * (X + 0.83 + shift + 0.61 * n + 0.12 * Math.sin(0.72 * i + t) + 0.18 * Math.sin(1.77 * i + t))
          c.lineTo(x, 0.33 * i)
        }
        c.strokeStyle = sea ? '#fffefaaf' : '#ffb13f'
        c.lineWidth = 0.086 + 0.052 * n
        c.stroke()
      }
    }
    for (const [a, b, f, k] of motes) {
      const x = 26 * a - 13,
        sign = k < 0.5 ? -1 : 1
      const y = sign * (0.8 * (Y + 1) + 9 * b) + 0.15 * Math.sin(1.6 * t + 52 * k)
      const pulse = 0.5 + 0.5 * Math.cos(76 * k + 3 * t)
      if (!sea || !((Math.abs(x) < 4 && y < 0) || (Math.abs(x + 2.6) < 1.7 && y > 0))) {
        if (sea) {
          stroke(x, y, 0.24 + 0.59 * f, '#f5fffbad', 0.015 + 0.035 * pulse)
        } else if (a > 0.28) {
          const fade = (f + 0.41 * t) % 1
          halo(x, y, 0.59 * fade, '#ff5d12')
          dot(x, y - 0.73 * fade, 0.08 * (1 - fade), '#ffefac')
        }
      }
    }
  }
  if (!low) {
    for (const x of [-5.58, 5.58]) {
      for (const z of [-31.5, 33.94]) {
        halo(x, 0.8 * z - 0.92, 1.41 + 0.1 * Math.sin(4 * t + x), 3 === stage ? '#cfff59' : '#ffac22')
        dot(x, 0.8 * z - 0.92, 0.087, '#fff2b5')
      }
    }
    if (0 === stage || 3 === stage || 4 === stage) {
      for (let i = 0; i < 3; i++) {
        const x = 16 * Math.sin(0.089 * t + 2.8 * i),
          y = 8 * Math.cos(6 * i - 0.09 * t) - 4
        const grad = c.createRadialGradient(x, y, 0.1, x, y, 6.7)
        grad.addColorStop(0, '#21163927')
        grad.addColorStop(1, '#12133200')
        dot(x, y, 6.7, grad)
      }
    }
  }
  c.restore()
  if (!low) {
    for (let j = 0; j < (1 === stage ? 84 : 3 === stage ? 65 : 40); j++) {
      const [a, b, f, k] = motes[j]
      const ang = 47 * a + t * (1.2 + f),
        s = 0.47 + 0.79 * f
      const x = ((w * (1 + a) + t * (0 === stage ? 38 : 11) * s) % (w + 24)) - 12 + 6 * Math.sin(ang)
      let y = ((h * (1 + b) + t * [14, 39, -34, 24, 8][stage] * s + 500 * h) % (h + 24)) - 12
      if (3 === stage && j > 18) {
        const side = a > 0.5 ? 1 : -1
        const lx = v.cx + u * (side * (4.6 + 2.2 * k) + 0.88 * Math.sin(ang))
        y = v.cy + u * (22 * (b - 0.5) + Math.cos(0.8 * ang))
        if (Math.abs(y - v.cy) < 4 * u && Math.abs(lx - v.cx) < 4.3 * u) {
          continue
        }
        c.save()
        c.globalCompositeOperation = 'lighter'
        c.globalAlpha = 0.48 + 0.45 * Math.sin(2 * ang)
        halo(lx, y, 13 * s, '#caff34')
        dot(lx, y, 1.8 * s, '#feffae')
        c.restore()
      } else if ((3 === stage || !stage) && j < 16) {
        c.save()
        c.translate(x, y)
        c.rotate(0.63 * ang)
        c.scale(0.36 + 0.61 * Math.abs(Math.cos(ang)), 1)
        c.globalAlpha = Math.abs(x - v.cx) < 4 * u ? 0.56 : 0.96
        c.fillStyle = 3 === stage ? (j % 2 ? '#eec842' : '#a3ce37') : '#ffe196'
        c.beginPath()
        c.moveTo(0, -7 * s)
        c.quadraticCurveTo(7 * s, -1, 0, 6 * s)
        c.quadraticCurveTo(-7 * s, 0, 0, -7 * s)
        c.fill()
        c.fillStyle = '#784215'
        c.fillRect(-0.4, -5 * s, 0.8, 11 * s)
        c.restore()
      } else if (2 === stage) {
        c.save()
        c.globalCompositeOperation = 'lighter'
        halo(x, y, 7 * s, '#ff610e')
        dot(x, y, 1.2 * s, '#ffb13e', 2.36 * s)
        c.restore()
      } else if (1 === stage) {
        dot(x, y, 1.9 * s, '#ffffffc3')
        k > 0.75 && stroke(x, y, 4, '#fffb', 1.25)
      } else if (4 === stage && (Math.abs(y - oy) > u * Y * 0.8 || Math.abs(x - ox) > u * X)) {
        c.save()
        c.globalAlpha = 0.48 + 0.46 * Math.sin(2 * ang)
        dot(x, y, 3.8 * s, '#fff', 0.7)
        dot(x, y, 0.7, '#fff', 4.5 * s)
        c.restore()
      } else {
        0 === stage && dot(x, y, 1.24 * s, '#ffe7ad9e')
      }
    }
  }
}
