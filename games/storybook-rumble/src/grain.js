import { T } from './shapes.js'

import { random } from './sim.js'

let atlas

export function grain() {
  if (atlas) {
    return atlas
  }
  const bytes = new Uint8Array(262144),
    rng = random(431)
  const smooth = (f) => f * f * (3 - 2 * f)
  for (let channel = 0; channel < 3; channel++) {
    const samples = new Float32Array(65536)
    for (const [period, weight] of [
      [32, 0.26],
      [64, 0.25],
      [128, 0.22],
      [256, 0.27],
    ]) {
      const values = Float32Array.from(
        {
          length: period * period,
        },
        () => rng() - 0.5,
      )
      const at = (x, y) => values[(y % period) * period + (x % period)]
      for (let j = 0; j < 256; j++) {
        for (let i = 0; i < 256; i++) {
          const x = (i * period) / 256,
            y = (j * period) / 256,
            a = Math.floor(x),
            b = Math.floor(y)
          const fx = smooth(x - a),
            fy = smooth(y - b)
          const row = (k) => at(a, k) * (1 - fx) + at(a + 1, k) * fx
          samples[256 * j + i] += weight * (row(b) * (1 - fy) + row(b + 1) * fy)
        }
      }
    }
    for (let i = 0; i < samples.length; i++) {
      bytes[4 * i + channel] = Math.max(0, Math.min(255, 128 + 300 * samples[i]))
      bytes[4 * i + 3] = 255
    }
  }
  atlas = new T.DataTexture(bytes, 256, 256)
  atlas.wrapS = atlas.wrapT = T.RepeatWrapping
  atlas.generateMipmaps = !0
  atlas.magFilter = T.LinearFilter
  atlas.minFilter = T.LinearMipmapLinearFilter
  atlas.needsUpdate = !0
  return atlas
}
