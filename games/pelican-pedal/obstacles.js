const p = (color, points) => ({
  color,
  points,
})

const box = (color, l, t, r, b) =>
  p(color, [
    [l, t],
    [r, t],
    [r, b],
    [l, b],
  ])

const oval = (color, x, y, rx, ry) =>
  p(
    color,
    Array.from(
      {
        length: 16,
      },
      (_, i) => {
        const a = (i * Math.PI) / 8
        return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]
      },
    ),
  )

const cream = '#fff3d4',
  red = '#d66b50',
  teal = '#639c98',
  gold = '#e5b454',
  wood = '#b48455',
  dark = '#41686b'

const unit = (id, name, kind, w, h, parts) => ({
  id,
  name,
  kind,
  w,
  h,
  parts,
})

export const WATER = Object.freeze([
  unit('buoy', '导航浮标', 'water', 64, 84, [
    p(red, [
      [18, 76],
      [35, 59],
      [65, 59],
      [82, 76],
      [72, 94],
      [28, 94],
    ]),
    box(cream, 43, 24, 57, 68),
    p(red, [
      [50, 2],
      [63, 25],
      [37, 25],
    ]),
  ]),
  unit('beacon', '浮式灯标', 'water', 72, 170, [
    p(teal, [
      [8, 89],
      [92, 89],
      [81, 98],
      [20, 98],
    ]),
    p(cream, [
      [25, 88],
      [38, 22],
      [62, 22],
      [75, 88],
    ]),
    box(red, 31, 53, 69, 65),
    box(gold, 35, 10, 65, 23),
    p(red, [
      [27, 11],
      [50, 0],
      [73, 11],
    ]),
  ]),
  unit('lighthouse', '礁石灯塔', 'water', 108, 270, [
    p(dark, [
      [0, 100],
      [8, 87],
      [33, 81],
      [61, 83],
      [88, 88],
      [100, 100],
    ]),
    p(cream, [
      [29, 89],
      [38, 19],
      [62, 19],
      [71, 89],
    ]),
    p(red, [
      [33, 53],
      [36, 39],
      [64, 39],
      [67, 53],
    ]),
    box(teal, 31, 10, 69, 21),
    p(red, [
      [27, 10],
      [50, 0],
      [73, 10],
    ]),
  ]),
  unit('sailboat', '单桅帆船', 'water', 138, 204, [
    p(red, [
      [2, 86],
      [96, 86],
      [82, 98],
      [22, 98],
    ]),
    box(wood, 47, 3, 50, 87),
    p(cream, [
      [43, 6],
      [43, 79],
      [4, 79],
    ]),
    p(gold, [
      [54, 20],
      [92, 79],
      [54, 79],
    ]),
  ]),
  unit('trawler', '海港渔船', 'water', 154, 137, [
    p(teal, [
      [0, 72],
      [100, 72],
      [89, 94],
      [16, 98],
      [8, 90],
    ]),
    box(cream, 20, 44, 58, 72),
    box(red, 17, 40, 63, 47),
    box(wood, 71, 5, 75, 73),
    p(wood, [
      [73, 12],
      [96, 38],
      [93, 41],
      [72, 19],
    ]),
  ]),
  unit('ferry', '双层渡轮', 'water', 185, 142, [
    p(cream, [
      [0, 73],
      [99, 73],
      [90, 97],
      [14, 97],
    ]),
    box(teal, 12, 45, 85, 74),
    p(cream, [
      [21, 24],
      [70, 24],
      [80, 45],
      [17, 45],
    ]),
    box(red, 57, 9, 67, 25),
  ]),
  unit('cargo_ship', '集装箱货轮', 'water', 215, 152, [
    p(dark, [
      [0, 75],
      [100, 75],
      [88, 98],
      [12, 98],
    ]),
    box(cream, 5, 27, 26, 75),
    box(red, 10, 16, 18, 27),
    box(teal, 30, 41, 55, 74),
    box(red, 58, 45, 84, 74),
    box(gold, 38, 18, 64, 40),
  ]),
  unit('palm_island', '椰树小岛', 'water', 162, 286, [
    p(gold, [
      [0, 99],
      [14, 89],
      [39, 84],
      [68, 86],
      [88, 92],
      [100, 99],
    ]),
    p(wood, [
      [37, 88],
      [45, 58],
      [55, 22],
      [61, 22],
      [53, 61],
      [48, 88],
    ]),
    p(teal, [
      [59, 23],
      [45, 15],
      [32, 17],
      [20, 24],
      [12, 36],
      [22, 29],
      [21, 34],
      [33, 25],
      [33, 30],
      [46, 23],
      [58, 27],
    ]),
    p(teal, [
      [58, 24],
      [67, 13],
      [82, 14],
      [94, 23],
      [99, 34],
      [88, 26],
      [90, 31],
      [78, 23],
      [79, 28],
      [67, 22],
      [61, 28],
    ]),
    p(teal, [
      [58, 24],
      [51, 12],
      [53, 3],
      [61, 0],
      [68, 5],
      [65, 4],
      [59, 9],
      [60, 23],
    ]),
    p(teal, [
      [59, 25],
      [73, 27],
      [82, 36],
      [85, 47],
      [77, 38],
      [78, 42],
      [69, 33],
      [57, 28],
    ]),
  ]),
  unit('sea_stack', '海蚀岩柱', 'water', 112, 239, [
    p('#8a9e91', [
      [3, 99],
      [15, 75],
      [20, 47],
      [28, 37],
      [24, 17],
      [41, 4],
      [69, 0],
      [82, 15],
      [78, 40],
      [88, 57],
      [89, 80],
      [100, 99],
    ]),
  ]),
  unit('pier_crane', '栈桥吊机', 'water', 164, 304, [
    box(wood, 12, 86, 22, 100),
    box(wood, 77, 86, 87, 100),
    box(wood, 2, 81, 98, 88),
    box(gold, 32, 19, 41, 81),
    p(gold, [
      [18, 17],
      [85, 0],
      [88, 5],
      [20, 24],
    ]),
    box(gold, 21, 64, 53, 80),
    box(teal, 22, 51, 49, 65),
    box(red, 73, 54, 92, 75),
  ]),
])

