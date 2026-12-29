import { ui, useEnglish } from './locale.js'
import { crests } from '../game/heraldry.js'
import { trials, trialLabel, trialText, trialCount, trialAsh } from '../game/covenants.js'
import { gallery, exhibit } from './collection.js'
import { by, icon, tile, clicker as btn } from './icons.js'
import { rooms, edges, seals, countSeals, route, sealed, pad, passable, clamp } from '../game/dungeon.js'
import {
  weapons,
  glyphs,
  school,
  contracts,
  activeWeek,
  forge,
  equip,
  grade,
  gradeColor,
  bonus,
  cost,
  affixes,
  attributes,
  salvage,
  autoPlan,
  commitPlan,
} from '../game/arsenal.js'
import { panel } from './panel.js'
import { feats } from '../game/chronicle.js'
import { bonds, relics, roman, worth, colors } from '../game/relics.js'
import { waveTotal } from '../game/siege.js'
import {
  tabTitle,
  label,
  artName,
  glyphName,
  bossName,
  itemName,
  slotName,
  tierName,
  houseName,
  desc,
  heritage,
  sourceNames,
  attacks,
  advice,
  objective,
} from './text.js'
import { sources } from '../game/combat.js'
import { browserState } from '../game/local.js'

const time = (value) => {
  const secs = Math.round(value)
  return Math.floor(secs / 60) + ':' + pad(secs % 60)
}
const num = (v, places = 0) => Number(v.toFixed(places))
const pct = (v) => num(v * 100) + '%'
const tag = (key, label, selected = false, opts = '') =>
  btn(key, label, 'tab' + (selected ? ' selected' : ''), 'aria-pressed="' + selected + '" ' + opts)
const act = (key, label, enabled = true, css = '') => btn(key, label, 'can ' + css, enabled ? '' : 'disabled')
const prime = (key, label, enabled = true) => act(key, label, enabled, 'prime')
const minor = (label) => '<small>' + label + '</small>'
const row = (html) => '<div class="actions">' + html + '</div>'
const head = (label, right = '') => '<div class="sub"><b>' + label + '</b>' + right + '</div>'
const cell = (label, v) => '<div>' + minor(label) + '<strong>' + v + '</strong></div>'
const cols = (...cells) => '<div class="columns">' + cells.join('') + '</div>'
const block = (html) => '<div class="block">' + html + '</div>'
import { treasure, jewel } from './treasure.js'
const figure = (i, alt = false) => '<div class="glyph">' + tile(i, alt) + '</div>'
const mark = (i, text) => btn(i, icon('close'), 'dismiss', 'aria-label="' + text + '"')
const sideLabel = (i, en) => (en ? ['N', 'E', 'S', 'W'] : ['北', '东', '南', '西'])[i]
const ink = (text, hex) => '<span style="color:' + hex + '">' + text + '</span>'
const title = (text) => '<div class="name">' + text + '</div>'
const branch = (label, caption, key, lit, thumb = '') =>
  btn(
    key,
    thumb + '<div><b>' + label + '</b>' + minor(caption) + '</div>',
    'branch' + (lit ? ' selected' : ''),
    'aria-pressed="' + lit + '"',
  )
const rootTabs = ['arms', 'bag', 'map', 'pause']
const qualityNames = [
  ['自动', '流畅', '均衡', '精细', '极致'],
  ['Auto', 'Low', 'Balanced', 'High', 'Ultra'],
]
const rName = (a, en) => ink(itemName(a, en), gradeColor[grade(a)] || '#a28f76')
const stats = (a, en) =>
  cols(
    cell(en ? 'Life' : '生命', a.hp),
    cell(en ? 'Attack' : '攻击', pct(a.atk)),
    cell(en ? 'Speed' : '移速', num(a.speed, 1)),
    cell(en ? 'Area' : '范围', pct(a.area)),
  )
