import { create, parts, step, separate } from './physics.js'

function el(parent, name, attrs = {}, label) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', name)
  for (const [key, value] of Object.entries(attrs)) {
    node.setAttribute(key, value)
  }
  null != label && (node.textContent = label)
  parent.append(node)
  return node
}

function block(parent, c, txt = '', tag = 'div') {
  const d = document.createElement(tag)
  d.className = c
  d.textContent = txt
  parent.append(d)
  return d
}

function svg(parent, w, h, kind) {
  return el(parent, 'svg', {
    viewBox: '0 0 ' + w + ' ' + h,
    class: kind,
    'aria-hidden': 'true',
    fill: 'none',
  })
}

const path = (s, d, stroke, width = 1, attrs = {}) =>
  el(s, 'path', {
    d,
    stroke,
    'stroke-width': width,
    ...attrs,
  })

const text = (s, x, y, label, col = 'var(--dim)', size = 11, anchor = 'start') =>
  el(
    s,
    'text',
    {
      x,
      y,
      'font-size': size,
      'text-anchor': anchor,
      fill: col,
    },
    label,
  )

const clamp = (x) => Math.max(0, Math.min(1, x))

const mint = 'var(--ion)',
  gold = 'var(--sun)',
  bad = 'var(--danger)',
  soft = 'var(--dim)'

const art = [
  'M9 4h14v6H9zM6 11h20M11 11L5 26h22l-6-15M13 14l-2 9m8-9 2 9M6 29h20M16 3V1',
  'M9 8q0-5 7-5t7 5v16q0 5-7 5t-7-5ZM8 9h16M8 23h16M13 5v22M19 14v4',
  'M12 24V9l4-6 4 6v15ZM4 25V14l2-4 2 4v11zm20 0V14l2-4 2 4v11zM11 28h10M8 17h4m8 0h4',
  'M8 5h16v14H8zM7 8h18M8 16h16M13 19l-3 8h12l-3-8M16 9v6',
  'M7 27V15Q7 9 16 2Q25 9 25 15V27ZM7 23h18M16 2v21M4 29h24',
  'M5 7h22v20H5ZM3 3h26v5H3zM12 13h8M9 20h14',
  'M8 13h16v14H8zM11 13V9a5 5 0 0 1 10 0v4M16 18v4',
  'M4 16h22m-8-8 8 8-8 8',
  'M16 2 5 13v14h22V13ZM12 27v-9h8v9M2 28h28',
  'M16 3q6 4 6 14v7H10v-7Q10 7 16 3ZM10 16l-4 6v4l4-2m12-8 4 6v4l-4-2M14 27v3m4-3v3',
  'M4 12V4h8m8 0h8v8M4 20v8h8m8 0h8v-8M11 16h10m-5-5v10',
  'M11 12a7 7 0 1 0 14 0 7 7 0 1 0-14 0Zm2 5L3 23m13-4L6 29m13-10-8 11m11-12-6 12',
  'M5 8a11 4 0 1 1 22 0 11 4 0 1 1-22 0ZM5 8v15c0 6 22 6 22 0V8M5 13c0 6 22 6 22 0M5 18c0 6 22 6 22 0',
  'M5 16h22M12 9l-7 7 7 7m8-14 7 7-7 7',
  'M16 2v8M16 22v8M2 16h8m12 0h8M6 16a10 10 0 1 0 20 0 10 10 0 1 0-20 0',
  'M7 21l9-9 9 9M7 13l9-9 9 9M16 16v13',
]

export function icon(btn, i) {
  const s = svg(btn, 32, 32, 'glyph')
  path(s, art[i], 'currentColor', 1.65, {
    'stroke-linejoin': 'round',
    'stroke-linecap': 'round',
  })
  btn.prepend(s)
}

export function initHUD() {
  document.querySelectorAll('#deck button').forEach((b, i) => icon(b, 8 + i))
  icon(document.querySelector('#grip'), 13)
  icon(document.querySelector('#socket'), 14)
}

function point(x, y, r, a) {
  return [(x + r * Math.cos(a)).toFixed(2), (y + r * Math.sin(a)).toFixed(2)].join(' ')
}

