import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
const V = T.Vector3
export const renderer = new T.WebGLRenderer({
  antialias: true,
  alpha: false,
  preserveDrawingBuffer: true,
  powerPreference: 'high-performance',
})
export const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(56, 1, 0.025, 110),
  screen = renderer.domElement
document.body.prepend(screen)
scene.add(camera)
renderer.toneMapping = T.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.04
scene.background = new T.Color(0x8595a4)
const light = new T.DirectionalLight(0xfff3db, 1.82)
light.position.set(3, 5, 2)
const rim = new T.DirectionalLight(0xbbd8ff, 1.64)
rim.position.set(-5, 3, -3)
import { stage } from './stage'
import { spraySystem } from './spray'
const hemi = new T.HemisphereLight(0xddebff, 0x70625b, 0.59)
scene.add(light, rim, hemi)
const bay = stage(scene, renderer, camera, light, rim, hemi)
const spray = spraySystem(scene)
export function locationFor(c) {
  drops.length = 0
  spray.reset()
  bay.locationFor(c)
}
const gun = new T.Group(),
  bottle = new T.Group()
gun.add(bottle)
scene.add(gun)
function barrel(a, b, y, len, col, metal = 0.2, group = gun) {
  let m = new T.Mesh(
    new T.CylinderGeometry(a, b, len, 32),
    new T.MeshStandardMaterial({ color: col, metalness: metal, roughness: 0.3 }),
  )
  m.position.y = y
  group.add(m)
  return m
}
const black = 0x181b20,
  yellow = 0xffb500,
  grey = 0x393d46
const brass = 0xcc9554
const cone = barrel(0.012, 0.017, 0.018, 0.033, brass, 0.79)
const metalJoint = barrel(0.02, 0.02, -0.001, 0.029, 0xcac3b7, 0.78)
barrel(0.023, 0.023, -0.011, 0.006, black)
barrel(0.024, 0.029, -0.026, 0.019, yellow, 0.06)
barrel(0.029, 0.029, -0.052, 0.041, 0x20252b)
barrel(0.03, 0.038, -0.081, 0.021, grey)
barrel(0.038, 0.042, -0.123, 0.067, 0xe6a62b, 0.073)
barrel(0.043, 0.044, -0.164, 0.017, 0x2a2c33)
barrel(0.045, 0.045, -0.186, 0.03, black)
barrel(0.046, 0.048, -0.243, 0.101, 0x212126)
for (let i = 0; i < 7; i++) barrel(0.049, 0.048, -0.211 - i * 0.012, 0.005, 0x3d4145)
for (let i = 0; i < 4; i++) barrel(0.031, 0.031, -0.038 - i * 0.009, 0.004, black)
for (let i = 0; i < 13; i++) {
  const theta = (i * Math.PI * 2) / 13
  const groove = new T.Mesh(
    new T.BoxGeometry(0.005, 0.034, 0.006),
    new T.MeshStandardMaterial({ color: 0x48423b, metalness: 0.25, roughness: 0.49 }),
  )
  groove.position.set(0.039 * Math.sin(theta), -0.12, 0.039 * Math.cos(theta))
  groove.rotateY(theta)
  gun.add(groove)
}
const grip = (w, len, depth, y, r, color, rough = 0.34) => {
  const m = new T.Mesh(
    new RoundedBoxGeometry(w, len, depth, 2, r),
    new T.MeshStandardMaterial({ color, roughness: rough }),
  )
  m.position.y = y
  gun.add(m)
  return m
}
grip(0.104, 0.235, 0.107, -0.391, 0.034, 0x1c1f24)
grip(0.11, 0.103, 0.111, -0.334, 0.021, 0x272b31)
grip(0.105, 0.019, 0.108, -0.379, 0.009, yellow)
const nut = new T.Mesh(
  new T.CylinderGeometry(0.021, 0.022, 0.012, 6),
  new T.MeshStandardMaterial({ color: 0xc8c7b2, metalness: 0.74, roughness: 0.236 }),
)
nut.position.y = 0.003
gun.add(nut)
bottle.rotation.z = -0.68
bottle.position.y = -0.122
bottle.scale.setScalar(0.813)
barrel(0.022, 0.032, -0.079, 0.088, brass, 0.61, bottle)
barrel(0.041, 0.042, -0.125, 0.047, grey, 0.24, bottle)
for (let j = 0; j < 4; j++) barrel(0.043, 0.043, -0.119 - 0.008 * j, 0.004, 0x1d1d20, 0.1, bottle)
barrel(0.04, 0.076, -0.177, 0.057, 0xffe3aa, 0.1, bottle)
barrel(0.076, 0.076, -0.274, 0.143, 0xffc362, 0.1, bottle)
barrel(0.077, 0.077, -0.269, 0.073, 0x252a30, 0.1, bottle)
barrel(0.0775, 0.0775, -0.241, 0.007, 0xffb213, 0.1, bottle)
barrel(0.075, 0.068, -0.351, 0.021, 0xffe0a5, 0.1, bottle)
const axis = new V(0, 1, 0),
  base = new V(),
  direction = new V()
