import { T, group, shape, vec } from './art.js'

const paint = new T.MeshStandardMaterial({
  vertexColors: !0,
  roughness: 0.91,
})

export const wind = {
  value: 0,
}

export const animateCrowd = (time) => {
  wind.value = time
}

paint.onBeforeCompile = (shader) => {
  shader.uniforms.waveTime = wind
  shader.vertexShader = 'attribute float wave; uniform float waveTime;\n' + shader.vertexShader
  shader.vertexShader = shader.vertexShader.replace(
    '#include <begin_vertex>',
    '#include <begin_vertex>\n transformed.z += wave*sin(waveTime*5.0+position.x*1.7);',
  )
}

const models = new Map()

function model(parent, key, build, x, y, z, scale, angle) {
  if (!models.has(key)) {
    const parts = group(),
      positions = [],
      normals = [],
      colors = [],
      wave = []
    build(parts)
    parts.updateMatrixWorld(!0)
    parts.traverse((part) => {
      if (!part.isMesh) {
        return
      }
      const g = part.geometry,
        n = new T.Matrix3().getNormalMatrix(part.matrixWorld)
      const pos = g.attributes.position,
        norm = g.attributes.normal,
        v = vec()
      for (let i = 0; i < (g.index?.count ?? pos.count); i++) {
        const k = g.index ? g.index.getX(i) : i
        v.fromBufferAttribute(pos, k).applyMatrix4(part.matrixWorld)
        positions.push(v.x, v.y, v.z)
        wave.push(part.userData.wave ? 0.7 * Math.max(0, v.y - 1.02) : 0)
        v.fromBufferAttribute(norm, k).applyNormalMatrix(n)
        normals.push(v.x, v.y, v.z)
        const c = part.material.color
        colors.push(c.r, c.g, c.b)
      }
    })
    const geometry = new T.BufferGeometry()
    for (const [name, data] of [
      ['position', positions],
      ['normal', normals],
      ['color', colors],
    ]) {
      geometry.setAttribute(name, new T.Float32BufferAttribute(data, 3))
    }
    geometry.setAttribute('wave', new T.Float32BufferAttribute(wave, 1))
    models.set(key, geometry)
  }
  const mesh = new T.Mesh(models.get(key), paint)
  mesh.position.set(x, y, z)
  mesh.scale.setScalar(scale)
  mesh.rotation.y = angle
  parent.add(mesh)
}

function branch(p, a, b, radius, color) {
  const d = vec(...b).sub(vec(...a))
  const m = shape(p, 'tube', color, ...a, radius, d.length(), radius)
  m.position.addScaledVector(d, 0.5)
  m.quaternion.setFromUnitVectors(vec(0, 1, 0), d.normalize())
  return m
}

export function snowyFir(parent, size) {
  model(
    parent,
    'fir',
    (p) => {
      shape(p, 'tube', 7889992, 0, 0.69, 0, 0.1, 1.5, 0.1)
      for (let i = 0; i < 4; i++) {
        const r = 0.83 - 0.15 * i
        const branch = shape(p, 'cone', 3694161, 0, 0.84 + 0.39 * i, 0, r, 1.17, r)
        branch.rotation.y = 0.6 * i
        const cap = shape(p, 'cone', 14741489, 0, 1.02 + 0.39 * i, 0, 0.78 * r, 0.98, 0.78 * r)
        cap.rotation.y = 0.6 * i
        for (let j = 0; j < 5; j++) {
          const a = (2 * j * Math.PI) / 5 + 0.64 * i
          const bough = shape(
            p,
            'chip',
            j % 2 ? 14741489 : 0xc4dbea,
            Math.sin(a) * r * 0.47,
            0.7 + 0.39 * i,
            Math.cos(a) * r * 0.47,
            0.36 * r,
            0.15,
            0.51 * r,
          )
          bough.rotation.set(0.29, a, 0, 'YXZ')
        }
      }
    },
    0,
    0,
    0,
    size,
    0,
  )
}

const linen = 0xf4dfb3

