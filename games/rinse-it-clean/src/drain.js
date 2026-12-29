import * as T from 'three'
const n = 112,
  pitch = 10 / n
const limit = (x) => Math.max(0, Math.min(n - 1, x | 0))
export function runoffMap() {
  const data = new Uint8Array(n * n * 4)
  const map = new T.DataTexture(data, n, n, T.RGBAFormat)
  map.magFilter = map.minFilter = T.LinearFilter
  map.needsUpdate = true
  const path = new Float32Array(n * n)
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      let x = i * pitch,
        z = j * pitch
      path[i + j * n] =
        0.47 +
        0.176 * Math.sin(x * 7 + Math.sin(4.1 * z)) +
        0.157 * Math.cos(8.3 * z + x * 0.731) +
        0.178 * Math.sin(18.6 * x + z * 12.5)
    }
  let delay = 0,
    flowing = 0,
    site = 0
  function reset(i) {
    data.fill(0)
    delay = 0
    flowing = 0
    site = i
    map.needsUpdate = true
  }
  function tick(point, foam, dt) {
    if (point) {
      const x = point.x / pitch + n * 0.5,
        z = point.z / pitch + n * 0.5
      const r = (0.52 + 0.187 * point.y) / pitch
      for (let y = limit(z - r - 1); y <= limit(z + r + 1); y++)
        for (let t = limit(x - r - 1); t <= limit(x + r + 1); t++) {
          const q = t + y * n,
            k = 4 * q,
            falloff = Math.max(0.0, 1 - ((t + 0.5 - x) ** 2 + (y + 0.5 - z) ** 2) / (r * r))
          if (!falloff) continue
          const d = Math.ceil(1827 * dt * falloff * (0.67 + path[q]))
          data[k] = Math.min(255, data[k] + d)
          data[k + 1] = Math.min(255, Math.max(0, data[k + 1] + (foam ? d : -d * 0.26)))
        }
      map.needsUpdate = true
      flowing = 4.2
    }
    if (flowing <= 0) return
    flowing -= dt
    delay += dt
    if (delay < 0.096) return
    delay = 0
    // Route runoff toward this bay's drain. Slight height variations split its lobes.
    const dest = site === 0 ? -1.947 : site === 1 ? -2.92 : site === 2 ? -2.29 : site === 3 ? 3.478 : 2.86
    for (let j = 2; j < n - 2; j++)
      for (let i = 2; i < n - 2; i++) {
        const q = i + j * n,
          k = q * 4,
          wet = data[k]
        if (wet < 8) continue
        const horiz = site !== 3
        const drive = Math.sign(dest - ((horiz ? i : j) - n * 0.5) * pitch)
        const to = k + drive * (horiz ? 4 : 4 * n),
          boundary = path[q] * 0.083
        let share = Math.min(wet * 0.106, Math.max(0, (wet - data[to]) * 0.174 + wet * boundary))
        let soap = Math.round((data[k + 1] / wet) * share)
        share = Math.round(share)
        data[to] = Math.min(255, data[to] + share)
        data[k] -= share
        data[to + 1] = Math.min(255, data[to + 1] + soap)
        data[k + 1] = Math.max(0, data[k + 1] - soap)
        for (const delta of [4, -4, 4 * n, -4 * n]) {
          const a = k + delta,
            b = data[a]
          if (b > data[k] - 14) continue
          const r = Math.floor((data[k] - b) * (0.036 + path[q + delta / 4] * 0.062))
          const f = Math.round((data[k + 1] * r) / Math.max(1, data[k]))
          data[a] += r
          data[k] -= r
          data[a + 1] = Math.min(255, data[a + 1] + f)
          data[k + 1] = Math.max(0, data[k + 1] - f)
        }
      }
    map.needsUpdate = true
  }
  return { map, reset, tick }
}