const fx = document.createElement('canvas')
fx.id = 'effects'
document.body.append(fx)
const ctx = fx.getContext('2d'),
  drops = []
export function size(w, h, d) {
  scene.userData.pixelHeight = Math.max(1, h * d)
  bay.resize(w, h)
  renderer.setPixelRatio(d)
  renderer.setSize(w, h, false)
  camera.aspect = w / h
  camera.updateProjectionMatrix()
  fx.width = w * d
  fx.height = h * d
  ctx.setTransform(d, 0, 0, d, 0, 0)
}
export function draw(changing, now) {
  const sprayVisible = spray.group.visible
  spray.group.visible = false
  bay.beforeDraw(gun, changing, now)
  spray.group.visible = sprayVisible
  renderer.render(scene, camera)
}
export function effects(x, y, on, soap, point, dt, hide = false, normal = null) {
  const w = innerWidth,
    h = innerHeight,
    n = Math.min(w, h)
  bay.runoff(on, soap, point, dt)
  gun.visible = !hide
  bottle.visible = soap
  ctx.clearRect(0, 0, w, h)
  if (hide) {
    spray.reset()
    drops.length = 0
    return
  }
  const X = (w > h ? 0.71 : 0.802) + 0.122 * (x - 0.5),
    Y = (w > h ? 0.83 : 0.721) + 0.091 * (y - 0.5)
  const at = point || new V(2 * x - 1, 1 - 2 * y, 0.994).unproject(camera)
  const reach = w / h < 1 ? 0.83 : 0.82
  base
    .set(2 * X - 1, 1 - 2 * Y, 0)
    .unproject(camera)
    .sub(camera.position)
    .normalize()
    .multiplyScalar(reach)
    .add(camera.position)
  // Keep the lance below the impact point and offset from the eye.
  const screenDir = new V(((x - X) * w) / h, Y - y, 0)
  if (screenDir.lengthSq() < 0.002) screenDir.set(-0.44, 0.91, 0)
  screenDir.normalize().applyQuaternion(camera.quaternion)
  direction
    .copy(base)
    .sub(camera.position)
    .normalize()
    .multiplyScalar(0.715)
    .addScaledVector(screenDir, 0.699)
    .normalize()
  gun.position.copy(base)
  gun.quaternion.setFromUnitVectors(axis, direction)
  const right = new V(1, 0, 0).applyQuaternion(camera.quaternion),
    up = new V(0, 1, 0).applyQuaternion(camera.quaternion)
  const across = new V().crossVectors(direction, up).normalize()
  if (across.dot(right) < 0) across.negate()
  const localX = new V(1, 0, 0).applyQuaternion(gun.quaternion)
  gun.rotateY(Math.atan2(direction.dot(localX.clone().cross(across)), localX.dot(across)))
  gun.scale.setScalar(((w > h ? 0.72 : 0.686) * camera.fov) / 54)
  const mouth = base.clone().addScaledVector(direction, 0.035 * gun.scale.x)
  spray.step(camera, mouth, at, normal, on, soap, dt, hide)
  // Rare close splashes bead on the outside of the lens, clear of the reticle.
  if (on && point && Math.random() < dt * 4.3) {
    const a = Math.random() * Math.PI * 2,
      r = 0.268 + Math.random() * 0.175
    drops.push({
      x: w * (0.5 + r * Math.cos(a)),
      y: h * (0.5 + 0.663 * r * Math.sin(a)),
      r: (0.003 + Math.random() * 0.008) * n,
      t: 0.94 + Math.random() * 0.8,
      d: Math.random(),
    })
  }
  for (let i = drops.length - 1; i >= 0; i--) {
    const d = drops[i]
    d.t -= dt
    if (d.t <= 0 || d.y > h) {
      drops.splice(i, 1)
      continue
    }
    d.y += dt * (1 + d.d * d.r * 0.92)
    ctx.save()
    ctx.translate(d.x, d.y)
    ctx.scale(1, 1.13 + d.d * 0.23)
    const g = ctx.createRadialGradient(0, 0, 0.06 * d.r, 0, 0, d.r)
    ctx.globalAlpha = Math.min(0.68, d.t * 0.68)
    g.addColorStop(0, 'rgba(255,255,255,0)')
    g.addColorStop(0.76, 'rgba(143,167,183,.014)')
    g.addColorStop(0.885, 'rgba(34,48,56,.224)')
    g.addColorStop(1, 'rgba(75,117,149,.026)')
    ctx.fillStyle = g
    ctx.fillRect(-d.r, -d.r, 2 * d.r, 2 * d.r)
    ctx.beginPath()
    ctx.arc(0, 0, d.r * 0.74, 3.85, 4.86)
    ctx.strokeStyle = 'rgba(255,255,255,.43)'
    ctx.lineWidth = 0.119 * d.r
    ctx.stroke()
    ctx.restore()
  }
}
