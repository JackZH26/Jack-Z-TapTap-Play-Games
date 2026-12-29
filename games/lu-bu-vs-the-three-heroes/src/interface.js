import { cooldown, bearing, cfg, clamp, delta, dist, fmt, inZone, names, paint, sin, cos } from './sim.js'
export const $ = (id) => document.getElementById(id)
const icons = [
  'M5 34L29 10M27 9L35 4L31 13M19 15L26 22M17 23Q9 19 19 8Q16 15 23 16M17 23Q22 32 31 22Q24 26 22 17',
  'M20 3L24 18L20 36L16 18ZM6 33L14 22M34 33L26 22M9 18L15 12M31 18L25 12',
  'M3 22Q19 -4 37 22Q19 9 3 22ZM6 25Q20 17 34 25Q20 22 6 25ZM20 28L20 36M16 32L20 36L24 32',
  'M35 19C31 4 6 6 5 19C4 30 23 35 29 24C33 14 14 12 14 21Q14 26 21 25M6 26Q15 40 34 30M9 9Q20 1 32 8M18 20L22 20',
  'M6 29L22 19L5 11L24 13L33 19L16 31ZM14 34L32 28M2 21L11 20M13 6L28 9',
  'M20 4Q24 9 34 9Q35 29 20 36Q5 28 6 9Q15 10 20 4ZM20 11V28L14 21M12 15L20 19L28 15',
]
const titles = ['出戟', '破阵', '回澜', '无双', '冲锋', '格挡'],
  keys = ['J', 'Q', 'E', 'R', 'Shift', '空格']
