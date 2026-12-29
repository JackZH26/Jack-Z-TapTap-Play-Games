// Four funeral offices. All dimensions are fractions of posed height, measured
// in the spine and skull frames of the existing glTFs. No baked screen elements.
import * as T from 'three'
import { headMount } from './bearing.js'
import { v, TAU, gold, brass, bone } from './geometry.js'
import { face, jewel } from './steel.js'
const { sin, cos, PI } = Math
const velvet = 0x65132d,
  oxblood = 0x3d1621,
  stain = 0xc52821,
  bronze = 0x855233,
  black = 0x201c27,
  iron = 0x475461,
  pewter = 0x9eabb7,
  marine = 0x183757,
  ice = 0x58dcff,
  agate = 0x224b4b,
  verdigris = 0x18766d,
  glass = 0x46edc6
function stroke(b, points, r, t, m = 13, sides = 5) {
  for (let j = 1; j < points.length; j++) b.rod(points[j - 1], points[j], r, t, m, r, sides)
}
function swag(b, a, h, c, r, t, m = 13, count = 9, bead = 0) {
  const arc = new T.QuadraticBezierCurve3(a, h, c)
  const pp = arc.getPoints(count)
  stroke(b, pp, r, t, m, 4)
  if (bead)
    for (let j = 1; j < count; j++) {
      const p = pp[j]
      b.rock(p.x, p.y, p.z, r * 2.39, r * 2.39, r * 2.39, j % 2 ? bead : bone, j % 3 ? 13 : 16)
    }
}
// Each row gives height, half width, front, back, and edge drop at the sternum.
function stole(b, rows, tints, trim = brass, steps = 24) {
  let last
  const trace = []
  for (let j = 0; j < rows.length; j++) {
    const [y, w, z, back, yoke = 0] = rows[j]
    const row = []
    for (let i = 0; i <= steps; i++) {
      const a = (i * TAU) / steps,
        x = sin(a),
        c = cos(a)
      const u = v(w * x, y - yoke * Math.max(0, c) ** 3, (z + back) * 0.5 + (z - back) * 0.5 * c)
      row.push(u)
      if (!i || !last) continue
      const t = tints[j - 1]
      face(
        b,
        [last[i - 1], last[i], u, row[i - 1]],
        typeof t === 'number' ? t : t[i % t.length],
        t === velvet || t === oxblood || t === marine ? 17 : 13,
      )
    }
    if (j === 0 || j === rows.length - 1) stroke(b, row, 0.0034, trim)
    last = row
    trace.push(row)
  }
  return trace
}
function mitre(b) {
  const a = stole(
    b,
    [
      [-0.086, 0.091, 0.131, -0.047, 0.021],
      [-0.05, 0.09, 0.126, -0.056, 0.033],
      [-0.026, 0.101, 0.119, -0.059, 0.023],
      [0.014, 0.106, 0.094, -0.053, 0.026],
      [0.035, 0.119, 0.08, -0.049, 0.031],
      [0.056, 0.06, 0.057, -0.042, 0.008],
    ],
    [oxblood, velvet, oxblood, velvet, brass],
  )
  stroke(b, a[2], 0.004, brass)
  stroke(b, a[4], 0.0024, gold)
  for (const f of [-1, 1]) {
    for (let j = 0; j < 5; j++) {
      const i = f > 0 ? j + 1 : 23 - j,
        p = a[3][i],
        q = a[4][i],
        r = a[2][i]
      p.z += 0.004
      b.rock(p.x, p.y, p.z, 0.01, 0.018, 0.012, brass, 13, 0, f * (j + 1) * 0.259, f * (0.38 - 0.082 * j))
      b.rock(p.x, p.y, p.z + 0.006, 0.006, 0.01, 0.008, f === 1 ? 0x326eb5 : stain, 16)
      if (j % 2 === 0) b.rod(q, r, 0.0019, gold, 13)
    }
    swag(
      b,
      v(0, -0.052, 0.127),
      v(0.033 * f, -0.076, 0.152),
      v(0.083 * f, -0.021, 0.078),
      0.0016,
      gold,
      13,
      8,
      bone,
    )
    const edge = [
      v(f * 0.023, -0.03, 0.117),
      v(f * 0.026, -0.089, 0.131),
      v(f * 0.021, -0.157, 0.152),
      v(f * 0.031, -0.229, 0.166),
    ]
    const inner = edge.map((p, i) => v(p.x - f * 0.019, p.y - (i === 3 ? 0.031 : 0), p.z + 0.004))
    for (let i = 1; i < edge.length; i++) {
      face(b, [edge[i - 1], inner[i - 1], inner[i], edge[i]], velvet, 17)
      if (i > 1) {
        const s = i === 3 ? 0.013 : 0.008
        b.rock(edge[i - 1].x - 0.008 * f, edge[i - 1].y, edge[i - 1].z + 0.007, 0.008, s, 0.003, gold, 13)
      }
    }
    stroke(b, inner, 0.0027, gold)
    stroke(b, edge, 0.0023, gold)
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12
    b.rock(
      sin(a) * 0.032,
      -0.038 + cos(a) * 0.032,
      0.129,
      0.0054,
      i % 3 === 0 ? 0.024 : 0.013,
      0.005,
      brass,
      13,
      0,
      0,
      -a,
    )
  }
  b.ring(0, -0.038, 0.135, 0.028, 0.0037, gold, 13, 0, 0, 0, 16)
  b.ell(0, -0.038, 0.134, 0.023, 0.023, 0.008, black, 13)
  jewel(b, 0, -0.038, 0.142, 0.013, 0.022, 0xffa127)
}
function toll(b) {
  const a = stole(
    b,
    [
      [-0.092, 0.116, 0.15, -0.113, 0.031],
      [-0.049, 0.122, 0.14, -0.139, 0.026],
      [-0.029, 0.136, 0.137, -0.166, 0.018],
      [0.006, 0.144, 0.119, -0.146, 0.046],
      [0.027, 0.128, 0.114, -0.122, 0.017],
      [0.045, 0.084, 0.093, -0.074, 0.012],
    ],
    [marine, [black, iron], marine, black, iron],
    pewter,
  )
  stroke(b, a[2], 0.004, bronze)
  stroke(b, a[4], 0.005, pewter)
  for (let i = -3; i <= 3; i++) {
    const a = 0.319 * i,
      c = cos(a)
    b.with(0.128 * sin(a), -0.041, 0.141 * c, a, (q) => {
      const h = 0.095 - 0.009 * Math.abs(i)
      for (let f of [-1, 1]) {
        const tip = v(0, 0.054 - h, 0.025)
        const corners = [
          v(f * 0.018, 0.057, 0.003),
          v(f * 0.019, 0.013, 0.01),
          tip,
          v(0, 0.018, 0.029),
          v(0, 0.054, 0.014),
        ]
        face(q, corners, f > 0 ? iron : marine)
        stroke(q, corners.slice(0, 3), 0.0032, pewter)
      }
      q.rock(0, 0.022, 0.028, 0.0068, 0.024, 0.004, ice, 16)
    })
  }
  for (const f of [-1, 1]) {
    swag(b, v(0.125 * f, 0.021, 0.083), v(0.073 * f, -0.083, 0.171), v(0, -0.098, 0.169), 0.0032, gold)
  }
  b.ring(0, -0.107, 0.17, 0.025, 0.005, bronze, 13, 0, 0, 0, 16)
  b.rock(0, -0.123, 0.178, 0.014, 0.041, 0.016, ice, 14)
  for (const f of [-1, 1]) b.rod(v(0, -0.14, 0.164), v(0.051 * f, -0.068, 0.156), 0.005, brass, 13, 0.004)
}
function royalty(b) {
  const rings = stole(
    b,
    [
      [-0.176, 0.085, 0.117, -0.036, 0.006],
      [-0.148, 0.077, 0.108, -0.04, 0.011],
      [-0.139, 0.079, 0.101, -0.048, 0.009],
      [-0.054, 0.089, 0.088, -0.061, 0.016],
      [0.006, 0.097, 0.099, -0.069, 0.043],
      [0.029, 0.087, 0.09, -0.051, 0.035],
      [0.044, 0.067, 0.077, -0.054, 0.02],
    ],
    [black, bronze, oxblood, black, velvet, iron],
    gold,
  )
  stroke(b, rings[1], 0.0036, gold)
  for (let i = 0; i < 24; i += 2) {
    const p = rings[1][i]
    b.rock(p.x, p.y, p.z, 0.009, 0.014, 0.01, brass, 13)
  }
  for (const f of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const y = 0.018 - i * 0.033,
        w = 0.097 - i * 0.007,
        d = 0.109 - 0.002 * i
      const p = v(w * f, y + 0.009, 0.043),
        q = v(0.051 * f, y - 0.012, d - 0.016),
        a = v(0, y - 0.037, d),
        r = v(0, y - 0.075, d - 0.003),
        u = v(0.053 * f, y - 0.054, d - 0.017),
        j = v(0.93 * w * f, y - 0.029, 0.042)
      face(b, [p, q, u, j], i % 2 ? iron : bronze)
      face(b, [q, a, r, u], i % 2 ? black : oxblood)
      stroke(b, [p, q, a], 0.0045, i === 0 ? bone : gold)
      stroke(b, [q, u], 0.0024, i % 2 ? pewter : brass)
      b.rock(q.x, q.y - 0.011, q.z + 0.007, 0.0052, 0.005, 0.005, gold, 13)
    }
    swag(
      b,
      v(0.08 * f, -0.124, 0.03),
      v(0.081 * f, -0.206, 0.126),
      v(0.022 * f, -0.164, 0.134),
      0.0019,
      gold,
      13,
      9,
      bronze,
    )
    // Crossed strands retain the red royal sash beneath the segmented plates.
    b.rod(v(0, 0.023, 0.095), v(0.089 * f, 0.041, 0.034), 0.011, brass, 13, 0.017)
    b.rod(v(0, 0.023, 0.104), v(0.089 * f, 0.046, 0.046), 0.004, gold, 13, 0.006)
  }
  b.ring(0, -0.049, 0.125, 0.029, 0.0048, gold, 13, 0, 0, 0, 14)
  jewel(b, 0, -0.049, 0.125, 0.014, 0.036, 0xff2925)
  b.rock(0, -0.137, 0.124, 0.007, 0.067, 0.006, brass, 13)
  b.rock(0, -0.156, 0.129, 0.011, 0.026, 0.005, gold, 13)
}
function deluge(b) {
  const rings = stole(
    b,
    [
      [-0.124, 0.078, 0.106, -0.056, 0.028],
      [-0.093, 0.077, 0.107, -0.059, 0.026],
      [-0.03, 0.094, 0.106, -0.064, 0.018],
      [0.006, 0.089, 0.084, -0.068, 0.019],
      [0.031, 0.101, 0.068, -0.051, 0.027],
      [0.047, 0.048, 0.052, -0.038, 0.012],
    ],
    [verdigris, agate, verdigris, agate, bronze],
    brass,
  )
  stroke(b, rings[1], 0.0027, gold)
  for (let f of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const bottom = v(f * 0.007, -0.019 - i * 0.031, 0.11)
      const side = v(f * (0.097 - i * 0.006), 0.036 - i * 0.033, 0.021)
      const ctr = v(f * (0.065 - i * 0.003), 0.024 - i * 0.034, 0.101 + i * 0.004)
      const pts = new T.QuadraticBezierCurve3(bottom, ctr, side).getPoints(10)
      for (let j = 1; j < pts.length; j++) {
        const p = pts[j],
          q = pts[j - 1]
        const s = (a, k) => v(a.x * 0.94, a.y - 0.021 * sin((k * PI) / 11), a.z + 0.007)
        face(b, [q, p, s(p, j), s(q, j - 1)], i % 2 ? agate : verdigris)
      }
      stroke(b, pts, 0.0034, i % 2 ? brass : gold)
    }
    for (let j = 0; j < 3; j++) {
      const x = 0.051 + 0.012 * j
      swag(
        b,
        v(x * f, 0.021, 0.059),
        v(0.052 * f, -0.04 - j * 0.019, 0.158),
        v(0, -0.038 - j * 0.018, 0.135),
        0.0015,
        j % 2 ? pewter : gold,
        13,
        9,
        j % 2 ? bone : glass,
      )
    }
    swag(
      b,
      v(0.063 * f, -0.089, 0.051),
      v(0.064 * f, -0.18, 0.127),
      v(0, -0.153, 0.136),
      0.00185,
      brass,
      13,
      10,
      bone,
    )
  }
  b.rock(0, -0.037, 0.128, 0.014, 0.046, 0.012, gold, 13)
  jewel(b, 0, -0.042, 0.139, 0.009, 0.032, glass)
  jewel(b, 0, -0.164, 0.139, 0.012, 0.023, glass)
}

