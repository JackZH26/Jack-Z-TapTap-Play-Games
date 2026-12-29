import { clamp, add, sub, mul, dot, cross, norm, lerp, distance } from './math.js'

import { at, ground } from './track.js'

import { NAMES, RADIUS } from './core.js'

import { PORTALS } from './art.js'

const UP = {
  x: 0,
  y: 1,
  z: 0,
}

export class CloudRenderer {
  constructor(canvas, images, translate = (text) => text) {
    this.translate = translate
    this.canvas = canvas
    this.ctx = canvas.getContext('2d', {
      alpha: !1,
    })
    this.images = images
    this.racerSkins = []
    this.bits = []
    this.race = null
    this.frame = null
    this.patterns = {}
    this.quality = 'full'
    this.maxDpr = 2
    this.lastPaint = 0
    this.stats = {
      frames: 0,
      maxDrawMs: 0,
      faces: 0,
    }
  }
  resize() {
    const r = this.canvas.getBoundingClientRect()
    this.w = r.width
    this.h = r.height
    this.dpr = Math.min(this.maxDpr, globalThis.devicePixelRatio || 1)
    this.canvas.width = Math.round(this.w * this.dpr)
    this.canvas.height = Math.round(this.h * this.dpr)
  }
  setQuality(tier) {
    this.quality = tier
    this.maxDpr =
      {
        reduced: 1.5,
        minimal: 1,
      }[tier] || 2
    this.w && this.resize()
  }
  reset(race) {
    this.race = race
    this.bits = []
    this.eye = null
    this.forward = null
    this.flightHeading = null
    this.follow(race, 0, !0)
    this.props = []
    for (let i = 45; i < race.track.points.length - 1; i += 55) {
      const p = race.track.points[i],
        side = i % 2 ? 1 : -1,
        q = add(p, mul(p.r, side * (p.w + 8)))
      q.y -= 8
      let clear = !0
      for (const other of race.track.points) {
        if (Math.hypot(q.x - other.x, q.z - other.z) < other.w + 3) {
          clear = !1
          break
        }
      }
      clear &&
        this.props.push({
          p: q,
          key: ['grass-island', 'rock-island', 'windmill', 'cloud0', 'cloud1', 'cloud2', 'kiosk', 'balloon'][
            i % 8
          ],
          width: 4,
          height: 3,
        })
    }
  }
  follow(race, dt, snap = !1, reduced = !1) {
    const r = race.racers[0],
      future = ground(race.track, Math.min(race.track.length, r.s + 21.6), 0),
      delta = sub(future, r.p),
      seek = Math.hypot(delta.x, delta.z) > 0.01 ? delta : at(race.track, r.s).t
    const raw = 'air' === r.status ? this.flightHeading || r.flightForward : seek,
      T = norm({
        x: raw.x,
        y: 0,
        z: raw.z,
      }),
      p = r.p,
      blend = snap ? 1 : 1 - Math.exp(-8 * dt)
    const boost = 'air' !== r.status || reduced ? 0 : 1.2,
      eye = add(sub(p, mul(T, 14)), {
        x: 0,
        y: 14 + boost,
        z: 0,
      }),
      target = add(p, mul(T, 2))
    this.eye = this.eye ? lerp(this.eye, eye, blend) : eye
    const forward = norm(sub(target, this.eye))
    this.forward = this.forward ? norm(lerp(this.forward, forward, blend)) : forward
    this.right = norm(cross(this.forward, UP))
    this.up = norm(cross(this.right, this.forward))
    this.f = Math.min(this.h / (2 * Math.tan(Math.PI / 8)), (19.8 * this.w) / 10)
    this.frame = {
      eye: this.eye,
      forward: this.forward,
      right: this.right,
      up: this.up,
      f: this.f,
    }
  }
  camera(p) {
    const d = sub(p, this.eye)
    return {
      x: dot(d, this.right),
      y: dot(d, this.up),
      z: dot(d, this.forward),
    }
  }
  project(p) {
    const q = this.camera(p)
    return q.z > 0.35
      ? {
          x: this.w / 2 + (q.x * this.f) / q.z,
          y: 0.48 * this.h - (q.y * this.f) / q.z,
          z: q.z,
          scale: this.f / q.z,
        }
      : null
  }
  clip(vertices) {
    let result = []
    for (let i = 0; i < vertices.length; i++) {
      const a = vertices[i],
        b = vertices[(i + 1) % vertices.length],
        inside = a.z >= 0.35,
        next = b.z >= 0.35
      inside && result.push(a)
      if (inside !== next) {
        const t = (0.35 - a.z) / (b.z - a.z)
        result.push({
          x: a.x + (b.x - a.x) * t,
          y: a.y + (b.y - a.y) * t,
          z: 0.35,
          u: a.u + (b.u - a.u) * t,
          v: a.v + (b.v - a.v) * t,
        })
      }
    }
    return result
  }
  face(world, uv, kind, ink = null) {
    let verts = [],
      near = !1,
      visibleDepth = !1,
      inside = !1
    for (let i = 0; i < world.length; i++) {
      const q = this.camera(world[i])
      q.u = uv[i][0]
      q.v = uv[i][1]
      verts.push(q)
      q.z < 0.35 ? (near = !0) : (inside = !0)
      q.z <= 110 && (visibleDepth = !0)
    }
    if (!inside || !visibleDepth) {
      return null
    }
    near && (verts = this.clip(verts))
    if (verts.length < 3) {
      return null
    }
    let left = 1 / 0,
      right = -1 / 0,
      top = 1 / 0,
      bottom = -1 / 0,
      depth = 0
    for (const q of verts) {
      q.x = this.w / 2 + (q.x * this.f) / q.z
      q.y = 0.48 * this.h - (q.y * this.f) / q.z
      depth += q.z
      left = Math.min(left, q.x)
      right = Math.max(right, q.x)
      top = Math.min(top, q.y)
      bottom = Math.max(bottom, q.y)
    }
    return right < 0 || left > this.w || bottom < 0 || top > this.h
      ? null
      : {
          type: 'face',
          p: verts,
          z: depth / verts.length,
          kind,
          ink,
        }
  }
  polygon(points) {
    const c = this.ctx
    c.beginPath()
    c.moveTo(points[0].x, points[0].y)
    for (let i = 1; i < points.length; i++) {
      c.lineTo(points[i].x, points[i].y)
    }
    c.closePath()
  }
  textured(points, key, base) {
    const c = this.ctx,
      im = this.images[key]
    if (!im) {
      this.polygon(points)
      c.fillStyle = base
      c.fill()
      return
    }
    this.polygon(points)
    c.fillStyle = base
    c.fill()
    this.patterns[key] || (this.patterns[key] = c.createPattern(im, 'repeat'))
    const d = this.dpr,
      pattern = this.patterns[key],
      p = points[0]
    c.fillStyle = pattern
    for (let i = 1; i < points.length - 1; i++) {
      const q = points[i],
        r = points[i + 1],
        qv_rv = q.v - r.v,
        rv_pv = r.v - p.v,
        pv_qv = p.v - q.v,
        den = p.u * qv_rv + q.u * rv_pv + r.u * pv_qv
      if (Math.abs(den) < 1e-8) {
        continue
      }
      const ru_qu = r.u - q.u,
        pu_ru = p.u - r.u,
        qu_pu = q.u - p.u,
        k0 = q.u * r.v - r.u * q.v,
        k1 = r.u * p.v - p.u * r.v,
        k2 = p.u * q.v - q.u * p.v
      c.setTransform(
        (d * (p.x * qv_rv + q.x * rv_pv + r.x * pv_qv)) / den,
        (d * (p.y * qv_rv + q.y * rv_pv + r.y * pv_qv)) / den,
        (d * (p.x * ru_qu + q.x * pu_ru + r.x * qu_pu)) / den,
        (d * (p.y * ru_qu + q.y * pu_ru + r.y * qu_pu)) / den,
        (d * (p.x * k0 + q.x * k1 + r.x * k2)) / den,
        (d * (p.y * k0 + q.y * k1 + r.y * k2)) / den,
      )
      c.beginPath()
      c.moveTo(p.u, p.v)
      c.lineTo(q.u, q.v)
      c.lineTo(r.u, r.v)
      c.closePath()
      c.fill()
    }
    c.setTransform(d, 0, 0, d, 0, 0)
  }
  emit(event, reduced) {
    if (!['takeoff', 'land', 'bump', 'finish', 'fall'].includes(event.type)) {
      return
    }
    const r = this.race.racers[event.id]
    if (!r || (event.id && distance(r.p, this.race.racers[0].p) > 8)) {
      return
    }
    0 === event.id &&
      'takeoff' === event.type &&
      (this.flightHeading = norm({
        x: this.forward.x,
        y: 0,
        z: this.forward.z,
      }))
    0 === event.id && 'land' === event.type && (this.flightHeading = null)
    const count =
      'minimal' === this.quality
        ? 0
        : Math.ceil(
            (reduced
              ? 2
              : 'finish' === event.type
                ? 28
                : 'land' === event.type
                  ? 8
                  : 'bump' === event.type
                    ? 2
                    : 4) / ('reduced' === this.quality ? 2 : 1),
          )
    for (let i = 0; i < count; i++) {
      const angle = 2.4 * i
      this.bits.push({
        p: {
          ...r.p,
        },
        v: {
          x: 2 * Math.cos(angle),
          y: 1 + (i % 3) * 0.4,
          z: 2 * Math.sin(angle),
        },
        age: 0,
        life: 'finish' === event.type ? 0.8 : 0.35,
        color: i % 2 ? '#FFF5DC' : '#E47E66',
      })
    }
    this.bits = this.bits.slice(-64)
  }
  sprite(item) {
    const c = this.ctx,
      p = item.project,
      image = this.images[item.key]
    if (!image || !p) {
      return
    }
    const width = item.width * p.scale,
      height = item.height * p.scale
    c.save()
    c.translate(p.x, p.y)
    item.lean && c.rotate(item.lean)
    c.drawImage(image, -width * (item.anchorX ?? 0.5), -height, width, height)
    c.restore()
  }
  racerVisual(r, skin) {
    const selected = r.id ? r.skin : skin
    let visible = this.images['ground' + selected] ? selected : this.racerSkins[r.id]
    this.images['ground' + visible] || (visible = [0, 1, 2, 3, 4, 5].find((i) => this.images['ground' + i]))
    if (void 0 === visible) {
      return null
    }
    this.racerSkins[r.id] = visible
    const wanted = ('air' === r.status ? 'flight' : 'ground') + visible,
      key = this.images[wanted] ? wanted : 'ground' + visible,
      image = this.images[key],
      width = key.startsWith('flight') ? 1.12 : 0.7
    return {
      key,
      width,
      height: (width * image.height) / image.width,
    }
  }
  racer(r, race, skin, reduced) {
    const p = this.project(r.p)
    if (!p || p.x < -70 || p.x > this.w + 70 || p.y < -90 || p.y > this.h + 90) {
      return null
    }
    const visual = this.racerVisual(r, skin)
    if (!visual) {
      return null
    }
    const { key, width, height } = visual
    const direction = 'air' === r.status ? r.flightForward : at(race.track, r.s).t,
      ahead = this.project(add(r.p, direction)),
      heading = ahead ? Math.atan2(ahead.x - p.x, -(ahead.y - p.y)) : 0
    return {
      type: 'racer',
      z: p.z - 0.015,
      r,
      project: p,
      key,
      width,
      height,
      lean: heading - 0.3 + (reduced ? 0 : ((clamp(r.vd || 0, -5, 5) * Math.PI) / 180) * 1.8),
    }
  }
  draw(race, dt, settings, skin, prediction = null) {
    if (!this.w || !this.h) {
      return
    }
    const begin = performance.now()
    this.follow(race, dt, !1, settings.reduced)
    const c = this.ctx
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    const sky = this.images['sky' + race.track.theme]
    c.fillStyle = ['#C9E8F1', '#BBDDDD', '#EACBBF'][race.track.theme]
    c.fillRect(0, 0, this.w, this.h)
    sky && c.drawImage(sky, 0, 0, this.w, this.h)
    const draw = [],
      player = race.racers[0]
    if ('minimal' !== this.quality) {
      for (const prop of this.props) {
        const project = this.project(prop.p)
        project &&
          project.z < 105 &&
          draw.push({
            type: 'sprite',
            ...prop,
            key: prop.key,
            project,
            z: project.z,
          })
      }
    }
    const points = race.track.points
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i],
        b = points[i + 1]
      if (Math.hypot(a.x - player.p.x, a.z - player.p.z) > 95) {
        continue
      }
      const l0 = add(a, mul(a.r, -a.w)),
        r0 = add(a, mul(a.r, a.w)),
        l1 = add(b, mul(b.r, -b.w)),
        r1 = add(b, mul(b.r, b.w)),
        v0 = 24 * a.s,
        v1 = 24 * b.s,
        u = 48 * a.w
      const top = this.face(
        [l0, r0, r1, l1],
        [
          [0, v0],
          [u, v0],
          [u, v1],
          [0, v1],
        ],
        'rail',
      )
      if (top) {
        top.edges = [
          [this.project(l0), this.project(l1)],
          [this.project(r0), this.project(r1)],
        ]
        draw.push(top)
      }
      for (const [p, q] of [
        [l0, l1],
        [r1, r0],
      ]) {
        const side = this.face(
          [
            p,
            q,
            add(q, {
              x: 0,
              y: -0.22,
              z: 0,
            }),
            add(p, {
              x: 0,
              y: -0.22,
              z: 0,
            }),
          ],
          [
            [v0, 0],
            [v1, 0],
            [v1, 10],
            [v0, 10],
          ],
          'edge',
        )
        side && draw.push(side)
      }
    }
    for (const q of race.track.shortcuts) {
      const f = at(race.track, q.takeoffS - 22),
        p = add(f, mul(f.r, f.w + 0.7)),
        project = this.project(p)
      project &&
        project.z < 90 &&
        draw.push({
          type: 'sprite',
          p,
          key: 'flag',
          project,
          z: project.z,
          width: 0.6,
          height: 1.3,
        })
    }
    const end = at(race.track, race.track.length),
      ep = this.project(end),
      portal = PORTALS[race.track.theme]
    ep &&
      ep.z < 100 &&
      draw.push({
        type: 'sprite',
        key: 'station' + race.track.theme,
        project: ep,
        z: ep.z + 0.01,
        width: (2 * end.w) / portal.width,
        height: 4.5 / (1 - portal.top),
        anchorX: portal.center,
      })
    const stripeAt = at(race.track, race.track.length - 0.8),
      up = {
        x: 0,
        y: 0.012,
        z: 0,
      },
      stripe = [
        add(add(stripeAt, mul(stripeAt.r, -stripeAt.w)), up),
        add(add(stripeAt, mul(stripeAt.r, stripeAt.w)), up),
        add(add(end, mul(end.r, end.w)), up),
        add(add(end, mul(end.r, -end.w)), up),
      ],
      finishFace = this.face(
        stripe,
        [
          [0, 0],
          [128, 0],
          [128, 24],
          [0, 24],
        ],
        'paper',
      )
    finishFace && draw.push(finishFace)
    for (const r of race.racers) {
      if (r.alive || 'finished' === r.status) {
        const item = this.racer(r, race, skin, settings.reduced)
        item && draw.push(item)
      }
    }
    if (prediction) {
      const project = this.project(prediction.point)
      project &&
        draw.push({
          type: 'prediction',
          z: project.z - 0.025,
          point: prediction.point,
          frame: at(race.track, prediction.s),
        })
    }
    draw.sort((a, b) => b.z - a.z)
    for (const item of draw) {
      if ('face' === item.type) {
        this.textured(
          item.p,
          item.kind,
          'rail' === item.kind ? '#F3B95F' : 'paper' === item.kind ? '#FFF5DC' : '#8E663B',
        )
        if ('rail' === item.kind) {
          c.strokeStyle = '#8E663B'
          c.lineWidth = 1.4
          for (const [a, b] of item.edges) {
            if (a && b) {
              c.beginPath()
              c.moveTo(a.x, a.y)
              c.lineTo(b.x, b.y)
              c.stroke()
            }
          }
        }
      } else if ('sprite' === item.type) {
        this.sprite(item)
      } else if ('racer' === item.type) {
        const { r, project: p } = item
        if ('track' === r.status || 'finished' === r.status) {
          c.fillStyle = '#4B443329'
          c.beginPath()
          c.ellipse(p.x, p.y, RADIUS * p.scale, 0.12 * p.scale, 0, 0, 2 * Math.PI)
          c.fill()
        }
        this.sprite(item)
        if (r.id && p.z < 40 && this.h >= 390) {
          c.font = '9px ui-rounded,system-ui,sans-serif'
          c.textAlign = 'center'
          const y = p.y - item.height * p.scale - 5
          c.fillStyle = '#FFF5DCEB'
          c.fillRect(p.x - 24, y - 10, 48, 13)
          c.fillStyle = '#27434A'
          c.fillText(this.translate(NAMES[r.id]) + ' AI', p.x, y)
        }
      } else if ('prediction' === item.type) {
        const poly = []
        for (let i = 0; i <= 24; i++) {
          const a = (i / 24) * Math.PI * 2,
            q = add(item.point, add(mul(item.frame.r, 0.48 * Math.cos(a)), mul(item.frame.t, 0.48 * Math.sin(a))))
          q.y += 0.015
          const p = this.project(q)
          p && poly.push(p)
        }
        if (poly.length > 2) {
          this.polygon(poly)
          c.strokeStyle = '#FFF5DC'
          c.lineWidth = 4
          c.stroke()
          c.strokeStyle = '#1F6B78'
          c.lineWidth = 2
          c.setLineDash([4, 3])
          c.stroke()
          c.setLineDash([])
        }
      }
    }
    const p = this.project(player.p)
    if (p && player.alive) {
      const visual = this.racerVisual(player, skin),
        h = visual ? visual.height * p.scale : 32,
        y = p.y - h - 14
      c.fillStyle = '#1F6B78'
      c.beginPath()
      c.moveTo(p.x, y + 10)
      c.lineTo(p.x - 4, y + 4)
      c.lineTo(p.x + 4, y + 4)
      c.closePath()
      c.fill()
      c.fillStyle = '#FFF5DC'
      c.fillRect(p.x - 12, y - 10, 24, 14)
      c.fillStyle = '#1F6B78'
      c.font = '10px ui-rounded,system-ui,sans-serif'
      c.textAlign = 'center'
      c.fillText(this.translate('你'), p.x, y + 1)
    }
    for (const bit of this.bits) {
      bit.age += dt
      bit.p = add(bit.p, mul(bit.v, dt))
      bit.v.y -= 3 * dt
      const p = this.project(bit.p)
      if (p) {
        c.globalAlpha = Math.max(0, 1 - bit.age / bit.life)
        c.fillStyle = bit.color
        c.fillRect(p.x - 2, p.y - 1, 4, 2)
      }
    }
    c.globalAlpha = 1
    this.bits = this.bits.filter((b) => b.age < b.life)
    if ('fallen' === player.status) {
      const p = this.project(player.p)
      const image = this.images.balloon
      p && image && c.drawImage(image, p.x - 18, p.y - 54, 36, 50)
    }
    this.stats.frames++
    this.stats.maxDrawMs = Math.max(this.stats.maxDrawMs, performance.now() - begin)
    this.stats.faces = draw.filter((x) => 'face' === x.type).length
    this.lastPaint = performance.now()
  }
  diagnostics(race) {
    const r = race.racers[0],
      look = this.project(
        ground(race.track, Math.min(race.track.length, ('air' === r.status ? r.sTakeoff : r.s) + 21.6), 0),
      ),
      body = this.project(r.p)
    return {
      w: this.w,
      h: this.h,
      f: this.f,
      body,
      lookahead21_6: look,
      stats: {
        ...this.stats,
      },
    }
  }
}

