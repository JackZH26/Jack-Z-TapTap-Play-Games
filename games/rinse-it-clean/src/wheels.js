import * as T from 'three'
const { sin, cos, PI } = Math
const TAU = PI * 2
export function runningGear(
  c,
  { patch, box, cyl, part, line, alloy, glass, black, trim, tyre, gold, rubber },
  za,
  arch,
) {
  const { id, family: f, R: r, rim } = c,
    w = c.W / 2,
    kind = rim[0],
    count = Number(rim.slice(1))
  const extreme = [2, 11, 16, 19, 37, 41, 43, 51].includes(id)
  const classic = [3, 12, 13, 39].includes(id),
    low = extreme || [5, 7, 9, 18, 24, 25, 36, 42, 49].includes(id)
  const profile = extreme ? 0.754 : classic ? 0.601 : low ? 0.7 : 0.677
  const D = extreme ? 0.281 : classic ? 0.194 : 0.235,
    b = r * profile
  const colour = [2, 3, 4, 7, 10, 19, 20, 24, 25, 26, 39, 44, 48, 51].includes(id) ? '#373942' : alloy
  const machined = id === 7 ? '#b28e64' : id === 51 ? gold : id === 12 ? '#f3f3ed' : alloy
  for (let d of [-1, 1])
    for (let z of za) {
      const side = w - 0.025
      const disc = (col, x, R, dep = 0.012, n = 48) => cyl(col, d * (side + x), r, z, R, dep, 0, PI / 2, n)
      const ring = (col, x, R, t, n = 44) =>
        part(new T.TorusGeometry(R, t, 5, n), col, d * (side + x), r, z, 0, PI / 2)
      // Rounded tyre shoulder, longitudinal tread channels, raised sidewall bead.
      disc(rubber, -D - 0.009, arch, 0.044)
      disc(tyre, -D / 2, r - 0.018, D - 0.019, 60)
      ring(tyre, -0.042, r - 0.041, 0.041, 58)
      ring(tyre, -D + 0.043, r - 0.041, 0.041, 58)
      disc(tyre, -D * 0.5, r, D - 0.078, 64)
      for (let n = 1; n <= 3; n++) ring(rubber, -0.038 - (n * (D - 0.076)) / 4, r, 0.0027, 48)
      ring('#24262c', -0.008, b + 0.019, 0.0034)
      ring('#303238', -0.009, r - 0.073, 0.0016)
      disc(black, -0.007, b + 0.009)
      ring(machined, 0.001, b, 0.0061, 64)
      ring(trim, 0.003, b * 0.947, 0.0071)
      disc('#4d5358', 0.001, b * 0.784, 0.01)
      ring('#777b7e', 0.006, b * 0.668, 0.0017, 36)
      ring(trim, 0.007, b * 0.465, 0.0019, 36)
      box(
        extreme || id === 5 ? '#c11f18' : '#353d42',
        d * (side + 0.01),
        r + 0.012,
        z + 0.591 * b,
        0.024,
        b * 0.728,
        b * 0.231,
        0.011,
        0.113,
      )
      // Sweep curved blades in the wheel plane. Two different finishes on each spoke
      // keep the machined perimeter readable as the camera moves around the wheel.
      function blade(k, offset, span, bend, col, lift, taper = 1) {
        const step = TAU / count
        patch(col, 3, 6, (u, v) => {
          const t =
            step * (k + offset + (u - 0.5) * span * (1 + 0.35 * (1 - v)) * (1 - v + v * taper) + bend * v * v)
          const radius = b * (0.221 + 0.758 * v)
          const x = 0.019 + lift + 0.009 * sin(PI * v) - 0.01 * v ** 4 + 0.002 * sin(PI * u)
          return [d * (side + x), r + cos(t) * radius, z + sin(t) * radius]
        })
      }
      for (let j = 0; j < count; j++) {
        if (id === 3 || id === 12 || id === 13) {
          blade(j, 0, 0.75, 0.07, trim, 0.006, 1.19)
          blade(
            j,
            -0.033,
            id === 3 ? 0.186 : 0.46,
            0.071,
            id === 12 ? machined : colour,
            0.009,
            id === 3 ? 1.1 : 1.37,
          )
          if (id !== 12) blade(j, -0.105, 0.062, 0.058, machined, 0.012, 1.11)
        } else if (kind === 'Y') {
          for (let s of [-1, 1]) {
            blade(j, 0.052 * s, 0.121, 0.162 * s, colour, 0.002, 0.82)
            blade(j, 0.032 * s, 0.037, 0.164 * s, machined, 0.004, 0.78)
          }
        } else if (kind === 'V') {
          blade(j, 0, 0.343, 0.04, colour, 0.002, 0.66)
          blade(j, 0.05, 0.123, 0.04, machined, 0.004, 0.46)
        } else if (kind === 'A') {
          blade(j, 0, 0.67, 0.192, trim, 0.001, 0.779)
          blade(j, -0.081, 0.343, 0.176, machined, 0.004, 0.81)
          blade(j, 0.219, 0.076, 0.092, colour, 0.005, 0.61)
        } else {
          blade(j, 0, 0.675, 0.086, colour, 0.006, 1.07)
          blade(j, -0.2, 0.196, 0.032, machined, 0.009, 0.93)
        }
      }
      disc(trim, 0.022, b * 0.264, 0.025, 32)
      ring(colour, 0.036, b * 0.234, 0.0045, 32)
      for (let j = 0; j < 5; j++)
        cyl(
          black,
          d * (side + 0.038),
          r + b * 0.194 * cos((j * TAU) / 5),
          z + b * 0.194 * sin((j * TAU) / 5),
          0.0077,
          0.006,
          0,
          PI / 2,
          8,
        )
      disc(colour, 0.036, b * 0.129, 0.015, 24)
      disc(extreme ? '#eaaa26' : '#202631', 0.045, b * 0.085, 0.006, 20)
    }
}
