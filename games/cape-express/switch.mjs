import { blend, CROSSING, switchAt } from './route.mjs'

export function paintSwitch(order, nose, quad) {
  const { q, from, phase, crash } = order
  const at = switchAt(q, order)
  const lane = (d) => from + q.dir * blend((d - at) / CROSSING)
  const turned = 'turned' === phase
  for (let d = at; d < at + CROSSING; d += 1.5) {
    const a = lane(d),
      b = lane(d + 1.5)
    for (const sign of [-1, 1]) {
      const off = 0.175 * sign
      quad(
        d,
        a + off - 0.029,
        a + off + 0.029,
        d + 1.5,
        b + off - 0.029,
        b + off + 0.029,
        turned ? 0x54ffd6 : 0xffd79c,
        1,
        0.256,
      )
    }
  }
  if (crash || turned || 'missed' === phase) {
    return
  }
  const lo = q.open + nose,
    hi = q.close + nose
  const active = 'open' === phase
  const strip = (a, b, left, right, color, alpha, height) =>
    quad(a, from + left, from + right, b, from + left, from + right, color, alpha, height)
  for (let d = lo; d < hi; d += 2) {
    const end = Math.min(hi, d + 2)
    strip(d, end, -0.43, 0.43, 0x00e97e, active ? 0.59 : 0.4, 0.3)
    for (const edge of [-0.4, 0.4]) {
      strip(d, end, edge - 0.035, edge + 0.035, active ? 0xbcfff1 : 0x40ff9c, 1, 0.32)
    }
  }
  for (const d of [lo, hi - 0.72]) {
    strip(d, d + 0.72, -0.44, 0.44, 0xc9ffe4, 1, 0.34)
  }
  for (let d = lo + 4; d < hi - 2; d += 6) {
    for (const sign of [-1, 1]) {
      const tip = from + 0.22 * q.dir,
        tail = from - 0.18 * q.dir
      quad(
        d,
        tip - 0.065,
        tip + 0.065,
        d + 1.8 * sign,
        tail - 0.065,
        tail + 0.065,
        0xf0fff1,
        active ? 1 : 0.83,
        0.36,
      )
    }
  }
}
