'use strict'

const CABINET = [
  {
    pic: 'shrimp',
    char: '虾',
    title: ['一滴墨', 'A drop of ink'],
    place: ['齐白石与墨虾', 'Qi Baishi and ink shrimp'],
    clue: ['找到淡墨画的虾身，再点浓墨画的眼睛。', 'Touch the pale shell, then the dark eye.'],
    next: ['点那颗浓墨画的眼睛。', 'Now touch the little dark eye.'],
    puzzle: ['小　□　在水里游', 'A shrimp swims in the water.'],
    choices: '鱼虾船',
    line: 'swims',
    voice: 'inkstory',
    tip: [
      '齐白石画虾时，用淡墨画身体，浓墨点眼睛。白纸上没画水，你觉得虾在游吗？',
      'In Qi Baishi’s shrimp paintings, pale ink shapes the shell and dark ink marks the eyes. Can you sense water in the blank paper?',
    ],
    credit: ['参考河南博物院藏齐白石《八虾图》', 'Study reference · Eight Shrimps, Henan Museum'],
  },
  {
    pic: 'ding',
    char: '铜',
    title: ['重拼方鼎', 'Mend a bronze'],
    place: ['青铜器与古文字', 'Bronze and ancient writing'],
    clue: [
      '点两块互换位置，把鼎的双耳、器身、四足拼回去。',
      'Swap two pieces at a time. Put the handles, body and legs in order.',
    ],
    puzzle: ['钅 ＋ 同 ＝ □', 'Metal + 同. Which character means copper?'],
    choices: '洞同铜',
    line: 'bronze',
    voice: 'inscribe',
    tip: [
      '商代后母戊鼎也叫司母戊鼎。它的名字来自内壁的铭文。铜字左边的「钅」提醒我们，它是一种金属。',
      'The Shang Houmuwu ding, also called Simuwu, takes its name from an inscription inside. In 铜, the left part 钅 hints at metal.',
    ],
    credit: [
      '参照中国国家博物馆藏后母戊鼎，图为方鼎示意',
      'Fangding study · Inspired by the National Museum of China’s Houmuwu ding',
    ],
  },
  {
    pic: 'splash',
    char: '彩',
    title: ['采山色', 'Collect colour'],
    place: ['张大千与泼彩', 'Zhang Daqian and splashed colour'],
    clue: ['在山里取一点蓝绿的颜色。', 'Pick up some blue or green from the mountain.'],
    next: ['再找一片云雾，收一点纸的白。', 'Now collect the pale colour of mist.'],
    puzzle: ['色　□', 'Colour · sè cǎi'],
    choices: '彩云山',
    line: 'cloud',
    voice: 'colourstory',
    tip: [
      '张大千晚年的山水，常让墨和色彩在纸上交融。大片留白，可以是雾，也可以是水。',
      'In his later landscapes, Zhang Daqian let ink and colour flow together. Bare paper can become mist or water.',
    ],
    credit: ['技法参考张大千晚年泼墨泼彩山水', 'Technique study · Late splashed-ink and colour landscapes'],
  },
]

const SAYINGS = [
  [
    '画龙点睛',
    'huà lóng diǎn jīng',
    'The finishing touch',
    '海报里的小鱼，点上眼睛就像活了。',
    'A dot for the eye brings a fish on a poster to life.',
    '加上关键的一笔，让整件事生动起来。',
    'One small detail brings everything to life.',
  ],
  [
    '一言九鼎',
    'yī yán jiǔ dǐng',
    'A word that carries weight',
    '他说周末来帮忙，大家都信他。',
    'He says he will help this weekend. Everyone trusts him.',
    '说出的话很有分量，如同九鼎一样重。',
    'People take your word seriously. Imagine the weight of nine bronze vessels.',
  ],
  [
    '锦上添花',
    'jǐn shàng tiān huā',
    'Make something good even better',
    '画已经很美了，配上一首诗就更好了。',
    'The painting is beautiful. A poem makes it even better.',
    '给好看的织锦再添花纹，比喻好上加好。',
    'It is like adding a flower to fine silk.',
  ],
  [
    '心急吃不了热豆腐',
    'xīn jí chī bu liǎo rè dòu fu',
    'Haste makes waste',
    '拼图卡住了？慢慢来，先找到四个角。',
    'Stuck on a puzzle? Slow down and find the four corners.',
    '豆腐太热容易烫嘴。越想做好，越要沉住气。',
    'Hot tofu can burn your mouth. Some things take patience.',
  ],
  [
    '三个臭皮匠，顶个诸葛亮',
    'sān ge chòu pí jiàng, dǐng ge Zhūgě Liàng',
    'Many heads are better than one',
    '三个人一起想，想出了一个好办法。',
    'Three classmates combine ideas and solve a problem.',
    '诸葛亮以智慧闻名。这句话夸的是大家一起想办法。',
    'Zhuge Liang was known for his wisdom. This saying praises teamwork.',
  ],
]

