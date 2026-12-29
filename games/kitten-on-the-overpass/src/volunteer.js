import * as T from 'three'
import { V, HALF, TAU, canvasTexture } from './geometry.js'
import { randomFrom, mix } from './route.js'

// The rescue insert is filmed at kitten height. Use a real two-bone chain
// and lock both palms to the underside of the same kitten as it is lifted.
const up = V(0, 1, 0)
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  parent.add(g)
  g.position.set(x, y, z)
  return g
}
export function piece(parent, geometry, material, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(geometry, material)
  parent.add(o)
  o.position.set(x, y, z)
  return o
}
export const paint = (color, roughness = 0.65, metalness = 0) =>
  new T.MeshStandardMaterial({ color, roughness, metalness })
const mobileSphere = new T.SphereGeometry(1, 20, 14)
export function soft(parent, mat, x, y, z, w, h, d, angle = 0) {
  const obj = piece(parent, mobileSphere, mat, x, y, z)
  obj.scale.set(w, h, d)
  obj.rotation.z = angle
  return obj
}
function cord(parent, material, points, radius, sides = 7) {
  const curve = new T.CatmullRomCurve3(points.map((p) => V(...p)))
  return piece(parent, new T.TubeGeometry(curve, points.length * 4, radius, sides, false), material)
}

// Elliptic cross-sections in metres. The varying radius gives the folds
// of the waterproof sleeves a real silhouette and a continuous highlight.
function tailor(material, parent, rings, fold = 0.01, segments = 32) {
  const p = [],
    uv = [],
    index = []
  for (let i = 0; i < rings.length; i++) {
    const [y, w, d, z = 0, x = 0] = rings[i]
    for (let j = 0; j < segments; j++) {
      const a = (j * TAU) / segments
      const k =
        1 +
        fold *
          (Math.sin(5 * a + y * 13) + 0.62 * Math.cos(7 * a - 27 * y) + 0.236 * Math.cos(13 * a + 61 * y))
      p.push(
        x + w * k * Math.sin(a),
        y + fold * w * 0.77 * Math.sin(a * 3 + i * 0.64),
        z + d * k * Math.cos(a),
      )
      uv.push(j / segments, y)
      if (i) {
        const h = (i - 1) * segments + j,
          t = (i - 1) * segments + ((j + 1) % segments)
        index.push(h, t, h + segments, t, t + segments, h + segments)
      }
    }
  }
  const shape = new T.BufferGeometry()
  shape.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  shape.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  shape.setIndex(index)
  shape.computeVertexNormals()
  return piece(parent, shape, material)
}

function fabrics() {
  const rng = randomFrom(12012)
  const thread = canvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#ededed'
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 256; i += 4) {
      ctx.fillStyle = '#e1e1e1'
      ctx.fillRect(0, i, w, 1)
      ctx.fillStyle = '#fcfcfc'
      ctx.fillRect(i, 0, 1, h)
    }
    for (let i = 0; i < 2300; i++) {
      ctx.fillStyle = rng() > 0.51 ? '#c5c5c5' : '#ffffff'
      ctx.fillRect(w * rng(), h * rng(), 1.5, 1.1)
    }
    // Faint, uneven wet ripstop fibres and short drops in the highlights.
    for (let i = 0; i < 27; i++) {
      const x = w * rng(),
        y = h * rng()
      ctx.fillStyle = '#a9a9a9'
      ctx.beginPath()
      ctx.ellipse(x, y, 1.3, 2 + rng() * 3, 0.063, 0, TAU)
      ctx.fill()
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(x - 1, y - 1, 1, 2)
    }
  })
  thread.colorSpace = T.NoColorSpace
  thread.wrapS = thread.wrapT = T.RepeatWrapping
  thread.repeat.set(2.78, 3.5)
  const fabric = (color, r, bump) => {
    const m = paint(color, r)
    m.map = thread
    m.bumpMap = thread
    m.bumpScale = bump * 4
    return m
  }
  return {
    coat: fabric(0xc3792b, 0.49, 0.00046),
    yoke: fabric(0x27394a, 0.54, 0.00038),
    hem: fabric(0x75421b, 0.56, 0.00036),
    zip: paint(0x302a27, 0.48, 0.24),
    silver: paint(0xd7d9c7, 0.45, 0.38),
    pants: fabric(0x273342, 0.8, 0.00029),
    sole: paint(0x0a111c, 0.78),
    glove: fabric(0x32313a, 0.6, 0.00024),
    leather: fabric(0x624436, 0.63, 0.00023),
    lining: fabric(0x563726, 0.61, 0.00031),
    trim: paint(0xefbd71, 0.47, 0.04),
  }
}

