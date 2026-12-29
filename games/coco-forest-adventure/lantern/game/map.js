// The original clearing is the hub. All coordinates and existing save indices stay fixed.
export const radius = 13.56
export const tent = { kind: 'tent', x: -2.26, z: -1.29 }
export const nearTent = (p) => Math.hypot(p.x - tent.x, p.z - tent.z) <= 2.02
export function district({ x, z }) {
  return Math.abs(z) > Math.abs(x) ? (z < 0 ? '北岭矿场' : '南坡果林') : x < 0 ? '西林菌谷' : '东岸浅滩'
}
const { sin, cos, hypot, abs, min, atan2 } = Math
const soften = (x) => ((x = Math.min(1, Math.max(0, x))), x * x * (3 - 2 * x))
export const creek = (x, z) => abs(x - 8.3 - 0.82 * sin(z * 0.78) - 0.6 * cos(0.41 * z))
export const landscape = {
  creek,
  height(x, z) {
    const r = hypot(x, z)
    const hill =
      0.19 * sin(0.66 * x - 0.31 * z) +
      0.17 * cos(0.86 * z) +
      0.061 * cos(1.4 * x + 1.53 * z) +
      0.026 * sin(x * 3 + z * 1.4)
    return (
      soften((r - 2.45) / 4) * hill +
      0.46 * soften((-z - 5) / 7) -
      0.18 * soften(1 - creek(x, z)) -
      0.045 * soften((r - 6) / 2) -
      1.85 * soften((r - radius) / 2.65)
    )
  },
  path(x, z, base) {
    const a = atan2(z, x),
      r = hypot(x, z)
    return min(
      base,
      abs(z - 0.97 * sin(x * 0.72) - 0.18 * x) - 0.43 + 0.15 * cos(2 * x),
      abs(r - 9.82 - 0.85 * sin(3 * a) - 0.52 * cos(5 * a)) - 0.41,
    )
  },
}
// Four regional pools with loose clustered spacing. Deterministic for saved dog jobs.
const regions = [
  [36, 36, 11, 11, 9, 14, 13, 46, 22, 45, 8, 12, 3, 22, 36, 10, 45, 11],
  [45, 45, 3, 18, 13, 45, 7, 3, 45, 18, 15, 45, 4, 7, 12, 45, 13, 18],
  [47, 10, 47, 12, 10, 6, 13, 3, 47, 4, 10, 45, 47, 12, 3, 6, 45, 15],
  [46, 20, 21, 46, 22, 16, 46, 21, 13, 46, 20, 22, 45, 46, 18, 21, 46, 14],
]
export const outskirts = []
let seed = 193831
const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
for (let sector = 0; sector < 4; sector++) {
  for (const id of regions[sector]) {
    for (let i = 0; i < 300; i++) {
      const angle = ((sector + rand() - 0.5) * Math.PI) / 2
      const r = 6.95 + 6.12 * rand(),
        x = +(r * cos(angle)).toFixed(3),
        z = +(r * sin(angle)).toFixed(3)
      if (landscape.path(x, z, 99) < 0.14 || (creek(x, z) < 0.4 && id !== 36)) continue
      if (outskirts.some(([k, X, Z]) => hypot(x - X, z - Z) < (id === 45 || k === 45 ? 1.45 : 0.94))) continue
      outskirts.push([id, x, z])
      break
    }
  }
}
export function expandSave(state, fresh) {
  if (state.version !== 1 || ![46, fresh.nodes.length].includes(state.nodes?.length)) return false
  if (!state.nodes.every((v, i) => v.i === i && fresh.nodes[i].id === v.id)) return false
  state.nodes.push(...fresh.nodes.slice(state.nodes.length))
  return true
}
