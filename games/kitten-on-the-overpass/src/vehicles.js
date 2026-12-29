import * as T from 'three'
import { FLEET, FLEET_IDS, lateralAt, frontAt, ease, clamp, SPEED, mix } from './route.js'
import { Batch, MAT as M, V, PI, TAU, HALF, rgb, canvasTexture, materialSprite, decal } from './geometry.js'
import { surface } from './surfaces.js'

import { unpack } from './mesh.js'
import cab from '../assets/cab.k3'
import saloon from '../assets/saloon.k3'
import coupe from '../assets/coupe.k3'
import ev from '../assets/ev.k3'
import suv from '../assets/suv.k3'
import hatch from '../assets/hatch.k3'
import mpv from '../assets/mpv.k3'
import van from '../assets/van.k3'
import bus from '../assets/bus.k3'
import tractor from '../assets/tractor.k3'
const shells = { cab, saloon, coupe, ev, suv, hatch, mpv, van, bus, tractor }
const white = 0xffffff,
  tyre = 0x191921,
  well = 0x0f1116,
  silver = 0xc8d0d9,
  glass = 0x111722
const colors = [0xebebe7, 0x34465a, 0xb3b8bd, 0x252831, 0x963534, 0xe4ded3, 0x53718a]
const cabs = [0x35bebb, 0x4ca8bc, 0x22ac9c, 0xc59143, 0x447ec5, 0xb54442, 0x99c747]
const trucks = [0x794038, 0x36537d, 0xedeae4, 0x297b79, 0x783139, 0xb6c6e0, 0xe59449]
const paintFor = (id, i) => (id === 'cab' ? cabs : FLEET[id][4] !== 'saloon' ? trucks : colors)[i % 7]

function wheel(b, s, x, z, r, heavy, lite) {
  const thick = heavy ? 0.31 : 0.225
  const cx = (x - thick * 0.5) * s
  b.axle([r, z])
  b.cyl(cx, r, z, r, thick, tyre, M.TYRE, lite ? 10 : 34, 0, 0, HALF)
  b.axle(null)
  if (lite) return
  const face = s * (x + 0.003)
  const wall = new T.TorusGeometry(r * 0.81, 0.173 * r, 6, 28)
  b.add(wall, 0x1c1a20, M.TYRE, face - s * 0.039, r, z, 1, 1, 0.78, 0, HALF)
  wall.dispose()
  const lip = new T.TorusGeometry(r * 0.676, r * 0.035, 4, 28)
  b.add(lip, 0xb9bec2, M.CHROME, face + s * 0.028, r, z, 1, 1, 0.58, 0, HALF)
  lip.dispose()
  b.cyl(face, r, z, r * 0.71, 0.014, 0x646572, M.CHROME, 24, 0, 0, HALF)
  b.cyl(face + s * 0.01, r, z, r * 0.636, 0.017, well, M.SOLID, 24, 0, 0, HALF)
  b.cyl(face + s * 0.022, r, z, r * 0.48, 0.012, 0x6b6b6c, M.CHROME, 19, 0, 0, HALF)
  b.axle([r, z])
  const count = heavy ? 9 : 5
  for (let j = 0; j < count; j++) {
    const a = (TAU * j) / count
    const y = r + r * 0.359 * Math.cos(a),
      pz = z + r * 0.359 * Math.sin(a)
    b.box(face + s * 0.043, y, pz, 0.03, r * 0.59, r * (heavy ? 0.18 : 0.165), silver, M.CHROME, a + 0.108)
    if (!heavy) b.box(face + s * 0.044, y, pz, 0.036, r * 0.58, r * 0.076, 0xb0b5bb, M.CHROME, a - 0.192)
  }
  b.cyl(face + s * 0.052, r, z, r * 0.204, 0.056, 0x858993, M.CHROME, 16, 0, 0, HALF)
  for (let j = 0; j < 6; j++) {
    const a = (TAU * j) / 6
    b.cyl(
      face + s * 0.084,
      r + r * 0.148 * Math.cos(a),
      z + r * 0.148 * Math.sin(a),
      r * 0.027,
      0.028,
      0xd8dce1,
      M.CHROME,
      5,
      0,
      0,
      HALF,
    )
  }
  b.axle(null)
}
// Material slots used by the converted vehicle meshes, before per-vertex
// cavity shading. Each vertex on a wheel has its own axle index.
const finishes = [
  null,
  [0xffffff, M.PAINT],
  [0x263141, M.GLASS],
  [0x272832, M.TYRE],
  [0xc3c5cb, M.CHROME],
  [0xe8efff, M.LENS],
  [0x1d1f24, M.SOLID],
  [0xff3021, M.RED],
  [0xff8e1e, M.AMBER],
  [0x393a44, M.CHROME],
  [0x82848b, M.CHROME],
  [0x18212b, M.GRILLE],
  [0x202532, M.SOLID],
]
// Headlight centres, inset from the bumper, and plate coordinates.
const alignment = {
  cab: [0.6, 0.699, 0.227, 0.462, 0.008],
  saloon: [0.635, 0.687, 0.196, 0.378, 0.002],
  coupe: [0.681, 0.676, 0.361, 0.366, 0.037],
  ev: [0.702, 0.644, 0.196, 0.428, 0.013],
  suv: [0.725, 1.065, 0.202, 0.626, 0.011],
  hatch: [0.53, 0.698, 0.079, 0.497, 0.014],
  mpv: [0.61, 0.705, 0.165, 0.452, 0.009],
  van: [0.793, 0.934, 0.126, 0.475, 0.015],
  bus: [0.966, 0.854, 0.201, 0.555, -0.111],
  tractor: [0.974, 0.858, 0.065, 0.551, -0.037],
}
function spec(id, shell) {
  const [w, length, height, , family] = FLEET[id]
  const [lampX, lampY, inset, plateY, plateZ] = alignment[shell]
  return {
    id,
    shell,
    half: w * 0.5,
    length,
    height,
    passenger: family === 'saloon',
    lampX,
    lampY,
    facade: length * 0.5 - inset,
    plateY,
    plateZ: length * 0.5 + plateZ,
  }
}

