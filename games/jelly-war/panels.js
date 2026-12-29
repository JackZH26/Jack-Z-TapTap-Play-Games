import { word, unitLabel, roleLabel } from './language.js'

import {
  TYPES,
  CONFIG,
  ART,
  CHAPTERS,
  field,
  bench,
  cap,
  teamLevel,
  traitOf,
  traits,
  imageOf,
  unlocked,
  mergeGroups,
  attackRange,
} from './rules.js'

import { ART_LIBRARY } from './config/art-library.js'

import { ALLY_LIBRARY } from './config/ally-art.js'

import { eventById } from './spin.js'

import { slotArt } from './icons.js'

import { TRACKS } from './audio.js'

export const escapeHTML = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

const img = (u, lazy = !1) => {
  const src = imageOf(u),
    packed = src.startsWith('packs/')
  return `<img${lazy ? ' loading="lazy"' : ''} src="${escapeHTML(packed ? src.replace('packs/', 'assets/') : src)}"${packed ? ` data-packed-sprite="${escapeHTML(src)}"` : ''} alt="">`
}

const button = (action, text, cls = 'primary', extra = '') =>
  `<button class="${cls}" data-action="${action}" ${extra}>${text}</button>`

const label = (id, args) => escapeHTML(word(id, args))

const stars = (n) =>
  `<div class="star-line">${
    n
      ? '★'.repeat(n)
      : label('starCount', {
          n: 0,
        })
  }</div>`

const shortName = (u) => escapeHTML(unitLabel(u).split('·')[0])

export function unitDetail(u) {
  return u
    ? `${img(u).replace('<img', '<img class="detail-art"')}<h3 class="detail-name">${shortName(u)}</h3>${stars(u.star || 0)}<p class="detail-desc">${2 === u.team ? label('enemy') : escapeHTML(roleLabel(traitOf(u.type)?.name))} · ${label('damage' + TYPES.get(u.type).damage_channel)} · ${label(
        'range',
        {
          n: attackRange(u),
        },
      )} · Lv.${Number(u.level) + 1}</p><div class="detail-values"><span>${label('health')}<b>${Math.ceil(u.hp)} / ${Number(u.maxHp)}</b></span><span>${label('power')}<b>×${CONFIG.stars.outputMultiplier[u.star || 0]}</b></span><span>${label('str')}<b>${Math.floor(u.stats[0])}</b></span><span>${label('bonus')}<b>${label(
        'trainingBonus',
        {
          n: Number(u.training) || 0,
        },
      )}</b></span></div>`
    : `<p>${label('pickUnit')}</p>`
}

export function sidebar(s, selected) {
  return {
    left: `<div class="paper"><h3>${label('team')} <small>${field(s).length} / ${cap(s)}</small></h3><div class="squad-thumbs">${field(
      s,
    )
      .map(
        (u) =>
          `<button data-action="detail" data-id="${Number(u.id)}" aria-label="${shortName(u)}">${img(u)}</button>`,
      )
      .join('')}</div><div class="mini-traits">${traits(s)
      .map(
        (t) =>
          `<span class="${t.tier ? 'active' : ''}">${escapeHTML(roleLabel(t.name))} ${t.count} / ${t.next}</span>`,
      )
      .join('')}</div></div><div class="paper"><h3>${label('target')}</h3>${img({
      type: s.wish,
    }).replace(
      '<img',
      '<img class="detail-art"',
    )}<p class="detail-desc">${shortName(s.wish)}</p>${button('roster', label('wishes'), 'secondary')}</div>`,
    right: `<div class="paper">${unitDetail(selected)}<div class="side-actions">${button('roster', label('squadBtn'), 'secondary')}${button('help', label('how'), 'secondary')}</div></div>`,
  }
}