export const AIR = Object.freeze([
  unit('balloon', '热气球', 'air', 104, 156, [
    oval(red, 50, 33, 45, 32),
    p(gold, [
      [20, 48],
      [80, 48],
      [62, 73],
      [38, 73],
    ]),
    p(wood, [
      [36, 87],
      [64, 87],
      [61, 100],
      [39, 100],
    ]),
  ]),
  unit('helicopter', '海岸直升机', 'air', 178, 83, [
    p(teal, [
      [5, 48],
      [44, 45],
      [52, 30],
      [74, 24],
      [93, 40],
      [96, 61],
      [84, 75],
      [52, 75],
      [43, 61],
      [7, 58],
    ]),
    box(dark, 60, 10, 64, 30),
    box(dark, 18, 7, 98, 11),
    p(red, [
      [5, 23],
      [12, 24],
      [16, 52],
      [4, 52],
    ]),
  ]),
  unit('airship', '观光飞空艇', 'air', 202, 100, [
    oval(cream, 55, 40, 43, 33),
    p(red, [
      [16, 39],
      [0, 13],
      [0, 66],
    ]),
    p(teal, [
      [46, 73],
      [72, 73],
      [68, 90],
      [49, 90],
    ]),
  ]),
  unit('seaplane', '水上飞机', 'air', 171, 101, [
    p(cream, [
      [7, 42],
      [73, 35],
      [95, 48],
      [89, 61],
      [17, 60],
    ]),
    p(red, [
      [20, 47],
      [56, 12],
      [70, 12],
      [55, 48],
    ]),
    p(teal, [
      [46, 52],
      [75, 75],
      [57, 78],
      [28, 56],
    ]),
    p(red, [
      [7, 44],
      [2, 16],
      [14, 17],
      [25, 45],
    ]),
    p(teal, [
      [26, 85],
      [84, 85],
      [78, 95],
      [31, 95],
    ]),
  ]),
  unit('biplane', '复古双翼机', 'air', 151, 92, [
    p(gold, [
      [3, 47],
      [78, 41],
      [95, 50],
      [92, 68],
      [18, 68],
    ]),
    p(red, [
      [27, 15],
      [89, 17],
      [77, 30],
      [21, 28],
    ]),
    p(red, [
      [23, 65],
      [89, 65],
      [75, 80],
      [14, 78],
    ]),
    p(teal, [
      [10, 48],
      [0, 18],
      [14, 18],
      [29, 48],
    ]),
    box(wood, 32, 28, 35, 65),
    box(wood, 72, 28, 75, 65),
  ]),
  unit('glider', '海风滑翔机', 'air', 192, 79, [
    p(cream, [
      [3, 46],
      [85, 43],
      [99, 55],
      [85, 63],
      [12, 59],
    ]),
    p(teal, [
      [25, 47],
      [58, 0],
      [67, 0],
      [52, 49],
    ]),
    p(teal, [
      [39, 56],
      [77, 94],
      [60, 100],
      [27, 58],
    ]),
    p(red, [
      [10, 47],
      [0, 22],
      [9, 22],
      [27, 48],
    ]),
  ]),
  unit('autogyro', '自旋翼机', 'air', 130, 107, [
    p(red, [
      [33, 57],
      [60, 52],
      [79, 67],
      [74, 79],
      [39, 79],
    ]),
    box(wood, 44, 14, 48, 57),
    box(dark, 3, 10, 98, 14),
    p(teal, [
      [14, 63],
      [44, 66],
      [42, 72],
      [12, 71],
    ]),
    p(teal, [
      [11, 42],
      [18, 42],
      [24, 65],
      [10, 65],
    ]),
    oval(dark, 42, 91, 7, 8),
    oval(dark, 72, 91, 7, 8),
  ]),
  unit('cargo_drone', '货运无人机', 'air', 123, 99, [
    box(teal, 32, 25, 68, 43),
    box(dark, 12, 28, 88, 32),
    box(dark, 1, 15, 35, 19),
    box(dark, 65, 15, 99, 19),
    box(gold, 30, 64, 70, 98),
  ]),
  unit('paramotor', '动力滑翔伞', 'air', 130, 150, [
    p(teal, [
      [0, 24],
      [8, 10],
      [27, 1],
      [73, 1],
      [92, 10],
      [100, 24],
      [89, 31],
      [73, 18],
      [27, 18],
      [11, 31],
    ]),
    oval(dark, 63, 76, 15, 16),
    box(red, 40, 70, 52, 87),
    oval(cream, 45, 65, 6, 5),
    p(wood, [
      [40, 84],
      [53, 84],
      [60, 94],
      [55, 98],
      [47, 92],
      [36, 92],
    ]),
  ]),
  unit('weather_balloon', '气象探空气球', 'air', 83, 147, [
    oval(cream, 50, 27, 42, 27),
    p(gold, [
      [29, 47],
      [71, 47],
      [53, 62],
      [47, 62],
    ]),
    box(teal, 39, 88, 61, 99),
  ]),
])

