import { CATALOG } from './obstacles.js'

const defs = new Map(CATALOG.map((d) => [d.id, d]))

const INK = '#284b4e',
  CREAM = '#fff3d4',
  TEAL = '#639c98',
  GLASS = '#b6dfd9',
  RED = '#d66b50',
  GOLD = '#e5b454'

function line(c, pts, color = INK, width = 1.2) {
  c.beginPath()
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

function poly(c, pts, fill, stroke = INK, width = 1.2) {
  c.beginPath()
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
  c.closePath()
  if (fill) {
    c.fillStyle = fill
    c.fill()
  }
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = width
    c.stroke()
  }
}

function oval(c, x, y, rx, ry, fill, stroke = INK, width = 1.2) {
  c.beginPath()
  c.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI)
  if (fill) {
    c.fillStyle = fill
    c.fill()
  }
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = width
    c.stroke()
  }
}

function rect(c, x, y, w, h, fill, stroke = INK) {
  poly(
    c,
    [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ],
    fill,
    stroke,
  )
}

function windows(c, x, y, count, step = 10, w = 6, h = 9) {
  for (let i = 0; i < count; i++) {
    rect(c, x + i * step, y, w, h, GLASS)
  }
}

function flag(c, x, y, time) {
  line(
    c,
    [
      [x, y],
      [x, y + 16],
    ],
    INK,
    0.7,
  )
  poly(
    c,
    [
      [x, y],
      [x + 12, y + 2 + Math.sin(2 * time)],
      [x, y + 6],
    ],
    RED,
    null,
  )
}

function prop(c, x, y, time, vertical = !0) {
  c.save()
  c.translate(x, y)
  c.globalAlpha = 0.35
  oval(c, 0, 0, vertical ? 2 : 10, vertical ? 13 : 2, CREAM, null)
  const s = 0.35 + 0.65 * Math.abs(Math.cos(23 * time))
  line(
    c,
    vertical
      ? [
          [0, -12 * s],
          [0, 12 * s],
        ]
      : [
          [-10 * s, 0],
          [10 * s, 0],
        ],
    INK,
    1.5,
  )
  c.restore()
}

function stripes(c, def, color = CREAM) {
  c.save()
  const shape = def.parts[0]
  poly(c, shape.points, null, null)
  c.clip()
  for (const x of [22, 45, 68]) {
    c.fillStyle = color
    c.fillRect(x, 0, 9, 75)
  }
  c.restore()
}

