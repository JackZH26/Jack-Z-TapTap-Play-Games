// Two seals fastened through the pauldrons. Each consists of an enamelled
// shell and a unique votive crest. Impact parts keep their momentum even
// when their wearer turns, leaps or is interrupted.
import * as T from 'three'
import { v, iron, brass, gold, TAU } from './geometry.js'
import { face, jewel, iGlass, iGem, iSteel, iVoid } from './steel.js'
import { clamp } from '../game/dungeon.js'
const silver = 0xd8c69b,
  ash = 0x1c1822
const palette = {
  severin: [0x60523e, 0xffc456, 0x35466b],
  bell: [0x4c5e74, 0x98e7ff, 0x233847],
  king: [0x6f4821, 0xffad30, 0x381323],
  mother: [0x215255, 0x3ff6fc, 0x163137],
  demon: [0x491e15, 0xff6922, 0x23181c],
}
function shell(b, id, f) {
  const [base, rune, low] = palette[id]
  const rim = id === 'bell' ? 0xbbdcea : id === 'demon' ? 0x88442e : silver
  // A hammered shell with an open neck, nested ridges and rivets.
  for (let j = 0; j < 3; j++) {
    const scale = 1 - 0.19 * j,
      off = 0.039 * j
    const at = (l, h) =>
      v(
        f * (0.047 + off + (h ? 0.024 : -0.036) + (0.024 + h * 0.018) * Math.cos(l) * scale),
        0.024 + (0.091 - h * 0.024) * Math.cos(l) * scale,
        (0.137 - h * 0.032) * Math.sin(l) * scale,
      )
    for (let k = -6; k < 6; k++) {
      const a = k * 0.321,
        c = a + 0.321
      const u = at(a, 0),
        t = at(c, 0),
        r = at(a, 1),
        s = at(c, 1)
      face(b, [u, t, s, r], k % 3 === 0 ? low : base, id === 'demon' ? iVoid : 13)
      b.rod(r, s, j === 0 ? 0.006 : 0.004, rim, 13, undefined, 5)
      if (!(k % 3)) b.rock(u.x, u.y, u.z, 0.008, 0.008, 0.008, gold, 13)
    }
  }
  const tint = id === 'severin' ? (f < 0 ? 0xff7b2a : 0x55abff) : rune
  b.ell(0.039 * f, 0.042, 0.091, 0.079, 0.09, 0.039, low, 13)
  b.ring(f * 0.049, 0.045, 0.12, 0.063, 0.007, brass, 13, 0, 0.24 * f, 0, 16)
  if (id === 'king') {
    // The king always has a spare face.
    b.rock(0.052 * f, 0.039, 0.133, 0.052, 0.071, 0.017, gold, 13)
    for (const h of [-1, 1]) {
      b.rock(0.052 * f + 0.021 * h, 0.046, 0.149, 0.022, 0.009, 0.007, ash, 13, 0, 0, h * 0.24)
      b.rock(0.052 * f + 0.021 * h, 0.045, 0.154, 0.015, 0.005, 0.003, rune, iGem, 0, 0, h * 0.24)
    }
    b.rock(0.052 * f, 0.027, 0.15, 0.011, 0.026, 0.015, silver, 13)
  } else {
    jewel(b, 0.051 * f, 0.051, 0.132, 0.034, 0.054, tint, id === 'demon' ? 5 : 8, 0.02)
    for (let j = 0; j < 6; j++) {
      const a = (j * TAU) / 6
      b.rock(0.05 * f + 0.054 * Math.cos(a), 0.05 + 0.059 * Math.sin(a), 0.127, 0.011, 0.011, 0.011, rim, 13)
    }
  }
  b.rod(v(0.09 * f, 0.064, -0.042), v(0.142 * f, 0.033, -0.074), 0.016, brass, 13, 0.008, 6)
}
function crest(b, id, f) {
  const [base, rune, low] = palette[id]
  const pt = (x, y, z = 0) => v(f * x, y, z)
  switch (id) {
    case 'severin': {
      const glass = f < 0 ? 0xc34216 : 0x167fbb
      for (let j = -1; j <= 1; j++) {
        const h = 0.153 - Math.abs(j) * 0.052,
          p = (u, l = 0) => pt(0.012 + 0.073 * u + 0.004 * l, 0.031 + h * u - 0.01 * l, j * 0.058 + 0.026 * l)
        const rim = [p(0), p(0.34, -1), p(0.71, -0.96), p(1.19), p(0.76, 1), p(0.42, 1), p(0)]
        for (let k = 0; k < 6; k++) {
          face(b, [rim[k], rim[k + 1], p(0.53)], glass, iGlass)
          b.rod(rim[k], rim[k + 1], 0.0053, gold)
        }
        b.rod(p(0.05), p(1.1), 0.0028, rune, iGem)
      }
      break
    }
    case 'bell': {
      // A broken bronze bell with a split lip and an ice clapper.
      b.lathe(
        0.048 * f,
        0.041,
        0,
        [
          [0.046, 0.159],
          [0.072, 0.13],
          [0.082, 0.039],
          [0.102, 0.015],
          [0.102, 0.006],
          [0.081, 0.002],
        ],
        base,
        13,
        12,
      )
      for (const [y, r] of [
        [0.18, 0.064],
        [0.15, 0.075],
        [0.077, 0.083],
        [0.054, 0.108],
      ])
        b.ring(0.048 * f, y, 0, r, 0.0065, silver, 13, Math.PI / 2, 0, 0, 14)
      b.rock(0.05 * f, 0.018, 0, 0.032, 0.067, 0.023, rune, iGlass)
      for (let j = 0; j < 6; j++)
        b.rock(
          (0.05 + 0.061 * Math.sin(j)) * f,
          0.041,
          0.069 * Math.cos(j),
          0.016,
          0.049 + 0.014 * (j % 3),
          0.016,
          rune,
          iGlass,
          0.166,
          0,
          -0.13 * f,
        )
      break
    }
    case 'king': {
      for (let j = -2; j <= 2; j++) {
        const x = 0.072 + 0.029 * j,
          y = 0.138 - 0.024 * Math.abs(j)
        b.rod(pt(0.025, 0.042, 0.03 * j), pt(x, y + 0.019, 0.03 * j), 0.031, brass, 13, 0.001, 5)
        b.rod(pt(0.026, 0.044, 0.03 * j + 0.011), pt(x, y, 0.03 * j + 0.006), 0.012, rune, iGem, 0.003, 5)
      }
      b.curve([pt(0.03, 0.11, -0.099), pt(0.093, 0.083, 0), pt(0.03, 0.11, 0.099)], 0.012, gold)
      break
    }
    case 'mother': {
      for (let j = -3; j <= 3; j++) {
        const a = j * 0.379
        const p = (r, u = 0) =>
          pt(0.024 + Math.cos(a) * r * 0.551, 0.063 + Math.cos(a + u) * r, Math.sin(a + u) * r)
        face(b, [p(0.012), p(0.128, -0.22), p(0.169), p(0.128, 0.22)], base, iGlass)
        b.rod(p(0.012), p(0.177), 0.006, rune, iGlass, 0.002, 6)
        const q = p(0.148)
        b.ell(q.x, q.y, q.z, 0.008, 0.011, 0.008, 0xdabf90, 13)
      }
      break
    }
    default: {
      for (let j = -1; j <= 1; j++) {
        const h = j === 0 ? 0.307 : 0.186,
          z = j * 0.076
        const a = pt(0.011, -0.017, z),
          c = pt(0.079, h * 0.31, z + 0.009),
          d = pt(0.082, h * 0.69, z),
          end = pt(0.169, h, z - 0.043)
        b.rod(a, c, 0.071, low, iVoid, 0.063, 6)
        b.rod(c, d, 0.063, base, iVoid, 0.041, 6)
        b.rod(d, end, 0.041, iron, iVoid, 0.0007, 6)
        b.curve(
          [pt(0.018, 0.001, z + 0.064), pt(0.079, h * 0.32, z + 0.064), pt(0.086, h * 0.69, z + 0.042), end],
          0.0057,
          rune,
          iGem,
          12,
          5,
        )
        b.rock(f * 0.094, h * 0.325, z, 0.076, 0.031, 0.082, 0x452018, 13, 0.21, 0, -0.26 * f)
      }
    }
  }
}

