// A periodic field shared between lava veins, sparks, smoke and ice rimes.
// No screen-space UVs. Channels hold cell separation, turbulence and plate id.
import * as T from 'three'
import { rng, clamp } from '../game/dungeon.js'
let field
export function faultMap() {
  if (field) return field
  const N = 256,
    G = 8,
    data = new Uint8Array(N * N * 4)
  const random = rng(41837)
  const { floor, sqrt } = Math
  const points = Float32Array.from({ length: G * G * 3 }, () => random() * 0.88 + 0.06)
  const shade = Float32Array.from({ length: N * N }, () => random())
  const s = (t) => t * t * (3 - 2 * t)
  function n(x, y, period) {
    const a = floor(x),
      b = floor(y),
      mask = period - 1
    const f = s(x - a),
      g = s(y - b),
      C = a & mask,
      D = (a + 1) & mask
    const A = (b & mask) * N,
      B = ((b + 1) & mask) * N
    return (
      (shade[A + C] * (1 - f) + shade[A + D] * f) * (1 - g) + (shade[B + C] * (1 - f) + shade[B + D] * f) * g
    )
  }
  for (let i = 0; i < N * N; i++) {
    const a = (i % N) / N,
      b = floor(i / N) / N
    const q =
      0.46 * n(a * 4, b * 4, 4) +
      0.263 * n(a * 8, b * 8, 8) +
      0.155 * n(a * 16, b * 16, 16) +
      0.078 * n(a * 32, b * 32, 32) +
      0.044 * n(a * 64, b * 64, 64)
    const l = 0.72 * n(18 + b * 16, a * 16, 16) + 0.28 * n(a * 64, b * 64, 64)
    const x = a * G + 0.79 * (q - 0.5) + 0.186 * (l - 0.5) + 0.079 * (n(a * 128, b * 128, 128) - 0.5)
    const z =
      b * G +
      0.261 * (l - 0.5) +
      0.417 * (n(2 + b * 8, a * 8, 8) - 0.5) +
      0.053 * (n(b * 128, a * 128, 128) - 0.5)
    let d0 = 1e8,
      d1 = 1e8,
      k = 0
    for (let j = -1; j <= 1; j++)
      for (let h = -1; h <= 1; h++) {
        const f = floor(x) + j,
          g = floor(z) + h
        const p = 3 * ((f & (G - 1)) + G * (g & (G - 1)))
        const d = (f + points[p] - x) ** 2 + (g + points[p + 1] - z) ** 2
        if (d < d0) {
          d1 = d0
          d0 = d
          k = p
        } else if (d < d1) d1 = d
      }
    data[i * 4] = 255 * clamp(sqrt(d1) - sqrt(d0), 0, 1)
    data[i * 4 + 1] = 255 * clamp((q - 0.5) * 1.53 + 0.5, 0, 1)
    data[i * 4 + 2] = 255 * points[k + 2]
    data[i * 4 + 3] = 255 * clamp(0.87 * l + 0.13 * shade[i], 0, 1)
  }
  const t = (field = new T.DataTexture(data, N, N))
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.generateMipmaps = true
  t.magFilter = T.LinearFilter
  t.minFilter = T.LinearMipmapLinearFilter
  t.needsUpdate = true
  return t
}