// Use the two shoulders and spine after the grip solver. Mixed animation frames
// can have slight twist. Orthogonalize before assigning the world orientation.
export function invest(main, id, model, make, rank = 0) {
  const coat = { bell: toll, severin: mitre, king: royalty, mother: deluge, dead: pall }[id]
  if (!coat) return
  const cuirass = make('officer/' + id + '/' + rank, (b) => coat(b, rank))
  main.add(cuirass)
  const mask = visage(id, make, rank)
  if (mask) main.add(mask)
  const joint = (k) => model.getObjectByName('mixamorig' + k) || model.getObjectByName(k)
  const a = joint('LeftArm'),
    b = joint('RightArm'),
    back = joint('Spine'),
    anchor = joint('Spine2'),
    neck = joint('Neck')
  const skull = joint('Head'),
    follow = mask && headMount(skull, mask)
  const x = v(),
    y = v(),
    z = v(),
    p = v(),
    basis = new T.Matrix4(),
    inv = new T.Matrix4()
  const rel = (j, out) => out.setFromMatrixPosition(j.matrixWorld).applyMatrix4(inv)
  const arms = armature(id, main, make, joint, rel),
    tails = tabard(id, main, make, joint, rel)
  main.userData.fit = (pivot, w) => {
    main.updateWorldMatrix(true, false)
    model.updateMatrixWorld(true)
    inv.copy(main.matrixWorld).invert()
    rel(anchor, cuirass.position)
    rel(neck, y).sub(rel(back, p)).normalize()
    rel(a, x).sub(rel(b, p))
    z.crossVectors(x, y).normalize()
    x.crossVectors(y, z).normalize()
    cuirass.quaternion.setFromRotationMatrix(basis.makeBasis(x, y, z))
    const form = main.userData.forge || 1,
      t = main.userData.clock || 0
    const heat = 0.57 + 0.153 * form + 0.114 * sin(4 * t) + w * 0.74
    cuirass.material.userData.heat.value = heat
    arms?.(heat)
    tails?.(t, w, z, x)
    if (mask) {
      rel(skull, mask.position)
      follow(main)
      mask.material.userData.heat.value = heat
    }
  }
}

