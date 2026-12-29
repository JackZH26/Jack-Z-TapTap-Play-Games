import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
const { PI } = Math
// A separate, low-resolution interior pass gives the seats and facias parallax.
// It never participates in the surface raycasts or the grime volume.
export function cabinView() {
  const inside = new T.Scene()
  const bright = new T.DirectionalLight(0xfff6de, 1.71)
  bright.position.set(-3, 5, 2)
  const fill = new T.HemisphereLight(0xcdddff, 0x453536, 1.09)
  inside.add(bright, fill)
  const surface = new T.MeshLambertMaterial({ vertexColors: true })
  const target = new T.WebGLRenderTarget(1, 1, { depthBuffer: true })
  let prev = '',
    mesh
  function setup(c) {
    if (mesh) {
      inside.remove(mesh)
      mesh.geometry.dispose()
    }
    const parts = []
    function put(g, color, x, y, z, a = 0, b = 0, d = 0) {
      if (g.index) g = g.toNonIndexed()
      g.deleteAttribute('uv')
      g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(a, b, d)))
      g.translate(x, y, z)
      const m = new T.Color(color),
        attr = new T.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3)
      for (let i = 0; i < attr.count; i++) {
        const factor = T.MathUtils.smoothstep(g.attributes.position.getY(i), 0.63, c.Y) * 0.78 + 0.33
        attr.setXYZ(i, m.r * factor, m.g * factor, m.b * factor)
      }
      g.setAttribute('color', attr)
      parts.push(g)
    }
    const box = (col, x, y, z, w, h, l, r = 0, rx = 0, ry = 0, rz = 0) =>
      put(r ? new RoundedBoxGeometry(w, h, l, 1, r) : new T.BoxGeometry(w, h, l), col, x, y, z, rx, ry, rz)
    const { L, W, Y, fw, rr, rf, rw, id } = c
    const z = (t) => L * (0.5 - t)
    const deck = id === 1 ? 1.092 : c.cowl
    const pale = [1, 4, 5, 6, 7, 8, 12, 15, 16, 18, 21, 22, 25, 29, 30, 31, 34, 35, 38, 47, 49].includes(id)
    const seat = pale ? 0xc5b6a0 : [2, 9, 19, 23, 36, 41].includes(id) ? 0x933732 : 0x535358
    const side = pale ? 0x897869 : 0x322f35
    const black = 0x191b20,
      liner = 0x34353b
    const wide = ['mega', 'van', 'large'].includes(c.family)
    const sport = ['roadster', 'hyper'].includes(c.family)
    const driverZ = z(rf + 0.036)
    const H = Y - 0.194
    let rows = wide ? 3 : sport ? 1 : 2
    for (let row = 0; row < rows; row++)
      for (let s of [-1, 1]) {
        let tz =
          driverZ - row * (rows === 3 ? (id === 1 ? 0.954 : 0.887) : Math.min(1.029, (rw - rf) * L * 0.639))
        const x = W * 0.213 * s,
          y = H - (row === 0 ? 0 : wide ? 0.048 : 0.132)
        box(side, x, y - 0.516, tz, 0.507, 0.683, 0.208, 0.095, -0.177)
        box(seat, x, y - 0.493, tz + 0.032, 0.469, 0.639, 0.186, 0.088, -0.177)
        box(side, x, y - 0.479, tz + 0.111, 0.286, 0.589, 0.066, 0.032, -0.179)
        box(seat, x, y - 0.486, tz + 0.118, 0.274, 0.578, 0.069, 0.033, -0.179)
        for (let k of [-1, 1]) {
          box(0xb2b2af, x + k * 0.066, y - 0.16, tz - 0.031, 0.017, 0.164, 0.015)
          box(side, x + k * 0.206, y - 0.486, tz + 0.105, 0.086, 0.493, 0.145, 0.039, -0.123, -k * 0.268)
        }
        box(side, x, y - 0.028, tz - 0.061, 0.288, 0.228, 0.156, 0.068)
        box(seat, x, y - 0.024, tz - 0.034, 0.284, 0.218, 0.137, 0.064)
        if (sport || id === 2) box(black, x, y - 0.164, tz + 0.076, 0.211, 0.074, 0.076, 0.032)
      }
    const dash = z(fw + 0.063)
    box(black, 0, deck - 0.17, dash, W * 0.845, 0.254, 0.598, 0.081, 0.165)
    box(liner, 0, deck - 0.063, dash, W * 0.814, 0.057, 0.487, 0.027, 0.049)
    box(black, 0, deck + 0.016, dash - 0.228, 0.379, 0.213, 0.034, 0.016, -0.18)
    box(black, 0, 0.514, 0, W * 0.905, 0.232, L * 0.66, 0.094)
    const x = 0.204 * W
    put(new T.TorusGeometry(0.173, 0.019, 9, 37), 0x1f2227, x, deck + 0.008, dash - 0.345, -0.435)
    box(black, x, deck, dash - 0.338, 0.33, 0.047, 0.059, 0.018, -0.39)
    box(liner, x, deck, dash - 0.34, 0.162, 0.109, 0.091, 0.044, -0.39)
    box(black, 0, Y - 0.237, z(rf - 0.028), 0.279, 0.084, 0.061, 0.028, 0, 0.145)
    box(black, 0, Y - 0.14, z(rf - 0.015), 0.044, 0.18, 0.035, 0.012, -0.15)
    const rcz = (rr + rf) * 0.5
    for (let sign of [-1, 1]) {
      box(black, sign * W * 0.419, deck * 0.58, z(0.48), 0.11, deck * 0.786, (rw - fw) * L, 0.046)
      box(liner, sign * W * 0.366, Y - 0.099, z(rcz), 0.076, 0.091, (rr - rf) * L, 0.034)
      if (!sport)
        box(
          black,
          sign * W * 0.38,
          deck + 0.154,
          z(fw * 0.52 + rw * 0.48),
          0.07,
          Y - deck,
          0.099,
          0.026,
          0,
          0,
          sign * 0.18,
        )
    }
    box(liner, 0, Y - 0.113, z(rf), W * 0.702, 0.069, 0.139, 0.03)
    box(black, 0, deck - 0.172, z(rw - 0.029), W * 0.781, 0.308, 0.357, 0.042)
    mesh = new T.Mesh(mergeGeometries(parts), surface)
    inside.add(mesh)
    prev = ''
  }
  const resize = (w, h) => {
    target.setSize(Math.max(1, Math.round(w * 0.736)), Math.max(1, Math.round(h * 0.736)))
    prev = ''
  }
  function render(renderer, camera) {
    const id =
      camera.position
        .toArray()
        .map((v) => v.toFixed(3))
        .join(',') +
      '/' +
      camera.fov +
      '/' +
      camera.aspect
    if (prev === id) return
    prev = id
    const alpha = renderer.getClearAlpha(),
      color = renderer.getClearColor(new T.Color())
    renderer.setClearColor(0x000000, 0)
    renderer.setRenderTarget(target)
    renderer.render(inside, camera)
    renderer.setRenderTarget(null)
    renderer.setClearColor(color, alpha)
  }
  return { setup, resize, render, texture: target.texture }
}
