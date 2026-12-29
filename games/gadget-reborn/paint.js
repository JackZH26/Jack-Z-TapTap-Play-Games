import { clamp, ease, ready } from './assembly.js'

const tau = 2 * Math.PI

export function fitCanvas(c) {
  const w = c.clientWidth,
    h = c.clientHeight,
    d = Math.min(2.5, window.devicePixelRatio || 1)
  if (!w || !h) {
    return
  }
  if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) {
    c.width = Math.round(w * d)
    c.height = Math.round(h * d)
  }
  const g = c.getContext('2d')
  g.setTransform(d, 0, 0, d, 0, 0)
  g.clearRect(0, 0, w, h)
  return g
}

export function icon(c, atlas, p) {
  const g = fitCanvas(c)
  if (!g || !atlas) {
    return
  }
  const s = Math.min(c.clientWidth / p.rect[2], c.clientHeight / p.rect[3])
  g.translate(c.clientWidth / 2, c.clientHeight / 2)
  g.rotate(p.kind ? -0.078 : 0)
  g.scale(0.955 * s, 0.955 * s)
  g.drawImage(atlas, ...p.rect, -p.rect[2] / 2, -p.rect[3] / 2, p.rect[2], p.rect[3])
}

export function coords(c) {
  const { width: w, height: h, left, top } = c.getBoundingClientRect(),
    unit = Math.min(w, h) / 102
  return {
    unit,
    cx: w / 2,
    cy: h / 2,
    left,
    top,
    x: (x) => (x - left - w / 2) / unit + 50,
    y: (y) => (y - top - h / 2) / unit + 50,
  }
}

const circular =
  /^(screw|long|audio|coil|driver|knob|fan|blades|guard|grate|cup|cushion|buttons|silicone|barrel|optic|rim|lens|glass|finder|wheelhub|reel|roller|drum|tub|seal|door|pump|valve)$/

function path(g, p, margin = 0) {
  let w = p.w + margin,
    h = p.h + margin
  g.beginPath()
  if ('watch' === p.kind) {
    let x = w / 2,
      y = h / 2
    g.moveTo(-17, -29)
    g.arcTo(-17, -y, 0, -y, 8)
    g.arcTo(17, -y, 17, -28, 8)
    g.lineTo(17, -29)
    g.arcTo(x, -29, x, 0, 10)
    g.arcTo(x, 29, 17, 29, 10)
    g.lineTo(17, 29)
    g.arcTo(17, y, 0, y, 8)
    g.arcTo(-17, y, -17, 29, 8)
    g.lineTo(-17, 29)
    g.arcTo(-x, 29, -x, 0, 10)
    g.arcTo(-x, -29, -17, -29, 10)
    g.closePath()
  } else {
    circular.test(p.kind)
      ? g.arc(0, 0, 0.5 * w, 0, tau)
      : g.roundRect(-w / 2, -h / 2, w, h, Math.min(w / 4, h / 4, 5))
  }
}

function target(g, p, bright, lit, clock) {
  g.save()
  g.translate(p.x, p.y)
  const wide = p.w * p.h > 2600 || 'frame' === p.kind,
    hole = p.w < 10 && p.h < 10
  path(g, p, 0.68)
  if (!wide) {
    g.fillStyle = '#30564c68'
    g.fill()
    g.strokeStyle = '#182d2d70'
    g.lineWidth = 1.15
    g.stroke()
    if (hole) {
      g.beginPath()
      g.arc(0, 0, 0.28 * p.w, 0, tau)
      g.fillStyle = '#231914'
      g.fill()
    }
  }
  if (!wide && !hole && 'pcb' === p.kind) {
    g.fillStyle = '#ffc56c'
    for (let s of [-1, 1]) {
      for (let i = -2; i <= 2; i++) {
        g.fillRect(s * p.w * 0.46 - 0.45, i * p.h * 0.14 - 0.36, 0.9, 0.72)
      }
    }
  }
  path(g, p, 1.25)
  g.setLineDash(bright ? [] : [2.1, 1.63])
  g.lineWidth = lit || bright ? 0.83 : 0.5
  g.strokeStyle = bright ? '#fffbc9' : lit ? '#ffdd6b' : '#eaffeba1'
  if (lit || bright) {
    g.shadowBlur = 8
    g.shadowColor = '#ffe784'
    g.fillStyle = '#ffe37218'
    g.fill()
  }
  g.stroke()
  if (lit && !bright) {
    g.globalAlpha = 0.45 + 0.24 * Math.cos(4 * clock)
    path(g, p, 3.8)
    g.stroke()
  }
  const ink = ['blue', 'pink', 'yellow', 'black'].indexOf(p.kind)
  if (ink >= 0) {
    g.setLineDash([])
    g.fillStyle = ['#6ed1ff', '#ff9ca6', '#ffce62', '#292632'][ink]
    g.fillRect(0.43 * -p.w, 0.42 * -p.h, 0.86 * p.w, 0.84 * p.h)
    g.fillStyle = 3 === ink ? 'white' : '#50392f'
    for (let i = 0; i <= ink; i++) {
      g.fillRect(2 * (i - ink / 2) - 0.55, -2, 1.1, 4)
    }
  }
  if ('long' === p.kind || 'screw' === p.kind) {
    g.fillStyle = '#fff4be'
    g.font = 'bold 4px Arial'
    g.textAlign = 'center'
    g.fillText('long' === p.kind ? '×' : '+', 0, 1.45)
  }
  g.restore()
}

