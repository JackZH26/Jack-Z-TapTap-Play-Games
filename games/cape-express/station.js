import * as T from './three.module.min.js'

function painted(width, height, draw) {
  const c = document.createElement('canvas')
  c.width = width
  c.height = height
  const pen = c.getContext('2d')
  pen.textAlign = 'center'
  pen.textBaseline = 'middle'
  draw({
    rect: function rect(x, y, w, h, color) {
      pen.fillStyle = color
      pen.fillRect(x, y, w, h)
    },
    text: function text(s, x, y, px, color, max = 0.89 * width) {
      pen.fillStyle = color
      pen.font = 'bold ' + px + 'px sans-serif'
      pen.fillText(s, x, y, max)
    },
    disk: function disk(x, y, r, color) {
      pen.fillStyle = color
      pen.beginPath()
      pen.arc(x, y, r, 0, 2 * Math.PI)
      pen.fill()
    },
    pen,
  })
  const map = new T.CanvasTexture(c)
  map.anisotropy = 8
  map.colorSpace = T.SRGBColorSpace
  return new T.MeshPhongMaterial({
    map,
    specular: 0x494039,
    shininess: 56,
  })
}

const ivory = '#fffae4',
  ink = '#152031',
  teal = '#046142'

function tideMark({ pen, disk }, x, y, r, colour = ivory) {
  disk(x, y - 0.47 * r, 0.43 * r, '#ffb55d')
  pen.lineWidth = 0.13 * r
  pen.strokeStyle = colour
  for (const h of [0, 0.34]) {
    pen.beginPath()
    for (let i = -16; i <= 16; i++) {
      const a = i / 16
      pen.lineTo(x + r * a, y + r * (h - 0.118 * Math.sin(4.2 * a)))
    }
    pen.stroke()
  }
}

