'use strict'

let leafAid = 0,
  leafShow = !1,
  leafOrigin = 'readVol',
  leafN = 1,
  leafV = 1,
  leafTab = 0,
  leafAt = 0,
  leafHint = 0,
  leafPending = '',
  leafSet = [],
  leafMode = 'units',
  leafOK = !1,
  leafLetter = -1,
  leafRun = null

const leafChar = LEAVES.pron.split(',')

const leafPage = () => LEAVES.items[leafN - 1]

const leafGloss = (c) => LEAVES.en[c] || ''

const leafBook = () =>
  profile.reader || {
    done: {},
    current: 1,
  }

const leafTag = (v) => LEAVES.vol[v - 1][en() ? 1 : 0]

const leafNum = (n) => (n <= 51 ? T('短课 ', 'Lesson ') + n : T('卷末 ', 'Scroll ') + (n - 51))

const leafRange = (v) =>
  Array.from(
    {
      length: v <= 3 ? 17 : 0,
    },
    (_, i) => 17 * (v - 1) + i + 1,
  ).concat(51 + v)

const leafArt = (v) => {
  const a = LEAVES.vol[v - 1][2]
  return ('winter' === a ? 'art/' : 'packs/') + a + '.webp'
}

const leafOwn = (k) => Object.prototype.hasOwnProperty.call(leafBook().done, k)

const leafCount = (lo = 1, hi = 101) => Object.keys(leafBook().done).filter((n) => +n >= lo && +n <= hi).length

function leafStore(n) {
  const k = leafBook()
  k.current = n
  profile.reader = k
  storeProgress()
}

function leafTrack(action) {
  leafRun = 'start' === action || (['restart', 'exit', 'win'].includes(action) ? null : leafRun)
}

function leafLeave() {
  leafRun && leafTrack('exit')
}

function leafRec(id, on = !0) {
  sounds.muted
    ? on && $('leafTip') && ($('leafTip').textContent = T('已静音，跟着拼音读。', 'Muted. Use the pinyin.'))
    : sounds.speak(id)
}

function leafMove(to) {
  'readGame' === modal && 'readGame' !== to && leafLeave()
  openModal(to)
}

function leafGo(n, resume = !1) {
  if (n < 1 || n > 101) {
    return
  }
  leafRun && leafTrack(n === leafN ? 'restart' : 'exit')
  leafN = n
  leafShow = !1
  leafAid = n <= 51 && !leafOwn(n) ? (en() ? 2 : 1) : 0
  leafV = leafPage()[0]
  leafTab = Math.floor((leafV - 1) / 10)
  leafPending = ''
  const b = leafBook(),
    prior = resume && b.part?.n === n ? b.part : null
  leafAt = prior ? clamp(+prior.at || 0, 0, leafPage()[5].length - 1) : 0
  leafHint = (prior && +prior.hint) || 0
  leafOK = !1
  leafSet = [...leafPage()[4]]
  shuffle(leafSet)
  b.part = {
    n,
    at: leafAt,
    hint: leafHint,
  }
  profile.reader = b
  leafStore(n)
  openModal('readGame')
  leafRec('read.' + n, !1)
}