export const CATALOG = Object.freeze([...WATER, ...AIR])

export const COURSES = Object.freeze([
  {
    name: '启航港湾',
    sea: [1, 4, 5, 3, 0],
    scale: 0.88,
    space: 215,
    gap: 18,
  },
  {
    name: '椰岛爬升',
    sea: [2, 8, 7, 9, 6],
    scale: 1.04,
    space: 235,
    gap: 8,
  },
  {
    name: '船队低航',
    sea: [5, 0, 3, 1, 4],
    scale: 0.92,
    space: 205,
    gap: 0,
  },
  {
    name: '灯塔巡游',
    sea: [8, 9, 6, 7, 2],
    scale: 1.08,
    space: 225,
    gap: 6,
  },
  {
    name: '空港交错',
    sea: [0, 7, 4, 2, 6],
    scale: 1,
    space: 200,
    gap: 0,
  },
  {
    name: '远海舒展',
    sea: [1, 8, 3, 9, 5],
    scale: 0.94,
    space: 255,
    gap: 24,
  },
])

export function createUnit(def, x, y, scale = 1) {
  const w = def.w * scale,
    h = def.h * scale
  const parts = def.parts.map((part) => {
    const points = part.points.map(([px, py]) => [(px * w) / 100, (py * h) / 100])
    return {
      points,
      l: Math.min(...points.map((v) => v[0])),
      r: Math.max(...points.map((v) => v[0])),
      t: Math.min(...points.map((v) => v[1])),
      b: Math.max(...points.map((v) => v[1])),
    }
  })
  return {
    type: def.id,
    name: def.name,
    kind: def.kind,
    x,
    y,
    w,
    h,
    parts,
  }
}

export function createGate(index, x, random, difficulty, recovery = !1) {
  const course = COURSES[Math.floor(index / 5) % COURSES.length]
  const water = WATER[course.sea[index % 5]],
    air = AIR[(3 * index + Math.floor(index / 10)) % 10]
  let scale = course.scale * (0.94 + 0.12 * random())
  const gap = difficulty.gap + course.gap + (index % 5 === 4 ? 24 : 0) + (recovery ? 32 : 0)
  const airScale = 0.72 + 0.25 * random()
  scale = Math.min(scale, (566 - air.h * airScale - 180) / water.h)
  const waterTop = 648 - water.h * scale
  const airBottom = Math.max(82 + air.h * airScale, waterTop - gap)
  const waterW = water.w * scale,
    airW = air.w * airScale
  const width = Math.max(waterW, airW) + 12
  const units = [
    createUnit(water, (width - waterW) / 2, waterTop, scale),
    createUnit(air, (width - airW) / 2, airBottom - air.h * airScale, airScale),
  ]
  return {
    id: index,
    x,
    width,
    center: (waterTop + airBottom) / 2,
    gap: waterTop - airBottom,
    space: course.space + (recovery ? 65 : 0),
    course: course.name,
    units,
    scored: !1,
  }
}
