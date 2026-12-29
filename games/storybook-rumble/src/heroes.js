import { lock, bakeContact, textile, edgePass } from './detail.js'

import { bindRig } from './rig.js'

import { form, portrait } from './sculpt.js'

import {
  T,
  ball as sphere,
  box,
  rod as beam,
  hoop as ring,
  curl as curve,
  group,
  cyl as cone,
  merge,
  solid,
} from './shapes.js'

const PI = Math.PI,
  tau = 2 * PI,
  iv = 0xffebc3,
  white = 0xfff8ee,
  gold = 0xffaf22,
  red = 0xd51e17,
  navy = 0x282346

const skins = [0xe38a58, 0xe19361, 0xffb289, 0xffb288, 0xf5986e, 0xffb387, 0x924024, 0xc77442],
  hair = [0x361827, iv, 0x211426, 0x153c3a, 0xb12928, 0x542031, 0x651086, white]

import { acting, hands } from './acting.js'

export const coats = [0xfa8220, 0x98382b, 0xffe8bb, 0x098a83, 0xdd3934, 0xe5f3ff, 0x8e1aac, 0xb22a12]

const legC = [0x623035, 0x47232c, 0xf0d19a, 0x5d2a2b, 0x562942, 0xf7fcff, navy, 0xe97f17]

const bootC = [7681843, 0x381d28, 0xf0880a, 7681843, 0x783b32, 0x3757b0, 0x37e6dc, 5317938]