const body = by('modal')
const practice = () => ''
function difference(a, b, en) {
  const f = (zh, english, v, w, suffix = '') => {
    const old = num(v, 1),
      next = num(w, 1)
    return old === next
      ? ''
      : cell(
          en ? english : zh,
          old +
            ' ' +
            ink((next > old ? '+' : '') + num(next - old, 1) + suffix, next > old ? '#a5efc7' : '#ff968b'),
        )
  }
  const html =
    f('生命', 'Life', a.hp, b.hp) +
    f('攻击', 'Attack', a.atk * 100, b.atk * 100, '%') +
    f('移速', 'Speed', a.speed, b.speed) +
    f('范围', 'Area', a.area * 100, b.area * 100, '%') +
    f('攻速', 'Tempo', 100 / a.pace, 100 / b.pace, '%') +
    f('冷却缩减', 'Haste', 100 - a.cdr * 100, 100 - b.cdr * 100, '%') +
    f('护盾', 'Guard', a.ward, b.ward, 's')
  return html ? cols(html) : ''
}
function engrave(a, en) {
  const r = relics[a.id],
    stat = affixes[a.rune]
  const temp = a.tier + a.temper * 0.7 + a.asc * 0.65
  const core = [
    (en ? 'Attack' : '攻击') + ' +' + num(temp * 3.7, 1) + '%',
    (en ? 'Life' : '生命') + ' +' + num(temp * 4.5, 1),
    (en ? 'Life' : '生命') + ' +' + num(temp * 4.5, 1),
    (en ? 'Speed' : '移速') + ' +' + num(temp * 1.34, 1) + '%',
    (en ? 'Area' : '范围') + ' +' + num(temp * 2.15, 1) + '%',
    (en ? 'Guard' : '护盾') + ' +' + num(temp * 0.092, 2) + 's',
  ][a.slot]
  const run =
    grade(a) > 0 ? ink(stat[+en] + ' +' + bonus(a) + (a.rune === 1 ? '' : '%'), gradeColor[grade(a)]) : ''
  return (
    '<div class="etch">' +
    core +
    (a.roll ? '　' + (en ? 'Edge' : '攻击') + ' +' + num(a.roll * 0.42, 1) + '%' : '') +
    (run ? '　' + run : '') +
    '</div>' +
    (r
      ? '<p>' + desc(r, en) + (r.legacy ? '<br>' + ink(en ? heritage[r.id] : r.legacy, '#e6c795') : '') + '</p>'
      : '')
  )
}
function badge(a, en, slot, key, selected = false, more = '') {
  const r = relics[a?.id]
  const tone = a ? gradeColor[grade(a)] : '#a28969'
  const level = a ? ' ' + roman(a.tier) + (a.temper ? ' +' + a.temper : '') : ''
  return btn(
    key,
    '<span class="sigil">' +
      treasure(a, slot) +
      (a?.locked ? icon('lock') : '') +
      '</span><span>' +
      '<b>' +
      (!a ? slotName(slot, en) : itemName(a, en)) +
      '</b>' +
      minor(a ? (r ? houseName(r.house, en) : slotName(slot, en)) + ' ' + level : en ? 'Empty' : '空位') +
      '</span>' +
      more,
    'gear' + (selected ? ' selected' : ''),
    'style="--tier:' + tone + '" ' + (!a ? 'disabled' : ''),
  )
}
function resonance(a, skill, en) {
  const active = a.count.flatMap((cnt, i) =>
    cnt >= 2
      ? [
          '<p>' +
            ink(itemName(bonds[i], en), colors[i]) +
            '　' +
            (i < 6 && skill !== i
              ? ink((en ? 'Requires ' : '需要 ') + houseName(i, en), '#ff9983')
              : desc(bonds[i], en)) +
            '</p>',
        ]
      : [],
  )
  return (
    active.join('') ||
    minor(
      en
        ? 'Equip two relics of the same house to awaken its power.'
        : '穿戴同派两件可共鸣。主技派系需与铭刻契合。',
    )
  )
}
function crest(id) {
  const o = crests[id]
  return (
    '<svg class="crest" viewBox="-11 -11 22 22" fill="none" stroke="' +
    o.color +
    '" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' +
    o.paths.map((p) => '<polyline points="' + p.join(' ') + '"/>').join('') +
    '</svg>'
  )
}
function mapBody(s, focus, en) {
  const d = s.save,
    r = s.room,
    choice = rooms[focus],
    path = route(r.id, focus, d.cleared)
  let grid = '',
    lines = ''
  const x = (k) => 12.5 + rooms[k].x * 25,
    z = (k) => 12.5 + rooms[k].z * 25
  for (const [i, j] of edges) {
    const live = path.includes(i) && path.includes(j) && Math.abs(path.indexOf(i) - path.indexOf(j)) === 1
    lines +=
      '<line x1="' +
      x(i) +
      '" y1="' +
      z(i) +
      '" x2="' +
      x(j) +
      '" y2="' +
      z(j) +
      '" stroke="' +
      (live ? '#b6edf1' : (i === 16 || j === 16) && countSeals(d.cleared) < 4 ? '#b4412a' : '#b19669') +
      '" stroke-width="' +
      (live ? 1.16 : 0.58) +
      '"/>'
  }
  for (const room of rooms.slice(1)) {
    const id = room.id,
      here = r.id === id,
      seen = d.cleared.includes(id)
    const t = id === 16 ? 15 : id === 6 ? 14 : room.boss ? 8 + seals.indexOf(id) : -1
    const name = label(room, en)
    grid += btn(
      'loc-' + id,
      (t >= 0 ? tile(t) : crest(id)) + '<b>' + pad(id) + '</b>' + (seen ? '<span class="dot"></span>' : ''),
      'chamber' +
        (here ? ' here' : '') +
        (seen ? ' known' : '') +
        (focus === id ? ' selected' : '') +
        (t >= 0 ? ' unique' : ' named') +
        (d.pin === id ? ' pinned' : ''),
      'aria-pressed="' + (focus === id) + '" aria-label="' + pad(id) + ' ' + name + '" title="' + name + '"',
    )
  }
  const gates = choice.doors
    .slice()
    .sort((a, b) => a.side - b.side)
    .map((g) => {
      const closed = sealed(g, d.cleared)
      return btn(
        'loc-' + g.to,
        sideLabel(g.side, en) + '　' + pad(g.to) + ' ' + label(rooms[g.to], en) + (closed ? icon('lock') : ''),
        'route' + (path[1] === g.to ? ' line' : ''),
      )
    })
    .join('')
  const legend = en ? 'Blue frame · You     Gold dot · Cleared' : '蓝框为所在房　　金点为已净化'
  const status =
    focus === r.id
      ? en
        ? 'You are here'
        : '当前位置'
      : d.cleared.includes(focus)
        ? en
          ? 'Cleared'
          : '已净化'
        : choice.boss
          ? en
            ? 'Guardian'
            : '守印者'
          : en
            ? 'Uncleared'
            : '未净化'
  const next = path[1],
    first = r.doors.find((g) => g.to === next)
  const hint = next
    ? passable(s, first)
      ? (en ? 'Leave through ' : '先往') +
        sideLabel(first.side, en) +
        (en ? ' gate · ' : '门　') +
        path.map(pad).join(' · ')
      : en
        ? 'Clear this room or retreat.'
        : '先净化本房，或从来路撤退。'
    : focus === 16 && r.id !== 16
      ? en
        ? 'Four seals required'
        : '集齐四印再来'
      : en
        ? 'Walk into a gate on the wall.'
        : '走入墙面传送门穿行。'
  return (
    '<div class="chart"><div><div class="labyrinth"><svg viewBox="0 0 100 100" preserveAspectRatio="none">' +
    lines +
    '</svg>' +
    grid +
    '</div><div class="legend">' +
    legend +
    '</div></div><div>' +
    head(
      (en ? 'Seals  ' : '时印　') + countSeals(d.cleared) + ' / 4',
      minor((en ? 'Cleared ' : '净化 ') + d.cleared.length + ' / 16'),
    ) +
    '<div class="rowSeals">' +
    seals
      .map((n, j) =>
        btn(
          'loc-' + n,
          tile(8 + j) + '<span>' + pad(n) + '</span>',
          d.cleared.includes(n) ? 'held' : '',
          'aria-label="' + label(rooms[n], en) + '"',
        ),
      )
      .join('') +
    '</div>' +
    title(crest(focus) + pad(focus) + '　' + label(choice, en)) +
    minor(status + ' · ' + waveTotal(focus) + (en ? ' waves · ' : ' 波 · ') + bossName(focus, en)) +
    minor(objective(focus, en)) +
    '<div class="lanes">' +
    gates +
    '</div><p class="go">' +
    hint +
    '</p>' +
    row(
      (next && d.pin !== focus
        ? prime('pin-' + focus, (en ? 'Guide to ' : '引路至 ') + pad(focus))
        : d.pin
          ? act('pin-0', (en ? 'Unpin ' : '取消引路 ') + pad(d.pin))
          : '') +
        (next || d.pin
          ? act('close', en ? 'Return' : '回到房间')
          : prime('close', en ? 'Back to the room' : '回到房间')),
    ) +
    (trials[focus]
      ? '<p>' +
        minor(
          (d.stamps.includes(focus) ? (en ? 'Feat earned · ' : '已留痕 · ') : en ? 'Feat · ' : '留痕 · ') +
            trialText(focus, en),
        ) +
        '</p>'
      : '') +
    '</div></div>'
  )
}
function smithBody(s, en) {
  const d = s.save,
    cf = (zh, eg) => (en ? eg : zh)
  const active = d.focus >= 0 ? houseName(d.focus, en) : cf('未指定', 'Unbound')
  return (
    head(cf('定向寻宝', 'Bind loot'), ink(active, colors[d.focus] || '#cfc1af')) +
    block(
      cf(
        '「认出我了吗？你借走了那一夜，我就一直替你守着这炉火。」',
        '“Remember me? You borrowed a night. I’ve kept the coals alive ever since.”',
      ) +
        '<p>' +
        cf(
          '本次远征每净化一间新房，至少掉落一件指定流派的遗物，优先补齐缺少的部位。可随时回炉更换。',
          'Each new clearance this journey grants a relic of your chosen house. Missing slots have priority. Return here to change it.',
        ) +
        '</p>',
    ) +
    row(
      prime('close', ui('returnForge', cf('回到炉心', 'Return'))) +
        act('bind-0', cf('解除指定', 'Unbind'), d.focus >= 0) +
        act('bag', cf('铸造与配装', 'Forge & equip')),
    ) +
    bonds
      .map((b, i) =>
        branch(
          ink(houseName(i, en), colors[i]) +
            (school(d) === i ? cf(' · 当前铭刻', ' · Current art') : '') +
            (i === d.focus ? cf(' · 已指定', ' · Bound') : ''),
          cf('两件共鸣 · ', 'Pair · ') + desc(b, en),
          'bind-' + (i + 1),
          d.focus === i,
        ),
      )
      .join('')
  )
}
function featBody(s, en) {
  const d = s.save,
    cf = (zh, eg) => (en ? eg : zh)
  return (
    head(cf('历代留痕', 'All journeys'), minor(d.stamps.length + ' / ' + trialCount)) +
    block(
      cf(
        '每一场战斗都有一种特殊打法。完成后净化房间，可领取额外灰烬。每次远征每房限领一次，不影响开启传送门。',
        'Every battle has a feat. Clear the room after performing it for bonus ash once per journey. Gates never require feats.',
      ),
    ) +
    rooms
      .slice(1)
      .filter((r) => trials[r.id])
      .map((r) =>
        branch(
          pad(r.id) +
            '　' +
            trialLabel(r.id, en) +
            (d.stamps.includes(r.id) ? cf(' · 已收录', ' · Recorded') : ''),
          trialText(r.id, en) + '　+' + trialAsh(r.id),
          'mapto-' + r.id,
          d.stamps.includes(r.id),
        ),
      )
      .join('')
  )
}
function armsBody(s, en, w) {
  const d = s.save,
    a = s.attr,
    b = weapons[w],
    g = d.glyph[w],
    skill = school(d, w)
  const cf = (zh, eg) => (en ? eg : zh)
  const belt = weapons
    .map((arm, i) =>
      btn(
        'pick-' + i,
        tile(i) + '<span>' + label(arm, en) + '</span>' + (i === d.weapon ? minor(cf('在手', 'Equipped')) : ''),
        'equip' + (w === i ? ' selected' : ''),
        'aria-pressed="' + (w === i) + '"',
      ),
    )
    .join('')
  const marks = glyphs[w]
    .map((t, i) => branch(glyphName(w, i, en), t[en ? 3 : 1], 'glyph-' + i, i === g, icon('seal')))
    .join('')
  const cooldown = s.cd[w] > 0 ? cf('冷却剩余 ', 'Ready in ') + s.cd[w].toFixed(1) + 's' : cf('已就绪', 'Ready')
  return (
    '<div class="arsenal">' +
    belt +
    '</div><div class="split"><div>' +
    block(
      '<div class="artdesc">' +
        figure(w + 4) +
        '<div>' +
        title(artName(w, en)) +
        minor(label(b, en) + '　·　' + cooldown) +
        '</div></div><p>' +
        label({ cn: b.note, en: b.info }, en) +
        '</p>' +
        cols(
          cell(cf('攻击间隔', 'Tempo'), num(b.pace * a.pace, 2) + 's'),
          cell(cf('攻击距离', 'Reach'), b.reach + 'm'),
          cell(cf('主技冷却', 'Recharge'), num(b.cd * a.cdr, 1) + 's'),
        ) +
        head(ink(houseName(skill, en), colors[skill]), minor(cf('净化 ', 'Cleared ') + d.mastery[w])) +
        minor(
          (a.count[skill] >= 2 ? cf('已激活 ', 'Awakened ') : cf('两件共鸣 ', 'Pair ')) + desc(bonds[skill], en),
        ) +
        row(
          prime(
            'take-' + w,
            w === d.weapon
              ? ui('returnFight', cf('返回战斗', 'Return'))
              : ui('wield', cf('换上', 'Wield')) + ' ' + label(b, en),
          ),
        ),
    ) +
    '</div>' +
    '<div>' +
    head(cf('选择铭刻', 'Choose an engraving'), minor(cf('即时生效', 'Instant'))) +
    marks +
    '<p class="muted">' +
    cf(
      '换武保留各自的冷却。轻点右侧换武钮可轮换，按 1 至 4 直接拔出。',
      'Each arm keeps its cooldown. Use Swap to cycle, or press 1 to 4.',
    ) +
    '</p></div></div>'
  )
}
function bagBody(menu, s, en) {
  const d = s.save,
    cf = (zh, eng) => (en ? eng : zh)
  const inv = d.kit.map((a, i) => badge(a, en, i, 'item-' + i)).join('')
  const select = menu.filter
  const hits = d.bag
    .map((a, i) => ({ a, i }))
    .filter(({ a }) => select === -1 || a.slot === select)
    .sort((u, v) => grade(v.a) - grade(u.a) || v.a.tier - u.a.tier || v.i - u.i)
  const nav = [-1, 0, 1, 2, 3, 4, 5]
    .map((i) => tag('filter-' + (i + 1), i < 0 ? cf('全部', 'All') : slotName(i, en), select === i))
    .join('')
  const list = hits
    .map(({ a, i }) =>
      badge(a, en, a.slot, 'item-' + (6 + i), false, s.prizes.includes(a) ? '<span class="new"></span>' : ''),
    )
    .join('')
  return (
    head(
      cf('灰烬 ', 'Ash ') + d.ash + '　·　' + d.found.length + ' / 100',
      btn('codex', cf('图录', 'Codex'), 'link'),
    ) +
    '<div class="inventory">' +
    inv +
    '</div>' +
    stats(s.attr, en) +
    row(
      prime('plan', ui('plan', cf('一键配装', 'Suggest set')), !!d.bag.length) +
        (menu.undo ? act('undo', cf('撤销', 'Undo')) : '') +
        act('arms', cf('兵器与铭刻', 'Armoury')),
    ) +
    (s.room.id === 6 && s.won
      ? row(act('smith', cf('旧影 · 定向寻宝', 'Echo · Bind loot')))
      : d.focus >= 0
        ? minor(cf('定向寻宝 · ', 'Bound to ') + houseName(d.focus, en))
        : '') +
    resonance(s.attr, school(d), en) +
    head(cf('行囊', 'Pack'), minor(d.bag.length + ' / 120')) +
    '<div class="filters">' +
    nav +
    '</div>' +
    (list
      ? '<div class="inventory">' + list + '</div>'
      : '<p class="muted">' + cf('净化房间可获得遗物。', 'Clear chambers for relics.') + '</p>')
  )
}
function gearBody(a, s, en, confirm = false, fitted = true) {
  const d = s.save,
    worn = d.kit[a.slot],
    on = worn === a,
    amount = worth(a) + a.temper + 3 * a.asc
  const cf = (zh, eg) => (en ? eg : zh)
  const level = grade(a),
    t = cost(a),
    u = cost(a, true)
  const statsOf = (i) =>
    block(
      '<div class="artdesc">' +
        jewel(i) +
        '<div>' +
        title(rName(i, en)) +
        minor(tierName(i, en) + '　·　' + slotName(i.slot, en) + '　' + roman(i.tier) + '　+' + i.temper) +
        '</div></div>' +
        engrave(i, en) +
        (grade(i) === 5
          ? minor(
              cf('蚀铸特效 · 触发时追击并回复 1 生命', 'Eclipsed · When triggered, deal a second hit and heal 1'),
            )
          : ''),
    )
  if (confirm)
    return (
      statsOf(a) +
      '<p>' +
      cf('分解后永久失去这件遗物，得到 ' + amount + ' 灰烬。', 'Destroy this relic for ' + amount + ' ash?') +
      '</p>' +
      row(act('back', ui('cancel', cf('取消', 'Cancel'))) + prime('scrap', cf('确认分解', 'Salvage')))
    )
  const next = d.kit.slice()
  next[a.slot] = a
  const trial = attributes({ ...d, kit: next })
  const lock = a.locked || worn?.locked
  return (
    head(
      on ? cf('已穿戴', 'Equipped') : fitted ? cf('试穿中', 'Previewing') : cf('原装对照', 'Current look'),
      minor(cf('灰烬 ', 'Ash ') + d.ash),
    ) +
    '<div class="split"><div>' +
    statsOf(a) +
    row(
      (on ? '' : prime('equip', lock ? cf('已锁定', 'Locked') : ui('equip', cf('穿戴', 'Equip')), !lock)) +
        act(
          'lock',
          icon('lock') + (a.locked ? ui('unlock', cf('解锁', 'Unlock')) : ui('lock', cf('锁定', 'Lock'))),
        ) +
        (on ? '' : act('erase', cf('分解', 'Salvage'), !a.locked)),
    ) +
    (!on ? difference(s.attr, trial, en) + resonance(trial, school(d), en) : resonance(s.attr, school(d), en)) +
    '</div><div>' +
    (worn && !on ? head(cf('替换', 'Replaces')) + statsOf(worn) : '') +
    head(cf('灰烬锻造', 'Forge'), minor(cf('淬炼 ', 'Temper ') + a.temper + ' / 3')) +
    minor(
      cf(
        '淬炼强化属性。升品提高词缀并解锁蚀铸追击。',
        'Temper for stats. Ascend for affixes and an extra hit at Eclipsed.',
      ),
    ) +
    row(
      act(
        'temper',
        t ? ui('temper', cf('淬炼', 'Temper')) + ' · ' + t : cf('淬炼已满', 'Fully tempered'),
        t && !a.locked && t <= d.ash,
      ) +
        act(
          'ascend',
          u ? ui('ascend', cf('升品', 'Ascend')) + ' · ' + u : cf('品质已满', 'Max grade'),
          u && !a.locked && u <= d.ash,
        ),
    ) +
    (u
      ? minor(cf('下一级　', 'Next grade　') + ink(tierName({ ...a, asc: a.asc + 1 }, en), gradeColor[level + 1]))
      : '') +
    '</div></div>'
  )
}
function planBody(plan, s, en) {
  const cf = (zh, eg) => (en ? eg : zh)
  const bondList = (l, v) =>
    l.length ? v + ' ' + l.map((i) => ink(itemName(bonds[i], en), colors[i])).join(' · ') : ''
  return (
    head(cf('可替换 ', 'Changes ') + plan.swaps, minor(houseName(school(s.save), en))) +
    (plan.swaps
      ? plan.items
          .map((a, i) =>
            a === s.save.kit[i]
              ? ''
              : '<div class="choice">' +
                jewel(a) +
                '<div>' +
                minor(slotName(i, en) + '　' + itemName(s.save.kit[i], en)) +
                '<b>' +
                rName(a, en) +
                '　' +
                roman(a.tier) +
                '</b>' +
                minor(desc(relics[a.id], en)) +
                '</div></div>',
          )
          .join('') +
        difference(plan.before, plan.after, en) +
        '<p>' +
        bondList(plan.gain, cf('激活', 'Gain')) +
        '</p><p>' +
        bondList(plan.loss, cf('失去', 'Lose')) +
        '</p>'
      : '<p>' +
        cf(
          '现有装备已符合当前铭刻，锁定的遗物会保留。',
          'This set fits your engraving. Locked relics are kept.',
        ) +
        '</p>')
  )
}
function codexBody(s, en, schoolId) {
  const groups = colors.map((hex, i) => tag('house-' + i, ink(houseName(i, en), hex), i === schoolId)).join('')
  return (
    head((en ? 'Found ' : '已发现 ') + s.save.found.length + ' / 100') +
    '<div class="filters">' +
    groups +
    '</div>' +
    block(ink(itemName(bonds[schoolId], en), colors[schoolId]) + '　' + desc(bonds[schoolId], en)) +
    '<div class="cabinet">' +
    relics
      .filter((a) => a.house === schoolId)
      .map((a) => {
        const seen = s.save.found.includes(a.id)
        return (
          '<article class="choice' +
          (seen ? '' : ' unseen') +
          '">' +
          jewel(a) +
          '<div>' +
          ink(itemName(a, en), gradeColor[a.q]) +
          '　' +
          minor(seen ? slotName(a.slot, en) : en ? 'Unknown' : '未获得') +
          minor(desc(a, en)) +
          '</div></article>'
        )
      })
      .join('') +
    '</div>'
  )
}
// A weapon switch or an automatic hit is not a cast. Keep old saves
// with no per-weapon cast data unlabelled rather than implying four misses.
function quartet(room, arts, en) {
  if (room !== 16 || !Number.isInteger(arts)) return ''
  const missing = weapons.filter((_, i) => !(arts & (1 << i))).map((w) => artName(weapons.indexOf(w), en))
  const tip = missing.length
    ? (en ? 'Missing arts · ' : '未施放 · ') + missing.join(en ? ', ' : '、')
    : en
      ? 'All four arts cast'
      : '四种主技已施放'
  const icons = weapons
    .map((_, i) => '<i' + (arts & (1 << i) ? ' class="cast"' : '') + '>' + tile(i + 4) + '</i>')
    .join('')
  return (
    '<div class="quartet"><b>' +
    (en ? 'Quartet' : '四重奏') +
    '　' +
    (4 - missing.length) +
    '/4</b><span>' +
    icons +
    '</span>' +
    minor(tip) +
    '</div>'
  )
}
function reportBody(menu, s, en, page) {
  const d = s.save,
    n = +en,
    cf = (zh, eg) => (en ? eg : zh),
    defeat = page === 'defeat',
    win = page === 'final'
  const all = menu.full && d.records.length && page !== 'spoils'
  const base =
    (page === 'report' ? menu.rec : null) ??
    (s.won ? d.records.find((r) => r.room === s.room.id) : null) ??
    s.record()
  const sample = all ? [...d.records, ...(s.failed ? [s.record()] : [])] : [base]
  const sum = (k) => sample.reduce((a, item) => a + (+item?.[k] || 0), 0)
  const part = sources.map((k) => sample.reduce((a, r) => a + Math.max(0, Number(r?.damage?.[k]) || 0), 0))
  const total = part.reduce((a, b) => a + b, 0)
  const bars = part
    .map((x, i) => ({ x, i }))
    .sort((a, b) => b.x - a.x)
    .filter((e) => e.x)
    .map(
      ({ x, i }) =>
        '<div class="share">' +
        sourceNames[n][i] +
        '<div><i style="width:' +
        pct(x / total) +
        '"></i></div><b>' +
        x +
        '</b><small>' +
        pct(x / total) +
        '</small></div>',
    )
    .join('')
  const cause = attacks[base.cause]
  const weaponTotals = weapons
    .map((w, i) => ({ name: label(w, en), n: sample.reduce((sum, r) => sum + (r.byWeapon?.[i] || 0), 0) }))
    .filter((t) => t.n > 0)
    .sort((a, b) => b.n - a.n)
  const trace =
    all || !trials[base.room]
      ? ''
      : block(
          head(
            (base.trial ? cf('已留痕 · ', 'Feat · ') : cf('挑战 · ', 'Challenge · ')) + trialLabel(base.room, en),
            base.trial ? ink(cf('灰烬 +', 'Ash +') + trialAsh(base.room), '#e9c68e') : '',
          ) +
            minor(trialText(base.room, en)) +
            (base.bonus ? '<p>' + cf('未毁契约　灰烬 +', 'Intact pacts · Ash +') + base.bonus + '</p>' : ''),
        )
  const extra =
    all || !base.turns?.length
      ? ''
      : head(cf('变招时刻', 'Phase shifts'), minor(base.turns.map((t) => t + ' s').join('　·　')))
  const detail = defeat
    ? block(
        minor(
          cf('波次 ', 'Wave ') +
            s.wave +
            ' / ' +
            waveTotal(s.room.id) +
            (s.boss ? ' · ' + bossName(s.room.id, en) : ''),
        ) +
          '<b>' +
          cf('倒在', 'Last hit · ') +
          ink(cause?.[n] || cf('未知攻击', 'Unknown'), '#ff9072') +
          (en ? '' : '之下') +
          '　−' +
          Math.round(s.stat.last.amt) +
          '</b><p>' +
          advice[cause?.[2] ?? 2][n] +
          '</p>' +
          minor(
            d.fails >= 2
              ? cf('重试时获得 20% 减伤', '20% protection on retry')
              : cf('本房重试，保留所有装备', 'Retry with all gear'),
          ),
      )
    : win
      ? block(
          '<div class="artdesc">' +
            figure(15) +
            '<div>' +
            title(cf('城中，钟声又响了。', 'The bells ring once more.')) +
            '<div class="summaryline">' +
            minor(cf('总用时（含重试）', 'All attempts ') + time(d.elapsed)) +
            minor(cf('净化 ', 'Cleared ') + d.cleared.length + ' / 16') +
            '</div>' +
            '</div></div>',
        )
      : ''
  const training = false
  const score = training
    ? head(
        cf('试炼通过', 'Guardian defeated'),
        minor(cf('受击 ', 'Hits taken ') + s.hits + '　' + cf('剑返 ', 'Counters ') + s.counters),
      )
    : ''
  const buttons = training
    ? prime('repeatPractice', ui('repeat', cf('再战本场', 'Fight again'))) +
      act('practice', ui('changeBoss', cf('换首领', 'Change boss')))
    : defeat
      ? prime('retry', ui('retry', cf('本房重试', 'Retry'))) +
        act('arms', cf('换武', 'Arms')) +
        act('bag', cf('配装', 'Gear'))
      : win
        ? prime('contract', cf('选择誓约', 'Vows')) + act('close', ui('explore', cf('继续探索', 'Explore')))
        : act('close', ui('return', cf('返回', 'Return')))
  const items = s.prizes.filter((a) => d.bag.includes(a) || d.kit.includes(a))
  const loot =
    (page === 'spoils' || win) && items.length
      ? head(cf('已收入行囊', 'Collected'), minor(cf('灰烬 +', 'Ash +') + s.ash)) +
        '<div class="inventory">' +
        items
          .map((a) => badge(a, en, a.slot, 'item-' + (d.bag.includes(a) ? 6 + d.bag.indexOf(a) : a.slot)))
          .join('') +
        '</div>' +
        row(
          prime('plan', ui('plan', cf('一键配装', 'Suggest set')), !!d.bag.length) +
            act('bag', cf('打开行囊', 'Relics')),
        )
      : ''
  return (
    score +
    detail +
    row(buttons) +
    (training ? '' : practice(en)) +
    (!all || win || defeat ? quartet(base.room, base.arts, en) : '') +
    loot +
    (s.room.id === 6 && s.won ? row(act('smith', cf('旧影 · 定向寻宝', 'Echo · Bind loot'))) : '') +
    head(
      all
        ? s.failed
          ? cf('通关房与本次败局', 'Clears + this loss')
          : cf('净化房间合计', 'Cleared rooms')
        : pad(base.room) + '　' + label(rooms[base.room], en),
      d.records.length && page !== 'spoils'
        ? btn('total', all ? cf('仅本房', 'Room') : cf('看总计', 'Total'), 'link')
        : '',
    ) +
    cols(
      cell(cf('时间', 'Time'), time(sum('seconds'))),
      cell(cf('伤害', 'Damage'), total),
      cell(cf('击杀', 'Kills'), sum('kills')),
      cell(cf('失血', 'Lost'), sum('lost')),
    ) +
    cols(
      cell(cf('回爆', 'Bursts'), sum('explosions')),
      cell(cf('剑返', 'Counters'), sum('counters')),
      cell(cf('避伤', 'Avoided'), sum('evades')),
      cell(cf('主技', 'Arts'), sum('skills')),
    ) +
    (bars ? '<div class="breakdown">' + bars + '</div>' : '') +
    minor(
      cf(
        '避伤只计无敌期间躲过的攻击。连续多段只计一次。',
        'Avoided counts attacks dodged while invulnerable. Rapid hits count once.',
      ),
    ) +
    (all ? minor(cf('此处未计入此前的失败与撤退。', 'Earlier losses and retreats are excluded here.')) : '') +
    (weaponTotals.length
      ? head(cf('武器贡献', 'Weapon damage')) + minor(weaponTotals.map((w) => w.name + ' ' + w.n).join('　·　'))
      : '') +
    extra +
    (sum('vaults')
      ? '<p>' +
        minor(
          cf(
            '近身三影腾空 ' + sum('vaults') + ' 次，已计入回爆。',
            sum('vaults') + ' close-range vaults counted in Bursts.',
          ),
        ) +
        '</p>'
      : '') +
    (base.missed && !all
      ? '<p>' +
        minor(
          cf(
            '有 ' + base.missed + ' 次双影只成盾。红印闪亮时松手可以剑返。',
            base.missed + ' early guards. Release on the final flare to counter.',
          ),
        ) +
        '</p>'
      : '') +
    trace
  )
}
function pauseBody(s, en) {
  const d = s.save,
    cf = (zh, eg) => (en ? eg : zh)
  const slider = (key, t) =>
    '<label class="vol"><span>' +
    t +
    '</span><input type="range" min="0" max="100" value="' +
    Math.round(d[key] * 100) +
    '" data-level="' +
    key +
    '"><output>' +
    pct(d[key]) +
    '</output></label>'
  return (
    '<div class="split"><div>' +
    head(pad(s.room.id) + '　' + label(s.room, en), minor(time(d.elapsed))) +
    block(
      '<p>' +
        (en ? s.room.story : s.room.lore) +
        '</p>' +
        minor(
          contracts[d.contract][en ? 2 : 0] + '　·　' + cf('时印 ', 'Seals ') + countSeals(d.cleared) + ' / 4',
        ) +
        (trials[s.room.id] && !s.won
          ? '<p>' +
            minor(cf('留痕 · ', 'Feat · ') + trialText(s.room.id, en)) +
            '</p>' +
            quartet(s.room.id, s.schoolMask, en)
          : ''),
    ) +
    row(
      prime('close', ui('resume', cf('继续', 'Resume'))) +
        act('help', tabTitle('help', en)) +
        act('book', tabTitle('book', en)),
    ) +
    practice(en) +
    (s.won && s.room.id === 16 ? row(act('final', cf('终章战报', 'Daybreak'))) : '') +
    row(
      act('imprints', cf('留痕 ', 'Feats ') + d.stamps.length + '/' + trialCount) +
        (s.room.id === 6 && s.won ? act('smith', tabTitle('smith', en)) : '') +
        act('gallery', tabTitle('gallery', en)) +
        act('reset', ui('newJourney', cf('重启远征', 'New journey'))) +
        (d.winning.length ? act('contract', tabTitle('contract', en)) : ''),
    ) +
    '</div><div>' +
    head(
      ui('audio', cf('声场', 'Audio')),
      btn(
        'mute',
        icon(d.muted ? 'mute' : 'sound') +
          (d.muted ? ui('muted', cf('已静音', 'Muted')) : ui('sound', cf('声音开', 'Sound on'))),
        'link',
      ),
    ) +
    slider('music', ui('music', cf('配乐', 'Music'))) +
    slider('sound', ui('sfx', cf('音效与人声', 'SFX & voice'))) +
    head(ui('quality', cf('画质', 'Quality')), minor(cf('自动跟随帧耗', 'Auto tracks frame time'))) +
    '<div class="filters">' +
    qualityNames[+en].map((name, i) => tag('quality-' + i, name, i - 1 === d.quality)).join('') +
    '</div>' +
    row(
      act(
        'reduce',
        d.motion ? ui('reduce', cf('减弱动态', 'Reduce motion')) : ui('motion', cf('恢复动态', 'Full motion')),
      ) +
        act(
          'quiet',
          d.quietHud
            ? ui('fullHUD', cf('完整界面', 'Full HUD'))
            : ui('minimalHUD', cf('精简界面', 'Minimal HUD')),
        ) +
        act('lang', cf('English', '中文')),
    ) +
    '<div class="build">VESPER　·　' +
    BUILD +
    '</div></div></div>'
  )
}
const guide = [
  [
    '穿过亡者',
    '移动时自动攻击，贴近敌人会收影。三影齐，松开移动，沿走过的路倒序引爆。',
    'Cross the dead',
    'Move to strike. Brush past foes to gain shadows. Release movement at three to detonate them in reverse.',
  ],
  [
    '末拍剑返',
    '一、两影提前松手成盾。重击将落时，红印内会保留双影。双影合拢闪白时松手剑返，或走出红印、闪现收第三影。',
    'Counter the flare',
    'One or two shadows guard. An incoming heavy strike holds two in its path. Release at the white flash to counter, or dash out to collect a third.',
  ],
  [
    '兵器与连招',
    '右侧轻点换武，点左上兵器切换铭刻。主技冷却各自独立，可以先用杖聚怪，再用重槌击碎。',
    'Chain attacks',
    'Tap Swap to cycle. Open Arms for engravings. Cooldowns are independent. Try Eventide then Knell.',
  ],
  [
    '三影腾空',
    '与首领相距六步左右、没有障碍时，集齐三影后松手。起跳避开攻击，落地再引爆影子。',
    'Aerial strike',
    'Release three shadows near a boss with a clear path. Vault an attack and detonate on landing.',
  ],
  [
    '打破护幕',
    '首领亮起护幕，末拍反击或闪开锁点都能将其击破。破势时多造成 38% 伤害。',
    'Shatter the veil',
    'Counter or dodge away from the lock point. Exposed foes take 38% extra damage.',
  ],
  [
    '回廊与四印',
    '清场后穿过发光的门。战斗中在来门点两次撤退，重置本房。集齐 04、08、11、13 的时印，穿过 12 或 15 的终门。',
    'Four seals',
    'Walk into lit gates. Press Retreat twice at the entrance to reset a fight. Collect seals in 04, 08, 11 and 13, then enter the forge from 12 or 15.',
  ],
  [
    '平台手柄',
    '左摇杆移动。A 收影，B 闪现，X 主技，Y 换武。LB 地图，RB 行囊，LT 兵器，RT 穿门。按开始键暂停，菜单内用方向键选择，A 确定，B 返回。',
    'Gamepad on Play',
    'Move with the left stick. A releases, B dashes, X casts, Y swaps. LB Map, RB Relics, LT Arms, RT Gate. Start pauses. In menus move with the D-pad, confirm with A and go back with B.',
  ],
  [
    '操作',
    '左侧拖动移动，右侧拖动转镜头。键鼠用 WASD 移动、鼠标右键拖动转镜，C 复位，Shift 闪现，空格收影，E 主技，Q 换武，F 穿门，H 精简界面。',
    'Controls',
    'Drag left to move, right to orbit. WASD moves. Drag RMB to orbit. C centres, Shift dashes, Space releases, E casts, Q swaps, F enters a gate. H toggles the minimal HUD.',
  ],
]
function bookBody(s, en) {
  const d = s.save,
    cf = (zh, eg) => (en ? eg : zh)
  return (
    head(
      cf('净化记录', 'Chambers') + '　' + d.cleared.length + ' / 16',
      btn('gallery', tabTitle('gallery', en), 'link'),
    ) +
    (d.records.length
      ? [...d.records]
          .reverse()
          .map((record, index) =>
            branch(
              pad(record.room) + '  ' + label(rooms[record.room], en),
              time(record.seconds) +
                '　' +
                cf('剑返 ', 'Counters ') +
                record.counters +
                '　' +
                cf('受击 ', 'Wounds ') +
                record.hits,
              'rec-' + (d.records.length - index - 1),
              false,
            ),
          )
          .join('')
      : minor(cf('净化第一座殡所，写下你的第一篇战报。', 'Clear the House of Rain to record a battle.'))) +
    head(cf('历代记录', 'History')) +
    cols(
      cell(cf('击杀', 'Kills'), d.kills),
      cell(cf('通关', 'Wins'), d.winning.length),
      cell(cf('收集', 'Relics'), d.found.length),
    ) +
    head(cf('武器净化次数', 'Weapon clears')) +
    weapons
      .map((w, i) => '<div class="choice">' + figure(i) + label(w, en) + '　' + d.mastery[i] + '</div>')
      .join('') +
    head(cf('旅途印记', 'Milestones')) +
    feats
      .map(([zh, eg]) =>
        minor((d.ach.includes(zh) ? cf('已达成', 'Earned') : cf('未达成', 'Locked')) + '　' + cf(zh, eg)),
      )
      .join('') +
    (d.legacy
      ? minor(
          cf(
            '沿用旧版装备。旧旅途' + (d.legacyRoom ? '第 ' + d.legacyRoom + ' 房' : '') + '的存档已保留。',
            'Gear imported. The original save' + (d.legacyRoom ? ' in room ' + d.legacyRoom : '') + ' is intact.',
          ),
        )
      : '')
  )
}
export class Menu {
  constructor(api) {
    this.api = api
    this.page = ''
    this.stack = []
    this.filter = -1
    this.undo = null
    this.body = body
    this.level = 0
    body.addEventListener('input', (e) => {
      const key = e.target.dataset.level
      if (key === 'music' || key === 'sound') {
        this.s.save[key] = clamp(+e.target.value / 100, 0, 1)
        e.target.nextElementSibling.textContent = pct(this.s.save[key])
        this.api.changed('audio')
      }
    })
    // Direction, confirm and back work with actual keys as well as the host's
    // mapped gamepad events. Do not rely on synthetic keydown producing click.
    document.addEventListener(
      'keydown',
      (e) => {
        if (!this.page || body.hidden || e.altKey || e.metaKey || e.ctrlKey || e.isComposing) return
        if (e.target.closest?.('input,textarea,select')) return
        const code = e.code,
          step =
            code === 'ArrowUp' || code === 'ArrowLeft'
              ? -1
              : code === 'ArrowRight' || code === 'ArrowDown'
                ? 1
                : 0
        const ok = code === 'Space' || code === 'Enter' || code === 'NumpadEnter'
        const back = code === 'ShiftLeft' && !e.isTrusted
        if (!step && !ok && !back) return
        e.preventDefault()
        e.stopImmediatePropagation()
        if (e.repeat && !step) return
        if (back) {
          this.back()
          return
        }
        const all = [...body.querySelectorAll('button:not(:disabled)')].filter((b) => b.getClientRects().length)
        const active = all.indexOf(document.activeElement)
        if (ok && active >= 0) {
          all[active].click()
          return
        }
        const preferred = body.querySelector(
          '#scroll button.prime:not(:disabled),#scroll button[data-key="resume"],#scroll button[data-key="retry"]',
        )
        const initial = all.includes(preferred) ? preferred : all.find((b) => b.closest('#scroll')) || all[0]
        const to = active < 0 ? initial : all[(active + step + all.length) % all.length]
        if (!to) return
        to.focus({ preventScroll: true })
        to.scrollIntoView({ block: 'nearest', inline: 'nearest' })
        if (ok && this.page === 'defeat' && to.dataset.key === 'retry') to.click()
      },
      true,
    )
    body.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return
      const all = body.querySelectorAll('button:not(:disabled),input')
      if (!all.length) return
      const target = e.shiftKey ? all[all.length - 1] : all[0]
      if (
        !body.contains(document.activeElement) ||
        document.activeElement === (e.shiftKey ? all[0] : all[all.length - 1])
      ) {
        e.preventDefault()
        target.focus()
      }
    })
  }
  mount(s) {
    this.s = s
    this.page = ''
    this.stack = []
    body.hidden = true
    body.replaceChildren()
    this.undo = null
    this.filter = -1
    this.rec = null
    this.item = null
  }
  open(page, root = false) {
    if (!this.s) return
    if (!this.page) {
      this.api.pause(true)
      this.stack = []
    } else if (root) this.stack = []
    else if (this.page !== page) this.stack.push({ name: this.page, scroll: this.scroll })
    this.page = page
    this.full = page === 'final'
    const s = this.s,
      d = s.save
    if (page === 'map') this.focus = d.pin || s.room.id
    if (page === 'arms' || page === 'gear') this.w = d.weapon
    if (page === 'gallery') {
      if (s.room.boss) this.sovereign = s.room.id
      this.guardian = this.sovereign || 4
    }
    if (page === 'codex') this.house = school(d)
    if (page === 'contract') this.contract = activeWeek()
    if (page === 'plan') this.suggestion = autoPlan(d)
    if (page === 'spoils' || page === 'bag') this.api.inspect()
    this.draw(0)
  }
  close() {
    if (this.s.failed) {
      if (this.page !== 'defeat') this.open('defeat', true)
      return
    }
    body.hidden = true
    body.replaceChildren()
    this.page = ''
    this.stack = []
    this.api.pause(false)
    by('stage').focus({ preventScroll: true })
  }
  back() {
    if (!this.stack.length) return this.close()
    const p = this.stack.pop()
    this.page = p.name
    this.full = this.page === 'final'
    this.draw(p.scroll)
  }
  get scroll() {
    return by('scroll')?.scrollTop || 0
  }
  draw(saved = this.scroll) {
    const s = this.s,
      d = s.save,
      en = useEnglish(d.lang),
      cf = (zh, eg) => (en ? eg : zh)
    let html = '',
      page = this.page
    switch (page) {
      case 'smith':
        html = smithBody(s, en)
        break
      case 'imprints':
        html = featBody(s, en)
        break
      case 'gallery':
        html = gallery(s, this.guardian, en)
        break
      case 'arms':
        html = armsBody(s, en, this.w)
        break
      case 'map':
        html = mapBody(s, this.focus, en)
        break
      case 'bag':
        html = bagBody(this, s, en)
        break
      case 'book':
        html = bookBody(s, en)
        break
      case 'codex':
        html = codexBody(s, en, this.house)
        break
      case 'gear':
      case 'erase':
        html = gearBody(this.item, s, en, page === 'erase', this.fitted)
        break
      case 'plan':
        html = planBody(this.suggestion, s, en)
        break
      case 'pause':
        html = pauseBody(s, en)
        break
      case 'report':
      case 'spoils':
      case 'defeat':
      case 'final':
        html = reportBody(this, s, en, page)
        break
      case 'help':
        html = guide.map((g) => head(g[en ? 2 : 0]) + '<p>' + g[en ? 3 : 1] + '</p>').join('')
        break
      case 'contract':
        html =
          contracts
            .map((g, k) =>
              branch(
                g[en ? 2 : 0] +
                  (k === activeWeek() ? cf('　·　本周', '　·　Weekly') : '') +
                  (d.best[k] ? cf('　最佳 ', '　Best ') + time(d.best[k]) : ''),
                g[en ? 3 : 1],
                'vow-' + k,
                k === this.contract,
              ),
            )
            .join('') + row(prime('journey', cf('按此誓约重启', 'Start this vow')))
        break
      case 'reset':
        html =
          block(
            title(contracts[this.contract][en ? 2 : 0]) +
              '<p>' +
              cf(
                '清除本次远征的房间进度和时印，回到雨夜殡所。保留遗物、灰烬、武器铭刻和历代记录。',
                'Return to the House of Rain. Clear this journey and its seals. Keep your gear, ash, engravings and history.',
              ) +
              '</p>',
          ) +
          row(
            act('back', ui('cancel', cf('取消', 'Cancel'))) +
              prime('begin', ui('restart', cf('确认重启', 'Restart'))),
          )
        break
      default:
        return
    }
    const back = !!this.stack.length
    const screenName = tabTitle(page, en)
    const bar =
      (back ? btn('back', icon('back'), 'dismiss', 'aria-label="' + ui('back', cf('返回', 'Back')) + '"') : '') +
      (page === 'gallery'
        ? '<nav>' +
          tag('index-0', ui('guardians', cf('守印者', 'Guardians')), this.guardian < 20) +
          tag('index-1', ui('retinue', cf('随葬者', 'Retinue')), this.guardian >= 20) +
          '</nav>'
        : rootTabs.includes(page)
          ? '<nav>' + rootTabs.map((t) => tag(t, tabTitle(t, en), t === page)).join('') + '</nav>'
          : '<h2>' + screenName + '</h2>') +
      (page === 'defeat' ? '' : mark('close', ui('close', cf('关闭', 'Close'))))
    const who = body.contains(document.activeElement) ? document.activeElement.dataset.key : null
    body.hidden = false
    body.setAttribute('aria-label', screenName)
    const show = page === 'arms' || page === 'gallery' || page === 'gear'
    const scroll = '<div id="scroll" tabindex="-1">' + html + '</div>'
    // Keep consent visible even with six proposed replacements on a short screen.
    const foot =
      page === 'plan'
        ? row(
            act('back', ui('back', cf('返回', 'Back'))) +
              (this.suggestion.swaps ? prime('apply', cf('确认换装', 'Apply')) : ''),
          )
        : ''
    body.classList.toggle('studio', show)
    panel(
      body,
      '<section class="folio ' +
        page +
        '"><div class="brim">' +
        bar +
        '</div>' +
        (show
          ? '<div class="examine">' +
            exhibit(page, en, page === 'gear' && d.kit[this.item.slot] !== this.item, this.fitted) +
            scroll +
            '</div>'
          : scroll) +
        foot +
        '</section>',
    )
    by('scroll').scrollTop = saved || 0
    const focus = who && [...body.querySelectorAll('button')].find((el) => el.dataset.key === who && !el.disabled)
    ;(focus || by('scroll')).focus({ preventScroll: true })
  }
  action(key, keyboard) {
    const s = this.s,
      d = s.save
    const [k, v] = key.split('-')
    const idx = Number(v)
    const en = useEnglish(d.lang)
    if (keyboard && (key === 'pause' || key === this.page)) return this.back()
    if (keyboard && !rootTabs.includes(key)) return
    if (rootTabs.includes(key)) return this.open(key, !s.failed)
    let a = this.item
    switch (k) {
      case 'close':
        return this.close()
      case 'back':
        return this.back()
      case 'retry':
        return this.api.retry()
      case 'begin':
        return this.api.newRun(this.contract)
      case 'reset':
        this.contract = 0
        return this.open('reset')
      case 'journey':
        return this.open('reset')
      case 'rec':
        this.rec = d.records[idx]
        return this.open('report')
      case 'bind':
        if (s.room.id !== 6 || !s.won || idx < 0 || idx > 9) return
        d.focus = idx - 1
        this.api.changed('focus')
        break
      case 'pin':
        if (!idx || (rooms[idx] && idx !== s.room.id && route(s.room.id, idx, d.cleared).length)) {
          d.pin = idx
          this.api.changed('pin')
          return this.close()
        }
        break
      case 'loc':
        this.focus = idx
        break
      case 'house':
        this.house = idx
        break
      case 'filter':
        this.filter = idx - 1
        break
      case 'vow':
        this.contract = idx
        break
      case 'total':
        this.full = !this.full
        break
      case 'pick':
        this.w = idx
        return this.draw(0)
      case 'demo':
        return this.api.show('demo')
      case 'enlarge':
        return this.api.show('enlarge')
      case 'index':
        if (idx) {
          if (this.guardian < 20) this.guardian = this.soldier || 20
        } else if (this.guardian >= 20) this.guardian = this.sovereign || 4
        return this.draw(0)
      case 'boss':
        this.guardian = idx
        if (idx >= 20) this.soldier = idx
        else this.sovereign = idx
        return this.draw(0)
      case 'mapto':
        this.open('map')
        this.focus = idx
        return this.draw(0)
      case 'take':
        s.command('weapon', idx)
        this.api.changed('kit')
        return this.close()
      case 'glyph':
        d.glyph[this.w] = idx
        this.api.changed('glyph', this.w * 3 + idx)
        break
      case 'quiet':
        d.quietHud = !d.quietHud
        this.api.changed('options')
        break
      case 'reduce':
        d.motion = d.motion ? 0 : 1
        this.api.changed('options')
        break
      case 'quality':
        d.quality = idx - 1
        this.api.changed('quality')
        break
      case 'lang':
        d.lang = en ? 'zh' : 'en'
        this.api.changed('lang')
        break
      case 'mute':
        d.muted = !d.muted
        this.api.changed('audio')
        break
      case 'fit':
        this.fitted = !this.fitted
        break
      case 'item':
        this.fitted = true
        this.item = idx < 6 ? d.kit[idx] : d.bag[idx - 6]
        if (this.item) return this.open('gear')
        return
      case 'lock':
        a.locked = !a.locked
        this.undo = null
        this.api.changed('kit')
        break
      case 'equip':
        if (equip(d, a)) {
          this.undo = null
          this.api.changed('equip')
          return this.back()
        }
        break
      case 'scrap':
        if (salvage(d, a)) {
          this.undo = null
          this.api.changed('equip')
          this.stack.pop()
          return this.back()
        }
        break
      case 'temper':
      case 'ascend':
        if (forge(d, a, k === 'ascend')) {
          this.undo = null
          this.api.changed('equip')
        }
        break
      case 'undo':
        if (this.undo) {
          Object.assign(d, this.undo)
          this.undo = null
          this.api.changed('kit')
        }
        break
      case 'apply':
        this.undo = commitPlan(d, this.suggestion)
        if (this.undo) this.api.changed('equip')
        if (this.stack.at(-1)?.name === 'bag') return this.back()
        return this.open('bag', true)
      case 'imprints':
      case 'smith':
      case 'gallery':
      case 'codex':
      case 'book':
      case 'plan':
      case 'help':
      case 'contract':
      case 'erase':
      case 'final':
      case 'spoils':
        return this.open(key)
      default:
        return
    }
    this.draw()
  }
}