function dial(parent, value, limit, color, gate = 0) {
  const s = svg(parent, 100, 75, 'meter'),
    start = 0.78 * Math.PI,
    sweep = 1.44 * Math.PI
  const xy = (r, f) => point(50, 47, r, start + f * sweep)
  const arc = (r, f) =>
    'M' + xy(r, 0) + 'A' + r + ' ' + r + ' 0 ' + (f * sweep > Math.PI ? 1 : 0) + ' 1 ' + xy(r, f)
  path(s, arc(38, 1), '#ffffff1d', 5)
  let ticks = ''
  for (let i = 0; i <= 40; i++) {
    ticks += 'M' + xy(46, i / 40) + 'L' + xy(i % 5 ? 44 : 41, i / 40)
  }
  path(s, ticks, '#adc4d592', 1)
  const f = clamp(value / limit)
  if (f > 0) {
    path(s, arc(38, f), color, 4.5, {
      pathLength: 1,
      class: 'strokeIn',
    })
    el(s, 'circle', {
      cx: xy(38, f).split(' ')[0],
      cy: xy(38, f).split(' ')[1],
      r: 2.8,
      fill: '#fff',
    })
  }
  gate && path(s, 'M' + xy(33, gate / limit) + 'L' + xy(46, gate / limit), '#fff', 1.7)
  parent.prepend(s)
}

function gradient(s, id, a, b, vertical = !1) {
  const defs = el(s, 'defs'),
    gr = el(defs, 'linearGradient', {
      id,
      x2: vertical ? '0%' : '100%',
      y2: vertical ? '100%' : '0%',
    })
  el(gr, 'stop', {
    offset: 0,
    'stop-color': a,
    'stop-opacity': vertical ? 0.38 : 1,
  })
  el(gr, 'stop', {
    offset: 1,
    'stop-color': b,
    'stop-opacity': vertical ? 0 : 1,
  })
  return 'url(#' + id + ')'
}

const sample = (g) => ({
  t: g.t,
  h: g.h,
  progress: g.ratio / g.c.k,
  stage: g.stage,
})

function forecast(m, choice) {
  const sim = create(m, choice),
    data = [sample(sim)]
  for (let i = 0; i < 1600 && !sim.done; i++) {
    sim.wait && separate(sim)
    sim.done || step(sim)
    ;(i % 4 === 3 || sim.wait || sim.done) && data.push(sample(sim))
  }
  return {
    data,
    split: sim.split,
    span: sim.t,
  }
}

const hval = (x) => Math.max(0, x.h)

function chartBox(title, a, b, button = !1) {
  const box = document.createElement(button ? 'button' : 'div')
  box.className = 'scope'
  const header = block(box, 'scopeHead')
  block(header, 'scopeName', title, 'b')
  block(header, 'plotKey alt', a, 'span')
  block(header, 'plotKey speedKey', b, 'span')
  const s = svg(box, 392, 114, 'plot')
  s.setAttribute('preserveAspectRatio', 'none')
  return {
    box,
    s,
    header,
  }
}

const plotSize = new ResizeObserver((entries) => {
  for (const { target } of entries) {
    const svg = target.querySelector('.plot')
    if (!svg?.isConnected || !svg.clientWidth || !svg.clientHeight) {
      continue
    }
    const sx = svg.clientWidth / 392,
      sy = svg.clientHeight / 114
    const size = Math.max(9, Math.min(13, svg.clientWidth / 30, svg.clientHeight / 6))
    svg.style.setProperty('--fit-x', size / (12 * sx))
    svg.style.setProperty('--fit-y', size / (12 * sy))
    svg.classList.toggle('shallow', svg.clientHeight < 73)
    svg.classList.toggle('narrow', svg.clientWidth < 320)
  }
})

function watchPlot(box) {
  plotSize.disconnect()
  plotSize.observe(box)
}

function grid(s) {
  let lines = ''
  for (let i = 0; i <= 5; i++) {
    lines += 'M' + (28 + 67 * i) + ' 7v87'
  }
  for (let i = 0; i <= 4; i++) {
    lines += 'M28 ' + (7 + 21.75 * i) + 'h335'
  }
  path(s, lines, 'var(--rule)', 1, {
    'stroke-dasharray': '2 3',
  })
  path(s, 'M28 94h335', 'var(--rule)')
}

