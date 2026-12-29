import * as T from 'three'
import { Batch, brass, iron, TAU } from './geometry.js'
import { clamp, briarBanks as banks } from '../game/dungeon.js'

// Keep the copper collars still. Both rows of blades in a bank share one draw.

export function sockets(b) {
  for (const [a, z] of banks)
    for (let row = 0; row < 2; row++) {
      const d = a + (z - a) * (0.27 + 0.46 * row),
        n = Math.ceil((TAU * d) / 0.63)
      for (let j = 0; j < n; j++) {
        const theta = (TAU * (j + row * 0.5)) / n,
          x = d * Math.sin(theta),
          y = d * Math.cos(theta)
        b.cyl(x, 0.078, y, 0.22, 0.197, 0.067, 0x9d7b5c, 13, 8)
        b.cyl(x, 0.11, y, 0.156, 0.146, 0.028, 0x231d1c, 0, 8)
      }
    }
}
export function machinery(group) {
  const material = new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.65, roughness: 0.36 })
  const meshes = banks.map(([a, z], channel) => {
    const b = new Batch()
    for (let row = 0; row < 2; row++) {
      const d = a + (z - a) * (0.27 + 0.46 * row),
        n = Math.ceil((TAU * d) / 0.63)
      for (let j = 0; j < n; j++) {
        const theta = (TAU * (j + row * 0.5)) / n,
          x = d * Math.sin(theta),
          y = d * Math.cos(theta)
        const h = 0.97 + 0.35 * row + 0.19 * Math.cos(14.157 * j + channel)
        b.cyl(x, 0.31, y, 0.13, 0.113, 0.64, iron, 0, 7)
        b.cyl(x, 0.55, y, 0.152, 0.152, 0.069, brass, 13, 7)
        b.cyl(x, h * 0.5 + 0.286, y, 0.143, 0.001, h - 0.572, 0xb9b1ab, 13, 5)
        b.rock(x, h * 0.58, y, 0.101, 0.11, 0.186, 0xc13e0f, 0, 0, theta)
      }
    }
    const m = b.mesh(material, true)
    m.visible = false
    group.add(m)
    return m
  })
  return (s) => {
    for (const [i, m] of meshes.entries()) {
      const h = s.haz.find((x) => x.name === 'briar' && x.inner === banks[i][0])
      const warn = h ? clamp((h.age - h.len + 0.57) * 2.3, 0, 1) : 0
      const dt = s.clock - (s.blades?.[i] ?? -1)
      const height = dt < 0.61 ? Math.min(1, 0.16 + dt * 17, clamp((0.61 - dt) * 2.97, 0, 1)) : warn * 0.16
      m.visible = !s.won && height > 0
      m.scale.y = Math.max(0.001, height)
      m.position.y = 0.08
    }
  }
}