export function drawObstacle(c, u, time = 0) {
  const def = defs.get(u.type)
  c.save()
  c.translate(u.x, u.y)
  c.scale(u.w / 100, u.h / 100)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  for (const part of def.parts) {
    poly(c, part.points, part.color)
  }
  switch (u.type) {
    case 'buoy':
      rect(c, 43, 39, 14, 13, RED)
      oval(c, 50, 29, 4, 3, GOLD)
      line(
        c,
        [
          [29, 80],
          [71, 80],
        ],
        CREAM,
        3,
      )
      line(
        c,
        [
          [34, 86],
          [65, 86],
        ],
        '#ee9d78',
        1,
      )
      break

    case 'beacon':
      windows(c, 40, 12, 2, 12, 8, 8)
      line(
        c,
        [
          [26, 85],
          [73, 85],
        ],
        TEAL,
        2,
      )
      for (const y of [29, 39, 72]) {
        line(
          c,
          [
            [48, y],
            [53, y],
          ],
          INK,
          1,
        )
      }
      oval(c, 50, 15, 3, 3, CREAM, null)
      break

    case 'lighthouse':
      windows(c, 38, 12, 3, 9, 6, 6)
      rect(c, 46, 71, 9, 17, TEAL)
      rect(c, 47, 27, 7, 6, GLASS)
      rect(c, 46, 59, 8, 6, GLASS)
      line(
        c,
        [
          [25, 23],
          [75, 23],
        ],
        INK,
        1,
      )
      line(
        c,
        [
          [14, 91],
          [29, 86],
          [42, 92],
          [60, 87],
          [84, 93],
        ],
        '#bbc3a1',
        1.2,
      )
      flag(c, 52, -9, time)
      break

    case 'sailboat':
      line(
        c,
        [
          [43, 18],
          [13, 72],
          [43, 72],
        ],
        '#d7b880',
        0.7,
      )
      line(
        c,
        [
          [57, 37],
          [83, 74],
        ],
        CREAM,
        1.2,
      )
      line(
        c,
        [
          [20, 91],
          [83, 91],
        ],
        CREAM,
        2,
      )
      flag(c, 49, 0, time)
      for (const x of [32, 49, 66]) {
        oval(c, x, 93, 2, 1.5, INK, null)
      }
      break

    case 'trawler':
      windows(c, 25, 49, 3, 10, 7, 13)
      line(
        c,
        [
          [9, 80],
          [92, 80],
        ],
        CREAM,
        3,
      )
      line(
        c,
        [
          [74, 16],
          [91, 39],
          [91, 65],
        ],
        INK,
        0.65,
      )
      poly(
        c,
        [
          [84, 63],
          [98, 63],
          [93, 75],
          [86, 73],
        ],
        '#c8bd8f',
        INK,
        0.6,
      )
      oval(c, 28, 80, 5, 7, RED)
      oval(c, 28, 80, 2, 3, CREAM, null)
      flag(c, 73, 0, time)
      break

    case 'ferry':
      windows(c, 25, 30, 4, 11, 8, 9)
      windows(c, 19, 51, 6, 10, 7, 13)
      line(
        c,
        [
          [9, 82],
          [94, 82],
        ],
        RED,
        3,
      )
      line(
        c,
        [
          [18, 89],
          [85, 89],
        ],
        TEAL,
        1.2,
      )
      for (const x of [26, 46, 66]) {
        oval(c, x, 89, 2, 3, GLASS)
      }
      flag(c, 33, 6, time)
      break

    case 'cargo_ship':
      windows(c, 8, 32, 3, 5, 3, 7)
      windows(c, 8, 47, 2, 8, 4, 6)
      for (const [a, b, y1, y2] of [
        [33, 54, 44, 71],
        [61, 82, 48, 71],
        [41, 63, 21, 37],
      ]) {
        for (let x = a; x < b; x += 5) {
          line(
            c,
            [
              [x, y1],
              [x, y2],
            ],
            '#fff3d480',
            0.7,
          )
        }
      }
      line(
        c,
        [
          [8, 83],
          [92, 83],
        ],
        CREAM,
        2,
      )
      line(
        c,
        [
          [77, 88],
          [86, 88],
        ],
        GOLD,
        1.7,
      )
      break

    case 'palm_island':
      for (const [a, b] of [
        [
          [57, 23],
          [23, 27],
        ],
        [
          [60, 24],
          [87, 22],
        ],
        [
          [58, 22],
          [60, 5],
        ],
        [
          [60, 28],
          [80, 35],
        ],
      ]) {
        line(c, [a, b], '#b7cc8c', 0.7)
      }
      for (let y = 35; y < 82; y += 9) {
        const x = 56 - 0.19 * (y - 24)
        line(
          c,
          [
            [x - 3, y],
            [x + 3, y + 1],
          ],
          '#e3bb7b',
          0.7,
        )
      }
      oval(c, 55, 27, 3, 2.4, '#805a3d')
      oval(c, 61, 27, 3, 2.5, '#805a3d')
      line(
        c,
        [
          [19, 95],
          [38, 92],
          [67, 93],
        ],
        CREAM,
        1,
      )
      oval(c, 75, 94, 6, 1.6, TEAL, null)
      break

    case 'sea_stack':
      poly(
        c,
        [
          [42, 8],
          [34, 32],
          [46, 49],
          [36, 78],
          [44, 96],
          [74, 96],
          [66, 71],
          [72, 46],
          [59, 29],
          [66, 7],
        ],
        '#bac1a4',
        null,
      )
      line(
        c,
        [
          [31, 40],
          [54, 43],
          [75, 39],
        ],
        '#617c76',
        1,
      )
      line(
        c,
        [
          [23, 72],
          [41, 69],
          [70, 74],
          [85, 69],
        ],
        '#617c76',
        1,
      )
      poly(
        c,
        [
          [28, 17],
          [40, 4],
          [69, 1],
          [77, 10],
          [56, 13],
        ],
        TEAL,
        null,
      )
      line(
        c,
        [
          [10, 95],
          [30, 91],
        ],
        CREAM,
        1,
      )
      break

    case 'pier_crane':
      for (let y = 26; y < 75; y += 10) {
        line(
          c,
          [
            [33, y],
            [40, y + 8],
          ],
          '#a8864c',
          0.8,
        )
      }
      line(
        c,
        [
          [84, 6],
          [84, 53],
        ],
        INK,
        0.65,
      )
      line(
        c,
        [
          [34, 22],
          [34, 4],
          [84, 3],
        ],
        INK,
        0.65,
      )
      rect(c, 26, 54, 18, 8, GLASS)
      line(
        c,
        [
          [77, 58],
          [88, 58],
        ],
        CREAM,
        1,
      )
      for (const x of [78, 83, 88]) {
        line(
          c,
          [
            [x, 61],
            [x, 71],
          ],
          '#f3c398',
          0.7,
        )
      }
      line(
        c,
        [
          [4, 83],
          [96, 83],
        ],
        CREAM,
        0.7,
      )
      break

    case 'balloon':
      stripes(c, def)
      oval(c, 50, 33, 45, 32, null)
      line(
        c,
        [
          [36, 72],
          [39, 87],
        ],
        INK,
        0.7,
      )
      line(
        c,
        [
          [64, 72],
          [61, 87],
        ],
        INK,
        0.7,
      )
      for (const x of [43, 50, 57]) {
        line(
          c,
          [
            [x, 89],
            [x, 98],
          ],
          '#e0b478',
          0.6,
        )
      }
      line(
        c,
        [
          [38, 92],
          [62, 92],
        ],
        '#e0b478',
        0.6,
      )
      break

    case 'helicopter':
      poly(
        c,
        [
          [72, 29],
          [87, 39],
          [90, 51],
          [71, 51],
        ],
        GLASS,
      )
      rect(c, 56, 38, 10, 17, GLASS)
      line(
        c,
        [
          [57, 77],
          [54, 87],
          [88, 87],
          [94, 82],
        ],
        INK,
        2,
      )
      line(
        c,
        [
          [78, 76],
          [82, 86],
        ],
        INK,
        1.4,
      )
      rect(c, 59, 61, 11, 5, CREAM, null)
      line(
        c,
        [
          [20, 9],
          [97, 9],
        ],
        CREAM,
        0.8,
      )
      prop(c, 8, 43, time)
      oval(c, 94, 59, 2, 3, RED, null)
      break

    case 'airship':
      c.save()
      poly(c, def.parts[0].points, null, null)
      c.clip()
      rect(c, 10, 48, 88, 8, GOLD, null)
      line(
        c,
        [
          [19, 24],
          [90, 24],
        ],
        '#e4c9a0',
        0.8,
      )
      line(
        c,
        [
          [22, 59],
          [86, 59],
        ],
        '#e4c9a0',
        0.8,
      )
      c.restore()
      windows(c, 50, 76, 3, 6, 4, 7)
      line(
        c,
        [
          [27, 17],
          [27, 64],
        ],
        '#dfc49b',
        0.7,
      )
      line(
        c,
        [
          [81, 17],
          [81, 63],
        ],
        '#dfc49b',
        0.7,
      )
      prop(c, 44, 79, time)
      break

    case 'seaplane':
      poly(
        c,
        [
          [64, 39],
          [76, 40],
          [83, 47],
          [62, 47],
        ],
        GLASS,
      )
      line(
        c,
        [
          [45, 61],
          [41, 85],
          [70, 85],
          [74, 62],
        ],
        INK,
        1,
      )
      line(
        c,
        [
          [40, 31],
          [55, 22],
        ],
        CREAM,
        2,
      )
      line(
        c,
        [
          [61, 66],
          [70, 70],
        ],
        CREAM,
        2,
      )
      prop(c, 96, 51, time)
      line(
        c,
        [
          [31, 91],
          [74, 91],
        ],
        CREAM,
        1,
      )
      break

    case 'biplane':
      oval(c, 63, 45, 8, 6, GLASS)
      line(
        c,
        [
          [33, 30],
          [71, 63],
          [71, 30],
          [34, 64],
        ],
        '#c6a57a',
        0.7,
      )
      oval(c, 48, 92, 6, 7, INK)
      oval(c, 48, 92, 2, 3, CREAM, null)
      line(
        c,
        [
          [45, 79],
          [48, 89],
        ],
        INK,
        1.4,
      )
      line(
        c,
        [
          [31, 20],
          [80, 21],
        ],
        CREAM,
        2,
      )
      prop(c, 96, 54, time)
      break

    case 'glider':
      oval(c, 76, 49, 9, 5, GLASS)
      line(
        c,
        [
          [49, 26],
          [55, 18],
        ],
        CREAM,
        3,
      )
      line(
        c,
        [
          [53, 80],
          [61, 84],
        ],
        CREAM,
        3,
      )
      line(
        c,
        [
          [17, 52],
          [54, 52],
        ],
        GOLD,
        1.7,
      )
      break

    case 'autogyro':
      oval(c, 62, 58, 10, 7, GLASS)
      line(
        c,
        [
          [20, 12],
          [83, 12],
        ],
        CREAM,
        0.6,
      )
      line(
        c,
        [
          [42, 80],
          [42, 86],
          [72, 86],
          [68, 79],
        ],
        INK,
        1.5,
      )
      prop(c, 28, 63, time)
      oval(c, 42, 91, 2, 3, CREAM, null)
      oval(c, 72, 91, 2, 3, CREAM, null)
      break

    case 'cargo_drone':
      line(
        c,
        [
          [18, 20],
          [18, 30],
          [82, 30],
          [82, 20],
        ],
        INK,
        1.6,
      )
      for (const x of [18, 82]) {
        prop(c, x, 17, time, !1)
        oval(c, x, 18, 2, 3, RED, null)
      }
      line(
        c,
        [
          [36, 43],
          [35, 64],
          [65, 64],
          [64, 43],
        ],
        INK,
        0.8,
      )
      rect(c, 46, 66, 8, 30, CREAM, null)
      oval(c, 50, 35, 4, 5, GLASS)
      rect(c, 34, 70, 7, 7, RED, null)
      break

    case 'paramotor':
      for (const x of [15, 30, 70, 85]) {
        line(
          c,
          [
            [x, x < 30 || x > 70 ? 25 : 18],
            [45, 67],
          ],
          INK,
          0.45,
        )
      }
      line(
        c,
        [
          [28, 7],
          [72, 7],
        ],
        CREAM,
        3,
      )
      oval(c, 63, 76, 11, 12, GLASS, INK, 0.8)
      prop(c, 63, 76, time)
      line(
        c,
        [
          [44, 75],
          [34, 68],
          [32, 56],
        ],
        INK,
        1.6,
      )
      break

    case 'weather_balloon':
      line(
        c,
        [
          [50, 62],
          [50, 88],
        ],
        INK,
        0.65,
      )
      oval(c, 37, 18, 8, 7, '#fffdf1', null)
      rect(c, 44, 91, 12, 5, GLASS)
      line(
        c,
        [
          [46, 100],
          [42, 105],
        ],
        INK,
        0.65,
      )
  }
  c.restore()
  if ('water' === u.kind) {
    c.save()
    c.globalAlpha = 0.7
    line(
      c,
      [
        [u.x - 5, u.y + u.h],
        [u.x + 0.22 * u.w, u.y + u.h + 1],
      ],
      '#fff9df',
      1.5,
    )
    line(
      c,
      [
        [u.x + 0.72 * u.w, u.y + u.h + 2],
        [u.x + u.w + 6, u.y + u.h + 1],
      ],
      '#fff9df',
      1.5,
    )
    c.restore()
  }
}

export function drawGroup(c, gate, time = 0) {
  c.save()
  c.translate(gate.x, 0)
  for (const u of gate.units) {
    drawObstacle(c, u, time)
  }
  c.restore()
}