const talk = (a) => a[en() ? 1 : 0]

let exhibit = 0,
  phase = 0,
  pieces = [],
  chosen = -1,
  inks = [],
  sampleCanvas = null,
  artHint = !1

let deck = [],
  turn = 0,
  proverbOptions = [],
  recalled = 0,
  unassisted = !0,
  revealed = !1

function galleryMenu() {
  return (
    bar(T('博物小馆', 'Little Museum'), 'map') +
    '<p class="sub">' +
    T('每张画都有一件事等你动手。插图为本作新绘。', 'Explore three new illustrations inspired by Chinese art.') +
    '</p><div class="walls">' +
    CABINET.map(
      (v, i) =>
        '<button data-act="exhibit-' +
        i +
        '" class="panel"><img alt="" src="packs/' +
        v.pic +
        '.webp"><span><strong>' +
        talk(v.title) +
        '</strong><small>' +
        talk(v.place) +
        '</small></span><b class="' +
        (profile.exhibits?.[i] ? 'sealed' : '') +
        '">' +
        v.char +
        '</b></button>',
    ).join('') +
    '</div>' +
    btn(
      'sayings',
      T('今天怎么说 · ' + (profile.said || 0) + '/5', 'Everyday sayings · ' + (profile.said || 0) + '/5'),
      'sound',
    ) +
    '<p class="sub">' +
    T(
      '三句成语，两句俗语。听校园和家里的小故事，帮朋友接一句合适的话。',
      'Match three idioms and two popular sayings to the everyday stories you hear.',
    ) +
    '</p>' +
    act('map', T('回到画册', 'Back to voyages'), 'book')
  )
}

function galleryPage() {
  const q = CABINET[exhibit],
    p = 1 === exhibit,
    style = 'style="--plate:url(packs/' + q.pic + '.webp)"'
  let pic = ''
  pic =
    p && phase < 2
      ? '<div class="puzzlepic" ' +
        style +
        '>' +
        pieces
          .map(
            (v, i) =>
              '<button class="' +
              (chosen === i ? 'outline' : '') +
              '" data-act="swap-' +
              i +
              '" aria-label="' +
              T('第 ' + (i + 1) + ' 块', 'Piece ' + (i + 1)) +
              '" style="--tile:' +
              50 * v +
              '%"></button>',
          )
          .join('') +
        '</div>'
      : '<button class="artpic study" data-act="observe" aria-label="' +
        talk(q.place) +
        '"><img src="packs/' +
        q.pic +
        '.webp" alt="' +
        talk(q.place) +
        '" id="masterwork">' +
        (2 === phase || 3 === phase ? '' : inks.map((m) => spotHtml(m)).join('')) +
        '</button>'
  const title = bar(talk(q.title), 'museum')
  const subject =
    '<button class="motif" data-act="motif">' +
    svg('sound') +
    '<b>' +
    (2 === phase && profile.exhibits?.[exhibit] ? '？' : q.char) +
    '</b>' +
    LEX[q.char][0] +
    ' · ' +
    gloss(q.char) +
    '</button>'
  let action = ''
  action =
    phase < 2
      ? '<p id="artLine">' +
        talk(phase ? q.next : q.clue) +
        '</p><div class="actionrow">' +
        act('museumClue', T('给个提示', 'Hint'), 'hint') +
        alt('narrate', T('听夫子讲', 'Listen'), 'sound') +
        '</div>'
      : 2 === phase
        ? '<p id="artLine" class="center">' +
          talk(q.puzzle) +
          '</p><div class="supply">' +
          [...q.choices].map((c) => act('supply-' + c, c)).join('') +
          '</div><p class="sub center" id="observeMsg">' +
          T('选一个字，给展品题名。', 'Choose the matching character.') +
          '</p>'
        : '<p>' +
          talk(q.tip) +
          '</p><p class="sub">' +
          talk(q.credit) +
          ' · ' +
          T('本作原创示意图', 'Original illustration') +
          '</p><div class="actionrow">' +
          alt('narrate', T('听讲解', 'Listen'), 'sound') +
          alt('example', T('跟读一句', 'Repeat'), 'sound') +
          '</div>' +
          btn(
            2 === exhibit ? 'sayings' : 'exhibit-' + (exhibit + 1),
            2 === exhibit
              ? T('试试今天怎么说', 'Try the sayings')
              : T('下一件 · ', 'Next · ') + talk(CABINET[exhibit + 1].title),
          ) +
          act('museum', T('回到小馆', 'Museum'))
  return (
    title +
    pic +
    '<section class="sideinfo"><div class="wideTitle">' +
    subject +
    '<span>' +
    talk(q.place) +
    '</span></div>' +
    action +
    '</section>'
  )
}

