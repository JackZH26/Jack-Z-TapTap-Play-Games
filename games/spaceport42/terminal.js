import { logo, manifest } from './port42.js'

import { routes, weight, pay, g, type, cargoOf, orderKey, briefs, lesson } from './rules.js'

const el = (id) => document.getElementById(id)

const number = (x) => x.toLocaleString('en-US')

export function node(tag, cls = '', ...children) {
  const element = document.createElement(tag)
  cls && (element.className = cls)
  element.append(...children)
  return element
}

export function panel(mode, serial, title, headline, body, buttons) {
  const m = el('modal')
  m.className = 'terminal ' + mode
  m.setAttribute('aria-labelledby', 'dialogTitle')
  const h = node('h2', '', title)
  h.id = 'dialogTitle'
  m.replaceChildren(
    node('div', 'rail', node('div', 'stamp', logo()), node('span', '', serial), node('i')),
    node('section', 'details', node('div', 'headline', node('b', '', headline), h), ...body),
    node('div', 'choices'),
  )
  for (let [label, fn, cls] of buttons) {
    const b = node('button', cls, ...(Array.isArray(label) ? label : [label]))
    b.disabled = !fn
    b.onclick = () => {
      m.close()
      fn?.()
    }
    m.lastElementChild.append(b)
  }
  m.open || m.showModal()
  m.scrollTop = 0
  m.querySelector('.details').scrollTop = 0
  m.querySelector('.choices .prime')?.focus({
    preventScroll: !0,
  })
  return m
}

export function receipt(s, db, title, actions) {
  const ok = s.ok,
    earn = pay(s),
    limit = 5 === s.r ? 3 : 5
  const tip = s.reason.includes('主货')
    ? '主货受损。把它放在底层，侧风来前夹紧。'
    : s.reason.includes('停机')
      ? '倾斜过久。向翘起的一侧拖动配重，必要时制动。'
      : '最后 5 秒把倾角压到 ' + limit + '°内，按住接驳 1 秒。'
  const rows = cargoOf(s).map((q, i) => {
    const bar = node('i')
    bar.style.setProperty('--loss', q.loss.toFixed(2) + '%')
    const row = node(
      'div',
      'loss',
      node('em', '', manifest[type(q)][0]),
      node('span', '', g(q)[0] + (q === s.dropped ? '＊' : '')),
      node('div', '', bar),
      node('b', '', q.loss.toFixed(1) + '%'),
    )
    row.style.setProperty('--n', i)
    return row
  })
  const stamps = routes.map((_, i) => node('i', ((db.done >> i) & 1 ? 'built ' : '') + (s.r === i ? 'here' : '')))
  const stage = s.week >= 0 ? 'W' + (s.week + 1) : '0' + (s.r + 1)
  const amount = node(
    'div',
    'total',
    node('small', '', 'NET / 净运费'),
    node('strong', '', number(earn)),
    node('span', '', 'CR'),
  )
  const record = orderKey(s)
  const note = ok
    ? '累计 ' + number(db.cash) + ' CR　 /　班次纪录 ' + number((s.v ? db.records : db.best)[record] || earn)
    : tip
  const summary = node('p', 'note')
  if (ok && s.marks) {
    const labels = ['交付', briefs[s.r][2], '精确锁闭']
    summary.append(labels.map((name, i) => ((s.marks >> i) & 1 ? '● ' : '○ ') + name).join('　'), node('br'))
  }
  summary.append(note)
  s.v && summary.append(node('br'), lesson(s))
  const values = [
    ['载重', weight(cargoOf(s)), 't'],
    ['峰值倾角', s.peak.toFixed(1), '°'],
    ['用时', (s.elapsed + (s.stop || 0)).toFixed(1), 's'],
  ]
  const stats = node(
    'div',
    'stats',
    ...values.map(([k, v, u]) => node('div', '', node('small', '', k), node('b', '', v), ' ' + u)),
  )
  const line = node(
    'div',
    'subline',
    node('span', '', s.dropped ? '货物　＊中转交付' : 'CARGO / 货物'),
    node('span', '', '损耗'),
  )
  const m = panel(
    'receiptMode ' + (ok ? 'delivered' : 'stopped'),
    stage + ' / ' + routes[s.r][0] + '　 ·　' + (ok ? '交付回执' : '中止记录'),
    ok ? title : s.reason,
    ok ? 'Delivered' : 'Stopped',
    [node('div', 'routeTape', ...stamps), amount, stats, line, ...rows, summary],
    actions,
  )
  const total = m.querySelector('.total strong')
  if (!earn || db.quiet || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return
  }
  let start = performance.now()
  requestAnimationFrame(function change(t) {
    if (!total.isConnected || !m.open) {
      return
    }
    const p = Math.min(1, Math.max(0, (t - start) / 420))
    total.textContent = number(Math.round(earn * (1 - (1 - p) ** 3)))
    p < 1 && requestAnimationFrame(change)
  })
}

