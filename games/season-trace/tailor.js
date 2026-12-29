import * as T from './vendor/three.module.js'

export function silhouette() {
  const g = new T.BufferGeometry(),
    data = {
      position: [],
      normal: [],
      joints: [],
      weights: [],
      pigment: [],
    },
    index = []
  function piece(j, start, end, r, d, color) {
    const a = new T.Vector3(...start),
      b = new T.Vector3(...end)
    const geo = new T.SphereGeometry(1, 9, 7)
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize())
    geo.scale(r, 0.625 * a.distanceTo(b), d).applyQuaternion(q)
    geo.translate(...a.lerp(b, 0.5).toArray())
    const n = data.position.length / 3
    for (const i of geo.index.array) {
      index.push(n + i)
    }
    for (const name of ['normal', 'position']) {
      data[name].push(...geo.attributes[name].array)
    }
    for (let i = 0; i < geo.attributes.position.count; i++) {
      data.joints.push(j, 0, 0, 0)
      data.weights.push(1, 0, 0, 0)
      data.pigment.push(...color)
    }
    geo.dispose()
  }
  const blue = [0.18, 0.25, 0.35],
    skin = [0.78, 0.52, 0.38],
    black = [0.096, 0.124, 0.17]
  piece(1, [0, 0.5, 0], [0, 0.794, 0], 0.116, 0.083, blue)
  piece(0, [0, 0.418, 0], [0, 0.55, 0], 0.108, 0.084, blue)
  piece(2, [0, 0.827, 0], [0, 0.964, 0.005], 0.056, 0.062, skin)
  piece(2, [0, 0.913, -0.012], [0, 0.99, -0.014], 0.06, 0.072, black)
  for (const s of [-1, 1]) {
    const j = s < 0 ? 3 : 9
    const p = [
      [0.091, 0.79, -0.02],
      [0.14, 0.63, -0.039],
      [0.17, 0.488, 0],
      [0.18, 0.427, 0.02],
      [0.058, 0.49, -0.009],
      [0.078, 0.274, 0.004],
      [0.102, 0.076, -0.019],
      [0.102, 0.042, 0.082],
    ]
    const at = (i) => [s * p[i][0], p[i][1], p[i][2]]
    for (const [i, r, shade] of [
      [0, 0.047, blue],
      [1, 0.036, blue],
      [2, 0.022, skin],
      [4, 0.059, blue],
      [5, 0.046, blue],
      [6, 0.04, black],
    ]) {
      piece(j + (i > 3 ? i - 1 : i), at(i), at(i + 1), r, r, shade)
    }
  }
  for (const [k, arr] of Object.entries(data)) {
    g.setAttribute(k, new T.Float32BufferAttribute(arr, ['joints', 'weights'].includes(k) ? 4 : 3))
  }
  return g.setIndex(index)
}

export async function garment(detail) {
  let bytes
  if (detail) {
    bytes = await fetch('./packs/nature/hiker.bin').then((res) => {
      if (!res.ok) {
        throw Error('mesh')
      }
      return res.arrayBuffer()
    })
  } else {
    const res = await fetch('./nature/trek.bin')
    if (!res.ok) {
      throw Error('mesh')
    }
    bytes = await res.arrayBuffer()
  }
  const [v, n] = new Uint32Array(bytes, 0, 2)
  if (!v || v > 65535 || 8 + (detail ? 21 : 20) * v + 2 * n !== bytes.byteLength) {
    throw Error('geometry')
  }
  let start = 8
  const g = new T.BufferGeometry()
  function attribute(name, Type, size, normalized = !0) {
    const a = new Type(bytes, start, v * size)
    g.setAttribute(name, new T.BufferAttribute(a, size, normalized))
    start += a.byteLength
  }
  attribute('position', Int16Array, 3)
  detail && attribute('uv', Uint16Array, 2)
  g.setIndex(new T.BufferAttribute(new Uint16Array(bytes, start, n), 1))
  start += 2 * n
  attribute('normal', Int8Array, 3)
  attribute('joints', Uint8Array, 4, !1)
  attribute('weights', Uint8Array, 4)
  detail || attribute('pigment', Uint8Array, 3)
  return g
}

export async function fabric(name) {
  const img = new Image()
  img.src = './packs/nature/hiker-' + name + '.webp'
  await img.decode()
  const texture = new T.Texture(img)
  texture.flipY = !1
  texture.needsUpdate = !0
  return texture
}
