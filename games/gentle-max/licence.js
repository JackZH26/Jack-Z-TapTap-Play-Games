import { tr } from './language.js'

import { paints, stages, stars, total, goldGap } from './stages.js'

export const licenceKey = 'gentle-max.licence.v1'

const time = (x) => (Number.isFinite(x) && x > 0 ? x : 0)

export const routeKey = (ids) => ids.map((id) => stages[id].key).join('.')

export function restore(raw) {
  let data
  try {
    data = JSON.parse(raw)
  } catch {}
  const book = {}
  for (const { key } of stages) {
    const s = data?.book?.[key]
    s &&
      [1, 2, 3].includes(s.stars) &&
      (book[key] = {
        stars: s.stars,
        solo: time(s.solo),
      })
  }
  const paint = Number.isInteger(data?.paint) && paints[data.paint]?.at <= total(book) ? data.paint : 0
  const records = {}
  for (const [route, t] of Object.entries(data?.records ?? {}).slice(-12)) {
    const keys = route.split('.')
    6 === keys.length &&
      6 === new Set(keys).size &&
      keys.every((key) => stages.some((t) => t.key === key)) &&
      time(t) &&
      (records[route] = t)
  }
  const recent = 'string' === typeof data?.recent ? data.recent.split('.') : []
  const ids = recent.map((key) => stages.findIndex((t) => t.key === key))
  return {
    book,
    paint,
    records,
    recent: 6 !== ids.length || 6 !== new Set(ids).size || ids.includes(-1) ? '' : routeKey(ids),
  }
}

export function stamp(profile, result, solo) {
  const key = stages[result.id].key
  const old = profile.book[key] || {
    stars: 0,
    solo: 0,
  }
  const best = solo && (!old.solo || result.seconds < old.solo)
  const gain = Math.max(0, result.stars - old.stars)
  profile.book[key] = {
    stars: old.stars + gain,
    solo: best ? result.seconds : old.solo,
  }
  return {
    gain,
    best,
  }
}

export function record(profile, order, seconds) {
  const key = routeKey(order),
    records = profile.records
  const old = records[key]
  delete records[key]
  records[key] = old ? Math.min(old, seconds) : seconds
  const keys = Object.keys(records)
  keys.length > 12 && delete records[keys.find((k) => k !== key)]
  return !old || old > seconds
}

export function nextGoal(t, result) {
  if (!result) {
    return tr('try', {
      goal: t.goal,
    })
  }
  if (1 === result.stars) {
    return (
      tr('aim', {
        goal: t.goal,
      }) +
      '\n' +
      tr('actual', {
        detail: t.live(result.marks),
      })
    )
  }
  if (2 === result.stars) {
    const detail = result.marks.hits
      ? tr('cleanRun')
      : tr('faster', {
          t: goldGap(t, result.seconds),
        })
    return (
      tr('last', {
        detail,
      }) +
      '\n' +
      tr('perfect', {
        t: t.gold.toFixed(2),
      })
    )
  }
  return tr('allThree', {
    goal: t.goal,
  })
}

export function licencePanel(profile, start, close, paintChanged) {
  const $ = (id) => document.getElementById(id)
  let selected = 0
  const buttons = stages.map((t, i) => {
    const el = document.createElement('button')
    el.style.setProperty('--accent', t.color)
    el.onclick = () => select(i)
    $('entries').append(el)
    return el
  })
  function select(index) {
    selected = index
    const t = stages[index],
      solo = profile.book[t.key]?.solo
    buttons.forEach((el, i) => el.setAttribute('aria-pressed', String(i === index)))
    $('exam').textContent = tr('trialGoal', {
      goal: t.goal,
    })
    $('perfect').textContent = tr('perfect', {
      t: t.gold.toFixed(2),
    })
    $('practice').textContent = tr('challenge', {
      stage: t.name,
    })
    $('pb').textContent = solo
      ? tr('best', {
          t: solo.toFixed(3),
        })
      : tr('limit', {
          t: (t.par + 2.8).toFixed(1),
        })
  }
  function refreshPaint() {
    const paint = paints[profile.paint],
      n = total(profile.book),
      next = paints.find((p) => p.at > n)
    $('paint').textContent =
      tr('paint', {
        paint: paint.name,
      }) + (n >= 6 ? '  ›' : '')
    $('paint').style.color = '#' + paint.color.toString(16).padStart(6, '0')
    $('paint').disabled = n < 6
    $('unlock').textContent = next
      ? tr('unlock', {
          n: next.at - n,
          paint: next.name,
        })
      : tr('all')
  }
  $('paint').onclick = () => {
    profile.paint = (profile.paint + 1) % paints.filter((p) => p.at <= total(profile.book)).length
    refreshPaint()
    paintChanged()
  }
  $('rematch').onclick = () =>
    start(profile.recent.split('.').map((key) => stages.findIndex((t) => t.key === key)))
  $('back').onclick = close
  $('practice').onclick = () => start([selected])
  return (index = selected) => {
    $('rematch').hidden = !profile.recent
    $('count').textContent = total(profile.book) + ' / 30 ★'
    buttons.forEach((el, i) => {
      const t = stages[i],
        n = profile.book[t.key]?.stars || 0
      const name = document.createElement('span'),
        rating = document.createElement('em')
      name.textContent = t.name
      rating.textContent = stars(n)
      el.replaceChildren(name, rating)
    })
    refreshPaint()
    select(index)
    $('licence').hidden = !1
  }
}
