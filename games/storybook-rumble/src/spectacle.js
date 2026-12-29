import { flavors, charm, stamp } from './confections.js'

const { cos, sin, PI, hypot } = Math,
  tau = 2 * PI,
  ice = '#fff9df'

const wash = ['', '#ff546a', '#ffb252', '#ff9f33', '#ff93bc', '#ff9335', '#ab94fb', '#ff81c4', '#fa7692']

function fill(c, dye, outline = ice, w = 0.053) {
  c.fillStyle = dye
  c.fill()
  if (outline) {
    c.strokeStyle = outline
    c.lineWidth = w
    c.stroke()
  }
}

function ink(c, col, w) {
  c.strokeStyle = col
  c.lineWidth = w
  c.stroke()
}

function oval(c, x, y, a, b, col, angle = 0) {
  c.beginPath()
  c.ellipse(x, y, a, b, angle, 0, tau)
  fill(c, col)
}

function shard(c, x, y, a, b, col, turn) {
  c.save()
  c.translate(x, y)
  c.rotate(turn)
  c.beginPath()
  c.moveTo(0, -a)
  c.lineTo(b, 0)
  c.lineTo(0, a)
  c.lineTo(-b, 0)
  c.closePath()
  fill(c, col)
  c.restore()
}

function rim(c, r, a, b, col, w) {
  c.beginPath()
  c.arc(0, 0, r, a, b)
  ink(c, col, w)
}

export function pop(c, f, x, y, P, Z, u) {
  const k = f.id,
    r = f.r,
    color = flavors[k],
    z = 1 - (1 - u) ** 4,
    h = sin(PI * u),
    beat = f.beat || 0
  const start = 2 === k ? f.dir - 1.22173 : -PI / 2 + 0.56 * beat,
    span = 2 === k ? 2.44346 : tau
  const n = 2 === k ? 7 : 4 === k ? 5 + beat : 5 === k ? 3 : 6 === k ? 8 : 10
  c.save()
  c.translate(x, y)
  c.scale(P, Z)
  c.lineJoin = c.lineCap = 'round'
  const R = r * (0.24 + 0.76 * z)
  const halo = c.createRadialGradient(0, 0, 0, 0, 0, R)
  halo.addColorStop(0, color + '00')
  halo.addColorStop(0.7, color + '49')
  halo.addColorStop(1, ice + '92')
  c.beginPath()
  c.moveTo(0, 0)
  c.arc(0, 0, R, start, start + span)
  c.closePath()
  fill(c, halo, null)
  rim(c, R, start, start + span, color, 0.33 - 0.22 * u)
  rim(c, R, start, start + span, ice, 0.117 - 0.073 * u)
  if (1 === k) {
    c.beginPath()
    for (let j = 0; j < 48; j++) {
      const a = (j * tau) / 48,
        d = R * (j % 2 ? 0.72 : 0.86)
      c.lineTo(d * cos(a), d * sin(a))
    }
    c.closePath()
    fill(c, '#f64d5969', '#ffde8e', 0.104)
    rim(c, 0.64 * R, 0, tau, ice, 0.077)
  }
  for (let j = 0; j < n; j++) {
    const a = start + ((j + 0.5) * span) / n + (5 === k ? 2.63 * z : 0),
      tone = j % 2 ? wash[k] : color
    c.save()
    c.rotate(a)
    const d = R * (0.705 + 0.16 * sin(8 * j)),
      w = (0.23 + 0.11 * h) * (4 !== k || beat ? 1 : 0.72)
    if (2 === k) {
      c.translate(d, 0)
      c.rotate(sin(3 * j) * h * 0.59)
      c.fillStyle = '#9e4f45'
      c.fillRect(-w, -w, 2.25 * w, 2 * w)
      c.fillStyle = tone
      c.fillRect(1.2 * -w, -w, 2 * w, 2 * w)
      c.strokeStyle = ice
      c.lineWidth = 0.056
      c.strokeRect(1.2 * -w, -w, 2 * w, 2 * w)
      c.fillStyle = '#fff3c9'
      c.fillRect(0.84 * -w, 0.71 * -w, 0.87 * w, 0.26 * w)
    } else if (4 === k) {
      const len = 0.29 * R * (0.83 + 0.17 * h)
      oval(c, 0.62 * R, 0, len, w, tone + 'ca', 0.15 * h)
      oval(c, 0.78 * R, 0.25 * -w, 0.082, 0.06, ice)
    } else if (5 === k) {
      c.beginPath()
      c.moveTo(0.14 * R, -0.18 * R)
      c.quadraticCurveTo(0.88 * R, -R, R, 0)
      c.quadraticCurveTo(0.73 * R, -0.44 * R, 0.14 * R, -0.18 * R)
      fill(c, tone + 'd9')
      stamp(c, 5, R, 0, 0.49, 0.6)
    } else if (6 === k) {
      shard(c, 0.71 * R, 0, 0.28 * R + 0.02, 0.13 + 0.1 * h, tone, PI / 2)
      for (const s of [-1, 1]) {
        shard(c, 0.78 * R, 0.25 * s, 0.15 * R + 0.02, 0.084, '#bbfbff', PI / 2 + 0.69 * s)
      }
    } else if (7 === k) {
      const ht = 0.07 + Math.abs(sin(39 * j + beat)) * h * 0.69
      c.beginPath()
      c.moveTo(0.67 * R, 0)
      c.lineTo(0.67 * R + ht, 0)
      ink(c, tone, 0.18)
      rim(c, 0.49 * R, -0.24, 0.22, ice, 0.084)
    }
    c.restore()
    const da = a + h * (j % 2 ? 0.12 : -0.122),
      len = R * (0.62 + 0.38 * z)
    if (j % 3 === 0 && 5 !== k) {
      const lift = h * (0.69 + (j % 2) * 0.67)
      const px = len * cos(da),
        py = len * sin(da) - lift
      c.save()
      c.translate(px, py)
      c.scale(1, P / Z)
      1 === k || 7 === k
        ? stamp(c, k, 0, 0, 0.367 + 0.087 * h, cos(a) * u * 2)
        : charm(c, k, 0, 0, w + 0.1, sin(2 * a) * h * 0.55)
      c.restore()
    } else {
      shard(c, R * cos(a), R * sin(a) - 0.51 * h, 0.19 + 0.137 * h, 0.106, ice, a + 0.7)
    }
  }
  c.restore()
}