function silence(b) {
  // A bronze band hides the eyes. Seven small chimes hang under it.
  const hem = stole(
    b,
    [
      [0.036, 0.06, 0.081, -0.053, 0.011],
      [0.044, 0.063, 0.082, -0.054, 0.01],
      [0.063, 0.062, 0.081, -0.054, 0.004],
      [0.069, 0.06, 0.077, -0.05],
    ],
    [bronze, marine, pewter],
    brass,
  )
  for (let i = -3; i <= 3; i++) {
    const a = i * 0.35,
      p = hem[0][(i + 24) % 24],
      h = 0.019 + 0.027 * (0.5 + 0.5 * cos(i * 7))
    const z = p.z + 0.009
    b.rod(v(p.x, p.y + 0.021, z), v(p.x, p.y - h, z + 0.012), 0.0019, brass, 13, 0.002, 5)
    b.rock(p.x, p.y + 0.02, z, 0.005, 0.015, 0.004, ice, 16, 0, 0, a * 0.35)
    const y = p.y - h
    b.lathe(
      p.x,
      y,
      z + 0.012,
      [
        [0.012, 0],
        [0.011, 0.004],
        [0.008, 0.006],
        [0.006, 0.015],
        [0.002, 0.018],
      ],
      gold,
      13,
      7,
    )
    b.rock(p.x, y - 0.002, z + 0.012, 0.003, 0.009, 0.003, ice, 16)
  }
  for (const f of [-1, 1]) {
    b.ring(f * 0.057, 0.051, 0.031, 0.022, 0.003, brass, 13, 0, 0.99 * f, 0, 14)
    b.rock(f * 0.061, 0.081, 0.043, 0.011, 0.041, 0.013, pewter, 13, 0, 0.1, -0.52 * f)
    b.rock(f * 0.06, 0.06, 0.05, 0.006, 0.028, 0.006, ice, 14, 0, 0.1, -0.52 * f)
  }
}
function effigy(b) {
  // Hammered half-masks meet at an unfilled central fissure.
  for (const f of [-1, 1]) {
    const point = (x, y, z) => v(x * f, y, z)
    const upper = [
      point(0.002, 0.049, 0.115),
      point(0.027, 0.062, 0.113),
      point(0.059, 0.086, 0.076),
      point(0.059, 0.025, 0.066),
    ]
    const edge = [
      point(0.001, 0.058, 0.125),
      point(0.027, 0.075, 0.118),
      point(0.063, 0.107, 0.079),
      point(0.069, 0.037, 0.037),
    ]
    const high = [
      point(0.005, 0.079, 0.11),
      point(0.026, 0.09, 0.103),
      point(0.044, 0.128, 0.046),
      point(0.059, 0.093, 0.011),
    ]
    for (let k = 0; k < 3; k++) {
      face(b, [upper[k], upper[k + 1], edge[k + 1], edge[k]], k ? brass : gold)
      face(b, [edge[k], edge[k + 1], high[k + 1], high[k]], k ? black : iron)
    }
    stroke(b, edge, 0.0023, gold)
    const jaw = [
      point(0.005, 0.051, 0.112),
      point(0.034, 0.061, 0.111),
      point(0.058, 0.056, 0.086),
      point(0.058, 0.005, 0.069),
      point(0.034, -0.016, 0.092),
      point(0.01, -0.024, 0.109),
      point(0.001, 0.026, 0.127),
    ]
    const mid = point(0.032, 0.035, 0.121)
    for (let k = 0; k < jaw.length; k++)
      face(b, [jaw[k], jaw[(k + 1) % jaw.length], mid], [black, iron, bronze, black, iron, black, bronze][k])
    stroke(b, jaw.slice(1), 0.0026, brass)
    b.rod(jaw[0], jaw[1], 0.0021, 0xff570e, 14, 0.003, 5)
    b.rod(mid, jaw[5], 0.0021, gold, 13, 0.001, 5)
    b.rock(0.043 * f, 0.066, 0.109, 0.004, 0.011, 0.003, stain, 14, 0, 0, -f * 0.58)
    b.rock(0.051 * f, 0.083, 0.068, 0.012, 0.059, 0.015, brass, 13, 0.05, 0.2, -0.397 * f)
    b.rock(0.056 * f, 0.084, 0.078, 0.005, 0.047, 0.006, gold, 13, 0.05, 0.2, -0.397 * f)
    b.rock(0.015 * f, 0.112, 0.09, 0.014, 0.052, 0.02, bronze, 13, -0.084, 0, -f * 0.191)
    b.rock(0.015 * f, 0.11, 0.11, 0.006, 0.039, 0.007, 0xee461c, 16, -0.084, 0, -f * 0.191)
  }
  b.rock(0, 0.059, 0.115, 0.002, 0.033, 0.003, 0xff6923, 19)
}
function jewels(b) {
  const band = stole(
    b,
    [
      [0.076, 0.073, 0.069, -0.071, 0.015],
      [0.087, 0.072, 0.066, -0.068, 0.012],
      [0.098, 0.069, 0.066, -0.066, 0.014],
    ],
    [agate, brass],
    gold,
  )
  for (let i = -5; i <= 5; i++) {
    const p = band[1][(i + 24) % 24]
    const h = i === 0 ? 0.029 : i % 2 ? 0.019 : 0.013
    b.rock(p.x, p.y + 0.003, p.z + 0.003, 0.008, h, 0.009, brass, 13, 0, 0.22 * i, -0.11 * i)
    b.rock(p.x, p.y + 0.003, p.z + 0.01, 0.0048, h * 0.86, 0.0066, glass, 14, 0, 0.22 * i, -0.11 * i)
  }
  for (const f of [-1, 1]) {
    const p = v(f * 0.059, 0.064, 0.047),
      a = v(f * 0.056, 0.031, 0.068),
      c = v(f * 0.072, -0.038, 0.06)
    swag(b, p, a, c, 0.002, brass, 13, 10, bone)
    jewel(b, c.x, c.y, c.z, 0.009, 0.024, glass)
    for (let i = 0; i < 3; i++)
      swag(
        b,
        v(0.056 * f, 0.043, 0.055),
        v(f * 0.033, 0.019 - 0.014 * i, 0.075),
        v(0.001, 0.018 - 0.016 * i, 0.076),
        0.00155,
        gold,
        13,
        7,
        i === 2 ? glass : bone,
      )
  }
  jewel(b, 0, 0.061, 0.079, 0.0075, 0.018, glass)
}
function diadem(b) {
  // Low gold fillet is attached to the base of the original ivory mitre.
  const ring = stole(
    b,
    [
      [0.038, 0.046, 0.056, -0.056, 0.008],
      [0.041, 0.046, 0.056, -0.057, 0.008],
      [0.057, 0.049, 0.054, -0.06],
      [0.061, 0.048, 0.053, -0.06],
    ],
    [brass, velvet, gold],
  )
  for (let i = -5; i <= 5; i++) {
    const p = ring[1][(24 + i) % 24]
    b.rock(p.x, 0.048, p.z, 0.0047, i % 2 ? 0.007 : 0.012, 0.0066, i % 2 ? bone : gold, 13)
  }
  jewel(b, 0, 0.045, 0.065, 0.007, 0.016, 0xffbe34)
  for (const f of [-1, 1]) {
    const t = v(f * 0.033, 0.044, 0.044)
    b.rock(t.x, 0.005, 0.049, 0.0045, 0.052, 0.0049, brass, 13, 0.1, 0, f * 0.045)
    b.rock(t.x, -0.043, 0.044, 0.006, 0.011, 0.007, f > 0 ? 0x186dc4 : 0xe74125, 14)
  }
}
function visage(id, make, rank) {
  const build = { severin: diadem, bell: silence, king: effigy, mother: jewels, dead: lostName }[id]
  return build && make('visor/' + id + '/' + rank, (b) => build(b, rank))
}