function jacket(root, m) {
  const g = group(root)
  tailor(
    m.coat,
    g,
    [
      [-0.07, 0.197, 0.146],
      [-0.061, 0.215, 0.16],
      [-0.04, 0.218, 0.161],
      [-0.03, 0.214, 0.154],
      [-0.019, 0.221, 0.16],
      [0.02, 0.208, 0.148],
      [0.065, 0.212, 0.142],
      [0.108, 0.202, 0.157],
      [0.138, 0.209, 0.149],
      [0.18, 0.204, 0.159],
      [0.22, 0.208, 0.156],
      [0.26, 0.211, 0.149],
      [0.312, 0.226, 0.162],
      [0.371, 0.241, 0.155],
      [0.411, 0.253, 0.143],
      [0.46, 0.251, 0.138],
      [0.501, 0.217, 0.134],
      [0.536, 0.142, 0.119],
      [0.55, 0.07, 0.079],
    ],
    0.028,
    48,
  )
  // Shoulder yoke, raised storm collar, zipper teeth and reflective tape.
  tailor(
    m.yoke,
    g,
    [
      [0.401, 0.252, 0.148],
      [0.431, 0.259, 0.153],
      [0.483, 0.249, 0.153],
      [0.504, 0.232, 0.147],
      [0.538, 0.175, 0.131],
      [0.558, 0.126, 0.116],
      [0.648, 0.121, 0.11],
      [0.67, 0.057, 0.056],
    ],
    0.022,
  )
  tailor(
    m.silver,
    g,
    [
      [0.393, 0.257, 0.155],
      [0.408, 0.26, 0.155],
    ],
    0.022,
  )
  tailor(
    m.coat,
    g,
    [
      [0.501, 0.163, 0.124, 0.022],
      [0.51, 0.17, 0.149, 0.011],
      [0.568, 0.148, 0.154],
      [0.611, 0.131, 0.144],
      [0.637, 0.129, 0.128],
    ],
    0.026,
  )
  // The only geometry above the storm collar is the back of the hood.
  // Keep it above the shot, even when the helper reaches into the car.
  const hood = tailor(m.yoke, g, [
    [0.637, 0.121, 0.117],
    [0.665, 0.131, 0.133],
    [0.743, 0.135, 0.126],
    [0.86, 0.092, 0.097],
    [0.88, 0.021, 0.021],
  ])
  hood.name = 'Rain hood'
  cord(
    g,
    m.zip,
    [
      [0, -0.053, 0.168],
      [0, 0.122, 0.162],
      [0, 0.217, 0.164],
      [0, 0.333, 0.169],
      [0, 0.433, 0.16],
      [0, 0.5, 0.149],
      [0, 0.609, 0.154],
    ],
    0.008,
  )
  cord(
    g,
    m.trim,
    [
      [0.011, -0.061, 0.164],
      [0.01, 0.118, 0.162],
      [0.011, 0.316, 0.17],
      [0.012, 0.445, 0.161],
      [0.012, 0.605, 0.153],
    ],
    0.0018,
  )
  soft(g, m.silver, 0, 0.424, 0.171, 0.011, 0.026, 0.006)
  cord(
    g,
    m.zip,
    [
      [0, 0.488, 0.153],
      [0, 0.531, 0.162],
      [0, 0.59, 0.157],
      [0, 0.628, 0.134],
    ],
    0.0084,
  )
  for (const s of [-1, 1]) {
    cord(
      g,
      m.hem,
      [
        [0.176 * s, 0.182, 0.103],
        [0.148 * s, 0.121, 0.119],
        [0.125 * s, 0.055, 0.134],
        [0.107 * s, -0.016, 0.146],
      ],
      0.006,
    )
    cord(
      g,
      m.yoke,
      [
        [0.092 * s, 0.538, 0.12],
        [0.12 * s, 0.42, 0.153],
        [0.115 * s, 0.347, 0.151],
      ],
      0.003,
    )
    soft(g, m.zip, 0.115 * s, 0.35, 0.155, 0.006, 0.017, 0.006)
  }
  // A small embroidered paw on the raincoat.
  soft(g, m.trim, 0.131, 0.305, 0.139, 0.023, 0.014, 0.004)
  for (let k = 0; k < 4; k++) {
    const a = -1.22 + k * 0.8
    soft(
      g,
      m.trim,
      0.131 + 0.026 * Math.sin(a),
      0.314 + 0.022 * Math.cos(a),
      0.14 - 0.008 * Math.sin(a),
      0.006,
      0.009,
      0.004,
      -a * 0.35,
    )
  }
  return g
}

