'use strict'

const LEAF_ART = ['snowleaf', 'oriel', 'cascade', 'nymph', 'rice', 'nostalgia']

const DETAILS = [
  [
    [
      '舟',
      'zhōu',
      'boat',
      '一叶小舟在哪里？',
      'Find the little boat.',
      0.39,
      0.68,
      0.178,
      0.097,
      '舟',
      '一笔细细的弧线，就是船底。',
      'A slender curve makes the hull.',
    ],
    [
      '山',
      'shān',
      'mountain',
      '点一座远山',
      'Find a distant mountain.',
      0.84,
      0.208,
      0.2,
      0.19,
      '山',
      '墨色越淡，山就显得越远。',
      'Paler ink makes a mountain look farther away.',
      [0.12, 0.28, 0.15, 0.23],
    ],
  ],
  [
    [
      '黄鹂',
      'huáng lí',
      'orioles',
      '两只黄鹂在哪儿？',
      'Touch one of the two orioles.',
      0.439,
      0.43,
      0.216,
      0.312,
      '黄鹂',
      '尖尖的鸟嘴张开，好像能听见声音。',
      'An open beak makes the scene almost audible.',
    ],
    [
      '白鹭',
      'bái lù',
      'egrets',
      '再找天上的白鹭',
      'Now find the egrets in the sky.',
      0.839,
      0.115,
      0.182,
      0.12,
      '白鹭',
      '近处画得大、远处画得小，两行诗有了距离。',
      'Large nearby birds and tiny distant ones give the poem depth.',
    ],
  ],
  [
    [
      '飞流',
      'fēi liú',
      'waterfall',
      '找到飞泻的水流',
      'Find the plunging water.',
      0.537,
      0.475,
      0.16,
      0.428,
      '飞流直下',
      '从崖顶到谷底，这一线白带着眼睛往下走。',
      'Follow the streak of white all the way down.',
    ],
    [
      '山',
      'shān',
      'mountain',
      '点一座青绿的山',
      'Touch a blue-green peak.',
      0.76,
      0.42,
      0.213,
      0.279,
      '山',
      '看绿色如何过渡到蓝色，试着给这座山起个名字。',
      'Notice where greens turn to blues. What would you name this peak?',
      [0.267, 0.23, 0.182, 0.235],
    ],
  ],
  [
    [
      '蜻蜓',
      'qīng tíng',
      'dragonfly',
      '谁先到了荷尖？',
      'Who got to the lotus first?',
      0.489,
      0.324,
      0.172,
      0.114,
      '蜻蜓',
      '翅膀几乎透明，细线留住了它的形。',
      'Fine lines hold the shape of transparent wings.',
    ],
    [
      '尖',
      'jiān',
      'tip',
      '点一点蜻蜓脚下的叶尖',
      'Touch the pointed tip below its feet.',
      0.478,
      0.435,
      0.097,
      0.112,
      '尖',
      '小小的叶尖，把视线引向了蜻蜓。',
      'The leaf leads your eye back to the dragonfly.',
    ],
  ],
  [
    [
      '田',
      'tián',
      'field',
      '认一认收获时的田',
      'Find the golden field.',
      0.515,
      0.55,
      0.494,
      0.125,
      '田',
      '一排排弯腰的稻谷，像风吹出的波浪。',
      'The bowed stalks make waves across the field.',
    ],
    [
      '禾',
      'hé',
      'grain plant',
      '点一穗沉甸甸的稻谷',
      'Tap a heavy ear of rice.',
      0.299,
      0.691,
      0.283,
      0.229,
      '禾',
      '近处的稻穗画得很大，能看清一粒一粒的米。',
      'The foreground is close enough to see each grain.',
      [0.795, 0.827, 0.22, 0.16],
    ],
  ],
  [
    [
      '月',
      'yuè',
      'moon',
      '明月在哪里？',
      'Find the moon.',
      0.55,
      0.255,
      0.14,
      0.205,
      '月',
      '圆月只有一轮，在不同地方的人都能望见它。',
      'People far apart can look at the same moon.',
    ],
    [
      '人',
      'rén',
      'person',
      '画里谁在想家？',
      'Who is missing home?',
      0.451,
      0.704,
      0.148,
      0.345,
      '人',
      '画家留给我们一个背影。你觉得他在想谁？',
      'We see only his back. Who might he be thinking of?',
    ],
  ],
]

