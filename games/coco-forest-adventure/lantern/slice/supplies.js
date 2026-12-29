import * as T from 'three'
import { V, C, tau, pi, cos, sin, group, abs } from '../../grove/common.js'
export function materials({ part, oval: o, tube: r, loft, shape, frill, blend, rnd, glass, shine }) {
  const wood = 0x87492c,
    cut = 0xffcd7c,
    cord = 0xe3b776,
    leaf = 0x60ac47,
    pine = 0x21816a,
    cream = 0xffe4ad,
    red = 0xe84836,
    iron = 0x8998b0,
    copper = 0xe98447,
    ink = 0x303446
  const cube = (p, c, x, y, z, w, h, d) => {
    const m = shape(p, new T.BoxGeometry(w, h, d), c)
    m.position.set(x, y, z)
    return m
  }
  function stick(p, c, a, b, w, d = w, n = 10) {
    return r(p, c, [a, b], [w, d], 1, n, 2)
  }
  function ring(p, c, x, y, z, w, h) {
    const m = shape(p, new T.TorusGeometry(w, h, 6, 24), c)
    m.position.set(x, y, z)
    m.rotation.x = pi / 2
    return m
  }
  function foliage(p, x, y, z, n, col = leaf, l = 0.28) {
    for (let i = 0; i < n; i++) {
      let a = (tau * i) / n + 0.11,
        k = l * (0.76 + 0.46 * rnd())
      frill(
        p,
        (t, b) => blend(col, 0xbdda49, t * 0.61),
        [x, y, z],
        [x + k * cos(a), y + k * (0.35 + 0.68 * rnd()), z + k * sin(a)],
        l * 0.247,
        k * 0.32,
      )
    }
  }
  function fruit(p, c, x, y, z, size, pear = false) {
    const g = group(p, 'Fruit', x, y, z)
    g.scale.setScalar(size)
    loft(
      g,
      (x, y, z) => blend(c, 0xffce4a, 0.43 * y + 0.064 * sin(25 * x + z)),
      [
        [0.018, 0.009, 0.009],
        [0.005, 0.112, 0.119],
        [0.075, 0.193, 0.19],
        [0.25, 0.25, 0.239],
        [0.387, pear ? 0.153 : 0.249, pear ? 0.146 : 0.213],
        [pear ? 0.55 : 0.47, 0.101, 0.112],
        [pear ? 0.56 : 0.43, 0.006, 0.006],
      ],
      26,
      19,
    )
    let h = pear ? 0.544 : 0.419
    stick(g, wood, [0, h, 0], [0.058, h + 0.159, 0], 0.021, 0.013)
    frill(g, leaf, [0.029, h + 0.08, 0], [0.246, h + 0.151, -0.058], 0.069, 0.07)
  }
  function log(p, x, y, z, l, w) {
    const g = group(p, 'End grain', x, y, z)
    g.rotation.x = pi / 2
    stick(
      g,
      (t, a) => blend(0x593122, 0xb76438, 0.48 + 0.32 * cos(a * 4 + t)),
      [0, -l / 2, 0],
      [0, l / 2, 0],
      w,
      w * 0.97,
      14,
    )
    for (let s of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const yy = s * (l / 2 + i * 0.005)
        stick(g, i % 2 ? 0xc87d42 : cut, [0, yy, 0], [0, yy + 0.006 * s, 0], w * (0.83 - 0.195 * i))
      }
    return g
  }
  function rock(p, c, x, y, z, w, h, d = w, detail = 0) {
    const g = new T.IcosahedronGeometry(1, detail)
    const m = shape(p, g, (a, b, d, i) => blend(c, ink, 0.09 + 0.11 * cos(Math.floor(i / 3) * 31) - 0.1 * b))
    m.position.set(x, y, z)
    m.scale.set(w, h, d)
    m.rotation.y = rnd() * 3
    return m
  }
  function jar(p, c, y = 0.25) {
    loft(
      p,
      (x, b, z) => blend(c, cream, 0.43 * b),
      [
        [0.01, 0.096, 0.094],
        [0.034, 0.157, 0.15],
        [y * 0.68, 0.159, 0.158],
        [y, 0.068, 0.068],
        [y + 0.059, 0.066, 0.066],
      ],
      22,
      12,
    )
    ring(p, cut, 0, y + 0.04, 0, 0.068, 0.014)
    stick(p, wood, [0, y + 0.052, 0], [0, y + 0.111, 0], 0.057, 0.074)
    o(p, cream, -0.053, y * 0.59, 0.151, 0.019, 0.041, 0.006)
  }
  const spec = []
  function add(key, name, height, source, use, draw, yaw = 0.39) {
    const id = 'M' + String(spec.length + 1).padStart(2, '0') + '-' + key
    spec.push([id, name, height, yaw, () => draw(part(key)), source, use])
  }
  add('Apple', '红苹果', 0.115, '秋季果树首击', '鲜食或晒干', (p) => fruit(p, red, 0, 0, 0, 1))
  add('Pear', '蜜梨', 0.143, '夏季果树首击', '补水解暑', (p) => fruit(p, 0xe8b92c, 0, 0, 0, 1, true))
  add('Berries', '蓝莓串', 0.13, '林缘灌木', '一份口粮', (p) => {
    for (let i = 0; i < 11; i++)
      o(p, i % 2 ? 0x3b498e : 0x6353ac, 0.148 * cos(i * 2.4), 0.08 + 0.031 * i, 0.139 * sin(i * 2.4), 0.102)
    foliage(p, 0, 0.407, 0, 5)
  })
  add('Nut', '橡实', 0.064, '林下拾取', '耐储存口粮', (p) => {
    o(p, 0xd98c38, 0, 0.22, 0, 0.181, 0.237, 0.18)
    o(p, 0x784429, 0, 0.373, 0, 0.209, 0.125, 0.211)
    stick(p, wood, [0, 0.433, 0], [0.071, 0.607, 0], 0.024)
    for (let i = 0; i < 16; i++)
      o(p, 0xa26935, 0.184 * cos((i * pi) / 8), 0.383, 0.184 * sin((i * pi) / 8), 0.034)
  })
  function mushroom(p, c, dots) {
    loft(
      p,
      cream,
      [
        [0, 0.081, 0.083],
        [0.07, 0.107, 0.112],
        [0.27, 0.069, 0.068],
        [0.32, 0.079, 0.08],
      ],
      14,
      9,
    )
    o(p, 0xffdc8e, 0, 0.298, 0, 0.225, 0.04, 0.216)
    loft(
      p,
      (x, y) => blend(c, cut, 0.66 * (y - 0.32)),
      [
        [0.29, 0.18, 0.184],
        [0.31, 0.241, 0.239],
        [0.422, 0.184, 0.184],
        [0.487, 0.075, 0.078],
        [0.491, 0.002, 0.002],
      ],
      24,
      13,
    )
    if (dots)
      for (let i = 0; i < 9; i++)
        o(p, cream, 0.171 * cos(i * 0.698), 0.418, 0.171 * sin(i * 0.698), 0.029, 0.022, 0.029)
  }
  add('Cep', '栗帽菇', 0.16, '树根背阴处', '熟食或炖汤', (p) => mushroom(p, 0xaa4c25, false))
  add('Spore', '斑点伞菌', 0.127, '雨后菌床', '诱饵专用', (p) => mushroom(p, red, true))
  add('Carrot', '野萝卜', 0.24, '狗嗅出叶丛', '鲜食或炖汤', (p) => {
    r(
      p,
      0xff7914,
      [
        [0, 0, 0],
        [-0.03, 0.19, 0],
        [0.01, 0.41, 0],
        [0, 0.471, 0],
      ],
      [0.004, 0.062, 0.099, 0.018],
      1,
      14,
    )
    foliage(p, 0, 0.456, 0, 7, leaf, 0.18)
  })
  add('Honey', '琥珀蜜', 0.139, '夏季树洞', '回复体力', (p) => jar(p, 0xe98900))
  add('Mint', '薄荷', 0.23, '浅滩', '解除暑热', (p) => foliage(p, 0, 0, 0, 9, pine, 0.29))
  add('Yarrow', '止血草', 0.27, '西坡草甸', '制作绷带', (p) => {
    foliage(p, 0, 0, 0, 7)
    for (let j = -1; j <= 1; j++) {
      const x = 0.13 * j,
        y = 0.46 - 0.068 * j * j
      stick(p, pine, [0, 0, 0], [x, y, 0], 0.009)
      for (let i = 0; i < 6; i++)
        o(p, cream, x + 0.054 * cos((i * pi) / 3), y, 0.054 * sin((i * pi) / 3), 0.038, 0.021, 0.033)
      o(p, 0xffb329, x, y + 0.022, 0, 0.029)
    }
  })
  add('Reed', '芦苇', 0.52, '河岸', '编绳与修缮', (p) => {
    for (let j = -2; j <= 2; j++) {
      const x = j * 0.073,
        y = 0.484 + 0.085 * cos(j * 7)
      stick(p, leaf, [0, 0, 0], [x, y, 0], 0.013)
      o(p, 0x965335, x, y, 0, 0.033, 0.094, 0.034).rotation.z = -x
    }
    foliage(p, 0, 0, 0, 5, pine)
  })
  add('Flax', '亚麻', 0.37, '晴天草坡', '织布', (p) => {
    for (let j = 0; j < 7; j++) {
      const x = 0.158 * cos(2.4 * j),
        z = 0.15 * sin(2.4 * j),
        y = 0.369 + 0.083 * sin(j)
      stick(p, leaf, [0, 0, 0], [x, y, z], 0.009)
      for (let i = 0; i < 5; i++)
        o(p, 0x8995f3, x + 0.039 * cos(i * 1.257), y, z + 0.039 * sin(i * 1.257), 0.029, 0.019, 0.033)
      o(p, cut, x, y + 0.019, z, 0.015)
    }
    ring(p, cord, 0, 0.13, 0, 0.063, 0.014)
  })
  add('Resin', '松脂', 0.094, '松林滴口', '扇灯增加 36 秒油', (p) => {
    loft(
      p,
      (x, y, z) => blend(0xc4611e, 0xffdd37, y * 2),
      [
        [0, 0.069, 0.069],
        [0.073, 0.167, 0.167],
        [0.198, 0.144, 0.141],
        [0.313, 0.059, 0.059],
        [0.413, 0.003, 0.004, 0.042],
      ],
      20,
      15,
    )
    o(p, cream, 0.067, 0.192, 0.121, 0.024, 0.046, 0.009)
  })
  add('Pinecone', '松果', 0.12, '松针下', '点火或育苗', (p) => {
    o(p, wood, 0, 0.229, 0, 0.133, 0.237, 0.133)
    for (let i = 0; i < 39; i++) {
      let a = i * 2.4,
        y = 0.055 + 0.01 * i,
        w = 0.128 * sin((pi * y) / 0.491)
      o(p, i % 2 ? 0x9b4626 : 0xbb7640, w * cos(a), y, w * sin(a), 0.061, 0.072, 0.062, 8)
    }
  })
  add('Seed', '树种', 0.08, '林地采种', '补种果树', (p) => {
    o(p, 0xa95226, 0, 0.124, 0, 0.165, 0.118, 0.102)
    foliage(p, 0, 0.21, 0, 2, leaf, 0.16)
  })
  add('Ice', '冰晶', 0.15, '冬季碎冰', '消暑或化水', (p) => {
    for (let i = -1; i < 2; i++)
      rock(p, 0x97e3ff, 0.121 * i, 0.121, 0, 0.119, 0.252 - 0.064 * i * i).rotation.z = -0.427 * i
  })
  add(
    'Log',
    '原木',
    0.261,
    '砍倒树木',
    '劈柴或锯板',
    (p) => {
      log(p, 0, 0.139, 0, 0.678, 0.132)
      stick(p, wood, [0.064, 0.2, 0.11], [0.154, 0.32, 0.107], 0.037, 0.031)
    },
    0.86,
  )
  add(
    'Sticks',
    '干柴',
    0.21,
    '枯枝堆或劈木',
    '炉料增加 40',
    (p) => {
      for (let i = 0; i < 6; i++)
        log(p, 0.106 * cos((i * pi) / 3), 0.17 + 0.106 * sin((i * pi) / 3), 0.014 * sin(i), 0.68, 0.059)
      for (let z of [-0.19, 0.19]) ring(p, cord, 0, 0.17, z, 0.169, 0.018).rotation.x = pi / 2
    },
    0.88,
  )
  add('Bark', '树皮', 0.09, '倒木', '防水屋面', (p) => {
    for (let j = 0; j < 3; j++)
      cube(p, j % 2 ? wood : 0xb27446, 0, j * 0.044, 0, 0.29, 0.044, 0.53).rotation.y = 0.244 * j
  })
  add('Stone', '卵石', 0.18, '河滩', '建造石炉', (p) => {
    for (let i = -1; i <= 1; i++)
      rock(p, 0x8998a1, 0.185 * i, 0.077, -0.033 * i, 0.146, 0.138 - 0.04 * i * i, 0.133, 1)
  })
  add('Flint', '燧石', 0.121, '石坡', '斧刃和镐头', (p) => {
    rock(p, 0x515b7b, 0, 0.11, 0, 0.245, 0.112, 0.183)
    rock(p, 0x758998, 0.113, 0.185, 0, 0.091, 0.153, 0.082)
  })
  add('Clay', '红陶土', 0.14, '春季泥岸', '烧制陶罐', (p) => {
    for (let i = 0; i < 3; i++)
      o(p, 0xb45d43, 0.021 * i, 0.046 + 0.066 * i, 0, 0.185 - i * 0.021, 0.071, 0.145)
  })
  function ore(p, c) {
    rock(p, 0x515363, 0, 0.128, 0, 0.24, 0.183, 0.226, 1)
    for (let j = 0; j < 6; j++)
      rock(p, c, 0.15 * cos(2.4 * j), 0.24 + 0.063 * sin(j), 0.163 * sin(2.4 * j), 0.077, 0.107, 0.082)
  }
  add('CopperOre', '铜矿石', 0.23, '南沟铜脉', '冶炼铜锭', (p) => ore(p, 0xee8542))
  add('IronOre', '铁矿石', 0.26, '北坡矿脉', '冶炼铁锭', (p) => ore(p, 0xb4c7db))
  add(
    'Boards',
    '木板',
    0.154,
    '锯制原木',
    '箱子与桥板',
    (p) => {
      for (let j = 0; j < 3; j++)
        cube(p, j % 2 ? cut : 0xc18146, 0, 0.037 + j * 0.071, 0, 0.283, 0.066, 0.77).rotation.y = 0.066 * j
      for (let x of [-0.081, 0.081]) cube(p, wood, x, 0.213, 0.061, 0.005, 0.003, 0.504)
    },
    0.88,
  )
  add('Rope', '麻绳', 0.119, '编芦苇', '绑扎与修桥', (p) => {
    for (let i = 0; i < 4; i++) ring(p, i % 2 ? cord : 0xb57737, 0, 0.031 + 0.05 * i, 0, 0.178, 0.032)
    r(
      p,
      cord,
      [
        [0.154, 0.177, 0],
        [0.224, 0.133, 0.046],
        [0.26, 0.021, 0.147],
        [0.306, 0.019, 0.18],
      ],
      0.024,
    )
  })
  add(
    'Cloth',
    '亚麻布',
    0.18,
    '织亚麻',
    '保温与绷带',
    (p) => {
      log(p, 0, 0.136, 0, 0.605, 0.146)
      stick(p, 0x3baca2, [0, 0.14, -0.293], [0, 0.14, 0.293], 0.152, 0.152, 26)
      for (let z of [-0.19, 0.19]) ring(p, cream, 0, 0.136, z, 0.153, 0.015).rotation.x = pi / 2
    },
    0.9,
  )
  add('Coal', '木炭', 0.139, '炭窑烧制', '冶炼与烘干', (p) => {
    for (let j = 0; j < 6; j++)
      rock(p, ink, 0.149 * cos(j * 2.4), 0.096 + 0.026 * j, 0.13 * sin(j * 2.4), 0.112, 0.09, 0.122)
  })
  for (const [id, name, c, need, use] of [
    ['Copper', '铜锭', copper, '铜矿石', '钟扣与灯罩'],
    ['Iron', '铁锭', iron, '铁矿石', '工具与钟舌'],
  ]) {
    add(
      id,
      name,
      0.099,
      need + '加炭',
      '制作' + use,
      (p) => {
        for (let i of [-1, 1]) cube(p, c, 0.087 * i, 0.056, 0, 0.156, 0.106, 0.471)
        cube(p, c, 0, 0.151, 0.017, 0.154, 0.087, 0.491)
        for (let j of [-1, 1]) cube(p, cream, 0.067 * j, 0.195, 0.01, 0.008, 0.004, 0.458)
      },
      0.83,
    )
  }
  add('Soup', '菌菇汤', 0.167, '火边烹饪', '补充两餐', (p) => {
    loft(
      p,
      0xb25d42,
      [
        [0, 0.128, 0.128],
        [0.09, 0.191, 0.191],
        [0.182, 0.216, 0.216],
      ],
      24,
      9,
    )
    ring(p, cut, 0, 0.182, 0, 0.216, 0.016)
    o(p, 0xfcab47, 0, 0.164, 0, 0.211, 0.02, 0.211)
    for (let i = 0; i < 9; i++)
      o(p, [leaf, cream, red][i % 3], 0.118 * cos(i * 2.4), 0.178, 0.121 * sin(i * 2.4), 0.039, 0.02, 0.029)
  })
  add('Dried', '果干', 0.106, '晒架晾制', '储备口粮', (p) => {
    for (let j = 0; j < 4; j++) {
      const x = 0.031 * sin(j * 3),
        z = 0.042 * cos(j),
        y = j * 0.049
      o(p, 0xbe4627, x, y, z, 0.169, 0.029, 0.159)
      o(p, 0xffbd5e, x, y + 0.017, z, 0.158, 0.019, 0.143)
      o(p, wood, x, y + 0.037, z, 0.016, 0.009, 0.028)
    }
  })

  add('Bandage', '草药绷带', 0.092, '止血草和布', '回复 20 体力', (p) => {
    stick(p, cream, [0, 0, 0], [0, 0.184, 0], 0.136, 0.136, 21)
    ring(p, red, 0, 0.097, 0, 0.136, 0.021)
    ring(p, cord, 0, 0.189, 0, 0.049, 0.009)
    foliage(p, 0, 0.186, 0, 3, pine, 0.098)
  })
  add('Tonic', '薄荷露', 0.172, '薄荷与清水', '降温和安神', (p) => jar(p, 0x26bc94, 0.336))
  add('Pot', '陶壶', 0.28, '黏土烧制', '储水', (p) => {
    loft(
      p,
      0x91432d,
      [
        [0, 0.107, 0.109],
        [0.126, 0.189, 0.188],
        [0.292, 0.104, 0.104],
        [0.384, 0.077, 0.077],
      ],
      21,
      13,
    )
    ring(p, 0xf9ad61, 0, 0.375, 0, 0.084, 0.017)
    ring(p, 0xcc6e41, 0.158, 0.213, 0, 0.086, 0.019).rotation.x = 0
  })
  add('Water', '清水', 0.19, '泉眼灌壶', '烹饪与降温', (p) => jar(p, 0x388ddf, 0.37))
  for (const isAxe of [true, false])
    add(
      isAxe ? 'Axe' : 'Pick',
      isAxe ? '石斧' : '石镐',
      isAxe ? 0.59 : 0.61,
      '原木、燧石、绳',
      '砍伐或采矿',
      (p) => {
        stick(p, wood, [0, 0, 0], [0, 0.68, 0], 0.029, 0.022)
        if (isAxe) {
          cube(p, ink, -0.041, 0.579, 0, 0.207, 0.107, 0.074)
          rock(p, iron, 0.121, 0.57, 0, 0.123, 0.154, 0.047)
          cube(p, 0xd7e9ee, 0.203, 0.568, 0, 0.04, 0.184, 0.036).rotation.z = -0.09
        } else
          r(
            p,
            iron,
            [
              [-0.271, 0.471, 0],
              [-0.124, 0.58, 0],
              [0, 0.608, 0],
              [0.121, 0.58, 0],
              [0.267, 0.463, 0],
            ],
            [0.004, 0.034, 0.042, 0.034, 0.006],
          )
        for (let j = 0; j < 5; j++) ring(p, cord, 0, 0.463 + 0.018 * j, 0, 0.031, 0.011)
      },
    )
  add('Chime', '钟舌', 0.21, '铁锭、铜锭', '修复林钟', (p) => {
    ring(p, copper, 0, 0.282, 0, 0.048, 0.018).rotation.x = 0
    stick(p, copper, [0, 0.069, 0], [0, 0.243, 0], 0.023)
    o(p, 0xe5a139, 0, 0.069, 0, 0.066)
  })
  add('Oil', '松脂油', 0.129, '提炼松脂', '灯具燃料', (p) => jar(p, 0xe57119, 0.291))
  add('Crate', '储物箱', 0.51, '木板与绳', '储藏物资', (p) => {
    for (let j = 0; j < 4; j++) cube(p, j % 2 ? wood : 0xa36940, 0, 0.087 + 0.121 * j, 0, 0.772, 0.116, 0.522)
    for (let x of [-0.306, 0.306]) cube(p, ink, x, 0.254, 0, 0.052, 0.498, 0.538)
    cube(p, cut, 0, 0.341, 0.277, 0.082, 0.098, 0.033)
  })
  add('Rack', '晾晒架', 1.18, '木板和绳', '晾果与干燥', (p) => {
    for (let x of [-0.55, 0.55])
      for (let z of [-0.35, 0.35]) stick(p, wood, [x, 0, z], [x, 1.19, -0.034 * z], 0.032)
    stick(p, cut, [-0.677, 1.124, 0], [0.677, 1.124, 0], 0.031)
    for (let j = -2; j <= 2; j++) {
      stick(p, cord, [0.183 * j, 1.119, 0], [0.183 * j, 0.66, 0], 0.008)
      for (let i = 0; i < 3; i++) o(p, red, 0.183 * j, 0.902 - 0.12 * i, 0, 0.074, 0.076, 0.027)
    }
  })
  add('Kiln', '石炉', 0.72, '卵石和陶土', '冶炼与制炭', (p) => {
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 10; j++) {
        const a = ((j + i * 0.5) * tau) / 10
        if (i < 2 && cos(a) > 0.76) continue
        const k = 0.361 - 0.035 * i
        cube(
          p,
          i % 2 ? 0x626374 : iron,
          k * sin(a),
          0.089 + 0.171 * i,
          k * cos(a),
          0.224,
          0.175,
          0.183,
        ).rotation.y = a
      }
    o(p, 0xff7a21, 0, 0.115, 0, 0.212, 0.094, 0.221, 12, shine)
  })
  add('Bridge', '便桥', 0.33, '木板与绳', '跨过积水', (p) => {
    for (let j = 0; j < 7; j++)
      cube(p, j % 2 ? cut : 0xb76a3a, 0, 0.092, 0.251 * j - 0.753, 1.07, 0.109, 0.232)
    for (let x of [-0.461, 0.461])
      for (let z of [-0.79, 0.79]) {
        stick(p, wood, [x, 0, z], [x, 0.319, z], 0.059)
        ring(p, cord, x, 0.236, z, 0.063, 0.017)
      }
  })
  add('Orchard', '果树', 2.45, '林缘', '首击落果，第三击倒树', (p) => {
    const t = part('Trunk')
    r(
      t,
      (k, a) => blend(0x532e2c, 0xb36532, 0.5 + 0.37 * cos(a * 6)),
      [
        [0, 0, 0],
        [0, 0.31, 0],
        [-0.046, 0.57, 0.035],
        [0.041, 0.82, 0.035],
      ],
      [0.096, 0.065, 0.061, 0.025],
      1,
      15,
    )
    const canopy = part('Canopy')
    const apples = part('Harvest')
    for (let i = 0; i < 8; i++) {
      const a = i * 2.4,
        w = i === 7 ? 0 : 0.224,
        x = w * cos(a),
        z = w * sin(a),
        y = i === 7 ? 0.994 : 0.687 + 0.167 * rnd()
      stick(t, wood, [0, 0.386, 0], [x, y, z], 0.03, 0.018)
      o(
        canopy,
        (x, y, z) => blend(i % 2 ? 0x30724e : 0x688233, 0xc0d74b, 0.34 + 0.33 * y),
        x,
        y,
        z,
        0.244,
        0.215,
        0.241,
        15,
      )
      if (i !== 7) fruit(apples, red, 1.884 * x, y - 0.204, 1.884 * z, 0.229)
    }
  })
  add('Vein', '矿脉', 0.82, '岩壁', '敲开取石与矿', (p) => {
    for (let j = 0; j < 5; j++)
      rock(p, 0x696579, 0.24 * cos(j * 2.4), 0.17, 0.24 * sin(j * 2.4), 0.28, 0.211 + j * 0.082, 0.233, 1)
    for (let i = -2; i < 3; i++)
      rock(p, i % 2 ? copper : iron, 0.131 * i, 0.336 + 0.093 * cos(i), 0.291, 0.08, 0.189, 0.096)
  })
  add('Fungi', '林下菌丛', 0.24, '潮湿树根', '采摘栗帽菇', (p) => {
    for (let i = -1; i < 2; i++) {
      const g = group(p, 'Caps', 0.299 * i, 0, -0.107 * i)
      g.scale.setScalar(1 - 0.388 * abs(i))
      mushroom(g, 0xbf6025, false)
    }
    foliage(p, 0, 0, 0, 8, pine, 0.332)
  })
  add('Clock', '守林钟', 1.82, '四季遗址', '点亮归路', (p) => {
    for (let x of [-0.381, 0.381]) {
      stick(p, wood, [x, 0, 0], [x, 1.191, 0], 0.047)
      rock(p, iron, x, 0.061, 0, 0.128, 0.112, 0.137, 1)
    }
    cube(p, wood, 0, 1.119, 0, 1.092, 0.076, 0.111)
    ring(p, copper, 0, 1.019, 0, 0.066, 0.014).rotation.x = 0
    loft(
      p,
      (x, y) => blend(0x8d4b27, 0xe3bc62, y),
      [
        [0.442, 0.266, 0.266],
        [0.53, 0.212, 0.212],
        [0.768, 0.146, 0.146],
        [0.938, 0.084, 0.084],
        [0.961, 0.021, 0.021],
      ],
      26,
      15,
    )
    ring(p, cut, 0, 0.442, 0, 0.268, 0.018)
    o(p, 0xffc340, 0, 0.406, 0, 0.046)
  })
  return spec
}