function compare(g, slot, m) {
  const { s, box } = chartBox('离架对比', '推重比', '门槛 1.0')
  const rows = parts[slot].map((p, i) => {
    const choice = g.choice.slice()
    choice[slot] = i
    return {
      label: p[0],
      ratio: create(m, choice).twr,
    }
  })
  const max = Math.max(1.4, ...rows.map((p) => 1.15 * p.ratio))
  grid(s)
  const y = 94 - 78 / max
  path(s, 'M28 ' + y + 'h335', gold, 1, {
    'stroke-dasharray': '3 4',
  })
  text(s, 0, y + 3, '1.0', gold)
  rows.forEach(({ label, ratio }, i) => {
    const x = 28 + (335 * (i + 0.5)) / rows.length,
      h = (78 * ratio) / max,
      active = i === g.choice[slot],
      c = ratio <= 1 ? bad : mint
    el(s, 'rect', {
      x: x - 19,
      y: 94 - h,
      width: 38,
      height: h,
      rx: 2,
      fill: gradient(s, 'fill' + i, c, c, !0),
      class: 'grow',
    })
    path(s, 'M' + (x - 19) + ' ' + (94 - h) + 'h38', c, active ? 4 : 2)
    text(s, x, 86 - h, ratio.toFixed(2), active ? 'white' : c, 13, 'middle')
    text(s, x, 110, label, active ? 'white' : soft, 12, 'middle')
  })
  return box
}

function profile(plan, live, title) {
  const { box, s } = chartBox(title, '高度 u', '目标速度比')
  live && box.classList.add('livePlot')
  const glow = gradient(s, 'areaH', mint, '#198da3', !0),
    ink = gradient(s, 'inkH', '#93dbff', mint)
  const spectrum = gradient(s, 'spectrum', '#ff9174', '#ffdc82')
  grid(s)
  const limit = Math.max(1, Math.ceil(1.1 * Math.max(...plan.data.map(hval))))
  const span = Math.max(0.01, plan.span)
  const left = text(s, 24, 11, limit, mint, 11, 'end'),
    right = text(s, 391, 11, '100%', gold, 10, 'end')
  text(s, 24, 96, '0', soft, 11, 'end')
  text(s, 28, 109, '0', soft, 11)
  text(s, 363, 109, '模拟时间', soft, 10, 'end')
  const split = path(s, '', soft, 1, {
    'stroke-dasharray': '3 3',
  })
  const stage = text(s, 0, 110, '', soft, 10, 'middle')
  const ghost = [mint, gold].map((c) =>
    path(s, '', c, 1.4, {
      'stroke-dasharray': '3 4',
      opacity: 0.42,
    }),
  )
  const area = path(s, '', 'none', 0, {
    fill: glow,
  })
  const pulse = path(s, '', soft, 1)
  const traces = [ink, spectrum].map((c) =>
    path(s, '', c, 2.2, {
      'stroke-linejoin': 'round',
      'stroke-linecap': 'round',
      class: live ? '' : 'strokeIn',
      pathLength: 1,
    }),
  )
  const heads = [mint, gold].map((c) =>
    el(s, 'circle', {
      r: 3.4,
      fill: c,
      stroke: '#ffffffbc',
      'stroke-width': 1,
    }),
  )
  let lastScale = ''
  function paint(data, when) {
    const xmax = Math.max(span, data.at(-1).t, 0.01)
    const ymax = Math.max(limit, Math.ceil(Math.max(...data.map(hval))))
    const vmax = Math.max(
      1,
      Math.ceil(10 * Math.max(...data.map((p) => p.progress))) / 10,
      Math.ceil(10 * Math.max(...plan.data.map((p) => p.progress))) / 10,
    )
    const x = (t) => 28 + (335 * t) / xmax
    const xy = (p, k) =>
      x(p.t).toFixed(1) + ' ' + (94 - 87 * clamp(k ? p.progress / vmax : p.h / ymax)).toFixed(1)
    const lineD = (set, k) => 'M' + set.map((p) => xy(p, k)).join('L')
    const scale = [xmax, ymax, vmax].join()
    if (scale !== lastScale) {
      left.textContent = ymax
      right.textContent = Math.round(100 * vmax) + '%'
      live && ghost.forEach((p, i) => p.setAttribute('d', lineD(plan.data, i)))
      lastScale = scale
    }
    const gate = when ?? plan.split
    if (null != gate && gate <= xmax) {
      split.setAttribute('d', 'M' + x(gate) + ' 7V94')
      stage.setAttribute('x', Math.max(61, Math.min(292, x(gate))))
      const label = live && null == when ? '预计分离' : '分离'
      stage.textContent !== label && (stage.textContent = label)
    }
    const p = data.at(-1)
    pulse.setAttribute('d', 'M' + x(p.t) + ' 7V94')
    traces.forEach((t, i) => {
      const d = lineD(data, i)
      t.setAttribute('d', d)
      i || area.setAttribute('d', d + 'L' + x(p.t) + ' 94H28Z')
      const [cx, cy] = xy(p, i).split(' ')
      heads[i].setAttribute('cx', cx)
      heads[i].setAttribute('cy', cy)
    })
  }
  live || paint(plan.data, plan.split)
  return {
    box,
    paint,
  }
}