function stationSigns() {
  const pillar = painted(224, 1792, (tools) => {
    const { rect, text, disk, pen } = tools
    rect(0, 0, 224, 1792, '#06594e')
    rect(0, 0, 224, 317, ink)
    for (const x of [9, 209]) {
      rect(x, 317, 6, 1475, '#e7b965')
    }
    pen.fillStyle = ivory
    pen.beginPath()
    pen.roundRect(22, 43, 180, 219, 46)
    pen.fill()
    tideMark(tools, 112, 123, 64, teal)
    text('H02', 112, 202, 65, ink)
    rect(0, 299, 224, 18, '#e7b965')
    ;[...'しおかぜりんかい'].forEach((v, i) => text(v, 112, 426 + 150 * i, 117, ivory))
    text('臨海駅', 112, 1585, 54, ivory)
    rect(45, 1643, 134, 6, '#e7b965')
    text('CAPE', 112, 1706, 44, ivory)
    for (const x of [18, 206]) {
      for (const y of [22, 1768]) {
        disk(x, y, 7, '#b09c70')
      }
    }
  })
  const route = painted(1280, 424, (tools) => {
    const { rect, text, disk } = tools
    rect(0, 0, 1280, 424, ivory)
    rect(0, 0, 1280, 88, teal)
    tideMark(tools, 76, 51, 39)
    text('潮風環状線    /    CAPE LOOP', 553, 47, 48, ivory)
    text('内回り   →', 1116, 46, 38, ivory)
    const stops = ['海岸道口', '臨海', '離岸大橋', '藍湾', '椰林環礁', '水上村', '西岬', '帰岸']
    rect(38, 271, 1204, 13, teal)
    for (const [i, s] of stops.entries()) {
      const x = 102 + 154 * i
      1 === i && rect(x - 53, 90, 106, 176, '#ffe3af')
      ;[...s].forEach((ch, k) => text(ch, x, 122 + 36 * k, 31, ink))
      disk(x, 278, 1 === i ? 33 : 23, 1 === i ? '#e06632' : teal)
      disk(x, 278, 12, ivory)
      text('H0' + (i + 1), x, 337, 31, ink)
    }
    rect(0, 372, 1280, 52, '#ece2ca')
    text('←   SEASIDE', 163, 399, 28, ink)
    text('H02   潮風臨海駅', 640, 399, 33, teal)
    text('BRIDGE   →', 1121, 399, 28, ink)
  })
  const board = painted(768, 196, (tools) => {
    const { rect, text } = tools
    rect(0, 0, 768, 196, ivory)
    rect(0, 0, 158, 196, teal)
    tideMark(tools, 79, 74, 56)
    text('H02', 79, 146, 52, ivory)
    text('潮 風 臨 海 駅', 462, 65, 60, ink)
    text('SHIOKAZE  RINKAI', 462, 143, 35, teal)
  })
  const art = ['岬の灯台', '風の帆', '夕暮れ急行'].map((title, i) =>
    painted(448, 626, (tools) => {
      const { rect, text, disk, pen } = tools
      const red = '#c74837'
      rect(0, 0, 448, 626, ivory)
      rect(18, 18, 412, 480, ['#216580', '#478c90', '#bd5443'][i])
      disk([313, 139, 224][i], 193, 92, ['#ffc36c', '#ffcf73', '#fff2aa'][i])
      for (let j = 0; j < 5; j++) {
        pen.fillStyle = ['#328396', '#74beb2', '#2c7081', '#17586b', '#163f55'][j]
        pen.beginPath()
        pen.moveTo(18, 498)
        for (let x = 18; x <= 430; x += 4) {
          pen.lineTo(x, 300 + 39 * j + 22 * Math.sin(0.016 * x + 0.98 * j))
        }
        pen.lineTo(430, 498)
        pen.fill()
      }
      if (0 === i) {
        rect(100, 182, 76, 214, ivory)
        for (let y = 201; y < 370; y += 81) {
          rect(100, y, 76, 34, red)
        }
        rect(80, 163, 116, 22, ink)
        rect(103, 115, 70, 48, ivory)
        rect(87, 103, 102, 17, red)
        rect(93, 359, 91, 47, ink)
      } else if (1 === i) {
        pen.fillStyle = ivory
        pen.beginPath()
        pen.moveTo(268, 82)
        pen.lineTo(266, 343)
        pen.lineTo(70, 362)
        pen.moveTo(284, 131)
        pen.lineTo(284, 340)
        pen.lineTo(390, 331)
        pen.fill()
        rect(88, 368, 281, 28, ink)
        rect(154, 396, 164, 10, red)
      } else {
        rect(74, 180, 300, 238, teal)
        rect(74, 197, 300, 123, ivory)
        for (let j = 0; j < 3; j++) {
          rect(88 + 94 * j, 208, 83, 99, ink)
        }
        for (const x of [130, 318]) {
          disk(x, 365, 19, '#ffd985')
        }
        tideMark(tools, 224, 371, 32)
        for (const x of [102, 295]) {
          rect(x, 418, 48, 24, ink)
        }
      }
      text(title, 224, 544, 41, ink)
      text(['CAPE LIGHT', 'SAIL FEST', 'SUNSET RAIL'][i], 224, 593, 21, teal)
    }),
  )
  const wait = [1, 2, 3, 4].map((n) =>
    painted(228, 320, (tools) => {
      const { rect, text } = tools
      rect(0, 0, 228, 320, ivory)
      rect(0, 0, 228, 69, n % 2 ? teal : '#245276')
      text('乗車位置', 114, 35, 41, ivory)
      text(String(n), 114, 154, 125, ink)
      tideMark(tools, 114, 265, 45, teal)
    }),
  )
  return {
    pillar,
    route,
    board,
    art,
    wait,
  }
}

function surface(detail) {
  const mat = new T.MeshPhongMaterial({
    shininess: 18,
    specular: 0x231d14,
  })
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec2 slab;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        '\n      slab=(instanceMatrix*vec4(transformed,1.)).xz;\n      #include <project_vertex>',
      )
    shader.fragmentShader =
      'varying vec2 slab;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `\n      #include <color_fragment>\n      float n=fract(52.982*fract(dot(floor(slab*132.),vec2(.06711,.005837))));\n      diffuseColor.rgb*=.82+.38*n;\n      ${detail}\n    `,
      )
  }
  mat.customProgramCacheKey = () => detail
  return mat
}

