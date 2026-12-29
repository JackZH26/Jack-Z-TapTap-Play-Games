'use strict'

const paths = {
  pin: '<path d="M12 22C10 19 4 14 4 9a8 8 0 1 1 16 0c0 5-6 10-8 13Z"/><circle cx="12" cy="9" r="2.8"/>',
  gear: '<path d="M10 2h4l1 3 3 1 2-.4 2 4-2 2v2l2 2-2 3-3-.5-2 1.5-1 2h-4l-1-2-2-1.5-3 .5-2-3 2-2v-2l-2-2 2-4L6 6l3-1Z"/><circle cx="12" cy="12" r="3.5"/>',
  book: '<path d="M12 6Q7 3 2 5v15q5-2 10 0 5-2 10 0V5q-5-2-10 1Z" fill="#ffe19a"/><path d="M12 6v14M5 9h3m-3 4h3m8-4h3m-3 4h3"/>',
  map: '<path fill="#8ed4bd" d="m2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3Zm7-3v15m6 3V6"/>',
  shirt: '<path fill="#ff997d" d="m8 3-6 4 2 5 3-1v10h10V11l3 1 2-5-6-4c-1 5-7 5-8 0Z"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  star: '<path fill="#ffd16c" d="m12 2 3 6 7 1-5 5 1.5 7-6.5-3.5L5.5 21 7 14 2 9l7-1Z"/>',
  float:
    '<path d="m12 2 .1 5M3 20q3-2 6 0t6 0 6 0"/><circle cx="12" cy="12" r="6" fill="#fff7d4"/><path d="M6 12a6 6 0 0 1 12 0Z" fill="#ff7955"/>',
  paw: '<ellipse cx="12" cy="16" rx="6" ry="4" fill="currentColor"/><circle cx="4" cy="10" r="1.5" fill="currentColor"/><circle cx="20" cy="10" r="1.5" fill="currentColor"/><circle cx="9" cy="5" r="1.5" fill="currentColor"/><circle cx="15" cy="5" r="1.5" fill="currentColor"/>',
  reel: '<circle cx="10" cy="11" r="7" fill="#fff2c4"/><circle cx="10" cy="11" r="3"/><path d="m12 13 6 6h3m-4-8h4M4 19h8"/>',
}

const icon = (name) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.85" aria-hidden="true">' +
  paths[name] +
  '</svg>'

const img = (k) => '<img src="' + texture(k) + '" alt="">'

const fishLabel = (i) => (P.records[i]?.n ? fish[i][2] : '线索 ' + fish[i][0])

function specimen(i) {
  return P.records[i]?.n
    ? img(fishKey(i))
    : '<svg class="mystery" data-layer="' +
        fish[i][3] +
        '" viewBox="0 0 100 100" role="img" aria-label="尚未钓获"><ellipse cx="50" cy="79" rx="32" ry="6" fill="currentColor" opacity=".18"/><circle cx="50" cy="45" r="29" fill="currentColor"/><path d="M22 44a28 28 0 0 1 56 0Q64 38 50 44T22 44" fill="#fff" opacity=".24"/><path d="M30 35q3-7 11-10" stroke="#fff" opacity=".8" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M42 39a8.5 8.5 0 1 1 12 8q-4 2-4 5" fill="none" stroke="#fffde9" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="61" r="3.5" fill="#fffde9"/><g fill="currentColor" opacity=".65"><circle cx="15" cy="60" r="4"/><circle cx="82" cy="18" r="5"/><circle cx="72" cy="10" r="2.5"/></g></svg>'
}

const btn = (act, label, cn = '') => '<button class="' + cn + '" data-act="' + act + '">' + label + '</button>'

const points = (s) => s.toLocaleString('en-US')

const crowned = (i) => {
  let r = P.records[i],
    a = fish[i]
  return r?.n && (r.best.cm - a[6]) / (a[7] - a[6]) >= 0.95
}