function leafHome() {
  const book = leafBook(),
    all = leafCount(),
    start = (Math.min(50, Math.max(1, leafV)), 10 * leafTab)
  const first =
    Array.from(
      {
        length: 101,
      },
      (_, i) => i + 1,
    ).find((i) => !leafOwn(i)) || 1
  const go = book.part?.n || (leafOwn(book.current) ? first : book.current) || 1
  const tabs = Array.from(
    {
      length: 5,
    },
    (_, i) =>
      '<button data-act="rdTab-' +
      i +
      '" class="' +
      (i === leafTab ? 'isOn' : '') +
      '">' +
      (10 * i + 1) +
      '–' +
      (10 * i + 10) +
      '</button>',
  ).join('')
  const marks = Array.from(
    {
      length: 10,
    },
    (_, i) => {
      const k = start + i + 1,
        s = LEAVES.vol[k - 1],
        j = s[3]
      const glyph = j >= 0 ? JOURNAL[j].char : LEAVES.text.charAt(50 * (k - 1))
      return (
        '<button class="leafRow" data-act="rdVol-' +
        k +
        '"><b>' +
        glyph +
        '</b><span><strong>' +
        leafTag(k) +
        '</strong><small>' +
        T('第 ' + k + ' 卷', 'Scroll ' + k) +
        '　' +
        (k <= 3
          ? leafRange(k).filter(leafOwn).length + '/18'
          : leafOwn(k + 51)
            ? T('已读', 'Read')
            : T('听一句', 'Read along')) +
        '</small></span></button>'
      )
    },
  ).join('')
  return (
    bar(T('听读长卷', 'Read along'), 'map') +
    '<div class="leafCover" style="--art:url(' +
    leafArt(LEAVES.items[go - 1][0]) +
    ')"><strong>' +
    T('听一句，补上字', 'Listen and fill the gaps') +
    '</strong><span>' +
    T('短课 ', 'Lessons ') +
    leafCount(1, 51) +
    '/51　' +
    T('卷末 ', 'Scrolls ') +
    leafCount(52) +
    '/50</span></div><div class="leafPair">' +
    btn(
      'rdResume',
      (book.part || all ? T('继续 · ', 'Continue · ') : T('开始 · ', 'Start · ')) + leafNum(go),
      'sound',
    ) +
    alt('rdQuick', T('文化拾句', 'Story lines'), 'book') +
    '</div>' +
    alt('rdGallery', T('画里有字', 'In the picture') + ' · ' + gazeCount() + '/50', 'museum') +
    panels.entry() +
    '<div class="bar sub"><span>' +
    T('查字 · 50 卷，每卷 50 字', 'Character index · 50 × 50') +
    '</span><span>' +
    all +
    ' / 101</span></div><div class="leafTabs">' +
    tabs +
    '</div><div class="leafRows">' +
    marks +
    '</div><p class="sub">' +
    T(
      '前三卷各有 17 节短课。每卷都有一句卷末听读。每卷还能看拼音选字，揭开整幅画。',
      'The first three scrolls each include 17 lessons. All 50 have a listening task and five-character puzzles.',
    ) +
    '</p>'
  )
}

function leafStories() {
  return (
    bar(T('文化拾句', 'Story lines'), 'rdHome') +
    '<p class="sub">' +
    T(
      '先听今天的一句话。补好字，再听夫子讲故事里的那句话。',
      'Complete a short sentence. Then hear the line it leads to.',
    ) +
    '</p><div class="leafRows">' +
    LEAVES.vol
      .map((v, i) => {
        if (v[3] < 0) {
          return ''
        }
        const q = JOURNAL[v[3]]
        return (
          '<button data-act="rdGo-' +
          (52 + i) +
          '" class="leafRow ' +
          (leafOwn(52 + i) ? 'leafGood' : '') +
          '"><b>' +
          q.char +
          '</b><span><strong>' +
          talk(q.title) +
          '</strong><small>' +
          T('第 ' + (i + 1) + ' 卷', 'Scroll ' + (i + 1)) +
          ' · ' +
          q.py +
          '</small></span></button>'
        )
      })
      .join('') +
    '</div>'
  )
}

