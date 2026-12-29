import * as T from 'three'
import { V, C, U, group, object, pi, tau, cos, sin } from '../../grove/common.js'
import { stick, box, oval, line, red, ox, ember, gold, tea, up, knot, tassel, mesh, both } from './forms.js'
import { halo } from './hearth.js'

export function lantern(socket) {
  const lamp = group(socket, 'Moon fan')
  const brass = 0x643022
  stick(lamp, gold, [0, -0.028, 0], [0, 0.014, 0], 0.019)
  box(lamp, tea, 0, 0.018, 0, 0.126, 0.039, 0.073)
  for (let s of both) box(lamp, gold, s * 0.058, 0.018, 0, 0.014, 0.043, 0.078)
  const A = (i, r, z) => [sin((i - 2) * 0.338) * r, 0.063 + cos((i - 2) * 0.338) * r, z]
  for (let i = 0; i <= 4; i++) {
    for (let s of both) stick(lamp, brass, A(i, 0.012, 0.023 * s), A(i, 0.235, 0.023 * s), 0.0075, 0.006, 6)
    stick(lamp, gold, A(i, 0.239, -0.03), A(i, 0.239, 0.03), 0.013, 0.013, 8)
    if (i === 4) continue
    stick(lamp, ox, A(i, 0.234, 0), A(i + 1, 0.234, 0), 0.024, 0.024, 8)
    const p = []
    for (let z of [-0.021, 0.021])
      p.push(...A(i, 0.014, z), ...A(i, 0.23, z), ...A(i + 1, 0.23, z), ...A(i + 1, 0.014, z))
    const paper = new T.MeshBasicMaterial({ color: 0xffde83, side: T.DoubleSide, vertexColors: true })
    mesh(
      lamp,
      paper,
      p,
      [0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6, 0, 4, 5, 0, 5, 1, 3, 2, 6, 3, 6, 7],
      Array.from({ length: 8 }, (_, j) =>
        j % 4 === 1 || j % 4 === 2 ? [0.99, 0.41, 0.12] : [1, 1, 0.92],
      ).flat(),
    )
  }
  stick(lamp, gold, [0, 0.064, -0.036], [0, 0.064, 0.036], 0.035, 0.035, 14)
  stick(lamp, tea, [0, 0.064, 0.036], [0, 0.064, 0.042], 0.025)
  knot(lamp, 0, 0.054, 0.045, 0.65)
  const charm = tassel(lamp, 0, 0.054, 0.048, 0.59)
  const bulb = new T.PointLight(0xff963c, 1, 3, 1.72)
  bulb.position.set(-0.041, 0.168, 0.165)
  lamp.add(bulb)
  const glow = halo(lamp, V(0, 0.173, 0.043), 1.1, [1, 0.33, 0.045])
  return { lamp, charm, bulb, glow, socket }
}
// Each rib bounds one fluorescent silk gore. Its UVs remain sewn to the
// folding vertices, and the same emissive hem survives the GLB export.
function limeSilk() {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  const im = ctx.createImageData(128, 512)
  for (let y = 0; y < 512; y++)
    for (let x = 0; x < 128; x++) {
      const u = (x + 0.5) / 128,
        v = 1 - (y + 0.5) / 512,
        k = 4 * (y * 128 + x)
      const fold = Math.pow(sin(pi * u), 0.6)
      const slub = 0.027 * cos(1.9 * x) * sin(y * 1.5) + 0.017 * cos(0.47 * y + u)
      let g = 0.59 + 0.21 * fold + 0.081 * cos(6 * v) + slub
      const vein = 1 - T.MathUtils.smoothstep(Math.min(u, 1 - u), 0, 0.04)
      const band = Math.abs(v - 0.906 + 0.015 * sin(pi * u))
      if (band < 0.015) g *= 0.55
      if (band < 0.005) g = 1.03
      if (v > 0.965 || v < 0.05) g = 1.21
      g += 0.24 * vein
      im.data[k] = g * (165 + 30 * v)
      im.data[k + 1] = g * 255
      im.data[k + 2] = Math.max(6, (g - 0.63) * 153)
      im.data[k + 3] = 255
    }
  ctx.putImageData(im, 0, 0)
  const dye = new T.CanvasTexture(canvas)
  dye.colorSpace = T.SRGBColorSpace
  dye.name = 'Fluorescent citron silk'
  dye.anisotropy = 4
  return new T.MeshStandardMaterial({
    map: dye,
    emissiveMap: dye,
    side: T.DoubleSide,
    roughness: 0.78,
    color: 0x88946b,
    emissive: 0xe2ff8e,
    emissiveIntensity: 1.26,
    vertexColors: true,
  })
}
export function parasol(grip) {
  const umbrella = group(grip, 'Luminous citron parasol')
  const apex = 1.46,
    radius = 0.845,
    N = 20,
    M = 4
  stick(umbrella, 0xcc7833, [0, -0.078, 0], [0, apex + 0.029, 0], 0.018, 0.017, 12)
  stick(umbrella, tea, [0, -0.111, 0], [0, 0.092, 0], 0.026, 0.025, 12)
  for (let y of [-0.11, 0.091, 0.289, 0.568, 0.787, apex, apex + 0.032])
    stick(umbrella, gold, [0, y - 0.01, 0], [0, y + 0.01, 0], 0.024)
  knot(umbrella, 0, -0.144, 0, 0.54)
  const fringe = tassel(umbrella, 0, -0.143, 0, 0.9)
  const p = [],
    id = [],
    cl = [],
    fold = [],
    ribs = [],
    uv = []
  const paper = limeSilk()
  const tip = new T.MeshStandardMaterial({ color: 0xdfff7e, emissive: 0xdaff60, emissiveIntensity: 2.35 })
  const spill = new T.PointLight(0xd4ff6c, 0.45, 2.68, 1.42)
  umbrella.add(spill)
  for (let j = 0; j < N; j++) {
    const c = C(j % 2 ? 0xc2f948 : 0xedff92)
    const a = (tau * j) / N
    for (let i = 0; i <= M; i++) {
      const u = i / M,
        b = a + (u * tau) / N,
        f = Math.sin(u * pi)
      for (let h = 0; h <= 5; h++) {
        const v = h / 5,
          k = p.length / 3
        const d = 0.013 + (0.832 - 0.009 * f) * v
        p.push(d * sin(b), apex - v * (0.351 + f * 0.023), d * cos(b))
        const dc = 0.022 + (0.083 - 0.011 * f) * v
        fold.push(dc * sin(b), apex - v * (0.912 + f * 0.008), dc * cos(b))
        uv.push(u, v)
        cl.push(
          ...c
            .clone()
            .multiplyScalar((0.68 + 0.26 * f) * (0.69 + 0.31 * sin(v * 2.7)))
            .toArray(),
        )
        if (i && h) id.push(k - 7, k - 6, k, k - 7, k, k - 1)
      }
    }
    const rib = group(umbrella, 'Rib ' + j, 0, apex, 0)
    stick(rib, 0x52642b, [0, 0, 0], [0, 0.921, 0], 0.008, 0.005, 5)
    oval(rib, tip, 0, 0.921, 0, 0.015)
    ribs.push(rib)
  }
  const canopy = mesh(umbrella, paper, p, id, cl)
  canopy.geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  canopy.name = 'Oiled silk'
  const attr = canopy.geometry.attributes.position
  canopy.frustumCulled = false
  const tie = group(umbrella, 'Cord', 0, 0.71, 0)
  stick(tie, 0x31401e, [0, -0.021, 0], [0, 0.021, 0], 0.093, 0.092, 16)
  knot(tie, 0, 0, 0.094, 0.75)
  let last = -1
  const axis = V()
  const shelter = (U.shelter = { value: new T.Vector4() })
  function pose(w, opened) {
    const a = opened
    paper.emissiveIntensity = 1.25 + 0.064 * sin(2 * w)
    spill.position.set(0, apex - 0.55 - 0.25 * (1 - a), 0)
    spill.intensity = (0.18 + 0.38 * a) * (1 + 0.065 * sin(w * 2))
    if (a !== last) {
      const d = 0.088 + (radius - 0.088) * a,
        drop = Math.sqrt(0.921 ** 2 - d * d)
      for (let i = 0; i < attr.count; i++) {
        const k = 3 * i,
          v = (i % 6) / 5,
          f = sin((pi * (Math.floor(i / 6) % (M + 1))) / M)
        attr.setXYZ(
          i,
          p[k] * a + fold[k] * (1 - a),
          apex - v * (drop - 0.009 + f * (0.008 + 0.014 * a)),
          p[k + 2] * a + fold[k + 2] * (1 - a),
        )
      }
      attr.needsUpdate = true
      canopy.geometry.computeVertexNormals()
      for (let j = 0; j < N; j++) {
        const t = (tau * j) / N
        axis.set(d * sin(t), -Math.sqrt(0.921 ** 2 - d * d), d * cos(t))
        ribs[j].quaternion.setFromUnitVectors(up, axis.normalize())
      }
      tie.visible = a < 0.024
      last = a
    }
    // Swing the rim out past the braids before gathering the paper.
    const lift = T.MathUtils.smoothstep(a, 0.883, 1)
    axis
      .set(
        -0.76 + 0.49 * lift + 0.025 * sin(w * 2),
        0.72 + 0.22 * lift,
        -0.088 - 0.245 * lift + 0.27 * sin(pi * a) + 0.025 * cos(w * 3),
      )
      .normalize()
    umbrella.quaternion
      .setFromUnitVectors(up, axis)
      .premultiply(grip.getWorldQuaternion(new T.Quaternion()).invert())
    fringe.rotation.set(0.19 + 0.042 * cos(w * 4), 0, -0.4 + 0.061 * sin(w * 3))
    const center = umbrella.localToWorld(V(0, apex - 0.21, 0))
    shelter.value.set(center.x, center.y, center.z, radius * a)
  }
  return { umbrella, pose, canopy, tie, apex }
}