let timer,
  albumOffset = 0,
  detail = -1,
  detailMode = 'best',
  viewToken = 0

function toast(s) {
  $('status').textContent = s
  $('status').classList.add('show')
  clearTimeout(timer)
  timer = setTimeout(() => $('status').classList.remove('show'), 2100)
}

function textAt(el, s) {
  el.textContent !== s && (el.textContent = s)
}

function nextMilestone() {
  const w = wear.find((a) => a[3] > P.points)
  return w ? '距「' + w[1] + '」还差 ' + points(w[3] - P.points) + ' 分' : '十二套穿搭已集齐'
}

function updateUI() {
  const app = $('app'),
    won = 'won' === state,
    r = result
  $('spot').innerHTML = icon('pin') + zones[P.z] + ' <small>⌄</small>'
  app.classList.toggle('watching', ai)
  app.classList.toggle('reduced', P.light)
  $('where').textContent = P.sailing
    ? trips[P.z].title + ' · ' + (ticket(P.z).legs.length + 1) + '/3'
    : waterNames[P.spot] + ' · ' + countAt(P.z) + '/12'
  $('total').innerHTML = icon('star') + points(P.points)
  $('settings').innerHTML = icon('gear')
  $('report').hidden = !won
  $('read').hidden = 'pull' !== state
  $('head').classList.toggle('off', active() || 'land' === state)
  $('head').inert = active() || 'land' === state || ai
  $('app').classList.toggle('left', !!P.left)
  'cast' === state && $('status').classList.remove('show')
  won || ($('report').innerHTML = '')
  if (won && r) {
    let a = fish[r.i]
    $('report').innerHTML =
      '<button class="polaroid" data-act="detail:' +
      r.i +
      '">' +
      img(fishKey(r.i)) +
      '<span class="badge">' +
      (r.credit ? (r.fresh ? '新发现' : r.best ? '新纪录' : '又见面啦') : '合照') +
      '</span></button><div class="summary"><small>' +
      a[4] +
      '　' +
      (r.crown ? '金冠 · ' : '') +
      r.cm.toFixed(1) +
      ' cm</small><b>' +
      a[2] +
      '</b><span>+' +
      r.score +
      ' 分' +
      (r.skill && r.credit ? '　稳收 +10' : '') +
      '</span></div>'
  }
  let bonus = won && r?.unlock >= 0 && P.look !== r.unlock
  $('dock').innerHTML = bonus
    ? btn('put:' + r.unlock, icon('shirt') + ' 换上「' + wear[r.unlock][1] + '」', 'prize') +
      btn('detail:' + r.i, icon('book') + ' 鱼册')
    : 'lost' === state && failures >= 2 && !P.assist
      ? btn('ease', '开启舒缓节奏', 'prize') + btn('options', icon('gear') + ' 设置')
      : btn('waters', icon('map') + '钓场') +
        btn('album', icon('book') + '鱼册 <small>' + finished() + '/60</small>') +
        btn('closet', icon('shirt') + '衣柜')
  won &&
    r?.route?.done &&
    !bonus &&
    ($('dock').innerHTML =
      btn('route:' + r.route.z, icon('map') + ' 本航线') +
      btn('trips', icon('star') + ' 航线册') +
      btn('album', icon('book') + ' 鱼册'))
  $('dock').hidden = active() || 'land' === state
  $('pad').hidden = 'land' === state
  document.querySelector('#reel span').innerHTML = icon(
    'idle' === state || 'won' === state || 'lost' === state ? 'float' : 'pull' === state ? 'reel' : 'paw',
  )
  dynamicUI()
}

