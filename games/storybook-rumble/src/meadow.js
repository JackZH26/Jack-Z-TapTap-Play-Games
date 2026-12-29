import { T, mesh } from './shapes.js'

import { random, tau } from './sim.js'

const palettes = {
  spring: ['#ace07d', '#f6dfaa', '#f8f8aa', '#48bec4', '#ffb5d0'],
  summer: ['#65bc7e', '#c9df88', '#d1fa87', '#27b6ba', '#ffe990'],
  autumn: ['#f0ae56', '#f8d596', '#ffdd70', '#67adb9', '#df523b'],
  winter: ['#c1deed', '#edfaff', '#ffffff', '#579ac9', '#95beda'],
  desert: ['#f6b46f', '#ffdc93', '#ffe1ac', '#19bbbc', '#c96c58'],
}

export function meadow(parent, world, low) {
  const { id, rows } = world,
    desert = 'desert' === id,
    snow = 'winter' === id
  const [base, path, light, water, petal] = palettes[id]
  const c = document.createElement('canvas'),
    size = (c.width = c.height = low ? 1024 : 1536)
  const p = c.getContext('2d'),
    rng = random(351 + id.length)
  const cell = (x, z) => rows[Math.round(z / 2) + 11]?.[Math.round(x / 2) + 11]
  const dot = (x, y, w, h, color, a = 0) => {
    p.beginPath()
    p.ellipse(x, y, w, h, a, 0, tau)
    p.fillStyle = color
    p.fill()
  }
  const line = (curve, w, c) => {
    p.lineWidth = w
    p.strokeStyle = c
    p.stroke(curve)
  }
  p.scale(size / 48, size / 48)
  p.translate(24, 24)
  p.lineJoin = p.lineCap = 'round'
  p.fillStyle = base
  p.fillRect(-24, -24, 48, 48)
  for (let i = 0; i < 830; i++) {
    dot(
      48 * rng() - 24,
      48 * rng() - 24,
      0.4 + 2 * rng(),
      0.2 + 1.1 * rng(),
      i % 3 ? light + '25' : '#3768770d',
      3 * rng(),
    )
  }
  const lanes = new Path2D()
  for (const [x, y] of [...world.well, ...world.spawn]) {
    lanes.moveTo(0, 0)
    lanes.bezierCurveTo(0.54 * x + 0.19 * y, 0.54 * y - 0.19 * x, 0.62 * x - 0.16 * y, 0.62 * y + 0.16 * x, x, y)
  }
  for (const [w, alpha] of [
    [5.1, '27'],
    [4.66, '38'],
    [4.1, '56'],
    [3.5, '77'],
  ]) {
    line(lanes, w, path + alpha)
  }
  for (let i = 0; i < 4300; i++) {
    const x = 48 * rng() - 24,
      y = 48 * rng() - 24
    const a = 1.1 * rng() - 0.55,
      r = 0.033 + 0.115 * rng()
    dot(x, y, 1.32 * r, 0.51 * r, i % 4 ? light + '73' : '#573a522b', a)
    i % 9 === 1 && dot(x + 0.15, y + 0.09, 0.85 * r, 0.44 * r, light + '98', a)
    if (i % 14 === 3 && !desert && !snow) {
      for (let j = -1; j <= 1; j++) {
        dot(x + 0.06 * j, y, 0.037, 0.114, '#357b503f', 0.6 * j)
      }
    }
    if (i % 17 === 0) {
      if (snow || desert) {
        dot(x, y, 1.82 * r, 0.042, light + 'bf', a)
      } else {
        const f = i % 3 ? petal : '#fffde7'
        for (let j = 0; j < 5; j++) {
          dot(x + 0.09 * Math.cos((j * tau) / 5), y + 0.09 * Math.sin((j * tau) / 5), 0.069, 0.075, f)
        }
        dot(x, y, 0.049, 0.049, '#edaa32')
      }
    }
  }
  if (desert) {
    const road = new Path2D()
    road.moveTo(-0.1, -25)
    road.bezierCurveTo(3, -13, -3.3, -9, 0, 0)
    road.bezierCurveTo(3.3, 9, -3, 13, 0.1, 25)
    for (const [w, col] of [
      [6.2, '#cc866344'],
      [5.55, '#be9283'],
      [5.21, '#827075'],
      [4.84, '#eed4a9'],
      [4.61, '#978180'],
      [3.91, '#957d7d'],
      [2.87, '#9e837c'],
    ]) {
      line(road, w, col)
    }
    p.setLineDash([1.24, 1.05])
    line(road, 0.136, '#ffe8b8')
    p.setLineDash([])
    for (let i = 0; i < 1700; i++) {
      dot(8 * rng() - 4, 46 * rng() - 23, 0.022, 0.06 * rng(), i % 3 ? '#4c42562b' : '#ffddba44')
    }
  }
  const boundary = new Path2D(),
    pond = new Path2D()
  for (let j = 0; j < 23; j++) {
    for (let i = 0; i < 23; i++) {
      const k = rows[j][i],
        x = 2 * i - 22,
        z = 2 * j - 22
      ;('~' !== k && '=' !== k && '|' !== k) || pond.roundRect(x - 1.05, z - 1.05, 2.1, 2.1, 0.22)
      if ('X' !== k) {
        for (const [a, b] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const beside = rows[j + b]?.[i + a]
          if (!beside || 'X' === beside) {
            boundary.moveTo(x + a + b, z + b - a)
            boundary.lineTo(x + a - b, z + b + a)
          }
        }
      }
    }
  }
  for (const [w, col] of [
    [0.94, '#48685427'],
    [0.59, '#fff3c6'],
    [0.32, snow ? '#9bd9f3' : '#ac8058'],
    [0.14, '#90eadc'],
  ]) {
    line(pond, w, col)
  }
  p.fillStyle = water
  p.fill(pond)
  p.save()
  p.clip(pond)
  for (let i = 0; i < 2550; i++) {
    const x = 46 * rng() - 23,
      z = 46 * rng() - 23
    if ('~' === cell(x, z)) {
      dot(x, z, 0.21 + 0.42 * rng(), 0.035 + 0.11 * rng(), i % 3 ? '#b0f9f751' : '#165d9c2a', -0.09)
      i % 5 === 0 && dot(x, z, 0.21, 0.033, '#ffffefc9')
      if (i % 9 === 0) {
        if (snow) {
          p.fillStyle = '#dbffffc9'
          p.beginPath()
          p.moveTo(x - 0.36, z)
          p.lineTo(x, z - 0.39)
          p.lineTo(x + 0.41, z + 0.22)
          p.lineTo(x - 0.05, z + 0.32)
          p.fill()
        } else {
          dot(x, z + 0.046, 0.24, 0.216, '#0773697a')
          dot(x, z, 0.24, 0.21, '#89cb67')
          dot(x - 0.08, z - 0.04, 0.079, 0.086, i % 2 ? petal : '#fff5db')
        }
      }
    }
  }
  p.restore()
  for (const [x, y, , a, b] of [...world.wall, ...world.grass, ...world.cotton]) {
    if ('~' !== cell(x, y)) {
      for (let j = 0; j < 6; j++) {
        let w = a + 0.077 * j,
          h = b + 0.072 * j
        p.fillStyle = '#3d234610'
        p.beginPath()
        p.roundRect(x - w, y - h + 0.064, 2 * w, 2 * h, 0.34 + 0.071 * j)
        p.fill()
      }
    }
  }
  p.save()
  p.beginPath()
  p.rect(-24, -24, 48, 48)
  for (let j = 0; j < 23; j++) {
    for (let i = 0; i < 23; i++) {
      'X' !== rows[j][i] && p.rect(2 * i - 23, 2 * j - 23, 2, 2)
    }
  }
  p.fillStyle = '#512d4c38'
  p.fill('evenodd')
  p.restore()
  for (const [w, col] of [
    [0.46, '#7045428a'],
    [0.29, '#fff0c3'],
    [0.096, '#b5835e'],
  ]) {
    line(boundary, w, col)
  }
  const texture = new T.CanvasTexture(c)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  const ground = mesh(
    parent,
    new T.PlaneGeometry(48, 48),
    new T.MeshStandardMaterial({
      map: texture,
      roughness: 1,
    }),
  )
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = !0
  const out = document.createElement('canvas')
  out.width = out.height = 768
  const q = out.getContext('2d')
  q.scale(6, 6)
  q.translate(64, 64)
  q.fillStyle = base
  q.fillRect(-64, -64, 128, 128)
  q.fillStyle = '#512d4c38'
  q.fillRect(-64, -64, 128, 128)
  for (let i = 0; i < 780; i++) {
    const x = 128 * rng() - 64,
      z = 128 * rng() - 64
    q.fillStyle = i % 2 ? light + '39' : '#8043570d'
    q.beginPath()
    q.ellipse(x, z, 7 * rng() + 0.62, 2 * rng() + 0.36, -0.24, 0, tau)
    q.fill()
  }
  if (desert) {
    for (const s of [-1, 1]) {
      q.save()
      q.scale(s, s)
      q.translate(-0.39, 0)
      q.fillStyle = '#978180'
      q.fillRect(-2.56, -64, 5.12, 41)
      q.fillStyle = '#eed4a9'
      for (let x of [-2.19, 2.19]) {
        q.fillRect(x, -64, 0.13, 41)
      }
      for (let y = -63; y < -24; y += 2.31) {
        q.fillRect(0, y, 0.14, 1.22)
      }
      q.restore()
    }
  }
  const far = new T.CanvasTexture(out)
  far.colorSpace = T.SRGBColorSpace
  const skirt = mesh(
    parent,
    new T.PlaneGeometry(128, 128),
    new T.MeshStandardMaterial({
      map: far,
    }),
    0,
    -0.08,
    0,
  )
  skirt.rotation.x = -Math.PI / 2
  skirt.receiveShadow = !0
  return () => {
    for (const m of [ground, skirt]) {
      m.material.map.dispose()
      m.geometry.dispose()
      m.material.dispose()
    }
  }
}