export function station(b, steel, chrome, flat, rod) {
  const { pillar, route, board, art, wait } = stationSigns()
  const asphalt = surface(
    `\n    float bay=slab.x-68.072;\n    float column=mod(bay+3.2,6.4)-3.2;\n    float joint=abs(fract(slab.x*.5)-.5);\n    diffuseColor.rgb*=1.-.18*smoothstep(.496,.5,joint);\n    float foot=length(vec2(column,slab.y-4.21));\n    diffuseColor.rgb*=.33+.67*smoothstep(.14,.66,foot);\n    float lamp=length(vec2((column-1.81)*.71,slab.y-2.64));\n    diffuseColor.rgb+=vec3(.046,.039,.023)*exp(-1.09*lamp*lamp);\n    vec2 seat=abs(vec2(mod(bay-12.8+1.86+${1.5 * 6.4},${3 * 6.4})-${1.5 * 6.4},slab.y-5.151));\n    float shade=length(max(seat-vec2(1.18,.25),vec2(0.)));\n    diffuseColor.rgb*=.56+.44*smoothstep(.01,.55,shade);\n    diffuseColor.rgb*=1.-.45*smoothstep(5.1,5.68,slab.y);\n  `,
  )
  const dots = surface(
    '\n    vec2 d=fract(slab*18.)-.5;\n    float rim=1.-smoothstep(.214,.268,length(d));\n    float detail=1.-smoothstep(.52,1.72,length(fwidth(slab*18.)));\n    float seams=step(.984,fract(slab.x*3.));\n    diffuseColor.rgb*=1.+detail*(rim*(.25-d.y*3.4)-.23*seams-.45*(1.-smoothstep(.215,.286,length(d-vec2(.019,.075)))));\n  ',
  )
  const drains = surface(
    '\n    float gap=abs(fract(slab.x*22.)-.5);\n    float internal=step(.028,slab.y-1.642)*step(slab.y,1.803);\n    diffuseColor.rgb*=mix(1.,.091+.88*smoothstep(.229,.316,gap),internal);\n  ',
  )
  b.b(0x6b80b3, 96, 0.47, 3.99, 64, 1, 4.66, null, asphalt)
  b.b(0xc4b9ab, 96, 0.991, 1.738, 64, 0.078, 0.192, null, drains)
  b.b(0xf8eece, 96, 0.991, 1.88, 64, 0.078, 0.082)
  b.b(0xf7bd11, 96, 0.99, 2.152, 64, 0.079, 0.417, null, dots)
  b.b(0x302628, 96, 4.68, 4.01, 64, 0.177, 5.46, [0.047, 0, 0])
  b.b(0x403738, 96, 4.682, 1.339, 64, 0.251, 0.126)
  b.b(0x2c2529, 96, 2.87, 5.824, 64, 3.794, 0.193)
  for (let k = 0; k < 320; k++) {
    const x = 64.1 + 0.2 * k
    b.b(k % 3 === 1 ? 0x70442f : 0x936546, x, 2.79, 5.696, 0.171, 3.61, 0.074)
    k % 2 === 0 && b.b(0x543833, x, 4.553, 3.836, 0.114, 0.111, 4.97, [0.047, 0, 0])
  }
  for (const y of [1.384, 2.091, 3.485, 4.061]) {
    b.b(0x322925, 96, y, 5.57, 64, 0.112, 0.142)
  }
  for (const z of [1.615, 2.55, 4.43, 5.491]) {
    b.b(0x433332, 96, 4.49, z, 64, 0.169, 0.134)
  }
  for (const z of [2.166, 2.223, 5.36]) {
    b.b(steel, 96, 4.321, z, 64, 0.033, 0.033)
  }
  for (let j = 0; j < 10; j++) {
    const x = 68.072 + 6.4 * j
    const z = 4.21
    b.b(0x51312b, x, 2.77, z, 0.296, 3.73, 0.3)
    b.b(0x655c58, x, 1.147, z, 0.354, 0.352, 0.364)
    b.b(0xb6ab96, x, 1.337, z, 0.379, 0.045, 0.388)
    for (const d of [-1, 1]) {
      b.b(0x714b2b, x + 0.149 * d, 3.98, z, 0.023, 0.619, 0.081)
    }
    b.b(0x47302c, x, 4.352, 3.569, 0.221, 0.235, 4.418)
    for (const side of [-1, 1]) {
      b.bar(0xe59247, [x, 3.698, z], [x, 4.283, z + 1.429 * side], 0.161, 0.166)
      b.bar(0x925334, [x - 0.083, 3.765, z + 0.059 * side], [x - 0.083, 4.283, z + 1.33 * side], 0.032, 0.038)
      b.put(rod, steel, x - 0.095, 4.03, z + 0.877 * side, 0.065, 0.069, 0.065, [0, 0, Math.PI / 2], chrome)
    }
    for (const y of [1.436, 3.677, 4.27]) {
      b.b(0x352c27, x, y, z, 0.311, 0.066, 0.319, null, chrome)
      b.put(rod, 0xc7af94, x - 0.163, y, z, 0.044, 0.023, 0.044, [0, 0, Math.PI / 2], chrome)
    }
    b.b(0xffffff, x - 0.151, 2.55, z, 0.016, 2.054, 0.295, null, pillar)
    b.b(0xffffff, x, 2.55, z - 0.157, 0.296, 2.054, 0.016, null, pillar)
    b.b(0xffffff, x + 2.323, 0.98, 2.752, 0.22, 0.278, 0.012, [-Math.PI / 2, 0, 0], wait[j % 4])
    if (j % 3 === 2) {
      b.b(0x302827, x - 1.86, 1.312, 5.151, 2.54, 0.116, 0.577)
      for (let k = 0; k < 5; k++) {
        b.b(k % 2 ? 0x935336 : 0xab6a44, x - 1.86, 1.391, 4.923 + 0.113 * k, 2.56, 0.054, 0.096)
        for (const side of [-1, 1]) {
          b.b(0xcaad82, x - 1.86 + 1.143 * side, 1.42, 4.923 + 0.113 * k, 0.035, 0.011, 0.043)
        }
      }
      for (let k = 0; k < 3; k++) {
        b.b([0x296150, 0xc59652, 0x296150][k], x - 1.86, 1.51 + 0.115 * k, 5.396, 2.54, 0.096, 0.06)
      }
      for (const d of [-1, 1]) {
        b.b(steel, x - 1.86 + d, 1.489, 5.449, 0.062, 0.534, 0.058)
      }
      for (const d of [-1, 1]) {
        b.b(0x65605b, x - 1.86 + d, 1.147, 5.151, 0.107, 0.419, 0.461)
      }
    }
    if (j % 3 === 1) {
      b.b(0x523c30, x + 2, 2.808, 5.51, 3.749, 1.297, 0.107)
      for (const dx of [0.222, 3.778]) {
        for (const y of [2.268, 3.348]) {
          b.put(rod, steel, x + dx, y, 5.415, 0.04, 0.024, 0.04, [Math.PI / 2, 0, 0], chrome)
        }
      }
      b.b(0xffffff, x + 2, 2.808, 5.467, 3.664, 1.224, 0.087, null, route)
    } else {
      for (let k = 0; k < 3; k++) {
        b.b(0x302325, x + 0.978 + 0.979 * k, 2.806, 5.498, 0.88, 1.226, 0.076)
        b.b(0xffffff, x + 0.978 + 0.979 * k, 2.806, 5.443, 0.817, 1.167, 0.048, null, art[(k + j) % 3])
      }
    }
    for (const d of [-1, 1]) {
      b.b(steel, x + 1.81 + 0.573 * d, 4.249, 2.64, 0.027, 0.431, 0.027)
      b.b(0xfff2d3, x + 1.81, 3.978, 2.64 + 0.044 * d, 1.51, 0.062, 0.051, null, flat)
    }
    b.b(0xb8aba0, x + 1.81, 4.066, 2.64, 1.581, 0.117, 0.198)
    if (j % 5 === 0 && j > 0) {
      for (const d of [-1, 1]) {
        b.b(steel, x, 4.041, 3.38 + 0.687 * d, 0.037, 0.658, 0.037)
      }
      b.b(0xffffff, x, 3.61, 3.38, 0.1, 0.486, 1.909, null, board)
    }
  }
}