function leafVol() {
  const v = leafV,
    s = LEAVES.vol[v - 1],
    a = 50 * (v - 1),
    got = leafCount(17 * (v - 1) + 1, 17 * (v - 1) + 17),
    p = v + 51
  const common =
    '<div class="leafPair">' +
    alt('rdPrev', T('上一卷', 'Previous')) +
    alt('rdNextVol', T('下一卷', 'Next scroll')) +
    '</div>'
  const units =
    v <= 3
      ? '<div class="leafGroup"><span>' +
        T('短课', 'Lessons') +
        '　' +
        got +
        '/17</span><span>' +
        T('点一课听完整句', 'Tap a lesson') +
        '</span></div><div class="leafCells">' +
        leafRange(v)
          .slice(0, -1)
          .map(
            (n, k) =>
              '<button class="' +
              (leafOwn(n) ? 'leafGood' : '') +
              '" data-act="rdGo-' +
              n +
              '"><small>' +
              n +
              '</small><b>' +
              LEAVES.text.slice(a + 3 * k, Math.min(a + 50, a + 3 * k + 3)) +
              '</b></button>',
          )
          .join('') +
        '</div>'
      : ''
  return (
    bar(T('第 ' + v + ' 卷', 'Scroll ' + v), 'rdHome') +
    '<div class="leafCover leafCompact" style="--art:url(' +
    leafArt(v) +
    ')"><strong>' +
    leafTag(v) +
    '</strong><span>' +
    T(s[4], s[0]) +
    '</span></div>' +
    btn(
      'rdGo-' + p,
      (leafOwn(p) ? T('重听卷末', 'Replay line') : T('听卷末一句', 'Listen and play')) +
        ' · ' +
        (31 === v ? T('轻与重', 'Light or heavy') : s[3] >= 0 ? JOURNAL[s[3]].char : T('补字', 'Fill the gaps')),
      'sound',
    ) +
    alt('rdLook', T('看整幅画，找细节', 'Explore the picture'), 'museum') +
    panels.entry(v) +
    (31 === v
      ? '<p class="sub">' +
        T(
          '秦始皇时期，有一种用来称重的铜权，上面刻着「年」字。想一想，怎样比较两袋米的轻重？',
          'A bronze weight from the time of Qin Shi Huang bears 年, “year”. How would you compare two bags of rice?',
        ) +
        '</p>'
      : '') +
    (3 === v ? alt('rdGo-89', T('从送信到守信 · 第 38 卷', 'From letter to promise · 38')) : '') +
    '<div class="leafTabs two">' +
    (v <= 3
      ? '<button data-act="rdUnits" class="' +
        ('units' === leafMode ? 'isOn' : '') +
        '">' +
        T('短课', 'Lessons') +
        '</button>'
      : '') +
    '<button data-act="rdChars" class="' +
    ('chars' === leafMode || v > 3 ? 'isOn' : '') +
    '">' +
    T('查字', 'Characters') +
    ' ' +
    (a + 1) +
    '–' +
    (a + 50) +
    '</button></div>' +
    (v <= 3 && 'units' === leafMode ? units : leafTable()) +
    common
  )
}

function leafInfo(i) {
  const c = LEAVES.text[i],
    s = leafGloss(c)
  return (
    '<span><b>' +
    c +
    '</b> ' +
    leafChar[i] +
    (s ? ' · ' + s : '') +
    '<small>' +
    T('字序 ', 'No. ') +
    (i + 1) +
    (i < 150 ? '　' + leafNum(17 * Math.floor(i / 50) + Math.floor((i % 50) / 3) + 1) : '') +
    '</small></span>' +
    (LEX[c] && AUDIO_MAP[exampleAudio(c)] ? act('rdSay', T('听', 'Listen'), 'sound') : '')
  )
}

function leafTable() {
  const a = 50 * (leafV - 1)
  ;(leafLetter < a || leafLetter >= a + 50) && (leafLetter = a)
  return (
    '<div class="leafDict"><div id="leafInfo" aria-live="polite">' +
    leafInfo(leafLetter) +
    '</div><div class="leafGrid">' +
    [...LEAVES.text.slice(a, a + 50)]
      .map(
        (c, i) =>
          '<button class="' +
          (leafLetter === a + i ? 'isOn' : '') +
          '" data-act="rdChar-' +
          (a + i) +
          '">' +
          c +
          '</button>',
      )
      .join('') +
    '</div></div><p class="sub">' +
    T(
      '多音字列出参考读法，放进词句再选读音。字序是学习路线，不计为已掌握。',
      'A character may have several readings. Context helps you choose. Browsing does not count toward mastery.',
    ) +
    '</p>'
  )
}

