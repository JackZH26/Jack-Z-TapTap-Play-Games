// NanoVG's small 2D subset, backed by Canvas. The original game supplies all shapes.
export function installCanvas(lua, canvas, assets) {
  let ctx = canvas.getContext('2d', { alpha: false })
  let viewWidth = 1280
  const resize = () => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    // Keep square world pixels while filling the taller window; cap raster work at 1280x720.
    viewWidth = (720 * w) / h
    const ratio = Math.min(devicePixelRatio || 1, 2, 1280 / w, 720 / h),
      width = Math.round(w * ratio),
      height = Math.round(h * ratio)
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    const resizeView = lua.global.get('GameResize')
    if (resizeView) {
      resizeView(viewWidth)
      lua.global.get('GameDraw')()
    }
  }
  new ResizeObserver(resize).observe(canvas)
  resize()
  let fontSize = 18,
    fillPaint = null,
    strokePaint = null
  const images = [],
    paths = new Map(),
    saved = []
  const add = (name, fn) => lua.global.set(name, fn)
  // Rasterize original procedural tiles once; bounded cache avoids thousands
  // of Lua/JS calls on every frame while keeping tile damage/style in the key.
  const tiles = new Map(),
    targets = []
  let pending = null,
    background = null
  const begin = (surface, x, y) => {
    targets.push([ctx, fontSize, fillPaint, strokePaint])
    ctx = surface.getContext('2d')
    ctx.clearRect(0, 0, surface.width, surface.height)
    ctx.save()
    ctx.translate(x, y)
    fontSize = 18
    fillPaint = null
    strokePaint = null
  }
  const end = () => {
    ctx.restore()
    ;[ctx, fontSize, fillPaint, strokePaint] = targets.pop()
  }
  add('gameTile', (key, x, y, size) => {
    const entry = tiles.get(key)
    if (entry) {
      ctx.drawImage(entry, x - 4, y - 4)
      return true
    }
    pending = { key, x, y, surface: new OffscreenCanvas(size + 8, size + 8) }
    begin(pending.surface, 4, 4)
    return false
  })
  add('gameTileEnd', () => {
    end()
    const { key, x, y, surface } = pending
    pending = null
    if (tiles.size >= 768) tiles.delete(tiles.keys().next().value)
    tiles.set(key, surface)
    ctx.drawImage(surface, x - 4, y - 4)
  })
  add('gameBackground', (stage, time, x, y) => {
    if (
      background &&
      background.stage === stage &&
      time - background.time < 0.5 &&
      Math.abs(x - background.x) < 160 &&
      Math.abs(y - background.y) < 160
    ) {
      ctx.drawImage(background.surface, -64 - (x - background.x) * 0.3, -64 - (y - background.y) * 0.3)
      return true
    }
    background = { stage, time, x, y, surface: background?.surface || new OffscreenCanvas(1408, 848) }
    begin(background.surface, 64, 64)
    return false
  })
  add('gameBackgroundEnd', () => {
    end()
    ctx.drawImage(background.surface, -64, -64)
  })
  add('gameClearCaches', () => {
    tiles.clear()
    background = null
  })
  const imageId = (path) => {
    path = path.replace(/^\.\//, '')
    if (paths.has(path)) return paths.get(path)
    const entry = assets[path] || assets[path.replace(/^assets\//, '')]
    if (!entry) return 0
    const im = new Image()
    const id = images.push({ im, ...entry })
    paths.set(path, id)
    return id
  }
  const color = (r, g, b, a = 255) =>
    `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${Math.max(0, Math.min(1, a / 255))})`
  add('nvgRGB', (r, g, b) => color(r, g, b))
  add('nvgRGBA', color)
  add('nvgBeginFrame', (_, width, height) => {
    ctx.reset()
    ctx.scale(canvas.width / width, canvas.height / height)
    fillPaint = null
    strokePaint = null
    fontSize = 18
    ctx.font = '18px system-ui'
    saved.length = 0
  })
  add('nvgEndFrame', () => {})
  add('nvgSave', () => {
    ctx.save()
    saved.push([fontSize, fillPaint, strokePaint])
  })
  add('nvgRestore', () => {
    ctx.restore()
    ;[fontSize, fillPaint, strokePaint] = saved.pop() || [18, null, null]
  })
  add('nvgBeginPath', () => ctx.beginPath())
  add('nvgClosePath', () => ctx.closePath())
  for (const [n, m] of Object.entries({
    nvgTranslate: 'translate',
    nvgScale: 'scale',
    nvgRotate: 'rotate',
    nvgMoveTo: 'moveTo',
    nvgLineTo: 'lineTo',
    nvgBezierTo: 'bezierCurveTo',
    nvgQuadTo: 'quadraticCurveTo',
    nvgRect: 'rect',
  }))
    add(n, (_, ...args) => ctx[m](...args))
  add('nvgRoundedRect', (_, x, y, w, h, r) =>
    ctx.roundRect(x, y, w, h, Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2))),
  )
  add('nvgCircle', (_, x, y, r) => {
    ctx.moveTo(x + r, y)
    ctx.arc(x, y, Math.max(0, r), 0, Math.PI * 2)
  })
  add('nvgEllipse', (_, x, y, rx, ry) => {
    ctx.moveTo(x + rx, y)
    ctx.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, Math.PI * 2)
  })
  add('nvgArc', (_, x, y, r, a, b, dir) => ctx.arc(x, y, Math.max(0, r), a, b, dir === 2))
  add('nvgFillColor', (_, c) => {
    ctx.fillStyle = c
    fillPaint = null
  })
  add('nvgStrokeColor', (_, c) => {
    ctx.strokeStyle = c
    strokePaint = null
  })
  add('nvgStrokeWidth', (_, w) => {
    ctx.lineWidth = Math.max(0.01, w)
  })
  add('nvgLineCap', (_, v) => {
    ctx.lineCap = ['butt', 'round', 'square'][v] || 'round'
  })
  add('nvgGlobalAlpha', (_, v) => {
    ctx.globalAlpha = Math.max(0, Math.min(1, v))
  })
  add('nvgFill', () => {
    if (fillPaint?.kind === 'image') {
      const { x, y, w, h, angle, id, alpha } = fillPaint,
        entry = images[id - 1],
        im = entry?.im
      if (im && !im.src) im.src = entry.url
      if (im?.complete && im.naturalWidth) {
        ctx.save()
        ctx.clip()
        ctx.translate(x, y)
        ctx.rotate(angle)
        ctx.globalAlpha *= alpha
        ctx.drawImage(im, 0, 0, w, h)
        ctx.restore()
      }
    } else ctx.fill()
  })
  add('nvgStroke', () => ctx.stroke())
  add('nvgLinearGradient', (_, x, y, ex, ey, c1, c2) => {
    const g = ctx.createLinearGradient(x, y, ex, ey)
    g.addColorStop(0, c1)
    g.addColorStop(1, c2)
    return g
  })
  add('nvgRadialGradient', (_, x, y, ir, or, c1, c2) => {
    const g = ctx.createRadialGradient(x, y, Math.max(0, ir), x, y, Math.max(ir + 0.001, or))
    g.addColorStop(0, c1)
    g.addColorStop(1, c2)
    return g
  })
  add('nvgFillPaint', (_, p) => {
    fillPaint = p
    if (p?.kind !== 'image') ctx.fillStyle = p
  })
  add('nvgStrokePaint', (_, p) => {
    strokePaint = p
    ctx.strokeStyle = p
  })
  add('nvgImagePattern', (_, x, y, w, h, angle, id, alpha) => ({
    kind: 'image',
    x,
    y,
    w,
    h,
    angle,
    id,
    alpha,
  }))
  add('nvgCreateImage', (_, path) => imageId(path))
  add('gameImageWidth', (id) => images[id - 1]?.width || 1)
  add('gameImageHeight', (id) => images[id - 1]?.height || 1)
  add('nvgFontSize', (_, size) => {
    fontSize = size
    ctx.font = `${size}px system-ui,"Microsoft YaHei",sans-serif`
  })
  add('nvgTextAlign', (_, flags) => {
    ctx.textAlign = flags & 2 ? 'center' : flags & 4 ? 'right' : 'left'
    ctx.textBaseline = flags & 8 ? 'top' : flags & 16 ? 'middle' : flags & 32 ? 'bottom' : 'alphabetic'
  })
  add('nvgText', (_, x, y, t) => {
    ctx.fillText(String(t), x, y)
    return ctx.measureText(String(t)).width
  })
  add('nvgTextBounds', (_, x, y, t) => ctx.measureText(String(t)).width)
  const lines = (text, w) => {
    const out = []
    let s = ''
    for (const ch of String(text)) {
      if (ch === '\n' || (s && ctx.measureText(s + ch).width > w)) {
        out.push(s)
        s = ch === '\n' ? '' : ch
      } else s += ch
    }
    out.push(s)
    return out
  }
  add('nvgTextBox', (_, x, y, w, t) =>
    lines(t, w).forEach((line, i) => ctx.fillText(line, x, y + i * fontSize * 1.25)),
  )
  add('gameTextHeight', (w, t) => lines(t, w).length * fontSize * 1.25)
  // Each scissor is paired by the original code with save/restore.
  for (const n of ['nvgScissor', 'nvgIntersectScissor'])
    add(n, (_, x, y, w, h) => {
      const p = new Path2D()
      p.rect(x, y, w, h)
      ctx.clip(p)
    })
  add('nvgResetScissor', () => {})
  return {
    ctx,
    resize,
    get viewWidth() {
      return viewWidth
    },
    preload: async (paths) => {
      await Promise.all(
        paths.map(async (p) => {
          const id = imageId(p),
            im = images[id - 1]?.im
          if (im) await im.decode().catch(() => {})
        }),
      )
    },
  }
}