function drawPiece(g, a, p, lift = 0) {
  const w = p.w + 4,
    h = p.h + 4
  g.save()
  g.shadowColor = '#19152677'
  g.shadowBlur = lift ? 11 : 4
  g.shadowOffsetY = lift ? 10 : 3
  g.drawImage(a, ...p.rect, -w / 2, -h / 2, w, h)
  g.restore()
}

function gleam(g, p, t) {
  if (t > 1) {
    return
  }
  g.save()
  path(g, p)
  g.clip()
  let x = (t - 0.5) * p.w * 1.8
  g.rotate(-0.35)
  let l = g.createLinearGradient(x - 7, 0, x + 7, 0)
  l.addColorStop(0, '#ffffff00')
  l.addColorStop(0.48, '#fffffc7a')
  l.addColorStop(1, '#ffffff00')
  g.fillStyle = l
  g.fillRect(x - 8, -100, 16, 200)
  g.restore()
}

export function bench(c, s) {
  const g = fitCanvas(c)
  if (!g || !s.atlas) {
    return
  }
  const { unit, cx, cy } = coords(c),
    a = s.atlas,
    level = s.level
  g.translate(cx, cy)
  g.scale(unit, unit)
  if (s.finish >= 0) {
    const progress = clamp(s.finish / level.duration)
    const size = 100
    g.save()
    let light = g.createRadialGradient(0, 0, 8, 0, 0, 52)
    light.addColorStop(0, '#fffddd92')
    light.addColorStop(1, '#fffacc00')
    g.fillStyle = light
    g.fillRect(-54, -54, 108, 108)
    if (!s.calm) {
      for (let i = 0; i < 11; i++) {
        let b = (tau * i) / 11,
          d = 39 + 5 * Math.cos(7.5 * i + 1.83 * s.clock)
        const x = Math.cos(b) * d,
          y = Math.sin(b) * d
        g.fillStyle = i % 2 ? '#ffffe1' : '#ffe58b'
        g.beginPath()
        for (let j = 0; j < 8; j++) {
          let len = (j % 2 ? 0.4 : 1.8) * (0.76 + 0.38 * Math.sin(i + 4 * s.clock))
          g.lineTo(x + Math.cos((j * tau) / 8) * len, y + Math.sin((j * tau) / 8) * len)
        }
        g.fill()
      }
    }
    g.restore()
    g.shadowColor = '#25332367'
    g.shadowOffsetY = 11
    g.shadowBlur = 16
    if (s.render && s.live && !s.slow) {
      try {
        const c3 = s.render(
          level.model,
          Math.min(1050, Math.round(unit * size * Math.min(devicePixelRatio, 2))),
          progress,
          s.yaw,
          s.photo,
          s.calm,
        )
        g.drawImage(c3, -50, -50, 100, 100)
        return
      } catch {
        s.live = !1
        s.render = null
      }
    }
    if (s.motion) {
      const frame = Math.round(11 * (s.calm ? 1 : progress)),
        w = s.motion.width / 4
      g.drawImage(s.motion, (frame % 4) * w, Math.floor(frame / 4) * w, w, w, -50, -50, 100, 100)
    } else {
      g.drawImage(a, ...level.rect, -47, -47, 94, 94)
    }
    return
  }
  s.flip > 0 && g.scale(1 - 0.9 * Math.sin((Math.PI * s.flip) / 0.36), 1)
  g.translate(-50, -50)
  if (!s.done.size) {
    const p = level.pieces[0]
    g.save()
    g.translate(p.x, p.y)
    g.globalAlpha = 0.49 + 0.044 * Math.sin(3 * s.clock)
    drawPiece(g, a, p)
    g.restore()
  }
  const washer = 0 === level.model
  if (washer && 2 === s.tray) {
    g.save()
    g.translate(50, 50)
    g.scale(1, 0.76)
    drawPiece(g, a, level.pieces[0])
    g.restore()
  }
  for (const p of level.pieces) {
    if (
      s.done.has(p.id) &&
      s.anim?.p !== p &&
      (!washer || !((1 === s.tray && 0 === p.tray && p.id > 1) || (2 === s.tray && 2 !== p.tray)))
    ) {
      g.save()
      g.translate(p.x, p.y)
      drawPiece(g, a, p)
      g.restore()
    }
  }
  const open = s.open
  if (!s.anim) {
    for (let p of open) {
      const selected = s.pick?.name === p.name,
        lit = s.help === p || (!s.done.size && 1 === p.id) || (18 === level.model && selected && ready(p, s.done))
      ;(s.done.size || 1 === p.id) &&
        (selected || lit || ready(p, s.done)) &&
        target(g, p, p === s.hover, lit, s.clock)
    }
  }
  if (s.reject) {
    let { p, x, y, left } = s.reject
    g.save()
    g.translate(x + 1.6 * Math.sin(31 * left), y - 29 * left)
    g.globalAlpha = clamp(6 * left)
    g.rotate(0.61 * -left)
    g.scale(0.81, 0.81)
    drawPiece(g, a, p, !0)
    g.restore()
  }
  if (s.anim) {
    let { p, age, duration, from } = s.anim,
      u = clamp(age / duration),
      thread = /螺丝/.test(p.name)
    let d = ease(u * (thread ? 3 : 1.4)),
      z = 1 - u
    g.save()
    g.translate(p.x + (from.x - p.x) * (1 - d), p.y + (from.y - p.y) * (1 - d) - 4 * z)
    if (!s.calm) {
      g.rotate(thread ? 2.5 * -tau * (1 - ease(u)) : -0.108 * z)
      if (/线/.test(p.name)) {
        g.save()
        g.beginPath()
        g.rect(0.5 * -p.w - 2, 0.5 * -p.h - 2, p.w + 4, (p.h + 4) * (0.14 + 0.86 * d))
        g.clip()
        drawPiece(g, a, p, u < 0.7)
        g.restore()
        g.restore()
        return
      }
      let k = 1 + 0.155 * z - 0.034 * Math.sin(Math.PI * clamp((u - 0.7) / 0.3))
      g.scale(k, k * (1 - ('pcb' === p.kind ? 0.26 : 0.082) * z))
    }
    drawPiece(g, a, p, u < 0.69)
    s.calm || gleam(g, p, u)
    g.restore()
  }
  if (s.spark && s.spark.ttl > 0 && !s.calm) {
    const { p, ttl } = s.spark
    g.save()
    g.translate(p.x, p.y)
    g.strokeStyle = '#fff6a5'
    g.lineWidth = 0.79
    g.lineCap = 'round'
    g.globalAlpha = clamp(5 * ttl)
    for (let j = 0; j < 8; j++) {
      let b = 0.785 * j,
        d = Math.min(23, 0.5 * p.w) + 19 * (0.32 - ttl)
      g.beginPath()
      g.moveTo(Math.cos(b) * d, Math.sin(b) * d)
      g.lineTo(Math.cos(b) * (d + 2.6), Math.sin(b) * (d + 2.6))
      g.stroke()
    }
    g.restore()
  }
}

export function overlay(canvas, s) {
  const g = fitCanvas(canvas)
  if (!g) {
    return
  }
  const d = s.drag || s.ghost
  if (!d) {
    return
  }
  let { left, top } = canvas.getBoundingClientRect()
  g.translate(d.x - left, d.y - top)
  let k = d.scale
  g.scale(k, k)
  drawPiece(g, s.atlas, d.p, !0)
  if (s.ghost && !s.drag) {
    g.scale(1 / k, 1 / k)
    g.translate(0, 15)
    g.fillStyle = '#ffffffeb'
    g.shadowColor = '#372b2388'
    g.shadowBlur = 6
    g.beginPath()
    g.arc(0, 0, 11, 0, tau)
    g.fill()
    g.strokeStyle = 'white'
    g.lineWidth = 2
    g.beginPath()
    g.arc(0, 0, 16, 0, tau)
    g.stroke()
  }
}
