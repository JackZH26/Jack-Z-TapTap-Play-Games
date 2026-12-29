import { knee, C } from './physics.js'

import { drawGroup } from './obstacle-art.js'

const INK = '#284b4e',
  WHITE = '#fff8e6'

const paths = new Map()

function shape(c, d, fill, stroke = INK, width = 1.5) {
  let p = paths.get(d)
  if (!p) {
    p = new Path2D(d)
    paths.set(d, p)
  }
  c.lineCap = 'round'
  c.lineJoin = 'round'
  if (fill) {
    c.fillStyle = fill
    c.fill(p)
  }
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = width
    c.stroke(p)
  }
}

function ellipse(c, x, y, rx, ry, fill, stroke = INK, width = 1.5) {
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

function line(c, points, color, width = 1.5) {
  c.beginPath()
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
  c.strokeStyle = color
  c.lineWidth = width
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.stroke()
}

export function feet(phase) {
  return [0, Math.PI].map((a) => ({
    x: 10 * Math.cos(phase + a) - 1,
    y: 22 + 10 * Math.sin(phase + a),
  }))
}

function wing(c, angle, far = !1) {
  c.save()
  c.translate(far ? -8 : -14, -21)
  c.rotate(angle)
  shape(c, 'M0 0 C-9 -7 -23 -8 -32 -2 L-27 4 L-30 5 L-22 10 L-24 12 C-12 17 0 12 6 4 Z', far ? '#b8ced0' : WHITE)
  shape(c, 'M-23 2 Q-12 10 0 6 M-19 7 Q-10 13 1 8', null, far ? '#8caeb2' : '#b8ced0', 1.6)
  c.restore()
}

function leg(c, foot, far) {
  const hip = {
      x: far ? -14 : -10,
      y: -4,
    },
    k = knee(hip, foot)
  line(
    c,
    [
      [hip.x, hip.y],
      [k.x, k.y],
      [foot.x, foot.y],
    ],
    INK,
    4.8,
  )
  line(
    c,
    [
      [hip.x, hip.y],
      [k.x, k.y],
      [foot.x, foot.y],
    ],
    far ? '#d9954d' : '#e99449',
    3,
  )
  c.save()
  c.translate(foot.x, foot.y)
  shape(c, 'M-2 -2 Q3 -3 8 0 L9 3 L-3 3 Z', '#f3bb51', INK, 1)
  c.restore()
}

export function drawRider(c, x, y, scale, rig, { dead = !1, preview = !1 } = {}) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  const phase = rig.pedal,
    flap = Math.sin(rig.wing)
  const angle = flap * (0.09 + 0.73 * rig.e) - 0.15 - 0.15 * rig.e
  const [near, far] = feet(phase)
  wing(c, 0.9 * angle + 0.13, !0)
  leg(c, far, !0)
  for (const wx of [-28, 28]) {
    ellipse(c, wx, 32, 22, 22, WHITE, INK, 3)
    ellipse(c, wx, 32, 18.6, 18.6, null, '#dfcb9c', 1.8)
    c.save()
    c.translate(wx, 32)
    c.rotate(1.65 * phase)
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3
      line(
        c,
        [
          [0, 0],
          [18 * Math.cos(a), 18 * Math.sin(a)],
        ],
        '#a7c3c2',
        0.75,
      )
    }
    c.restore()
    ellipse(c, wx, 32, 2, 2, INK, null)
  }
  shape(c, 'M-28 32 L-14 2 L-1 22 Z M-14 2 L19 2 L-1 22 M19 2 L28 32', null, INK, 5)
  shape(c, 'M-28 32 L-14 2 L-1 22 Z M-14 2 L19 2 L-1 22 M19 2 L28 32', null, '#d8604c', 3.2)
  shape(c, 'M-12 2 L-15 -7 M19 2 L17 -10 L25 -13 Q31 -13 30 -8', null, INK, 2.4)
  shape(c, 'M-24 -7 Q-16 -10 -7 -7 L-8 -4 L-23 -4 Z', '#735443', INK, 1.2)
  shape(c, 'M-28 30 L-1 17 Q7 21 0 28 L-28 34 Z', null, '#779696', 1)
  ellipse(c, -1, 22, 6, 6, '#ddc28a', INK, 1.3)
  line(
    c,
    [
      [near.x, near.y],
      [far.x, far.y],
    ],
    INK,
    2,
  )
  line(
    c,
    [
      [far.x - 4, far.y + 3],
      [far.x + 6, far.y + 3],
    ],
    INK,
    2,
  )
  shape(c, 'M-28 -17 L-44 -25 L-41 -18 L-47 -17 L-34 -10 Z', WHITE)
  shape(
    c,
    'M-34 -20 C-28 -36 -9 -36 -2 -25 C5 -24 1 -36 0 -43 C-3 -55 5 -60 12 -55 C21 -51 21 -42 14 -37 C12 -33 17 -20 9 -12 C0 -3 -25 -1 -34 -9 Q-40 -15 -34 -20 Z',
    WHITE,
  )
  shape(c, 'M-34 -10 Q-12 -2 5 -15 Q0 -5 -14 -3 Q-30 -2 -34 -10 Z', '#b8ced0', null)
  shape(c, 'M4 -55 L0 -63 L9 -57 M10 -57 L10 -64 L16 -56', WHITE, INK, 1)
  shape(c, 'M16 -48 L57 -46 Q46 -29 30 -31 Q20 -32 16 -41 Z', '#e99449', INK, 1.5)
  shape(c, 'M17 -49 L57 -46 L55 -42 L17 -44 Z', '#f3bb51', INK, 1.3)
  shape(c, 'M24 -39 Q37 -31 48 -39', null, '#ffd77f', 1.5)
  ellipse(c, 10, -47, 4.5, 5.3, '#fff', INK, 1)
  if (dead) {
    line(
      c,
      [
        [8, -49],
        [12, -45],
      ],
      INK,
      1.2,
    )
    line(
      c,
      [
        [12, -49],
        [8, -45],
      ],
      INK,
      1.2,
    )
  } else {
    ellipse(c, 11.5, -47, 1.8, 2.6, INK, null)
    ellipse(c, 12, -48, 0.65, 0.8, 'white', null)
  }
  rig.e > 0.6 && shape(c, 'M6 -53 L13 -52', null, INK, 1.4)
  leg(c, near, !1)
  line(
    c,
    [
      [near.x - 4, near.y + 3],
      [near.x + 7, near.y + 3],
    ],
    INK,
    1.7,
  )
  wing(c, angle, !1)
  if (rig.e > 0.5 && !dead) {
    c.globalAlpha = (preview ? 0.5 : 0.35) * rig.e
    shape(c, 'M-40 -5 Q-51 -2 -54 6 M-40 5 Q-48 8 -49 13', null, '#4e9096', 1.1)
  }
  c.restore()
}