function spotHtml({ x, y, color }) {
  return (
    '<i class="spot" style="left:' + 100 * x + '%;top:' + 100 * y + '%;background:' + (color || 'none') + '"></i>'
  )
}

function museumPoint(point) {
  const b = $('masterwork')
  if (!b || !b.complete || !b.naturalWidth || phase >= 2) {
    return
  }
  const r = b.getBoundingClientRect(),
    hint =
      0 === exhibit
        ? [
            [0.26, 0.33],
            [0.587, 0.52],
          ]
        : [
            [0.748, 0.277],
            [0.27, 0.505],
          ]
  const [xx, yy] = hint[phase],
    x = point?.detail ? (point.clientX - r.left) / r.width : xx,
    y = point?.detail ? (point.clientY - r.top) / r.height : yy
  const info = $('artLine')
  if (artHint) {
    let mark = document.querySelector('.study .assist')
    mark && mark.remove()
    artHint = !1
  }
  let color = '',
    good = !1
  if (0 === exhibit) {
    good =
      0 === phase
        ? x > 0.1 && x < 0.56 && Math.abs(y - (0.88 * x + 0.056)) < 0.14
        : ((x - 0.588) / 0.079) ** 2 + ((y - 0.516) / 0.12) ** 2 <= 1
  } else {
    if (!sampleCanvas) {
      sampleCanvas = document.createElement('canvas')
      sampleCanvas.width = sampleCanvas.height = 1
    }
    try {
      const c = sampleCanvas.getContext('2d', {
        willReadFrequently: !0,
      })
      c.drawImage(b, x * b.naturalWidth - 3, y * b.naturalHeight - 3, 6, 6, 0, 0, 1, 1)
      let [red, green, blue] = c.getImageData(0, 0, 1, 1).data
      color = 'rgb(' + red + ',' + green + ',' + blue + ')'
      good =
        0 === phase
          ? Math.max(green, blue) > red + 24 && Math.max(green, blue) > 76
          : red > 185 && green > 185 && blue > 172 && Math.abs(blue - red) < 52
    } catch {}
    good = good || Math.hypot(x - xx, y - yy) < 0.052
  }
  if (good) {
    inks.push({
      x,
      y,
      color,
    })
    phase++
    sounds.play('drop')
    pulse()
    showSheet()
    2 === phase && sounds.speak(CABINET[exhibit].char)
  } else {
    info.textContent =
      0 === exhibit
        ? phase
          ? T('试试虾头上最黑的一点。', 'Try the darkest dot on the head.')
          : T('找一找，一节一节的浅灰色。', 'Look for light grey segments.')
        : phase
          ? T('再找找，像白纸一样亮。', 'Try a lighter patch, like bare paper.')
          : T('试试比墨色鲜艳的蓝、绿。', 'Look for a brighter blue or green.')
  }
}

function sayingOptions() {
  const q = deck[turn],
    v = SAYINGS.map((e, i) => i).filter((i) => i !== q)
  shuffle(v)
  proverbOptions = [q, ...v.slice(0, 2)]
  shuffle(proverbOptions)
  unassisted = !0
  revealed = !1
}

function sayingPage() {
  let id = deck[turn],
    q = SAYINGS[id],
    last = turn === deck.length - 1
  const audioClip =
    '<button data-act="situation" class="note situation"><img src="art/master.webp" alt=""><span>' +
    q[3] +
    (en() ? '<small>' + q[4] + '</small>' : '') +
    '</span>' +
    svg('sound') +
    '</button>'
  return (
    bar(T('今天怎么说', 'Everyday sayings'), 'museum') +
    '<div class="bar sub"><span>' +
    T('给朋友接一句话', 'What would you say?') +
    '</span><span>' +
    (turn + 1) +
    ' / 5</span></div>' +
    audioClip +
    (revealed
      ? '<div class="saying"><b>' +
        q[0] +
        '</b><small>' +
        q[1] +
        '</small></div><p>' +
        T(q[5], q[6]) +
        '</p>' +
        alt('repeatSaying', T('跟着读一遍', 'Listen & repeat'), 'sound') +
        (last
          ? '<p class="center">' +
            T('第一次就选对 ' + recalled + ' / 5', 'First try · ' + recalled + ' / 5') +
            '</p>' +
            btn('museum', T('逛逛小馆', 'Back to museum'), 'book') +
            act('sayings', T('换个顺序再试', 'Shuffle & replay'), 'redo')
          : btn('moreSaying', T('下一个故事', 'Another story')))
      : proverbOptions
          .map(
            (i) =>
              '<button class="optionSay" data-act="say-' +
              i +
              '">' +
              SAYINGS[i][0] +
              (en() ? '<small>' + SAYINGS[i][2] + '</small>' : '') +
              '</button>',
          )
          .join('') +
        '<p class="sub" id="sayHint">' +
        T('点上面的小故事可以重听。', 'Tap the story to listen again.') +
        '</p>')
  )
}