export function refreshmentStand(parent, x, y, z, side, variant) {
  model(
    parent,
    'stand' + variant,
    (p) => {
      const accent = variant ? 4561292 : 14381127
      for (let j = 0; j < 12; j++) {
        shape(p, 'box', j % 2 ? 0x915836 : 0xa16a44, 0, -0.16, 0.285 * (j - 5.5), 1.95, 0.39, 0.276)
      }
      shape(p, 'box', linen, 0, 0.04, 0, 2, 0.12, 3.5)
      shape(p, 'box', 0x805239, 0.2, 0.5, -0.65, 0.87, 0.9, 1.38)
      for (let j = 0; j < 7; j++) {
        shape(p, 'box', j % 2 ? 0xb87e4f : 0xad7040, -0.245, 0.54, 0.2 * j - 1.25, 0.045, 0.8, 0.185)
      }
      shape(p, 'box', accent, -0.27, 0.8, -0.65, 0.023, 0.11, 1.4)
      shape(p, 'box', linen, 0.2, 0.98, -0.65, 1.02, 0.1, 1.5)
      for (let i = 0; i < 5; i++) {
        const z = 0.24 * i - 1.13
        shape(p, 'tube', i % 2 ? 0xff9f1c : 4561292, -0.07, 1.16, z, 0.075, 0.25, 0.075)
        shape(p, 'tube', linen, -0.07, 1.34, z, 0.038, 0.11, 0.038)
        shape(p, 'tube', linen, -0.07, 1.15, z, 0.076, 0.066, 0.076)
      }
      shape(p, 'tube', 7889992, 0.3, 1.23, -0.65, 0.043, 2.44, 0.043)
      for (let i = 0; i < 8; i++) {
        const m = shape(p, 'sector', i % 2 ? linen : accent, 0.3, 2.38, -0.65, 1.24, 0.49, 1.24)
        m.rotation.y = (i * Math.PI) / 4
        const a = ((i + 0.5) * Math.PI) / 4
        const flap = shape(
          p,
          'rock',
          i % 2 ? linen : accent,
          0.3 + 1.17 * Math.sin(a),
          2.12,
          1.17 * Math.cos(a) - 0.65,
          0.486,
          0.11,
          0.066,
        )
        flap.rotation.y = a
      }
      shape(p, 'rock', linen, 0.3, 2.65, -0.65, 0.075, 0.08, 0.075)
      for (let i = 0; i < 2; i++) {
        const px = 0.64 * i - 0.44,
          pz = 0.55 + 0.45 * i,
          coat = i ? 14381127 : 4561292,
          skin = i ? 0xab7758 : 0xd8a783
        for (const sign of [-1, 1]) {
          branch(p, [px + 0.12 * sign, 0.11, pz], [px + 0.09 * sign, 0.59, pz], 0.071, 3492178)
          const raised = 0 === i || 1 === sign
          const elbow = [px + 0.28 * sign, 0.86 + (raised ? 0.17 : -0.1), pz]
          const hand = [px + 0.34 * sign, raised ? 1.23 : 0.68, pz + 0.04]
          branch(p, [px + 0.13 * sign, 0.9, pz], elbow, 0.065, coat)
          branch(p, elbow, hand, 0.049, skin).userData.wave = raised
          shape(p, 'rock', skin, ...hand, 0.055, 0.072, 0.05).userData.wave = raised
        }
        shape(p, 'rock', coat, px, 0.77, pz, 0.19, 0.3, 0.14)
        shape(p, 'rock', skin, px, 1.16, pz, 0.13, 0.16, 0.13)
        shape(p, 'rock', 3492178, px, 1.27, pz, 0.133, 0.075, 0.14)
        shape(p, 'rock', i ? 0xee8d46 : linen, px - 0.043, 1.3, pz, 0.19, 0.057, 0.147)
        shape(p, 'box', 3492178, px - 0.12, 1.18, pz, 0.027, 0.045, 0.18)
        shape(p, 'box', linen, px - 0.166, 0.8, pz, 0.028, 0.21, 0.046)
      }
    },
    x,
    y,
    z,
    1,
    side < 0 ? Math.PI : 0,
  )
}