export function drawWorld(
  c,
  width,
  height,
  layout,
  run,
  rig,
  backdrop,
  { status = 'running', deadAge = 0, reduce = !1, cover = !1 } = {},
) {
  const { s, left, top } = layout
  c.clearRect(0, 0, width, height)
  if (backdrop?.complete && backdrop.naturalWidth) {
    const z = Math.max(width / backdrop.naturalWidth, height / backdrop.naturalHeight)
    c.drawImage(
      backdrop,
      (width - backdrop.naturalWidth * z) / 2,
      (height - backdrop.naturalHeight * z) / 2,
      backdrop.naturalWidth * z,
      backdrop.naturalHeight * z,
    )
  } else {
    c.fillStyle = '#b9dfd7'
    c.fillRect(0, 0, width, height)
  }
  c.save()
  c.globalAlpha = 0.25
  const drift = (0.12 * run.distance) % (width + 180)
  for (let i = 0; i < 4; i++) {
    const x = (((i * width) / 3 - drift + width + 180) % (width + 180)) - 90
    ellipse(c, x, 60 + (i % 2) * 90, 42, 8, '#fff9e4', null)
  }
  c.restore()
  c.save()
  c.translate(left, top)
  c.scale(s, s)
  const viewLeft = -left / s,
    viewRight = (width - left) / s
  if ('ready' === status || cover) {
    drawRider(c, 183, 380 + (reduce ? 0 : 4 * Math.sin(1.6 * run.time)), 2.55 * C.riderScale, rig, {
      preview: !0,
    })
  } else {
    c.globalAlpha = 0.75
    shape(c, 'M0 72 Q49 64 98 72 T196 72 T294 72 T392 72', null, '#eff6df', 4)
    c.globalAlpha = 1
    for (const g of run.gates) {
      g.x < 400 && drawGroup(c, g, reduce ? 0 : run.time)
    }
    const wave = 0.035 * run.distance
    c.fillStyle = 'rgba(63,143,147,.58)'
    c.fillRect(viewLeft, 648, width / s, Math.max(0, (height - top) / s - 648))
    c.beginPath()
    for (let x = viewLeft; x <= viewRight + 5; x += 5) {
      const y = 648 + 2 * Math.sin(0.06 * x + wave)
      x === viewLeft ? c.moveTo(x, y) : c.lineTo(x, y)
    }
    c.strokeStyle = '#f5f0ce'
    c.lineWidth = 3
    c.stroke()
    const fall = 'dead' !== status || reduce ? 0 : Math.min(20, 28 * deadAge)
    drawRider(c, 108, run.y + fall, C.riderScale, rig, {
      dead: 'dead' === status,
    })
    if ('dead' === status && run.hit) {
      c.save()
      c.translate(run.hit.x, run.hit.y)
      c.strokeStyle = '#e25f43'
      c.lineWidth = 2
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4
        line(
          c,
          [
            [5 * Math.cos(a), 5 * Math.sin(a)],
            [11 * Math.cos(a), 11 * Math.sin(a)],
          ],
          '#d65c44',
          2,
        )
      }
      c.restore()
    }
  }
  c.restore()
}
