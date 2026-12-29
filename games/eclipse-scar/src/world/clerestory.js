// High, inaccessible windows cast different shadows in each chamber.
// Project in light space through solid architecture and into characters.
// Only the four light coefficients travel from the room worker. They are
// independent of camera rotation, render scale and exposure.
import { clamp } from '../game/dungeon.js'
const { max, min, abs, hypot, sin, cos, PI, atan2 } = Math
const sat = (x) => clamp(x, 0, 1)
const close = (x, w, b = 0.16) => sat((w + b * 0.5 - abs(x)) / b)
const band = (x, p) => x - p * Math.round(x / p)
const line = (x, d, w, b) => close(band(x, d), w, b)
const net = (x, z, s, g) => max(line(x + z, s, g), line(x - z, s, g))
const sky = 0xafd8ff,
  pearl = 0xfde9cd
// Warm key, cool bounce, projection to the top, ambient transmittance
export const lamps = [
  null,
  [0xabcdf9, 0xabbdff, 0.36, -0.46, 0.82],
  [0xffcd7c, 0x92c5ff, 0.59, 0.25, 0.34],
  [0xf1d8b1, 0x8ab1ff, 0.4, 0.49, 0.61],
  [pearl, sky, 0.57, 0.32, 0.72],
  [0xfbe9cb, 0x92f6ea, -0.54, 0.33, 0.68],
  [0xffba6c, 0x869cff, 0.52, 0.42, 0.51],
  [0xcad3fa, sky, 0.61, -0.33, 0.67],
  [0xdfedff, 0x7fb2fe, 0.44, 0.41, 0.49],
  [0xe4f1dd, 0x9aefd9, 0.41, 0.63, 0.72],
  [0xc1eeef, 0x879cff, -0.58, 0.51, 0.31],
  [0xffc48a, 0xdf5d47, 0.7, 0.27, 0.44],
  [0xffb360, 0xff5b27, 0.54, -0.31, 0.47],
  [0xb5ffe6, 0x52e0ed, 0.53, 0.36, 0.74],
  [0xffd2a0, 0x9dafff, 0.69, 0.43, 0.37],
  [0xff923c, 0xe04621, 0.36, -0.63, 0.39],
  [0xffbd97, 0x8597ff, 0.63, 0.45, 0.9],
]
function transmission(id, x, z, p) {
  const u = 0.8525 * x - 0.5227 * z,
    v = 0.5227 * x + 0.8525 * z
  const r = hypot(x, z),
    a = atan2(z, x)
  let key = 0,
    fill = 0,
    stain = 0,
    sky = 0
  if (id === 1) {
    // Open nave, cool blue break between advancing rain clouds
    sky = 0.91 * close(u + 0.32 * sin(x * 0.37), 5.23, 3.8)
    key = 0.31 * close(x + z - 5, 3.68, 6.6)
    fill = 0.23 * close(v + 7.44, 2.3, 3.7)
  } else if (id === 2) {
    // Side aisles. Three lancets share one clerestory, interrupted by tracery.
    const lane = band(u + 0.64, 6.84),
      ax = abs(lane)
    const head = 5.62 - 0.71 * ax - 0.48 * ax * ax
    const body = close(lane, 2.01, 0.46) * sat((v + head) / 0.47) * sat((8.2 - v) / 2.65)
    const bar = max(close(ax - 0.631, 0.131, 0.23), line(v + 0.47, 2.68, 0.128, 0.31))
    const rose = hypot(lane, v + 2.63)
    const motif = max(
      close(rose - 1.21, 0.108),
      close(rose - 0.382, 0.116),
      line(atan2(v + 2.63, lane) * rose, 1.43, 0.04) * close(rose, 1.16),
    )
    const tracer = max(bar * (1 - close(rose, 1.21)), motif)
    sky = 0.084 + 0.82 * body
    key = body * (1 - 0.86 * tracer) * 0.924
    fill = 0.58 * close(v + 4.1, 3.15, 3.85) * (1 - body) + 0.26 * close(v - 6.1, 1.62, 2.2)
    stain = close(abs(x) - 2.67, 0.63, 1.9) * (0.32 + 0.46 * line(z, 0.937, 0.31))
  } else if (id === 3 || id === 4) {
    // The light's chroma is evaluated from actual glass tiles by stone().
    const b = band(u, 5.59)
    sky = close(r, 9.3, 8.72) * (0.82 - 0.42 * close(b, 0.315, 0.64))
    fill = 0.253 * close(x + 4.7, 2.77, 3.31)
    key = 0.179 * close(x - 4.4, 3.21, 4.76)
  } else if (id === 5 || id === 9 || id === 13) {
    const t = 1.24 * sin(v * 0.62 + sin(x * 0.24)) + 0.62 * cos(x * 1.24)
    sky = 0.76 * close(r - 0.63 * t, 8.6, 7.14)
    fill = close(v - t, 3.47, 5.46) * 0.54
    key = 0.26 * close(u + 1.39 * t, 1.8, 4.81)
  } else if (id === 6) {
    const d = hypot(u, v + 2.2),
      b = atan2(v + 2.2, u)
    key = close(d, 4.62, 1.54) * (1 - 0.78 * line(b * d, 1.68, 0.087, 0.2))
    fill = 0.46 * close(d - 6.27, 1.21, 1.72)
    sky = 0.237 + 0.721 * close(d, 8.6, 8.67)
    stain = close(d - 3.74, 1.58, 1.64)
  } else if (id === 7) {
    const shadow = line(x * 0.42 + z, 4.18, 0.147, 0.37)
    key = close(x, 3.62, 1.38) * (0.32 - 0.26 * shadow)
    sky = 0.62 - 0.56 * shadow
    fill = 0.58 * close(x + 1, 2.77, 4.1)
  } else if (id === 8) {
    const o = hypot(x + 0.92, z - 0.52)
    const rib = close(o - 6.412, 0.16, 0.34) + close(o - 6.99, 0.094, 0.21) + close(o - 3.24, 0.08, 0.21)
    const spoke = close(sin((a + 0.172) * 6) * o, 0.56, 0.49)
    sky = 0.28 + 0.58 * close(o, 8.44, 3.58)
    key = 0.64 * close(o, 7.37, 2.21) * (1 - 0.83 * max(sat(rib), spoke))
    fill = 0.67 * close(v, 4.33, 5.36)
  } else if (id === 10) {
    // Two round scuttles above the pans of the scale. The broken wheel
    // casts a clear arc even when the scuttles themselves are off screen.
    const h = u * 0.846 - 0.2,
      b = abs(h) - 3.31,
      k = v * 0.715 + 0.44
    const d = hypot(b, k),
      rim = close(d - 2.56, 0.12, 0.22)
    const light = close(d, 3.205, 0.43)
    const weight = max(close(k, 0.16), close(b, 0.19), max(close(d - 1.71, 0.102, 0.165), rim))
    const chain = close(b + 0.151 * sin(8 * k), 0.058, 0.217)
    const lattice = net(0.92 * b, 0.71 * k, 1.59, 0.086)
    key = 0.97 * light * (1 - 0.791 * max(weight, 0.69 * chain, 0.686 * lattice))
    fill = 0.56 * close(1.06 * x - 0.413 * z, 3.2, 4.5) + 0.28 * light
    sky = 0.073 + 0.71 * light + 0.152 * close(h, 5.4, 6)
    stain = 0.9 * close(r - 3.66, 1.3, 2.43)
  } else if (id === 11) {
    const cross = max(close(v, 1.67, 1.53), close(u, 3.24, 1.52))
    const window = close(r, 7.8, 4.26) * (1 - 0.74 * line(u, 2.48, 0.18, 0.25))
    key = 0.81 * window * cross
    fill = 0.72 * line(z + 0.14, 9.26, 2.4, 2.21)
    sky = 0.138 + 0.79 * window
    stain = 0.76 * close(r - 4.91, 1.21, 1.43)
  } else if (id === 12 || id === 15) {
    const grill = max(line(v, 1.06, 0.142, 0.16), line(u, 4.13, 0.214, 0.21))
    const grille = close(u, 5.81, 1.03) * (1 - 0.96 * grill)
    sky = 0.23 + 0.71 * grille
    key = 0.71 * grille * close(v + 1, 5.16, 4.75)
    fill = id === 15 ? 0.72 * close(r - 6, 2.28, 3.14) : 0.48 * line(x, 6.14, 0.87, 3.03)
    stain = close(v - 1.2, 3.51, 3.82) * (0.39 + 0.5 * grill)
  } else if (id === 14) {
    const grid = max(line(v, 2.29, 0.33, 0.29), line(u, 3.36, 0.19, 0.25))
    const pane = close(r, 9.32, 3.54) * close(u + 0.3, 5.22, 1.37) * (1 - 0.83 * grid)
    key = 0.925 * pane * close(v - 1.52, 3.58, 4.87)
    fill = 0.63 * pane * close(v + 4, 2.17, 2.35)
    sky = 0.136 + 0.65 * pane
    stain = 0.87 * line(v + 0.44, 7.87, 1.54, 1.52)
  } else {
    sky = 0.82
    key = 0.21 * close(r, 7.8, 8.1)
    fill = 0.15 * close(x - z + 4, 6.1, 4.4)
  }
  p[0] = sat(sky)
  p[1] = sat(key)
  p[2] = sat(fill)
  p[3] = sat(stain)
}
export function clerestory(r) {
  const N = 256,
    data = new Uint8Array(4 * N * N),
    q = new Float32Array(4)
  const w = r.w + 1,
    h = r.h + 1,
    [, , dx, dz] = lamps[r.id],
    L = hypot(dx, dz)
  const ox = dx / L,
    oz = dz / L
  const solids = r.solids.map((p) => ({
    x: p.x,
    z: p.z,
    r: p.r,
    limit: p.kind === 'pillar' || p.kind === 'structure' ? 7 : 2.66,
  }))
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const x = ((2 * (i + 0.5)) / N - 1) * w,
        z = ((2 * (j + 0.5)) / N - 1) * h
      transmission(r.id, x, z, q)
      let visible = 1
      for (const a of solids) {
        const X = x - a.x,
          Z = z - a.z,
          t = X * ox + Z * oz
        if (t < 0 || t > a.limit) continue
        const side = abs(X * oz - Z * ox)
        if (side > a.r + 0.48) continue
        visible *= 1 - 0.81 * sat((a.r + 0.21 - side) / (0.17 + 0.071 * t)) * sat((a.limit - t) * 0.86)
      }
      const k = (j * N + i) * 4
      data[k] = 255 * q[0] * visible
      data[k + 1] = 255 * q[1] * visible
      data[k + 2] = 255 * q[2]
      data[k + 3] = 255 * q[3]
    }
  return data
}
export function colourAt(field, r, actor, out = []) {
  const [, , dx, dz, ambient] = lamps[r.id],
    N = 256
  const y = actor.height * 0.644 + (actor.elevation || 0)
  const x = clamp(Math.floor(((actor.x + dx * y) / (r.w + 1) + 1) * N * 0.5), 0, N - 1)
  const z = clamp(Math.floor(((actor.z + dz * y) / (r.h + 1) + 1) * N * 0.5), 0, N - 1)
  const k = (z * N + x) * 4
  const bright = (field[k] * 0.12 + field[k + 1] * 0.35) / 255
  const fill = field[k + 2] / 255
  out[0] = ambient
  out[1] = bright
  out[2] = fill
  return out
}
