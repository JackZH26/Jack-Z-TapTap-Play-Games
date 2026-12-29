import * as T from 'three'
// Fog, sky, moon, backlight strength, floor type, moisture, torch colour, weather.
export const palettes = [
  null,
  [0x1b2a39, 0xc6d7ec, 0xb4d6ff, 2.35, 1, 0.94, 0xff9039, 'rain'],
  [0x271b22, 0xe9cdbe, 0xffcf8e, 1.96, 2, 0.11, 0xff872c, 'ash'],
  [0x171d33, 0x96b7fa, 0xdfecff, 2.15, 2, 0.31, 0xffb460, 'dust'],
  [0x282235, 0xcecced, 0xffebbd, 2.46, 2, 0.46, 0xffae47, 'dust'],
  [0x142e34, 0x9acfd1, 0xbde7d6, 2.07, 3, 0.99, 0xff9145, 'rain'],
  [0x281d28, 0xffd6b0, 0xffb565, 1.82, 1, 0.18, 0xff972f, 'ash'],
  [0x1a2a3f, 0xa4cafd, 0xd6f6ff, 2.6, 1, 0.43, 0x60deff, 'snow'],
  [0x1e3349, 0xbcd8ff, 0xe8feff, 2.87, 2, 0.42, 0x84eeff, 'snow'],
  [0x173237, 0xa3dacb, 0xccfaff, 1.84, 3, 1, 0x57ffe0, 'mist'],
  [0x31252a, 0xd6bfa1, 0xffce86, 2.17, 2, 0.08, 0xffa352, 'dust'],
  [0x2d1b21, 0xcabdba, 0xffbb7a, 2.28, 1, 0.32, 0xff9239, 'dust'],
  [0x331918, 0xffba88, 0xffab5c, 2.18, 4, 0.1, 0xff5520, 'fire'],
  [0x132b33, 0xa3d2d0, 0x97fbff, 2.24, 3, 1, 0x47ffbc, 'mist'],
  [0x351d20, 0xfcbf9e, 0xffcf99, 1.94, 1, 0.13, 0xff7926, 'ash'],
  [0x2d1b21, 0xdba498, 0xffa375, 2.14, 4, 0.12, 0xff4219, 'fire'],
  [0x161b30, 0x8faaff, 0xacc6ff, 2.54, 4, 0.249, 0xff4414, 'fire'],
]

export function illumination(r, sources) {
  const N = 160,
    data = new Uint8Array(N * N * 4)
  const w = r.w + 1,
    h = r.h + 1
  for (const o of sources) o.c = new T.Color(o.color)
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const x = ((i / (N - 1)) * 2 - 1) * w,
        z = ((j / (N - 1)) * 2 - 1) * h
      let R = 0,
        G = 0,
        B = 0,
        A = 1 - 0.56 * Math.exp(-Math.max(0, Math.min(r.w - Math.abs(x), r.h - Math.abs(z))) * 1.4)
      for (const o of r.solids) {
        const d = Math.hypot(o.x - x, o.z - z) - o.r
        A *= 1 - 0.68 * Math.exp(-Math.max(0, d) * 1.7)
      }
      for (const l of sources) {
        const d = ((l.x - x) ** 2 + (l.z - z) ** 2) / l.radius ** 2,
          q = l.gain / ((1 + d) * (1 + d))
        R += l.c.r * q
        G += l.c.g * q
        B += l.c.b * q
      }
      const k = (j * N + i) * 4
      data[k] = Math.min(255, R * 128)
      data[k + 1] = Math.min(255, G * 128)
      data[k + 2] = Math.min(255, B * 128)
      data[k + 3] = A * 255
    }
  return data
}