function dynamicUI() {
  const p = $('prompt'),
    app = $('app'),
    key = document.querySelector('#reel strong')
  const on = 'pull' === state,
    hot = on && line >= 74
  let label = '抛一竿',
    s =
      P.target >= 0
        ? '追踪 · ' +
          fishLabel(P.target) +
          '　' +
          ((P.pity[P.target] || 0) >= 5
            ? '下一竿必遇'
            : '最多再收 ' + (5 - (P.pity[P.target] || 0)) + ' 尾即保底')
        : P.count
          ? nextMilestone()
          : P.toggle
            ? '等漂尖沉下去，再点一下'
            : '等漂尖沉下去，再按住收线'
  P.sailing && (s = tripHint())
  if ('cast' === state) {
    s = ''
    label = '抛竿中'
  }
  if ('wait' === state) {
    s = clock < aimTime ? '再等一下 · 还没沉' : P.toggle ? '沉漂后点一下扬竿' : '等漂尖沉下去，再按住'
    label = '等一等'
  }
  if ('bite' === state) {
    s = '咬钩了！'
    label = P.toggle ? '点一下扬竿' : '按住收线'
  }
  if (on) {
    let ttl = f.limit - t
    const steady = $('steady')
    steady.hidden = !f.trip
    f.trip && textAt(steady, '稳收 ' + Math.floor((100 * f.green) / Math.max(1, f.ticks)) + '%')
    document.querySelector('#tension .strain').style.width = 100 * clamp(f.over / (P.assist ? 0.85 : 0.55)) + '%'
    s = hot
      ? held
        ? P.toggle
          ? '线太紧了 · 再点一下'
          : '线太紧了 · 松手！'
        : '让它游一小段'
      : f.pre
        ? '它要冲了'
        : f.rush
          ? '它在发力'
          : held
            ? P.toggle
              ? '碰到斜纹再点一下'
              : '指针碰到斜纹就松'
            : '回到绿色，继续收'
    ttl < 4 && 0 !== f.intro && (s += ' · ' + Math.ceil(ttl) + 's')
    label = P.toggle
      ? held
        ? '点一下松线'
        : '点一下收线'
      : held
        ? hot
          ? '松手！'
          : '收线中'
        : hot
          ? '等一等'
          : '按住收线'
    document.querySelector('#tension em').style.left = line + '%'
    document.querySelector('#meters i').style.width = 100 * clamp(1 - rem / f.distance) + '%'
    textAt($('length'), Math.max(0, rem).toFixed(1) + ' m')
    textAt($('catching'), f.a[5])
  }
  'land' === state && (s = '')
  if ('won' === state) {
    s =
      12 === result.stamp
        ? 60 === finished()
          ? '全图鉴达成 · 60 种鱼'
          : '集齐十二种 · 获得钓场印章'
        : 8 === result.stamp
          ? '已解锁鱼王线索 · 可前往鱼册追踪'
          : result.unlock >= 0
            ? '已解锁 · ' + wear[result.unlock][1]
            : result.credit
              ? nextMilestone()
              : '接手体验 · 下一竿开始计分'
    label = '再抛一竿'
  }
  if ('won' === state && result?.route) {
    const a = result.route
    if (a.done) {
      s = (a.record ? '新纪录 · ' : '航线完成 · ') + a.stars + ' 星　' + a.score + '/300'
      label = '继续自由钓'
    } else {
      result.unlock < 0 && (s = '稳收 ' + a.percent + '%　·　下一竿 ' + fish[nextFish()][5])
      label = '下一竿 ' + (ticket(P.z).legs.length + 1) + '/3'
    }
  }
  if ('lost' === state) {
    s = f.reason
    label = P.sailing ? '重试这竿' : '再试一竿'
  }
  if (paused) {
    s = '已暂停'
    label = '点一下继续'
  }
  app.classList.toggle('taut', on && line >= 89)
  app.classList.toggle('warn', on && f.pre)
  textAt(key, label)
  textAt(p, s)
  p.hidden = !s
  app.classList.toggle('hot', hot)
  app.classList.toggle('down', held)
}

function closePanel() {
  viewToken++
  busy = !1
  panel = ''
  preview = null
  $('safe').inert = !1
  $('shade').hidden = !0
  $('panel').innerHTML = ''
  updateUI()
}