function glove(root, m, side) {
  const hand = group(root)
  hand.scale.x = side
  // Local left and right hands use the same grip, mirrored at the wrist.
  // Four separate fingers curl under the belly between the pairs of paws.
  soft(hand, m.glove, 0.116, 0.123, -0.043, 0.048, 0.056, 0.058, 0.51)
  soft(hand, m.leather, 0.095, 0.094, -0.044, 0.048, 0.037, 0.052, 0.45)
  soft(hand, m.glove, 0.131, 0.142, -0.057, 0.048, 0.034, 0.058, -0.25)
  const fingers = []
  for (let i = 0; i < 4; i++) {
    const z = -0.011 - i * 0.021
    const joint = group(hand, 0.085, 0.087, z)
    const r = 0.0126 - i * 0.00074
    const len = [0.072, 0.079, 0.074, 0.062][i]
    cord(
      joint,
      m.leather,
      [
        [0.012, 0.007, 0],
        [-0.009, -0.007, 0],
        [-len * 0.64, -0.008, 0],
        [-len, 0.001, 0],
      ],
      r,
      10,
    )
    soft(joint, m.lining, -len * 0.32, 0.001, 0, 0.013, 0.008, r * 1.01)
    soft(joint, m.leather, -len, 0.001, 0, r, r, r)
    fingers.push(joint)
  }
  const thumb = group(hand, 0.119, 0.118, -0.007)
  cord(
    thumb,
    m.glove,
    [
      [0, 0, -0.028],
      [-0.011, 0.008, 0.006],
      [-0.018, 0.026, 0.022],
      [-0.021, 0.05, 0.026],
    ],
    0.018,
    12,
  )
  soft(thumb, m.glove, -0.025, 0.046, 0.025, 0.015, 0.024, 0.018, 0.24)
  cord(
    hand,
    m.hem,
    [
      [0.149, 0.119, -0.068],
      [0.162, 0.132, -0.038],
      [0.149, 0.133, -0.006],
    ],
    0.0019,
  )
  return {
    hand,
    update(open) {
      hand.position.set(side * open * 0.194, 0.025 + 0.31 * open, -0.091 * open)
      for (const [i, bone] of fingers.entries()) bone.rotation.z = open * (0.62 + i * 0.04)
      thumb.rotation.x = -0.24 * open
    },
  }
}

