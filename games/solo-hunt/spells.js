const turn = 2 * Math.PI

export function spellMeshes(f, put) {
  const a = 1 - f.left / f.life,
    m = Math.sin(Math.PI * a),
    { x, y: z, color: c } = f
  if ('dart' === f.type) {
    const dx = f.b.x - x,
      dz = f.b.y - z,
      angle = Math.atan2(dx, dz)
    for (let i = 0; i < 4; i++) {
      const q = Math.max(0, Math.min(1, 1.65 * a - 0.065 * i)),
        w = (0.19 - 0.036 * i) * m
      put(
        'glow',
        0 === i ? '#fffad4' : c,
        x + dx * q,
        0.68 + 0.43 * Math.sin(q * Math.PI),
        z + dz * q,
        w,
        w,
        0.71 * m,
        angle,
      )
    }
  } else if ('nova' === f.type || 'cross' === f.type) {
    for (let i = 0; i < 18; i++) {
      const theta = (i * turn) / 18 + 0.38 * a,
        r = f.r * (0.2 + a * (0.8 + 0.36 * Math.cos(9 * i)))
      const h = m * (0.5 + 1.6 * Math.sin(47 * i) ** 2)
      put(
        'glow',
        i % 2 ? c : '#fff6bb',
        x + r * Math.cos(theta),
        h,
        z + r * Math.sin(theta),
        0.21 * m,
        0.7 * m,
        0.17 * m,
        theta,
        theta + 8 * a,
      )
    }
  } else if ('arc' === f.type) {
    const dx = f.b.x - x,
      dz = f.b.y - z
    for (let i = 0; i < 5; i++) {
      const q = (i + 0.5) / 5
      put(
        'glow',
        i % 2 ? c : '#ffeefe',
        x + dx * q,
        0.72 + 0.4 * Math.sin(i + 7 * a),
        z + dz * q,
        0.146 * m,
        0.66 * m,
        0.14 * m,
        i,
        1.6 * a + i,
      )
    }
  } else if ('ring' === f.type && ['#ffb632', '#ffca36', '#ff723e', '#9afcff', '#bdfff7'].includes(c)) {
    const cold = '#bdfff7' === c || '#9afcff' === c
    for (let i = 0; i < 14; i++) {
      const theta = (i * turn) / 14 + (cold ? 0 : 1.2 * a),
        r = f.r * (0.44 + 0.48 * Math.sin(1.65 * a))
      const h = (0.39 + 0.33 * Math.cos(11 * i) ** 2) * m
      put(
        'glow',
        i % 3 === 0 ? '#fffceb' : cold ? '#6fceff' : i % 2 ? '#ff6a17' : '#ffbd28',
        x + Math.cos(theta) * r,
        0.08 + 0.47 * h,
        z + Math.sin(theta) * r,
        0.16 * m,
        h * (cold ? 2 : 1.3),
        0.18 * m,
        -theta,
        0.32,
      )
    }
  } else if ('shard' === f.type || 'disk' === f.type) {
    const dx = f.b.x - x,
      dz = f.b.y - z,
      b = Math.atan2(dx, dz)
    const px = x + dx * a,
      pz = z + dz * a
    if ('shard' === f.type) {
      put('glow', '#68c8fa', px, 0.55, pz, 0.31 * m, 0.23 * m, 1.59, b)
      put('glow', '#f5ffff', px + 0.05, 0.62, pz, 0.13 * m, 0.22 * m, 0.86, b)
    } else {
      put('halo', '#74ffd9', px, 0.49, pz, 1.2 * m, 0.8, 1.2 * m, 5 * a, 0.46)
      for (let j = 0; j < 3; j++) {
        put('glow', '#f2ffbf', px, 0.56, pz, 1.19 * m, 0.13, 0.23, 2.09 * j + 9 * a)
      }
    }
  } else if ('path' === f.type) {
    for (let j = 0; j < f.path.length; j += 2) {
      const p = f.path[j]
      put('glow', j % 4 ? '#ff5324' : '#ffad15', p.x, 0.1 + 0.61 * a, p.y, 0.24 * m, 0.98 * m, 0.23 * m, j, a)
    }
  } else if ('fall' === f.type) {
    const h = 7 * (1 - a)
    put('glow', '#6be7fd', x + 0.17 * h, h, z, 0.69, 3.1, 0.65, 0, -0.17)
    put('glow', '#efffff', x + 0.16 * h, h, z + 0.15, 0.41, 2.88, 0.44, 0, -0.17)
  }
}