export function settings(db, s, apply, resume, leave, restore) {
  const controls = [
    ['music', '音乐', 'MUSIC'],
    ['effects', '机械音效', 'FX'],
    ['voice', '系统语音', 'VOX'],
  ].map(([key, label, code]) => {
    const input = node('input')
    input.type = 'range'
    input.min = 0
    input.max = 100
    input.dataset.channel = key
    input.value = db[key]
    input.setAttribute('aria-label', label)
    return node(
      'label',
      'fader',
      node('span', '', label, node('small', '', code)),
      input,
      node('output', '', input.value),
    )
  })
  const toggled = [
    ['mute', '静音'],
    ['quiet', '减弱动效'],
    ['skipTour', '自动略过转运'],
    ['hideTarget', '隐藏好友目标'],
  ]
    .filter(([key]) => 'hideTarget' !== key || !1)
    .map(([key, label]) => {
      const b = node('button', '', label, node('i'))
      b.dataset.option = key
      b.setAttribute('role', 'switch')
      b.setAttribute('aria-checked', String(!!db[key]))
      return b
    })
  const help = node(
    'details',
    '',
    node('summary', '', '操作手册　/　Controls'),
    node(
      'p',
      '',
      '点货卡自动配载，或先点空位再点货卡。灰色货卡只收四成运费。建材箱可叠单格货。上栏预估偏载，三块表显示高度、实际倾角和速度。航程按 120 倍时间演示。',
    ),
    node(
      'p',
      '',
      '配重移向翘起的一侧，制动减振，夹紧保护货物 4 秒。最后 5 秒保持倾角不超过 ' +
        (5 === s.r ? 3 : 5) +
        '°，按住接驳 1 秒。',
    ),
    node(
      'p',
      '',
      '白针是当前倾角，细针预估约一秒后的偏转。中转班点偏载预览卸后重心，有两件可卸时可点首卸切换。精确锁闭要求最后 0.75 秒倾角在 ±1.5° 内，转速低于每秒 2°。',
    ),
    node('p', '', 'A / D 配重　S 回中　空格 制动　F 夹紧　E 接驳　Esc 暂停'),
  )
  const controlsPage = () => settings(db, s, apply, resume, leave, restore)
  const actions = [['继续作业', resume, 'prime']]
  restore && actions.push(['接续上次　' + routes[db.s.r][0], restore])
  't' in s &&
    actions.push([
      '返回装载',
      () =>
        panel(
          'confirm',
          '42 / 作业暂停',
          '结束本次上行？',
          'Abort',
          [node('p', '', '保留这份配载，本次运输不计运费。')],
          [
            ['继续作业', resume, 'prime'],
            ['确认返回装载', leave],
            ['返回设置', controlsPage],
          ],
        ),
    ])
  const m = panel(
    'controls',
    'SYS / 0' + (s.r + 1) + '　' + routes[s.r][0],
    '设置 · 作业暂停',
    'Settings',
    [...controls, node('div', 'switches', ...toggled), help],
    actions,
  )
  for (const input of m.querySelectorAll('[data-channel]')) {
    input.oninput = () => {
      db[input.dataset.channel] = +input.value
      input.nextElementSibling.value = input.value
      apply()
    }
  }
  for (const button of m.querySelectorAll('[data-option]')) {
    button.onclick = () => {
      const k = button.dataset.option
      db[k] = !db[k]
      button.setAttribute('aria-checked', String(db[k]))
      apply()
    }
  }
}
