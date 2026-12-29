import { v, red, TAU, brass, gold, bone } from './geometry.js'
import { clamp } from '../game/dungeon.js'
import { headMount } from './bearing.js'
import * as T from 'three'

// Equipment is authored in fractions of body height. Sample the animated
// spine and skull after IK, including in the preview beyond a threshold.
const steel = 0x677080,
  tin = 0xb4bac7,
  seal = 0xff4c13,
  cord = 0x452432,
  leather = 0x3a2026,
  oil = 0x222432
const purple = 0x452357,
  silk = 0x2c1638,
  opal = 0xd588ff,
  azure = 0x69caff,
  reed = 0x83634e
function mantle(b, enemy) {
  const judge = enemy === 'elite',
    metal = judge ? 0x724532 : 0x3a414c
  // Flared backplate with five overlapping horizontal lames.
  b.ell(0, -0.035, -0.012, 0.141, 0.212, 0.112, metal, 0, 0, 0, 0, 14)
  b.ell(0, 0.073, -0.024, 0.176, 0.12, 0.134, oil)
  for (let i = 0; i < 5; i++) {
    const a = i * 0.037
    b.ell(0, a - 0.134, 0.001, 0.127 + 0.008 * i, 0.055, 0.116, metal, 0, -0.084)
    b.ell(0, a - 0.146, 0.001, 0.128 + 0.008 * i, 0.043, 0.118, i === 0 ? brass : steel, 13, -0.11)
  }
  b.ell(0, 0.054, 0.043, 0.175, 0.104, 0.098, metal)
  b.ell(0, -0.139, 0, 0.128, 0.043, 0.127, leather, 17)
  b.rock(0, -0.145, 0.129, 0.032, 0.036, 0.012, gold, 13)
  for (const f of [-1, 1]) {
    // Asymmetric lamellar tassets and a hammered edge.
    for (let j = 0; j < 3; j++) {
      const x = f * (0.051 + j * 0.029),
        z = 0.083 - j * 0.037
      b.rock(
        x,
        -0.211,
        z,
        0.047,
        0.117 - 0.026 * j,
        0.033,
        judge ? red : steel,
        17,
        0.07,
        0.15 * f,
        f * -0.108,
      )
      b.rock(x, -0.201, z + 0.025, 0.009, 0.081 - j * 0.013, 0.009, brass, 13)
    }
    for (let j = 0; j < 3; j++) {
      const x = f * (0.16 - 0.013 * j),
        y = 0.038 + 0.035 * j
      b.ell(x, y, 0, 0.115, 0.064, 0.135, j === 2 ? metal : oil, 0, 0, 0, 0.41 * f)
      b.ell(x, y - 0.002, 0, 0.12, 0.049, 0.138, judge ? brass : steel, 13, 0, 0, 0.41 * f)
    }
    for (let i = 0; i < 3; i++) {
      const x = 0.149 + i * 0.049
      b.rod(
        v(f * x, 0.148 - i * 0.021, 0.009),
        v(f * (x + 0.025 + i * 0.023), 0.194 - i * 0.019 + (judge ? 0.065 : 0.004), 0.012),
        0.021,
        judge ? gold : tin,
        13,
        0.001,
        5,
      )
    }
    for (let k = 0; k < 4; k++) {
      const h = 0.055 - k * 0.034
      b.rod(
        v(0, h - 0.072, 0.137),
        v(f * (0.086 - k * 0.009), h + 0.016, 0.114),
        0.011,
        judge ? brass : steel,
        13,
        0.004,
        6,
      )
    }
    b.rod(v(0, -0.046, 0.139), v(f * 0.143, 0.101, 0.086), 0.013, brass, 13, 0.008)
    b.rod(v(f * 0.138, 0.125, -0.058), v(f * 0.006, -0.159, -0.134), 0.012, brass, 13)
    b.rock(0.103 * f, 0.046, 0.127, 0.031, 0.072, 0.021, judge ? red : steel, 13, 0, 0, f * -0.68)
  }
  for (const z of [0.143, -0.149]) {
    b.rock(0, 0.016, z, 0.039, 0.093, 0.024, brass, 13)
    b.rock(0, 0.016, z * 1.112, 0.023, 0.051, 0.01, judge ? seal : 0xffb159, 14)
  }
  if (judge)
    for (const f of [-1, 1]) {
      b.rod(v(f * 0.106, 0.049, -0.126), v(f * 0.253, 0.314, -0.126), 0.015, brass, 13, 0.007)
      b.rock(f * 0.247, 0.316, -0.126, 0.026, 0.052, 0.026, brass, 13, 0, 0, -0.58 * f)
      for (let i = 0; i < 4; i++) {
        const x = 0.217 + 0.018 * i
        b.rock(x * f, 0.065 - i * 0.026, -0.133, 0.021, 0.203 - i * 0.056, 0.012, red, 17, 0, 0, -0.028 * f)
      }
    }
}
function helm(b, judge) {
  const metal = judge ? 0x583934 : 0x373945,
    slit = judge ? seal : 0xff9e31
  b.ell(0, 0.011, 0.005, 0.096, 0.119, 0.111, metal, 0, 0, 0, 0, 15)
  b.ell(0, 0.086, 0.014, 0.087, 0.091, 0.091, metal, 0, 0, 0, 0, 14)
  for (let i = 0; i < 10; i++) {
    const a = (TAU * i) / 10
    b.curve(
      [
        v(Math.sin(a) * 0.095, 0.045, Math.cos(a) * 0.11),
        v(Math.sin(a) * 0.081, 0.124, Math.cos(a) * 0.093),
        v(0, 0.174, 0),
      ],
      0.0038,
      judge ? brass : steel,
      13,
      6,
      4,
    )
  }
  for (const f of [-1, 1]) {
    const p = f * 0.049
    b.ell(p, -0.011, 0.084, 0.061, 0.067, 0.037, metal, 0, 0, 0, -0.24 * f)
    b.ell(p, 0.027, 0.082, 0.063, 0.032, 0.042, judge ? brass : steel, 13, 0, 0, 0.21 * f)
    b.rock(p, -0.047, 0.104, 0.053, 0.074, 0.024, metal, 0, 0, 0, -f * 0.141)
    b.ell(p, 0.004, 0.113, 0.039, 0.019, 0.014, 0x100608, 0, 0, 0, f * 0.18)
    b.rock(p, 0.004, 0.128, 0.029, 0.006, 0.007, slit, 14, 0, 0, f * 0.18)
    b.rod(v(p, -0.081, 0.12), v(0.09 * f, -0.009, 0.101), 0.006, brass, 13, 0.004)
    b.rod(v(0, -0.064, 0.128), v(0.079 * f, -0.041, 0.118), 0.004, brass)
    b.rock(0.091 * f, 0.034, -0.021, 0.019, 0.093, 0.054, brass, 13, 0, 0, -f * 0.35)
    if (judge)
      b.curve(
        [
          v(f * 0.081, 0.054, 0),
          v(f * 0.123, 0.091, -0.034),
          v(f * 0.156, 0.163, -0.092),
          v(f * 0.147, 0.206, -0.147),
        ],
        0.013,
        brass,
        13,
        8,
        5,
      )
  }
  b.rock(0, 0.018, 0.126, 0.021, 0.136, 0.019, brass, 13)
  b.rock(0, 0.043, 0.132, 0.011, 0.058, 0.018, slit, 14)
  b.rod(v(0, 0.136, -0.055), v(0, 0.198, -0.092), 0.017, gold, 13, 0.002, 6)
}
function hood(b, mage) {
  const fabric = mage ? silk : 0x182333,
    jewel = mage ? opal : azure
  b.ell(0, 0.021, 0.003, 0.101, 0.118, 0.119, fabric, 17, 0.14, 0, 0, 14)
  b.ell(0, 0.063, -0.033, 0.104, 0.103, 0.116, fabric, 17, -0.28, 0, 0, 14)
  b.ell(0, -0.008, 0.099, 0.073, 0.097, 0.033, 0x0d0b16)
  for (const f of [-1, 1]) {
    b.ell(f * 0.068, -0.026, 0.045, 0.038, 0.144, 0.064, fabric, 17, 0.095, 0, 0.162 * f)
    b.curve(
      [
        v(0, 0.114, 0.06),
        v(0.066 * f, 0.057, 0.101),
        v(f * 0.092, -0.068, 0.089),
        v(f * 0.113, -0.151, 0.057),
      ],
      0.0074,
      mage ? brass : steel,
      13,
      10,
      5,
    )
    b.ell(0.028 * f, 0.013, 0.126, 0.022, 0.006, 0.007, jewel, 14, 0, 0, f * 0.234)
    if (mage) {
      b.rock(f * 0.069, 0.116, 0.02, 0.025, 0.17, 0.033, brass, 13, 0, 0, -f * 0.245)
      b.rock(f * 0.076, 0.137, 0.048, 0.012, 0.078, 0.02, purple, 16, 0, 0, -f * 0.245)
      b.ring(f * 0.082, -0.057, 0.112, 0.025, 0.005, brass, 13, 0, 0, 0, 14)
    }
  }
  if (mage) {
    b.rock(0, 0.137, 0.068, 0.062, 0.173, 0.027, brass, 13)
    b.rock(0, 0.139, 0.089, 0.046, 0.145, 0.023, purple, 17)
    b.rock(0, 0.137, 0.109, 0.02, 0.064, 0.013, opal, 14)
    b.rock(0, -0.048, 0.138, 0.019, 0.111, 0.018, brass, 13)
  } else b.rock(0, -0.043, 0.126, 0.064, 0.052, 0.021, 0x42262b, 17)
}
function ranger(b) {
  b.ell(0, -0.031, -0.006, 0.127, 0.219, 0.102, leather, 17)
  b.ell(0, 0.023, -0.058, 0.156, 0.106, 0.092, 0x11253b, 17)
  for (const f of [-1, 1]) {
    b.ell(f * 0.121, 0.079, -0.005, 0.085, 0.068, 0.108, 0x222e43, 17)
    b.ell(f * 0.124, 0.043, -0.002, 0.087, 0.043, 0.117, leather, 17)
    b.beam(v(0.117 * f, 0.122, 0.061), v(-0.078 * f, -0.159, 0.098), 0.032, 0.025, reed, 17)
    b.rock(0.119 * f, -0.098, 0.004, 0.046, 0.073, 0.079, leather, 17)
  }
  for (let j = 0; j < 3; j++) {
    b.ell(
      0,
      0.091 + 0.019 * j,
      0.013,
      0.174 - j * 0.022,
      0.044,
      0.131 - j * 0.009,
      0x2b3445,
      17,
      0.026,
      0.14,
      Math.sin(j) * 0.1,
    )
  }
  b.rock(0, 0.005, 0.106, 0.043, 0.049, 0.012, brass, 13)
  b.rock(0, 0.004, 0.12, 0.022, 0.023, 0.005, azure, 14)
  // Quiver, fletching and cross-straps stay on the back as the chest turns.
  b.cyl(0.096, 0.036, -0.127, 0.044, 0.069, 0.326, leather, 17, 10, 0, 0, -0.555)
  for (let i = 0; i < 5; i++) {
    const z = -0.134 + (i % 2) * 0.036,
      k = i * 0.034
    b.rod(v(0.112, 0.134, -0.13), v(0.192 + k, 0.275 + 0.04 * Math.sin(i), z), 0.006, bone, 17)
    b.rock(
      0.189 + k,
      0.275 + 0.04 * Math.sin(i),
      z,
      0.017,
      0.047,
      0.007,
      i % 2 ? azure : tin,
      13,
      0,
      0,
      -0.346 - k * 4,
    )
  }
  for (let k of [-0.114, 0.144])
    b.cyl(
      0.096 + 0.54 * k,
      0.043 + 0.84 * k,
      -0.129,
      k < 0 ? 0.055 : 0.07,
      k < 0 ? 0.055 : 0.07,
      0.023,
      brass,
      13,
      10,
      0,
      0,
      -0.555,
    )
}
function nun(b) {
  const cloth = 0x352142
  b.ell(0, -0.023, 0.003, 0.132, 0.203, 0.114, cloth, 17)
  b.ell(0, 0.048, -0.042, 0.172, 0.081, 0.145, silk, 17)
  b.ell(0, 0.113, 0, 0.144, 0.066, 0.127, 0x281829, 17)
  for (let i = 0; i < 14; i++) {
    const a = (TAU * (i + 0.5)) / 14
    b.with(0, 0, 0, a, () => {
      const y = 0.244 + 0.076 * Math.sin(a * 5)
      b.rock(0, -0.259, -0.144, 0.077, y + 0.038, 0.049, i % 2 ? silk : cloth, 17, 0.128, 0, -0.074)
      b.rock(
        0.006,
        -0.266,
        -0.188,
        0.009,
        y * 0.99,
        0.006,
        i % 4 ? brass : opal,
        i % 4 ? 13 : 16,
        0.135,
        0,
        -0.074,
      )
    })
  }
  b.ring(0, 0.075, -0.184, 0.249, 0.011, brass, 13)
  b.ring(0, 0.075, -0.184, 0.221, 0.004, opal, 14)
  for (let i = 0; i < 16; i++) {
    const a = (TAU * i) / 16
    b.rock(
      0.253 * Math.sin(a),
      0.075 + 0.253 * Math.cos(a),
      -0.191,
      0.013,
      0.054,
      0.015,
      i % 4 === 0 ? opal : gold,
      i % 4 === 0 ? 14 : 13,
      0,
      0,
      -a,
    )
  }
  for (const f of [-1, 1]) {
    b.ell(f * 0.137, 0.082, 0, 0.093, 0.069, 0.125, silk, 17)
    b.curve([v(0.218 * f, 0.084, 0.036), v(0.142 * f, 0.034, 0.117), v(0, -0.051, 0.121)], 0.008, brass, 13)
    b.curve([v(0.142 * f, 0.081, 0.033), v(0.093 * f, -0.042, 0.103), v(0, -0.092, 0.138)], 0.006, gold, 13)
    b.rock(f * 0.162, 0.121, 0.01, 0.074, 0.106, 0.082, purple, 17, 0, 0, -0.536 * f)
    for (let i = 0; i < 4; i++)
      b.ell(f * (0.042 + 0.043 * i), -0.038 + 0.012 * i, 0.121, 0.014, 0.015, 0.013, gold, 13, 0, 0, 0, 6)
  }
  b.rock(0, -0.121, 0.145, 0.035, 0.069, 0.012, opal, 14)
}
function collar(b) {
  for (let j of [-1, 0, 1])
    b.ring(
      0,
      0,
      j * 0.047,
      0.21,
      j === 0 ? 0.057 : 0.016,
      j === 0 ? leather : brass,
      j === 0 ? 17 : 13,
      0,
      0,
      0,
      20,
    )
  for (let i = 0; i < 13; i++) {
    const a = (i * TAU) / 13,
      org = (r) => v(r * Math.sin(a), r * Math.cos(a), 0)
    b.rod(org(0.244), org(0.338 + 0.023 * Math.cos(a * 3)), 0.037, i % 3 === 0 ? gold : steel, 13, 0.001, 6)
  }
  b.ring(0, -0.269, 0.071, 0.056, 0.012, brass, 13, 0, 0, 0, 18)
  b.rock(0, -0.291, 0.071, 0.036, 0.076, 0.036, seal, 14)
}
export function retainer(e, model, group, make) {
  const kind = e.arm || e.kind
  if (kind === 'dead') return
  const isDog = kind === 'hound'
  const bones = (...names) => names.map((k) => model.getObjectByName((isDog ? '' : 'mixamorig') + k))
  const [chest, neck, head, l, r] = isDog
    ? bones('neck1', 'chest', 'head')
    : bones('Spine1', 'Neck', 'Head', 'LeftArm', 'RightArm')
  if (!chest || !head || !neck || (!isDog && (!l || !r))) return
  const mage = kind === 'witch',
    cloth = mage || kind === 'archer'
  const body = make('raiment-' + kind, (b) => {
    if (isDog) collar(b)
    else if (mage) nun(b)
    else if (cloth) ranger(b)
    else mantle(b, kind)
  })
  const mask = !isDog && make('hood-' + kind, (b) => (cloth ? hood(b, mage) : helm(b, kind === 'elite')))
  if (!isDog) {
    body.scale.setScalar(cloth ? 0.923 : 0.937)
    mask.scale.setScalar(0.918)
  }
  group.add(body)
  if (mask) group.add(mask)
  const inverse = new T.Matrix4(),
    a = v(),
    d = v(),
    f = v(),
    x = v(),
    z = v(),
    frame = new T.Matrix4()
  const follow = mask && headMount(head, mask, 0.009)
  const local = (n, v) => v.setFromMatrixPosition(n.matrixWorld).applyMatrix4(inverse)
  const bracers = !isDog && wraps(group, make, bones, local, cloth)
  group.userData.fit = (pivot, weight) => {
    pivot.updateWorldMatrix(true, false)
    model.updateMatrixWorld(true)
    inverse.copy(pivot.matrixWorld).invert()
    local(chest, a)
    local(neck, d)
    const power = 0.618 + weight * 2.59 + (e.hit > 0 ? 0.48 : 0)
    body.material.userData.heat.value = power
    if (isDog) {
      body.position.copy(a).lerp(d, 0.29)
      f.subVectors(a, d).normalize()
      body.rotation.set(-Math.asin(clamp(f.y, -1, 1)) + 0.24, Math.atan2(f.x, f.z), 0.076 * weight, 'YXZ')
      return
    }
    bracers()
    body.position.copy(a).lerp(d, 0.224)
    d.sub(a).normalize()
    local(l, f).sub(local(r, a))
    z.crossVectors(f, d).normalize()
    x.crossVectors(d, z).normalize()
    body.quaternion.setFromRotationMatrix(frame.makeBasis(x, d, z))
    local(head, a)
    mask.position.copy(a)
    follow(pivot)
    mask.material.userData.heat.value = power
  }
}