// A plate and its cuff share one draw. The wrist guard follows the elbow
// even when a counter turns or the hand is pinned to a two-handed grip.
function armature(id, main, make, joint, rel) {
  if (id === 'severin' || id === 'dead') return
  const parts = [],
    king = id === 'king',
    sister = id === 'mother'
  const tin = king ? brass : sister ? gold : pewter,
    base = king ? black : sister ? agate : marine
  for (const side of ['Right', 'Left']) {
    for (const lower of king ? [false, true] : [false]) {
      const piece = make('cast-links/' + id + lower, (b) => {
        const r = sister ? 0.027 : lower ? 0.047 : king ? 0.033 : 0.051
        const a = lower ? -0.36 : sister ? -0.422 : -0.413,
          h = lower ? 0.93 : sister ? 0.34 : 0.671
        const y = a + 0.5 * h
        b.cyl(0, y, 0, r, r * 1.24, h, base, 13, 10)
        for (let i = 0; i <= 3; i++) {
          const ratio = i / 3,
            z = r * (1.06 + 0.24 * ratio)
          b.cyl(0, a + ratio * h, 0, z, z + 0.001, i === 0 || i === 3 ? 0.056 : 0.031, tin, 13, 10)
        }
        if (sister) {
          for (let i = 0; i < 7; i++)
            b.with(0, 0, 0, (TAU * i) / 7, () =>
              b.rock(0, y, r * 1.18, 0.006, 0.16, 0.006, i % 2 ? pewter : glass, i % 2 ? 13 : 16),
            )
          return
        }
        for (let i = 0; i < 6; i++)
          b.with(0, 0, 0, (TAU * i) / 6, () => {
            const z = r * 1.28
            const high = v(0, a + h + 0.134, z + 0.008),
              low = v(0, a + 0.06, z - 0.006),
              peak = v(0, y + 0.07, z + 0.009)
            for (let f of [-1, 1]) {
              const p = v(f * r * 0.391, y + 0.13, z - 0.002)
              face(b, [high, p, peak], tin)
              face(b, [low, p, peak], f > 0 ? iron : base)
              b.rod(high, p, 0.0021, tin, 13, 0.0039, 4)
            }
            b.rock(0, y + 0.05, z + 0.012, 0.005, 0.103, 0.004, king ? stain : ice, 16)
          })
      })
      parts.push({
        piece,
        a: joint(side + (lower ? 'Leg' : 'ForeArm')),
        b: joint(side + (lower ? 'Foot' : 'Hand')),
      })
      main.add(piece)
    }
  }
  const axis = v(0, 1, 0),
    d = v(),
    k = v()
  return (heat) => {
    for (const p of parts) {
      rel(p.a, d).sub(rel(p.b, k))
      const len = d.length()
      p.piece.position.copy(k).addScaledVector(d, 0.5)
      p.piece.scale.y = len
      p.piece.quaternion.setFromUnitVectors(axis, d.normalize())
      p.piece.material.userData.heat.value = heat
    }
  }
}
// Golden bias tape, a stitched centre and the two shredded tails are
// deformed along an arch that clears the advancing knee. The crest remains
// at the girdle. Avoid jittering the legs of the old, bent king.
function tabard(id, main, make, joint, rel) {
  if (id !== 'king' && id !== 'mother') return
  const king = id === 'king',
    N = 14
  const stops = [-1, -0.963, -0.812, -0.766, -0.121, -0.059, 0.059, 0.121, 0.766, 0.812, 0.963, 1]
  const fabric = king ? velvet : verdigris,
    fold = king ? oxblood : agate,
    light = king ? brass : pewter
  const skirts = []
  for (let f of [-1, 1]) {
    const label = 'burial-cloth/' + f + '/' + id
    const mesh = make(label, (b) => {
      const point = (i, j) => v(stops[j], -i / N, 0)
      for (let i = 0; i < N; i++)
        for (let j = 0; j < stops.length - 1; j++) {
          const col =
            j === 0 || j === 10
              ? light
              : j === 2 || j === 8 || (j === 5 && i % 3 !== 0) || i === N - 2
                ? gold
                : j === 1 || j === 9 || j === 4 || j === 6
                  ? fold
                  : fabric
          face(
            b,
            [point(i, j), point(i + 1, j), point(i + 1, j + 1), point(i, j + 1)],
            col,
            col === fabric || col === fold ? 17 : 13,
          )
        }
    })
    const bind = mesh.geometry.attributes.position.array
    mesh.geometry = mesh.geometry.clone()
    mesh.geometry.userData = {}
    mesh.frustumCulled = false
    mesh.geometry.attributes.position.setUsage(T.DynamicDrawUsage)
    mesh.geometry.attributes.normal.setUsage(T.DynamicDrawUsage)
    skirts.push({ mesh, bind, f, knee: joint((f === 1 ? 'Left' : 'Right') + 'Leg') })
    main.add(mesh)
  }
  const hip = joint('Hips'),
    base = joint('Spine'),
    a = v(),
    k = v(),
    delta = v(),
    along = v(),
    side = v()
  return (clock, w, front, horizontal) => {
    rel(hip, a)
    rel(base, delta)
    a.lerp(delta, 0.29)
    along.copy(front).setY(0).normalize()
    side.copy(horizontal).setY(0).normalize()
    for (const { mesh, bind, f, knee } of skirts) {
      rel(knee, k).sub(a)
      const reach = Math.max(0.078, Math.min(0.246, k.dot(along) + 0.071))
      const lean = Math.max(-0.018, Math.min(0.082, k.dot(side) * f))
      const b = mesh.geometry.attributes.position
      mesh.position.copy(a)
      for (let i = 0; i < b.count; i++) {
        const sx = bind[i * 3],
          u = -bind[i * 3 + 1],
          t = u * u
        const wave = sin(3.39 * clock - 4.12 * u + f + 0.42 * sx)
        const flare =
          f * (0.037 + 0.013 * u + lean * 0.46 * u + 0.033 * w * u) + (0.041 + 0.009 * wave * u) * sx
        const drag = 0.018 * (1 - cos(u * PI)) * (0.54 + 0.59 * w)
        const y =
          -u * (king ? 0.32 : 0.376) +
          u ** 4 * (0.033 * Math.abs(sx) + 0.008 * sin(11 * sx + 3.1 * f)) +
          t * drag
        const z =
          0.125 +
          (0.99 * reach - 0.125) * sin(u * 1.772) +
          0.016 * sin(u * PI) +
          0.019 * t * wave +
          (0.009 + 0.008 * u) * cos(sx * 4.147 + u) +
          w * 0.04 * t
        b.setXYZ(i, side.x * flare + along.x * z, y, side.z * flare + along.z * z)
      }
      b.needsUpdate = true
      mesh.geometry.computeVertexNormals()
    }
  }
}

