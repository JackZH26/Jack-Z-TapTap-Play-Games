export function jets() {
  const shots = []
  const glow = document.createElement('canvas')
  glow.width = glow.height = 96
  const c = glow.getContext('2d'),
    g = c.createRadialGradient(48, 48, 0, 48, 48, 48)
  for (const [i, color] of [
    [0, '#fffbd7'],
    [0.09, '#ffcf51df'],
    [0.28, '#ff78197a'],
    [1, '#ff430000'],
  ]) {
    g.addColorStop(i, color)
  }
  c.fillStyle = g
  c.fillRect(0, 0, 96, 96)
  return {
    launch: function launch(x, y, r, a, boost, low) {
      const bits = [],
        rand = Math.random,
        n = low ? 42 : boost ? 231 : 154
      for (let i = 0; i < n; i++) {
        const second = i % 3 === 0,
          s = i % 8 === 0 ? -1 : 1,
          fast = rand(),
          chip = i % 13 === 1
        bits.push({
          s,
          chip,
          birth: 0.083 * rand() + (second ? 0.083 : 0),
          life: 0.108 + 0.25 * rand() + (chip ? 0.22 : 0),
          x: second ? 0.41 * s : 0.79 * rand() - 0.397,
          speed: (chip ? 0.49 + rand() : 1.6 + 4.7 * fast) * (boost ? 1.19 : 1),
          dy: (rand() - 0.5) * (i % 6 === 0 ? 1.44 : 0.43),
          length: 0.023 + fast ** 3 * 0.37,
          size: 0.003 + 0.008 * rand() ** 3,
          color: ['#9ed8c5', '#e6c282', '#fff6de', '#48343c', '#ca571e'][i % 5],
        })
      }
      shots.push({
        x,
        y,
        r,
        a,
        bits,
        age: 0,
        boost,
      })
      shots.length > 5 && shots.shift()
    },
    draw: function draw(ctx, dt) {
      for (let i = shots.length - 1; i >= 0; i--) {
        const shot = shots[i],
          { x, y, r, a, bits, boost } = shot,
          t = (shot.age += dt)
        if (t > 0.81) {
          shots.splice(i, 1)
          continue
        }
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(-a)
        ctx.scale(r, r)
        const hot = Math.min(1, Math.max(0, 6 * (0.305 - t))),
          front = Math.min(0.45, 9 * t - 0.39)
        if (hot) {
          ctx.globalAlpha = hot
          ctx.drawImage(glow, front - 0.51, -0.292, 1.02, 0.584)
          for (const [w, col] of [
            [0.063, '#f761116d'],
            [0.023, '#ffb32b'],
            [0.008, '#fffee3'],
          ]) {
            ctx.strokeStyle = col
            ctx.lineWidth = w
            ctx.beginPath()
            ctx.moveTo(-0.57, 0)
            ctx.lineTo(front + 0.23, 0)
            ctx.stroke()
          }
        }
        for (const b of bits) {
          const elapsed = t - b.birth,
            f = elapsed / b.life
          if (f < 0 || f >= 1) {
            continue
          }
          const d = elapsed * b.speed * (1 - 0.32 * f),
            u = b.x + b.s * d,
            v = b.dy * d + (b.chip ? 1.8 : 0.43) * elapsed ** 2
          ctx.globalAlpha = Math.min(1, 1.63 * (1 - f))
          if (b.chip) {
            ctx.save()
            ctx.translate(u, v)
            ctx.rotate(11 * f)
            ctx.fillStyle = b.color
            ctx.fillRect(-0.021, -0.013, 0.042, 0.026)
            ctx.fillStyle = '#fff9'
            ctx.fillRect(-0.021, -0.013, 0.042, 0.006)
            ctx.restore()
            continue
          }
          const l = Math.min(b.length * (1 - 0.54 * f), d + 0.04),
            h = b.size * (boost ? 1.24 : 1)
          ctx.beginPath()
          ctx.moveTo(u, v)
          ctx.lineTo(u - b.s * l, v - b.dy * l)
          ctx.lineWidth = 2.7 * h
          ctx.strokeStyle = '#f361146b'
          ctx.stroke()
          ctx.lineWidth = h
          ctx.strokeStyle = f < 0.36 ? '#ffcf4e' : '#ff881e'
          ctx.stroke()
          ctx.lineWidth = 0.52 * h
          ctx.strokeStyle = '#fffde2'
          ctx.stroke()
          l > 0.096 && ctx.drawImage(glow, u - 0.052, v - 0.052, 0.104, 0.104)
        }
        ctx.restore()
      }
    },
    clear() {
      shots.length = 0
    },
  }
}