export function spellLight(c, f, x, y, u, k, xy, line, dot, halo, ring) {
  const s = Math.sin(k * Math.PI),
    r = f.r * u
  if ('spark' === f.type) {
    c.save()
    c.translate(x, y - 0.44 * u)
    c.rotate(f.spin + 0.6 * k)
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2)
      c.fillStyle = i % 2 ? '#fff3c7' : f.color
      c.beginPath()
      c.moveTo(0.07 * u, 0)
      c.lineTo(0.18 * u, 0.085 * u * s)
      c.lineTo(u * (1 - k) * (i % 2 ? 0.71 : 1.1), 0)
      c.lineTo(0.18 * u, -0.085 * u * s)
      c.fill()
    }
    c.restore()
    halo(x, y - 0.42 * u, 0.73 * u, f.color)
    return
  }
  if ('ring' === f.type) {
    if ('#ffb632' === f.color || '#ffca36' === f.color || '#ff723e' === f.color) {
      const radius = r * (0.33 + 0.67 * Math.sin(1.58 * k))
      c.save()
      c.translate(x, y)
      c.scale(1, 0.8)
      for (let i = 0; i < 5; i++) {
        const a = 1.257 * i + 2.74 * k
        const grad = c.createLinearGradient(
          radius * Math.cos(a),
          radius * Math.sin(a),
          radius * Math.cos(a + 1),
          radius * Math.sin(a + 1),
        )
        grad.addColorStop(0, '#ff4b0000')
        grad.addColorStop(0.65, '#ff471a')
        grad.addColorStop(1, '#ffef77')
        c.beginPath()
        c.arc(0, 0, 0.91 * radius, a, a + 1.11)
        c.lineWidth = 0.36 * u * s
        c.strokeStyle = grad
        c.stroke()
        c.beginPath()
        c.arc(0, 0, 1.09 * radius, a + 0.11, a + 0.91)
        c.lineWidth = 2
        c.strokeStyle = '#fff1a3'
        c.stroke()
        halo(Math.cos(a + 1.1) * radius, Math.sin(a + 1.1) * radius, 0.82 * u, '#ff762a')
      }
      for (let i = 0; i < 26; i++) {
        const a = 2.4 * i + 0.8 * k,
          d = radius * (1 + 0.3 * Math.sin(73 * i) ** 2)
        dot(Math.cos(a) * d, Math.sin(a) * d - 0.56 * k * u, (1 + (i % 3)) * s, '#fff397')
      }
      c.restore()
    } else if ('#bdfff7' === f.color || '#acfaff' === f.color || '#9afcff' === f.color) {
      for (let n = 0; n < 6; n++) {
        const a = (turn * n) / 6 + 0.22,
          sx = x + Math.cos(a) * r * 0.91,
          sy = y + Math.sin(a) * r * 0.73
        line(
          [
            [x, y],
            [sx, sy],
          ],
          '#c3f8ff99',
          2,
        )
        for (const side of [-1, 1]) {
          line(
            [
              [x + 0.51 * (sx - x), y + 0.51 * (sy - y)],
              [x + Math.cos(a + 0.31 * side) * r * 0.74, y + Math.sin(a + 0.31 * side) * r * 0.59],
            ],
            '#e5ffff',
            2.2 * s,
          )
        }
        halo(sx, sy, 0.38 * u, '#6af7ff')
      }
    }
    return
  }
  if ('path' === f.type) {
    for (let n = 0; n < f.path.length; n += 2) {
      const p = xy(f.path[n])
      const top = p[1] - u * (0.55 + Math.sin(5 * n + 5 * k) ** 2) * s
      line(
        [
          [p[0], p[1]],
          [p[0] + 0.1 * u, top],
        ],
        '#ff6425ae',
        0.35 * u * s,
      )
      line(
        [
          [p[0], p[1]],
          [p[0] + 0.1 * u, top + 0.15 * u],
        ],
        '#ffe234dd',
        0.125 * u * s,
      )
      halo(p[0], p[1] - k * u * 0.68, 0.76 * u, '#ff5520')
      dot(p[0] + 6 * Math.sin(n), p[1] - k * u * (1.4 + 0.38 * Math.sin(n)), 2, '#fff18e')
    }
  }
  if (!f.b) {
    return
  }
  const [ex, ey] = xy(f.b, 0.49),
    sy = y - 0.3 * u,
    dx = ex - x,
    dy = ey - sy
  const px = x + dx * k,
    py = sy + dy * k
  if ('dart' === f.type) {
    const a = Math.min(1.65 * k, 1),
      p = x + dx * a,
      q = sy + dy * a
    const z = Math.max(0, a - 0.45)
    c.save()
    c.globalAlpha *= 1 - k
    const tail = c.createLinearGradient(x, sy, ex, ey)
    tail.addColorStop(0, '#52cfff00')
    tail.addColorStop(0.63, f.color)
    tail.addColorStop(1, '#fff6a0')
    line(
      [
        [x + dx * z, sy + dy * z],
        [p, q],
      ],
      tail,
      0.22 * u,
    )
    halo(p, q, 0.84 * u, f.color)
    line(
      [
        [x + dx * z, sy + dy * z],
        [p, q],
      ],
      '#fffbd1',
      0.066 * u,
    )
    c.translate(p, q)
    c.rotate(Math.atan2(dy, dx))
    c.scale(u, u)
    for (const i of [-1, 1]) {
      line(
        [
          [-0.42, 0.17 * i],
          [0, 0],
        ],
        '#ffffda',
        0.066,
      )
    }
    c.restore()
  } else if ('arc' === f.type) {
    for (let i = 0; i < 2; i++) {
      const points = [[x, sy]]
      for (let j = 1; j < 9; j++) {
        const sx = x + (dx * j) / 9,
          sy2 = sy + (dy * j) / 9
        const a = Math.sin(3.5 * j + i + 4 * Math.floor(6 * k)) * u * 0.34
        points.push([sx + a, sy2 - 0.67 * a])
        ;(4 !== j && 7 !== j) ||
          line(
            [
              [sx + a, sy2 - 0.67 * a],
              [sx + 2 * a, sy2 - 0.38 * u],
              [sx + 3 * a, sy2 - 0.6 * u],
            ],
            '#d6a3ff',
            1.4,
          )
      }
      points.push([ex, ey])
      line(points, i ? '#fff3ff' : '#9a49fe', i ? 1.6 : 5)
    }
    halo(ex, ey, 0.94 * u, '#b17aff')
  } else if ('disk' === f.type) {
    halo(px, py, 0.89 * u, '#36fed1')
    for (let i = 0; i < 4; i++) {
      const a = 8 * k + (i * turn) / 4
      c.beginPath()
      c.ellipse(px, py, 0.73 * u, 0.48 * u, 0, a, a + 1.22)
      c.lineTo(px, py)
      c.fillStyle = i % 2 ? '#38ffc794' : '#e9ff97c4'
      c.fill()
    }
    for (let i = 0; i < 3; i++) {
      ring(px, py, (0.46 + 0.09 * i) * u, '#c8fff2', 2, 2 * i + 10 * k + 1.58, 2 * i + 10 * k, 0.68)
    }
  } else {
    const glow = c.createLinearGradient(x, sy, ex, ey)
    glow.addColorStop(0, '#69d7ff00')
    glow.addColorStop(0.53, '#55c5ff91')
    glow.addColorStop(1, '#e2faff00')
    line(
      [
        [x, sy],
        [ex, ey],
      ],
      glow,
      Math.max(5, 3 * r),
    )
    halo(px, py, 0.88 * u, '#73e1ff')
    if ('shard' === f.type) {
      for (let i = 0; i < 4; i++) {
        const q = Math.max(0, k - 0.09 * i),
          sg = i % 2 ? 1 : -1
        line(
          [
            [x + q * dx, sy + q * dy],
            [x + q * dx - 0.038 * dy * sg, sy + q * dy + 0.038 * dx * sg],
          ],
          '#c4f8ffad',
          2,
        )
      }
    }
    c.save()
    c.translate(px, py)
    c.rotate(Math.atan2(dy, dx))
    c.scale(u, u)
    c.fillStyle = '#69d9ff'
    c.beginPath()
    c.moveTo(-0.94, 0)
    c.lineTo(-0.26, -0.14)
    c.lineTo(0.52, 0)
    c.lineTo(-0.28, 0.14)
    c.fill()
    c.fillStyle = '#ffffff'
    c.beginPath()
    c.moveTo(-0.88, 0)
    c.lineTo(-0.26, -0.12)
    c.lineTo(0.52, 0)
    c.fill()
    c.restore()
    for (let n = 0; n < 3; n++) {
      dot(px + Math.cos(8 * n + 5 * k) * u * 0.24, py + Math.sin(9 * n + 6 * k) * u * 0.35, 1.8, '#dbffff')
    }
  }
}
