import * as T from './three.module.min.js'

import { X, Y } from './field.js'

import { random } from './land.js'

export function landmarks(add, t, v) {
  function put(shape, c, x, h, z, ...scale) {
    Math.abs(z) > 7.95 && Math.abs(x) < 8.6 && !(2 === t && Math.abs(x) > 6 && Math.abs(z) < 9)
      ? (z += 23 * Math.sign(z))
      : Math.abs(x) > 5.6 && (1 === t || 2 === t)
        ? (x += 8 * Math.sign(x))
        : (z += 23 * Math.sign(z))
    add(shape, c, x, h, z, ...scale)
  }
  const r = random(751 + 331 * t + v),
    wood = '#783f29',
    iron = '#363543'
  function pine(x, z, h) {
    put('log', wood, x, 0.4 * h, z, 0.26, 0.8 * h, 0.28)
    for (let n = 0; n < 4; n++) {
      const y = h * (0.28 + 0.19 * n),
        b = (0.63 - 0.105 * n) * h
      put('cone', '#125363', x, y, z, b, 0.51 * h, b)
      put('cone', '#c8e9ff', x, y + 0.16, z, 0.86 * b, 0.48 * h, 0.86 * b)
    }
    put('disc', '#22274e', x + 0.2, 0.016, z + 0.46, 0.7 * h, 1, 0.63 * h)
  }
  function chest(x, z) {
    put('box', '#925331', x, 0.56, z, 1.33, 1.08, 1.28)
    for (const n of [-1, 1]) {
      put('box', '#cf8754', x + 0.48 * n, 0.58, z, 0.11, 1.24, 1.31)
      put('box', wood, x, 0.6, z + 0.672, 1.55, 0.12, 0.1, 0, 0.67 * n)
    }
  }
  function palm(x, z, f) {
    for (let j = 0; j < 6; j++) {
      put('log', j % 2 ? '#774024' : '#a15c32', x + 0.05 * j, 0.24 + 0.45 * j, z, 0.37, 0.58, 0.4, 0, -0.11)
    }
    for (let n = 0; n < 10; n++) {
      const a = 0.628 * n
      put(
        'gem',
        n % 2 ? '#14935a' : '#85c62e',
        x + 0.29 + Math.cos(a) * f,
        2.7,
        z + Math.sin(a) * f,
        2.25 * f,
        0.46,
        1,
        -a,
        0.16,
      )
    }
    for (let j = -1; j <= 1; j++) {
      put('rock', '#9c5f24', x + 0.26 + 0.29 * j, 2.29, z + 0.26, 0.42)
    }
  }
  if (0 === t) {
    for (let i = 0; i < 28; i++) {
      const x = 19 * r() - 9.5,
        z = i % 2 ? -14 - 4 * r() : 13.1 + 3 * r(),
        h = 0.65 + 2.2 * r(),
        w = 1.7 + 2.5 * r()
      for (const [scale, color] of [
        [1.14, '#743327'],
        [0.94, '#c1522c'],
        [0.71, '#f19e48'],
      ]) {
        put('rock', color, x, (1.16 - scale) * h * 1.85, z, w * scale, h * scale * 0.75, w * scale)
      }
    }
    for (let j = 0; j < 19; j++) {
      put('box', wood, j - 9, 0.23, -12.4, 0.46, 0.48, 2.5)
    }
    for (const side of [-1, 1]) {
      put('box', '#86776a', 0, 0.55, 0.77 * side - 12.4, 20, 0.2, 0.24)
    }
    for (const x of [2.6, 5.36]) {
      put('box', iron, x, 1.08, -12.4, 2.43, 0.89, 1.66)
      for (const z of [-13.1, -11.65]) {
        put('box', '#c7622a', x, 1.3, z, 2.52, 0.93, 0.22)
        for (const s of [-1, 1]) {
          put('box', iron, x + 0.82 * s, 1.31, z + 0.13, 0.14, 1, 0.21)
          put('log', iron, x + 0.75 * s, 0.64, z, 0.72, 0.28, 0.72, 0, 0, Math.PI / 2)
          put('log', '#eda756', x + 0.75 * s, 0.64, z + 0.09, 0.32, 0.22, 0.32, 0, 0, Math.PI / 2)
        }
      }
      for (let n = 0; n < 13; n++) {
        put(
          'rock',
          n % 4 ? '#4b3841' : '#eda756',
          x + 1.9 * r() - 0.95,
          1.76 + 0.25 * r(),
          -12.87 + r(),
          0.55 + 0.25 * r(),
        )
      }
    }
    for (const [x, z] of [
      [-3, 10],
      [3.7, 11.4],
      [4.9, 10.5],
      [-5.7, -10.4],
    ]) {
      chest(x, z)
    }
    for (const x of [-5.2, 5.2]) {
      put('log', wood, x, 1.3, 11, 0.19, 2.8, 0.19)
      for (const n of [-1, 1]) {
        put('box', 1 === n ? '#bd3e22' : '#eda756', x + 0.23 * n, 2.1 + 0.3 * n, 11, 1.36, 0.39, 0.12, 0, 0.1 * n)
      }
    }
  } else if (1 === t) {
    for (let i = 0; i < 16; i++) {
      const x = 16 * r() - 8,
        z = (i % 2 ? -1 : 1) * (10 + 4 * r())
      put('rock', '#bedaea', x, 0.42, z, 3.6, 0.9, 3.1)
    }
    for (let i = 0; i < 33; i++) {
      const x = (i % 2 ? -1 : 1) * (1.5 + 6.7 * r())
      pine(x, i < 20 ? -10.3 - 6 * r() : 12.3 + 5.2 * r(), 1.7 + 3.3 * r())
    }
    for (let j = 0; j < 26; j++) {
      const x = (j % 2 ? -1 : 1) * (5.86 + 1.45 * r())
      put(
        'gem',
        j % 3 ? '#8fdbff' : '#d5eeff',
        x,
        0.36,
        16 * (r() - 0.5),
        0.35,
        0.5 + 1.4 * r(),
        0.38,
        0,
        0.065 * x,
      )
    }
  } else if (2 === t) {
    for (let n = 0; n < 41; n++) {
      const x = 16 * (r() - 0.5),
        z = n % 2 ? -10.2 - 6.9 * r() : 11.4 + 5.6 * r(),
        h = 0.45 + 2.7 * r()
      put('log', '#2b273c', x, 0.46 * h, z, 1.7, h, 1.8)
      put('log', '#c05031', x, 0.91 * h, z, 1.55, 0.16, 1.67)
      put('log', '#432f41', x, h, z, 1.53, 0.32, 1.66)
      n % 3 === 0 && put('glow', '#ff8d24', x, h + 0.4, z, 0.47, 1.63, 0.48)
    }
    for (const s of [-1, 1]) {
      for (let j = 0; j < 11; j++) {
        const z = 1.51 * j - 7.8
        put('box', j % 2 ? '#a74423' : '#76302e', 6.58 * s, 0.18, z, 0.82, 0.48, 1.28)
        put('glow', '#ff7425', 6.46 * s, 0.46, z, 0.15, 0.12, 0.53)
      }
    }
  } else if (3 === t) {
    for (let i = 0; i < 26; i++) {
      const x = 14 * r() - 7,
        z = i % 2 ? -10 - 5 * r() : 11.1 + 5 * r()
      put('box', '#254148', x, 0.67, z, 2.66, 1.45, 1.93, 0.3 * r())
      put('rock', '#47712c', x, 1.3, z, 2.93, 1.12, 1.87)
    }
    for (const x of [-3.8, 3.8]) {
      put('box', '#38565a', x, 2.1, -10.2, 2.5, 4.1, 1.88)
      put('box', '#547361', x, 3.66, -10.2, 3.11, 0.85, 2.19)
      put('box', '#32444b', x, 2.16, -9.14, 2.24, 0.72, 0.5)
      for (const s of [-1, 1]) {
        put('glow', '#a2ffbd', x + 0.51 * s, 2.29, -8.84, 0.62, 0.24, 0.25)
      }
      put('gem', '#468669', x, 3.43, -9.05, 1.44, 1.61, 0.77)
      for (let n = 0; n < 8; n++) {
        put('rock', n % 2 ? '#47712c' : '#719641', x + 2.8 * r() - 1.4, 4.05, 2.2 * r() - 11, 1.11)
      }
    }
  } else {
    for (const [x, z] of [
      [-4, -11.3],
      [4, -12.5],
      [5, 13.9],
      [-5.9, 13.2],
    ]) {
      palm(x, z, 1.2)
    }
    for (let j = 0; j < 11; j++) {
      put('box', j % 2 ? '#975434' : '#b57644', -2.6, 0.15, 8.1 + 0.61 * j, 2.12, 0.25, 0.55, 0.04 * Math.sin(j))
    }
    for (const x of [-3.63, -1.58]) {
      for (const z of [9, 11.5, 14]) {
        put('log', wood, x, 0.46, z, 0.31, 1.1, 0.32)
        put('log', '#eda756', x, 0.73, z, 0.39, 0.18, 0.39)
      }
    }
    put('rock', '#753f2d', 1, 0.3, -12.35, 4.77, 1.63, 2.16)
    put('rock', '#dfaf6c', 1, 0.88, -12.35, 4.13, 0.37, 1.94)
    put('log', wood, 1, 2.16, -12.35, 0.17, 3.88, 0.16)
    for (let j = 0; j < 8; j++) {
      put(
        'box',
        j % 3 === 1 ? '#f05435' : '#ffe1ab',
        1.17 + 0.1 * j,
        3.78 - 0.31 * j,
        -12.32,
        0.31 + 0.19 * j,
        0.33,
        0.15,
      )
    }
  }
  for (const x of [-5.58, 5.58]) {
    for (const z of [-8.5, 10.94]) {
      put('log', wood, x, 1.06, z, 0.18, 2.12, 0.17)
      put('box', wood, x, 2.04, z, 0.96, 0.15, 0.2)
      put('log', iron, x, 2.18, z, 0.24, 0.38, 0.22)
      put('glow', 3 === t ? '#bbff75' : '#ffbe37', x, 1.66, z + 0.13, 0.43, 0.73, 0.47)
      put('cone', iron, x, 2.02, z + 0.13, 0.58, 0.33, 0.6)
    }
  }
}