function leafPrompt() {
  const item = leafPage(),
    v = item[0],
    line = item[1],
    order = item[5],
    short = leafN <= 51,
    story = LEAVES.vol[v - 1][3]
  const complete = leafOK,
    pin = leafShow || complete || sounds.muted || leafPending || 2 === leafAid || 19 === leafN
  const chars = [...line]
    .map((c, i) => {
      const j = order.indexOf(i)
      return j < 0
        ? c
        : j < leafAt
          ? '<em class="leafPlaced">' + c + '</em>'
          : '<i class="leafHole ' + (j === leafAt ? 'waiting' : '') + '">' + (j + 1) + '</i>'
    })
    .join('')
  const available = leafSet
    .map((c) => {
      const used = order.slice(0, leafAt).some((u) => line[u] === c)
      const k = LEAVES.text.indexOf(c)
      const syllable =
        {
          8: {
            一: 'yì',
          },
          13: {
            不: 'bú',
          },
          20: {
            儿: 'r',
          },
          21: {
            字: 'zi',
          },
          22: {
            友: 'you',
          },
          26: {
            个: 'ge',
          },
          40: {
            边: 'bian',
          },
          89: {
            诉: 'su',
          },
          94: {
            还: 'huán',
          },
          99: {
            字: 'zi',
          },
          100: {
            友: 'you',
          },
        }[leafN]?.[c] || leafChar[k].split(' / ')[0]
      return (
        '<button class="readLight ' +
        (leafPending === c ? 'leafTry' : '') +
        '" data-act="rdPick-' +
        c +
        '" ' +
        (used ? 'disabled' : '') +
        '><b>' +
        c +
        '</b>' +
        (pin || leafAid ? '<small>' + syllable + '</small>' : '') +
        (2 === leafAid && leafGloss(c) ? '<span>' + leafGloss(c) + '</span>' : '') +
        '</button>'
      )
    })
    .join('')
  const audio =
    '<button class="leafSpeak" data-act="rdHear"><img alt="" src="art/master.webp"><span>' +
    T('听夫子读', 'Hear the line') +
    '</span>' +
    svg(sounds.muted ? 'silent' : 'sound') +
    '</button>'
  const cue = complete
    ? T('试着跟夫子读一遍。', 'Say it back if you like.')
    : 'audio' === leafPending
      ? T('可以看拼音选字。', 'Use the pinyin to choose.')
      : leafPending
        ? T('再听听第 ' + (leafAt + 1) + ' 个空。', 'Listen for gap ' + (leafAt + 1) + ' again.')
        : leafShow
          ? T('看拼音，先填', 'Next') + ' ' + line[order[leafAt]]
          : T('按顺序，先填亮起的空。', 'Fill the glowing gap first.')
  const hero =
    '<div class="leafScene ' +
    (complete ? 'readSuccess' : '') +
    '" style="--art:url(' +
    leafArt(v) +
    ')"><div><strong>' +
    leafTag(v) +
    '</strong><small>' +
    T('第 ' + v + ' 卷', 'Scroll ' + v) +
    ' · ' +
    (complete ? T('已读', 'Read') : leafAt + ' / ' + order.length) +
    '</small></div>' +
    audio +
    '</div>'
  const finalButton =
    101 === leafN
      ? btn('rdHome', T('回到长卷', 'Back to scrolls'), 'book')
      : btn('rdForward', 51 === leafN ? T('读卷末句', 'Scroll lines') : T('下一句', 'Next line'))
  let extra = ''
  if (complete && !short && story >= 0) {
    const j = JOURNAL[story]
    extra =
      '<button class="leafEcho" data-act="rdEcho"><small>' +
      svg('sound') +
      ' ' +
      talk(j.title) +
      ' · ' +
      (j.credit ? talk(j.credit) : T('夫子寄语', 'Our guide')) +
      '</small><strong>' +
      j.line[0] +
      '</strong>' +
      (en() ? '<span>' + j.line[1] + '</span>' : '') +
      '</button>'
  }
  !complete ||
    (51 !== leafN && 54 !== leafN) ||
    (extra += alt('rdGo-89', T('信还有什么意思？', 'Another meaning of 信')))
  complete && 89 === leafN && (extra += alt('rdGo-51', T('回看「送信」', 'Read about a letter')))
  const words =
    '<div class="leafSpeech"><div lang="zh-CN" class="leafPhrase" aria-live="polite">' +
    chars +
    '</div>' +
    (pin ? '<p class="leafPhonetic">' + item[2] + '</p>' : '') +
    '<p class="leafMeaning" lang="en">' +
    item[3] +
    '</p>' +
    (19 === leafN
      ? '<p class="leafAsk">' +
        T(
          '先写男女都有的一组，再写全是女生的一组。「他」和「她」同音。',
          'The first group is mixed. The second is all girls. 他 and 她 both sound like tā.',
        ) +
        '</p>'
      : '') +
    '</div>'
  return (
    bar(leafNum(leafN), 'rdBack') +
    hero +
    '<section class="leafDo">' +
    words +
    (complete
      ? '<div class="leafPair">' + alt('rdReplay', T('重读', 'Again'), 'redo') + finalButton + '</div>'
      : '<div class="leafOptions">' + available + '</div>') +
    '<p id="leafTip" class="sub" aria-live="polite">' +
    cue +
    '</p>' +
    (complete
      ? (item[6] ? '<p class="leafAsk">' + item[en() ? 7 : 6] + '</p>' : '') +
        extra +
        '<div class="leafPair">' +
        alt('rdBack', T('回到目录', 'Contents'), 'book') +
        alt('rdLook', T('画里有字', 'See picture'), 'museum') +
        '</div>'
      : '<div class="leafPair">' +
        alt('rdListenOnly', 2 === leafAid ? T('收起字义', 'Hide clues') : T('看字义', 'Word clues'), 'book') +
        act('rdHint', T('提示', 'Hint'), 'hint') +
        '</div>') +
    '</section>'
  )
}

