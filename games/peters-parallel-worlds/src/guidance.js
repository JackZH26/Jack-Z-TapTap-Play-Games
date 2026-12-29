import { alarm, clockScene, choir, song, guideStar, firefly, singer, mirrorP } from './encounters'
import {
  calibrating,
  undertow,
  stages,
  school,
  gatePosition,
  timePoint,
  seaGoal,
  orb,
  tint,
  fishNames,
  tracks,
  error,
  syncWindow,
  interactive,
  clamp,
} from './journey'

let en = (new URLSearchParams(location.search).get('lang') || navigator.language || 'zh-CN').startsWith('en')
export const lang = (cn, us) => (en ? us : cn)
export const fish = (i) => lang(fishNames[i], ['Amber', 'Ice', 'Coral', 'Jade'][i])
export const route = (i) =>
  lang(['百年', '落日', '极光', '暮樱'][i], ['Century', 'Sunset', 'Aurora', 'Blossom'][i])
export const lane = (i) => lang(tracks[i], ['Canopy', 'Roots'][i])
export const names = (i) =>
  lang(
    stages[i],
    ['Lost platform', 'Tidal century', 'Kelp flight', 'Sunken sun', 'The orrery', 'One second', 'Home'][i],
  )
export const title = () => lang('Peter的平行宇宙', 'Peter’s Parallel Worlds')
const $ = (id) => document.getElementById(id)
const put = (id, text) => {
  const a = $(id)
  if (a.textContent !== text) a.textContent = text
}
export function labels(locale) {
  if (locale) en = locale.startsWith('en')
  document.documentElement.lang = en ? 'en' : 'zh-CN'
  document.title = title()
  for (const [id, cn, us] of [
    ['brand', 'Peter的平行宇宙', 'Peter’s Parallel Worlds'],
    ['logo', 'Peter的平行宇宙', 'Peter’s Parallel Worlds'],
    ['again', '再搭一班', 'Fly again'],
    ['resume', '继续旅程', 'Resume'],
    ['portrait', '看看 Peter', 'Meet Peter'],
    ['reset', '从站台重来', 'Start over'],
    ['back', '返回', 'Back'],
    ['retry', '重新加载', 'Reload'],
    ['repeat', '再飞一次', 'Try again'],
    ['pauseTitle', '时间暂停', 'Paused'],
    ['wait', '列车即将进站', 'Arriving at the station'],
    ['boards', '共鸣榜', 'Scores'],
    ['achievements', '成就', 'Awards'],
    ['miss', '错过了这一秒', 'Just missed it'],
    ['tip', '在金环重合时松手，前面的光环都还在', 'Release when the rings meet. Earlier jumps are safe.'],
  ])
    put(id, lang(cn, us))
  for (const [id, cn, us] of [
    ['pause', '暂停', 'Pause'],
    ['sound', '声音', 'Audio'],
    ['album', '已收藏的返程券', 'Collected tickets'],
    ['gate', '日蚀', 'Eclipse'],
    ['world', 'Peter 的飞行旅程', 'Peter’s flight'],
    ['points', '共鸣明细', 'Score details'],
  ])
    $(id).setAttribute('aria-label', lang(cn, us))
  document
    .querySelectorAll('.bead')
    .forEach((el, i) =>
      el.setAttribute('aria-label', lang('收集' + route(i + 1) + '时刻印', 'Collect ' + route(i + 1))),
    )
  document.querySelectorAll('#album span').forEach((el, i) => (el.textContent = route(i + 1)))
}
export function chapter(i) {
  put('chapter', '0' + (i + 1) + '   /   ' + names(i))
}
const smoothHold = (t) => clamp((t - 0.04) / 0.25) * clamp((1.5 - t) / 0.34)
const finger = new Path2D(
  'M18 32V9a4.8 4.8 0 0 1 9.6 0v15q1-6 6.2-4.4q3 1 3 6q2-3 5-2q4 1 4 6q6-3 7 4v6q-.2 8-7 16q-2 3-3 6H21q-1-5-6-9L3 37q-2-8 6-6l9 8z',
)
export function cues(g, w, h, d, guide) {
  const s = Math.min(w, h),
    r = Math.max(s * 0.047, 23),
    pi = Math.PI * 2
  const c = d.c
  chapter(c)
  const main = (a, b, j, k) => guide(lang(a, b), lang(j, k))
  if (d.transition || d.done || d.failed || !interactive(d)) {
    guide(
      d.c === 3 && d.chain && d.transition > 0 && d.transition < 0.52
        ? lang('鱼群连击  +100', 'Shoal chain  +100')
        : '',
      '',
    )
    return
  }
  const pulse = (Math.cos(d.st * 3.7) + 1) * 0.5
  function circle(p, r, col, width = 2, t = 1) {
    g.strokeStyle = col
    g.lineWidth = width
    g.beginPath()
    g.arc(p.x * w, p.y * h, r, -pi / 4, pi * (t - 0.25))
    g.stroke()
  }
  function star(p, col = '#fff9c8', size = 1) {
    const a = 6 * size + 2 * pulse
    g.save()
    g.translate(p.x * w, p.y * h)
    g.shadowColor = col
    g.shadowBlur = 14
    g.fillStyle = col
    g.beginPath()
    g.moveTo(-a, 0)
    g.quadraticCurveTo(0, 0, 0, -1.55 * a)
    g.quadraticCurveTo(0, 0, a, 0)
    g.quadraticCurveTo(0, 0, 0, 1.55 * a)
    g.quadraticCurveTo(0, 0, -a, 0)
    g.fill()
    g.restore()
  }
  function caption(p, txt, dy = 0, color = '#fffce1') {
    g.save()
    g.font = 'bold ' + clamp(0.025 * s, 13, 18) + 'px system-ui, sans-serif'
    g.textBaseline = 'middle'
    g.textAlign = 'center'
    g.fillStyle = color
    const x = clamp(p.x * w, 55, w - 55),
      y = p.y * h + dy
    g.shadowColor = '#011020'
    g.shadowBlur = 6
    g.lineWidth = 3
    g.strokeStyle = '#01162d96'
    g.lineJoin = 'round'
    g.strokeText(txt, x, y)
    g.fillText(txt, x, y)
    g.restore()
  }
  function path(a, b, col = '#fffde890') {
    g.save()
    g.lineWidth = 1.6
    g.setLineDash([3, 7])
    g.lineDashOffset = -d.st * 24
    g.strokeStyle = col
    g.beginPath()
    g.moveTo(a.x * w, a.y * h)
    g.lineTo(b.x * w, b.y * h)
    g.stroke()
    g.restore()
  }
  g.save()
  g.lineCap = 'round'
  function tap(p, dy) {
    const f = (d.st % 1.5) / 1.5,
      z = clamp(0.00118 * s, 0.46, 0.91)
    g.save()
    g.translate(p.x * w, p.y * h + dy + Math.abs(Math.sin(f * Math.PI)) * 6)
    g.scale(z, z)
    g.translate(-22, -6)
    g.strokeStyle = '#1c2435'
    g.fillStyle = '#fff7df'
    g.lineWidth = 3
    g.lineJoin = 'round'
    g.stroke(finger)
    g.fill(finger)
    g.restore()
  }
  if (clockScene(d)) {
    const a = alarm(d, w / h),
      p = a.face,
      r = a.radius * h
    if (a.ready && d.beats < 2) {
      const ok = a.hit,
        center = a.goal - pi / 4
      g.save()
      g.translate(p.x * w, p.y * h)
      g.shadowColor = ok ? '#39ffe1' : '#802801'
      g.shadowBlur = 14
      for (const [col, b] of [
        ['#352326bb', 12],
        [ok ? '#56ffdc' : '#ffca47', 7],
      ]) {
        g.lineWidth = b
        g.strokeStyle = col
        g.beginPath()
        g.arc(0, 0, r * 0.94, center - a.spread, center + a.spread)
        g.stroke()
      }
      // Reinforce the physical dial hand at small screen sizes.
      g.rotate(a.angle)
      g.beginPath()
      g.moveTo(0, r * 0.14)
      g.lineTo(0, -r * 0.82)
      g.strokeStyle = '#8f151c'
      g.lineWidth = clamp(r * 0.1, 2.6, 5)
      g.stroke()
      g.restore()
      circle(p, r * (1.12 + 0.17 * pulse), ok ? '#70ffffc0' : '#ffe3aa82', ok ? 3 : 1)
      if (ok) tap(p, r * 0.37)
      const missed = d.st - d.badAt < 0.6
      caption(
        p,
        ok ? lang('点钟', 'Tap!') : missed ? lang('再来', 'Again') : lang('等指针', 'Wait'),
        -r - 22,
        ok ? '#74ffea' : '#fff6cc',
      )
    }
    if (d.beats === 2) main('咔嗒睡着了', 'Kata is asleep', '跟着鱼群游过去', 'Swim past with the shoal')
    else
      main(
        '指针进入金弧，点击闹钟',
        'Tap the clock inside the gold arc',
        '咔嗒   ' + d.beats + ' / 2   ·   ' + (d.offbeat ? '错过没关系，等下一圈' : '变青时点，也可按空格'),
        'Kata   ' + d.beats + ' / 2   ·   Tap on green or press Space',
      )
  } else if (choir(d)) {
    const pts = song(d),
      index = d.notes || 0,
      active = pts[index],
      shade = tint[d.fish]
    const m = singer(d, w / h)
    const point = { x: m.x, y: m.y - 0.29 * m.size }
    if (d.st - d.caughtAt > 0.53) {
      for (let j = 0; j < 3; j++) {
        const f = (d.st * 0.72 + j / 3) % 1
        const b = {
          x: point.x + (active.x - point.x) * f,
          y: point.y + (active.y - point.y) * f - 0.055 * Math.sin(f * Math.PI),
        }
        star(b, shade, 0.42)
      }
    }
    pts.forEach((p, i) => {
      const lit = i === index,
        taken = i < index
      if (i) path(pts[i - 1], p, i <= index ? '#fff9cead' : '#c9f8ff59')
      const k = lit ? Math.max(20, s * 0.05) : Math.max(13, s * 0.031)
      g.save()
      g.translate(p.x * w, p.y * h)
      const f = g.createRadialGradient(-0.27 * k, -0.4 * k, 0, 0, 0, k)
      f.addColorStop(0, '#fff')
      f.addColorStop(0.47, shade)
      f.addColorStop(1, '#174067')
      g.fillStyle = lit || taken ? f : '#092940aa'
      g.shadowColor = shade
      g.shadowBlur = lit ? 19 : 6
      g.beginPath()
      g.arc(0, 0, k, 0, pi)
      g.fill()
      g.restore()
      circle(p, k, lit ? '#fff7cc' : '#cbfaffad', 1.8)
      if (lit) circle(p, k + 3 + 8 * pulse, '#fff0b4bc', 2.5)
      if (taken) star(p, '#fffce3', 0.73)
      else caption(p, String(i + 1), 0)
    })
    if (!d.link) tap(active, Math.max(15, s * 0.038))
    main(
      '跟汐音唱，依次点亮音珠',
      'Follow Siona’s glowing pearls',
      index + 1 + ' / 3   ·   ' + (d.st - d.wrongAt < 1.1 ? '先点发亮的那颗' : '轻点或一笔连到水晶'),
      index + 1 + ' / 3   ·   Tap in order or sweep into the crystal',
    )
  } else if (guideStar(d)) {
    const a = firefly(d, w / h)
    for (let j = 0; j < 16; j++) {
      const f = j / 16 + Math.sin(1.5 * d.st) * 0.35
      const p = {
        x: a.x + (Math.cos(f * pi) * a.size * 0.479 * h) / w,
        y: a.y + Math.sin(f * pi) * a.size * 0.49,
      }
      star(p, j % 2 ? '#bffff4' : '#ffe294', 0.19 * (j % 3))
    }
    if (d.lights < 2) {
      circle(a.focus, Math.max(27, a.size * h * 0.26) + pulse * 6, '#ffe79dab', 1.7, 0.88)
      if (a.atRest) tap(a.focus, Math.max(22, a.size * h * 0.19))
      main(
        d.lights ? '再点一次，照亮星轨' : '轻点仙子灯栗',
        d.lights ? 'Find Lumi again' : 'Tap Lumi the fairy',
        '追光   ' + d.lights + ' / 2   ·   跟着翅膀上的金星',
        'Follow the wings   ' + d.lights + ' / 2',
      )
    } else main('星轨已点亮', 'Orbits lit', '先找引路星', 'Find the guide planet')
  } else if (c === 1) {
    const v = d.age
    const a = { x: 0.5, y: 0.72 },
      b = { x: 0.5, y: 0.255 }
    if (v < 1) {
      const f = v > 0.01 ? v : (d.st * 0.55) % 1
      path(a, b)
      const p = { x: 0.5, y: 0.72 - 0.465 * f }
      circle(p, r * 0.68, '#ffefbf', 2)
      circle(p, r * 0.88, '#ffffff6f', 1)
      star(p)
      tap(p, r * 0.24)
      caption(b, String(2026 + Math.round(100 * v)), -r * 0.54)
      main(
        '上划，飞过一百年',
        'Swipe up through time',
        '也可双指张开，向下滑能倒流',
        'Or spread two fingers. Swipe down to rewind.',
      )
    } else {
      const p = mirrorP(d)
      star(p)
      circle(p, 0.094 * s, '#fff1bfad')
      tap(p, 0.03 * s)
      main(
        d.mirror ? '再点倒影，俯冲' : '轻点发光的涟漪',
        d.mirror ? 'Touch the reflection to dive' : 'Touch the glowing ripple',
        '2126   ·   ' + (d.mirror ? '2 / 2' : '1 / 2') + '   飞向下一圈水光',
        '2126   ·   ' + (d.mirror ? '2 / 2' : '1 / 2') + '   Follow the light',
      )
    }
  } else if (c === 2) {
    if (d.path < 0) {
      for (const [i, p] of [
        [0, { x: 0.32, y: 0.33 }],
        [1, { x: 0.68, y: 0.65 }],
      ]) {
        caption(p, lane(i), 0)
        circle(p, 0.092 * s, '#ffffffa8')
      }
      main(
        '飞进一股洋流',
        'Choose a current',
        '金环缓行   ·   青环深潜，七环多得 100 分',
        'Gold is calm. Blue has 7 rings for 100 extra.',
      )
    } else {
      const p = gatePosition(d)
      circle(p, 0.106 * s, '#06152e55', 5)
      circle(p, 0.106 * s, d.focus ? '#ff9c81' : '#fffae3', 2.4, 1 - d.phase)
      path(d, p)
      if (undertow(d)) {
        circle(p, 0.074 * s, '#002333b0', 8)
        if (!d.pressure) {
          // Repeat the stamp's visual vocabulary inside each undertow gate.
          const loop = d.st % 1.66
          const held = clamp((loop - 0.28) / 0.82)
          circle(p, 0.074 * s, '#a7ffffb5', 4, Math.max(0.018, held))
          const size = clamp(s * 0.00137, 0.42, 0.86) * (1.08 - 0.15 * smoothHold(loop))
          g.save()
          g.translate(p.x * w, p.y * h - 7 + (1 - smoothHold(loop)) * 6)
          g.scale(size, size)
          g.translate(-22, -6)
          g.strokeStyle = '#073544'
          g.fillStyle = '#fffae5'
          g.lineWidth = 4
          g.lineJoin = 'round'
          g.stroke(finger)
          g.fill(finger)
          g.restore()
        } else {
          circle(p, 0.074 * s, '#90fdff', 5, d.pressure)
          star(p, '#dfffff')
        }
      } else star(p)
      if (d.step + 1 < seaGoal(d)) {
        const future = gatePosition(d, d.step + 1)
        path(p, future, '#d6fff960')
        circle(future, r * 0.34, '#cfffffa4', 1)
      }
      const n = d.step + 1 + ' / ' + seaGoal(d)
      if (undertow(d))
        main(
          d.focus ? '按住光环，接回洋流' : '按住青环，蓄满冲出',
          'Hold the blue ring to break through',
          n + '   ·   拖住半秒，双指减速',
          n + '   ·   Hold for half a second, or hold Space',
        )
      else
        main(
          d.focus ? '碰光环，接回洋流' : d.slow ? '慢流，瞄准下一环' : '拖动 Peter 穿过光环',
          d.focus ? 'Touch the ring to rejoin' : d.slow ? 'Slow current' : 'Steer through the rings',
          n + '   ·   点按飞向目标，双指减速',
          n + '   ·   Tap to fly or hold two fingers to slow down',
        )
    }
  } else if (c === 3) {
    if (d.fish < 0) {
      for (let i = 0; i < 4; i++) {
        const p = school(d, i)
        circle(p, (0.112 + 0.008 * pulse) * s, tint[i] + 'bd', 1.55, 0.78)
        star({ x: p.x + ((i % 2 ? -1 : 1) * s * 0.113) / w, y: p.y }, tint[i], 0.6)
        caption(p, fish(i), Math.max(30, s * 0.139))
      }
      main(
        '轻触一群鱼',
        'Choose a shoal',
        '唤醒汐音   ·   每群鱼有不同旋律',
        'Call Siona. Each shoal has a song.',
      )
    } else {
      const p = orb(d)
      star(p)
      path(d, p)
      circle(p, 0.146 * s, tint[d.fish] + 'c0', 1.6)
      if (d.link || d.tether)
        main(
          '带鱼群飞进水晶',
          'Fly into the crystal',
          lang('一笔连击   ·   拖到球心', 'Drag to the centre for a chain'),
          'Drag to the centre for a chain',
        )
      else
        main(
          '带它们飞进水晶',
          'Fly into the crystal',
          fish(d.fish) + '   ·   拖向球心或轻触',
          fish(d.fish) + '   ·   Drag or tap the centre',
        )
    }
  } else if (c === 4 && d.world && d.lock) {
    const p = d.world,
      q = d.lock
    path(p, q)
    const drift = (d.st * 0.46) % 1
    star({ x: p.x + (q.x - p.x) * drift, y: p.y + (q.y - p.y) * drift }, '#fff8cd', 0.48)
    circle(p, Math.max(22, 0.055 * s), '#122345ad', 5)
    circle(p, Math.max(22, 0.055 * s), calibrating(d) ? '#b4ffef' : tint[d.fish], 2.3)
    circle(q, Math.max(19, 0.046 * s), '#34131e88', 6)
    circle(q, Math.max(19, 0.046 * s), '#fff9d5', 2.8)
    star(q)
    const e = error(d)
    const inner = calibrating(d)
    if (!d.turn) tap({ x: p.x + (q.x - p.x) * drift, y: p.y + (q.y - p.y) * drift }, Math.max(13, 0.033 * s))
    const label = inner ? '1 / 2   引路星' : '2 / 2   ' + fish(d.fish) + '星'
    main(
      inner ? '拖引路星入金环' : '拖动亮星，停在金环',
      inner ? 'Guide planet into the ring' : 'Drag the lit planet to the ring',
      Math.abs(e) < 0.22
        ? '已对齐，松手启程'
        : (e < 0 ? '空白处向左滑' : '空白处向右滑') +
            '   ·   ' +
            label +
            '   ' +
            Math.round(Math.abs(e) * 57.296) +
            '°',
      Math.abs(e) < 0.22
        ? 'Aligned. Let go.'
        : (e < 0 ? 'Swipe left off orbit' : 'Swipe right off orbit') +
            '   ·   ' +
            (inner ? '1 / 2' : '2 / 2  ' + fish(d.fish)) +
            '   ' +
            Math.round(Math.abs(e) * 57.296) +
            '°',
    )
  } else if (c === 5) {
    const p = timePoint(d),
      f = syncWindow(d)
    const text = d.delay
      ? d.focus === 1
        ? lang('完美共鸣', 'Perfect')
        : lang('穿越', 'In time')
      : f < 0.69
        ? lang('按住', 'Hold')
        : f > 1.29
          ? lang('过了', 'Late')
          : lang('松手', 'Release')
    circle(p, 0.141 * s, '#1a0e2199', 7)
    circle(p, 0.141 * s, '#fce1a138', Math.max(8, 0.064 * s))
    if (f > 0) {
      const exact = Math.abs(f - 1) < 0.11
      circle(
        p,
        0.141 * s * f,
        exact ? '#ffffff' : f >= 0.69 && f <= 1.29 ? '#7affec' : '#fff8cc',
        exact ? 5.4 : 3.6,
      )
      if (exact) circle(p, 0.141 * s + 6, '#91ffde', 1.55)
    } else circle(p, 0.141 * s * ((d.st * 0.67) % 1), '#fff8cc77', 1.8)
    caption(p, text)
    main(
      '按住蓄力，合环时松手',
      'Hold and release as rings meet',
      '回程   ' +
        (d.step + 1) +
        ' / 3    ·   ' +
        ['每一跳更快', '先快，再慢，最后居中', '中速，极速，缓行'][d.tide || 0],
      'Home   ' +
        (d.step + 1) +
        ' / 3    ·   ' +
        ['Shorter each jump', 'Fast, slow, medium', 'Medium, fast, slow'][d.tide || 0],
    )
  }
  g.restore()
}