// The same set of ridged greaves fits both tibias and both forearms.
// Scale along the bone, not uniformly in world space.
function wraps(group, make, bones, local, cloth) {
  const parts = []
  for (const side of ['Left', 'Right']) {
    parts.push([...bones(side + 'Leg', side + 'Foot'), cloth ? 0.815 : 1])
    parts.push([...bones(side + 'ForeArm', side + 'Hand'), cloth ? 0.64 : 0.793])
  }
  const shell = make('bindings-' + Number(cloth), (b) => {
    const col = cloth ? 0x32222a : 0x42434b,
      t = cloth ? 0x926b45 : steel
    b.cyl(0, 0.015, 0, 0.044, 0.062, 0.82, col, cloth ? 17 : 0, 9)
    for (let i = 0; i < 5; i++) {
      const y = -0.375 + 0.188 * i,
        r = 0.047 + i * 0.005
      b.cyl(0, y, 0, r, r + 0.0018, 0.082, i % 2 ? brass : t, 13, 9)
    }
    for (let i = 0; i < 5; i++)
      b.with(0, 0, 0, (i * TAU) / 5, () => {
        b.rock(0, 0.053, 0.057, 0.023, 0.409, 0.014, col, cloth ? 17 : 0, 0.022)
        b.rock(0, 0.263, 0.071, 0.008, 0.118, 0.007, t, 13)
        b.rock(0, -0.271, 0.056, 0.009, 0.041, 0.006, brass, 13)
      })
  })
  const inst = new T.InstancedMesh(shell.geometry, shell.material, 4)
  inst.castShadow = inst.receiveShadow = true
  inst.frustumCulled = false
  inst.instanceMatrix.setUsage(T.DynamicDrawUsage)
  group.add(inst)
  const p = v(),
    q = v(),
    scale = v(),
    up = v(0, 1, 0),
    rot = new T.Quaternion(),
    matrix = new T.Matrix4()
  return () => {
    for (let i = 0; i < parts.length; i++) {
      const [top, low, w] = parts[i]
      if (!top || !low) continue
      local(top, p)
      local(low, q)
      p.sub(q)
      const height = p.length()
      q.addScaledVector(p, 0.52)
      scale.set(w, height, w)
      rot.setFromUnitVectors(up, p.normalize())
      inst.setMatrixAt(i, matrix.compose(q, rot, scale))
    }
    inst.instanceMatrix.needsUpdate = true
  }
}