export function assemblyHUD(panel, g, p, m, slot) {
  const body = panel.querySelector('.instruments')
  body.querySelectorAll('.steps button').forEach((btn, i) => icon(btn, i))
  const amounts = parts[slot].map((part) => part[4 === slot ? 2 : 3])
  const max = Math.max(...amounts, 1)
  body.querySelectorAll('.choices button').forEach((btn, i) => {
    const bar = block(btn, 'capacity', '', 'i')
    bar.style.setProperty('--fill', (100 * amounts[i]) / max + '%')
  })
  const stats = body.querySelector('.stats')
  const cols = stats.children
  dial(cols[0], g.twr, Math.max(2, Math.ceil(g.twr)), g.twr <= 1 ? bad : mint, 1)
  dial(cols[1], g.mass, g.c.capacity, g.mass > g.c.capacity ? bad : mint)
  dial(cols[2], p.peak, g.c.limit, p.peak > g.c.limit + 0.001 ? bad : gold)
  icon(cols[3], 12)
  const plan = forecast(m, g.choice)
  const cmp = compare(g, slot, m)
  const proj = plan.span > 0.01 ? profile(plan, !1, '飞行预演').box : null
  const dock = block(body, 'plotDock')
  stats.after(dock)
  dock.append(proj || cmp)
  watchPlot(dock.firstElementChild)
  if (proj) {
    const swap = block(dock, 'swapPlot', '⇄', 'button')
    swap.setAttribute('aria-label', '切换对比和预演')
    swap.onclick = () => {
      dock.firstElementChild.replaceWith(dock.firstElementChild === cmp ? proj : cmp)
      watchPlot(dock.firstElementChild)
    }
  }
  const go = panel.querySelector('.go')
  go && icon(go, 'launch' === go.dataset.act ? 15 : 6)
}

export function startFlight(panel, m, g, atlas) {
  const orbit = orbitGauge(atlas)
  const plan = forecast(m, g.choice),
    trace = [sample(g)]
  const chart = profile(plan, !0, '实时轨迹')
  const flight = panel.querySelector('.flight')
  flight.querySelector('#readout').after(chart.box)
  watchPlot(chart.box)
  const segment = block(flight, 'flightMilestones')
  for (const [i, phase] of ['点火', '上升', '分离', '交付'].entries()) {
    const item = block(segment, '', phase, 'span')
    item.dataset.phase = i
  }
  let last = -1,
    phase = -1,
    lastStage = 0
  function update() {
    const key = g.done && g.ok ? 3 : 2 === g.stage || g.wait ? 2 : g.t > 0 ? 1 : 0
    if (phase !== key) {
      ;[...segment.children].forEach((el, i) => {
        el.className = i === key ? 'now' : i < key ? 'past' : ''
      })
      phase = key
    }
    if (g.t !== last || g.stage !== lastStage) {
      g.t !== trace.at(-1).t && trace.push(sample(g))
      trace.length > 280 &&
        trace.splice(0, trace.length, ...trace.filter((v, i) => i % 2 === 0 || i === trace.length - 1))
      if (!(g.t - last < 0.035) || g.done || g.wait || g.stage !== lastStage) {
        last = g.t
        lastStage = g.stage
        orbit(g.ratio / g.c.k)
        chart.paint(trace, g.split)
      }
    }
  }
  update()
  return {
    update,
    finish: function finish() {
      update()
      const ticket = panel.querySelector('.ticket')
      if (ticket && 0 !== g.t) {
        chart.box.querySelector('.scopeName').textContent = '飞行记录'
        ticket.after(chart.box)
      }
    },
  }
}

