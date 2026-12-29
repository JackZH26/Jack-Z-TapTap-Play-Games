import { forecast } from './forecast.js'

import { pop, ribbon, release } from './spectacle.js'

import { hero, tr } from './words.js'

import { showFields, shotIcon, slash } from './telegraph.js'

import { paperView } from './paper.js'

import { dt, go, cap, len, rad, dist, angle, tau, radius, random } from './sim.js'

const { sin, cos, PI } = Math

import { charm, stamp, crumbs, flavors as hues } from './confections.js'

const mint = '#69ffe8',
  ink = '#371b29',
  iv = '#fff4cf',
  gold = '#ffca36'

export function view(canvas, paper, hud, low = !1) {
  const ctx = hud.getContext('2d'),
    flat = paperView(paper)
  let viewport,
    player,
    scene = null,
    building = null,
    drawn3d = !1
  let fade, fadeScale, vignette, vignetteColor, vignetteW, vignetteH
  async function prepareScene(redraw) {
    const options = {
      antialias: !1,
      alpha: !1,
      failIfMajorPerformanceCaveat: !0,
      powerPreference: 'high-performance',
    }
    const context = canvas.getContext('webgl2', options)
    if (!context) {
      return
    }
    const info = context.getExtension('WEBGL_debug_renderer_info')
    if (
      info &&
      /swiftshader|llvmpipe|softpipe|software rasterizer|microsoft basic render driver/i.test(
        context.getParameter(info.UNMASKED_RENDERER_WEBGL),
      )
    ) {
      return
    }
    const m = await import('./scene.js')
    if (!context.isContextLost()) {
      building = m.scene(canvas, low, context, options)
      if (redraw) {
        while (building) {
          redraw()
        }
        scene && redraw()
      }
    }
  }
  function fallback(reason) {
    reason && console.warn('3D unavailable, continuing in 2D', reason)
    const previous = scene
    scene = building = null
    drawn3d = !1
    previous?.gl.dispose()
  }
  canvas.addEventListener('webglcontextlost', () => fallback())
  let W,
    H,
    X,
    Y,
    P,
    Z,
    U,
    dense = !1,
    t = 0
  const prints = [],
    tracks = new WeakMap()
  let rng = random(456),
    dust = Array.from(
      {
        length: 83,
      },
      () => [rng(), rng(), rng(), rng()],
    )
  let sx = (x) => X + (x - player.x) * P,
    sy = (y) => Y + (y - player.y) * Z
  function resizeHud() {
    const k = Math.min(drawn3d ? 2.5 : 1.5, viewport.dpr)
    const w = Math.round(W * k),
      h = Math.round(H * k)
    if (hud.width !== w || hud.height !== h) {
      hud.width = w
      hud.height = h
    }
    ctx.setTransform(k, 0, 0, k, 0, 0)
  }
  function ellipse(x, y, w, h, fill, stroke, l = 1, start = 0, end = tau) {
    ctx.beginPath()
    ctx.ellipse(x, y, Math.max(0.01, w), Math.max(0.01, h), 0, start, end)
    if (fill) {
      ctx.fillStyle = fill
      ctx.fill()
    }
    if (stroke) {
      ctx.strokeStyle = stroke
      ctx.lineWidth = l
      ctx.stroke()
    }
  }
  function line(x, y, u, v, c, l = 2) {
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(u, v)
    ctx.strokeStyle = c
    ctx.lineWidth = l
    ctx.stroke()
  }
  function poly(x, y, pts, c, stroke = null, l = 1) {
    ctx.beginPath()
    for (let j = 0; j < pts.length; j += 2) {
      ctx.lineTo(x + pts[j], y + pts[j + 1])
    }
    ctx.closePath()
    ctx.fillStyle = c
    ctx.fill()
    if (stroke) {
      ctx.strokeStyle = stroke
      ctx.lineWidth = l
      ctx.stroke()
    }
  }
  function label(x, y, text, size = 14, c = iv) {
    ctx.font = '900 ' + size + 'px system-ui,"Microsoft YaHei",sans-serif'
    ctx.textAlign = 'center'
    ctx.fillStyle = c
    ctx.lineJoin = 'round'
    ctx.strokeStyle = ink
    ctx.lineWidth = 0.24 * size
    ctx.strokeText(text, x, y)
    ctx.fillText(text, x, y)
  }
  function burst(x, y, r, c) {
    let grd = ctx.createRadialGradient(x, y, 0, x, y, r)
    grd.addColorStop(0, c)
    grd.addColorStop(1, c.slice(0, 7) + '00')
    ellipse(x, y, r, r, grd)
  }
  function pad(a, r, c, width = 2, fill = null) {
    ellipse(sx(a.x), sy(a.y), r * P, r * Z, fill, c, width)
  }
  function path(a, b, c, w = 2, l = 0) {
    line(sx(a.x), sy(a.y) - l, sx(b.x), sy(b.y) - l, c, w)
  }
  function star(x, y, r, c) {
    poly(
      x,
      y,
      [
        0,
        -r,
        0.23 * r,
        0.23 * -r,
        r,
        0,
        0.23 * r,
        0.23 * r,
        0,
        r,
        0.23 * -r,
        0.23 * r,
        -r,
        0,
        0.23 * -r,
        0.23 * -r,
      ],
      c,
    )
  }
  function arrival(g) {
    const age = t - g.rebornAt
    if (!(age >= 0 && age < 1.5)) {
      return
    }
    const p = cap(age / 1.05),
      fall = cap((1.5 - age) / 0.38),
      rise = 1 - (1 - p) ** 3
    const r = P * (0.56 + 2.24 * rise),
      x = X,
      y = Y
    ctx.save()
    ctx.globalAlpha = fall * (1 - p)
    burst(x, y, 2.84 * P, '#aaffeaad')
    ellipse(x, y, r, 0.73 * r, '#82fff638', '#fff9cf', 3)
    ellipse(x, y, 0.85 * r, 0.62 * r, null, mint, 2)
    for (let j = 0; j < 12; j++) {
      const q = (tau * j) / 12 + 0.55 * p,
        u = x + r * cos(q),
        v = y + 0.73 * r * sin(q)
      const tone = j % 2 ? mint : gold
      star(u, v, (0.14 + 0.15 * sin(PI * p)) * P, tone)
      star(u, v, 0.105 * P, iv)
      const lift = (0.65 + (j % 4) * 0.38) * P * rise
      line(u, v - lift, u, v - lift - 0.37 * P, tone, 2)
      star(u, v - lift - 0.37 * P, 0.145 * P, '#fffde6')
    }
    ctx.restore()
  }
  function nextBattle(g) {
    const age = t - g.rebornAt
    if (!(age >= 0 && age < 1.5)) {
      return
    }
    const fade = cap((1.5 - age) / 0.38),
      size = cap(0.76 * P, 13, 17)
    ctx.save()
    ctx.translate(X, Y + Math.min(58, 2.68 * P) + 7 * (1 - fade))
    ctx.scale(0.95 + 0.09 * sin(cap(age / 0.28) * PI), 1)
    ctx.globalAlpha = fade
    let msg = tr('reborn')
    ctx.font = '900 ' + size + 'px system-ui,"Microsoft YaHei",sans-serif'
    const w = ctx.measureText(msg).width + 48
    ctx.beginPath()
    ctx.roundRect(-w / 2, -size - 5, w, size + 15, 16)
    ctx.fillStyle = '#35254cde'
    ctx.fill()
    ctx.strokeStyle = '#fff2b8'
    ctx.lineWidth = 1.7
    ctx.stroke()
    for (const sign of [-1, 1]) {
      star(sign * (w / 2 - 13), 2 - 0.5 * size, 6 + sin(10 * age), mint)
    }
    label(0, 3, msg, size, iv)
    ctx.restore()
  }
  function blinkTrail(f, age) {
    const p = cap(age / f.life),
      r = P * (0.65 + 1.2 * p)
    ctx.save()
    ctx.globalAlpha = 1 - p
    const x = sx(f.x),
      y = sy(f.y),
      u = sx(f.to.x),
      v = sy(f.to.y)
    ellipse(x, y, r, 0.73 * r, null, iv, 2)
    for (let j = 0; j < 3; j++) {
      path(f, f.to, 1 === j ? '#fffacd' : '#7affebbc', 1 === j ? 3 : 1.6, P * (0.1 + 0.37 * j))
    }
    ellipse(u, v, r, 0.73 * r, '#a5ffff33', mint, 3)
    for (let j = 0; j < 10; j++) {
      const k = j / 10 + 0.05 * p
      star(x + (u - x) * k, y + (v - y) * k - (0.45 + 0.48 * sin(7 * j + p)) * P, 0.21 * P, j % 2 ? iv : mint)
    }
    ctx.restore()
  }
  function groundFx(g) {
    let ax = sx(0),
      ay = sy(0),
      r = g.r
    ctx.save()
    arrival(g)
    for (const f of g.fx) {
      'blink' === f.type && f.to && blinkTrail(f, g.t - f.time)
    }
    let frame = (a, c, w) => {
      ctx.lineWidth = w
      ctx.strokeStyle = c
      ctx.strokeRect(ax - a * P, ay - a * Z, a * P * 2, a * Z * 2)
    }
    if (r < 23) {
      ctx.beginPath()
      ctx.rect(0, 0, W, H)
      ctx.rect(ax - r * P, ay - r * Z, 2 * r * P, 2 * r * Z)
      ctx.fillStyle = '#b62f5744'
      ctx.fill('evenodd')
      for (let j = 1; j <= 4; j++) {
        frame(r + 0.12 * j, '#e9536a26', 0.163 * P)
      }
      frame(r, '#d64e5e', 5.2)
      frame(r, '#fff6cc', 2.15)
      let n = Math.ceil(0.72 * r)
      if (r > 1) {
        for (let j = 0; j < n; j++) {
          for (let k = 0; k < 4; k++) {
            let a = (k * PI) / 2,
              d = r + 0.48 + 0.167 * sin(5 * t),
              q = r * ((2 * (j + 0.5)) / n - 1)
            let x = ax + (cos(a) * d - sin(a) * q) * P,
              y = ay + (sin(a) * d + cos(a) * q) * Z
            if (!(x < 0 || x > W || y < 0 || y > H)) {
              ctx.save()
              ctx.translate(x, y)
              ctx.rotate(a)
              poly(0, 0, [-5, 0, 3, -5, 0, 0, 3, 5], '#fff0c5')
              ctx.restore()
            }
          }
        }
      }
    }
    let near = [12, 36, 56, 68].find((v) => v > g.t && v - g.t <= 3)
    if (near) {
      ctx.setLineDash([5, 5])
      frame(
        radius(
          near +
            {
              12: 18,
              36: 15,
              56: 12,
              68: 8,
            }[near],
        ),
        '#fff7dfcc',
        2,
      )
    }
    ctx.restore()
    for (let w of g.wells) {
      let x = sx(w.x),
        y = sy(w.y)
      if (w.on) {
        const occupied = g.alive.some((a) => g.visible(g.me, a) && dist(a, w) < 1.38)
        occupied || pad(w, 1.29, w.contest ? '#ff4338' : mint, 1.9, '#69e8de33')
        for (let i = 0; i < 10; i++) {
          let h = (0.89 * t + 0.31 * i) % 1,
            d = 1.13 - 0.56 * h,
            a = 3 * t + 1.8 * i
          star(x + cos(a) * P * d, y + sin(a) * Z * d - h * P * 1.42, 0.13 * P, '#bffff2')
        }
        occupied || burst(x, y, 1.45 * P, '#70ffeb35')
        ellipse(x, y, 1.52 * P, 1.52 * Z, null, gold, 4, -PI / 2, -PI / 2 + (tau * w.charge) / 0.6)
      } else {
        g.t < 51 && rad(w) < g.r && dist(g.me, w) > 1.3 && label(x, y + 4, Math.ceil(w.open - g.t) + '', 12)
      }
    }
    for (let p of g.chips) {
      let x = sx(p.x),
        y = sy(p.y) - P * (0.56 + 0.1 * sin(4 * t)),
        r = 0.453 * P
      pad(p, 0.39, null, 0, '#643427aa')
      burst(x, y, 2.6 * r, '#fffa79')
      poly(x, y, [0, 1.23 * -r, r, 0, 0, 1.23 * r, -r, 0], '#e98b1d', iv, 1.2)
      poly(x, y, [0, 1.16 * -r, r, 0, 0, 0.31 * r, -r, 0], '#fff38a')
      poly(x, y, [0, 1.16 * -r, r, 0, 0, 0.31 * r], '#ffbf26')
      poly(x, y, [0, 0.31 * r, 0, 1.23 * r, -r, 0], '#fbad24')
    }
    for (let b of g.boxes) {
      if (b.hp < b.max) {
        let x = sx(b.x),
          y = sy(b.y) - 1.32 * P
        line(x - 10, y, x + 10, y, ink, 5)
        line(x - 10, y, x - 10 + (20 * b.hp) / b.max, y, gold, 2.5)
      }
    }
    for (let f of g.fx) {
      if ('pulse' === f.type) {
        let u = cap((g.t - f.time) / f.life),
          c = hues[f.id || f.a?.id] || gold,
          span = f.r * (0.7 + 0.3 * u)
        ctx.save()
        ctx.globalAlpha = 1 - u
        2 === f.id
          ? ellipse(sx(f.x), sy(f.y), P * span, Z * span, null, c, 3, f.dir - 1.222, f.dir + 1.222)
          : pad(f, span, c, 2.75, c + '28')
        ctx.restore()
      }
    }
    showFields(g, ctx, sx, sy, P, Z, t, low, dense)
    for (let j = prints.length - 1; j >= 0; j--) {
      const v = prints[j],
        u = (g.t - v.born) / v.life
      if (u < 0 || u > 1 || g !== v.game || v.a.hide) {
        prints.splice(j, 1)
        continue
      }
      let x = sx(v.x) + P * u * (v.du + 0.32),
        y = sy(v.y) + Z * u * v.dv - 0.33 * P * u
      ctx.globalAlpha = 0.47 * (1 - u)
      if (v.dirt) {
        ctx.save()
        ctx.translate(x, y - P * Math.sin(u * PI) * 0.65)
        ctx.rotate(6 * u + v.du)
        ctx.fillStyle = '#883731'
        ctx.fillRect(-1, -1, 0.145 * P, 0.129 * P)
        ctx.restore()
      } else {
        burst(x, y, P * (0.46 + 0.516 * u), v.dash ? '#9fffee' : '#ffe4a9')
      }
      ctx.globalAlpha = 1
    }
    for (let a of g.alive) {
      if (!g.visible(g.me, a)) {
        continue
      }
      let own = a === g.me,
        x = sx(a.x),
        y = sy(a.y),
        col = own ? mint : '#ff4338'
      if ((len(a.vx, a.vy) > 1.2 || a.dash) && !a.hide && g.t >= (tracks.get(a) || 0)) {
        tracks.set(a, g.t + (low ? 0.117 : 0.058))
        for (let j = 0; j < (low ? 2 : 4); j++) {
          prints.push({
            game: g,
            a,
            born: g.t,
            life: 0.316 + 0.256 * rng(),
            x: a.x,
            y: a.y,
            dash: a.dash,
            dirt: !j,
            du: rng() - 0.5 - 0.134 * a.vx,
            dv: rng() - 0.5 - 0.134 * a.vy,
          })
        }
      }
      if ((own || g.me.target === a) && !g.wells.some((w) => dist(a, w) < 1.38)) {
        ellipse(x, y, 1.1 * P, 1.1 * Z, null, ink + 'a0', 4.8, -0.42, 3.56)
        ellipse(x, y, 1.1 * P, 1.1 * Z, null, col, 2.8, -0.42, 3.56)
        if (own && len(a.vx, a.vy) > 1) {
          ctx.save()
          ctx.translate(x, y)
          ctx.scale(P, Z)
          ctx.rotate(a.dir)
          poly(0, 0, [1.57, 0, 1.205, -0.256, 1.262, 0, 1.205, 0.256], mint, ink, 0.068)
          ctx.restore()
        }
        if (own && a.energy >= 100) {
          pad(a, 1.29, gold, 2 + 0.7 * cos(8 * t))
          if (!a.hide) {
            for (let i = 0; i < 3; i++) {
              let a = 2.6 * t + (i * tau) / 3
              star(x + 1.279 * P * cos(a), y + 1.279 * Z * sin(a), 3.8, iv)
            }
          }
        }
      }
      if (own && !a.hold && !a.preview && !a.hide && !g.fields.some((f) => f.a === a && f.kind <= 8)) {
        const cells = a.energy >= 100 ? 3 : Math.floor(a.energy / 23)
        const ring = 2.15
        if (cells) {
          ellipse(
            x,
            y,
            P * ring,
            Z * ring,
            null,
            '#fff4b8af',
            1.45,
            0.5 * -PI,
            0.5 * -PI + (tau * a.energy) / 100,
          )
          for (let j = 0; j < cells; j++) {
            const a1 = (j * tau) / 3 + 1.34 * t
            stamp(ctx, a.id, x + P * ring * cos(a1), y + Z * ring * sin(a1), 0.253 * P, 0.47 * a1)
          }
        }
      }
      if (7 === a.id && a.notes) {
        for (let j = 0; j < a.notes; j++) {
          star(x + 10 * (j - 0.5), y + 7, 4, '#72ffff')
        }
      }
      a.mark > g.t && star(x + P, y - 1.2 * P, 6, '#a4ffff')
      a.shield > 0 && ellipse(x, y - P, 1.12 * P, 1.37 * P, '#5efffc2b', mint, 2)
      const power = g.power(a)
      if (power > 0) {
        const c = power >= 0.999 ? gold : col
        const aim = a.face,
          reach = P * (1.05 + 0.18 * power),
          x1 = x + cos(aim) * reach,
          y1 = y + sin(aim) * reach * 0.73 - 1.3 * U
        burst(x1, y1, P * (0.52 + 0.53 * power), c + 'b7')
        for (let j = 0; j < 5; j++) {
          const p = (2 * t + 0.2 * j) % 1,
            r = (1 - p) * P * (1.1 + power),
            dir = 2.4 * j + 1.4 * p
          star(x1 + cos(dir) * r, y1 + sin(dir) * r, 0.15 * p * P, iv)
        }
      }
      if (a.fire) {
        4 === a.id && pad(a.fire.to, a.fire.r, col, 2, col + '38')
        if (3 === a.id) {
          let p = g.clip(a, a.fire.dir, a.fire.range)
          path(a, p, ink + '6b', 5)
          path(a, p, col, 2)
        }
      }
      ;(a.fast > g.t || a.slow > g.t || a.ice > g.t || a.mark > g.t) &&
        pad(a, 0.81, a.fast > g.t ? gold : '#94faff', 2)
    }
    ctx.save()
    ctx.globalAlpha = 0.81
    for (let f of g.fields) {
      ;(f.a, g.me)
      let k = f.kind
      ;(f.end, g.t)
      if (9 === k) {
        pad(f, 1.2, '#8eff70', 2, '#80ff5955')
        label(sx(f.x), sy(f.y), '+', 21, '#bbff91')
      }
      if (5 === k) {
        for (let p of f.leaves) {
          burst(sx(p.x), sy(p.y), P, '#ffb42e87')
          stamp(ctx, 5, sx(p.x), sy(p.y) - 0.18 * P, 0.597 * P, 5 * t)
        }
      }
    }
  }
  function airborne(g) {
    for (let b of g.shots) {
      let u = cap((g.t - b.born) / 0.35),
        p = b.lob ? go(b, angle(b, b.to), dist(b, b.to) * u) : b
      let x = sx(p.x),
        y = sy(p.y) - U * (b.lob ? 0.35 + 2.7 * sin(u * PI) : 0.86),
        r = P * (b.lob ? 0.42 : b.r),
        c = hues[b.id],
        edge = b.a === g.me ? mint : '#ff4338'
      if (b.lob) {
        pad(b.to, b.r, edge, 2, edge + '44')
        pad(b.to, b.r * u, iv, 1.4)
      }
      burst(x, y, 3 * r, c + 'aa')
      shotIcon(ctx, b, x, y, 0, u, P, Z, c, edge, g.t)
    }
    let pickup
    for (let f of g.fx) {
      let u = cap((g.t - f.time) / f.life),
        x = sx(f.x),
        y = sy(f.y),
        c = hues[f.id || f.a?.id] || gold
      ctx.globalAlpha = cap(2.4 * (1 - u))
      if (!dense || f.a === g.me || ('spark' !== f.type && 'shoot' !== f.type && 'passive' !== f.type)) {
        'pulse' !== f.type || !f.r || !f.id || (f.a !== g.me && dense) || pop(ctx, f, x, y, P, Z, u)
        'swing' === f.type && slash(ctx, f, x, y, P, Z, u, c)
        'beam' === f.type && ribbon(ctx, f, x, y, P, Z, u, dense && f.a !== g.me)
        'shoot' === f.type && release(ctx, f, x, y, P, Z, u)
        if ('passive' === f.type && f.a === g.me) {
          for (let j = 0; j < 3; j++) {
            star(x + (j - 1) * P * 0.65, y - u * P * 1.38, 0.19 * P, mint)
          }
        }
        if ('heal' === f.type) {
          let dx = x - 2.18 * P,
            dy = y - P * (1.49 + 1.576 * u)
          label(dx, dy, '+' + f.gain, 13, '#abffba')
          if (!dense) {
            for (let i = 0; i < 3; i++) {
              let a = (i * tau) / 3 + 0.65 * u,
                u1 = x + P * cos(a),
                v = y + Z * sin(a) - P * (1.987 * u + 0.29)
              line(u1 - 2.6, v, u1 + 2.6, v, '#bcffb9', 2.1)
              line(u1, v - 2.6, u1, v + 2.6, '#bcffb9', 2.1)
            }
          }
        }
        if (
          'break' === f.type ||
          'spark' === f.type ||
          ('super' === f.type && f.a === g.me) ||
          'well' === f.type ||
          'core' === f.type
        ) {
          let r = ('spark' === f.type ? 0.85 : 1.75) * P
          dense || crumbs(ctx, x, y - 0.58 * P, r, f.id || f.a?.id, u, f.time)
          for (let j = 0; j < 5; j++) {
            let a = (tau * j) / 5 + f.time
            star(
              x + r * u * cos(a),
              y + r * u * sin(a) - 0.52 * P - P * sin(u * PI),
              (0.06 + 0.146 * (1 - u)) * P,
              j % 2 ? iv : c,
            )
          }
          'well' === f.type && f.a === g.me && label(x, y - P * (2.6 + u), '+½  +12', 14, gold)
          'core' === f.type && f.a === g.me && (pickup = f)
          if ('super' === f.type && f.a === g.me) {
            for (let j = 0; j < 3; j++) {
              const a = (tau * j) / 3 + 2.1 * u
              charm(
                ctx,
                f.a.id,
                x + P * cos(a) * (1.2 + 1.57 * u),
                y + Z * sin(a) * (1.1 + 1.57 * u) - P * (0.34 + 1.39 * u),
                P * (0.52 - 0.23 * u),
                0.24 * sin(a),
              )
            }
          }
          'super' === f.type && f.a === g.me && label(X, Y + 6.35 * P + 7 * u, hero(f.a.id, 'super'), 14, gold)
        }
        if ('hit' === f.type) {
          if (g.fx.some((h) => 'hit' === h.type && h.a === f.a && h.time > f.time)) {
            continue
          }
          let b = y - 0.819 * P,
            ease = 1 - (1 - u) ** 3
          if (dense && !f.own && f.a !== g.me) {
            ctx.globalAlpha = 1
            continue
          }
          dense && (ctx.globalAlpha *= 0.58)
          dense || crumbs(ctx, x, b, 1.16 * P, f.flavor, u, f.time + 2, 6)
          if (u < 0.41 && !dense) {
            burst(x, b, 1.23 * P * (1 - u) + 0.01, '#fffabbb3')
            star(x, b, 0.722 * P * (1 - u), iv)
          }
          for (let j = 0; j < (dense ? 4 : 8); j++) {
            let a = 5.63 * f.time + 2.4 * j,
              d = (0.744 + (j % 3) * 0.58) * P * ease,
              dx = cos(a) * d,
              dy = sin(a) * d * 0.91
            line(
              x + dx * (0.51 + 0.47 * u),
              b + dy * (0.51 + 0.47 * u),
              x + dx,
              b + dy,
              j % 2 ? iv : '#ff9e22',
              P * (1 - u) * 0.15,
            )
          }
          if ((f.own || f.a === g.me) && u < 0.8) {
            const received = f.a === g.me
            const side = received || x > W - 66 ? -1 : x < 66 ? 1 : x < X - 1.85 * P ? -1 : 1
            const dx = (received ? 2.74 : 2.35) + 0.64 * u
            const dy = received ? 0.28 + 0.92 * u : 1.42 + 0.94 * u
            const hx = cap(x + P * dx * side, 34, W - 34),
              hy = cap(y - P * dy, 44, H - 12)
            label(hx, hy, '-' + f.v, Math.round(12 + 4 * (1 - u)), received ? '#ff998b' : iv)
            const source = received && player.lastTime === f.time && player.last
            source && g.visible(player, source) && label(hx, hy + 15, hero(source.id), 11, '#ffe1bc')
          }
        }
        ctx.globalAlpha = 1
      }
    }
    ctx.globalAlpha = 1
    const me = g.me,
      distance = rad(me)
    const returning =
      distance > 0.08 &&
      (distance > g.r + 0.01 || (distance > radius(Math.min(g.t + 1.55, 79)) && distance > g.r - 1.22))
    if (returning) {
      const dir = Math.atan2(-me.y * Z, -me.x * P),
        pulse = 0.5 - 0.5 * cos(7.53 * t)
      ctx.save()
      ctx.translate(X, Y)
      ctx.rotate(dir)
      for (let j = 0; j < 2; j++) {
        const h =
          (Math.sin(dir) < -0.667 ? Math.max(5.16 * P, 3.58 * P + 32) : 2.83 * P) +
          j * Math.max(13, 0.68 * P) +
          P * pulse * 0.22
        poly(h, 0, [-5, -9, 6, 0, -5, 9, -10, 9, -1, 0, -10, -9], j ? '#fffadd' : '#80ffed', '#653343', 1.95)
      }
      ctx.restore()
    }
    const labels = []
    if (pickup) {
      const u = cap((g.t - pickup.time) / pickup.life),
        above = Y - 3.7 * P - 36 - 12 * u
      const room = Y - 3.7 * P >= 176
      const x = room ? X : X + Math.max(22, 1.32 * P) + 33,
        y = room ? above : Y - 3.1 * P + 4 - 9 * u
      labels.push({
        x,
        y: y - 5,
        w: 58,
        h: 21,
      })
      ctx.globalAlpha = cap(2.4 * (1 - u))
      label(x, y, tr('coreUp'), 14, gold)
      ctx.globalAlpha = 1
    }
    for (let a of g.alive) {
      if (!g.visible(g.me, a)) {
        continue
      }
      let own = a === g.me,
        x = sx(a.x),
        y =
          sy(a.y) -
          P * ([3, 3.14, 3.14, 3.17, 3.05, 3.11, 3.38, 3.26, 3.11][a.id] + 0.28 * cap(1 - 1.52 * (g.t - a.cast))),
        w = own ? Math.max(43, 2.64 * P) : Math.max(dense ? 26 : 33, P * (dense ? 1.46 : 2.04))
      if (!own) {
        if (x < 0 || x > W || sy(a.y) < 0 || sy(a.y) > H) {
          continue
        }
        let bx = x,
          by = y,
          best = 1e6,
          orient = x < X ? -1 : 1,
          margin = 0.5 * w + (a.cores ? 14 : 3)
        for (let ox of [0, 0.79, -0.79, 1.54, -1.54, 2.25]) {
          for (let dy of [0, -0.78, -1.57, -2.28, 0.64]) {
            let u = cap(bx + ox * orient * w, margin, W - margin),
              v = by + dy * P
            let cost = 0.81 * len(u - bx, v - by) + Math.max(0, dy) * P
            v < 58 && (cost += 90)
            for (let l of labels) {
              Math.abs(l.x - u) < 0.5 * (l.w + w) + 13 && Math.abs(l.y - v) < l.h && (cost += 280)
            }
            for (let o of g.alive) {
              if (g.visible(g.me, o)) {
                let dx = Math.abs(sx(o.x) - u),
                  dy = (sy(o.y) - v) / P
                dx < 0.5 * w + 0.86 * P && dy > -0.11 && dy < 2.81 && (cost += o === g.me ? 1000 : 117)
              }
            }
            if (cost < best) {
              best = cost
              x = u
              y = v
            }
          }
        }
        if (len(x - bx, y - by) > 0.84 * P) {
          let ex = bx + 0.19 * (x - bx),
            ey = sy(a.y) - 2.26 * P
          line(x, y, ex, ey, '#411820aa', 1.85)
          line(x, y, ex, ey, '#ffe8a67a', 0.83)
          ellipse(ex, ey, 1.94, 1.94, hues[a.id], ink, 0.61)
        }
      }
      labels.push({
        x,
        y,
        w,
        h: own ? 32 : 12,
      })
      let col = own ? mint : '#ff5749'
      if (
        x < 0 ||
        x > W ||
        y < -15 ||
        y > H ||
        sx(a.x) < 0.3 * -P ||
        sx(a.x) > W + 0.3 * P ||
        sy(a.y) > H + P ||
        sy(a.y) < 0
      ) {
        continue
      }
      const progress = cap(a.hp / a.max),
        barX = x - 0.5 * w
      ctx.save()
      ctx.lineCap = 'butt'
      ctx.beginPath()
      ctx.roundRect(barX - 2, y - 4.13, w + 4, 8.26, 3.15)
      ctx.fillStyle = ink
      ctx.fill()
      let h = ctx.createLinearGradient(0, y - 2.5, 0, y + 2.5)
      h.addColorStop(0, own ? '#cbfff5' : '#ffb882')
      h.addColorStop(0.28, col)
      h.addColorStop(1, own ? '#16cda2' : '#e62e34')
      let trail = 0
      if (g.t - a.hurt < 0.46) {
        for (let f of g.fx) {
          'hit' === f.type && f.a === a && (trail += f.v * (1 - cap((g.t - f.time - 0.093) / 0.347)))
        }
      }
      ctx.fillStyle = '#ffd096'
      ctx.fillRect(barX, y - 2.49, w * cap(progress + trail / a.max), 4.98)
      if (own && progress < 0.28) {
        ctx.fillStyle = '#ff6960'
        ctx.fillRect(barX - 2, y - 4.2, w + 4, 1.1)
      }
      ctx.fillStyle = h
      ctx.fillRect(barX, y - 2.49, w * progress, 4.98)
      for (let j = 1; j < 4; j++) {
        line(barX + (w * j) / 4, y - 2, barX + (w * j) / 4, y + 2, '#2e13264d', 0.8)
      }
      ctx.restore()
      if (own) {
        label(
          x,
          y - 8,
          (a.hide
            ? g.alive.some((e) => e !== a && g.visible(e, a))
              ? tr('spotted') + ' · '
              : tr(a.inCotton ? 'cotton' : 'stealth') + ' · '
            : '') + Math.ceil(a.hp),
          12,
        )
        returning || poly(x, y - 22 + 1.52 * sin(4.65 * t), [-6, -6, 6, -6, 0, 1], mint, ink, 1.8)
        for (let j = 0; j < 3; j++) {
          let v = x - w / 2 + (j * (w + 2)) / 3
          line(v, y + 7, v + w / 3 - 2, y + 7, ink, 5)
          a.ammo > j && line(v, y + 7, v + (w / 3 - 2) * cap(a.ammo - j), y + 7, gold, 2.7)
        }
      } else {
        a.energy >= 100 && star(x, y - 10, 5, gold)
      }
      if (a.cores > 0) {
        let q = x - w / 2 - 9
        poly(q, y, [0, -8, 7, 0, 0, 8, -7, 0], gold, ink, 1.2)
        label(q, y + 3.8, a.cores, 10)
      }
    }
  }
  function demoHands(g) {
    const a = g.me,
      time = g.t,
      bottom = viewport.bottom
    const r = Math.max(1, Math.min(32, 0.18 * X, 0.14 * (bottom - Y))),
      left = r + 22,
      right = 2 * X - left
    function finger(x, y, fade = 0) {
      ctx.save()
      ctx.globalAlpha = 1 - fade
      ellipse(x, y, 10, 10, '#fff', '#412d5380', 2)
      ellipse(x, y, 14 + 12 * fade, 14 + 12 * fade, null, '#ffffffc9', 2)
      ctx.restore()
    }
    const row = Math.min(bottom - r - 24, Math.max(Y + r, H - 212 - r))
    ellipse(left, row, r, r, '#33244450', '#ffffffab', 1.6)
    finger(left + a.dx * r * 0.72, row + a.dy * r * 0.72)
    ellipse(right, row, 0.82 * r, 0.82 * r, '#e038588f', '#fff5de', 1.6)
    poly(right, row, [-2, -11, 8, -11, 1, -2, 7, -2, -6, 12, -2, 2, -8, 2], iv)
    const age = time - a.releasedAt,
      cast = time - a.cast
    if (a.hold) {
      const power = g.power()
      ellipse(right, row, 0.82 * r, 0.82 * r, null, gold, 4, -PI / 2, tau * power - PI / 2)
      finger(right, row)
    } else {
      age < 0.29 && finger(right, row, cap((age - 0.08) / 0.21))
    }
    if (cast < 0.38) {
      const x = right - 1.24 * r,
        y = row - 1.41 * r
      ellipse(x, y, 0.74 * r, 0.74 * r, gold, iv, 2)
      finger(x, y, cap((cast - 0.13) / 0.25))
    }
  }
  return {
    render: function render(g, clock, demo = !1, opening = 0, cover = !1, photo = null) {
      t = clock
      player = g.me
      let blend = opening * opening * (3 - 2 * opening)
      dense = g.alive.filter((a) => dist(a, player) < 5.7 && g.visible(player, a)).length >= 4
      if (building || scene) {
        try {
          if (building) {
            const next = building.next()
            if (next.done) {
              building = null
              scene = next.value
              scene?.resize(viewport)
            }
          } else if (scene) {
            scene.render(g, t, viewport, blend, cover, photo)
            drawn3d = !0
          }
        } catch (error) {
          fallback(error)
        }
      }
      drawn3d || flat.render(g, t, viewport)
      if (drawn3d && canvas.hidden) {
        canvas.hidden = !1
        paper.hidden = !0
        resizeHud()
        flat.release()
      } else if (!drawn3d && !canvas.hidden) {
        canvas.hidden = !0
        paper.hidden = !1
        resizeHud()
      }
      ctx.clearRect(0, 0, W, H)
      ctx.lineCap = 'round'
      if (cover) {
        burst(X, 0.685 * H, 5 * P, '#fff3ab88')
        for (let j = 0; j < 9; j++) {
          let h = 2.399 * j + 0.073 * t
          star(
            X + 0.366 * W * cos(h),
            H * (0.486 + 0.173 * sin(h)),
            (2 + 0.5 * cos(3.2 * t + j)) * W * 0.0063,
            '#fffcdf',
          )
        }
      }
      if (blend < 0.054) {
        groundFx(g)
        ctx.restore()
        ctx.save()
        ctx.globalCompositeOperation = 'destination-out'
        for (let a of g.alive) {
          if (g.visible(g.me, a)) {
            let x = sx(a.x),
              y = sy(a.y) - 1.54 * P
            ctx.save()
            ctx.translate(x, y)
            ctx.scale(1, 1.43)
            if (P !== fadeScale) {
              fadeScale = P
              fade = ctx.createRadialGradient(0, 0, 0.57 * P, 0, 0, 1.07 * P)
              fade.addColorStop(0, '#000000fb')
              fade.addColorStop(1, '#00000000')
            }
            ellipse(0, 0, 1.17 * P, 1.17 * P, fade)
            ctx.restore()
          }
        }
        ctx.restore()
        airborne(g)
      }
      if (g.trail) {
        forecast(ctx, g.trail, dust, t, viewport)
      } else {
        for (let [x, y, z, q] of dust) {
          let a = ((x + t * (z + 0.2) * 0.019) % 1) * W,
            b = (y + 0.014 * sin(t * q * 3 + 9 * z)) * H
          if (1 === g.theme) {
            ellipse(a, (b + t * (31 + 18 * z)) % H, 1.1 + 1.1 * q, 1.1 + 1.1 * q, '#ffffff86')
          } else if (2 === g.theme) {
            if (q < 0.54) {
              continue
            }
            ctx.save()
            ctx.translate(a + 9 * sin(1.41 * t + 14 * z), (b + t * (21 + 9 * q)) % H)
            ctx.rotate(9 * z + 0.86 * t)
            ellipse(0, 0, 3.9, 0.6 + 1.4 * Math.abs(sin(t + 13 * z)), '#fff1efbc', '#fb91aa83', 0.72)
            ctx.restore()
          } else {
            3 === g.theme
              ? q > 0.4 && star(a, b, 1.3 + 1.48 * q + sin(3 * t + 24 * z), '#fff7b99f')
              : ellipse(a, b, 1.1 + 1.8 * q, 1.4 * q, '#fff1a960')
          }
        }
      }
      if (
        !cover &&
        player.hp > 0 &&
        g.t - player.hurt < 0.3 &&
        player.last &&
        g.visible(player, player.last) &&
        player.lastTime === player.hurt
      ) {
        let a = Math.atan2((player.last.y - player.y) * Z, (player.last.x - player.x) * P)
        ctx.save()
        ctx.translate(X, Y)
        ctx.rotate(a)
        ctx.globalAlpha = 1 - cap((g.t - player.hurt) / 0.3)
        let r = P * (Math.sin(a) < -0.76 ? 1.91 : 2.25)
        ellipse(0, 0, r, r, null, '#742638', 5, -0.56, 0.56)
        ellipse(0, 0, r, r, null, '#ff725c', 3.3, -0.56, 0.56)
        poly(r, 0, [-0.5, -5, 6, 0, -0.5, 5], iv)
        ctx.restore()
      }
      const edge =
        g.t - player.hurt < 0.18
          ? '#ff1f2d94'
          : player.hp / player.max < 0.28 && !cover
            ? '#cc294a47'
            : '#41396213'
      if (edge !== vignetteColor || W !== vignetteW || H !== vignetteH) {
        vignetteColor = edge
        vignetteW = W
        vignetteH = H
        vignette = ctx.createRadialGradient(W / 2, H / 2, 0.21 * H, W / 2, H / 2, 0.61 * H)
        vignette.addColorStop(0, '#49396500')
        vignette.addColorStop(1, edge)
      }
      ctx.fillStyle = vignette
      ctx.fillRect(0, 0, W, H)
      demo || cover || nextBattle(g)
      demo && !cover && demoHands(g)
    },
    resize: function resize(w, h, dpr, safe) {
      W = w
      H = h
      let safeW = w - safe.right,
        safeH = h - safe.top - safe.bottom
      P = Math.min(safeW / 20.6, safeH / 20)
      Z = P * sin(0.817)
      U = P * cos(0.817)
      X = 0.5 * safeW
      Y = safe.top + 0.5 * safeH
      viewport = {
        W,
        H,
        P,
        Z,
        X,
        Y,
        dpr,
        sx,
        sy,
        tilt: 0.817,
        bottom: H - safe.bottom,
      }
      resizeHud()
      scene?.resize(viewport)
    },
    activate: flat.activate,
    upgrade: function upgrade(redraw) {
      window.WebGL2RenderingContext && prepareScene(redraw).catch(fallback)
    },
    get gl() {
      return scene?.gl
    },
  }
}