// The dead still wear the seal of the office which erased their names.
// A single asymmetric stole falls away from the sword arm.
function pall(b, rank) {
  const cloth = [0x782624, 0x1a3847, 0x622039][rank],
    hem = [0xa36c38, 0x617784, 0xad773c][rank]
  const plate = [0x644337, 0x455264, 0x594444][rank]
  const collar = stole(
    b,
    [
      [0.004, 0.094, 0.011, -0.122, 0.045],
      [0.029, 0.092, 0.027, -0.113, 0.032],
      [0.043, 0.077, 0.034, -0.089, 0.019],
      [0.048, 0.056, 0.035, -0.071, 0.008],
    ],
    [cloth, oxblood, black],
    hem,
    16,
  )
  stroke(b, collar[1], 0.0027, bronze, 13, 4)
  // Shoulder plates pass over both ends of the cloth, with the worn lip
  // below the arm socket so the independent elbow animation clears it.
  for (const f of [-1, 1]) {
    let top
    for (let i = 0; i < 4; i++) {
      const ring = []
      const [level, w, r, slide] = [
        [0.059, 0.024, 0.032, 0.091],
        [0.048, 0.051, 0.061, 0.097],
        [0.023, 0.065, 0.068, 0.104],
        [-0.007, 0.071, 0.07, 0.106],
      ][i]
      for (let j = 0; j <= 12; j++) {
        const c = cos((j * TAU) / 12),
          s = sin((j * TAU) / 12)
        const q = v(f * (slide + w * s), level - 0.013 * s - 0.005 * c, r * c - 0.047)
        if (i === 3 && j % 2 === 0) b.rock(q.x, q.y + 0.004, q.z, 0.004, 0.005, 0.004, brass, 13)
        ring.push(q)
        if (j > 0 && i) face(b, [top[j - 1], top[j], q, ring[j - 1]], i === 3 ? 0x45322c : plate, 13)
      }
      if (!i) face(b, ring.slice(0, -1), hem, 13)
      if (i !== 1) stroke(b, ring, 0.003, i === 3 ? bronze : hem, 13, 4)
      top = ring
    }
  }
  for (let j = 0; j < 6; j++) {
    const x = 0.0096 * j + 0.025,
      y = -0.155 + 0.025 * cos(j * 2.9),
      r = 0.012 + 0.002 * sin(j)
    const a = v(x, 0.018, 0.026),
      c = v(x + r, 0.018, 0.025),
      d = v(x + 0.018, -0.075, 0.018),
      e = v(x + 0.018 + r, -0.074, 0.017)
    face(b, [a, c, e, d], j % 2 ? cloth : oxblood, 17)
    face(b, [d, e, v(x + 0.013, y, 0.006), v(x + 0.006, y + 0.021, 0.006)], j % 2 ? 0x561a1b : 0x41131d, 17)
    if (j === 0 || j === 5) stroke(b, [a, d, v(x + 0.008, y + 0.019, 0.006)], 0.0019, hem, 13, 4)
  }
  swag(b, v(-0.096, 0.016, 0.011), v(-0.033, -0.105, 0.044), v(0.054, 0.009, 0.039), 0.0026, bronze, 13, 9)
  for (let j = 0; j < 3; j++) {
    const y = -0.068 + 0.009 * j,
      x = -0.041 + 0.015 * j
    b.rod(
      v(x, y + 0.026, 0.036),
      v(x - 0.004, y - 0.011, 0.036),
      0.0056,
      j === 1 ? bone : brass,
      13,
      0.008,
      4,
    )
  }
  // A drowned pennant, a sealed scroll and an iron collar. The blade and
  // skeleton stay identical so a common attack keeps the same silhouette.
  const mark = rank === 1 ? -1 : 1
  for (const f of [-1, 1]) {
    const side = f === mark
    for (let j = 0; j < 3; j++) {
      const x = f * (0.036 + 0.028 * j),
        width = 0.027 - f * 0.002,
        tail = (side ? 0.285 : 0.193) + sin(2.1 * j + rank) * 0.049
      const a = v(x, 0.014, 0.024),
        c = v(x + width * f, 0.017, 0.021)
      const low = v(x - 0.004, -0.109, 0.011),
        lip = v(x + f * width * 0.94, -0.102, 0.006)
      const l = v(x + 0.008 * f, -tail, -0.008),
        t = v(x + width * f * 0.937, -tail + 0.049, -0.015)
      face(b, [a, c, lip, low], j === 2 ? oxblood : cloth, 17)
      face(b, [low, lip, t, l], j === 1 ? cloth : side ? 0x39252c : 0x202331, 17)
      if (j === 0) stroke(b, [c, lip, t], 0.00196, hem)
    }
    if (f === mark)
      for (let i = 0; i < 3; i++) {
        const x = f * (0.084 + 0.026 * i),
          z = -0.063
        const q = v(x, 0.047, z),
          h = v(x + 0.011 * f, 0.073 + 0.032 * sin(i * 1.86), z - 0.019)
        b.rod(q, h, 0.008, hem, 13, 0.0028, 5)
        b.ell(x, 0.051, z, 0.012, 0.007, 0.014, pewter, 13, 0, 0, 0, 6)
      }
  }
  if (rank === 2) {
    for (const f of [-1, 1])
      swag(
        b,
        v(0.118 * f, 0.025, 0.01),
        v(0.147 * f, -0.082, 0.086),
        v(0.008, -0.044, 0.054),
        0.0039,
        brass,
        13,
        6,
      )
    jewel(b, 0, -0.064, 0.051, 0.013, 0.033, 0xff8338, 5)
  }
  b.ell(0.054, 0.009, 0.034, 0.026, 0.023, 0.011, bronze, 13)
  b.ring(0.054, 0.009, 0.04, 0.021, 0.003, brass, 13, 0, 0, 0, 12)
  b.rock(0.054, 0.008, 0.048, 0.007, 0.014, 0.006, gold, 13)
}
function lostName(b, rank) {
  const band = stole(
    b,
    [
      [0.035, 0.041, 0.034, -0.054, 0.006],
      [0.044, 0.04, 0.037, -0.055, 0.006],
      [0.058, 0.04, 0.038, -0.056, 0.005],
      [0.071, 0.037, 0.036, -0.054, 0.004],
    ],
    [oxblood, 0x2d191d, 0x4e1717],
    bronze,
    16,
  )
  for (const f of [-1, 1]) {
    stroke(
      b,
      [
        v(f * 0.005, 0.044, 0.038),
        v(f * 0.017, 0.046, 0.035),
        v(f * 0.02, 0.049, 0.033),
        v(f * 0.03, 0.054, 0.024),
      ],
      0.0019,
      0xff5511,
      14,
      4,
    )
    const i = f === 1 ? 4 : 12
    b.rod(band[0][i], v(f * 0.043, 0.007, -0.009), 0.003, brass, 13, 0.0025, 4)
    b.rock(f * 0.043, 0.008, -0.009, 0.006, 0.012, 0.006, bronze, 13)
  }
  if (rank === 2) {
    // Mourner in a votive death mask, with three nails above the brow.
    for (let i = -1; i <= 1; i++) {
      const o = v(i * 0.027, 0.066, 0.024)
      b.rod(o, v(i * 0.041, 0.129 - 0.025 * Math.abs(i), 0.017), 0.0087, brass, 13, 0.0021, 5)
      b.rock(o.x, o.y, o.z + 0.006, 0.009, 0.012, 0.004, pewter, 13)
    }
    for (let f of [-1, 1]) {
      const a = v(0, 0.042, 0.044),
        c = v(0.032 * f, 0.045, 0.031),
        d = v(0.018 * f, 0.002, 0.027),
        e = v(0, -0.004, 0.038)
      face(b, [a, c, d, e], f === 1 ? brass : bronze, 13)
      b.rod(c, d, 0.0028, pewter, 13, 0.002, 5)
    }
  } else {
    const tone = rank === 1 ? 0x2a4357 : 0x632425
    const veil = stole(
      b,
      [
        [0.054, 0.048, 0.04, -0.061, 0.002],
        [0.082, 0.046, 0.035, -0.062, -0.006],
        [0.101, 0.027, 0.021, -0.048, -0.009],
        [0.102, 0.011, 0.016, -0.052, -0.041],
      ],
      [tone, black, rank ? 0x354055 : oxblood],
      bronze,
      16,
    )
    stroke(b, veil[0], 0.003, rank ? pewter : brass)
    const f = rank ? 1 : -1
    b.ring(0.047 * f, 0.041, 0.011, 0.017, 0.0032, brass, 13, 0, 0.22, 0, 9)
    b.rock(0.047 * f, 0.014, 0.011, 0.009, 0.018, 0.004, rank ? pewter : brass, 13)
  }
  b.ell(0, 0.06, 0.038, 0.011, 0.013, 0.005, bronze, 13)
  b.rock(0, 0.06, 0.042, 0.006, 0.012, 0.005, gold, 13)
}