function trailer(b, id, info, lite) {
  const { half: w, length: l, height: h, r } = info
  const front = l * 0.5 - 2.83,
    end = -l * 0.5 + 0.066,
    depth = front - end,
    center = (front + end) * 0.5
  const low = id === 'box' ? 1.137 : 1.235
  b.box(0, 0.87, center, w * 1.57, 0.43, depth, 0x262b36)
  if (id === 'tank') {
    const rad = w * 0.957
    b.cyl(0, 2.36, center, rad, depth - 0.65, 0xa1a4ae, M.CHROME, lite ? 14 : 40, HALF)
    for (const s of [-1, 1])
      b.ball(0, 2.36, center + s * (depth * 0.5 - 0.326), rad, rad, 0.326, 0xb1b7bd, M.CHROME, 22)
    for (let i = 0; i < 7; i++)
      b.cyl(
        0,
        2.36,
        center + (i / 6 - 0.5) * (depth - 0.85),
        rad + 0.021,
        0.061,
        0x6e7583,
        M.CHROME,
        lite ? 14 : 40,
        HALF,
      )
    b.box(0, h - 0.23, center, 1.05, 0.086, depth - 0.59, 0x373e4b)
    b.box(0, h - 0.135, center, 0.79, 0.067, depth - 0.56, 0x6a6f78, M.CHROME)
  } else {
    b.box(0, low - 0.088, center, w * 1.951, 0.203, depth, 0x454957)
    const color = id === 'semi' ? 0x803d32 : id === 'reefer' ? 0xc4ccd7 : 0x6a829a
    b.box(0, (h + low) * 0.5, center, w * 1.947, h - low, depth, color, M.CORRUGATED)
    for (let s of [-1, 1]) {
      b.box(s * w * 0.98, h - 0.082, center, 0.075, 0.134, depth, 0x747c89, M.CHROME)
      b.box(s * w * 0.978, low + 0.047, center, 0.072, 0.087, depth, 0x847983, M.STRIPE)
      for (let z of [end + 0.067, front - 0.067])
        b.box(s * w * 0.97, (low + h) * 0.5, z, 0.083, h - low, 0.131, 0x676c70, M.CHROME)
      if (!lite) {
        for (let j = 0; j < depth - 1; j += 1.63)
          b.box(s * w, low - 0.101, end + j + 0.45, 0.058, 0.049, 0.106, 0xffad46, M.LIT)
        for (let y of [0.465, 0.678])
          b.box(0.915 * s * w, y, center + 0.68, 0.088, 0.105, depth * 0.35, 0x6d798c, M.CHROME)
      }
    }
    if (id === 'reefer') b.round(0, h - 0.525, front + 0.108, 1.62, 0.81, 0.31, 0.08, 0x696966, M.GRILLE)
  }
  for (const s of [-1, 1]) {
    const x = w * s
    const axles = id === 'box' ? [] : id === 'tank' ? [1.31, 2.6] : [1.32, 2.59, 3.86]
    if (s < 0) for (const off of axles) info.axles.push(end + off)
    for (const off of axles) {
      const z = end + off
      b.cyl(x * 0.761, r, z, r + 0.063, 0.308, well, M.SOLID, 18, 0, 0, HALF)
      wheel(b, s, w - 0.056, z, r, true, lite)
      b.box(x * 0.798, 0.539, z - r - 0.12, 0.47, 0.702, 0.035, 0x1a1b23)
    }
    b.box(x * 0.83, 0.716, end, 0.385, 0.14, 0.152, 0xd92c20, M.RED)
  }
}