function sleeve(parent, m) {
  const base = group(parent)
  const upper = group(base)
  tailor(
    m.coat,
    upper,
    [
      [0, 0.062, 0.058],
      [0.024, 0.083, 0.083],
      [0.066, 0.102, 0.093],
      [0.098, 0.092, 0.091],
      [0.127, 0.095, 0.098],
      [0.171, 0.096, 0.091],
      [0.198, 0.094, 0.094],
      [0.214, 0.1, 0.098],
      [0.223, 0.091, 0.088],
      [0.246, 0.097, 0.096],
      [0.263, 0.094, 0.099],
      [0.31, 0.088, 0.087],
      [0.341, 0.089, 0.081],
      [0.361, 0.071, 0.07],
    ],
    0.043,
  )
  soft(upper, m.coat, 0, 0.036, 0, 0.085, 0.09, 0.081)
  soft(upper, m.coat, 0, 0.324, 0, 0.086, 0.078, 0.082)
  tailor(
    m.yoke,
    upper,
    [
      [0.02, 0.09, 0.086],
      [0.066, 0.108, 0.1],
      [0.115, 0.103, 0.099],
      [0.146, 0.105, 0.101],
    ],
    0.025,
  )
  const lower = group(base)
  tailor(
    m.coat,
    lower,
    [
      [-0.017, 0.058, 0.058],
      [0.002, 0.073, 0.068],
      [0.022, 0.082, 0.085],
      [0.046, 0.087, 0.083],
      [0.071, 0.077, 0.08],
      [0.091, 0.087, 0.085],
      [0.118, 0.079, 0.077],
      [0.14, 0.08, 0.074],
      [0.165, 0.077, 0.08],
      [0.184, 0.077, 0.075],
      [0.209, 0.071, 0.074],
      [0.225, 0.081, 0.077],
      [0.253, 0.066, 0.063],
      [0.267, 0.058, 0.058],
      [0.273, 0.054, 0.052],
    ],
    0.043,
  )
  tailor(
    m.silver,
    lower,
    [
      [0.131, 0.083, 0.082],
      [0.155, 0.083, 0.081],
    ],
    0.023,
  )
  tailor(
    m.yoke,
    lower,
    [
      [0.243, 0.079, 0.078],
      [0.263, 0.077, 0.077],
      [0.27, 0.073, 0.072],
      [0.3, 0.062, 0.06],
      [0.308, 0.053, 0.054],
    ],
    0.016,
  )
  tailor(
    m.zip,
    lower,
    [
      [0.263, 0.078, 0.079],
      [0.269, 0.078, 0.078],
    ],
    0.014,
  )
  tailor(
    m.zip,
    lower,
    [
      [0.292, 0.068, 0.068],
      [0.299, 0.065, 0.066],
    ],
    0.014,
  )
  soft(lower, m.glove, 0, 0.32, 0, 0.049, 0.066, 0.052)
  return { upper, lower }
}

function limb(part, a, b, span) {
  const d = V().subVectors(b, a)
  part.position.copy(a)
  part.scale.y = d.length() / span
  part.quaternion.setFromUnitVectors(up, d.normalize())
}
function leg(root, m, side) {
  const g = group(root)
  const shadow = piece(
    g,
    new T.PlaneGeometry(0.41, 0.56),
    new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0.89,
      color: 0x03040c,
      depthWrite: false,
      map: m.footprint,
    }),
  )
  shadow.rotation.x = -HALF
  const thigh = group(g),
    shin = group(g)
  tailor(
    m.pants,
    thigh,
    [
      [-0.02, 0.08, 0.094],
      [0.051, 0.104, 0.116],
      [0.109, 0.107, 0.107],
      [0.158, 0.101, 0.103],
      [0.21, 0.095, 0.091],
      [0.236, 0.098, 0.095],
      [0.271, 0.09, 0.09],
      [0.333, 0.087, 0.086],
      [0.368, 0.082, 0.087],
      [0.41, 0.076, 0.078],
    ],
    0.05,
  )
  soft(thigh, m.pants, 0, 0.398, 0, 0.081, 0.079, 0.083)
  tailor(
    m.pants,
    shin,
    [
      [0, 0.071, 0.066],
      [0.02, 0.081, 0.077],
      [0.047, 0.074, 0.086],
      [0.103, 0.072, 0.081],
      [0.162, 0.068, 0.074],
      [0.232, 0.067, 0.067],
      [0.286, 0.06, 0.061],
      [0.304, 0.069, 0.067],
      [0.32, 0.064, 0.063],
      [0.364, 0.066, 0.066],
    ],
    0.035,
  )
  const sole = group(g)
  soft(sole, m.sole, 0, 0.037, 0.052, 0.072, 0.032, 0.159)
  soft(sole, m.glove, 0, 0.069, 0.05, 0.07, 0.052, 0.153)
  soft(sole, m.glove, 0, 0.108, -0.016, 0.068, 0.092, 0.087)
  soft(sole, m.sole, 0, 0.064, 0.146, 0.061, 0.033, 0.056)
  for (let i = 0; i < 4; i++)
    cord(
      sole,
      m.sole,
      [
        [-0.05, 0.111 + i * 0.009, 0.096 - i * 0.017],
        [0, 0.121 + i * 0.01, 0.102 - i * 0.017],
        [0.05, 0.111 + i * 0.009, 0.096 - i * 0.017],
      ],
      0.004,
    )
  return {
    g,
    pose(hip, crouch) {
      const x = hip.x
      const foot = V(x + side * (0.163 + 0.083 * crouch), 0.125, hip.z + crouch * (side < 0 ? 0.202 : -0.295))
      const knee = V(
        x + side * (0.157 + 0.094 * crouch),
        mix((hip.y + 0.13) * 0.5, side < 0 ? 0.49 : 0.075, crouch),
        hip.z + 0.13 + crouch * 0.226,
      )
      limb(thigh, V(x + 0.128 * side, hip.y, hip.z), knee, 0.404)
      limb(shin, knee, foot, 0.383)
      sole.position.set(foot.x, -0.005, foot.z)
      shadow.position.set(foot.x, 0.003, foot.z + 0.033)
      sole.rotation.y = side * (0.16 + 0.28 * crouch)
    },
  }
}