const head = (title, sub, more = '') =>
  '<div class="ph"><div><h2>' +
  title +
  '</h2><small>' +
  sub +
  '</small></div>' +
  more +
  btn('close', icon('close'), 'cross') +
  '</div>'

function show(type, body, keep = !1) {
  const node = $('panel'),
    pos = (keep && node.querySelector('.scroll')?.scrollTop) || 0
  panel = type
  $('safe').inert = !0
  $('shade').hidden = !1
  node.className = type
  node.innerHTML = body
  node.querySelector('.cross')?.setAttribute('aria-label', '关闭')
  node.querySelector('.ph h2') && node.setAttribute('aria-label', node.querySelector('.ph h2').textContent)
  pos && node.querySelector('.scroll') && (node.querySelector('.scroll').scrollTop = pos)
}

function waters() {
  show(
    'waters',
    head('换个钓场', '每处水域都有十二种鱼') +
      '<div class="scroll"><div class="chips">' +
      Object.entries(waterNames)
        .map(([k, v]) => btn('spot:' + k, v, P.spot === k ? 'sel' : ''))
        .join('') +
      '</div>' +
      btn(
        'trips',
        icon('paw') + '<span>黑猫的三竿旅行</span><small>★ ' + totalStars() + '/15　›</small>',
        'tripLink primary',
      ) +
      zones
        .map((z, i) =>
          btn(
            'go:' + i,
            img(env[i]) + '<b>' + z + '</b><span>' + countAt(i) + ' / 12　' + (P.z === i ? '●' : '›') + '</span>',
            'place',
          ),
        )
        .join('') +
      '</div>',
  )
}

function album(keep = !1) {
  let z = overlayZone,
    items = fish
      .map((a, i) => i)
      .filter(
        (i) =>
          Math.floor(i / 12) === z &&
          ('全部' === filter ||
            ('未发现' === filter ? !P.records[i]?.n : '已戴冠' === filter ? crowned(i) : P.records[i]?.n)),
      )
  let cards = items
    .map((i) => {
      const a = fish[i],
        r = P.records[i]
      return btn(
        'detail:' + i,
        specimen(i) +
          '<b>' +
          (r?.n ? a[2] : canCatch(i) ? waterNames[a[3]] + ' · ' + a[5] : '集齐 8 种') +
          '</b><small>' +
          (r?.n ? (crowned(i) ? '金冠 ' : '') + r.best.cm.toFixed(1) + ' cm' : r ? '曾咬钩' : a[4]) +
          '</small>',
        'tile' + (r?.n ? ' got' : '') + (P.pins.includes(i) ? ' pinned' : ''),
      )
    })
    .join('')
  show(
    'album',
    head('黑猫的鱼册', finished() + ' / 60 种　·　' + P.count + ' 尾收获', btn('journal', '航海志', 'see')) +
      '<div class="carousel">' +
      btn('zone:-1', '‹') +
      '<b>' +
      zones[z] +
      '　' +
      countAt(z) +
      '/12</b>' +
      btn('zone:1', '›') +
      '</div><div class="scroll"><div class="chips">' +
      ['全部', '未发现', '有纪录', '已戴冠']
        .map((q) => btn('filter:' + q, q, filter === q ? 'sel' : ''))
        .join('') +
      '</div>' +
      (12 === countAt(z) ? '<div class="stamp">' + icon('paw') + zones[z] + ' · 全收集</div>' : '') +
      (60 === finished()
        ? '<div class="memorial">' +
          img('happyA5') +
          img('joy5') +
          '<b>一起钓过的夏天<br>60 种鱼，全部相遇</b></div>'
        : '') +
      '<div class="tiles">' +
      cards +
      '</div>' +
      (items.length ? '' : '<p>这一页还没有符合条件的鱼。</p>') +
      (P.pins.length
        ? '<h3>船舱留影</h3><div class="tiles">' +
          P.pins.map((i) => btn('detail:' + i, img(fishKey(i)) + fish[i][2], 'tile')).join('') +
          '</div>'
        : '') +
      '</div>',
    keep,
  )
}

