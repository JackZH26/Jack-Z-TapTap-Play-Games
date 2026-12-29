export function rgb(hex) {
  return [(hex >> 16) / 255, ((hex >> 8) & 255) / 255, (255 & hex) / 255]
}

export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]

export const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s]

export const sub = (a, b) => add(a, mul(b, -1))

export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]

export const norm = (a) => mul(a, 1 / (Math.hypot(...a) || 1))

export const mix = (a, b, t) => add(a, mul(sub(b, a), t))

export const up = [0, 1, 0],
  right = [1, 0, 0],
  back = [0, 0, -1]

export const STRIDE = 12

export class Mesh {
  constructor() {
    this.storage = new Float32Array(4096)
    this.used = 0
  }
  get data() {
    return this.storage.subarray(0, this.used)
  }
  clear() {
    this.used = 0
    return this
  }
  vertex(p, n, c, m = 0, u = 0, v = 0) {
    let a = this.storage
    const i = this.used
    if (i + 12 > a.length) {
      this.storage = new Float32Array(2 * a.length)
      this.storage.set(a)
      a = this.storage
    }
    a[i] = p[0]
    a[i + 1] = p[1]
    a[i + 2] = p[2]
    a[i + 3] = n[0]
    a[i + 4] = n[1]
    a[i + 5] = n[2]
    a[i + 6] = c[0]
    a[i + 7] = c[1]
    a[i + 8] = c[2]
    a[i + 9] = u
    a[i + 10] = v
    a[i + 11] = m
    this.used += 12
  }
  quad(a, b, c, d, color, m = 0, n, uv = [0, 0, 1, 1]) {
    n = n || norm(cross(sub(b, a), sub(c, a)))
    const [x, y, w, h] = uv
    this.vertex(a, n, color, m, x, y)
    this.vertex(b, n, color, m, w, y)
    this.vertex(c, n, color, m, w, h)
    this.vertex(c, n, color, m, w, h)
    this.vertex(d, n, color, m, x, h)
    this.vertex(a, n, color, m, x, y)
  }
  beam(a, b, w, h, color, m = 0, axis = up) {
    const f = norm(sub(b, a))
    const r = norm(cross(f, Math.abs(f[1]) > 0.98 && axis === up ? right : axis)),
      t = cross(r, f)
    const x = mul(r, 0.5 * w),
      y = mul(t, 0.5 * h)
    const p = [add(x, y), sub(y, x), mul(add(x, y), -1), sub(x, y)]
    const n = [t, mul(r, -1), mul(t, -1), r]
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      this.quad(add(a, p[i]), add(a, p[j]), add(b, p[j]), add(b, p[i]), color, m, n[i])
    }
    for (const o of [a, b]) {
      this.quad(...p.map((v) => add(o, v)), color, m, o === a ? mul(f, -1) : f)
    }
  }
  box(x, y, z, w, h, d, color, m = 0) {
    this.beam([x, y, z - d / 2], [x, y, z + d / 2], w, h, color, m)
  }
  panel(rows, color, m = 0) {
    const limit = rows.length - 1,
      width = rows[0].length - 1
    const normals = rows.map((row, i) =>
      row.map((_, j) =>
        norm(
          cross(
            sub(rows[Math.min(limit, i + 1)][j], rows[Math.max(0, i - 1)][j]),
            sub(row[Math.min(width, j + 1)], row[Math.max(0, j - 1)]),
          ),
        ),
      ),
    )
    const point = (i, j) => this.vertex(rows[i][j], normals[i][j], color, m, j / width, i / limit)
    for (let i = 0; i < limit; i++) {
      for (let j = 0; j < width; j++) {
        point(i, j)
        point(i + 1, j)
        point(i + 1, j + 1)
        point(i, j)
        point(i + 1, j + 1)
        point(i, j + 1)
      }
    }
  }
}