// Analytic trajectory with a damped first bounce. Solve contact in seconds,
// so at 30 Hz and 120 Hz the fragments come to rest in the same spot.
const g = 16.8
export function toss(start, vx, vy, vz, r) {
  const contact = Math.max(0, start.y - r),
    a = (vy + Math.sqrt(vy * vy + 2 * g * contact)) / g
  const upward = 0.304 * (g * a - vy),
    b = (2 * upward) / g
  const end = a + b
  return (age, p) => {
    const t = clamp(age, 0, a),
      u = clamp(age - a, 0, b),
      extra = Math.max(0, age - end)
    const planar = t + u * 0.526 + (1 - Math.exp(-9 * extra)) * 0.041
    const y = age < a ? contact + vy * t - g * 0.5 * t * t : upward * u - g * 0.5 * u * u
    p.set(start.x + vx * planar, r + Math.max(0, y), start.z + vz * planar)
    return {
      touch: age >= a,
      tumble: t + u * 0.668 + 0.086 * (1 - Math.exp(-9 * extra)),
      sink: clamp((extra - 0.32) / 0.53, 0, 1),
      settled: extra >= 0.85,
    }
  }
}
const q = new T.Quaternion()
export function fasten(main, e, model, mesh) {
  const base = model.getObjectByName('mixamorigNeck')
  const parts = []
  for (const f of [-1, 1]) {
    const arm = model.getObjectByName('mixamorig' + (f > 0 ? 'Left' : 'Right') + 'Arm')
    for (const top of [0, 1]) {
      const obj = mesh('clasp-' + e.model + '-' + f + '-' + top, (b) => (top ? crest : shell)(b, e.model, f))
      obj.userData.clasp = true
      main.add(obj)
      parts.push({ f, obj, top, arm, phase: f < 0 ? 2 : 3 })
    }
  }
  const armBase = v(),
    neck = v()
  // The two attached parts are in the boss's normalised frame. After
  // reparenting they live in metres under the stationary actor container.
  return (frame, t, motion, w, scene) => {
    main.updateWorldMatrix(true, false)
    if (base) main.worldToLocal(base.getWorldPosition(neck))
    for (const piece of parts) {
      const { obj, f, phase, top, arm } = piece
      const heat = obj.material.userData.heat
      if (e.phase < phase) {
        if (piece.flight) {
          main.add(obj)
          piece.flight = null
          obj.visible = true
        }
        if (arm) main.worldToLocal(arm.getWorldPosition(armBase))
        else armBase.set(0.139 * f, 0.721, 0)
        const sign = armBase.x * f < -0.025 ? -1 : 1
        const size = e.model === 'demon' ? 0.881 : e.model === 'mother' ? 0.672 : 0.782
        const offset = e.model === 'demon' ? 0.065 : 0.038
        obj.scale.set(sign * size, size, size)
        obj.position.copy(armBase)
        obj.position.x += f * sign * (offset + top * 0.06 * size)
        obj.position.y += 0.013 + top * 0.042 * size
        obj.position.z += 0.011
        obj.rotation.set(
          0.06 + w * 0.14,
          clamp((armBase.z - neck.z) * -2.32 * f, -0.71, 0.71),
          -f * (0.121 + w * 0.137),
          'YXZ',
        )
        heat.value = 0.32 + 0.56 * w + (e.veil ? 0.62 : 0.09) + 0.118 * Math.sin(t * 4.5)
        continue
      }
      if (!motion) {
        obj.visible = false
        continue
      }
      if (!piece.flight) {
        frame.attach(obj)
        const a = e.a + f * (top ? 1.142 : 1.85)
        const speed = e.height * (top ? 1.191 : 0.77)
        piece.flight = toss(
          obj.position.clone(),
          Math.sin(a) * speed,
          top ? 3.8 : 2.1,
          Math.cos(a) * speed,
          e.height * (top ? 0.101 : 0.086),
        )
        piece.initial = obj.quaternion.clone()
        piece.scale = obj.scale.clone()
        piece.axis = v(0.55 * f, top ? 0.323 : 0.792, top ? -0.826 : 0.408).normalize()
        piece.contact = false
        piece.start = t
      }
      if (!obj.visible) continue
      const age = t - piece.start
      const { tumble, sink, settled, touch } = piece.flight(age, obj.position)
      if (!piece.contact && touch) {
        piece.contact = true
        if (!settled) scene?.fx?.('clasp', obj.position, { top, tint: e.tint, a: e.a + f * 1.43 })
      }
      if (settled) {
        obj.visible = false
        continue
      }
      q.setFromAxisAngle(piece.axis, tumble * f * (top ? 11.2 : 7.3))
      obj.quaternion.copy(piece.initial).premultiply(q)
      obj.scale.copy(piece.scale).multiplyScalar(1 - sink * sink)
      heat.value = 0.27 + 3.61 * Math.exp(-4.1 * age)
    }
  }
}