function detailCard(i, mode = 'best') {
  detail = i
  detailMode = mode
  overlayZone = Math.floor(i / 12)
  let a = fish[i],
    r = P.records[i],
    rec = r?.[mode],
    seen = !!r?.n,
    open = canCatch(i),
    tracking = P.target === i
  const photo = seen
    ? '<div class="photo">' +
      img(env[overlayZone]) +
      img(lookKey(rec.look, 'happy')) +
      img(!1 === rec.accessory ? 'cat5' : catKey(rec.look, 'joy')) +
      img(fishKey(i)) +
      '<small>' +
      wear[rec.look][1] +
      '　' +
      new Date(rec.time).toLocaleDateString() +
      '</small></div><div class="chips">' +
      btn('photo:first', '初次相遇', 'first' === mode ? 'sel' : '') +
      btn('photo:best', '最长纪录', 'best' === mode ? 'sel' : '') +
      btn('pin', P.pins.includes(i) ? '取消珍藏' : '珍藏照片') +
      '</div>'
    : '<div class="ghost">' + specimen(i) + '</div>'
  show(
    'detail',
    head(seen ? a[2] : a[4] + '的线索', a[0] + '　' + a[1] + ' · ' + waterNames[a[3]] + ' · ' + a[5]) +
      '<div class="scroll">' +
      photo +
      '<h3>' +
      (seen ? a[4] + '　' + rec.cm.toFixed(1) + ' cm　·　见过 ' + r.n + ' 次' : a[8]) +
      '</h3><p>' +
      (seen
        ? '“' + a[9] + '”'
        : open
          ? '去' + a[1] + '的' + waterNames[a[3]] + '找找。追踪后，每收五条还没遇到它，下一竿就必遇。'
          : '鱼王还没现身。在这里发现 8 种鱼即可追踪，当前 ' + countAt(overlayZone) + '/8。') +
      '</p><p class="muted">体长 ' +
      a[6] +
      '–' +
      a[7] +
      ' cm　·　基础 ' +
      a[10] +
      ' 分</p></div><div class="foot">' +
      btn('back', '返回鱼册') +
      btn(
        open ? 'track:' + i : 'go:' + overlayZone,
        tracking ? '取消追踪' : open ? (seen ? '追踪纪录' : '带我去钓') : '前往钓场',
        'primary',
      ) +
      '</div>',
  )
}

function journal() {
  const full = zones.filter((_, z) => 12 === countAt(z)).length
  const kings = zones.filter((_, z) => P.records[12 * z + 11]?.n).length
  const count = fish.reduce((n, _, i) => n + (crowned(i) ? 1 : 0), 0)
  const rows = zones
    .map((zone, z) => {
      const k = 12 * z + 11,
        n = countAt(z),
        open = canCatch(k),
        got = P.records[k]?.n
      const desc = got ? '鱼王 · ' + fish[k][2] : open ? '可追踪鱼王' : '再找 ' + (8 - n) + ' 种，解锁鱼王'
      return (
        '<section class="souvenir">' +
        btn(
          'collection:' + z,
          '<span>' +
            zone +
            '　' +
            n +
            '/12<small>' +
            desc +
            '</small></span>' +
            (12 === n ? '<em>' + icon('paw') + '集齐</em>' : '›'),
          'collection',
        ) +
        btn(open ? 'detail:' + k : 'collection:' + z, specimen(k), 'king') +
        '</section>'
      )
    })
    .join('')
  show(
    'journal',
    head('我们的航海志', '印章 ' + full + '/5　·　鱼王 ' + kings + '/5　·　金冠 ' + count + '/60') +
      '<div class="scroll"><div class="letter">' +
      img(lookKey(P.look, 'happy')) +
      '<span><b>' +
      (5 === full ? '六十次初遇' : '来自黑猫的明信片') +
      '</b><small>' +
      (5 === full
        ? '船靠岸啦。你记得第一条鱼，我记得你笑起来的样子。'
        : '每到一处，发现八种鱼就能追踪鱼王。凑齐十二种，我给你盖个爪印。') +
      '</small></span></div>' +
      rows +
      '<p class="muted">点钓场查看鱼册，点鱼王查看线索。体长达到该鱼种长度区间的前 5% 可留下金冠。</p></div><div class="foot">' +
      btn('album', '回鱼册') +
      btn('trips', icon('star') + ' 三竿旅行 ' + totalStars() + '/15', 'primary') +
      '</div>',
  )
}

