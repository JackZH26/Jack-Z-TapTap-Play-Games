import { M } from './sim.js'

import { themes } from './themes.js'

import { flavors } from './confections.js'

export function paperView(canvas) {
  const ctx = canvas.getContext('2d', {
      alpha: !1,
    }),
    cast = new Image()
  let street = new Image()
  let active = !1,
    theme = -1
  function block(x, y, w, h, r, color) {
    ctx.fillStyle = color
    if (ctx.roundRect) {
      ctx.beginPath()
      ctx.roundRect(x, y, w, h, r)
      ctx.fill()
    } else {
      ctx.fillRect(x, y, w, h)
    }
  }
  function terrain(g, { P, Z, sx, sy }) {
    const { sugar, wafer, icing } = themes[g.theme],
      r = M.hardRadius
    block(sx(-r), sy(-r), 2 * r * P, 2 * r * Z, 0, '#' + icing.toString(16))
    ctx.fillStyle = '#c5734013'
    for (let i = 0; i < M.n; i++) {
      for (let j = i % 2; j < M.n; j += 2) {
        ctx.fillRect(sx(i * M.tile - r), sy(j * M.tile - r), M.tile * P, M.tile * Z)
      }
    }
    for (const [cells, color, lift] of [
      [g.grass, '#79bc9e', 0],
      [g.cotton, '#f3a4b4', 0],
      [g.walls, '#' + wafer.toString(16), 0.56],
    ]) {
      for (const q of cells) {
        const x = sx(q.x - q.hx),
          y = sy(q.y - q.hy),
          w = 2 * q.hx * P,
          h = 2 * q.hy * Z
        block(x, y, w, h, 0.35 * P, '#ad6952')
        block(x, y - (lift + 0.11) * P, w, h, 0.35 * P, color)
        block(x + 2, y - (lift + 0.11) * P + 2, Math.max(0, w - 4), 0.3 * P, 0.15 * P, '#ffffff66')
      }
    }
    for (const q of g.wells) {
      block(sx(q.x) - P, sy(q.y) - Z, 2 * P, 2 * Z, Z, sugar)
    }
  }
  return {
    render: function render(g, t, v) {
      const { W, H, P, Z, sx, sy, dpr } = v,
        k = Math.min(dpr, 1.5)
      if (canvas.width !== Math.round(W * k) || canvas.height !== Math.round(H * k)) {
        canvas.width = Math.round(W * k)
        canvas.height = Math.round(H * k)
      }
      ctx.setTransform(k, 0, 0, k, 0, 0)
      if (active && theme !== g.theme) {
        theme = g.theme
        street = new Image()
        street.src = './src/street-' + theme + '.webp'
      }
      ctx.fillStyle = '#9ad9da'
      ctx.fillRect(0, 0, W, H)
      theme === g.theme && street.complete && street.naturalWidth
        ? ctx.drawImage(street, sx(0) - 40 * P, sy(0) - 44 * P, 80 * P, 88 * P)
        : terrain(g, v)
      for (const a of [...g.boxes, ...g.alive].sort((a, b) => a.y - b.y)) {
        if (!a.box && !g.visible(g.me, a)) {
          continue
        }
        const x = sx(a.x),
          y = sy(a.y)
        if (!(x < -3 * P || x > W + 3 * P || y < -P || y > H + 4 * P)) {
          ctx.save()
          ctx.translate(x, y)
          ctx.scale(P, P)
          a.hide && (ctx.globalAlpha = 0.65)
          block(-0.84, -0.23, 1.68, 0.62, 0.31, '#662f4944')
          if (!a.box) {
            const wave = Math.sin(3.4 * a.walk) * Math.min(1, Math.hypot(a.vx, a.vy) / 4)
            const charge = g.power(a),
              strike = a.shoot ? Math.sin(Math.PI * Math.min(1, (g.t - a.shoot) / 0.24)) : 0
            const push = (a.h.melee ? 0.28 : -0.18) * strike - 0.15 * charge
            ctx.translate(
              Math.cos(a.face) * push,
              Math.sin(a.face) * push - 0.16 * Math.abs(wave) - 0.13 * strike,
            )
            ctx.scale(
              (Math.cos(a.face) > 0 ? -0.83 : 0.83) * (1 + 0.07 * charge),
              0.83 + 0.016 * Math.sin(4 * t) - 0.091 * charge + 0.067 * strike,
            )
            ctx.rotate(0.091 * wave - 0.15 * charge + 0.22 * strike)
          }
          if (cast.complete && cast.naturalWidth) {
            ctx.drawImage(cast, 112 * (a.box ? 8 : a.id - 1), 0, 112, 112, -2.3, -3.95, 4.6, 4.6)
          } else if (a.box) {
            block(-0.75, -1.42, 1.5, 1.6, 0.18, '#ea7354')
            block(-0.15, -1.42, 0.3, 1.6, 0.03, '#ffe887')
          } else {
            block(-0.75, -1.5, 1.5, 1.5, 0.55, '#69405b')
            block(-1.1, -3, 2.2, 2.2, 0.9, flavors[a.id])
            block(-0.85, -2.38, 1.7, 1.1, 0.5, '#fff4db')
            for (const u of [-0.52, 0.26]) {
              block(u, -2.06, 0.23, 0.42, 0.11, '#483552')
            }
          }
          ctx.restore()
        }
      }
    },
    activate: function activate() {
      active = !0
      cast.src = './src/cast.webp'
    },
    release: function release() {
      canvas.width = canvas.height = 1
      street.removeAttribute('src')
      theme = -1
    },
  }
}
