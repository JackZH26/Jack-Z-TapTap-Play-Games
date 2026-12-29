import { notice as word, t } from './language.js'

import { kind, crests, traits, sets, seals, workshop, price, mitigation } from './build.js'

import { rare, slots, desc, shape } from './kit.js'

import { icon, svgNode } from './print.js'

export { icon }

export const inks = ['#62d9d2', '#ff6345', '#d8ef94']

const names = ['风', '火', '岩']

export function node(tag, cls, ...children) {
  const el = document.createElement(tag)
  cls && (el.className = cls)
  el.append(...children.flat().filter((x) => null != x && !1 !== x))
  return el
}

export function btn(id, content, cls = '') {
  const b = node('button', cls, content)
  b.dataset.a = id
  return b
}

const ink = (el, color) => {
  el.style.setProperty('--ink', color)
  return el
}

export function mast(title, page, g) {
  const ix = [
    'pause',
    'bag',
    'records',
    'skill',
    'reward',
    'imprint',
    'camp',
    'fork',
    'next',
    'week',
    'option',
    'lost',
    'won',
    'restart',
    'practice',
  ].indexOf(page)
  const badge = svgNode(
    'svg',
    {
      viewBox: '0 0 78 48',
      'aria-hidden': 'true',
    },
    svgNode('path', {
      fill: 'currentColor',
      d: 'M0 0H22V10H11V20H0ZM25 0H47V20H36V10H25ZM0 23H47V33H30V47H17V33H0Z',
    }),
    svgNode('circle', {
      cx: 64,
      cy: 11,
      r: 11,
      fill: '#101211',
    }),
    svgNode('circle', {
      cx: 64,
      cy: 35,
      r: 11,
      fill: ix % 3 === 1 ? '#ffd666' : '#ff4927',
    }),
  )
  const m = node(
    'div',
    'mast',
    badge,
    node(
      'div',
      '',
      node('small', '', t('banner_' + page) + ' / ' + String(g.room + 1).padStart(2, '0')),
      node('h1', '', title),
    ),
  )
  m.style.setProperty('--paper', inks[ix % 3])
  return m
}

function tone(k) {
  return inks[kind(k)] || '#f4eebe'
}

export function strip(kit) {
  return kit.map((k, i) =>
    ink(
      node(
        'span',
        'socket ' + (rare.includes(k) ? 'relic' : k ? 'lit' : 'vacant'),
        k ? icon(k) : node('i', 'socketMark'),
        node('small', '', word(k || slots[i])),
      ),
      tone(k),
    ),
  )
}

function item(k, slot, stat, extra = [], compact = !1) {
  const n = kind(k)
  const bonus = stat ? word(stat.stat) + ' +' + (stat.rank + 1) * ('普攻' === stat.stat ? 5 : 4) + '%' : ''
  const tags = [rare.includes(k) && t('slot6'), n >= 0 && word(crests[n]), word(slots[slot] || '补给')]
    .filter(Boolean)
    .join(' / ')
  return ink(
    node(
      'div',
      'artifact' + (compact ? ' compact' : ''),
      node('div', 'mount', icon(k)),
      node(
        'div',
        'copy',
        node('div', 'itemline', node('strong', '', word(k)), node('em', '', tags)),
        node('span', '', word(desc[k])),
        bonus && node('b', 'bonus', bonus),
        extra,
      ),
    ),
    tone(k),
  )
}

export function card(g, o, i) {
  const changes = o.kit.flatMap((a, j) =>
    g.kit[j] && a !== g.kit[j] ? [word(g.kit[j]) + (j === o.i ? '' : ' / ' + word(a))] : [],
  )
  const a = sets(g.kit),
    b = sets(o.kit),
    n = kind(o.name)
  const hints = []
  for (let j = 0; j < 3; j++) {
    for (const [k, min] of [2, 4].entries()) {
      a[j] < min &&
        b[j] >= min &&
        hints.push(
          t('gain', {
            set: word(crests[j]),
            n: min,
            effect: word(traits[j][k]),
          }),
        )
      a[j] >= min &&
        b[j] < min &&
        hints.push(
          t('lose', {
            set: word(crests[j]),
            n: min,
          }),
        )
    }
  }
  !hints.length &&
    n >= 0 &&
    'skill' !== g.ui &&
    hints.push(
      word(crests[n]) +
        ' ' +
        b[n] +
        '/' +
        (b[n] > 2 ? 4 : 2) +
        (shape[o.kit[0]]?.includes(o.name) ? ' · ' + t('reshape') : ''),
    )
  const extra = []
  hints.length && extra.push(node('b', 'bond', hints.join(' / ')))
  changes.length &&
    'skill' !== g.ui &&
    extra.push(
      node(
        'span',
        'old',
        t('replace', {
          items: changes.join(t('join')),
        }),
      ),
    )
  return btn(
    'pick' + i,
    item(o.name, o.i, o.stat ? o : null, extra),
    'pick loot' + (rare.includes(o.name) ? ' legend' : ''),
  )
}

export function summary(g) {
  return node(
    'div',
    'houses',
    sets(g.kit).map((n, i) =>
      ink(
        node(
          'b',
          '',
          word(names[i]) + ' ' + n,
          node(
            'i',
            '',
            [1, 2, 3, 4].map((k) => node('u', n >= k ? 'on' : '')),
          ),
        ),
        inks[i],
      ),
    ),
  )
}

export function workshopUI(g) {
  const advice = node(
    'p',
    '',
    t('workshop', {
      n: g.ash,
    }),
    node('br'),
    t('stacks'),
  )
  return [
    advice,
    ...workshop(g).map((i) => {
      const o = seals[i],
        cost = price(g, i)
      const b = btn(
        'seal' + i,
        [
          node(
            'b',
            '',
            t('tier', {
              name: word(o.name),
              n: (g.marks[i] || 0) + 1,
            }),
          ),
          node(
            'em',
            '',
            t('price', {
              n: cost,
            }),
          ),
          node('span', '', word(o.effect)),
        ],
        'pick seal',
      )
      b.disabled = cost > g.ash
      return b
    }),
  ]
}

export function inventory(g) {
  const b = g.build,
    def = Math.round(100 * (1 - mitigation(b.armor) * (g.has('岩背') ? 0.85 : 1)))
  const stats = [
    t('mps', {
      n: g.runSpeed.toFixed(1),
    }),
    t('seconds', {
      n: g.interval.toFixed(2),
    }),
    t('seconds', {
      n: g.cooldown.toFixed(2),
    }),
    b.crit + '%',
    def + '%',
    b.armor,
  ]
  const numbers = node(
    'div',
    'numbers',
    stats.map((n, i) => node('span', '', t('stat' + i) + ' ', node('b', '', n))),
  )
  const rules = sets(g.kit).map((n, i) =>
    ink(
      node(
        'div',
        'rule',
        node('b', '', word(crests[i])),
        traits[i].map((s, k) =>
          node(
            'span',
            n >= 2 + 2 * k ? 'on' : '',
            t('pieces', {
              n: 2 + 2 * k,
              desc: word(s),
            }),
          ),
        ),
      ),
      inks[i],
    ),
  )
  const marks = Object.entries(g.marks).map(([i, n]) =>
    node(
      'div',
      'rule',
      node('b', '', word(seals[i].name) + ' ×' + n),
      node(
        'span',
        '',
        t('perStack', {
          desc: word(seals[i].effect),
        }),
      ),
    ),
  )
  return [
    numbers,
    summary(g),
    ...rules,
    ...marks,
    ...g.kit.flatMap((k, i) => (k ? [item(k, i, g.stats[i], [], !0)] : [])),
  ]
}