function closet(keep = !1) {
  null === preview && (preview = P.look)
  const pick = wear[preview],
    ok = owned(preview)
  show(
    'closet',
    head(
      '夏天的衣柜',
      wear.filter((_, i) => owned(i)).length + ' / 12 套　·　' + points(P.points) + ' 钓鱼分',
      btn('standing', '看全身', 'see'),
    ) +
      '<div class="scroll"><div class="items">' +
      wear
        .map((a, i) =>
          btn(
            'try:' + i,
            img(lookKey(i)) +
              '<b>' +
              a[1] +
              '</b><small>' +
              (i === P.look ? '穿戴中' : owned(i) ? '已解锁' : points(a[3]) + ' 分') +
              '</small>',
            'item ' + (i === preview ? 'sel' : ''),
          ),
        )
        .join('') +
      '</div></div><div class="foot">' +
      btn('cat', P.accessory ? '猫饰 · 开' : '猫饰 · 关') +
      btn(
        ok ? 'put:' + preview : 'close',
        ok ? '穿这套' : '还差 ' + points(pick[3] - P.points) + ' 分',
        'primary',
      ) +
      '</div>',
    keep,
  )
}

function standing(n) {
  preview = n
  const a = wear[n],
    ok = owned(n),
    idx = +a[0][1] - 1
  show(
    'standing',
    head(a[1], a[2] + '　·　' + (n + 1) + ' / 12') +
      '<div class="scroll"><div class="lookbook">' +
      img('Looks' + a[0][0] + idx) +
      btn('page:-1', '‹', 'prev') +
      btn('page:1', '›', 'next') +
      '</div><p class="looknote">' +
      a[4] +
      '</p><div class="track"><i style="width:' +
      Math.min(100, (100 * P.points) / Math.max(1, a[3])) +
      '%"></i></div><p class="muted">' +
      (ok ? '已解锁 · ' + points(a[3]) + ' 分' : points(P.points) + ' / ' + points(a[3]) + ' 钓鱼分') +
      '</p></div><div class="foot">' +
      btn('seated', '看坐姿') +
      btn(ok ? 'put:' + preview : 'close', ok ? '穿这套' : '回去钓鱼', 'primary') +
      '</div>',
  )
}

function options() {
  let opts = {
    assist: '舒缓节奏',
    toggle: '点按切换收放',
    left: '左手操作',
    light: '减少动态效果',
    music: '钓场旋律',
  }
  opts.sound = '游戏声音'
  navigator.vibrate && (opts.buzz = '震动反馈')
  show(
    'options',
    head('船上设置', '设置会自动保留') +
      '<div class="scroll">' +
      Object.entries(opts)
        .map(([k, v]) => btn('opt:' + k, v + '<i></i>', 'switch ' + (P[k] ? 'sel' : '')))
        .join('') +
      '<p>等浮漂完全沉下再按住。指针进入斜纹区就松手，回到绿区继续收。稳住张力能多得 10 分。</p><p>分数只增不减。集齐一处钓场的 8 种鱼，可以追踪鱼王。</p><p class="muted">' +
      (navigator.vibrate ? '震动效果取决于设备支持。' : '当前浏览器使用水花和声音提示咬钩。') +
      '　空格操作 · Esc 返回</p></div>',
  )
}