function chassis(pack, info, lite) {
  const { attributes: a, normals: n, position: p, indices, info: body } = pack
  const { length, id, shell } = info
  const zShift = (length - body.length) * 0.5
  const b = new Batch()
  b.axle(null)
  const axleCenters = body.axles.map((z) => [body.radius, z + zShift])
  info.r = body.radius
  info.axles = axleCenters.map((c) => c[1])
  // Compact distant models so mirror passes touch fewer vertices.
  const index = indices[lite ? 1 : 0]
  const remap = new Int32Array(body.vertices).fill(-1)
  let next = 0
  for (const v of index) {
    let j = remap[v]
    if (j === -1) {
      j = remap[v] = next++
      const k = v * 3
      const [value, material] = finishes[a[k]]
      const ao = 0.233 + (0.767 * a[k + 1]) / 255
      let y = p[k + 1]
      if (shell === 'tractor' && y > 2.31)
        y = 2.31 + ((y - 2.31) * (info.height - 2.31)) / (body.height - 2.31)
      b.wheel = a[k + 2] ? axleCenters[a[k + 2] - 1] : null
      const col =
        (Math.round((value >> 16) * ao) << 16) +
        (Math.round(((value >> 8) & 255) * ao) << 8) +
        Math.round((value & 255) * ao)
      b.vertex(
        p[k],
        y,
        p[k + 2] + zShift,
        n[k] / 127,
        n[k + 1] / 127,
        n[k + 2] / 127,
        col,
        material,
        ao,
        b.wheel ? 1 : 0,
      )
    }
    b.index.push(j)
  }
  b.axle(null)
  if (shell === 'tractor') {
    trailer(b, id, info, lite)
    const nose = info.length * 0.5
    for (const s of [-1, 1]) {
      const k = s * info.half
      const visor = 2.31 + (info.height - 2.31) * 0.421
      b.box(k * 0.694, visor, nose - 0.056, 0.208, 0.092, 0.178, 0x252a35)
      b.box(k * 0.694, visor, nose + 0.036, 0.159, 0.035, 0.016, 0xffdfa0, M.LIT)
      b.box(k * 0.986, 1.16, nose - 1.557, 0.043, 0.092, 0.163, 0xf6a941, M.LIT)
      b.box(k * 0.903, 0.479, nose - 0.149, 0.147, 0.056, 0.081, 0xd5d6d8, M.CHROME)
    }
    if (!lite) {
      // A recessed grille with wet metal bars, a hand rail and service steps.
      for (let j = 0; j < 8; j++) {
        const y = 0.782 + 0.162 * j
        const width = 1.386 - 0.079 * Math.abs(3.35 - j)
        const offset = j < 3 ? -0.042 : 0.001
        b.box(0, y, nose + offset, width, 0.034, 0.033, 0x586270, M.CHROME, -0.19)
        b.box(0, y + 0.022, nose + offset, width, 0.008, 0.032, 0xbdc3ce, M.CHROME, -0.41)
      }
      b.box(0, 2.004, nose, 1.467, 0.037, 0.057, 0xa8b5be, M.CHROME)
      b.box(0, 0.388, nose - 0.103, 1.766, 0.066, 0.125, 0x353e46)
      for (let j = -3; j <= 3; j++)
        b.box(j * 0.124, 0.394, nose - 0.037, 0.093, 0.022, 0.032, 0x929eac, M.CHROME)
    }
  }
  if (id === 'cab') {
    b.round(0, info.height + 0.089, -0.16, 0.605, 0.147, 0.27, 0.038, 0xf5ffdd, M.LIT)
    b.box(0, info.height + 0.022, -0.16, 0.684, 0.041, 0.309, 0x202f39)
    b.box(0, info.height + 0.094, -0.021, 0.444, 0.087, 0.014, 0x026553, M.LIT)
  }
  for (const s of [-1, 1]) {
    // Running lights and turn signals share the position of the actual lamps.
    b.ball(
      s * (info.lampX + 0.132),
      info.lampY + 0.004,
      info.facade + 0.008,
      0.028,
      0.017,
      0.013,
      0x909291,
      s < 0 ? M.BLINK_L : M.BLINK_R,
      8,
    )
    if (!lite) {
      b.box(s * info.half * 0.72, 0.179, 0, info.half * 0.145, 0.079, info.length * 0.44, 0x1e2124)
    }
  }
  return b.geometry()
}

