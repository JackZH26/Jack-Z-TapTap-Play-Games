import * as T from './three.module.min.js'

import { SPAN } from './route.mjs'

import { paintSwitch } from './switch.mjs'

export function roof(nose, traffic) {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 1024
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = traffic ? '#94bcd4' : '#fff1d7'
  ctx.fillRect(0, 0, 256, 1024)
  const sky = ctx.createLinearGradient(20, 0, 220, 0)
  sky.addColorStop(0, '#586681')
  sky.addColorStop(0.44, '#b5c3db')
  sky.addColorStop(0.56, '#8b9ec1')
  sky.addColorStop(1, '#697699')
  for (const y of nose ? [45, 745] : [50, 380, 710]) {
    ctx.beginPath()
    ctx.roundRect ? ctx.roundRect(22, y, 212, 240, 44) : ctx.rect(22, y, 212, 240)
    ctx.fillStyle = sky
    ctx.fill()
    ctx.strokeStyle = '#e7c5af'
    ctx.lineWidth = 6
    ctx.stroke()
    ctx.fillStyle = '#ffffff66'
    ctx.fillRect(47, y + 24, 4, 182)
  }
  ctx.beginPath()
  ctx.moveTo(217, -20)
  nose ? ctx.bezierCurveTo(305, 290, 4, 310, 18, 620) : ctx.moveTo(18, 0)
  ctx.lineTo(18, 1040)
  ctx.strokeStyle = traffic ? '#256a90' : '#ee955c'
  ctx.lineWidth = nose ? 29 : 12
  ctx.stroke()
  if (nose) {
    ctx.save()
    ctx.translate(142, 531)
    ctx.rotate(-0.25)
    ctx.beginPath()
    ctx.moveTo(-91, -39)
    ctx.quadraticCurveTo(-37, -44, 0, 0)
    ctx.quadraticCurveTo(39, -48, 92, -42)
    ctx.quadraticCurveTo(24, -19, 0, 36)
    ctx.quadraticCurveTo(-30, -17, -91, -39)
    ctx.fillStyle = '#516887'
    ctx.fill()
    ctx.restore()
  }
  const pixels = ctx.getImageData(0, 0, 256, 1024)
  for (let y = 0; y < 1024; y++) {
    for (let x = 0; x < 256; x++) {
      const i = 4 * (256 * y + x)
      const wash = 4 * Math.sin(0.033 * y + Math.sin(0.042 * x)) + 3 * Math.sin(0.022 * x + 0.014 * y)
      for (let k = 0; k < 3; k++) {
        pixels.data[i + k] += wash
      }
    }
  }
  ctx.putImageData(pixels, 0, 0)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const length = nose ? 6.43 : 8.86
  const panel = new T.Mesh(
    new T.PlaneGeometry(1.31, length),
    new T.MeshStandardMaterial({
      map,
      roughness: 0.49,
      metalness: 0.09,
    }),
  )
  panel.rotation.x = -Math.PI / 2
  panel.position.set(0, 2.247, nose ? 1.22 : 0)
  return panel
}

export function makeGuide(project, nose) {
  const geometry = new T.BufferGeometry()
  const positions = new T.BufferAttribute(new Float32Array(2304), 3)
  const colors = new T.BufferAttribute(new Float32Array(3072), 4)
  geometry.setAttribute('position', positions)
  geometry.setAttribute('color', colors)
  const guide = new T.Mesh(
    geometry,
    new T.MeshBasicMaterial({
      transparent: !0,
      depthWrite: !1,
      vertexColors: !0,
      side: T.DoubleSide,
      toneMapped: !1,
      fog: !1,
    }),
  )
  guide.frustumCulled = !1
  let last
  guide.updatePath = (seed, order, time) => {
    const { q, phase, changedAt, crash } = order
    guide.material.opacity = 'open' === phase ? 0.94 + 0.06 * Math.sin(9 * time) : 1
    const key = [seed, q.i, phase, changedAt, !!crash].join('/')
    if (key === last) {
      return
    }
    last = key
    const color = new T.Color()
    let n = 0
    paintSwitch(order, nose, (a, l, r, b, m, p, tint, alpha, height) => {
      color.setHex(tint)
      for (const [d, x] of [
        [a, l],
        [a, r],
        [b, m],
        [b, m],
        [a, r],
        [b, p],
      ]) {
        const v = project(seed, q.i * SPAN + d, x, height)
        positions.setXYZ(n, v.x, v.y, v.z)
        colors.setXYZW(n++, color.r, color.g, color.b, alpha)
      }
    })
    geometry.setDrawRange(0, n)
    positions.needsUpdate = colors.needsUpdate = !0
  }
  return guide
}