function galleryAct(key, arg, point) {
  switch (key) {
    case 'museum':
      openModal('museum')
      sounds.speak('museum')
      break

    case 'exhibit':
      exhibit = +arg
      phase = 0
      inks = []
      chosen = -1
      pieces = [1, 2, 0]
      artHint = !1
      openModal('exhibit')
      sounds.speak(CABINET[exhibit].char)
      break

    case 'motif':
      sounds.speak(CABINET[exhibit].char)
      break

    case 'example':
      sounds.speak(CABINET[exhibit].line)
      break

    case 'narrate':
      sounds.speak(CABINET[exhibit].voice)
      break

    case 'museumClue': {
      if (1 === exhibit) {
        chosen = pieces.indexOf(0)
        showSheet()
        $('artLine').textContent = T(
          '把选中的双耳换到最上面，再检查鼎足。',
          'Swap the handles to the top, then check the legs.',
        )
        if (!chosen) {
          chosen = 1
          showSheet()
          $('artLine').textContent = T('再交换中间和最下面。', 'Swap the middle with the bottom.')
        }
        break
      }
      const b = $('masterwork')?.parentElement
      if (!b) {
        return
      }
      const coords =
        0 === exhibit
          ? [
              [0.26, 0.33],
              [0.587, 0.52],
            ]
          : [
              [0.748, 0.277],
              [0.27, 0.505],
            ]
      b.querySelector('.assist')?.remove()
      const [x, y] = coords[phase]
      b.insertAdjacentHTML(
        'beforeend',
        spotHtml({
          x,
          y,
        }).replace('spot', 'spot assist'),
      )
      artHint = !0
      break
    }

    case 'swap': {
      const i = +arg
      if (chosen === i) {
        chosen = -1
      } else if (chosen < 0) {
        chosen = i
      } else {
        ;[pieces[i], pieces[chosen]] = [pieces[chosen], pieces[i]]
        chosen = -1
        sounds.play('paper')
        pulse()
        if (pieces.every((v, j) => v === j)) {
          phase = 2
          sounds.speak('铜')
        }
      }
      showSheet()
      break
    }

    case 'observe':
      phase < 2 ? museumPoint(point) : sounds.speak(CABINET[exhibit].voice)
      break

    case 'supply': {
      const c = CABINET[exhibit].char
      if (c !== arg) {
        $('observeMsg').textContent = T('再看看图旁的字。', 'Look at the label and try again.')
        sounds.play('paper')
        return
      }
      phase = 3
      profile.exhibits = profile.exhibits || {}
      profile.exhibits[exhibit] = !0
      remember(c)
      storeProgress()
      pulse()
      sounds.play('seal')
      showSheet()
      sounds.speak(CABINET[exhibit].voice)
      break
    }

    case 'sayings':
      deck = SAYINGS.map((a, i) => i)
      shuffle(deck)
      turn = 0
      recalled = 0
      sayingOptions()
      openModal('sayings')
      sounds.speak('life' + deck[turn])
      break

    case 'situation':
      sounds.speak('life' + deck[turn])
      break

    case 'say': {
      const i = +arg
      if (i !== deck[turn]) {
        unassisted = !1
        const el = document.querySelector('[data-act="say-' + i + '"]')
        el && (el.disabled = !0)
        $('sayHint').textContent = SAYINGS[i][0] + ' · ' + T(SAYINGS[i][5], SAYINGS[i][6])
        sounds.speak('say' + i)
        break
      }
      unassisted && recalled++
      revealed = !0
      if (4 === turn) {
        profile.said = Math.max(profile.said || 0, recalled)
        storeProgress()
      }
      showSheet()
      pulse()
      sounds.speak('say' + i)
      break
    }

    case 'repeatSaying':
      sounds.speak('say' + deck[turn])
      break

    case 'moreSaying':
      turn++
      sayingOptions()
      showSheet()
      sounds.speak('life' + deck[turn])
  }
}
