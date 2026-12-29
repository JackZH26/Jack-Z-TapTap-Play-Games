const basins = [
  [1058, -0.9, 12.6, 4.55, 0.106, 1.12, 9, 2.5],
  [1111, 1.5, 10, 4.02, -0.133, 0.93, -7, -1.3],
  [1165, -1.2, 15.5, 4.79, 0.086, 1.06, 7, 2.8],
  [1212, 1.77, 9.7, 3.96, 0.203, 1.24, 9, -0.47],
  [1271, -0.25, 15.8, 4.3, -0.194, 1.09, -6, 3.6],
  [1327, -1.14, 11.7, 4.55, 0.128, 1.12, -7, 2.3],
  [1376, 1.02, 12.8, 4.32, -0.077, 1.3, 7, -2.07],
  [1434, -0.52, 12.7, 3.8, 0.154, 0.98, 6, 3.62],
  [1481, 0.55, 9.55, 4.02, -0.177, 1.16, -7, -2.57],
]

const { abs, min, max, sin, floor } = Math

const w = 128,
  h = 2048

const values = new Uint8Array(w * h)

const clamp = (x, m) => min(m, max(0, x))

!(function bake() {
  for (let j = 0; j < h; j++) {
    const s = 1024 + (480 * (j + 0.5)) / h
    const [center, offset, length, width, skew, depth, dz, dx] = basins[clamp(Math.round((s - 1060) / 53), 8)]
    const z = s - center,
      axis = offset + z * skew + 0.51 * sin(0.42 * s) + 0.27 * sin(0.94 * s)
    const ruts = [-1, 0, 1].map((k) => 3.35 * k - 0.64 * sin(0.059 * s + k))
    for (let i = 0; i < w; i++) {
      const x = (12 * (i + 0.5)) / w - 6
      const edge =
        0.115 * sin(2 * x + 0.91 * s) +
        0.08 * sin(4.53 * x - 1.05 * s) +
        0.064 * sin(6.98 * x + 2.45 * s) +
        0.053 * sin(12.3 * x + 3.47 * s)
      const body = (1 - ((x - axis) / width) ** 2 - (z / length) ** 2) * depth
      const spur = 0.68 * (1 - ((x - dx + 0.36 * sin(0.79 * s)) / 2.24) ** 2 - ((z - dz) / 6.4) ** 2)
      let rut = 0
      for (const k of ruts) {
        rut = max(rut, 1 - 2.25 * abs(abs(x - k) - 1.02))
      }
      const channel = 0.33 * rut - 0.42 + 0.133 * sin(0.35 * s + 0.6 * x) + 0.133 * sin(0.71 * s - 1.42 * x)
      const bed = max(body, spur) + edge + 0.134 * rut
      const level = min(
        5.67 - abs(x) + edge,
        0.33 * (s - 1035),
        0.33 * (1498 - s),
        max(bed, channel + 0.37 * edge),
      )
      values[j * w + i] = Math.round(clamp(128 + 127 * level, 255))
    }
  }
})()

export const depthMap = {
  w,
  h,
  values,
}

export function pool(s, x) {
  if (s <= 1024 || s >= 1504 || abs(x) >= 6) {
    return 0
  }
  const u = clamp(((x + 6) * w) / 12 - 0.5, 126.999),
    v = clamp(((s - 1024) * h) / 480 - 0.5, h - 1.001)
  const i = floor(v) * w + floor(u),
    a = u - floor(u),
    b = v - floor(v)
  const z =
    (values[i] * (1 - a) + values[i + 1] * a) * (1 - b) + (values[i + w] * (1 - a) + values[i + w + 1] * a) * b
  return clamp((z - 128) / 72, 1)
}
