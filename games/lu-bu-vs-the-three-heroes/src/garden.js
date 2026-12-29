import { V, tau, rng } from './workshop.js'
const flake = 0xecf2f3
const crust = [0xe3ebef, 0xd9e6ec, 0xfff7e8, 0xf4f4f5]
function pick(a) {
  return a[Math.floor(rng() * a.length)]
}
export function garden(w) {
  const { beam, round, box, local } = w
  const barks = [0x3e241c, 0x693626, 0x472419, 0x492d26, 0x58301d]
  const snow = () => pick(crust)
  // Snow rests on the upper face of each fork in world space.
  function wood(a, b, r) {
    const small = r < 0.07
    const dir = V().subVectors(b, a).normalize()
    beam(pick(barks), a, b, r, small ? 'twig' : 'stem')
    const tilt = Math.sqrt(1 - dir.y * dir.y)
    if (tilt > 0.24) {
      const n = V(0, 1, 0).addScaledVector(dir, -dir.y).normalize()
      const thickness = (r * 0.43 + 0.038) * Math.min(1, tilt * 1.75)
      beam(
        snow(),
        a.clone().addScaledVector(n, r),
        b.clone().addScaledVector(n, r * 0.76),
        thickness,
        small ? 'twig' : 'stem',
      )
    }
    if (!small) round(pick(barks), a.x, a.y, a.z, r * 1.11, r * 1.14, r * 1.11, 'blob')
  }
  function shoot(a, v, len, r, level) {
    let p = a
    const chunks = level > 3 ? 3 : 2
    for (let j = 0; j < chunks; j++) {
      const n = v
        .clone()
        .add(V(rng(-0.27, 0.27), rng(-0.2, 0.21), rng(-0.27, 0.27)))
        .normalize()
      const b = p.clone().addScaledVector(n, len / chunks)
      wood(p, b, r * (1 - (0.24 * j) / chunks))
      if (level < 3 && rng() < 0.88) {
        const s = rng(0.065, 0.185)
        round(snow(), p.x, p.y + 0.046, p.z, s, s * 0.62, s * 0.87, 'blob')
      }
      p = b
    }
    if (level > 0) {
      const ang = rng(0, tau)
      for (let i = 0; i < 2; i++) {
        const q = ang + Math.PI * i
        const t = V(Math.cos(q), rng(-0.37, 0.49), Math.sin(q))
        const next = v.clone().addScaledVector(t, rng(0.41, 0.86)).normalize()
        if (next.y < -0.18) next.y += 0.31
        shoot(p, next, len * rng(0.6, 0.78), r * rng(0.57, 0.72), level - 1)
      }
    } else {
      for (let j = 0; j < 3; j++) {
        const tip = p.clone().add(V(rng(-0.22, 0.22), rng(0.055, 0.34), rng(-0.22, 0.22)))
        beam(0xb7a997, p, tip, 0.02, 'twig')
        round(snow(), tip.x, tip.y, tip.z, 0.094, 0.053, 0.086, 'blob')
      }
    }
  }
  function plum(level) {
    if (w.mobile) level -= 1
    if (w.economy) level = Math.max(1, level - 2)
    let p = V(0, -0.13, 0)
    const trunk = [
      [-0.12, 1.96, 0],
      [0.27, 3.63, -0.18],
      [0.04, 5.62, -0.28],
      [-0.64, 7.26, -0.7],
      [-0.52, 8.77, -0.37],
    ]
    trunk.forEach((point, i) => {
      const end = V(...point)
      wood(p, end, 0.56 - 0.086 * i)
      p = end
      if (i === 0) return
      for (let j = 0; j < 3; j++) {
        const a = tau * (i * 0.275 + j / 3)
        const d = V(Math.cos(a), rng(0.04, 0.45) + (i - 1) * 0.22, Math.sin(a)).normalize()
        shoot(p, d, rng(2.5, 3.43) * (1 - i * 0.061), 0.27 - i * 0.034, level)
      }
    })
    for (let i = 0; i < 6; i++) {
      const x = rng(-0.6, 0.6),
        z = rng(-0.6, 0.6)
      round(snow(), x, 0.06, z, rng(0.43, 1.11), rng(0.13, 0.32), rng(0.4, 1), 'blob')
    }
  }
  function pine(sparse) {
    beam(0x483028, V(0, 0, 0), V(0.19, 7.6, 0.14), 0.2, 'stem')
    const n = sparse ? 13 : 20
    for (let i = 0; i < n; i++) {
      const h = i / n
      const a = i * 2.4
      const l = (2.1 - 1.52 * h) * rng(0.69, 1.2)
      const x = Math.cos(a) * l,
        z = Math.sin(a) * l,
        y = 1.44 + h * 6.67
      beam(0x302321, V(0, y - 0.85, 0), V(x, y, z), 0.086, 'twig')
      for (let j = 0; j < (sparse ? 2 : 5); j++) {
        const r = (1.3 - h * 0.66) * rng(0.68, 1.1)
        const X = x + rng(-0.61, 0.61) * r,
          Z = z + rng(-0.56, 0.56) * r,
          Y = y + rng(-0.29, 0.3)
        round(pick([0x172a23, 0x22362c, 0x293e32]), X, Y, Z, r, r * 0.45, r * 0.96, 'crown')
        round(snow(), X, Y + r * 0.235, Z, r * 0.981, r * 0.344, r * 0.95, 'crown')
        if (!sparse)
          for (let k = 0; k < 7; k++) {
            const t = (tau * k) / 7
            round(
              flake,
              X + r * 0.92 * Math.cos(t),
              Y + r * 0.19,
              Z + r * 0.92 * Math.sin(t),
              0.31 * r,
              r * 0.163,
              r * 0.32,
              'blob',
            )
          }
      }
    }
  }

  for (const s of [-1, 1]) {
    local(15 * s, 0, -28 + 0.6 * s, s, 0.92, () => plum(4))
    local(-17 * s, 0, 28 + s * 2, s * 3, 0.88, () => plum(4))
    for (const z of [-15, 16]) local(30 * s, 0, z, s, 1.01, () => plum(3))
    for (let i = 0; i < 16; i += w.economy ? 4 : w.mobile ? 2 : 1) {
      const a = (i / 16) * Math.PI
      local(s * Math.cos(a) * 40, 0, s * Math.sin(a) * 40, s, rng(0.8, 1.4), () => pine(true))
    }
  }
  box(0xe5edf5, 0, -0.2, 0, 192, 0.4, 192)
}