export function puppet(i, high = !1, low = !1) {
  const ball = (g, c, x, y, z, w, h = w, d = w, n = 12) =>
    sphere(g, c, x, y, z, w, h, d, high ? n : Math.max(4, Math.round(n * (low ? 0.37 : w <= 0.15 ? 0.57 : 0.73))))
  const cyl = (g, c, x, y, z, a, b, h, n = 12) =>
    cone(g, c, x, y, z, a, b, h, high ? n : Math.max(5, Math.ceil(n * (low ? 0.42 : 0.59))))
  const rod = (g, c, a, b, r, R = r, n = 8) => beam(g, c, a, b, r, R, high ? n : low ? 5 : 6)
  const hoop = (g, c, x, y, z, r, w, n = 32) =>
    ring(g, c, x, y, z, r, w, high ? n : Math.max(8, Math.round(n * (low ? 0.41 : 0.59))))
  const curl = (g, c, pts, n = 9) => curve(g, c, pts, high ? n : low ? 5 : 8)
  let j = i - 1,
    skin = skins[j],
    h = hair[j],
    c = coats[j],
    wide = 2 === i,
    child = 4 === i || 6 === i,
    old = 8 === i
  let w = [0.41, 0.68, 0.355, 0.43, 0.375, 0.48, 0.415, 0.58][j],
    leg = [0.98, 0.76, 1.22, 0.67, 1.04, 0.76, 1.03, 0.61][j],
    bodyH = [0.88, 1.04, 0.89, 0.75, 0.84, 0.79, 0.84, 0.92][j]
  let root = group(),
    pivot = group(root),
    body = group(pivot, 0, leg, 0),
    head = group(body, 0, bodyH + 0.46, 0),
    face = group(head),
    torso = group(body),
    arms = [],
    legs = [],
    bits = group(body, 0, bodyH, -0.24)
  let mat = solid.clone(),
    N = high ? 36 : low ? 14 : 24,
    blink = {
      value: 0,
    },
    focus = {
      value: 0,
    },
    expression = {
      value: 0,
    },
    look = {
      value: 0,
    }
  mat.map = portrait(i, skin) || null
  mat.roughness = 0.71
  mat.onBeforeCompile = (s) => {
    s.uniforms.blink = blink
    s.uniforms.focus = focus
    s.uniforms.expression = expression
    s.uniforms.look = look
    s.vertexShader =
      'uniform float focus;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\n gl_Position.z-=.076*gl_Position.w*focus;',
      )
    s.fragmentShader =
      'uniform float blink;uniform float expression;uniform float look;\n' +
      s.fragmentShader
        .replace(
          '#include <map_fragment>',
          '\n   vec2 uv=vMapUv;\n   float lid=smoothstep(.404,.48,uv.y)*(1.-smoothstep(.55,.605,uv.y));\n   float mouth=smoothstep(.199,.266,uv.y)*(1.-smoothstep(.335,.383,uv.y))*(1.-smoothstep(.108,.185,abs(uv.x-.5)));\n   float eyeBand=smoothstep(.068,.127,abs(uv.x-.5))*(1.-smoothstep(.251,.317,abs(uv.x-.5)));\n   uv.y+=lid*.104*blink*sign(uv.y-.49)*eyeBand;\n   uv.x+=look*.013*lid*eyeBand;\n   uv.y+=(uv.y-.322)*mouth*expression*.248;\n   uv.x+=(uv.x-.5)*mouth*expression*.113;\n   diffuseColor*=texture2D(map,uv);\n  ',
        )
        .replace(
          '#include <opaque_fragment>',
          '\n   float fresnel=pow(1.0-saturate(dot(normal,normalize(vViewPosition))),2.15);\n   outgoingLight = outgoingLight*vec3(1.05,1.045,1.07)+vec3(1.0,.58,.28)*fresnel*.32*smoothstep(-.5,.85,normal.y-normal.x*.65);\n   #include <opaque_fragment>\n  ',
        )
  }
  textile(mat, h, skin, high, low)
  const tuft = (parent, color, pts, kind = 3, front) =>
    lock(parent, color, pts, high ? 17 : low ? 5 : 11, high ? 10 : low ? 5 : 8, kind, front)
  const secondary = []
  function sway(parent, x, y, z, kind, d = 1) {
    const joint = group(parent, x, y, z),
      piece = group(joint)
    secondary.push({
      joint,
      piece,
      kind,
      d,
    })
    return piece
  }
  let headSize = child ? 1.19 : wide ? 1.14 : old ? 1.12 : 3 === i ? 0.99 : 1.085
  head.scale.setScalar(headSize)
  let jaw = wide || old ? 0.5 : 3 === i ? 0.381 : 0.45
  form(
    face,
    mat.map ? 0xffffff : skin,
    [
      [-0.526, 0.004, 0.004, 0.16, 0.55],
      [-0.486, 0.22, 0.24, 0.14, 0.77],
      [-0.4, 0.9 * jaw, 0.397, 0.082, 0.93],
      [-0.25, 1.18 * jaw, 0.509, 0.048],
      [-0.134, 0.585, 0.55, 0.029],
      [-0.052, 0.584, 0.56, 0.01],
      [0.064, 0.578, 0.558, 0],
      [0.226, 0.585, 0.519, 0, 0.935],
      [0.358, 0.523, 0.46, 0, 0.88],
      [0.505, 0.383, 0.356],
      [0.603, 0.01],
    ],
    N,
    !0,
  )
  ball(face, skin, 0, -0.111, 0.575, wide || old ? 0.137 : 0.074, wide ? 0.096 : 0.051, wide ? 0.079 : 0.052)
  ball(face, h, 0, 0.18, -0.126, 0.63, 0.557, 0.553, N)
  for (let d of [-1, 1]) {
    ball(face, skin, 0.567 * d, -0.105, 0.016, 0.125, 0.168, 0.115)
    ball(face, wide ? 0xab502f : 0xca6444, 0.614 * d, -0.113, 0.096, 0.047, 0.093, 0.04)
  }
  if (1 === i) {
    ball(face, c, 0, 0.088, -0.197, 0.741, 0.671, 0.642, N)
    hoop(face, c, 0, 0.064, -0.035, 0.667, 0.087).scale.y = 0.94
    for (let d of [-1, 1]) {
      curl(face, h, [
        [0.25 * d, 0.45, 0.29, 0.19],
        [0.52 * d, 0.22, 0.312, 0.128],
        [0.538 * d, -0.034, 0.247, 0.019],
      ])
      let rim = group(face, 0.24 * d, 0.566, 0.471)
      rim.rotation.x = -0.65
      rim.rotation.y = 0.27 * d
      ball(rim, navy, 0, 0, 0, 0.214, 0.184, 0.083)
      hoop(rim, gold, 0, 0, 0.052, 0.177, 0.034, 20).scale.x = 1.1
      ball(rim, 0x967385, -0.04, 0.061, 0.075, 0.074, 0.02, 0.014)
    }
    for (let n = 0; n < 4; n++) {
      curl(face, 2 === n ? 0x4b2223 : h, [
        [0.11, 0.56, 0.273, 0.11],
        [0.16 * (n - 1.5), 0.391, 0.468, 0.125],
        [0.231 * (n - 2), 0.269, 0.508, 0.087],
        [0.211 * (n - 2.52), 0.32, 0.45, 0.015],
      ])
    }
    for (let n = 0; n < 3; n++) {
      curl(face, 1 === n ? 0x542527 : h, [
        [0.2, 0.557, 0.078, 0.125],
        [0.107, 0.736, 0.11 + 0.06 * n, 0.125],
        [-0.21, 0.828 - 0.078 * n, 0.161 + 0.081 * n, 0.123],
        [-0.5, 0.725 - 0.146 * n, 0.138 + 0.098 * n, 0.007],
      ])
    }
    ball(torso, red, 0, bodyH - 0.014, 0.016, 0.475, 0.182, 0.438)
    curl(torso, 5317938, [
      [0.35, 0.77, 0.12, 0.063],
      [0.12, 0.515, 0.34, 0.065],
      [-0.19, 0.31, 0.31, 0.063],
      [-0.39, 0.18, 0.017, 0.07],
    ])
    let satchel = group(torso, -0.383, 0.119, -0.243)
    satchel.rotation.set(-0.13, 0.53, -0.15)
    box(satchel, 0x633030, 0, 0, 0, 0.495, 0.428, 0.237, 0.066)
    box(satchel, 0xa35b36, 0, 0.1, -0.095, 0.516, 0.225, 0.093, 0.043)
    box(satchel, iv, 0, 0.218, -0.029, 0.387, 0.214, 0.034, 0.014).rotation.z = 0.176
    ball(satchel, red, 0, 0.218, -0.064, 0.051, 0.052, 0.018)
    box(satchel, gold, 0, 0.018, -0.15, 0.076, 0.118, 0.035, 0.015)
    const scarf = sway(body, 0.236, bodyH, -0.239, 'scarf')
    tuft(
      scarf,
      red,
      [
        [0, 0, 0, 0.081, 0.062],
        [0.389, 0.142, -0.39, 0.114, 0.081],
        [0.729, 0.176, -0.756, 0.181, 0.085],
        [1.079, 0.119, -1.033, 0.192, 0.033],
        [1.218, 0.254, -1.179, 0.117, 0.018],
      ],
      0,
    )
    if (!low) {
      rod(face, gold, [-0.12, 0.598, 0.496], [0.12, 0.598, 0.496], 0.032)
      for (let d of [-1, 1]) {
        ball(face, 0xfee0be, 0.235 * d - 0.068, 0.639, 0.537, 0.049, 0.017, 0.021)
        tuft(face, h, [
          [0.429 * d, 0.382, 0.251, 0.098, 0.079],
          [0.533 * d, 0.21, 0.286, 0.128, 0.107],
          [0.601 * d, 0.118, 0.214, 0.094, 0.065],
          [0.73 * d, 0.226, 0.187, 0.002, 0.002],
        ])
      }
    }
  } else if (2 === i) {
    ball(face, 8660274, 0, 0.405, -0.132, 0.652, 0.383, 0.54)
    form(
      face,
      iv,
      [
        [-0.712, 0.013, 0.014, 0.454],
        [-0.61, 0.224, 0.173, 0.395],
        [-0.44, 0.413, 0.238, 0.326],
        [-0.347, 0.451, 0.222, 0.306, 0.683],
        [-0.257, 0.354, 0.169, 0.247, 0.55],
      ],
      N,
    )
    for (let a = -2; a <= 2; a++) {
      let x = 0.119 * a
      tuft(face, a % 2 === 0 ? 0xffedcc : 0xf6d9b1, [
        [x, -0.303, 0.478, 0.094, 0.021],
        [x, -0.417, 0.542 - 0.037 * Math.abs(a), 0.143, 0.048],
        [0.774 * x, -0.577, 0.526 - 0.022 * Math.abs(a), 0.116, 0.047],
        [0.42 * x, 0.055 * Math.abs(a) - 0.734, 0.46, 0.003, 0.005],
      ])
    }
    for (let d of [-1, 1]) {
      rod(face, 5317938, [0.422 * d, 0.39, 0.05], [0.663 * d, 0.495, 0.058], 0.215, 0.215)
      curl(face, iv, [
        [0.414 * d, 0.379, 0, 0.183],
        [0.743 * d, 0.52, 0, 0.18],
        [0.78 * d, 0.773, 0.012, 0.109],
        [0.544 * d, 0.918, 0.08, 0.008],
      ])
      tuft(face, 0xffefcb, [
        [0.006 * d, -0.163, 0.596, 0.028, 0.044],
        [0.152 * d, -0.177, 0.596, 0.074, 0.079],
        [0.359 * d, -0.227, 0.516, 0.083, 0.063],
        [0.493 * d, -0.193, 0.426, 0.051, 0.046],
        [0.547 * d, -0.087, 0.363, 0.003, 0.002],
      ])
      low || (hoop(face, 0xd69230, 0.641 * d, 0.483, 0.059, 0.191, 0.029, 18).rotation.y = 1.19 * d)
      ball(face, h, 0.542 * d, 0.084, -0.07, 0.148, 0.203, 0.243)
    }
  } else if (3 === i) {
    ball(face, h, 0, 0.293, -0.19, 0.66, 0.506, 0.621, N)
    for (let d of [-1, 1]) {
      curl(face, h, [
        [0.098 * d, 0.529, 0.196, 0.128],
        [0.382 * d, 0.385, 0.296, 0.097],
        [0.54 * d, 0.179, 0.208, 0.076],
        [0.598 * d, 0.033, 0.057, 0.014],
      ])
    }
    ball(face, h, -0.279, 0.332, -0.531, 0.404, 0.407, 0.395, N)
    for (let n = 0; n < 3; n++) {
      curl(face, 1 === n ? 0xffc415 : gold, [
        [-0.347, 0.405, -0.311, 0.025],
        [-0.726, 0.58 + 0.19 * (n - 1), -0.33, 0.099],
        [-1.25, 0.58 + 0.426 * (n - 1), -0.443, 0.005],
      ])
    }
    for (let d of [-1, 1]) {
      hoop(face, gold, 0.61 * d, -0.259, 0.11, 0.088, 0.023, 16)
      let cape = sway(body, 0.187 * d, bodyH - 0.035, -0.162, 'wing', d)
      for (let n = 0; n < 3; n++) {
        tuft(
          cape,
          1 === n ? 0x48407b : navy,
          [
            [0.036 * d, 0.047, 0.133, 0.052, 0.07],
            [d * (0.271 + 0.021 * n), -0.315, 0.068 * n, 0.22, 0.152],
            [d * (0.381 + 0.095 * n), 0.114 * n - 0.925, 0.086 * n - 0.145, 0.203, 0.107],
            [d * (0.507 + 0.146 * n), 0.362 * n - 1.96, -0.61, 0.003, 0.003],
          ],
          0,
        )
      }
      ball(torso, gold, 0.319 * d, bodyH - 0.076, 0.168, 0.059, 0.067, 0.047)
    }
  } else if (4 === i) {
    for (let d of [-1, 1]) {
      let bob = sway(head, 0.393 * d, 0.189, -0.095, 'bob', d)
      for (let n = 0; n < 3; n++) {
        tuft(bob, 2 === n ? 0x28605a : h, [
          [0, 0.064, 0.22 * n - 0.166, 0.161, 0.172],
          [0.135 * d, -0.318, 0.216 * n - 0.203, 0.181, 0.165],
          [0.237 * d, -0.621, 0.181 * n - 0.206, 0.209, 0.166],
          [0.116 * d, -0.768, 0.145 * n - 0.185, 0.141, 0.114],
          [0.036 * -d, -0.758, 0.145 * n - 0.198, 0.014, 0.021],
        ])
      }
    }
    let hat = group(face, 0, 0.376, -0.073)
    hat.rotation.z = 0.121
    hat.rotation.x = -0.17
    ball(hat, 0xffd875, 0, -0.026, 0, 0.922, 0.21, 0.883, N)
    ball(hat, 0x05847d, 0, 0.164, 0, 0.963, 0.544, 0.905, N)
    for (let a = 0; a < 5; a++) {
      let p = group(hat)
      p.rotation.y = 1.257 * a
      let dot = ball(p, 0xc5ef26, 0, 0.508, 0.65, 0.192, 0.074, 0.171)
      dot.rotation.x = 0.552
    }
    low || (hoop(hat, 0xffc65d, 0, -0.058, 0, 0.889, 0.034, 32).rotation.x = PI / 2)
    ball(hat, 0xb8ea37, 0, 0.676, 0, 0.157, 0.038, 0.141)
  } else if (5 === i) {
    for (let d of [-1, 1]) {
      curl(face, h, [
        [0.334 * d, 0.38, 0.007, 0.274],
        [0.515 * d, 0.617, -0.086, 0.21],
        [0.683 * d, 0.904, -0.152, 0.005],
      ])
      tuft(face, 0x7f2534, [
        [0.326 * d, 0.352, 0.232, 0.102, 0.059],
        [0.503 * d, 0.54, 0.137, 0.132, 0.05],
        [0.652 * d, 0.839, -0.073, 0.008, 0.008],
      ])
      for (let k = 0; k < 2; k++) {
        tuft(face, k ? 0xc02c25 : 0xe33c27, [
          [0.18 * d, 0.342, -0.25, 0.184, 0.155],
          [0.532 * d, 0.089 - 0.184 * k, -0.397, 0.18, 0.127],
          [0.691 * d, -0.035 - 0.188 * k, -0.496, 0.112, 0.114],
          [d * (0.869 - 0.09 * k), 0.063 - 0.229 * k, -0.511, 0.005, 0.005],
        ])
      }
      let bang = sway(head, 0.018 * d, 0.523, 0.285, 'fringe', d)
      tuft(bang, 0xe74124, [
        [0, 0, 0, 0.105, 0.089],
        [0.206 * d, -0.092, 0.142, 0.127, 0.122],
        [0.443 * d, -0.31, 0.121, 0.163, 0.124],
        [0.652 * d, -0.403, -0.012, 0.114, 0.081],
        [0.874 * d, -0.322, -0.114, 0.003, 0.003],
      ])
      low ||
        tuft(bang, 0xff5617, [
          [0.026 * d, 0.012, 0.012, 0.025, 0.047],
          [0.217 * d, -0.048, 0.221, 0.039, 0.022],
          [0.431 * d, -0.264, 0.228, 0.028, 0.014],
          [0.528 * d, -0.347, 0.15, 0.002, 0.003],
        ])
    }
    for (let a = -1; a <= 1; a++) {
      let p = sway(body, 0, 0.206, -0.277, 'petal', a)
      tuft(
        p,
        0 === a ? 0xc52229 : 0xe63e2e,
        [
          [0, 0, 0, 0.092, 0.106],
          [0, -0.628, 0.013, 0.364, 0.273],
          [0, -1.25, 0.137, 0.443, 0.233],
          [0, -1.966, 0.24, 0.009, 0.004],
        ],
        0,
      )
    }
    curl(torso, iv, [
      [-0.19, 0.84, 0.195, 0.074],
      [-0.087, 0.678, 0.319, 0.074],
      [0.071, 0.46, 0.319, 0.071],
      [0.186, 0.228, 0.245, 0.065],
    ])
    ball(face, h, 0, 0.175, -0.286, 0.678, 0.569, 0.551, N)
    for (let d of [-1, 1]) {
      curl(face, 0xc21a12, [
        [0.121 * d, 0.538, 0.19, 0.129],
        [0.415 * d, 0.302, 0.274, 0.147],
        [0.547 * d, 0.044, 0.137, 0.114],
        [0.485 * d, -0.182, 0.019, 0.021],
      ])
    }
  } else if (6 === i) {
    ball(face, white, 0, 0.097, -0.204, 0.702, 0.711, 0.613, N)
    hoop(face, white, 0, 0.032, 0.226, 0.598, 0.116, 28)
    curl(face, h, [
      [0.216, 0.49, 0.188, 0.056],
      [0.081, 0.416, 0.286, 0.183],
      [-0.21, 0.34, 0.4, 0.136],
      [-0.471, 0.128, 0.252, 0.003],
    ])
    let flap = sway(head, 0.242, 0.608, -0.031, 'ear', 1)
    tuft(
      flap,
      white,
      [
        [0, 0, 0, 0.13, 0.13],
        [0.217, 0.429, 0.026, 0.183, 0.171],
        [0.494, 0.452, 0.025, 0.205, 0.154],
        [0.731, 0.234, 0.083, 0.167, 0.145],
        [0.725, 0.102, 0.104, 0.008, 0.01],
      ],
      0,
    )
    tuft(
      flap,
      0xf58e9d,
      [
        [0.01, 0.047, 0.087, 0.005, 0.02],
        [0.232, 0.371, 0.159, 0.078, 0.038],
        [0.481, 0.378, 0.153, 0.102, 0.047],
        [0.681, 0.183, 0.192, 0.019, 0.012],
      ],
      0,
    )
    let e = sway(head, -0.289, 0.623, -0.046, 'ear', -1)
    ball(e, white, 0, 0.343, 0, 0.215, 0.501, 0.16, N)
    ball(e, 0xf89aa9, 0, 0.398, 0.118, 0.145, 0.347, 0.063)
    ball(torso, 0x1744c3, 0, bodyH - 0.056, 0.152, 0.607, 0.19, 0.541)
    let scarf = sway(body, -0.258, bodyH - 0.047, -0.226, 'scarf', -1)
    tuft(
      scarf,
      0x2544cb,
      [
        [0, 0, 0, 0.098, 0.083],
        [-0.352, 0.064, -0.169, 0.156, 0.114],
        [-0.767, -0.218, -0.391, 0.188, 0.078],
        [-0.848, -0.379, -0.541, 0.168, 0.037],
      ],
      0,
    )
  } else if (7 === i) {
    ball(face, 0x451339, 0, 0.13, -0.201, 0.643, 0.603, 0.59, N)
    let wave = sway(head, 0.364, 0.348, -0.131, 'wave')
    for (let n = 0; n < 4; n++) {
      let z = 0.224 * n - 0.308
      tuft(wave, n % 2 ? 0x82109c : 0x9914b1, [
        [0, 0, 0.55 * z, 0.135, 0.152],
        [-0.276, 0.278, z, 0.234, 0.218],
        [-0.866, 0.384 - 0.051 * n, z + 0.101, 0.261, 0.215],
        [-1.273, 0.061 - 0.087 * n, z + 0.083, 0.208, 0.221],
        [-1.281, -0.193 - 0.052 * n, z + 0.071, 0.159, 0.142],
        [-1.184, -0.292 - 0.028 * n, z + 0.022, 0.024, 0.032],
      ])
    }
    for (let d of [-1, 1]) {
      ball(face, navy, 0.601 * d, 0.055, 0.004, 0.159, 0.295, 0.274)
      ball(face, 2554334, 0.716 * d, 0.056, 0.004, 0.111, 0.232, 0.231)
      low || (hoop(face, 0xc6ffff, 0.812 * d, 0.056, 0.004, 0.129, 0.017, 17).rotation.y = 0.5 * PI)
    }
    ball(torso, navy, 0, 0.517, 0.218, 0.262, 0.324, 0.158)
    let bolt = group(torso, 0, 0.515, 0.366)
    for (let [x, y, l] of [
      [0.007, 0.082, 0.202],
      [-0.008, -0.082, 0.204],
    ]) {
      box(bolt, gold, x, y, 0, 0.07, l, 0.029).rotation.z = -0.557
    }
    box(bolt, gold, 0, 0, 0.005, 0.154, 0.044, 0.028)
  } else {
    ball(face, 0xff9717, 0, 0.411, -0.122, 0.694, 0.479, 0.598, N)
    ball(face, 0xd9710c, 0, 0.482, 0.12, 0.671, 0.258, 0.416, N)
    for (let d of [-1, 1]) {
      tuft(face, 0xfff3cc, [
        [0.242 * d, 0.317, 0.391, 0.043, 0.06],
        [0.481 * d, 0.169, 0.287, 0.089, 0.092],
        [0.552 * d, -0.089, 0.198, 0.105, 0.097],
        [0.652 * d, -0.227, 0.143, 0.107, 0.076],
        [0.519 * d, -0.405, 0.187, 0.012, 0.006],
      ])
      curl(face, iv, [
        [0.083 * d, 0.38, 0.263, 0.128],
        [0.47 * d, 0.203, 0.253, 0.113],
        [0.565 * d, -0.057, 0.196, 0.098],
        [0.654 * d, -0.271, 0.084, 0.072],
        [0.489 * d, -0.402, 0.132, 0.005],
      ])
      curl(face, gold, [
        [0.64 * d, 0.221, -0.104, 0.071],
        [0.456 * d, 0.336, 0.286, 0.144],
        [0.134 * d, 0.454, 0.547, 0.103],
        [-0.164 * d, 0.532, 0.481, 0.043],
      ])
    }
    hoop(bits, 0xf5aa2a, 0, 0.321, -0.17, 0.98, 0.048, 36)
  }
  rod(torso, skin, [0, bodyH - 0.2, 0], [0, bodyH + 0.17, 0], 0.207)
  let skirt = [2, 3, 4, 5, 8].includes(i),
    bottom = 4 === i ? 1.6 * w : 5 === i ? 1.38 * w : skirt ? 1.22 * w : 1.11 * w
  let cut = skirt ? -0.207 : -0.084
  const section = (y, r, k = 1) => [y, r, r * (skirt && y < 0 ? 0.923 : 0.803), 0, k]
  form(
    torso,
    c,
    [
      section(cut, 0.01, 0.45),
      section(cut, 0.93 * bottom, 0.74),
      section(cut + 0.044, bottom),
      section(0.12, 0.994 * w),
      section(0.258, 0.835 * w, 0.84),
      section(0.591 * bodyH, 0.992 * w),
      section(0.774 * bodyH, 1.047 * w),
      section(0.953 * bodyH, 0.746 * w, 0.9),
      section(bodyH + 0.033, 0.148, 0.52),
    ],
    N,
  )
  ;(wide || old || 5 === i || 7 === i) &&
    form(
      torso,
      wide || old || 5 === i ? 8660274 : navy,
      [section(0.108, 1.04 * w), section(0.14, 1.042 * w), section(0.258, 0.91 * w), section(0.267, 0.82 * w)],
      N,
    )
  if (wide || old || 3 === i) {
    ball(torso, iv, 0, 0.843 * bodyH, 0.158, 0.625 * w, 0.22, 0.48 * w, N)
    for (let d of [-1, 1]) {
      curl(torso, wide ? 0x74312b : 3 === i ? navy : c, [
        [0.83 * w * d, 0.765 * bodyH, -0.136, 0.116],
        [0.611 * w * d, 0.914 * bodyH, 0.121, 0.115],
        [w * (wide ? 0.438 : 0.065) * d, 0.58 * bodyH, 0.69 * w, 0.089],
      ])
    }
  }
  if (7 === i) {
    for (let d of [-1, 1]) {
      curl(torso, 0xa231bc, [
        [0.187 * d, 0.802, 0.123, 0.088],
        [0.26 * d, 0.488, 0.216, 0.119],
        [0.248 * d, 0.19, 0.27, 0.081],
      ])
    }
  }
  ;(1 !== i && 6 !== i) ||
    curl(torso, 1 === i ? red : 0x3854db, [
      [-0.42, bodyH, 0.114, 0.111],
      [0, bodyH - 0.157, 0.343, 0.104],
      [0.412, bodyH, 0.126, 0.096],
    ])
  for (let d of [-1, 1]) {
    const x = d * w * (wide ? 0.552 : skirt ? 0.413 : 0.488),
      legRoot = group(pivot, x, leg, 0),
      knee = group(legRoot, 0, 0.48 * -leg, 0)
    let q = [0.193, 0.291, 0.132, 0.173, 0.151, 0.199, 0.217, 0.186][j],
      thigh = group(legRoot),
      l = 0.52 * -leg
    const sec = (y, f, tone = 1) => [y * leg, q * f, q * f, 0, tone]
    form(
      thigh,
      legC[j],
      [
        sec(-0.575, 0.53, 0.62),
        sec(-0.504, 0.97, 0.93),
        sec(-0.378, 7 === i ? 1.33 : 1.08),
        sec(-0.123, 1.096, 0.912),
        sec(0.095, 0.841, 0.56),
        sec(0.147, 0.053),
      ],
      Math.max(7, N / 2),
    )
    let shin = group(knee)
    form(
      shin,
      legC[j],
      [sec(-0.344, 0.65), sec(-0.16, 0.89, 0.89), sec(0.015, 0.921), sec(0.079, 0.429)],
      Math.max(7, N / 2),
    )
    let foot = group(knee, 0, l + 0.192, 0.014),
      shoe = group(foot, 0, -0.192),
      bc = bootC[j]
    shoe.rotation.y = 0.214 * d
    form(
      shoe,
      bc,
      [
        [0.029, 1.133 * q, 1.52 * q, 0.433 * q, 0.48],
        [0.093, 1.235 * q, 1.624 * q, 0.459 * q],
        [0.174, 1.153 * q, 1.51 * q, 0.449 * q],
        [0.221, 1.001 * q, 1.218 * q, 0.232 * q],
        [0.257, 0.956 * q, q, 0, 0.75],
        [0.316, 1.024 * q, 1.059 * q],
        [0.351, 1.05 * q, 1.083 * q],
        [0.359, 0.018 * q, 0.016 * q],
      ],
      N,
    )
    form(
      shoe,
      7 === i || 6 === i ? iv : 0x522333,
      [
        [0.005, 0.001, 0.001],
        [0.005, 1.25 * q, 1.67 * q, 0.444 * q, 0.64],
        [0.066, 1.26 * q, 1.68 * q, 0.444 * q],
        [0.079, 1.16 * q, 1.54 * q, 0.444 * q],
      ],
      N,
    )
    if (!low) {
      cyl(shoe, 6 === i || 7 === i ? 2554334 : 5317938, 0, 0.286, 0, 1.116 * q, 1.139 * q, 0.063, 12)
      box(shoe, 6 === i || 7 === i ? white : gold, d * q * 0.852, 0.293, 0.79 * q, 0.078, 0.071, 0.078, 0.015)
    }
    merge(thigh, mat)
    merge(shoe, mat)
    merge(shin, mat)
    legs.push({
      legRoot,
      knee,
      foot,
      d,
    })
    let shoulder = group(body, d * w * 0.811, 0.771 * bodyH, 0),
      upper = group(shoulder),
      fore = group(shoulder, 0, -0.405, 0)
    let r = wide ? 0.281 : old ? 0.184 : child ? 0.152 : 7 === i ? 0.19 : 0.141,
      sleeve = wide || 1 === i || 4 === i ? iv : c
    form(
      upper,
      sleeve,
      [
        [-0.447, 0.68 * r, 0.68 * r, 0, 0.56],
        [-0.41, 1.024 * r],
        [-0.352, 1.19 * r],
        [-0.198, 1.29 * r],
        [-0.021, 1.12 * r],
        [0.12, 0.577 * r],
        [0.134, 0.01],
      ],
      Math.max(7, N / 2),
    )
    form(
      fore,
      6 === i || 3 === i ? c : skin,
      [
        [-0.439, 0.071],
        [-0.325, 0.723 * r],
        [-0.176, 0.836 * r],
        [-0.063, 0.926 * r],
        [0.051, 0.8 * r, 0.8 * r, 0, 0.588],
        [0.102, 0.033],
      ],
      Math.max(7, N / 2),
    )
    ;(old || 7 === i || 5 === i || 4 === i) &&
      form(
        fore,
        c,
        [
          [-0.254, 0.792 * r],
          [-0.221, 1.201 * r],
          [-0.168, 1.19 * r],
          [-0.012, 1.128 * r],
          [0.047, 0.881 * r],
        ],
        Math.max(7, N / 2),
      )
    let wrist = group(fore, 0, -0.356, 0),
      hand = group(wrist, 0, -0.028, 0)
    let forearm = group(shoulder)
    for (let child of [...fore.children]) {
      child !== wrist && forearm.add(child)
    }
    fore.add(forearm)
    if (wide) {
      hand.rotation.x = 1
      box(hand, 0xb34324, 0, 0, 0, 0.712, 0.692, 0.707, 0.15)
      box(hand, 2554334, 0, -0.025, 0.357, 0.571, 0.082, 0.027)
      ball(hand, c, 0.312 * -d, 0, 0.191, 0.127, 0.189, 0.1)
      for (let n = -1; n <= 1; n++) {
        ball(hand, 0x963020, 0.264 * -d, 0.188 * n, 0.183, 0.137, 0.112, 0.154)
      }
    } else {
      const glove = 6 === i ? 0x2444c0 : 1 === i ? 0x743a31 : skin
      let open = (7 === i && -1 === d) || (5 === i && 1 === d) || 3 === i
      ball(hand, glove, 0, -0.029, 0, open ? 0.097 : 0.131, 0.149, 0.132)
      ball(hand, glove, 0.092 * -d, -0.019, 0.067, 0.061, 0.103, 0.067).rotation.z = 0.447 * -d
      if (!low && 6 !== i) {
        for (let n = -1; n <= 1; n++) {
          open
            ? tuft(
                hand,
                glove,
                [
                  [0, -0.089, 0.066 * n, 0.052, 0.052],
                  [-0.007, -0.188, 0.083 * n, 0.048, 0.043],
                  [-0.026, 0.036 * Math.abs(n) - 0.267, 0.096 * n, 0.031, 0.034],
                  [-0.043, 0.036 * Math.abs(n) - 0.28, 0.093 * n, 0.004, 0.005],
                ],
                1,
              )
            : ball(hand, glove, 0.032 * d, 0.011 * Math.abs(n) - 0.121, 0.076 * n, 0.095, 0.086, 0.052, 10)
        }
      }
    }
    6 === i && 1 === d && ball(hand, white, -0.229, -0.132, 0, 0.346, 0.355, 0.354, N)
    if (5 === i && 1 === d) {
      let leaf = group(hand, -0.061, -0.439, 0.205)
      leaf.rotation.set(2.174, 0.994, 0.32)
      for (let k = -2; k <= 2; k++) {
        let flake = group(leaf)
        flake.rotation.z = 0.538 * k
        tuft(
          flake,
          0xff4514,
          [
            [0, 0, 0, 0.046, 0.011],
            [0, 0.117, 0, 0.068, 0.023],
            [0, 0.262 - 0.039 * Math.abs(k), 0.008, 0.002, 0.004],
          ],
          0,
        )
      }
    }
    if (1 === i && -1 === d) {
      hand.rotation.x = 1.914
      box(hand, iv, 0, -0.065, 0.118, 0.465, 0.337, 0.056, 0.024)
      ball(hand, red, 0, -0.023, 0.166, 0.064, 0.064, 0.024)
      if (!low) {
        for (let side of [-1, 1]) {
          rod(hand, 0xe2af75, [0, -0.032, 0.151], [0.219 * side, 0.092, 0.151], 0.011, 0.008)
        }
      }
    }
    if (4 === i && 1 === d) {
      let lamp = group(hand)
      lamp.rotation.x = 2.005
      hoop(lamp, gold, 0, -0.099, 0, 0.154, 0.033)
      ball(lamp, 0xffb020, 0, -0.376, 0, 0.261, 0.287, 0.261, N)
      ball(lamp, 0xffff80, 0, -0.358, 0.131, 0.188)
      for (let y of [-0.62, -0.166]) {
        cyl(lamp, gold, 0, y, 0, 0.179, 0.215, 0.084, 16)
      }
    }
    if (old) {
      hoop(hand, gold, 0, -0.066, 0, 0.124, 0.03)
      cyl(hand, gold, 0, -0.254, 0, 0.134, 0.247, 0.336, 16)
      ball(hand, 0xaa5411, 0, -0.44, 0, 0.061)
    }
    if (1 === i) {
      ball(hand, 8660274, 0.114 * d, -0.05, 0, 0.05, 0.111, 0.099)
      ball(hand, 0xf75832, 0.148 * d, -0.05, 0, 0.027, 0.093, 0.086)
      cyl(forearm, 5317938, 0, -0.29, 0, 0.147, 0.139, 0.103, 12)
    }
    ;(5 !== i && 3 !== i && 7 !== i && 8 !== i) ||
      cyl(upper, 7 === i ? 2554334 : iv, 0, -0.36, 0, 1.235 * r, 1.21 * r, 0.059, 16)
    merge(upper, mat)
    merge(forearm, mat)
    merge(hand, mat)
    arms.push({
      shoulder,
      fore,
      wrist,
      d,
    })
  }
  ;(5 !== i && 4 !== i && 8 !== i) ||
    form(
      torso,
      iv,
      [
        section(cut + 0.018, 0.993 * bottom),
        section(cut + 0.057, 1.009 * bottom),
        section(cut + 0.081, 0.991 * bottom),
      ],
      N,
    )
  if (5 === i) {
    for (let d of [-1, 1]) {
      tuft(face, 0xd63727, [
        [0, 0.483, -0.286, 0.211, 0.083],
        [0.407 * d, 0.216, -0.576, 0.257, 0.145],
        [0.231 * d, -0.135, -0.714, 0.221, 0.108],
        [0.064 * d, -0.352, -0.581, 0.009, 0.009],
      ])
    }
  }
  if (!low) {
    const brooch = (parent, x, y, z, tone, r = 0.072) => {
      const gem = group(parent, x, y, z)
      box(gem, gold, 0, 0, 0, 1.64 * r, 1.64 * r, 0.49 * r, 0.17 * r).rotation.z = 0.785
      box(gem, tone, 0, 0, 0.24 * r, 1.08 * r, 1.08 * r, 0.52 * r, 0.097 * r).rotation.z = 0.785
      ball(gem, iv, 0.181 * -r, 0.314 * r, 0.54 * r, 0.126 * r)
    }
    1 === i && brooch(torso, 0.109, 0.503, 0.424, 7681843, 0.11)
    if (2 === i) {
      for (let d of [-1, 1]) {
        brooch(torso, 0.469 * d, 0.653, 0.418, 0xdd443a, 0.095)
        ball(torso, gold, 0.509 * d, 0.185, 0.415, 0.036)
      }
    }
    if (3 === i) {
      form(torso, 0x283353, [section(0.101, 1.061 * w), section(0.128, 1.07 * w), section(0.216, 0.958 * w)], N)
      brooch(torso, 0, 0.557, 0.419, 0x57dfd2, 0.107)
      form(
        torso,
        gold,
        [section(cut + 0.028, bottom), section(cut + 0.055, 1.02 * bottom), section(cut + 0.071, bottom)],
        N,
      )
      for (let d of [-1, 1]) {
        for (let m = 0; m < 3; m++) {
          ball(torso, gold, d * (0.082 + 0.067 * m), -0.052 - 0.041 * m, 0.349 - 0.032 * m, 0.023)
        }
      }
    }
    if (4 === i) {
      for (let j = 0; j < 5; j++) {
        ball(
          face,
          white,
          0.111 * Math.sin(1.257 * j) - 0.63,
          0.41 + 0.111 * Math.cos(1.257 * j),
          0.591,
          0.069,
          0.068,
          0.045,
        )
      }
      ball(face, gold, -0.63, 0.41, 0.649, 0.064)
      brooch(torso, 0, 0.407, 0.365, 0x7ce7ab)
    }
    if (5 === i) {
      brooch(torso, 0.15, 0.214, 0.287, 0xff6553, 0.094)
      curl(torso, iv, [
        [0.225, 0.789, 0.219, 0.056],
        [0.184, 0.618, 0.277, 0.061],
        [0.045, 0.539, 0.302, 0.056],
      ])
      for (let d of [-1, 1]) {
        for (let k = 0; k < 3; k++) {
          let x = (0.197 + 0.056 * k) * d
          ball(torso, 0xfba253, x, -0.068 - 0.015 * k, 0.364 - 0.034 * k, 0.022)
        }
      }
      for (let d of [-1, 1]) {
        tuft(face, 0xcb2e25, [
          [0.132 * d, 0.373, -0.59, 0.175, 0.107],
          [0.394 * d, 0.131, -0.677, 0.184, 0.122],
          [0.604 * d, -0.079, -0.589, 0.135, 0.096],
          [0.787 * d, -0.05, -0.511, 0.003, 0.003],
        ])
        ball(face, gold, 0.591 * d, -0.238, 0.024, 0.048, 0.059, 0.039)
      }
    }
    if (6 === i) {
      for (let k = 0; k < 2; k++) {
        ball(torso, 0x3854db, 0, 0.139 + 0.178 * k, 0.414, 0.063)
      }
    }
    if (7 === i) {
      for (let d of [-1, 1]) {
        for (let n = 0; n < 3; n++) {
          box(face, white, 0.834 * d, 0.056, 0.06 * (n - 1), 0.015, 1 === n ? 0.154 : 0.079, 0.023, 0.007)
        }
      }
    }
    if (8 === i) {
      brooch(torso, 0, 0.522, 0.524, 0xff732a, 0.099)
      for (let d of [-1, 1]) {
        ball(bits, 0xf5aa2a, 0.961 * d, 0.308, -0.176, 0.107)
      }
    }
  }
  6 === i && ball(face, white, 0, -0.132, -0.78, 0.189, 0.181, 0.172, 14)
  8 === i && ball(face, 0xffc23e, 0, 0.508, 0.513, 0.118, 0.117, 0.034)
  merge(face, mat)
  merge(torso, mat)
  merge(bits, mat)
  for (let { piece } of secondary) {
    merge(piece, mat)
  }
  bakeContact(root, bodyH, leg, w, headSize)
  let scale = [0.88, 0.91, 0.86, 0.82, 0.847, 0.789, 0.858, 0.881][j]
  let edge,
    contactFrame = new T.Matrix4()
  if (!high) {
    let skinned = bindRig(root, mat)
    low || (edge = edgePass(skinned, focus))
  }
  root.scale.setScalar(scale * (high ? 1 : 1.271))
  function pose(
    t,
    speed = 0,
    phase = 0,
    shot = 0,
    skill = 0,
    flash = 0,
    show = !1,
    wind = 0,
    side = 0,
    forward = 1,
    motion = {},
  ) {
    const { bank = 0, brake = 0, dash = 0, charge = 0, hand = 1, force = 0, impact = 0, hitDir = 0 } = motion
    speed = Math.min(1.12, speed)
    expression.value = wind - 0.68 * skill - 0.51 * shot + 0.47 * flash
    look.value = 0.54 * side + 0.33 * Math.sin(1.7 * t + i)
    wind = Math.max(wind, Math.min(1, shot ** 5))
    let a = phase * [0, 0.83, 0.66, 0.74, 0.984, 0.89, 1.002, 0.79, 0.801][i] + 0.517 * i,
      run = Math.sin(a + 0.094 * Math.sin(2 * a)),
      op = Math.cos(a),
      idle = Math.sin((2.4 + 0.09 * i) * t + i),
      sw = Math.sin(2.15 * t + 0.601 * i)
    let cast = Math.sin((1 - skill) * Math.PI),
      strike = Math.sin(Math.pow(1 - shot, 0.61) * Math.PI),
      crouch = 0.093 * wind + 0.064 * flash
    let leap = cast * [0, 0.24, 0.125, 0.417, 0.218, 0.326, 0.35, 0.426, 0.139][i]
    let hop = speed * (-0.046 - 0.062 * Math.cos(2 * a - 0.6)) * (child ? 1.31 : wide ? 0.75 : 1)
    pivot.position.set(0.033 * sw + 0.049 * speed * op, -0.008 + hop + leap - crouch + 0.023 * idle, 0)
    pivot.scale.set(1 + 0.34 * crouch, 1 - 0.56 * crouch + 0.134 * leap + 0.011 * idle, 1 + 0.36 * crouch)
    pivot.rotation.z =
      -run * speed * 0.071 -
      side * speed * 0.162 +
      (show ? [0, -0.127, 0, 0.052, 0.051, 0.117, -0.109, -0.204, 0.054][i] : 0)
    body.rotation.x =
      0.226 * speed * forward - 0.23 * strike + 0.21 * wind + 0.213 * flash + (show ? 0.011 : 0.022 * idle)
    body.rotation.y =
      run * speed * 0.22 +
      side * speed * 0.22 +
      cast * (5 === i || 7 === i ? 0.9 : -0.52) +
      0.32 * wind -
      0.44 * strike +
      0.062 * sw
    head.rotation.z = 0.066 * idle + (5 === i ? 0.143 : 3 === i ? -0.144 : 0) - 0.063 * run * speed + 0.12 * flash
    head.rotation.x =
      (show ? -0.091 : -0.318) + 0.044 * sw - 0.108 * speed + 0.08 * strike - 0.185 * cast + 0.06 * flash
    head.rotation.y = 0.61 * -body.rotation.y + 0.092 * sw
    blink.value = show ? 0 : Math.max(0, 1 - 13 * Math.abs(((t + 0.683 * i) % 3.92) - 0.183))
    bits.rotation.x = -0.114 * sw + (5 === i ? 0.302 : -0.242) * speed + 0.111 * run * speed - 0.29 * cast
    bits.rotation.y = 0.213 * speed * Math.sin(a - 0.48) + 0.11 * sw
    bits.rotation.z = 0.09 * Math.sin(4 * t + i) + 0.126 * side + 0.224 * cast
    const release = Math.sin(PI * Math.sqrt(1 - shot)) * shot
    let transfer = release * [0, 0.152, 0.268, 0.108, 0.217, 0.156, 0.122, 0.293, 0.177][i]
    body.rotation.z = -0.089 * run * speed + transfer - 0.082 * wind
    body.rotation.x += 0.096 * speed + 0.14 * wind - 0.19 * release
    head.rotation.z -= 0.43 * body.rotation.z
    head.rotation.y += 0.175 * wind - 0.136 * release
    head.position.y = bodyH + 0.46 + 0.028 * sw - 0.052 * wind + 0.046 * release
    let kickback = Math.sin((1 - flash) * PI * 1.75) * flash
    pivot.rotation.x = -0.116 * kickback
    pivot.position.z = -0.126 * kickback - strike * [0, 0.082, 0.164, 0.113, 0.057, 0.052, 0.073, 0.074, 0.056][i]
    head.rotation.x += 0.22 * kickback
    head.rotation.z += kickback * (i % 2 ? 0.094 : -0.094)
    let beat = 1 - skill,
      launch = Math.sin(Math.PI * Math.min(1, 1.65 * beat)),
      settle = Math.sin(PI * Math.max(0, (beat - 0.52) / 0.48))
    if (skill > 0) {
      const pre = Math.sin(PI * Math.min(1, 3.7 * beat))
      body.rotation.x +=
        0.246 * pre - launch * [0, -0.36, 0.27, 0.39, 0.31, 0.17, -0.29, 0.13, 0.16][i] + 0.17 * settle
      body.rotation.y += cast * [0, -0.11, 0.52, -0.66, 0.37, 0.91, -0.06, 0.63, -0.48][i]
      5 === i && (body.rotation.y += tau * (beat * beat * (3 - 2 * beat)))
      7 === i && (body.rotation.y += tau * (beat * beat * (3 - 2 * beat)))
      if (6 === i || 1 === i) {
        pivot.rotation.z -= 0.28 * launch
        bits.rotation.x -= 0.47 * launch
      }
      pivot.scale.y *= 1 - 0.13 * pre + 0.081 * launch - 0.057 * settle
    }
    const action = Math.max(charge, wind, strike),
      snap = Math.sin(PI * Math.pow(1 - shot, 0.48)) * (1 + 0.25 * force)
    const spring = Math.sin(PI * (1 - shot) * 2.2) * Math.sqrt(shot)
    if (show) {
      pivot.rotation.y = 0
    } else {
      const push = [0, 0.36, 0.29, -0.18, 0.13, 0.09, -0.14, 0.21, -0.12][i] * snap
      pivot.rotation.z -= 0.22 * bank + 0.088 * side * speed + 0.25 * dash + Math.sin(hitDir) * impact * 0.28
      pivot.rotation.x += 0.39 * dash - 0.17 * brake + Math.cos(hitDir) * impact * 0.29
      pivot.position.x += 0.12 * side * speed - 0.1 * bank - 0.16 * Math.sin(hitDir) * impact
      pivot.position.z += push - 0.15 * charge + 0.13 * brake + 0.18 * Math.cos(hitDir) * impact
      pivot.position.y += 0.065 * speed * Math.abs(run) - 0.105 * brake + 0.135 * dash
      pivot.scale.y *= 1 - 0.072 * brake + 0.059 * spring
      body.rotation.x += 0.31 * dash + 0.11 * spring - 0.18 * brake
      body.rotation.y += 0.22 * bank + 0.17 * speed * run * (1 - action)
      head.rotation.y += 0.34 * bank - 0.123 * spring
      head.rotation.z += 0.16 * bank + 0.12 * side * speed
      bits.rotation.x += 0.26 * brake - 0.25 * dash + 0.17 * spring
      bits.rotation.y += 0.38 * bank - 0.18 * side * speed
      if (1 === i) {
        body.rotation.y += hand * (0.47 * charge - 0.83 * snap)
        body.rotation.z += 0.22 * hand * snap
      }
      if (2 === i) {
        pivot.position.y -= 0.16 * charge + 0.15 * snap
        body.rotation.x += 0.77 * snap - 0.42 * charge
      }
      if (3 === i) {
        body.rotation.y += 0.5 * charge - 0.14 * snap
        head.rotation.z -= 0.25 * charge
      }
      if (4 === i) {
        body.rotation.x -= 0.49 * charge
        head.rotation.x -= 0.17 * charge
        pivot.position.y += 0.11 * snap
      }
      if (5 === i) {
        pivot.rotation.y = hand * tau * (1 - shot) ** 2 * (1 + 2 * shot)
        pivot.position.y += 0.14 * snap
      }
      if (6 === i) {
        body.rotation.z -= 0.24 * wind - 0.29 * snap
        body.rotation.x += 0.22 * snap
      }
      if (7 === i) {
        pivot.position.y += 0.24 * snap
        body.rotation.z += hand * (0.36 * wind - 0.42 * snap)
      }
      if (8 === i) {
        body.rotation.y -= 0.41 * wind - 0.67 * snap
        bits.rotation.z += 0.28 * spring
      }
    }
    motion.anim && acting(i, pivot, body, head, bits, motion, t, a, speed, side, forward)
    for (let { d, legRoot, knee, foot } of legs) {
      let kick = Math.max(0, -d * op),
        bend = 0.122 + speed * (0.105 + 0.886 * kick) + 0.568 * cast + 2 * crouch
      legRoot.rotation.x =
        -d * run * (skirt ? 0.413 : 0.627) * speed * forward - 0.43 * bend - 0.096 * d - 0.038 * speed
      legRoot.rotation.z = d * (0.156 + (wide ? 0.105 : 0) + 0.11 * cast) + 0.378 * speed * side * run * d
      legRoot.rotation.z += d * (0.11 * charge + 0.085 * brake) + 0.18 * d * side * speed * op
      legRoot.rotation.x += d * (0.19 * charge - 0.19 * snap) + dash * (1 === d ? 0.87 : -0.34)
      knee.rotation.x = bend + 0.18 * brake + 0.25 * dash + 0.21 * speed * kick
      if (motion.anim) {
        const { land, load, rush, takeoff } = motion.anim
        const bendMore = 0.235 * kick * speed + 0.184 * land + 0.192 * load + 0.148 * takeoff
        knee.rotation.x += bendMore
        legRoot.rotation.x -= 0.53 * bendMore + d * run * speed * forward * (skirt ? 0.064 : 0.153)
        legRoot.rotation.z += d * (0.115 * land + 0.061 * load + 0.1 * rush)
      }
      if (motion.duel) {
        legRoot.rotation.x = d > 0 ? -1.08 : 0.641
        legRoot.rotation.z = 0.32 * d
        knee.rotation.x = d > 0 ? 0.82 : 0.34
        pivot.position.y = -0.159
        head.rotation.x = 0.033
        head.rotation.y = 1 === i ? 0.342 : -0.42
        body.rotation.x = 0.253
        body.rotation.y = 1 === i ? -0.38 : 0.29
      }
      if (show && 6 === i && -1 === d) {
        legRoot.rotation.x = -1.24
        knee.rotation.x = 0.33
      }
      if (show && 7 === i) {
        legRoot.rotation.z = 0.45 * d
        legRoot.rotation.x = -0.382
        knee.rotation.x = 0.688
        pivot.position.y = -0.165
      }
      foot.rotation.z = -(legRoot.rotation.z + pivot.rotation.z) * Math.max(0, 1 - 0.74 * speed)
      foot.rotation.x = -(knee.rotation.x + legRoot.rotation.x) * Math.max(0, 1 - 0.61 * speed)
      show && 6 === i && -1 === d && (foot.rotation.x = -0.16)
      show && 7 === i && (foot.rotation.z *= 0.62)
      const lift =
        leg *
        (1 -
          Math.cos(legRoot.rotation.z + pivot.rotation.z) *
            (0.48 * Math.cos(legRoot.rotation.x) + 0.52 * Math.cos(legRoot.rotation.x + knee.rotation.x)))
      legRoot.position.y =
        leg +
        (0.028 - pivot.position.y - d * w * 0.504 * Math.sin(pivot.rotation.z) - lift) *
          Math.max(0, 1 - speed - cast)
      show && 6 === i && -1 === d && (legRoot.position.y = leg)
      if (skirt && speed > 0) {
        legRoot.position.y -= 0.116 * speed
        legRoot.scale.y = 1 - (0.106 * speed) / leg
      } else {
        legRoot.scale.y = 1
      }
      if (speed > 0) {
        let y =
          legRoot.position.y +
          pivot.position.y -
          legRoot.scale.y * (leg - lift) +
          legRoot.position.x * Math.sin(pivot.rotation.z)
        legRoot.position.y += Math.min(
          0.16,
          Math.max(-0.141, (0.029 - y) * Math.min(1, speed) * (1 - kick) * (1 - cast)),
        )
      }
    }
    pivot.updateMatrix()
    for (let { legRoot, knee, foot, d } of legs) {
      if (show && 6 === i && d < 0) {
        continue
      }
      legRoot.updateMatrix()
      knee.updateMatrix()
      foot.updateMatrix()
      let m = contactFrame
        .copy(pivot.matrix)
        .multiply(legRoot.matrix)
        .multiply(knee.matrix)
        .multiply(foot.matrix).elements
      let floor = m[13] - 0.187 * m[5] + Math.min(0.296 * m[9], 0.161 * -m[9]) - 0.131 * Math.abs(m[1])
      let lift = Math.max(0, -d * op) * speed,
        contact = Math.max(0, 1 - 1.64 * lift) * (1 - cast)
      let diff = 0.009 - floor
      legRoot.position.y +=
        ((motion.duel ? diff : Math.max(-0.126, Math.min(0.118, diff))) * (diff > 0 ? 1 : contact)) /
        Math.max(0.72, pivot.matrix.elements[5])
    }
    for (let { joint, kind, d } of secondary) {
      const drift = Math.sin(3.14 * t + i + 0.49 * d),
        lag = Math.sin(a - 0.92) * speed,
        recoil = strike - 0.7 * wind
      'scarf' === kind &&
        joint.rotation.set(
          0.098 * drift - 0.24 * speed + 0.1 * lag,
          0.21 * lag + 0.32 * cast,
          0.188 * drift + 0.145 * recoil,
        )
      'wing' === kind &&
        joint.rotation.set(
          0.152 * speed + 0.096 * lag,
          0.112 * d * drift,
          d * (0.055 + 0.071 * idle + 0.61 * launch + 0.146 * recoil),
        )
      'bob' === kind &&
        joint.rotation.set(0.094 * lag - 0.153 * recoil, 0.104 * sw, d * (0.039 * drift + 0.118 * cast))
      'fringe' === kind &&
        joint.rotation.set(0.091 * lag + 0.153 * speed, 0.149 * -d * recoil, 0.053 * lag + 0.043 * sw)
      'petal' === kind &&
        joint.rotation.set(
          1.674 + 0.165 * speed + 0.111 * lag + 0.183 * cast - 0.197 * d,
          0.064 * sw + 0.141 * lag,
          d * (0.521 + 0.061 * drift + 0.15 * launch) + 0.115 * lag,
          'XYZ',
        )
      'ear' === kind &&
        joint.rotation.set(
          0.2 * lag - 0.16 * recoil + 0.226 * speed,
          0.088 * d * drift,
          d < 0 ? 0.416 + 0.13 * lag + 0.066 * sw + 0.196 * cast : -0.186 * lag + 0.108 * cast,
        )
      'wave' === kind &&
        joint.rotation.set(0.114 * lag + 0.121 * wind, -0.128 * recoil, 0.076 * sw + 0.123 * lag - 0.18 * launch)
      if (motion.anim) {
        const { punch, rebound, hit, rush, land } = motion.anim
        const follow = 0.29 * rush - 0.23 * brake + 0.19 * punch - 0.272 * rebound + 0.203 * hit - 0.27 * land
        joint.rotation.x += follow * ('fringe' === kind ? 0.31 : 'wing' === kind ? 0.64 : 1)
        joint.rotation.z += d * (0.116 * lag + 0.148 * bank + 0.16 * follow)
      }
    }
    for (let { d, shoulder, fore, wrist } of arms) {
      wrist.rotation.set(
        0.16 * run * speed + 0.39 * wind - 0.202 * strike - 0.105 * idle,
        wide ? -0.11 * d : 0.16 * d * sw,
        d * (0.117 * sw + 0.303 * strike - 0.267 * cast),
      )
      let raised = wide ? 0.58 : 3 === i ? 0.14 : old ? 0.712 : 0.321
      shoulder.rotation.z = d * (raised + 0.056 * idle + 0.75 * cast + 0.154 * speed - 0.245 * strike)
      shoulder.rotation.x =
        run * d * speed * 0.632 -
        (wide ? 0.641 : 0.163) +
        0.57 * wind -
        strike * (1 === d ? 1.24 : 0.493) -
        cast * (wide ? 0.51 : 0.981)
      fore.rotation.z = 0.087 * -d
      fore.rotation.x = 0.242 * strike - (wide ? 0.858 : 0.327 + 0.461 * speed)
      if (!show) {
        const lead = 1 === i || 7 === i ? d === hand : 1 === d
        shoulder.rotation.x += lead ? 0.29 * wind - 0.219 * strike : -0.42 * wind + 0.362 * strike
        2 === i && (fore.rotation.x -= 0.36 * wind - 0.38 * strike)
        ;(3 !== i && 4 !== i) || (shoulder.rotation.z += d * (0.35 * wind + 0.568 * strike))
        6 === i && (fore.rotation.z -= 0.38 * d * (1 - strike))
        ;(7 === i || old) && (wrist.rotation.x += 0.236 * idle + 0.285 * wind)
        shoulder.rotation.x += 0.22 * run * d * speed * (1 - action) + 0.54 * dash + 0.12 * spring
        shoulder.rotation.z += d * (0.12 * brake + 0.2 * speed * Math.abs(side))
        wrist.rotation.z += 0.29 * d * spring
        if (1 === i) {
          shoulder.rotation.x += lead ? -0.71 * snap : 0.68 * snap
          fore.rotation.x += lead ? 0.33 * snap - 0.99 * charge : -0.95 * action
        }
        if (2 === i) {
          shoulder.rotation.x -= 2.06 * wind
          fore.rotation.x += 0.47 * snap
        }
        if (3 === i) {
          shoulder.rotation.x -= charge * (lead ? 1.48 : 0.96)
          fore.rotation.z -= 0.66 * d * charge
        }
        if (4 === i) {
          shoulder.rotation.x -= charge * (lead ? 2.74 : 1.21)
          wrist.rotation.x -= 0.77 * wind
        }
        if (5 === i) {
          shoulder.rotation.z += d * (1.23 * snap + 0.45 * charge)
          fore.rotation.x += 0.37 * snap
        }
        if (6 === i) {
          shoulder.rotation.x -= 1.19 * charge
          fore.rotation.z -= 0.61 * d * wind
        }
        if (7 === i) {
          shoulder.rotation.x -= lead ? 2.02 * wind : 0.79 * snap
          shoulder.rotation.z += 0.78 * d * snap
        }
        if (8 === i) {
          fore.rotation.x -= 0.83 * wind
          shoulder.rotation.z += 0.68 * d * spring
        }
      }
      if (skill > 0) {
        shoulder.rotation.z += d * launch * [0, -0.73, -0.62, 0.59, 0.44, 0.41, -0.26, 0.64, -0.134][i]
        shoulder.rotation.x += launch * [0, 0.97 * d, -0.46, 0.17, -1.06, 0.66, 0.95 * d, 0.715 * -d, -1.18][i]
        fore.rotation.x += cast * (2 === i ? -0.313 : 5 === i ? 0.492 : -0.166)
      }
      motion.anim && hands(i, motion, d, shoulder, fore, wrist, run, speed)
      if (motion.duel) {
        const forward = 1 === i ? d > 0 : d < 0
        shoulder.rotation.set(forward ? -1.42 : 0.51, 0, d * (forward ? 0.15 : 0.72))
        fore.rotation.set(forward ? -0.144 : -0.52, 0, 0)
        wrist.rotation.x = 0
      }
      if (show) {
        if ((1 === i && -1 === d) || (5 === i && 1 === d) || (7 === i && 1 === d)) {
          shoulder.rotation.z = 1.067 * d
          shoulder.rotation.x = -1.155
          fore.rotation.x = -0.967
        }
        if (7 === i && -1 === d) {
          shoulder.rotation.z = -1.23
          fore.rotation.x = -0.057
        }
        if (child || 3 === i) {
          shoulder.rotation.z = 0.237 * d
          shoulder.rotation.x = -0.783
          fore.rotation.x = -1.108
          fore.rotation.z = -d * (3 === i ? 1.046 : 0.745)
        }
        if (1 === i && -1 === d) {
          wrist.rotation.x = -0.28
          fore.rotation.x = -1.254
        }
        if (5 === i && 1 === d) {
          wrist.rotation.x = 0.081
          fore.rotation.x = -0.971
          shoulder.rotation.z = 1.184
        }
        if (7 === i && 1 === d) {
          shoulder.rotation.z = 0.84
          shoulder.rotation.x = -1.54
          fore.rotation.x = -1.723
          fore.rotation.z = 0.186
        }
        if (3 === i) {
          fore.rotation.z = 1.451 * -d
          fore.rotation.x = 0.258 * d - 1.5
          shoulder.rotation.z = 0.09 * d
          shoulder.rotation.x = -0.55
        }
        if (4 === i) {
          fore.rotation.z = 0.982 * -d
          wrist.rotation.z = 0.23 * d
        }
        if (old) {
          shoulder.rotation.z = 0.893 * d
          fore.rotation.x = -0.505
          wrist.rotation.z = 0.741 * -d
        }
      }
    }
    mat.emissive.setRGB(
      0.534 * flash + 0.102 * skill + 0.117 * charge,
      0.237 * flash + 0.055 * skill + 0.08 * charge,
      0.125 * flash + 0.033 * charge,
    )
  }
  pose(0)
  return {
    root,
    pose,
    mat,
    focus,
    edge,
  }
}