export function ui(stage) {
  const buttons = icons.map((icon, i) => {
    const el = document.createElement('button')
    el.className = 'skill'
    el.id = 'move' + i
    el.ariaLabel = titles[i]
    el.innerHTML =
      '<svg viewBox="0 0 40 40"><path d="' +
      icon +
      '"/></svg><b>' +
      titles[i] +
      '</b><kbd>' +
      keys[i] +
      '</kbd><span></span>'
    $('moves').append(el)
    return el
  })
  const tags = names.map((name, i) => {
    const el = document.createElement('div')
    el.className = 'tag'
    el.innerHTML =
      '<em></em>' + name + '<strong>架招</strong><div><i style="background:' + paint[i] + '"></i></div>'
    if (i) $('labels').append(el)
    return el
  })
  const ctx = $('radar').firstElementChild.getContext('2d')
  let trailing = 1,
    pops = [],
    msg = 0,
    hurt = 0,
    tip = 0,
    layout = '',
    controls = [],
    guardHint = false
  function word(value, lifetime = 0.91) {
    $('word').textContent = value
    msg = lifetime
    $('word').animate(
      [{ scale: 1.59, filter: 'blur(3px)' }, { scale: 0.938, offset: 0.53, filter: 'none' }, { scale: 1 }],
      { duration: 216, easing: 'ease-out' },
    )
  }
  function hint(value, lifetime = 2.4) {
    guardHint = false
    $('tip').textContent = value
    tip = lifetime
  }
  function clear() {
    for (const p of pops) p.node.remove()
    trailing = 1
    pops = []
    msg = 0
    tip = 0
    hurt = 0
  }
  function event(e, a, arg, target) {
    const map = { break: '破防', block: '格挡', counter: '弹反', dodge: '闪避', riposte: '反戈' }
    if (map[e]) word(map[e], e === 'counter' ? 1.16 : 0.64)
    if (e === 'counter') hint('按出戟追击　冲锋已刷新', 1.5)
    if (e === 'skill' && arg.index === 3) hint('移动控马　旋戟追敌', 1.75)
    if (e === 'block') {
      hint('松开格挡恢复架势', 1.2)
      guardHint = true
    }
    if (e === 'brace' && a === target) hint(names[a.id] + '架招　用技能破开或换敌', 1.58)
    if (e === 'breach') word('破势', 0.57)
    if (e === 'break') hint('架势已空　短暂失衡', 1.6)
    if (e === 'queued') hint('下一招　' + titles[arg], 0.72)
    if (e === 'wait') hint(arg === 3 ? '击中或弹反蓄无双' : titles[arg] + ' 尚在冷却', 0.83)
    if (e === 'skill' && (arg.index === 4 || matchMedia('(prefers-reduced-motion: reduce)').matches))
      word(arg.name, 0.48)
    if (e === 'phase') word(arg === 1 ? '三骑合围' : '背水一战', 1.5)
    if (e === 'mend' && arg >= 45) hint('气血回复　+' + arg, 0.94)
    if (e === 'down' && a.id) word('击破' + names[a.id], 1.19)
    if (e === 'hit' || e === 'heal') {
      const node = document.createElement('div')
      node.className = 'damage'
      node.textContent = (e === 'heal' ? '+' : '−') + arg
      if (!a.id) {
        hurt = 0.63
        node.style.color = '#fb7953'
      }
      if (e === 'heal') node.style.color = '#96ffbf'
      if (arg > 40) {
        node.style.color = '#ffdd79'
        node.style.fontSize = '34px'
      }
      $('labels').append(node)
      for (let j = pops.length - 1; j >= 0; j--) {
        if ((pops[j].id === a.id && pops[j].t < 0.27) || pops.length >= 5) {
          pops[j].node.remove()
          pops.splice(j, 1)
        }
      }
      pops.push({ node, t: 0, id: a.id, x: a.x + 0.11, z: a.z + 0.02, dir: Math.random() > 0.5 ? 1 : -1 })
    }
  }
  function map(g) {
    ctx.clearRect(0, 0, 200, 200)
    const h = stage.rig.h
    const scale = 3.64
    const point = (a) => [
      100 + scale * (a.x * cos(h) + a.z * sin(h)),
      100 + scale * (a.z * cos(h) - a.x * sin(h)),
    ]
    ctx.beginPath()
    ctx.arc(100, 100, 82, 0, 6.29)
    ctx.strokeStyle = '#ffebbea6'
    ctx.lineWidth = 2
    ctx.stroke()
    for (const a of g.enemies) {
      const [x, z] = point(a)
      ctx.fillStyle = paint[a.id]
      ctx.beginPath()
      ctx.arc(x, z, 10, 0, 6.29)
      ctx.fill()
      ctx.strokeStyle = g.target === a ? '#ffe49f' : '#fff7e5'
      ctx.lineWidth = g.target === a ? 4 : 1.8
      ctx.stroke()
    }
    const [x, z] = point(g.p)
    ctx.save()
    ctx.translate(x, z)
    ctx.rotate(g.p.yaw - h)
    ctx.fillStyle = '#ffcf65'
    ctx.strokeStyle = '#32140c'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(0, -17)
    ctx.lineTo(11, 11)
    ctx.lineTo(0, 6)
    ctx.lineTo(-11, 11)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    ctx.restore()
  }
  const fill = (node, p) => (node.style.transform = 'scaleX(' + clamp(p) + ')')
  function draw(g, d) {
    const p = g.p,
      W = innerWidth,
      H = innerHeight,
      compact = W <= 780 || H <= 540,
      target = g.target
    $('clock').textContent = fmt(g.time)
    $('progress').textContent = '击破 ' + (3 - g.enemies.length) + ' / 3'
    $('hp').textContent = p.hp + ' / ' + p.max
    $('guardtxt').textContent = g.broken
      ? '失衡'
      : g.tap
        ? '弹反'
        : (g.guard ? '格挡 ' : '架势 ') + Math.ceil(g.poise)
    $('angertxt').textContent = '无双 ' + g.force
    const spinning = p.move?.k === 3
    const remain = spinning ? clamp(1 - (p.move.t - cfg[3].wind) / cfg[3].live) : 0
    if (spinning)
      $('angertxt').textContent = $('angertxt').textContent.replace(/\d+$/, (remain * cfg[3].live).toFixed(1))
    const hp = p.hp / p.max
    trailing = trailing < hp || g.time < 0.04 ? hp : Math.max(hp, trailing - d * 0.116)
    fill($('lag'), trailing)
    $('bars').classList.toggle('danger', hp < 0.24)
    const siege = $('siege')
    siege.firstChild.textContent = ['交锋', '合围', '决胜'][g.phase]
    fill(siege.querySelector('i'), g.remains / g.quota)
    fill($('health'), hp)
    fill($('poise'), g.poise * 0.01)
    $('chain').textContent = g.streak > 1 ? g.streak + ' 连击' : ''
    $('aim').classList.toggle('lock', !!g.lock)
    if (layout !== W + 'x' + H) {
      layout = W + 'x' + H
      controls = [...buttons, $('stick')].map((node) => node.getBoundingClientRect())
    }
    const used = []
    let threat = null,
      best = 99
    const short = W > H && H < 450
    for (const a of g.units.slice(1)) {
      const label = tags[a.id]
      label.hidden = !a.hp
      if (!a.hp) continue
      const pt = stage.project(a, 3.32),
        h = delta(stage.rig.h, bearing(p, a))
      const outside = pt.z > 1 || pt.z < -1 || pt.x < -20 || pt.x > W + 20
      let x = clamp(pt.x, 43, W - 43),
        y = clamp(pt.y, compact ? 109 : 151, H * 0.69)
      if (outside) {
        const side = h > 0 ? 1 : -1
        x = side > 0 ? W - 33 : 33
        y = H * 0.48 - clamp(cos(h), -0.8, 0.8) * H * 0.14
        label.firstChild.style.transform = 'rotate(' + h + 'rad)'
      }
      // Keep labels near the rider. Reserve the bars, compass and control arcs.
      // Try both sides before moving a tag vertically, without bouncing between
      // the same two positions when a pair of riders crosses the centre line.
      const half = outside ? 27 : a.brace ? (compact ? 44 : 50) : compact ? 29 : 38
      const baseY = short ? 124 : compact ? 147 : 157
      const candidates = []
      const prefer = x > W * 0.5 ? -1 : 1
      const stride = half + (compact ? 46 : 54)
      for (const col of [0, 1, -1, 2, -2, 3, -3]) {
        const tx = clamp(x + col * stride * prefer, half + 3, W - half - 3)
        const radar = tx + half > W - (compact ? 85 : 145)
        const low = radar ? (short ? 139 : compact ? 193 : 245) : baseY
        let max = H * 0.71
        for (const rect of controls) {
          if (tx + half >= rect.left - 7 && tx - half <= rect.right + 7) max = Math.min(max, rect.top - 10)
        }
        if (max < low - 1) continue
        for (const row of [0, -1, 1, -2, 2, -3, 3]) {
          const ty = clamp(y + row * 40, low, max)
          if (used.some((pt) => Math.abs(pt.x - tx) < half + pt.half + 3 && Math.abs(pt.y - ty) < 37))
            continue
          const cost = (tx - x) ** 2 + (ty - y) ** 2 * (outside ? 1 : 1.8)
          candidates.push({ x: tx, y: ty, cost })
        }
      }
      if (candidates.length) {
        const bestSpot = candidates.reduce((a, b) => (a.cost < b.cost ? a : b))
        x = bestSpot.x
        y = bestSpot.y
      }
      used.push({ x, y, half })
      label.className =
        'tag' + (target === a ? ' target' : '') + (outside ? ' outside' : '') + (a.brace ? ' braced' : '')
      label.style.transform =
        'translate(-50%,-100%) translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)'
      fill(label.querySelector('i'), a.hp / a.max)
      const m = a.move
      if (!m || m.hits.includes(0)) continue
      const s = cfg[m.k]
      if (m.t >= s.wind + s.live) continue
      const inArea = inZone(m, p)
      const rank = (inArea ? 0 : 3) + s.wind - m.t
      if (rank < best) {
        const arrive =
          s.shape === 'line' && s.travel > 4
            ? clamp((Math.hypot(m.x - p.x, m.z - p.z) - 3.65) / s.travel) * s.live
            : 0
        best = rank
        threat = { s, m, a, inArea, left: s.wind + arrive - m.t }
      }
    }
    const warn = $('threat')
    warn.hidden = !threat
    if (threat) {
      const { a, m, s, inArea, left } = threat
      const gold = inArea && left <= 0.235 && left > -0.055 && s.index !== 13
      warn.classList.toggle('gold', gold)
      warn.firstElementChild.textContent = names[a.id] + ' · ' + s.name
      warn.children[1].textContent = s.index === 13 ? '不可挡' : gold ? '弹反' : inArea ? '危' : '已避开'
      fill(warn.lastElementChild, m.t / s.wind)
    }
    buttons.forEach((b, i) => {
      const timer = g.cd[i] || 0
      const progress =
        i === 3
          ? spinning
            ? remain
            : g.force * 0.01
          : i === 5
            ? g.poise * 0.01
            : timer > 0
              ? 1 - timer / cooldown[i]
              : 1
      b.classList.toggle('revolving', i === 3 && spinning)
      b.classList.toggle('queued', g.queue?.slot === i && i > 0)
      b.style.setProperty('--dial', clamp(progress) * 360 + 'deg')
      b.classList.toggle('charging', progress < 1)
      b.classList.toggle('catch', i === 5 && !warn.hidden && warn.classList.contains('gold'))
      b.lastChild.textContent =
        timer > 0
          ? timer.toFixed(1)
          : i === 3 && spinning
            ? (remain * cfg[3].live).toFixed(1)
            : i === 3 && g.force < 100
              ? g.force + '%'
              : ''
      b.classList.toggle(
        'ready',
        (i === 3 && g.force >= 100) || (i === 5 && g.guard) || (i === 0 && !!g.riposte),
      )
      if (i === 0) b.children[1].textContent = g.riposte ? '反戈' : '出戟'
      if (i === 5) b.children[1].textContent = g.broken ? '失衡' : g.tap ? '弹反' : '格挡'
    })
    const digits = []
    pops = pops.filter((o) => {
      o.t += d
      if (o.t > 0.58) {
        o.node.remove()
        return false
      }
      const v = stage.project(o, 2.13 + o.t * 1.9)
      let x = v.x + o.dir * o.t * 43,
        y = v.y
      const width = compact ? 57 : 68,
        height = compact ? 29 : 34
      for (let i = 0; i < 9; i++) {
        const stack = digits.some((q) => Math.abs(x - q.x) < width && Math.abs(y - q.y) < height)
        const name = used.some(
          (q) =>
            Math.abs(x + width * 0.38 - q.x) < q.half + width * 0.44 &&
            Math.abs(y + height * 0.4 - q.y + 15) < height * 0.5 + 16,
        )
        if (!stack && !name) break
        if (i === 3) {
          x += o.dir * width
          y = v.y
        } else y += height
      }
      digits.push({ x, y })
      o.node.style.transform = 'translate(' + x + 'px,' + y + 'px)'
      o.node.style.opacity = v.z > 1 ? 0 : clamp((0.58 - o.t) * 4)
      return true
    })
    if (guardHint && !g.guard) tip = 0
    msg -= d
    tip -= d
    hurt = Math.max(0, hurt - d * 2.45)
    $('hurt').style.opacity = hurt
    $('word').style.opacity = clamp(msg * 5)
    $('tip').style.opacity = clamp(tip * 4)
    map(g)
  }
  return { draw, event, hint, word, buttons, clear }
}
export function controls(ui, stage, active, act, pause, cycle) {
  const held = new Set(),
    pointers = new Map(),
    stick = $('stick'),
    dot = stick.firstElementChild
  let sx = 0,
    sy = 0,
    edge = false
  const lookup = { KeyJ: 0, KeyQ: 1, KeyE: 2, KeyR: 3, ShiftLeft: 4, ShiftRight: 4, Space: 5, KeyK: 5 }
  function press(i) {
    if (i < 5) act(i)
    else edge = true
    ui.buttons[i].classList.add('down')
  }
  function unpress(i) {
    ui.buttons[i].classList.remove('down')
  }
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (!e.repeat) pause()
      return
    }
    if (!active()) return
    if (e.altKey || e.ctrlKey || e.metaKey) return
    if (e.code === 'Tab' || e.code === 'KeyF') {
      e.preventDefault()
      if (!e.repeat) cycle()
      return
    }
    const k = lookup[e.code]
    if (k != null || e.code.startsWith('Arrow')) e.preventDefault()
    if (e.repeat) return
    held.add(e.code)
    if (k != null) press(k)
  })
  window.addEventListener('keyup', (e) => {
    held.delete(e.code)
    if (lookup[e.code] != null) unpress(lookup[e.code])
  })
  window.addEventListener('contextmenu', (e) => e.preventDefault())
  function aim(o, e) {
    const x = e.clientX - o.x,
      y = e.clientY - o.y,
      r = Math.max(o.r, Math.hypot(x, y))
    sx = x / r
    sy = y / r
    dot.style.transform = 'translate(' + sx * o.r + 'px,' + sy * o.r + 'px)'
  }
  window.addEventListener('pointerdown', (e) => {
    if (!active()) return
    const target = e.target.closest('button') || e.target
    let o = { x: e.clientX, y: e.clientY },
      k = ui.buttons.indexOf(target)
    if (k >= 0) o.k = k
    else if (stick.contains(target)) {
      const box = stick.getBoundingClientRect()
      o = { joy: true, x: box.x + box.width / 2, y: box.y + box.height / 2, r: box.width * 0.375 }
      aim(o, e)
    } else if (target === $('arena')) {
      if (e.pointerType === 'mouse' && e.button !== 1 && !e.altKey) o.k = e.button === 2 ? 5 : 0
      else o.drag = true
    } else return
    e.preventDefault()
    if (o.k != null) press(o.k)
    pointers.set(e.pointerId, o)
    target.setPointerCapture(e.pointerId)
  })
  window.addEventListener('pointermove', (e) => {
    const o = pointers.get(e.pointerId)
    if (!o || !active()) return
    if (o.joy) aim(o, e)
    if (o.drag) {
      stage.drag(e.clientX - o.x, e.clientY - o.y)
      o.x = e.clientX
      o.y = e.clientY
    }
  })
  function clearJoy() {
    sx = sy = 0
    dot.style.transform = ''
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    window.addEventListener(type, (e) => {
      const o = pointers.get(e.pointerId)
      if (!o) return
      if (o.joy) clearJoy()
      if (o.k != null) unpress(o.k)
      pointers.delete(e.pointerId)
    })
  function reset(keepKeys = false) {
    if (!keepKeys) held.clear()
    pointers.clear()
    clearJoy()
    edge = false
    ui.buttons.forEach((b, i) => {
      b.classList.toggle(
        'down',
        Array.from(held).some((code) => lookup[code] === i),
      )
    })
  }
  function input() {
    const pressed = (k) =>
      Array.from(pointers.values()).some((o) => o.k === k) || Array.from(held).some((c) => lookup[c] === k)
    const move = (a, b) => (held.has('Key' + a) || held.has('Arrow' + b) ? 1 : 0)
    const h = stage.rig.h,
      x = sx + move('D', 'Right') - move('A', 'Left'),
      z = sy + move('S', 'Down') - move('W', 'Up')
    const l = Math.max(1, Math.hypot(x, z))
    if (x || z) {
      if (Math.abs(x) > 0.4 || z > 0) stage.rig.ttl = Math.max(stage.rig.ttl, 0.15)
    }
    const block = edge || pressed(5)
    edge = false
    return { x: (x * cos(h) - z * sin(h)) / l, z: (x * sin(h) + z * cos(h)) / l, attack: pressed(0), block }
  }
  return { reset, input }
}
