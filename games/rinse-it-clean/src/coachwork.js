import * as T from 'three'
import { landmarks } from './signatures'
import { lighting } from './fascias'
import { runningGear } from './wheels'
const { sin, cos, sqrt, max, min, abs, PI, exp, pow } = Math
const sat = (v) => min(1, max(0, v)),
  mix = (a, b, v) => a + (b - a) * v
const smooth = (a, b, t) => {
  let u = sat((t - a) / (b - a))
  return u * u * (3 - 2 * u)
}
const gauss = (x) => exp(-x * x)
const steps = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n))
const interp = (a, b, v) => a.map((p, i) => mix(p, b[i], v))
const sides = [-1, 1]
// Monotone cubic interpolation avoids a crease or overshoot at the glass seams.
function curve(stations) {
  const val = (k) => stations[k][1],
    key = (k) => stations[k][0],
    n = stations.length
  const slopes = stations.slice(1).map((p, i) => (p[1] - val(i)) / (p[0] - key(i)))
  const tang = stations.map((_, i) => {
    if (!i) return slopes[0]
    if (i === n - 1) return slopes[n - 2]
    let a = slopes[i - 1],
      b = slopes[i]
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b)
  })
  return (t) => {
    let i = 0
    while (i < n - 2 && key(i + 1) < t) i++
    let l = key(i + 1) - key(i),
      u = sat((t - key(i)) / l)
    return (
      mix(val(i), val(i + 1), u * u * (3 - 2 * u)) + l * u * (1 - u) * (tang[i] * (1 - u) - tang[i + 1] * u)
    )
  }
}
export function electric(c, tools) {
  const { patch, line, box, cyl, part, glass, black, tyre, trim, rubber, led, red, alloy, gold } = tools
  const { id, L, Y, nose, cowl, tail, fw, rf, rr, rw, color: p, R, overhang, wheelbase, family } = c
  const { fp, rp, light, apron } = landmarks(id)
  const w = c.W / 2,
    l = L / 2
  const is = (...a) => a.includes(id),
    kind = (...a) => a.includes(family)
  const van = kind('van'),
    heavy = kind('box', 'large', 'van'),
    sport = kind('gt', 'roadster', 'hyper'),
    boxy = heavy || kind('mini'),
    raked = kind('fast', 'cross', 'sedan', 'gt', 'hyper', 'lux')
  const high = heavy || kind('suv', 'cross', 'box'),
    wide = high || kind('wagon', 'hatch', 'mini')
  const sportKit = is(2, 11, 19, 41, 51),
    jeep = id === 39
  const chrome = is(5, 15, 18, 21, 22, 24, 29, 30, 32, 35, 37, 38, 45, 46, 47, 49, 50)
  const twoTone = is(3, 8, 11, 12, 15, 16, 19, 21, 23, 25, 27, 28, 29, 30, 31, 32, 38, 41, 42, 44, 47, 49)
  const clear = jeep ? 0.221 : sport ? 0.122 : heavy ? 0.188 : high ? 0.176 : kind('mini') ? 0.149 : 0.144
  const axle = [overhang / L, (overhang + wheelbase) / L],
    za = axle.map((a) => l - a * L)
  const arch = R + (jeep ? 0.068 : high ? 0.05 : sport ? 0.024 : 0.036)
  const contrast = id === 36 ? '#c92f45' : id === 15 ? '#dfd6c4' : id === 49 ? '#261d27' : '#0c1018'
  const capCol = twoTone || id === 36 ? contrast : p
  const hoodCol = id === 49 ? contrast : p
  const aFrom = fw + 0.028,
    aTo = rw - 0.027
  const droop = jeep || id === 38 ? 0.063 : heavy ? 0.077 : sport ? 0.13 : high ? 0.096 : 0.1
  const edgeDrop = id === 51 ? 0.126 : boxy ? 0.079 : wide ? 0.085 : 0.098
  const cowlH = curve([
    [0, nose - droop],
    [0.023, nose - droop + (heavy ? 0.052 : 0.067)],
    [0.075, nose + (cowl - nose) * 0.293 - 0.064],
    [fw, cowl - 0.078],
    [0.49, cowl - 0.057],
    [0.725, tail - 0.044],
    [0.914, tail - 0.043],
    [0.982, tail - 0.05],
    [1, tail - edgeDrop],
  ])
  const flare = (t) => max(gauss((t - axle[0]) / 0.11), gauss((t - axle[1]) / 0.117))
  const sideBase = (t) => max(cowlH(t), ...axle.map((a) => arch + R + 0.028 - 0.39 * ((t - a) * L) ** 2))
  const chin = (d, v) =>
    d > 0
      ? (heavy ? 0.065 : 0.108) * (v - 0.43) ** 2 * 2.59 +
        (sport ? 0.012 : 0.008) * sin(v * PI * 2) +
        0.022 * v ** 7
      : 0.15 * (v - 0.54) ** 2 + 0.008 * v ** 6
  const roll = (d, x) => {
    let k = abs(x)
    return (
      (d === 1 ? (heavy ? 0.173 : sport ? 0.307 : 0.242) : heavy ? 0.133 : 0.203) *
      (0.46 * k * k + 0.27 * k ** 5 + 0.27 * k ** 11)
    )
  }
  const capT = (t, x, v) => {
    const f = 1 - smooth(0, min(0.19, axle[0]), t),
      b = smooth(max(0.861, axle[1]), 1, t)
    return l - L * t - f * (roll(1, x) + chin(1, v)) + b * (roll(-1, x) + chin(-1, v))
  }
  function width(t, u = 1) {
    const archStrength = flare(t)
    const waist = (0.012 + 0.018 * archStrength) * sin(u * PI) - 0.053 * (1 - u) ** 4 - 0.035 * u ** 11
    const line = mix(0.78, 0.902, t) + 0.028 * archStrength
    const relief =
      (1 - 0.77 * archStrength) *
      (0.016 * gauss((u - line) / 0.079) -
        0.014 * gauss((u - 0.491) / 0.211) +
        0.015 * gauss((u - 0.118 - 0.068 * t) / 0.084))
    return w * (0.965 + 0.036 * archStrength + waist + relief - 0.063 * ((1 - t) ** 13 + t ** 14))
  }
  const warp = (t, x) => x * (1 + 0.041 * ((1 - t) ** 14 + t ** 14) * (1 - abs(x) ** 20))
  const lowest = (t) => {
    let y = clear
    for (let a of axle) {
      const c = abs(((t - a) * L) / arch)
      if (c <= 1) y = max(y, R + arch * (jeep ? (1 - c ** 4) ** 0.25 : sqrt(max(0, 1 - c * c))))
    }
    return y
  }
  const side = (d, t, y, off = 0) => {
    const v = sat((y - clear) / (sideBase(t) - clear))
    return [d * (width(t, v) + off), y, capT(t, 1, v)]
  }
  function deck(t, x, off = 0) {
    let a = abs(x),
      f = flare(t),
      bh = sideBase(t),
      hood = 1 - smooth(0.15, 0.38, t)
    const noseLift = 1 - smooth(0, 0.21, t)
    let profile = 0.022 * (1 - x * x) + 0.042 * (1 - a ** 19) + 0.018 * (1 - a ** 42)
    let fender = f * (0.017 + hood * (sport ? 0.031 : 0.021)) * gauss((a - 0.786) / 0.19)
    const rib = is(2, 16) ? 0.491 : wide ? 0.58 : 0.621
    let ridge = hood * (0.009 * gauss((a - rib - 0.109 * t) / 0.053) - 0.011 * gauss((a - 0.486) / 0.117))
    let crown = mix(cowlH(t), bh, smooth(0.21, 0.913, a))
    const y =
      crown + profile + (fender + ridge + noseLift * 0.013 * gauss((a - 0.714) / 0.147)) * (1 - a ** 22)
    return [warp(t, x) * width(t), y + off, capT(t, x, 1)]
  }
  function face(d, x, v, off = 0) {
    let a = abs(x),
      t = d > 0 ? 0 : 1
    if (v > 1) {
      let k = min(0.27, (v - 1) * 0.223)
      const q = deck(d > 0 ? k : 1 - k, x, off)
      q[2] += d * off * (1 - smooth(1, 1.14, v))
      return q
    }
    const q = deck(t, x),
      h = mix(clear, q[1], v),
      k = sat((h - clear) / (sideBase(t) - clear))
    let z = capT(t, x, v)
    const fold =
      d > 0
        ? -0.013 * gauss((v - 0.35) / 0.11) + 0.012 * gauss((v - 0.55) / 0.082)
        : 0.008 * gauss((v - 0.32) / 0.088)
    const center = d > 0 ? fp : rp
    const pocket =
      (d > 0 ? 0.009 : 0.034) * (1 - smooth(0.23, 0.438, a)) * gauss((v - center) / (d > 0 ? 0.116 : 0.132))
    const crease =
      d > 0
        ? (is(2, 16, 19, 11, 41, 42, 51) ? 0.016 : 0.011) * gauss((v - 0.496 - 0.09 * a) / 0.172)
        : 0.025 * gauss((v - light - 0.086) / 0.116) -
          0.019 * gauss((v - light + 0.046) / 0.056) +
          0.021 * gauss((v - apron - 0.08) / 0.131)
    z += d * (fold * (1 - a ** 6) + crease * (1 - a ** 5) - pocket) * sin(v * PI)
    const grade = smooth(0.8, 1.12, v)
    return [warp(t, x) * width(t, v), h + off * grade, z + d * off]
  }
  for (let d of sides) {
    patch(p, 84, 35, (u, v) => face(d, u * 2 - 1, v), d)
    patch(rubber, 60, 3, (u, v) => face(d, (u - 0.5) * 1.988, v * (sport ? 0.061 : 0.093), 0.005))
    // Longitudinal stations are split at the wheel openings, with exact arch end points.
    const cuts = [0, axle[0] - arch / L, axle[0] + arch / L, axle[1] - arch / L, axle[1] + arch / L, 1]
    for (let i = 0; i < 5; i++) {
      const inWell = i % 2 !== 0
      const a = cuts[i],
        b = cuts[i + 1]
      function st(u, v) {
        let a0 = inWell ? (1 - cos(u * PI)) * 0.5 : u
        let t = mix(a, b, a0),
          bottom = inWell ? lowest(t) : clear
        return side(d, t, mix(bottom, sideBase(t), v))
      }
      patch(p, inWell ? 43 : i === 2 ? 49 : 21, 22, st, d)
      if (inWell) {
        const curvePt = (u) => {
          const t = mix(a, b, 0.5 - 0.5 * cos(PI * u)),
            lower = max(R, lowest(t))
          return side(d, t, lower, 0.001)
        }
        const ep = steps(44, curvePt)
        const border = (high || kind('mini')) && !is(8, 15, 21, 29, 30, 45, 47) ? trim : p
        const gauge = jeep ? 0.042 : high ? 0.018 : 0.011
        line(border, gauge, ep)
        for (let t of [a, b]) {
          line(
            border,
            gauge,
            steps(7, (v) => side(d, t, mix(clear, R, v), 0.001)),
          )
          patch(rubber, 2, 4, (u, v) => side(d, t, mix(clear, R, v), -0.21 * u))
        }
        patch(rubber, 44, 2, (u, v) => {
          let q = curvePt(u)
          q[0] -= d * 0.219 * v
          return q
        })
      } else {
        const col = high || id === 3 || sportKit ? black : trim
        patch(col, i === 2 ? 24 : 8, 3, (u, v) => {
          const t = mix(a, b, u),
            sweep = 0.009 + 0.024 * u ** 2
          return side(d, t, clear - 0.013 + v * ((high ? 0.093 : 0.052) + sweep), 0.004)
        })
        if (i === 2)
          line(
            chrome ? alloy : id === 51 ? gold : trim,
            0.006,
            steps(22, (u) => side(d, mix(a, b, u), clear + 0.048 + 0.017 * u, 0.011)),
          )
      }
    }
  }
  box(rubber, 0, clear + 0.019, 0, 1.75 * w, 0.079, L - 0.51, 0.037)
  // Upper panels and shut lines
  patch(hoodCol, 78, 44, (u, v) => deck(v * (fw + 0.11), 2 * u - 1), 1)
  patch(hoodCol, 78, 33, (u, v) => deck(mix(rw - 0.11, 1, v), 2 * u - 1), 1)
  patch(p, 78, 36, (u, v) => deck(mix(fw + 0.11, rw - 0.11, v), 2 * u - 1), 1)
  const t0 = fw + 0.0001,
    t1 = rw - 0.0001
  const C = (t) => deck(t, 0)[1]
  const highPt = mix(rf, rr, kind('sedan', 'fast', 'cross', 'gt') ? 0.391 : 0.48)
  const profile = curve([
    [t0, C(t0)],
    [mix(t0, rf, 0.38), mix(C(t0), Y, 0.426)],
    [rf, Y - (sport ? 0.053 : 0.047)],
    [highPt, Y],
    [rr, Y - (boxy ? 0.025 : raked ? 0.071 : 0.045)],
    [mix(rr, t1, 0.59), mix(Y, C(t1), boxy ? 0.51 : 0.639)],
    [t1, C(t1)],
  ])
  const bow = (t) => mix(0.035, 0.008, smooth(t0, rf, t)) - mix(0.003, 0.036, smooth(rr, t1, t))
  const kx = (t) => sat((profile(t) - C(t)) / max(0.1, Y - C(t)))
  const glassW = (t) => mix(0.906, heavy ? 0.849 : sport ? 0.714 : 0.758, kx(t))
  function roof(t, x, offset = 0) {
    let a = abs(x),
      b = t + bow(t) * x * x,
      widthProp = glassW(t),
      strength = kx(t)
    const start = deck(b, x * 0.904)
    let h = profile(t) + start[1] - C(t)
    h = mix(h, profile(t) - (0.036 * a * a + 0.03 * a ** 10) * (boxy ? 0.66 : 1), strength)
    return [mix(start[0], x * width(b) * widthProp, smooth(0, 0.27, strength)), h + offset, start[2]]
  }
  const border = (t, d, v = 1, extra = 0) => {
    const start = deck(t + bow(t), 0.904 * d, 0.001),
      end = roof(t, d)
    const q = interp(start, end, v)
    q[0] += d * (extra + 0.012 * kx(t) * sin(PI * v))
    return q
  }
  const roofGlass = !is(3, 12, 13, 15, 36, 39, 51)
  const tintedBack = is(42, 51)
  const strip = (t, s, col, u0 = -1, u1 = 1, n = 20, m = 14) =>
    patch(col, n, m, (u, v) => roof(mix(t, s, v), mix(u0, u1, u)))
  strip(t0, rf, glass, -1, 1, 36, 22)
  if (id === 36) {
    strip(rr, t1, capCol, -1, 1, 42, 21)
    patch(glass, 32, 14, (u, v) =>
      roof(mix(rr + 0.011, t1 - 0.019, v), (2 * u - 1) * (0.641 + 0.04 * sin(PI * v)), 0.004),
    )
  } else strip(rr, t1, tintedBack ? capCol : glass, -1, 1, 36, 21)
  if (roofGlass) {
    strip(rf, rr, glass, -0.913, 0.913, 34, 20)
    for (let d of sides) strip(rf, rr, capCol, d * 0.913, d, 4, 21)
  } else strip(rf, rr, capCol, -1, 1, 36, 20)
  for (let t of [fw, rf, rr, rw])
    line(
      black,
      0.009,
      steps(32, (u) => roof(t, 2 * u - 1, 0.001)),
    )
  for (let d of sides) {
    const postA = fw + 0.012,
      postC = rw - (heavy ? 0.032 : kind('mini') ? 0.057 : id === 36 ? 0.096 : raked ? 0.077 : 0.051)
    const pillar = mix(fw, rw, kind('roadster', 'hyper') ? 0.77 : boxy ? 0.426 : 0.48)
    const cut = postC - (postC - pillar) * (heavy ? 0.472 : 0.322)
    const section = (lo, hi, clr, n = 23) => patch(clr, n, 7, (u, v) => border(mix(lo, hi, u), d, v))
    section(t0, postA, capCol, 5)
    section(postA, postC, glass, 57)
    section(postC, t1, high && twoTone && id !== 15 ? black : capCol, 12)
    if (is(9, 12, 13, 17, 19, 24, 27, 31, 44)) section(postC - 0.001, postC, p, 2)
    const frame = steps(66, (u) => roof(mix(t0, t1, u), d, 0.004))
    line(black, 0.021, frame)
    line(
      capCol,
      id === 15 ? 0.042 : 0.025,
      steps(28, (u) => roof(mix(t0, rf, u), d * 0.983, 0.004)),
    )
    if (is(15, 36, 49))
      line(
        capCol,
        id === 36 ? 0.047 : 0.041,
        steps(41, (u) => roof(mix(rf, rr, u), d * 0.988, -0.014)),
      )
    if (id === 13 || id === 32 || id === 24 || id === 33 || id === 45) {
      const width = id === 13 ? 0.082 : id === 32 ? 0.048 : 0.041
      patch(p, 9, 10, (u, v) => border(mix(postC - width, postC - 0.002, u) + 0.013 * v, d, v, 0.014))
      if (id === 13)
        patch(black, 6, 9, (u, v) =>
          border(postC - 0.064 + 0.037 * u + 0.014 * v, d, 0.16 + 0.656 * v, 0.019),
        )
    }
    line(
      chrome ? alloy : trim,
      0.006,
      steps(51, (u) => border(mix(postA, postC, u), d, 0.956, 0.007)),
    )
    line(
      black,
      0.012,
      steps(51, (u) => border(mix(t0, t1, u), d, 0, 0.006)),
    )
    line(
      chrome ? alloy : trim,
      0.005,
      steps(51, (u) => border(mix(postA, postC, u), d, 0.015, 0.01)),
    )
    // B and C pillars, corner glass, window surrounds
    const divider = (b, r, col) =>
      patch(col, 3, 10, (u, v) => border(b + r * (u - 0.5) + v * 0.009, d, v, 0.005))
    if (!kind('roadster', 'hyper')) divider(pillar, 0.019, black)
    if (wide && !kind('mini')) divider(cut, 0.018, black)
    if (kind('van') || id === 12) divider(postA + 0.081, 0.012, black)
    if ((heavy && !is(30, 45)) || is(5, 7, 27, 33, 39, 41, 44)) {
      line(
        chrome ? alloy : trim,
        0.014,
        steps(20, (u) => roof(mix(rf + 0.021, rr - 0.008, u), 0.873 * d, 0.027)),
      )
    }
    const mirrorT = fw + (van ? 0.066 : 0.092)
    const mo = deck(mirrorT, d * 0.943)[1] + 0.076,
      z = capT(mirrorT, 1, 1)
    line(black, 0.019, [
      [d * w * 0.904, mo - 0.076, z - 0.075],
      [d * w, mo - 0.054, z - 0.029],
      [d * (w + 0.09), mo, z],
    ])
    const x = d * (w + 0.086),
      small = is(25, 42, 51),
      unit = small ? 0.138 : 0.208
    box(black, x, mo, z, unit, 0.112, 0.16, 0.047, 0, -d * 0.244, -d * 0.051)
    box(
      twoTone ? contrast : p,
      x,
      mo + 0.023,
      z - 0.001,
      unit + 0.006,
      0.079,
      0.162,
      0.039,
      0,
      -d * 0.244,
      -d * 0.051,
    )
    box(glass, x, mo - 0.002, z - 0.081, unit * 0.825, 0.076, 0.021, 0.01, 0, -d * 0.244)
    line(led, 0.003, [
      [x - d * 0.056, mo, z + 0.066],
      [x + d * 0.036, mo, z + 0.077],
      [x + d * 0.083, mo, z + 0.063],
    ])
    const dl = [fw + 0.041, pillar + bow(pillar), cut + bow(cut) + 0.012]
    if (kind('roadster', 'hyper')) {
      dl[1] = mix(fw, rw, 0.79)
      dl.length = 2
    }
    for (let i = 0; i < dl.length; i++) {
      const start = dl[i],
        bend = i === 2 ? 0.045 : i === 1 ? 0.004 : -0.008
      const pts = steps(19, (u) => {
        const t = start + bend * u * u + 0.005 * sin(3.14 * u)
        return side(d, t, mix(sideBase(t), lowest(t), u), 0.002)
      })
      line('#14151b', 0.0038, pts)
      line(
        trim,
        0.0035,
        steps(8, (v) => deck(start, d * (0.904 + 0.096 * v), 0.002)),
      )
      if (!i || id === 51) continue
      const t = start - (i === 1 ? 0.036 : 0.026)
      let y = sideBase(t) - 0.09
      const q = side(d, t, y, 0.007)
      box(black, ...q, 0.018, 0.031, 0.153, 0.009)
      box(chrome ? alloy : p, q[0] + d * 0.007, y + 0.002, q[2], 0.018, 0.022, 0.141, 0.008)
    }
    if (is(2, 16, 18, 5, 7, 30, 37, 46)) {
      const t = axle[0] + (arch + 0.115) / L
      const tt = sideBase(t) - 0.147
      const q = side(d, t, tt, 0.007)
      box(trim, ...q, 0.021, 0.056, 0.113, 0.009)
      cyl(black, q[0] + d * 0.015, q[1], q[2], 0.017, 0.017, 0, PI / 2, 16)
    }
    if (d === -1) {
      const t = 1 - (id === 39 ? 0.093 : 0.103)
      const y = sideBase(t) - 0.099
      const q = side(d, t, y, 0.001)
      const pts = steps(32, (u) => {
        let phi = u * 2 * PI
        let x = cos(phi),
          yy = sin(phi)
        return side(
          d,
          t + (0.086 * Math.sign(x) * abs(x) ** 0.44) / L,
          y + 0.068 * Math.sign(yy) * abs(yy) ** 0.44,
          0.002,
        )
      })
      line(trim, 0.0027, pts)
    }
    // Leading-edge strakes and rocker cladding.
    const sideStrip = (col, t0, t1, fn, r = 0.009, off = 0.009) =>
      line(
        col,
        r,
        steps(34, (u) => side(d, mix(t0, t1, u), fn(u), off)),
      )
    if (is(5, 18, 30, 46, 15, 16, 29, 43, 11, 41, 22, 32, 37)) {
      const t = axle[0] + (arch + 0.103) / L
      const top = sideBase(t) - 0.095
      const length = is(22, 32, 37, 43) ? 0.222 : is(11, 16, 41) ? 0.094 : 0.027
      const col = id === 18 ? alloy : trim
      if (is(18, 30))
        patch(col, 8, 10, (u, v) => side(d, t + u * 0.023 + 0.005 * v, top - 0.016 - 0.287 * v, 0.012))
      else sideStrip(col, t, t + length, (u) => top - 0.02 * (1 - u) - 0.011 * sin(u * PI), 0.014)
    }
    if (is(31, 32, 43, 39, 3, 13, 14, 24, 28, 40, 44, 36, 51)) {
      const start = axle[0] + (arch + 0.028) / L,
        end = axle[1] - (arch + 0.033) / L
      const lift = (u) =>
        is(3, 13, 39)
          ? 0.148 + 0.108 * (2 * u - 1) ** 2
          : id === 43
            ? 0.211 + 0.279 * exp(-u * u * 53)
            : id === 31
              ? 0.074 + 0.232 * (1 - u)
              : 0.067 + 0.127 * u * u
      if (is(3, 13, 39, 44))
        patch(black, 45, 7, (u, v) => side(d, mix(start, end, u), clear + 0.013 + v * lift(u), 0.011))
      sideStrip(
        id === 39 ? '#616973' : black,
        start,
        end,
        (u) => clear + 0.014 + lift(u),
        id === 31 ? 0.007 : 0.012,
        0.015,
      )
    }
    const start = is(2, 16, 44, 41, 11, 51, 19) ? 0.078 : 0.018
    line(
      '#202229',
      0.0034,
      steps(33, (u) => deck(mix(start, fw + 0.034, u), d * (0.59 + 0.306 * u - 0.025 * sin(PI * u)), 0.002)),
    )
    if (jeep || heavy || is(19, 37, 44, 51))
      line(
        trim,
        0.0038,
        steps(28, (u) => face(-1, d * (0.802 + 0.047 * sin(u * PI)), 0.22 + 0.761 * u, 0.006)),
      )
  }
  for (let j of [-1, 1]) {
    line(
      trim,
      0.006,
      steps(18, (u) => roof(fw + 0.008 + 0.005 * u, j * (0.034 + u * 0.741), 0.006)),
    )
  }
  // Sensor housings, aero bridges, decals, two-tone split and wing tips
  if (!is(3, 4, 10, 12, 13, 17, 20, 23, 24, 26, 34, 35, 36, 39, 40, 44, 48, 51)) {
    let [x, y, z] = roof(rf + 0.008, 0)
    box(black, 0, y + 0.026, z, 0.256, 0.069, 0.163, 0.031, 0.227)
    box('#162331', 0, y + 0.029, z + 0.078, 0.191, 0.034, 0.012, 0.005, 0.227)
    if (is(5, 18, 30, 46))
      for (let d of sides) {
        const m = roof(rf + 0.024, d * 0.812, 0.019)
        box(black, ...m, 0.086, 0.048, 0.099, 0.021)
      }
  }
  if ((wide && !kind('cross')) || is(8, 16, 41, 43, 47)) {
    for (let d of id === 41 ? sides : [0]) {
      let a = d === 0 ? -0.927 : d * 0.214,
        b = d === 0 ? 0.927 : d * 0.926
      patch(contrast, 23, 5, (u, v) => {
        const x = mix(a, b, u),
          q = roof(rr + 0.016, x, 0.012)
        q[2] -= 0.19 * v
        q[1] += 0.039 * v - 0.042 * v * v
        return q
      })
      line(
        black,
        0.015,
        steps(18, (u) => {
          let q = roof(rr + 0.016, mix(a, b, u), 0.009)
          q[2] -= 0.19
          return q
        }),
      )
    }
  }
  if (is(2, 51)) {
    const z = -l + 0.34,
      y = tail + (id === 2 ? 0.141 : 0.27)
    for (let d of sides) box(black, d * 0.55, y - 0.098, z + 0.06, 0.03, 0.223, 0.092, 0.014, -0.34)
    patch('#161621', 42, 9, (u, v) => [
      (2 * u - 1) * w * 0.904,
      y + 0.04 * (2 * u - 1) ** 4 - 0.026 * sin(v * PI),
      z + (v - 0.5) * 0.262,
    ])
    line(
      black,
      0.014,
      steps(33, (u) => [(2 * u - 1) * w * 0.904, y + 0.04 * (2 * u - 1) ** 4, z - 0.13]),
    )
    for (let d of sides) box(black, d * w * 0.906, y + 0.046, z, 0.016, 0.096, 0.282, 0.007, 0.07)
  }
  if (id === 2)
    for (let d of sides) {
      patch('#9a9a93', 6, 33, (u, v) => deck(v * fw, d * (0.012 + 0.074 * u), 0.004))
      patch('#7f806f', 22, 3, (u, v) =>
        side(
          d,
          mix(axle[0] + 0.115, axle[1] - 0.112, u),
          clear + 0.104 + 0.064 * v + 0.018 * sin(u * PI),
          0.007,
        ),
      )
    }
  if (id === 51)
    for (let d of sides) {
      patch(gold, 5, 34, (u, v) =>
        deck(0.035 + v * (fw - 0.035), d * (0.37 + 0.218 * v + 0.168 * u * v), 0.006),
      )
      patch(black, 24, 13, (u, v) =>
        side(d, mix(0.545 + 0.113 * v, 0.695 - 0.032 * v, u), 0.22 + 0.442 * v + 0.049 * u, 0.009),
      )
      line(
        gold,
        0.004,
        steps(28, (u) => side(d, 0.545 + 0.113 * u, 0.238 + 0.442 * u, 0.015)),
      )
      patch('#292a2e', 21, 6, (u, v) =>
        side(d, mix(0.528 + 0.113 * v, 0.541 + 0.113 * v, u), 0.214 + 0.444 * v + 0.049 * u, 0.012),
      )
      line(
        trim,
        0.004,
        steps(23, (u) => side(d, 0.541 + 0.11 * u, 0.257 + 0.45 * u, 0.014)),
      )
      line(
        gold,
        0.009,
        steps(18, (u) => side(d, mix(0.291, 0.702, u), 0.165 + 0.043 * u, 0.01)),
      )
    }
  if (is(7, 9, 16, 19, 22, 25, 37, 42, 43, 4)) {
    const t = is(9, 16, 25, 42, 43) ? 0.942 : 0.98
    const wingAt = (x, v) => {
      const q = deck(t, x)
      q[1] += 0.005 + v * 0.037 + 0.013 * v * (1 - x * x)
      q[2] -= v * 0.155
      return q
    }
    patch(id === 16 ? p : contrast, 41, 5, (u, v) => wingAt((2 * u - 1) * 0.843, v))
    line(
      black,
      0.012,
      steps(44, (u) => wingAt((2 * u - 1) * 0.843, 1)),
    )
    patch(contrast, 39, 3, (u, v) => {
      const q = wingAt((2 * u - 1) * 0.842, v)
      q[1] -= 0.047 * v
      q[2] += 0.03 * v
      return q
    })
  }
  if (id === 39) {
    box(p, 0, 0.81, -l - 0.124, 0.93, 0.644, 0.276, 0.116)
    box(trim, 0, 0.81, -l - 0.261, 0.714, 0.432, 0.022, 0.011)
    box(p, 0, 0.81, -l - 0.277, 0.702, 0.416, 0.021, 0.01)
  }
  lighting(c, { ...tools, face, deck, side })
  runningGear(c, tools, za, arch)
}
