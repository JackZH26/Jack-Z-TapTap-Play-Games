const weather = {
  spring: [0.82, 0.16, 0, 0.56],
  summer: [0.48, 0.96, 0, 0],
  autumn: [0.75, 0, 0, 1],
  winter: [0.63, 0, 0.84, 0],
  desert: [0.88, 0, 0, 0],
}

const { sin, cos, PI } = Math

export function forecast(ctx, world, dust, t, { W, H, sx, sy, P, Z }) {
  const { id } = world,
    [w, rain, snow, leaves] = weather[id]
  const gust = w * (0.89 + 0.41 * sin(0.66 * t) + 0.13 * cos(2.36 * t))
  const drift = w * (0.89 * t - 0.62 * cos(0.66 * t) + 0.055 * sin(2.36 * t))
  const spring = 'spring' === id,
    dry = 'desert' === id
  ctx.save()
  for (let j = 0; j < world.rows.length; j++) {
    const row = world.rows[j],
      y = sy(2 * j - 22)
    if (!(y < -Z || y > H + Z)) {
      for (let i = 0; i < row.length; i++) {
        if ('~' === row[i]) {
          const x = sx(2 * i - 22),
            phase = 13 * i + 41 * j + 2.33 * t
          if (x < -P || x > W + P) {
            continue
          }
          ctx.globalAlpha = 0.33 + 0.27 * sin(phase)
          ctx.fillStyle = '#fffefa'
          ctx.fillRect(x + P * (0.45 * sin(0.61 * phase) - 0.25), y + 0.41 * Z * cos(phase), 0.55 * P, 1.31)
          ctx.fillRect(x + 0.22 * P, y - 0.21 * Z, 0.25 * P, 0.87)
        }
      }
    }
  }
  ctx.globalAlpha = 1
  for (const [x, y, z, q] of dust) {
    const phase = 43 * q + 14 * z
    const u = ((x * (W + 48) + drift * (26 + 27 * z)) % (W + 48)) - 24
    if (rain && q < rain) {
      const v = ((y * (H + 48) + t * (433 + 204 * z)) % (H + 48)) - 24
      ctx.strokeStyle = '#efffff8a'
      ctx.lineWidth = 0.86 + 0.43 * z
      ctx.beginPath()
      ctx.moveTo(u, v)
      ctx.lineTo(u - 2 - 6 * gust, v + 8 + 8 * z)
      ctx.stroke()
      const age = (phase + 1.24 * t) % 1
      if (age < 0.36) {
        ctx.strokeStyle = '#d6ffff88'
        ctx.lineWidth = 0.86
        ctx.beginPath()
        ctx.ellipse(x * W, y * H, 0.5 + 17 * age, 0.3 + 8 * age, 0, 0, 2 * PI)
        ctx.stroke()
      }
    } else if (snow) {
      const v = ((y * (H + 24) + t * (27 + 49 * z)) % (H + 24)) - 12
      ctx.fillStyle = q < 0.64 ? '#ffffffdc' : '#9ac2e7c9'
      ctx.beginPath()
      ctx.arc(u + 11 * sin(1.4 * t + phase), v, 0.84 + 2.22 * q, 0, 2 * PI)
      ctx.fill()
    } else if (leaves && z < 0.8 * leaves) {
      const v = ((y * (H + 34) + t * (21 + 29 * q)) % (H + 34)) - 17
      ctx.save()
      ctx.translate(u + 11 * sin(1.24 * t + phase), v + 7 * sin(2 * t + phase))
      ctx.rotate(phase + t * (1.04 + q))
      ctx.scale(0.81 + 0.46 * q, 0.37 + 0.66 * Math.abs(sin(phase + 2 * t)))
      ctx.fillStyle = spring ? '#ffe0e9e3' : q < 0.48 ? '#d54a21cf' : '#ffcd4de0'
      ctx.strokeStyle = spring ? '#f191a8' : '#b8552c'
      ctx.lineWidth = 0.67
      ctx.beginPath()
      ctx.moveTo(-5, 0)
      ctx.quadraticCurveTo(-1, -5, 5, 0)
      ctx.quadraticCurveTo(2, 5, -5, 0)
      ctx.fill()
      ctx.stroke()
      ctx.restore()
    } else if (dry) {
      const v = y * H + 3 * sin(phase + 2 * t)
      ctx.fillStyle = '#fff4b5a6'
      ctx.fillRect(u, v, 1.4 + 3.4 * z, 1.44)
      if (q < 0.12) {
        ctx.strokeStyle = '#fff2bf85'
        ctx.lineWidth = 1.38
        ctx.beginPath()
        ctx.moveTo(u, v)
        ctx.quadraticCurveTo(u + 28, v - 8, u + 46 + 34 * gust, v - 5)
        ctx.stroke()
      }
    }
  }
  ctx.restore()
}
