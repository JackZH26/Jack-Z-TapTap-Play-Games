import * as T from 'three'
// Registered to the floor, not the camera. RG stores rapidly decaying heat and
// longer-lived scorched ash in the same UV space, including the sides of a crack.
export function embersOnStone(sizeX, sizeZ) {
  const N = 160,
    src = new Uint8Array(N * N * 2),
    marks = new Float32Array(N * N),
    soot = new Float32Array(N * N)
  const map = new T.DataTexture(src, N, N, T.RGFormat)
  map.minFilter = map.magFilter = T.LinearFilter
  map.needsUpdate = true
  let last = 0,
    end = 0,
    stamp = -1,
    index = 0
  const swells = new Float32Array(12)
  function shake(x, z, t, force) {
    const i = 4 * (index++ % 3)
    swells[i] = x
    swells[i + 1] = z
    swells[i + 2] = t
    swells[i + 3] = force
  }
  function print(x, z, r, h = 1) {
    const dx = N / (2 * sizeX),
      dz = N / (2 * sizeZ)
    const a = (x + sizeX) * dx - 0.5,
      c = (z + sizeZ) * dz - 0.5
    const R = Math.max(1.41, r * dx),
      S = Math.max(1.41, r * dz)
    for (let j = Math.max(0, Math.floor(c - S)); j <= Math.min(N - 1, c + S); j++)
      for (let i = Math.max(0, Math.floor(a - R)); i <= Math.min(N - 1, a + R); i++) {
        const L = 1 - ((i - a) / R) ** 2 - ((j - c) / S) ** 2
        const idx = i + j * N
        if (L > 0) {
          marks[idx] = Math.max(marks[idx], h * L)
          soot[idx] = Math.max(soot[idx], Math.min(1, h * 0.86) * L * (2 - L))
        }
      }
    end = last + 28
  }
  function tick(clock) {
    if (clock < last) {
      marks.fill(0)
      soot.fill(0)
      swells.fill(0)
      src.fill(0)
      end = stamp = -1
      map.needsUpdate = true
    }
    const dt = clock - last
    if (dt < 0.022 && dt >= 0) return
    last = clock
    if (clock > end && stamp < 0) return
    const d = Math.exp(-1.1 * Math.max(dt, 0))
    const decay = Math.exp(-0.24 * Math.max(dt, 0))
    for (let i = 0; i < marks.length; i++) {
      src[2 * i] = Math.min(255, Math.round(255 * (marks[i] *= d)))
      src[2 * i + 1] = Math.round(255 * (soot[i] *= decay))
    }
    stamp = clock > end ? -1 : clock
    map.needsUpdate = true
  }
  // Sample the extended source in world space. Lighting and the heat stain
  // have different lifetimes: a chain lifted off the floor still casts light.
  const glints = new Float32Array(8 * 4)
  function shine(b, links, gain, time, quality) {
    glints.fill(0)
    if (!b || gain <= 0) return
    const emit = (i, x, y, z, power) => {
      glints[i * 4] = x
      glints[i * 4 + 1] = Math.max(0.24, y)
      glints[i * 4 + 2] = z
      glints[i * 4 + 3] = power
    }
    const sampled = quality < 1 ? 2 : quality === 1 ? 4 : 6
    const flicker = 0.947 + 0.075 * Math.sin(time * 17.8) + 0.048 * Math.sin(time * 7.1)
    const force = gain * flicker
    emit(0, b.x, (b.elevation || 0) + 1.91, b.z, 0.935 * force)
    const ball = links.at(-1)
    emit(1, ball.x, ball.y + 0.41, ball.z, 1.163 * force)
    for (let j = 0; j < sampled; j++) {
      const p = links[Math.floor(((j + 0.44) * (links.length - 1)) / sampled)]
      emit(j + 2, p.x, p.y + 0.367, p.z, (0.285 * force * 6) / sampled)
    }
  }
  return { map, tick, print, shine, glints, swells, shake }
}