export function archiveStrip(dialog, records, page) {
  const s = svg(dialog, 600, 32, 'century')
  for (let i = 0; i < 100; i++) {
    const inPage = Math.floor(i / 10) === page
    el(s, 'rect', {
      x: 1 + 6 * i,
      y: inPage ? 4 : 11,
      width: 4,
      height: inPage ? 24 : 10,
      rx: 1,
      fill: records[i] ? mint : inPage ? gold : '#526370',
    })
  }
  dialog.querySelector('.track').before(s)
}

let earthImage

function globeMap(atlas) {
  if (earthImage) {
    return earthImage
  }
  const raster = document.createElement('canvas')
  raster.width = 360
  raster.height = 180
  const c = raster.getContext('2d')
  c.drawImage(atlas, 0, 0, 360, 180)
  const rgba = c.getImageData(0, 0, 360, 180).data
  raster.width = raster.height = 380
  const base = c.createRadialGradient(105, 60, 5, 205, 198, 205)
  base.addColorStop(0, '#60929f')
  base.addColorStop(0.3, '#1f515e')
  base.addColorStop(0.69, '#0b2736')
  base.addColorStop(1, '#071621')
  c.fillStyle = base
  c.beginPath()
  c.arc(190, 190, 188, 0, 2 * Math.PI)
  c.fill()
  for (let i = 0; i < 69; i++) {
    for (let j = 0; j < 69; j++) {
      const x = (i - 34) / 34,
        y = (j - 34) / 34,
        z = Math.sqrt(1 - x * x - y * y)
      if (!(z > 0)) {
        continue
      }
      const lat = Math.asin(0.91 * -y + 0.414 * z),
        lon = Math.atan2(x, 0.91 * z + 0.414 * y) + 1.3
      const at =
        4 * (360 * Math.floor(90 - (180 * lat) / Math.PI) + Math.floor((540 + (180 * lon) / Math.PI) % 360))
      const land = rgba[at + 1] + 6 >= rgba[at + 2]
      c.fillStyle = land ? '#b2fff4ce' : '#629db894'
      c.beginPath()
      c.arc(190 + 187 * x, 190 + 187 * y, land ? 1.85 : 0.72, 0, 2 * Math.PI)
      c.fill()
    }
  }
  earthImage = raster.toDataURL()
  return earthImage
}

function orbitGauge(atlas) {
  const hud = document.getElementById('stage')
  hud.querySelector('.orbital')?.remove()
  const root = block(hud, 'orbital')
  const s = svg(root, 196, 177, 'navball')
  el(s, 'image', {
    x: 44,
    y: 25,
    width: 108,
    height: 108,
    href: globeMap(atlas),
  })
  el(s, 'circle', {
    cx: 98,
    cy: 79,
    r: 54.5,
    stroke: '#c8fff980',
    'stroke-width': 0.65,
  })
  el(s, 'ellipse', {
    cx: 98,
    cy: 79,
    rx: 91,
    ry: 20,
    stroke: '#d3e8ef80',
    'stroke-width': 0.85,
    transform: 'rotate(-29 98 79)',
    'stroke-dasharray': '3 3',
  })
  path(s, 'M18 109C55 116 163 60 177 42', '#ffdf99', 1.4)
  const a0 = 0.736 * Math.PI,
    span = 1.528 * Math.PI
  const pp = (r, k) => point(98, 79, r, a0 + k * span)
  let ticks = ''
  for (let i = 0; i <= 80; i++) {
    ticks += 'M' + pp(73, i / 80) + 'L' + pp(i % 10 ? 71 : 67, i / 80)
  }
  path(s, ticks, '#c7eaf1b0')
  const d = 'M' + pp(64, 0) + 'A64 64 0 1 1 ' + pp(64, 1)
  path(s, d, '#d2ebff30', 4)
  const track = path(s, d, gradient(s, 'gaugeSpeed', '#ffa66e', '#fff3b7'), 4, {
    pathLength: 1,
    'stroke-linecap': 'round',
  })
  const dot = el(s, 'circle', {
    fill: '#fffdeb',
    r: 3.5,
  })
  const value = text(s, 98, 155, '0%', '#f6fffc', 20, 'middle')
  text(s, 98, 173, '目标切向速度', '#c4d8e3', 12, 'middle')
  return (ratio) => {
    const p = clamp(ratio),
      [x, y] = pp(64, p).split(' ')
    dot.setAttribute('cx', x)
    dot.setAttribute('cy', y)
    track.setAttribute('stroke-dasharray', p + ' 1')
    value.textContent = Math.floor(100 * ratio) + '%'
  }
}