export function meadow(t, v, clock, map) {
  const r = random(832 + 124 * v + t),
    pos = [],
    colors = [],
    flex = []
  const shade = new T.Color()
  function vert(x, h, z, f, light) {
    pos.push(x, h, z)
    flex.push(f)
    colors.push(shade.r * light, shade.g * light, shade.b * light)
  }
  function frond(x, z, size, col, wide) {
    const a = r() * Math.PI * 2,
      dx = Math.sin(a),
      dz = Math.cos(a),
      w = (wide ? 0.125 : 0.039) * size,
      len = (0.45 + 0.51 * r()) * size
    const h = (0.45 + 0.61 * r()) * size
    shade.set(col)
    const root = [x, 0.025, z, 0, 0.33],
      left = [x + len * dx * 0.42 + dz * w, 0.64 * h, z + len * dz * 0.42 - dx * w, 0.38, 0.76]
    const right = [x + len * dx * 0.42 - dz * w, 0.64 * h, z + len * dz * 0.42 + dx * w, 0.38, 0.95],
      tip = [x + len * dx, h, z + len * dz, 1, 1.2]
    vert(...root)
    vert(...left)
    vert(...right)
    vert(...left)
    vert(...tip)
    vert(...right)
  }
  const pal = [
      ['#947732', '#c79a3d', '#efc364', '#877744', '#d4bb71'],
      ['#215060', '#478394', '#81bace', '#e0f6fb'],
      ['#742e38', '#a64320', '#ff9b24'],
      ['#087451', '#208142', '#77b329', '#9acb3b', '#41944a'],
      ['#347246', '#73a438', '#b1bd47', '#47b679'],
    ][t],
    wide = 3 === t || 4 === t
  for (let i = 0; i < (wide ? 620 : 2 === t ? 140 : 490); i++) {
    const edge = i % 3 === 0,
      x = edge ? 30 * (r() - 0.5) : (i % 2 ? 1 : -1) * (X + 0.31 + 1.75 * r())
    const z = edge ? (r() > 0.5 ? 1 : -1) * (Y + 0.35 + 5.5 * r()) : 65 * (r() - 0.5)
    if (4 === t && ((edge && Math.abs(x) < 4) || (!edge && Math.abs(x) < 14.45))) {
      continue
    }
    const size = (0.23 + r() * (edge ? 1.12 : 0.63)) * (3 === t ? 1.25 : 2 === t ? 0.52 : 1)
    for (let j = 0; j < (wide ? 7 : 10); j++) {
      frond(x + 0.26 * r(), z + 0.3 * r(), size, pal[Math.floor(r() * pal.length)], wide)
    }
  }
  for (const b of map.blocks) {
    for (let i = 0; i < (3 === t ? 34 : 2 === t ? 7 : 18); i++) {
      const edge = i % 2,
        x = edge ? b.l + r() * b.w : i % 4 ? b.r : b.l
      const z = edge ? (i % 4 === 1 ? b.t : b.b) : b.t + r() * b.h
      const size = (0.26 + 0.58 * r()) * (3 === t ? 1.3 : 2 === t ? 0.43 : 1)
      for (let j = 0; j < 6; j++) {
        frond(x + 0.36 * r() - 0.18, z + 0.28 * r() - 0.14, size, pal[Math.floor(r() * pal.length)], wide)
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setAttribute('flex', new T.Float32BufferAttribute(flex, 1))
  const mat = new T.MeshBasicMaterial({
    side: T.DoubleSide,
    vertexColors: !0,
  })
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.time = clock
    shader.vertexShader =
      'uniform float time; attribute float flex;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '\n   vec3 transformed=position;\n   float phase=position.x*0.73+position.z*0.58;\n   float wind=sin(time*2.2+phase)+0.44*sin(time*3.8+position.z);\n   transformed.x+=flex*0.24*wind;\n   transformed.z+=flex*0.09*sin(phase+time*2.6);\n   transformed.y-=flex*0.072*abs(wind);\n  ',
      )
  }
  return new T.Mesh(geo, mat)
}

export function buildCover(put, map, t, v) {
  const rng = random(561 + 37 * t + v),
    iron = '#353040',
    wood = '#783e28'
  const body = ['#82432c', '#527ca0', '#302135', '#2e4941', '#785037'][t]
  const top = ['#d98d46', '#defaff', '#664050', '#79983f', '#eab76f'][t]
  for (const [i, b] of map.blocks.entries()) {
    const { x, y: z, w, h } = b,
      across = w >= h,
      span = Math.max(w, h),
      depth = Math.min(w, h)
    const count = Math.ceil(span / 1.57),
      pitch = span / count
    function draw(shape, c, a, l, d, sx, sy = sx, sz = sx, ry = 0, tilt = 0, lean = 0) {
      put(
        shape,
        c,
        x + (across ? a : -d),
        l,
        z + (across ? d : a),
        sx,
        sy,
        sz,
        ry + (across ? 0 : -Math.PI / 2),
        tilt,
        lean,
      )
    }
    put('box', body, x, 0.2, z, w - 0.1, 0.41, h - 0.1)
    for (let j = 0; j < count; j++) {
      const a = (j - (count - 1) / 2) * pitch,
        hi = 0.68 + 0.29 * rng()
      const end = 0 === j || j === count - 1,
        offset = 0.33 * (rng() - 0.5)
      if (0 === t && i % 3 !== 2) {
        draw('box', iron, a, 0.63, 0, pitch - 0.04, 0.68, 0.73 * depth)
        for (const s of [-1, 1]) {
          draw('box', j % 2 ? '#ae4b28' : '#b5572a', a, 0.79, s * depth * 0.4, pitch - 0.055, 0.75, 0.14)
          draw('box', '#f5a745', a, 1.14, s * depth * 0.4, pitch - 0.05, 0.13, 0.18)
          draw('box', iron, a + 0.27 * pitch, 0.78, s * depth * 0.43, 0.14, 0.82, 0.11)
          draw('log', iron, a - 0.16, 0.39, s * depth * 0.446, 0.72, 0.17, 0.72, 0, 0, Math.PI / 2)
          draw('log', '#bd7842', a - 0.16, 0.39, s * depth * 0.48, 0.27, 0.14, 0.27, 0, 0, Math.PI / 2)
        }
        if (0 !== j || (1 !== i && 4 !== i)) {
          for (let n = 0; n < 5; n++) {
            draw(
              'rock',
              0 === n ? '#ffbf48' : n % 2 ? '#51414a' : '#382937',
              a + (rng() - 0.5) * pitch * 0.65,
              1.1 + 0.19 * rng(),
              (rng() - 0.5) * depth * 0.54,
              0.52 + 0.42 * rng(),
            )
          }
        } else {
          draw('box', '#a35f2f', a, 1.36, 0, 1.1, 0.94, 1.13, 0.12)
          for (const s of [-1, 1]) {
            draw('box', '#f1a865', a, 1.84, 0, 1.15, 0.09, 0.17, 0.12 + 0.82 * s)
            draw('box', wood, a + 0.44 * s, 1.42, 0, 0.12, 1, 1.21, 0.12)
          }
        }
      } else if (1 === t) {
        draw('rock', '#6298be', a, 0.54, 0, 1.3 * pitch, 1.4, 1.03 * depth)
        draw('rock', '#a2d8ed', a, 0.91, 0, 1.24 * pitch, 0.85, depth)
        draw('rock', top, a, 1.18, 0, 1.12 * pitch, 0.58, 0.91 * depth)
        if ((0 === j && i % 2) || (j === count - 1 && count > 2)) {
          draw('log', wood, a, 1.46, 0.07, 0.23, 0.8, 0.22)
          for (let n = 0; n < 3; n++) {
            draw('cone', '#136577', a, 1.7 + 0.36 * n, 0, 1.56 - 0.32 * n, 1.18, 1.56 - 0.32 * n)
            draw('cone', '#eefaff', a, 1.85 + 0.36 * n, 0, 1.33 - 0.28 * n, 0.95, 1.33 - 0.28 * n)
          }
        } else if (j % 2 === 0) {
          for (const s of [-1, 1]) {
            draw(
              'gem',
              1 === s ? '#72e4ff' : '#3979ae',
              a + 0.21 * s,
              1.44,
              0,
              0.43,
              1.42 + 0.45 * rng(),
              0.47,
              0,
              0.25 * -s,
            )
          }
        }
      } else if (2 === t) {
        draw('box', iron, a, 0.64, 0, pitch - 0.05, 0.72, 0.95 * depth)
        draw('box', '#e6591d', a, 0.96, 0, pitch - 0.12, 0.2, 0.92 * depth)
        draw('box', top, a, 1.14, 0, pitch - 0.07, 0.26, 0.93 * depth)
        for (const s of [-1, 1]) {
          draw('box', body, a, 0.75, s * depth * 0.48, 0.52 * pitch, 0.9, 0.19)
          draw('glow', '#ff8b25', a, 0.78, s * depth * 0.52, 0.14, 0.5, 0.07)
        }
        if (0 === j && count > 1) {
          for (const [d, h] of [
            [-0.33, 0.98],
            [0.42, 0.62],
          ]) {
            draw('log', iron, a, 1.16 + 0.5 * h, d, 0.68, h, 0.68)
            draw('log', '#935239', a, 1.16 + h, d, 0.78, 0.17, 0.78)
            draw('log', '#ff6b12', a, 1.26 + h, d, 0.62, 0.08, 0.62)
            draw('glow', '#ffe193', a, 1.34 + h, d, 0.18, 0.37, 0.19)
          }
        } else if (j % 2 === 0 || 1 === count) {
          draw('log', body, a, 1.38, 0, 1.08, 0.35, 1.12)
          draw('log', '#ff6324', a, 1.58, 0, 0.82, 0.14, 0.86)
          for (const s of [-1, 1]) {
            draw('glow', '#ffae39', a + 0.17 * s, 1.75, 0, 0.24, 0.55 + 0.27 * rng(), 0.23, 0, 0.17 * -s)
          }
        }
      } else if (3 === t) {
        draw('box', '#314344', a, 0.61 * hi, 0, pitch - 0.06, 1.18 * hi, 0.93 * depth)
        draw('box', '#517569', a, hi + 0.16, 0, pitch - 0.03, 0.44, 0.97 * depth)
        draw('box', '#859e48', a, hi + 0.4, 0, pitch - 0.04, 0.17, 0.92 * depth)
        for (const s of [-1, 1]) {
          draw('rock', '#406333', a + 0.23, hi + 0.42, s * depth * 0.28, 0.86, 0.69, 0.85)
          draw('log', '#643e2a', a, 0.78, s * depth * 0.44, 0.21, 1.54, 0.31, 0, 0.34 * s)
          draw('gem', '#96c949', a - 0.14, hi + 0.43, s * depth * 0.36, 0.58, 0.36, 0.75, 0.64)
        }
        if (0 === j) {
          draw('log', '#5b3225', a, hi + 0.74, 0, 0.54, 1.52, 0.6, 0, -0.17)
          for (let n = 0; n < 9; n++) {
            const q = 0.698 * n,
              depth = 0.65 + 0.26 * rng()
            draw(
              'gem',
              ['#23813d', '#89bd32', '#0a6039'][n % 3],
              a + depth * Math.cos(q),
              hi + 1.34 + offset,
              depth * Math.sin(q),
              1.46,
              0.42,
              0.72,
              -q,
              0.36 - 0.54 * rng(),
            )
          }
        } else if (j % 2 || rng() > 0.5) {
          for (let n = 0; n < 6; n++) {
            const q = 1.047 * n
            draw(
              'gem',
              n % 2 ? '#e7593e' : '#ff9283',
              a + 0.27 * Math.cos(q),
              hi + 0.63,
              0.27 * Math.sin(q),
              0.66,
              0.31,
              0.32,
              -q,
              0.35,
            )
          }
        }
      } else {
        draw('rock', body, a, 0.51, 0, 1.21 * pitch, 1.36, 1.1 * depth)
        draw('rock', 4 === t ? '#b5754f' : '#b0522a', a, 0.87, 0, 1.13 * pitch, 1.04, depth)
        draw('rock', top, a, 1.19, 0, 1.06 * pitch, 0.59, 0.91 * depth)
        if (!t && end) {
          draw('log', '#317254', a, 1.93, 0, 0.4, 1.38, 0.42)
          draw('rock', '#519e4b', a, 2.61, 0, 0.39)
          for (const s of [-1, 1]) {
            draw('log', '#428543', a + 0.24 * s, 1.89 + 0.18 * s, 0, 0.24, 0.65, 0.23, 0, -s)
            draw('log', '#4b8c44', a + 0.46 * s, 2.19 + 0.18 * s, 0, 0.22, 0.52, 0.23)
            draw('rock', '#ef4921', a + 0.46 * s, 2.48 + 0.18 * s, 0, 0.23)
          }
        } else if (4 === t && 0 === j && i % 2 === 0) {
          draw('log', '#855537', a, 1.72, 0, 0.31, 1.39, 0.34, 0, 0.15)
          for (let n = 0; n < 7; n++) {
            const q = 0.898 * n
            draw(
              'gem',
              n % 2 ? '#5da831' : '#25814a',
              a - 0.1 + 0.66 * Math.cos(q),
              2.4 + offset,
              0.66 * Math.sin(q),
              1.61,
              0.31,
              0.76,
              -q,
              -0.18,
            )
          }
        } else if (4 === t && (j % 2 === 0 || 2 === count)) {
          for (const s of [-1, 0, 1]) {
            put(
              'log',
              s ? '#cf453d' : '#f97357',
              x + (across ? a : 0) + 0.24 * s,
              1.59 - s * s * 0.11,
              z + (across ? 0 : a),
              0.18,
              s ? 0.73 : 1.12,
              0.17,
              0,
              0.56 * -s,
            )
          }
          draw('rock', '#fff2dc', a + 0.4, 1.32, 0.28, 0.4, 0.27, 0.37)
        }
      }
    }
    if (0 === t && i % 3 !== 2) {
      for (const s of [-1, 1]) {
        draw('box', wood, s * (span / 2 - 0.06), 0.78, 0, 0.13, 0.76, 0.8 * depth)
      }
      if (i % 3 === 0) {
        const x0 = x - 0.27 * w
        put('log', wood, x0, 1.55, z, 0.14, 2.39, 0.14)
        put('box', '#bd3926', x0 + 0.39, 2.49, z, 0.82, 0.54, 0.12, 0, 0.08)
        put('box', '#ffe4a0', x0 + 0.43, 2.45, z + 0.06, 0.36, 0.13, 0.04, 0, 0.08)
        put('log', iron, x0, 2.86, z, 0.26, 0.25, 0.26)
      }
    }
  }
}

export function treasure(put, k, time) {
  const { x, y: z } = k,
    ash = 'ash' === k.kind,
    color = ash ? '#ffd15d' : '#7bffc1'
  put('disc', '#162431', x, 0.02, z, 2.27, 1, 1.74)
  put('log', ash ? '#6f3b2a' : '#345355', x, 0.35, z, 1.61, 0.69, 1.61)
  put('log', ash ? '#b57431' : '#478381', x, 0.7, z, 1.76, 0.21, 1.76)
  put('log', color, x, 0.83, z, 1.36, 0.12, 1.36)
  put('glow', color, x, 1.24 + 0.085 * Math.sin(3 * time), z, 0.7, 1, 0.69, time)
}