export function panel(kind, ctx) {
  const { s, selected, pick = 0, settings = {}, mergeIds = [], saveOk = !0 } = ctx
  let title = '',
    body = '',
    footer = '',
    kicker = word('title')
  if ('choice' === kind) {
    const e = eventById(s.event.id),
      recruit = !!e.recruitCopies
    title = word(recruit ? 'choose' : 'triple_U' === s.event.id ? 'up3' : 'up1')
    kicker = word('oneOf', {
      event: word('name_' + s.event.id),
    })
    body = `<p>${label(recruit ? (3 === e.recruitCopies ? 'takeThree' : 'takeOne') : 'trainInfo')}</p><div class="choice-grid">${s.event.choices
      .map((o, i) => {
        const u =
          void 0 !== o.type
            ? {
                type: o.type,
              }
            : s.roster.find((u) => u.id === o.unitId)
        const copies = u ? s.roster.filter((x) => x.type === u.type && 0 === x.star).length : 0
        const role = u ? traitOf(u.type) : null
        return `<button class="choice-card ${pick === i ? 'chosen' : ''}" data-action="pick" data-id="${i}">${o.type === s.wish ? `<span class="tag">${label('wish')}</span>` : ''}${u ? img(u) : `<div style="height:83px">${slotArt.C}</div>`}<h3>${u ? shortName(u) : label('coins')}</h3><small>${u ? escapeHTML(roleLabel(role?.name)) : label('noUnit')}</small><b>${
          recruit
            ? copies
              ? label('matches', {
                  n: copies,
                })
              : label('newAlly')
            : o.coins
              ? '+3G'
              : label('levels', {
                  now: Number(u.level) + 1,
                  next: Math.min(201, u.level + 1 + ('triple_U' === s.event.id ? 3 : 1)),
                })
        }</b><small>${recruit ? label('hintMerge') : o.coins ? label('instant') : label('fullHp')}</small><span class="choice-check">✓</span></button>`
      })
      .join('')}</div><div class="choice-note">${label(recruit ? 'autoBench' : 'keepLevels')}</div>`
    footer = button('confirm-choice', label(recruit ? 'join' : 'train'))
  } else if ('capacity' === kind) {
    title = word('needSpace')
    const p = s.pending
    body = `<p>${label('spaceHint', {
      alternative: word('shop' === p.source ? 'refundAlt' : 'goldAlt', {
        n: Number(p.conversion),
      }),
    })}</p><div class="roster-grid">${p.trial.roster
      .filter((u) => 'bench' === u.place && !u.captain)
      .map(
        (u) =>
          `<button class="roster-card" data-action="replace" data-id="${Number(u.id)}">${img(u)}<b>${shortName(u)}</b>${stars(u.star)}<small>${label('replaceBtn')}</small></button>`,
      )
      .join('')}</div>`
    footer = button(
      'convert',
      'shop' === p.source
        ? label('refund')
        : label('convert', {
            n: Number(p.conversion),
          }),
      'secondary',
    )
  } else if ('roster' === kind) {
    title = word('myEggs')
    body = `<p>${label('counts', {
      active: field(s).length,
      max: cap(s),
      spare: bench(s).length,
    })}</p><div class="roster-grid">${s.roster.map((u) => `<button class="roster-card ${u.type === s.wish ? 'wish' : ''}" data-action="detail" data-id="${Number(u.id)}">${img(u)}<b>${shortName(u)}</b>${stars(u.star)}<small>${'field' === u.place ? label('active') : label('reserve')} · Lv.${Number(u.level) + 1}</small></button>`).join('')}</div><h3 class="role-heading">${label('traits')}</h3><div class="mini-traits">${traits(
      s,
    )
      .map(
        (t) =>
          `<span class="${t.tier ? 'active' : ''}">${escapeHTML(roleLabel(t.name))} ${t.count}/${t.next}</span>`,
      )
      .join('')}</div>`
    const groups = mergeGroups(s, !0)
    groups.length &&
      (body +=
        `<h3 class="role-heading">${label('readyMerge')}</h3>` +
        groups
          .map((ids, i) => {
            const unit = s.roster.find((u) => u.id === ids[0])
            return button(
              'merge-preview',
              label('upgradeBtn', {
                name: unitLabel(unit),
                now: unit.star,
                next: unit.star + 1,
              }),
              'secondary',
              `data-id="${i}"`,
            )
          })
          .join(''))
    footer =
      button('wish-list', label('changeWish'), 'secondary') + button('close', label('toBattle'), 'secondary')
  } else if ('detail' === kind) {
    title = word(2 === selected?.team ? 'foeInfo' : 'allyInfo')
    body = unitDetail(selected)
    footer =
      1 === selected?.team
        ? button('make-wish', label('makeWish'), 'secondary', `data-id="${Number(selected.type)}"`) +
          button(
            'field' === selected.place ? 'to-bench' : 'deploy',
            'field' === selected.place ? label('retire') : label('deploy'),
            'secondary',
            `data-id="${Number(selected.id)}"`,
          )
        : button('close', label('toBattle'))
  } else if ('wish' === kind) {
    title = word('pickWish')
    body =
      `<p>${label('wishInfo')}</p><div class="roster-grid">` +
      unlocked(s)
        .map(
          (type) =>
            `<button class="roster-card ${type === s.wish ? 'wish' : ''}" data-action="make-wish" data-id="${type}">${img(
              {
                type,
              },
            )}<b>${shortName(type)}</b><small>${escapeHTML(roleLabel(traitOf(type)?.name))}</small></button>`,
        )
        .join('') +
      '</div>'
  } else if ('merge' === kind) {
    const units = mergeIds.map((id) => s.roster.find((u) => u.id === id)).filter(Boolean)
    title = word('mergeAllies')
    body = `<p>${label('mergeInfo', {
      n: (units[0]?.star || 0) + 1,
    })}</p><div class="merge-row">${units
      .map(
        (u) =>
          `<div>${img(u)}<small>${label('starCount', {
            n: Number(u.star),
          })} · ${'field' === u.place ? label('active') : label('reserve')}</small></div>`,
      )
      .join('')}</div><p>${label('mergeWarn', {
      n: units.filter((u) => 'field' === u.place).length,
    })}</p>`
    footer = button('merge-confirm', label('doMerge')) + button('roster', label('hold'), 'quiet')
  } else if ('camp' === kind) {
    title = s.camp.boss ? word('campBoss') : word('camp')
    body = `<p>${label('gift', {
      unit: unitLabel(s.camp.giftType),
    })}</p><div class="choice-grid">${s.camp.offers
      .map(
        (o) =>
          `<div class="choice-card">${img({
            type: o.type,
          })}<h3>${shortName(o.type)}</h3><small>${label('campLevel')}</small><b>${label('price', {
            n: Number(o.price),
          })}</b>${button('buy', o.sold ? label('sold') : label('buy'), 'secondary', `data-id="${Number(o.id)}" ${o.sold || s.gold < o.price ? 'disabled' : ''}`)}</div>`,
      )
      .join('')}</div><p>${label('purchase', {
      n: Number(s.gold),
    })}</p>`
    footer = button('leave-camp', label('leave')) + button('roster', label('organize'), 'quiet')
  } else if ('defeat' === kind) {
    title = word('rest')
    body = `<p>${label('retryInfo')}</p>`
    footer = button('retry', label('retry')) + button('roster', label('tactics'), 'secondary')
  } else if ('finished' === kind) {
    title = word('won')
    body = `<div class="title-pets" style="width:100%">${field(s).slice(0, 3).map(img).join('')}</div><p>${label(
      'summary',
      {
        kills: Number(s.kills),
        merges: Number(s.merges),
      },
    )}</p>`
    footer = button('codex', label('seeAll')) + button('new-confirm', label('another'), 'secondary')
  } else if ('menu' === kind) {
    title = word('pause')
    body = `<div class="menu-grid">${button('roster', label('wishes'), 'secondary')}${button('map', label('five'), 'secondary')}${button('audio', label('audio'), 'secondary')}${button('help', label('guide'), 'secondary')}${button('save', label('save'), 'secondary')}${button(
      'auto',
      label('auto', {
        state: word(settings.auto ? 'on' : 'off'),
      }),
      'secondary',
    )}</div><p style="margin-top:16px">${label(saveOk ? 'autoSaved' : 'noSave')}</p>`
    footer = button('close', label('backGame')) + button('new-confirm', label('restart'), 'quiet')
  } else if ('audio' === kind) {
    title = word('sounds')
    body = `<div class="setting-row"><label for="music-volume">${label('music')}</label><input id="music-volume" type="range" min="0" max="100" value="${Math.round(100 * (settings.music ?? 0.55))}"></div><div class="setting-row"><label for="effects-volume">${label('effects')}</label><input id="effects-volume" type="range" min="0" max="100" value="${Math.round(100 * (settings.effects ?? 0.8))}"></div><div class="setting-row"><label for="music-track">${label('track')}</label><select id="music-track"><option value="auto">${label('defaultTrack')}</option>${Object.entries(
      TRACKS,
    )
      .map(
        ([id, t]) =>
          `<option value="${id}" ${settings.track === id ? 'selected' : ''}>${label('track_' + id)}</option>`,
      )
      .join('')}</select></div><p>${label('audioHelp')}</p>`
    footer =
      button('sound-preview', label('preview'), 'secondary') + button('close', label('finished'), 'secondary')
  } else if ('map' === kind) {
    title = word('courts')
    body = `<div class="chapter-grid">${CHAPTERS.map(
      (name, i) =>
        `<div class="chapter-card ${s.cleared >= 80 * (i + 1) ? 'complete' : ''}">${img({
          type: 66 + i,
        })}<b>${label('area' + i)}</b><span>${Math.max(0, Math.min(80, s.cleared - 80 * i))} / 80 ${label('waves')}</span></div>`,
    ).join('')}</div><p style="margin-top:15px">${label('mapHelp')}</p>`
    footer = button('close', label('continue'))
  } else if ('codex' === kind || 'art' === kind) {
    title = word('art' === kind ? 'monsterBook' : 'allyBook')
    const legend = `<div class="faction-legend"><span class="ally-mark">${label('green')}</span><span class="enemy-mark">${label('red')}</span></div>`
    body =
      legend +
      ('art' === kind
        ? `<h3 class="role-heading">${label('bosses')}</h3><div class="chapter-grid">${[66, 67, 68, 69, 70]
            .map(
              (type) =>
                `<div class="chapter-card">${img({
                  type,
                  team: 2,
                })}<b>${shortName({
                  type,
                  team: 2,
                })}</b><span>${label('grid')}</span></div>`,
            )
            .join(
              '',
            )}</div><h3 class="role-heading">${label('variants')}</h3><p>${label('enemyInfo')}</p><div class="library-grid">${ART_LIBRARY.map(
            (u) =>
              `<div class="library-card enemy-card">${img(
                {
                  type: 11,
                  team: 2,
                  art: u.id,
                },
                !0,
              )}<b>${label('art' + u.id)}</b><small>${u.id.startsWith('B') ? 'Boss' : label('foeLabel')}</small></div>`,
          ).join('')}</div>`
        : `<p>${label('allyGuide')}</p>${CONFIG.traits
            .map(
              (role) =>
                `<h3 class="role-heading">${label('roleQty', {
                  role: roleLabel(role.name),
                  n: role.templateIds.length,
                })}</h3><div class="library-grid">${ALLY_LIBRARY.filter((a) => role.templateIds.includes(a.type))
                  .map((a) => {
                    const t = TYPES.get(a.type)
                    return `<div class="library-card ally-card">${img({
                      type: a.type,
                      team: 1,
                    })}<b>${shortName(a.type)}</b><small>${label('damage' + t.damage_channel)} · ${label(
                      'tiles',
                      {
                        n: attackRange({
                          attack: t.attack_type,
                          range: t.range,
                        }),
                      },
                    )}</small></div>`
                  })
                  .join('')}</div>`,
            )
            .join('')}`)
    footer =
      button('art' === kind ? 'codex' : 'art', label('art' === kind ? 'viewSquad' : 'viewFoes'), 'secondary') +
      button('close', label('back'), 'quiet')
  } else if ('help' === kind) {
    title = word('titleHelp')
    body =
      '<div class="legend-list">' +
      ['A', 'E', 'U', 'S', 'H']
        .map(
          (icon, i) =>
            '<div>' +
            slotArt[icon] +
            '<p><b>' +
            escapeHTML(word('guideHead' + i)) +
            '</b><br>' +
            escapeHTML(word('guideBody' + i)) +
            '</p></div>',
        )
        .join('') +
      '</div>'
    footer =
      button('events', escapeHTML(word('showEvents')), 'secondary') +
      button('close', escapeHTML(word('gotIt')), 'secondary')
  } else if ('events' === kind) {
    title = word('eventGuide')
    body =
      '<div class="legend-list">' +
      CONFIG.events
        .map((e) => {
          const combo =
            'OTHER_DISTINCT' === e.pattern
              ? word('otherMix')
              : e.pattern
                  .split('')
                  .map((k) => word('*' === k ? 'anySymbol' : 'symbol_' + k))
                  .join(' + ')
          return (
            '<div><p><b>' +
            escapeHTML(word('name_' + e.id) + ' · ' + combo) +
            '</b><br>' +
            escapeHTML(word('effect_' + e.id)) +
            '</p></div>'
          )
        })
        .join('') +
      '</div>'
    footer = button('close', escapeHTML(word('toBattle')))
  } else if ('new-confirm' === kind) {
    title = word('confirm')
    body = '<p>' + escapeHTML(word('replace')) + '</p>'
    footer =
      button('new-run', escapeHTML(word('newRun'))) + button('close', escapeHTML(word('keep')), 'secondary')
  }
  return {
    title,
    body,
    footer,
    kicker,
  }
}

const panelTags = new Set(
  'img button div p h3 span b small label input select option br svg g path ellipse circle'.split(' '),
)

const attrs = new Set(
  'loading alt class data-action data-id aria-label for id type min max value selected disabled viewBox aria-hidden transform stroke stroke-width d fill cx cy rx ry r stroke-linecap'.split(
    ' ',
  ),
)

const styles = new Set(['height:83px', 'width:100%', 'margin-top:16px', 'margin-top:15px'])

export function showPanelContents(root, markup) {
  const doc = new DOMParser().parseFromString(markup, 'text/html')
  for (const el of doc.body.querySelectorAll('*')) {
    if (panelTags.has(el.localName)) {
      for (const { name, value } of [...el.attributes]) {
        attrs.has(name) ||
          ('style' === name && styles.has(value)) ||
          (('img' !== el.localName ||
            ('src' !== name && 'data-packed-sprite' !== name) ||
            !/^(assets|packs)\/[\w/-]+\.webp$/.test(value)) &&
            el.removeAttribute(name))
      }
    } else {
      el.remove()
    }
  }
  root.replaceChildren(...doc.body.childNodes)
}