export function makeVolunteer(parent) {
  const root = group(parent),
    m = fabrics(),
    body = jacket(root, m)
  m.footprint = canvasTexture(64, 64, (c, w, h) => {
    const soft = c.createRadialGradient(32, 32, 4, 32, 32, 32)
    soft.addColorStop(0, '#ffffff')
    soft.addColorStop(0.43, '#ffffffc8')
    soft.addColorStop(1, '#ffffff00')
    c.fillStyle = soft
    c.fillRect(0, 0, w, h)
  })
  const hands = [-1, 1].map((side) => ({
    side,
    ...glove(root, m, side),
    ...sleeve(root, m),
    leg: leg(root, m, side),
  }))
  function pose(x, y, z, crouch, open, cabin, lean = 0) {
    root.visible = true
    root.position.set(x, 0, z)
    const hip = body.position
    // Keep feet and hips outside the sill. Only lean the shoulders and
    // extend the forearms as the kitten moves from the open door to the seat.
    if (cabin) {
      hip.set(lean, 0.938, Math.min(-0.821 - z, -0.647))
      body.rotation.x = mix(0.215, 0.726, Math.max(0, Math.min(1, (0.87 - y) / 0.188)))
    } else {
      hip.set(lean, mix(0.821, 0.29, crouch), -0.45 + 0.078 * crouch - 0.155 * open)
      body.rotation.x = 0.09 + crouch * 0.177 + lean * 0.48
    }
    body.rotation.z = lean * -0.16
    const pivot = V(0, y, 0)
    for (const { side, hand, update, upper, lower, leg } of hands) {
      leg.pose(hip, cabin ? 0 : crouch)
      update(open)
      hand.position.add(pivot)
      // Both elbows solve the shoulder/wrist triangle in a plane biased
      // outwards and back so the sleeves never cross the kitten's face.
      const wrist = V(0.143 * side, 0.16, -0.069).add(hand.position)
      const shoulder = V(0.224 * side, 0.454, 0)
        .applyQuaternion(body.quaternion)
        .add(hip)
      const d = V().subVectors(wrist, shoulder)
      const len = d.length()
      d.normalize()
      const axis = V(0.72 * side, -1, -0.32)
      axis.addScaledVector(d, -axis.dot(d)).normalize()
      const bend = Math.sqrt(Math.max(0.0008, 0.339 ** 2 - len * len * 0.25))
      const elbow = V().lerpVectors(shoulder, wrist, 0.5).addScaledVector(axis, bend)
      limb(upper, shoulder, elbow, 0.337)
      limb(lower, elbow, wrist, 0.337)
    }
  }
  return { root, pose }
}
