import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { Batch, MAT as M, rgb, V, HALF, PI, canvasTexture, materialSprite } from './geometry.js'
import { surface } from './surfaces.js'
import { ease, mix, randomFrom } from './route.js'
import { pickupMotion } from './pickup-motion.js'
import { makeVolunteer, paint, group, piece, soft } from './volunteer.js'

const box = (g, m, x, y, z, w, h, d, r = 0.012) => {
  const geo = new RoundedBoxGeometry(w, h, d, 2, r)
  return piece(g, geo, m, x, y, z)
}
function seatCloth() {
  const rng = randomFrom(976)
  const map = canvasTexture(256, 256, (c, w, h) => {
    c.fillStyle = '#a3422d'
    c.fillRect(0, 0, w, h)
    for (let j = 0; j < 2; j++) {
      for (let i = 0; i < w; i += 128) {
        c.fillStyle = '#4a21265c'
        c.fillRect(i + 22, 0, 50, h)
        c.fillStyle = '#f7bc7375'
        c.fillRect(i + 75, 0, 4, h)
        c.fillStyle = '#35202579'
        c.fillRect(i + 39, 0, 6, h)
        c.fillStyle = '#7c22289a'
        c.fillRect(i + 10, 0, 8, h)
        c.fillStyle = '#ffb17b80'
        c.fillRect(i + 98, 0, 2, h)
      }
      for (let i = 0; i < w; i += 3) {
        c.fillStyle = '#ffc1a530'
        c.fillRect(i, 0, 1, h)
        c.fillStyle = '#340c1330'
        c.fillRect(i + 1, 0, 1, h)
      }
      c.rotate(HALF)
      c.translate(0, -h)
    }
    for (let i = 0; i < 7000; i++) {
      c.fillStyle = rng() < 0.51 ? '#5a1c1a47' : '#ffe1a83d'
      c.fillRect(w * rng(), h * rng(), 0.6 + rng(), 0.9 + rng() * 1.7)
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(2.4, 2.1)
  return new T.MeshStandardMaterial({ map, roughness: 0.93 })
}
function glass() {
  const rng = randomFrom(879)
  const map = canvasTexture(512, 256, (c, w, h) => {
    c.fillStyle = '#41628860'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 860; i++) {
      const x = w * rng(),
        y = h * rng(),
        r = 0.4 + 2.8 * rng() ** 3
      c.beginPath()
      c.ellipse(x, y, r, r * (1 + rng()), 0.015, 0, PI * 2)
      c.fillStyle = '#183d60ac'
      c.fill()
      c.beginPath()
      c.arc(x, y + r * 0.51, r * 0.74, 0.21, 2.55)
      c.strokeStyle = '#c5e1ffac'
      c.lineWidth = 0.63
      c.stroke()
      if (r > 2.8) {
        c.beginPath()
        c.moveTo(x, y)
        c.lineTo(x + 1.5, y - 15 * rng())
        c.strokeStyle = '#bad8ee79'
        c.stroke()
      }
    }
  })
  return new T.MeshBasicMaterial({
    map,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    side: T.DoubleSide,
  })
}

function outsideDoor(root, maps) {
  const anchor = group(root, 0.072, 0.257, 0.575)
  const b = new Batch()
  b.axle(null)
  // Closed door local +X points towards the back wheel. Negative local Z
  // faces the pavement; give that panel the SUV's reflective clear coat.
  const chrome = 0xb3bdca,
    trim = 0x172130
  b.round(0.514, 0.407, 0, 1.023, 0.767, 0.099, 0.046, 0xc9d0dc, M.PAINT, 0, 0, 0, 3)
  b.round(0.511, 0.426, -0.054, 1.001, 0.638, 0.052, 0.026, 0xe6e7ef, M.PAINT, -0.021, 0, 0, 3)
  b.round(0.511, 0.614, -0.072, 1, 0.258, 0.068, 0.032, 0xe9eaea, M.PAINT, -0.14, 0, 0, 3)
  b.round(0.515, 0.168, -0.056, 0.994, 0.104, 0.069, 0.024, 0xc1c8d2, M.PAINT, 0.27)
  b.round(0.515, 0.083, -0.018, 1.009, 0.082, 0.124, 0.019, trim)
  b.box(0.515, 0.134, -0.094, 0.986, 0.017, 0.017, chrome, M.CHROME)
  b.box(0.51, 0.792, 0.002, 1.026, 0.049, 0.103, trim)
  b.box(0.513, 0.808, -0.045, 1.023, 0.012, 0.021, chrome, M.CHROME)
  const a = V(0.027, 0.805, -0.008),
    c = V(0.329, 1.273, 0.094)
  const d = V(1.003, 1.288, 0.085),
    e = V(1.004, 0.804, -0.009)
  b.quad(a, c, d, e, 0x151e2b, M.GLASS)
  for (const [u, v] of [
    [a, c],
    [c, d],
    [d, e],
  ]) {
    b.tube(u, v, 0.026, trim)
    b.tube(u.clone().add(V(0, 0, -0.022)), v.clone().add(V(0, 0, -0.022)), 0.009, chrome, M.CHROME)
  }
  b.ball(0.847, 0.641, -0.105, 0.111, 0.043, 0.008, 0x363b48, M.SOLID, 18)
  b.round(0.853, 0.647, -0.128, 0.198, 0.036, 0.052, 0.016, chrome, M.CHROME)
  b.tube(V(0.115, 0.817, -0.006), V(0.089, 0.901, -0.104), 0.027, trim)
  b.round(0.117, 0.921, -0.154, 0.168, 0.106, 0.202, 0.048, 0xe3e6ed, M.PAINT)
  b.box(0.139, 0.912, -0.252, 0.101, 0.012, 0.017, 0xffefce, M.LIT)
  const layer = surface(maps, true)
  layer.uniforms.paint.value.set(...rgb(0xb3b8bd))
  b.mesh(layer, anchor)
  return anchor
}

function makeDoor(root, window, trim, chrome, black, seat) {
  const door = group(root)
  box(door, trim, 0.528, 0.384, 0, 1.086, 0.672, 0.122, 0.044)
  box(door, seat, 0.538, 0.534, 0.063, 1.04, 0.267, 0.044, 0.022)
  box(door, chrome, 0.51, 0.661, 0.088, 0.961, 0.013, 0.013, 0.006)
  box(door, black, 0.542, 0.711, 0.011, 1.07, 0.04, 0.112)
  box(door, black, 0.076, 0.936, 0.003, 0.053, 0.505, 0.052)
  box(door, black, 1.028, 0.941, 0.003, 0.045, 0.52, 0.048)
  box(door, black, 0.552, 1.18, 0.005, 1.026, 0.042, 0.05)
  box(door, trim, 0.42, 0.526, 0.099, 0.237, 0.085, 0.05, 0.017)
  box(door, chrome, 0.439, 0.538, 0.132, 0.129, 0.016, 0.019, 0.008)
  piece(door, new T.PlaneGeometry(0.94, 0.457), window, 0.55, 0.944, 0)
  return door
}
function makeCabin(root, glow) {
  const trim = paint(0x202631, 0.53),
    chrome = paint(0xb2a288, 0.27, 0.39),
    black = paint(0x101722, 0.7)
  const seat = paint(0x6e3925, 0.68),
    thread = paint(0xa56740, 0.79),
    window = glass()
  const c = group(root)
  const door = makeDoor(c, window, trim, chrome, black, seat)
  door.position.set(-0.528, 0.191, -0.565)
  // View from the centre console across a russet blanket to the open door.
  box(c, trim, -0.692, 0.969, -0.018, 0.212, 1.104, 1.16, 0.077)
  box(c, seat, -0.542, 0.958, -0.026, 0.19, 0.723, 0.984, 0.076)
  box(c, thread, -0.449, 0.958, -0.033, 0.019, 0.652, 0.853, 0.009)
  box(c, seat, -0.455, 0.956, -0.033, 0.037, 0.642, 0.842, 0.018)
  box(c, black, -0.543, 1.344, -0.073, 0.097, 0.187, 0.32, 0.046)
  box(c, seat, -0.522, 1.418, -0.04, 0.221, 0.207, 0.59, 0.078)
  box(c, trim, 0, 0.428, -0.051, 1.29, 0.245, 1.02, 0.119)
  box(c, seat, 0.002, 0.556, 0.039, 1.1, 0.133, 0.91, 0.063)
  box(c, seat, 0.422, 0.59, 0.048, 0.219, 0.138, 0.86, 0.064)
  box(c, seat, -0.394, 0.59, 0.052, 0.225, 0.16, 0.881, 0.07)
  box(c, trim, 0.672, 0.917, -0.42, 0.232, 1.04, 0.342, 0.086)
  box(c, black, 0.569, 1.103, -0.539, 0.118, 0.764, 0.165, 0.045)
  box(c, black, 0, 1.441, -0.563, 1.54, 0.122, 0.142, 0.049)
  box(c, black, -0.515, 1.127, -0.55, 0.099, 0.73, 0.131, 0.04)
  box(c, trim, 0, 1.517, -0.129, 1.64, 0.129, 1.575, 0.061)
  for (const x of [-0.441, -0.381]) {
    box(c, thread, x, 0.63, 0.036, 0.004, 0.007, 0.849, 0.002)
  }
  const blanket = seatCloth()
  const bed = box(c, blanket, 0, 0.645, 0.039, 0.737, 0.073, 0.857, 0.035)
  bed.rotation.y = -0.126
  box(c, blanket, -0.308, 0.69, 0.026, 0.135, 0.131, 0.789, 0.059).rotation.y = -0.106
  box(c, blanket, 0.284, 0.69, 0.071, 0.128, 0.099, 0.863, 0.049).rotation.y = -0.079
  box(c, blanket, -0.026, 0.632, 0.47, 0.745, 0.167, 0.111, 0.053).rotation.y = -0.097
  // A contact shadow is aligned with the seat, not the camera billboard.
  const shadow = piece(
    c,
    new T.PlaneGeometry(0.74, 0.93),
    new T.MeshBasicMaterial({
      map: glow,
      transparent: true,
      color: 0x14050a,
      opacity: 1,
      depthWrite: false,
    }),
    0,
    0.683,
    0.027,
  )
  shadow.rotation.x = -HALF
  const wash = materialSprite(glow, 0xffae5e, 0.47)
  c.add(wash)
  wash.position.set(0.35, 1.34, -0.33)
  wash.scale.set(0.91, 0.65, 1)
  const shade = piece(
    c,
    new T.PlaneGeometry(0.5, 0.64),
    new T.MeshBasicMaterial({
      map: glow,
      transparent: true,
      color: 0x2b181c,
      depthWrite: false,
    }),
    0,
    0.684,
    0.088,
  )
  shade.rotation.x = -HALF
  return { c, door, shadow, shade }
}

export function makePickup(scene, glow, maps) {
  const root = group(scene)
  const outside = group(root)
  const lamp = materialSprite(glow, 0xffbb68, 0.36)
  lamp.position.set(-0.16, 1.22, -0.181)
  lamp.scale.set(1.57, 1.38, 1)
  outside.add(lamp)
  const carDoor = outsideDoor(outside, maps)
  const cabin = makeCabin(root, glow)
  const person = makeVolunteer(root)
  const at = V()
  // Keep light count stable while the camera moves into the cabin.
  const warmth = new T.PointLight(0xffbb77, 1, 3.2, 1.91)
  root.add(warmth)
  function set(u, cat, camera, portrait, aspect) {
    const p = pickupMotion(u)
    const { catX: x, catY: y, catZ: z } = p
    const cabinView = p.cabin
    const scoop = u >= 1.85 && !cabinView
    const close = scoop || cabinView
    outside.visible = !cabinView
    cabin.c.visible = cabinView
    person.root.visible = false
    carDoor.visible = p.door > 0.018 && !cabinView
    carDoor.rotation.y = HALF + 1.08 * p.door
    lamp.material.opacity = p.door * 0.41
    lamp.visible = p.door > 0.025
    const kitty = cat.root
    cat.pose('home', u)
    kitty.visible = true
    kitty.position.set(x, y, z)
    kitty.rotation.y = cabinView
      ? 0.136 * (1 - p.lower) - 0.163 * ease(5.35, 6.69, u)
      : scoop
        ? 0.088 + 0.116 * p.lift
        : mix(PI, 0.09, ease(0.41, 1.91, u))
    kitty.rotation.x = -0.047 * p.grip
    cat.hold(
      cabinView ? 1 - p.lower : p.lift,
      cabinView ? 1 : 0.31 * p.grip,
      close ? 0 : 0.47 * ease(0.36, 0.67, u) * (1 - ease(1.22, 1.82, u)),
    )
    // A taller window may reveal more of the road. In the close shots
    // constrain the vertical framing so even the hood stays out of sight.
    const radius = Math.min(close ? 1.07 : Infinity, Math.max(1, 0.439 / aspect))
    let fov = 0
    if (!close) {
      const out = ease(0, 1.74, u)
      camera.position.set(mix(-1.32, -2.872, out), mix(0.43, 0.698, out), mix(1.39, 3.61, out) * radius)
      at.set(mix(-1.089, 0.098 - 0.39 * portrait, out), mix(0.288, 0.462, out), -0.053)
      fov = mix(53, 79, portrait) - out * 1.8
      warmth.position.set(-0.49, 1.186, 0.65)
      warmth.intensity = 0.24 + p.door * 0.62
    } else if (scoop) {
      const pan = ease(1.85, 4.26, u)
      // As the kitten rises, tilt towards the paws rather than the helper.
      camera.position.set(x - 0.32 + 0.331 * pan, y + 0.221 + pan * 0.039 + 0.184 * p.lift, z + 1.15 * radius)
      at.set(x, y + 0.215 - (0.022 + 0.024 * portrait) * p.lift, z + 0.053)
      fov = mix(30.6 + 2 * p.lift, 44 - 6.4 * p.lift, portrait)
      person.pose(x, y, z, p.crowd, 1 - p.grip, false, 0.044 * p.lift)
      warmth.position.set(x + 0.51, y + 0.536, z + 0.53)
      warmth.intensity = 0.476
    } else {
      const end = ease(5.56, 7.51, u)
      const bob = Math.sin(u * 10.4) * 0.006 * end
      const angle = -0.16 + 0.241 * p.lower + 0.077 * end
      const tilt = 1 - end
      camera.position.set(
        angle,
        y + 0.295 + bob + (0.209 + 0.072 * p.lower) * tilt,
        z + (1.19 - 0.218 * end) * radius,
      )
      at.set(x, y + 0.27 - (0.071 + 0.021 * portrait) * tilt, z + 0.072)
      fov = mix(31 + 2 * tilt, 42 - 5.5 * tilt, portrait)
      if (u < 6.02) {
        // The helper takes a step back and walks towards the driver seat.
        const away = ease(5.63, 6.08, u)
        person.pose(x + 1.07 * away, y, z - 0.893 * p.release, 0.53, p.release, true, 0.036)
      }
      cabin.door.rotation.y = 1.322 * p.door
      cabin.shadow.material.opacity = p.lower * 0.94
      cabin.shade.material.opacity = p.lower * 0.98
      warmth.position.set(-0.277, 1.237, 0.396)
      warmth.intensity = 0.958 - 0.351 * end
    }
    const delta = V().subVectors(camera.position, at)
    return {
      fov,
      yaw: Math.atan2(delta.x, delta.z),
      pitch: Math.atan2(delta.y, Math.hypot(delta.x, delta.z)),
      roll: 0,
      car: cabinView ? null : { x: 1.004, front: p.carFront },
      shadow: cabinView ? 0 : 1 - p.lift,
      travel: Math.max(0, u - 6.06) ** 2 * 3.13,
    }
  }
  return { root, set }
}
