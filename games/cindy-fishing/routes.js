'use strict'

const trips = [
  {
    id: 'reef',
    title: '珊瑚初航',
    legs: ['C01', 'C03', 'C07'],
    tip: '点冲前松半拍，折返时让它先游。',
  },
  {
    id: 'lotus',
    title: '莲叶寻踪',
    legs: ['L02', 'L07', 'L08'],
    tip: '鼓气会突然绷线。深潜时多放一点。',
  },
  {
    id: 'port',
    title: '灯火归港',
    legs: ['H04', 'H06', 'H09'],
    tip: '折返会连续加速，留些余量应付第二次。',
  },
  {
    id: 'cedar',
    title: '镜湖回声',
    legs: ['S02', 'S07', 'S06'],
    tip: '潜沉时先松线，等指针回到绿区再收。',
  },
  {
    id: 'moon',
    title: '追逐星潮',
    legs: ['M04', 'M08', 'M07'],
    tip: '认准浪花再松手，让指针尽量留在绿区。',
  },
]

const speciesIndex = new Map(fish.map((row, i) => [row[0], i]))

const ticket = (z) =>
  P.routes[trips[z].id] || {
    legs: [],
    runs: 0,
    stars: 0,
    best: 0,
  }

const totalStars = () => trips.reduce((n, _, i) => n + ticket(i).stars, 0)

function nextFish() {
  const tr = trips[P.z]
  return speciesIndex.get(tr.legs[ticket(P.z).legs.length])
}

function tripScore(legs) {
  return {
    stars: legs.filter((x) => x >= 60).length,
    score: legs.reduce((x, y) => x + y, 0),
  }
}

function stampTicket() {
  if (ai || !f.trip || P.sailing !== f.trip) {
    return null
  }
  const row = ticket(P.z)
  if (trips[P.z].id !== f.trip || nextFish() !== f.i) {
    return null
  }
  const percent = Math.floor((100 * f.green) / Math.max(1, f.ticks))
  row.legs.push(percent)
  P.routes[f.trip] = row
  const report = {
    ...tripScore(row.legs),
    z: P.z,
    percent,
    done: 3 === row.legs.length,
  }
  if (report.done) {
    report.record = !row.runs || report.score > row.best
    row.best = Math.max(row.best, report.score)
    row.stars = Math.max(row.stars, report.stars)
    row.runs++
    row.legs = []
    P.sailing = ''
  }
  return report
}

function stars(n) {
  return (
    '<span class="rating" aria-label="' +
    n +
    ' 星">' +
    [0, 1, 2].map((i) => '<i class="' + (i < n ? 'lit' : '') + '">' + icon('star') + '</i>').join('') +
    '</span>'
  )
}

function tripHint() {
  const t = trips[P.z],
    i = ticket(P.z).legs.length
  return t.title + ' · 第 ' + (i + 1) + '/3 竿 · ' + fish[nextFish()][5]
}

function tripList() {
  const total = totalStars()
  const rows = trips
    .map((tr, z) => {
      const r = ticket(z),
        saved = r.legs.length
      const label = saved ? '续航 · ' + saved + '/3' : r.runs ? '最高 ' + r.best + '/300' : '尚未出发'
      return btn(
        'route:' + z,
        img(env[z]) +
          '<span><b>' +
          tr.title +
          '</b><small>' +
          zones[z] +
          '</small></span><span>' +
          stars(r.stars) +
          '<small>' +
          label +
          ' ›</small></span>',
        'voyage',
      )
    })
    .join('')
  show(
    'trips',
    head('黑猫的三竿旅行', '航线星星 ' + total + ' / 15　·　进度自动保留') +
      '<div class="scroll"><p class="routeNote">' +
      (15 === total
        ? '五条航线都已摘满星，试试看能否打破自己的稳收纪录。'
        : '每条航线钓三尾鱼。按住收线时，指针留在绿区的时间达到六成，就能摘一颗星。') +
      '</p>' +
      rows +
      '</div><div class="foot">' +
      btn('waters', '返回钓场') +
      btn('go:' + P.z, '自由钓鱼', 'primary') +
      '</div>',
  )
}

function routePage(z) {
  const tr = trips[z],
    r = ticket(z)
  let rows = tr.legs
    .map((id, n) => {
      const i = speciesIndex.get(id),
        a = fish[i],
        p = r.legs[n]
      return (
        '<div class="stop ' +
        (n === r.legs.length ? 'next' : '') +
        '">' +
        specimen(i) +
        '<span><b>' +
        fishLabel(i) +
        '</b><small>' +
        waterNames[a[3]] +
        ' · ' +
        a[5] +
        '</small></span><em>' +
        (void 0 === p ? '第 ' + (n + 1) + ' 竿' : (p >= 60 ? '★ ' : '') + p + '%') +
        '</em></div>'
      )
    })
    .join('')
  show(
    'route',
    head(
      tr.title,
      zones[z] + '　·　' + (r.runs ? '最高稳收 ' + r.best + '/300' : '完成三次收获'),
      stars(r.stars),
    ) +
      '<div class="scroll">' +
      rows +
      '<p class="routeNote">' +
      tr.tip +
      '</p><p>每尾按稳收百分比记 0–100 点，满 60 点得一星。跑鱼可重试，离开后保留进度。航线积分只用于个人纪录，钓鱼分照常累计。</p></div><div class="foot">' +
      btn('trips', '全部航线') +
      btn('sail:' + z, r.legs.length ? '继续航线' : r.runs ? '再挑战一次' : '开始航线', 'primary') +
      '</div>',
  )
}

personal.sailing !== trips[personal.z].id && (personal.sailing = '')

if (personal.sailing) {
  personal.guide = !1
  personal.target = -1
  personal.spot = ''
}