function leafPick(c) {
  if ('readGame' !== modal || leafOK || !leafSet.includes(c)) {
    return
  }
  const row = leafPage(),
    line = row[1],
    slots = row[5]
  if (!slots.slice(0, leafAt).some((i) => line[i] === c)) {
    leafTrack('start')
    if (c !== line[slots[leafAt]]) {
      leafPending = c
      leafHint++
      sounds.play('paper', 0.24)
      leafRec('read.' + leafN, !1)
    } else {
      leafPending = ''
      leafShow = !1
      ++leafAt
      pulse()
      sounds.play('drop', 0.27)
      if (leafAt === slots.length) {
        leafTrack('win')
        leafOK = !0
        const b = leafBook()
        b.done[leafN] = Math.max(b.done[leafN] || 0, leafHint ? 1 : 2)
        b.part = null
        const group = library()
        for (const i of slots) {
          group.includes(line[i]) && remember(line[i])
        }
        sounds.play('seal', 0.23)
        leafRec('read.' + leafN, !1)
      }
    }
    leafOK ||
      (leafBook().part = {
        n: leafN,
        at: leafAt,
        hint: leafHint,
      })
    leafStore(leafN)
    showSheet()
    leafOK && Journey.completed('l')
    keysOn && !leafOK && document.querySelector('#sheet .readLight:not([disabled])')?.focus()
  }
}

function leafDraw() {
  return 'readPanels' === modal
    ? panels.draw()
    : 'readArt' === modal
      ? gazePrompt()
      : 'readGame' === modal
        ? leafPrompt()
        : 'readVol' === modal
          ? leafVol()
          : 'readStories' === modal
            ? leafStories()
            : leafHome()
}

