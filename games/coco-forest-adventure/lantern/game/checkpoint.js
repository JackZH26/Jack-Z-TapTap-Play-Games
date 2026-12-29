import { start } from './sim.js'
// Only bounded integers cross this boundary. No personal data, scores or active sessions.
function tag(data) {
  let h = 2166136261
  for (const c of data) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return (h >>> 0).toString(36)
}
const mask = (a, base) => a.reduce((v, k) => v | (1 << (k - base)), 0)
const flags = (m, base) => [0, 1, 2, 3].filter((i) => m & (1 << i)).map((i) => i + base)
export function encode(s) {
  const r = s.trail
  const values = [
    s.night,
    s.lesson,
    mask(s.marks, 0),
    mask(s.built, 41),
    +s.reward,
    s.years,
    r.seals,
    +(r.last === s.night),
    r.works,
    r.kit,
    r.lamps || 0,
    r.field,
    r.perfect,
    s.cut,
    s.gifts,
    s.repel,
    r.injuries,
    r.falls,
    Math.ceil(s.food),
    Math.ceil(s.fire),
    Math.ceil(s.oil),
  ]
  const pairs = Object.entries(s.bag)
    .filter(([k, n]) => n > 0 && +k <= 40)
    .flatMap(([k, n]) => [+k, n])
  const raw = [...values, ...pairs].map((x) => x.toString(36)).join('.')
  return 'COCO1-' + raw + '-' + tag(raw)
}
export function decode(code) {
  const [ver, data, sum, ...extra] = code.trim().replace(/\s/g, '').split('-')
  if (ver !== 'COCO1' || !data || extra.length || data.length > 850 || tag(data) !== sum) return
  const fields = data.split('.')
  if (fields.some((x) => !/^[a-z0-9]{1,6}$/.test(x))) return
  const values = fields.map((x) => parseInt(x, 36))
  const limits = [
    999999, 5, 15, 15, 1, 999999, 600, 1, 1023, 3, 255, 600, 600, 99999999, 99999999, 99999999, 99999999,
    99999999, 6, 160, 96,
  ]
  if (
    !values[0] ||
    values.length < limits.length ||
    values.length % 2 === 0 ||
    limits.some((max, i) => values[i] > max)
  )
    return
  const [
    night,
    lesson,
    m,
    b,
    reward,
    years,
    seals,
    done,
    works,
    kit,
    lamps,
    field,
    perfect,
    cut,
    gifts,
    repel,
    injuries,
    falls,
    food,
    fire,
    oil,
    ...bag
  ] = values
  if (seals > night || field > seals || perfect > field || (seals && lesson < 5)) return
  const v = start()
  Object.assign(v, {
    night,
    time: (night - 1) * 60,
    season: Math.floor((night - 1) / 4) % 4,
    lesson,
    marks: flags(m, 0),
    built: flags(b, 41),
    reward: !!reward,
    years,
    cut,
    gifts,
    repel,
    food,
    fire,
    oil,
    practice: true,
  })
  Object.assign(v.trail, {
    seals,
    last: done ? night : 0,
    works,
    kit,
    lamps,
    field,
    paid: seals - field,
    perfect,
    injuries,
    falls,
  })
  for (let i = 0; i < bag.length; i += 2) {
    if (!bag[i] || bag[i] > 40 || bag[i + 1] > 99999999) return
    v.bag[bag[i]] = bag[i + 1]
  }
  return v
}
