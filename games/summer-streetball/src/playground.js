import * as T from '../vendor/three.module.min.js'

import { base, ground, ink, milk } from './ground.js'

import { MID } from './match.js'

export function texture(w, h, paint) {
  const c = 'undefined' === typeof document ? new OffscreenCanvas(w, h) : document.createElement('canvas')
  c.width = w
  c.height = h
  paint(c.getContext('2d'), w, h)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}

export function decorate(scene, images) {
  const boxes = []
  function box(x, y, z, w, h, d, color, angle = 0) {
    const m = new T.Matrix4()
      .makeRotationX(angle)
      .scale(new T.Vector3(w, h, d))
      .setPosition(x, y, z)
    boxes.push([m, new T.Color(color)])
  }
  function mesh(geometry, material, x, y, z) {
    const o = new T.Mesh(geometry, material)
    o.position.set(x, y, z)
    scene.add(o)
    return o
  }
  function floor(w, h, m, y, x = 0) {
    const o = mesh(new T.PlaneGeometry(w, h), m, x, y, MID)
    o.rotation.x = -Math.PI / 2
    return o
  }
  const bay = images ? new T.CanvasTexture(images.bay) : new T.TextureLoader().load(base + 'bay.webp')
  bay.colorSpace = T.SRGBColorSpace
  scene.background = bay
  const paint = texture(1350, 1980, ground)
  paint.colorSpace = T.SRGBColorSpace
  paint.anisotropy = 4
  floor(
    15,
    22,
    new T.MeshBasicMaterial({
      map: paint,
    }),
    0,
  )
  const deck = texture(960, 960, (c, w, h) => {
    c.fillStyle = '#225365'
    c.fillRect(0, 0, w, h)
    let seed = 386
    const rnd = () => (seed = (16807 * seed) % 2147483647) / 2147483647
    for (let i = 0; i < 20000; i++) {
      c.fillStyle = i % 2 ? '#4bd0b820' : '#14153521'
      c.fillRect(rnd() * w, rnd() * h, 1 + 5 * rnd(), 1 + 4 * rnd())
    }
    for (let i = 0; i < 75; i++) {
      c.fillStyle = '#15204020'
      c.beginPath()
      c.ellipse(rnd() * w, rnd() * h, 72 * rnd(), 40, 0, 0, 2 * Math.PI)
      c.fill()
    }
  })
  deck.wrapS = deck.wrapT = T.RepeatWrapping
  deck.repeat.set(9, 12)
  floor(
    96,
    144,
    new T.MeshBasicMaterial({
      map: deck,
    }),
    -0.025,
    38.5,
  )
  const shade = new T.ShadowMaterial({
    color: 0x211833,
    opacity: 0.52,
    depthWrite: !1,
  })
  const catcher = floor(24, 40, shade, 0.009, 2)
  catcher.receiveShadow = !0
  catcher.renderOrder = -3
  const wire = texture(512, 256, (c, w, h) => {
    c.strokeStyle = '#2d2630'
    c.lineWidth = 1.7
    c.beginPath()
    for (let x = -h; x <= w + h; x += 20.48) {
      for (const k of [-1, 1]) {
        c.moveTo(x, 0)
        c.lineTo(x + h * k, h)
      }
    }
    c.stroke()
  })
  wire.wrapS = T.RepeatWrapping
  wire.repeat.x = 11
  const grid = mesh(
    new T.PlaneGeometry(48, 2.15),
    new T.MeshBasicMaterial({
      map: wire,
      transparent: !0,
      opacity: 0.66,
      depthWrite: !1,
    }),
    -9.36,
    1.185,
    MID,
  )
  grid.rotation.y = Math.PI / 2
  for (let i = -8; i <= 8; i++) {
    const z = MID + 3 * i
    box(-9.34, 1.16, z, 0.066, 2.33, 0.066, '#263340')
    box(-9.3, 1.16, z + 0.036, 0.024, 2.33, 0.01, '#bea076')
    box(-9.33, 2.33, z, 0.095, 0.064, 0.095, ink)
  }
  box(-9.34, 0.071, MID, 0.31, 0.142, 49, '#9d785b')
  box(-9.34, 2.26, MID, 0.065, 0.064, 49, '#263340')
  box(-9.29, 2.295, MID, 0.035, 0.012, 49, '#ffcc8d')
  for (const end of [-1, 1]) {
    const z = MID + 11.7 * end
    for (let i = 0; i < 5; i++) {
      box(-8.93, 0.62 + 0.12 * i, z, 0.075, 0.105, 3.1, i % 2 ? '#a84b29' : '#ca743e')
    }
    for (let i = 0; i < 4; i++) {
      box(0.135 * i - 8.84, 0.5, z, 0.123, 0.082, 3.1, '#d78045')
    }
    for (const k of [-1, 1]) {
      box(-8.97, 0.61, z + 1.22 * k, 0.075, 1.1, 0.08, ink)
      box(-8.63, 0.26, z + 1.22 * k, 0.56, 0.44, 0.07, '#333341')
    }
    for (let i = 0; i < 2; i++) {
      const a = z - end * (1.86 + 0.49 * i),
        col = i ? '#c74030' : '#17264b'
      box(-8.78, 0.34, a, 0.33, 0.65, 0.41, col)
      box(-8.78, 0.66, a, 0.23, 0.09, 0.29, col)
      box(-8.58, 0.28, a, 0.09, 0.25, 0.34, col)
      box(-8.52, 0.37, a, 0.02, 0.017, 0.33, '#ffbd66')
      box(-8.5, 0.15, a - 0.18 * end, 0.093, 0.3, 0.093, '#2bcac1')
    }
    for (let i = 0; i < 2; i++) {
      const panel = mesh(
        new T.PlaneGeometry(1.62, 0.64),
        new T.MeshBasicMaterial({
          color: i ? '#fff2cd' : '#ffce5a',
        }),
        -9.23,
        0.58,
        MID + end * (5 + 1.7 * i),
      )
      panel.rotation.y = Math.PI / 2
    }
  }
  const nets = []
  for (const k of [-1, 1]) {
    const z = MID + k * MID
    box(0, 1.62, z + 1.92 * k, 0.17, 3.24, 0.165, '#18253e')
    box(0, 0.79, z + 1.92 * k, 0.42, 1.58, 0.43, '#142750')
    box(0, 1.57, z + 1.92 * k, 0.43, 0.09, 0.44, '#159fac')
    box(0, 0.055, z + 1.92 * k, 0.61, 0.1, 0.59, ink)
    box(0, 3.17, z + 1.16 * k, 0.17, 0.14, 1.62, ink)
    box(0, 2.79, z + 1.22 * k, 0.095, 0.095, 1.59, ink, 0.48 * -k)
    box(0, 3.05, z + 0.31 * k, 0.16, 0.068, 0.32, '#e3541c')
    const glass = mesh(
      new T.BoxGeometry(2.12, 1.28, 0.052),
      new T.MeshBasicMaterial({
        color: '#bde9ff',
        transparent: !0,
        opacity: 0.31,
        depthWrite: !1,
      }),
      0,
      3.57,
      z + 0.45 * k,
    )
    glass.renderOrder = 1
    for (const sign of [-1, 1]) {
      box(1.075 * sign, 3.57, z + 0.45 * k, 0.075, 1.39, 0.08, ink)
      box(0, 3.57 + 0.655 * sign, z + 0.45 * k, 2.18, 0.08, 0.092, ink)
      box(0.36 * sign, 3.36, z + 0.41 * k, 0.044, 0.61, 0.045, milk)
      box(0, 3.36 + 0.278 * sign, z + 0.41 * k, 0.77, 0.044, 0.045, milk)
    }
    box(0, 2.91, z + 0.45 * k, 2.22, 0.048, 0.15, '#30d6d4')
    const hoop = mesh(
      new T.TorusGeometry(0.37, 0.043, 10, 44),
      new T.MeshPhongMaterial({
        color: 0xff5314,
        emissive: 0x942000,
      }),
      0,
      3.05,
      z,
    )
    hoop.rotation.x = Math.PI / 2
    hoop.castShadow = !0
    const lines = []
    for (let i = 0; i < 15; i++) {
      for (const sign of [-1, 1]) {
        for (let j = 0; j < 5; j++) {
          for (const h of [j, j + 1]) {
            const a = (i * Math.PI * 2) / 15 + 0.22 * h * sign,
              r = 0.364 - 0.031 * h
            lines.push(Math.cos(a) * r, 0.111 * -h, Math.sin(a) * r)
          }
        }
      }
    }
    const net = new T.LineSegments(
      new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(lines, 3)),
      new T.LineBasicMaterial({
        color: milk,
      }),
    )
    net.position.set(0, 3.05, z)
    scene.add(net)
    nets.push(net)
  }
  const props = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshLambertMaterial(), boxes.length)
  boxes.forEach(([m, c], i) => {
    props.setMatrixAt(i, m)
    props.setColorAt(i, c)
  })
  props.castShadow = !0
  scene.add(props)
  return (state, framing, reduced) => {
    const { w, h, u, cy, close } = framing
    const scale = Math.max(1.22 * w, h * (close ? 2.72 : 1.82))
    bay.repeat.set(w / scale, (3 * h) / scale)
    bay.offset.set(0.5 - w / scale / 2 + 0.008 * u, 1 - (3 * h) / scale - 0.027)
    for (const net of nets) {
      const t =
        'cheer' !== state.phase || state.goalZ !== net.position.z || reduced ? 9 : state.length - state.left
      net.scale.y = 1 + Math.exp(-6 * t) * Math.sin(22 * t) * 0.73
      net.rotation.z = 0.32 * Math.sin(33 * t) * Math.exp(-5 * t)
    }
  }
}