function leafActs(key, arg) {
  const num = Number(arg)
  if (key.startsWith('rdPanel')) {
    panels.act(key, num)
  } else {
    switch (key) {
      case 'rdGallery':
        openGaze(gazeFind())
        break

      case 'rdAnother':
        openGaze((gazeVolume % 50) + 1, gazeFrom)
        break

      case 'rdLook':
        openGaze(leafV)
        break

      case 'rdArtBack':
        openModal(gazeFrom)
        break

      case 'rdAgainLook':
        openGaze(gazeVolume, gazeFrom)
        break

      case 'rdGuide':
        gazeHint = !0
        showSheet()
        break

      case 'rdDot':
        gazeChoose(num)
        break

      case 'reader':
        leafV = LEAVES.items[(leafBook().current || 1) - 1][0]
        leafTab = Math.floor((leafV - 1) / 10)
        leafMove('readHome')
        break

      case 'rdHome':
        leafMove('readHome')
        break

      case 'rdBack':
        leafMove(leafOrigin)
        break

      case 'rdQuick':
        leafMove('readStories')
        break

      case 'rdTab':
        leafTab = num
        showSheet()
        break

      case 'rdNextVol':
      case 'rdPrev':
      case 'rdVol':
        leafV = 'rdVol' === key ? num : 1 + ((leafV + ('rdPrev' === key ? 48 : 0)) % 50)
        leafTab = Math.floor((leafV - 1) / 10)
        leafLetter = 50 * (leafV - 1)
        'rdVol' === key && (leafMode = leafV <= 3 ? 'units' : 'chars')
        leafMove('readVol')
        break

      case 'rdUnits':
      case 'rdChars':
        leafMode = 'rdUnits' === key ? 'units' : 'chars'
        showSheet()
        break

      case 'rdChar': {
        leafLetter = num
        const prev = document.querySelector('.leafGrid .isOn')
        prev?.classList.remove('isOn')
        document.querySelector('[data-act="rdChar-' + num + '"]')?.classList.add('isOn')
        $('leafInfo').innerHTML = leafInfo(num)
        sounds.stop()
        const c = LEAVES.text[num]
        LEX[c] && AUDIO_MAP[exampleAudio(c)] && leafRec(exampleAudio(c), !1)
        break
      }

      case 'rdSay':
        leafRec(exampleAudio(LEAVES.text[leafLetter]), !1)
        break

      case 'rdGo':
        'readGame' !== modal && (leafOrigin = modal)
        leafGo(num, !0)
        break

      case 'rdResume': {
        const b = leafBook()
        const open =
          b.part?.n ||
          (leafOwn(b.current)
            ? Array.from(
                {
                  length: 101,
                },
                (_, i) => i + 1,
              ).find((i) => !leafOwn(i)) || 1
            : b.current)
        leafOrigin = 'readHome'
        leafGo(open || 1, !0)
        break
      }

      case 'rdForward':
        leafGo(leafN + 1, !0)
        break

      case 'rdReplay':
        leafGo(leafN)
        break

      case 'rdListenOnly':
        leafAid = 2 === leafAid ? 0 : 2
        showSheet()
        break

      case 'rdHear':
        if (sounds.muted) {
          leafOK || showSheet()
          $('leafTip') && ($('leafTip').textContent = T('已静音，跟着拼音读。', 'Muted. Read the pinyin.'))
        } else {
          leafRec('read.' + leafN)
        }
        break

      case 'rdHint':
        if (leafOK) {
          break
        }
        leafTrack('start')
        leafTrack('hint')
        leafHint++
        leafShow = !0
        leafPending = ''
        leafBook().part = {
          n: leafN,
          at: leafAt,
          hint: leafHint,
        }
        leafStore(leafN)
        showSheet()
        leafRec('read.' + leafN, !1)
        break

      case 'rdEcho':
        leafRec('line' + LEAVES.vol[leafV - 1][3])
        break

      case 'rdPick':
        leafPick(arg)
    }
  }
}

let gazeVolume = 1,
  gazeFrom = 'readHome',
  gazeState = 0,
  gazeBad = [],
  gazeHint = !1

const gazeCount = () => Object.keys(profile.gaze || {}).length

function openGaze(n, origin = modal) {
  gazeFrom = origin
  gazeVolume = n
  gazeState = 0
  gazeBad = []
  gazeHint = !1
  openModal('readArt')
}