async function travel(z, spot = '', target = -1, course = '') {
  if (busy) {
    return
  }
  busy = !0
  const token = ++viewToken
  try {
    await basics(z)
    if (token !== viewToken || ai) {
      return
    }
    sceneTint = 0.32
    P.z = z
    P.sailing = course
    P.spot = spot
    P.target = target
    P.guide = !1
    save()
    closePanel()
    change('idle')
    toast(
      course ? tripHint() : target >= 0 ? '开始追踪 · ' + fishLabel(target) : zones[z] + ' · ' + waterNames[spot],
    )
  } catch {
    token === viewToken && toast('暂时未能抵达，仍在原钓场')
  } finally {
    token === viewToken && (busy = !1)
  }
}

async function act(action) {
  if (ai || !live || active() || 'land' === state || (busy && 'close' !== action)) {
    return
  }
  let [a, b] = action.split(':'),
    i = +b
  soundOn()
  tone(645, 0.056, 850, 0.035)
  switch (a) {
    case 'options':
      options()
      break

    case 'opt':
      P[b] = !P[b]
      save()
      'music' !== b || P.music || stopVoices()
      P.sound ? soundOn() : quiet()
      P.buzz || vibe('stop')
      options()
      break

    case 'ease':
      P.assist = !0
      save()
      updateUI()
      toast('已开启舒缓节奏')
      break

    case 'waters':
      waters()
      break

    case 'trips':
      tripList()
      break

    case 'route':
      routePage(i)
      break

    case 'sail':
      await travel(i, '', -1, trips[i].id)
      break

    case 'spot':
      await travel(P.z, b)
      break

    case 'go':
      await travel(i, P.spot)
      break

    case 'journal':
      journal()
      break

    case 'collection':
      overlayZone = i
      filter = 12 === countAt(i) ? '全部' : '未发现'
      album()
      break

    case 'album':
      overlayZone = P.z
      filter = '全部'
      album()
      break

    case 'zone':
      overlayZone = (overlayZone + i + 5) % 5
      album()
      break

    case 'filter':
      filter = b
      album()
      break

    case 'detail':
      if ('album' === panel) {
        albumOffset = $('panel').querySelector('.scroll').scrollTop
      } else {
        filter = '全部'
        albumOffset = 0
      }
      detailCard(i)
      break

    case 'back':
      album()
      $('panel').querySelector('.scroll').scrollTop = albumOffset
      break

    case 'photo':
      detailCard(detail, b)
      break

    case 'pin':
      if (P.pins.includes(detail)) {
        P.pins = P.pins.filter((n) => n !== detail)
      } else {
        if (!(P.pins.length < 3)) {
          return toast('最多珍藏三张，先取消一张')
        }
        P.pins.push(detail)
      }
      save()
      detailCard(detail, detailMode)
      break

    case 'track':
      await travel(Math.floor(i / 12), fish[i][3], P.target === i ? -1 : i)
      break

    case 'closet':
      closet()
      break

    case 'standing':
      standing(preview)
      break

    case 'page':
      standing((preview + i + 12) % 12)
      break

    case 'seated': {
      const token = ++viewToken
      await poses(preview)
      if (token === viewToken && 'standing' === panel) {
        closet()
        document.querySelector('.items .sel')?.scrollIntoView({
          block: 'nearest',
        })
      }
      break
    }

    case 'try': {
      const token = ++viewToken
      await poses(i)
      if ('closet' === panel && token === viewToken) {
        preview = i
        closet(!0)
      }
      break
    }

    case 'cat':
      P.accessory = !P.accessory
      save()
      closet(!0)
      break

    case 'put': {
      if (!owned(i)) {
        return
      }
      const putToken = ++viewToken
      await poses(i)
      if (ai || viewToken !== putToken) {
        return
      }
      P.look = i
      save()
      closePanel()
      tone(659, 0.14, 784, 0.05)
      tone(988, 0.24, 1046, 0.04, 0.11)
      toast('换上了「' + wear[i][1] + '」')
      break
    }

    case 'close':
      closePanel()
  }
}