export function ribbon(c, f, x, y, P, Z, u, simple) {
  const k = f.id,
    col = flavors[k],
    dx = f.to.x - f.x,
    dy = f.to.y - f.y,
    L = hypot(dx, dy)
  const phase = 2 === f.beat ? 1 : -1,
    q = (1 - u) ** 0.63 * (f.chain ? 0.58 : phase > 0 ? 1.17 : 0.92)
  if (!L || !q) {
    return
  }
  c.save()
  c.translate(x, y)
  c.scale(P, Z)
  c.rotate(Math.atan2(dy, dx))
  c.lineCap = c.lineJoin = 'round'
  const tint = c.createLinearGradient(0, -q, 0, q)
  for (const [t, v] of [
    [0, col + '00'],
    [0.41, col + 'ad'],
    [0.5, ice],
    [0.59, col + 'ad'],
    [1, col + '00'],
  ]) {
    tint.addColorStop(t, v)
  }
  c.fillStyle = tint
  c.fillRect(0, -q, L, 2 * q)
  for (const s of [-1, 1]) {
    c.beginPath()
    for (let i = 0; i <= 48; i++) {
      const t = i / 48,
        d = L * t,
        wave = sin(t * PI)
      const off =
        3 === k
          ? wave * (0.58 + 0.25 * sin(7 * t - 7 * u))
          : 8 === k
            ? 0.384 * sin(4 * d - 8 * u)
            : sin(2.013 * i) * (0.17 + 0.42 * wave)
      c.lineTo(d, s * q * off * phase)
    }
    ink(c, s > 0 ? wash[k] : col, 0.213 * q)
    ink(c, ice, 0.063 * q)
  }
  c.beginPath()
  c.moveTo(0, 0)
  c.lineTo(L, 0)
  ink(c, ice, 0.113 * q)
  if (!simple) {
    for (let j = 0; j < 7; j++) {
      const d = L * ((j + u) / 7),
        sign = j % 2 ? 1 : -1,
        a = sign * (0.26 + u) * q
      3 === k
        ? oval(c, d, a, 0.48 * q, 0.116 * q, j % 2 ? '#fff8b1' : ice, 0.53 * sign)
        : j % 2
          ? stamp(c, k, d, a, 0.36 * q, phase * u)
          : shard(c, d, a, 0.214 * q, 0.128 * q, ice, d)
    }
  }
  if (!simple && 8 === k) {
    for (const end of [0, L]) {
      charm(c, 8, end, 0, 0.71 * q, phase * sin(8 * u) * 0.63)
    }
  }
  c.restore()
}

export function release(c, f, x, y, P, Z, u) {
  const k = f.a.id,
    col = flavors[k],
    mag = (f.full ? 1.42 : 1) * (1 - u)
  c.save()
  c.translate(x, y - 0.78 * P)
  c.scale(P, Z)
  c.rotate(f.dir)
  const r = 1.28 + 0.53 * u
  for (const s of [-1, 1]) {
    shard(c, r, 0.37 * s, 0.34 * mag, 0.101 * mag, col, PI / 2 + 0.45 * s)
    oval(c, r - 0.42, 0.59 * s, 0.175 * mag, 0.071 * mag, ice, 0.71 * s)
  }
  shard(c, r + 0.225, 0, 0.518 * mag, 0.162 * mag, ice, PI / 2)
  c.restore()
}