function numberPlate(color, text) {
  return canvasTexture(192, 52, (ctx, w, h) => {
    ctx.fillStyle = color
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = '#e4e6d8'
    ctx.strokeRect(3, 3, w - 6, h - 6)
    ctx.fillStyle = color === '#1553a5' ? '#eee' : '#183332'
    ctx.font = 'bold 35px "Microsoft YaHei","PingFang SC",sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(text, w / 2, 39, w - 14)
  })
}
function makeLights(map, group) {
  const flare = materialSprite(map, 0xffd596, 0.64),
    core = materialSprite(map, 0xfff8db, 0.91)
  const beacon = materialSprite(map, 0xff8924, 0)
  group.add(flare, core, beacon)
  return { flare, core, beacon }
}
function placeLights(lights, s, info, front, blink) {
  const { lampX: x, lampY: y, facade: z } = info
  const { flare, core, beacon } = lights
  const strength = 0.459 + 0.541 * ease(0.25, 5.1, front)
  flare.position.set(s * x, y, z + 0.18)
  core.position.set(s * x, y, z + 0.135)
  const spread = (info.passenger ? 1 : 1.15) * (1.27 + clamp(front / 11.8, 0, 4.1))
  flare.scale.set(spread * 1.87, spread * 1.59, 1)
  core.scale.set(spread * 0.769, spread * 0.675, 1)
  flare.material.opacity = (0.622 - 0.274 * ease(17, 45, front)) * strength
  core.material.opacity = 1.004 * strength
  beacon.visible = blink === s
  if (beacon.visible) {
    beacon.position.set(s * (x + 0.256), y + 0.109, z + 0.263)
    beacon.material.opacity = 1.42
    beacon.scale.set(spread * 1.28, spread * 0.97, 1)
  }
}