function gazeFind() {
  for (let j = 1; j <= 50; j++) {
    if (!profile.gaze?.[j]) {
      return j
    }
  }
  return ((profile.gazeLast || 0) % 50) + 1
}

function gazePrompt() {
  const k = gazeVolume - 1,
    v = FIND_SCENES[k],
    pts = v[7]
  const marks = [0, 1, 2]
    .map((i) => {
      let right = i === v[8],
        bad = gazeBad.includes(i)
      let cl =
        right && gazeState ? 'hit' : right && (gazeHint || 2 === gazeBad.length) ? 'guideDot' : bad ? 'tried' : ''
      return (
        '<button class="gazeDot ' +
        cl +
        '" data-act="rdDot-' +
        i +
        '" style="left:' +
        pts[2 * i] +
        '%;top:' +
        pts[2 * i + 1] +
        '%" aria-label="' +
        T('位置 ', 'Spot ') +
        (i + 1) +
        '" ' +
        (bad || gazeState ? 'disabled' : '') +
        '><span>' +
        (i + 1) +
        '</span></button>'
      )
    })
    .join('')
  const action =
    'readHome' === gazeFrom
      ? btn('rdAnother', T('下一幅', 'Next picture'), 'book')
      : btn(
          'rdArtBack',
          'readGame' === gazeFrom ? T('回到听读', 'Read along') : T('回到这一卷', 'Back to scroll'),
        )
  const feedback = gazeState
    ? '<p class="leafAsk">' + v[en() ? 6 : 5] + '</p>'
    : '<p class="sub">' +
      (gazeHint || 2 === gazeBad.length
        ? T('看一看金色圆圈里的细节。', 'Look inside the golden circle.')
        : gazeBad.length
          ? T('再看一眼，试试别的圆圈。', 'Try another circle.')
          : T('在画上选一处圆圈。', 'Choose one of the circles.')) +
      '</p>'
  return (
    bar(T('画里有字', 'In the picture'), 'rdArtBack') +
    '<section class="gazePlate"><img draggable="false" src="' +
    leafArt(gazeVolume) +
    '" alt="' +
    leafTag(gazeVolume) +
    '">' +
    marks +
    '</section><section class="leafDo gazeInfo"><div class="bar sub"><span>' +
    T('卷 ', 'Scroll ') +
    gazeVolume +
    ' · ' +
    leafTag(gazeVolume) +
    '</span><span>' +
    gazeCount() +
    '/50</span></div><p class="gazeWord"><b>' +
    v[0] +
    '</b><small>' +
    v[1] +
    ' · ' +
    v[2] +
    '</small></p><p class="gazeQuestion">' +
    v[en() ? 4 : 3] +
    '</p>' +
    feedback +
    (gazeState
      ? '<div class="leafPair">' + alt('rdAgainLook', T('再找一次', 'Try again'), 'redo') + action + '</div>'
      : '<div class="leafPair">' +
        alt('rdArtBack', T('返回', 'Back'), 'book') +
        act('rdGuide', T('提示', 'Hint'), 'hint') +
        '</div>') +
    '</section>'
  )
}

function gazeChoose(i) {
  if ('readArt' !== modal || gazeState || gazeBad.includes(i)) {
    return
  }
  const t = FIND_SCENES[gazeVolume - 1][8]
  if (i === t) {
    gazeState = 1
    profile.gaze = profile.gaze || {}
    profile.gaze[gazeVolume] = 1
    profile.gazeLast = gazeVolume
    storeProgress()
    pulse('medium')
    sounds.play('seal', 0.28)
  } else {
    gazeBad.push(i)
    sounds.play('paper', 0.22)
  }
  showSheet()
  keysOn && !gazeState && document.querySelector('#sheet .gazeDot:not([disabled])')?.focus()
  gazeState &&
    $('sheet').scrollHeight > $('sheet').clientHeight + 5 &&
    $('sheet').querySelector('.gazeInfo').scrollIntoView({
      block: 'nearest',
    })
}