let artIndex = 0

function detailPage() {
  const i = modalPage,
    v = DETAILS[i],
    q = v[Math.min(artIndex, 1)]
  return (
    bar(T('画里寻字', 'Look closely'), 'artBack') +
    '<div class="bar detailbar"><button class="soft" data-act="artRead">' +
    svg('sound') +
    '<b>' +
    q[0] +
    '</b> ' +
    q[1] +
    '</button><span>' +
    T(q[3], q[4]) +
    '</span></div><button class="artpic" data-act="artPick" aria-label="' +
    T('点画面找一找', 'Find the detail in the painting') +
    '"><img src="packs/' +
    LEAF_ART[i] +
    '.webp" alt="' +
    BOOK[i].title +
    '"></button><p id="artWords" class="sub">' +
    (artIndex > 1
      ? q[0] + ' · ' + q[2] + '　' + T(q[10], q[11])
      : T('在画面上轻点。两个细节，慢慢找。', 'Tap the painting to find two details, at your own pace.')) +
    '</p><div class="actionrow">' +
    act('artGuide', T('指给我看', 'Show me'), 'hint') +
    btn('artBack', T('回到诗页', 'Back to the poem'), 'book') +
    '</div>'
  )
}

function artAct(key, point) {
  const sheet = $('sheet'),
    i = modalPage,
    Qs = DETAILS[i],
    q = Qs[Math.min(1, artIndex)]
  if ('artFind' === key) {
    artIndex = 0
    openModal('detail')
    sounds.speak(Qs[0][9])
    return
  }
  if ('artBack' === key) {
    sounds.stop()
    modal = 'page'
    showSheet()
    return
  }
  if ('artRead' === key) {
    sounds.speak(q[9])
    return
  }
  const b = sheet.querySelector('.artpic')
  if (!b) {
    return
  }
  const r = b.getBoundingClientRect()
  let x = point ? (point.clientX - r.x) / r.width : q[5],
    y = point ? (point.clientY - r.y) / r.height : q[6]
  if ('artGuide' === key || !point?.detail) {
    x = q[5]
    y = q[6]
  }
  const ok = ([a, d, w, h]) => ((x - a) / w) ** 2 + ((y - d) / h) ** 2 <= 1.12
  const target = $('artWords')
  if (!ok(q.slice(5, 9)) && (!q[12] || !ok(q[12]))) {
    target.textContent = T('再找找 · ', 'Look again · ') + q[0] + ' · ' + q[2]
    return
  }
  const dot = document.createElement('i')
  dot.className = 'spot'
  dot.style.left = 100 * x + '%'
  dot.style.top = 100 * y + '%'
  b.querySelector('.spot')?.remove()
  b.appendChild(dot)
  if ('artGuide' !== key) {
    if (!(artIndex > 1)) {
      sounds.play('carp', 0.23)
      sounds.speak(q[9])
      pulse()
      artIndex++
      target.textContent = q[0] + ' · ' + q[2] + '　' + T(q[10], q[11])
      if (1 === artIndex) {
        const h = Qs[1]
        sheet.querySelector('.detailbar').innerHTML =
          '<button class="soft" data-act="artRead">' +
          svg('sound') +
          '<b>' +
          h[0] +
          '</b> ' +
          h[1] +
          '</button><span>' +
          T(h[3], h[4]) +
          '</span>'
        dot.classList.add('faded')
      } else {
        profile.details = profile.details || {}
        profile.details[i] = !0
        storeProgress()
        sheet.querySelector('.detailbar span').textContent = T('两处都找到了', 'Both found!')
      }
    }
  } else {
    target.textContent = T('点亮圈里的景物', 'Tap inside the ring.')
  }
}