export function makeFleet(scene, maps, glow) {
  const models = new Map(),
    buffers = new Map()
  const plates = [
    numberPlate('#1553a5', '沪A·K7258'),
    numberPlate('#88dc94', '沪A·D03816'),
    numberPlate('#1553a5', '沪B·90368'),
    numberPlate('#edb135', '沪C·87635'),
    numberPlate('#1553a5', '沪D·K6913'),
  ]
  function fetchModel(id, lite) {
    const key = id + (lite ? '-low' : '')
    if (!models.has(key)) {
      const shell = shells[id] ? id : 'tractor'
      if (!buffers.has(shell)) buffers.set(shell, unpack(shells[shell]))
      const info = spec(id, shell)
      models.set(key, { info, geo: chassis(buffers.get(shell), info, lite) })
    }
    return models.get(key)
  }
  const slots = []
  function allocate() {
    const group = new T.Group()
    scene.add(group)
    const mat = surface(maps, true)
    const body = new T.Mesh(fetchModel('cab', true).geo, mat)
    group.add(body)
    const plate = decal(plates[0], 0.442, 0.141, 0, 0.39, 0, group)
    const slot = { group, mat, body, plate, lights: [makeLights(glow, group), makeLights(glow, group)] }
    slots.push(slot)
    return slot
  }
  function place(slot, id, paint, x, front, time, speed, turn = 0, yaw = 0, opposite = false) {
    const lite = front > 33 || opposite
    const { info, geo } = fetchModel(id, lite)
    const { group, body, mat, lights, plate } = slot
    group.visible = true
    group.position.set(x, 0, -front - info.length * 0.5)
    group.rotation.y = opposite ? PI : yaw
    body.geometry = geo
    slot.low = lite ? geo : fetchModel(id, true).geo
    slot.high = geo
    slot.otherSide = opposite
    const u = mat.uniforms
    u.paint.value.set(...rgb(paintFor(id, paint)))
    u.spin.value = ((time * speed) / info.r) % TAU
    u.scroll.value = (time * SPEED) % 23
    const blink = time % 0.51 < 0.29 && front > 4 ? turn : 0
    u.blink.value = blink
    plate.visible = !lite
    if (!lite) {
      plate.position.set(0, info.plateY, info.plateZ)
      plate.material.map =
        plates[id === 'ev' ? 1 : !info.passenger ? 3 : paint % 3 === 0 ? 2 : paint % 3 === 1 ? 4 : 0]
    }
    lights.forEach((light, i) => {
      light.flare.visible = !opposite && front < 61
      light.core.visible = !opposite
      if (!opposite) placeLights(light, i * 2 - 1, info, front, blink)
      else light.beacon.visible = false
    })
    return info
  }
  const preview = [
    ['cab', -2.95, 6.1, 0],
    ['suv', 3.03, 9.1, 1],
    ['semi', -3.11, 29, 2],
    ['ev', 1.16, 21, 4],
    ['saloon', 3.1, 44, 3],
    ['box', -0.18, 59, 3],
    ['coupe', -3.09, 82, 3],
    ['mpv', 3.06, 70, 3],
  ]
  function update(g, elapsed, road, menu, pickup) {
    let i = 0,
      k = 0
    const lamps = road.uniforms.lamps.value,
      sizes = road.uniforms.sizes.value
    const get = () => slots[i++] || allocate()
    function reflect(info, x, f) {
      if (k >= 8 || f > 87) return
      lamps[k].set(x, -f, info.lampX, info.lampY)
      sizes[k].set(info.half, info.length, info.passenger ? 1 : 1.13, 0)
      k++
    }
    if (pickup) {
      if (pickup.car) {
        const { x, front } = pickup.car
        const slot = get()
        const info = place(slot, 'suv', 2, x, front, -front, 1)
        const blink = g.clock % 0.64 < 0.332
        for (const [j, light] of slot.lights.entries()) {
          const side = j * 2 - 1
          placeLights(light, side, info, front, blink ? side : 0)
          // The close insert sees the SUV at an oblique angle. Mount each
          // sprite on its lens instead of in front of the whole bumper.
          light.flare.position.set(side * 0.724, 0.987, info.facade + 0.03)
          light.core.position.set(side * 0.724, 0.987, info.facade + 0.039)
          light.beacon.position.set(side * 0.79, 0.995, info.facade - 0.012)
          light.beacon.scale.set(0.674, 0.483, 1)
          if (side === 1 && front < 3.9)
            light.flare.visible = light.core.visible = light.beacon.visible = false
          light.core.material.opacity *= 0.83
          light.flare.material.opacity *= 0.58
        }
        reflect(info, x, front)
      }
    } else if (menu) {
      for (const [id, x, front, paint] of preview) {
        const info = place(get(), id, paint, x, front, 0, 0, 0, -0.048 * x)
        reflect(info, x, front)
      }
    } else {
      const t =
        g.t +
        (g.scene !== 'run'
          ? Math.min(0.228, g.clock) * 0.375 + Math.min(2.8, Math.max(0, g.clock - 0.228) * 4.9)
          : 0)
      for (const car of g.course.traffic) {
        const front = frontAt(car, t)
        if (front > 146 || front < -car.len - 4.5) continue
        if (g.scene !== 'run' && (g.clock > 0.271 || car.id !== g.hit?.car)) continue
        const x = lateralAt(car, front)
        const yaw = (lateralAt(car, front - 0.5) - lateralAt(car, front + 0.5)) * 1.15
        reflect(place(get(), car.type, car.paint, x, front, t, car.v - SPEED, car.turn, yaw), x, front)
      }
    }
    // Vehicles across the barrier show their red tail lamps.
    for (let j = 0; j < 6; j++) {
      const z = ((j * 19.36 + elapsed * (j % 2 ? 13 : 17)) % 118) - 9
      const id = FLEET_IDS[(j * 3 + 1) % FLEET_IDS.length]
      place(get(), id, j, 7.55 + (j % 2) * 3.18, z, elapsed, 18, 0, 0, true)
    }
    for (; i < slots.length; i++) slots[i].group.visible = false
    for (; k < lamps.length; k++) lamps[k].w = 0
  }
  // The reflected image is deliberately softer than the real car. Keep
  // the light sources but don't process all the rim spokes or number plates.
  function mirror(enabled) {
    for (const slot of slots) {
      if (!slot.group.visible) continue
      slot.body.geometry = enabled ? slot.low : slot.high
      slot.body.visible = !enabled || !slot.otherSide
      slot.plate.visible = !enabled && slot.high !== slot.low
    }
  }
  return {
    update,
    mirror,
    details: (id) => fetchModel(id, false).info,
    prewarm: (id) => {
      fetchModel(id, true)
      fetchModel(id, false)
    },
  }
}
