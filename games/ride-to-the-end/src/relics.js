import * as T from 'three'
import { turn, path, grade, rand } from './desert.js'
export async function relics(scene, wx) {
  let items = []
  for (let i = 0; i < 4; i++) {
    let c = document.createElement('canvas')
    c.width = 640
    c.height = 320
    let g = c.getContext('2d'),
      r = rand(i + 44)
    g.fillStyle = ['#ffd4a4', '#26333c', '#efd9b6', '#9f6455'][i]
    g.fillRect(0, 0, 640, 320)
    g.fillStyle = i === 1 || i === 3 ? '#ffefd5' : '#5c3826'
    g.textAlign = 'center'
    g.font = 'italic 900 78px Arial'
    g.fillText(['DUNE', 'MOON', 'RIDGE', 'OASIS'][i], 320, 181)
    g.strokeStyle = '#43283277'
    g.lineWidth = 17
    g.strokeRect(11, 11, 618, 298)
    for (let j = 0; j < 850; j++) {
      g.fillStyle = '#e7975f66'
      g.fillRect(r() * 640, r() * 320, r() * 13, r() * 5)
    }
    let tex = new T.CanvasTexture(c)
    tex.colorSpace = T.SRGBColorSpace
    let obj = new T.Group()
    function add(geom, m, x, y, z) {
      let mat = new T.MeshBasicMaterial(m)
      wx.surface(mat)
      let mesh = new T.Mesh(geom, mat)
      mesh.position.set(x, y, z)
      obj.add(mesh)
    }
    let depth = [0.37, 0.28, 0.06, 0.58][i]
    add(new T.BoxGeometry(1.08, 0.57, depth), { color: 0x82584a }, 0, 0, 0)
    add(new T.PlaneGeometry(1, 0.5), { map: tex }, 0, 0, depth * 0.5 + 0.002)
    for (let s of [-1, 1])
      add(new T.BoxGeometry(0.054, 0.59, depth + 0.028), { color: 0x57383a }, s * 0.487, 0, 0)
    if (i === 0 || i === 1) add(new T.TorusGeometry(0.104, 0.028, 6, 16), { color: 0x473839 }, 0, 0.268, 0)
    scene.add(obj)
    items.push(obj)
  }
  return (d, event) => {
    for (let o of items) o.visible = false
    let k = Math.floor((d + 210) / 563),
      r = rand(k * 7769 + 13)
    let z = k * 563 + 33 + r() * 101
    if (z < d - 12 || z > d + 205 || Math.abs(event - z) < 29) return
    let o = items[Math.floor(r() * 4)],
      s = r() > 0.5 ? 1 : -1
    o.visible = true
    o.position.set(path(z) + (s * (3.87 + r() * 0.85)) / Math.cos(turn(z)), grade(z) + 0.24, -z)
    o.rotation.set(-0.14 - r() * 0.43, turn(z) - s * 0.3, r() * 0.49 - 0.245)
  }
}
