'use strict'

let chapterBook = 0,
  visitNote = 0,
  storyPhase = 0,
  storySide = 0,
  seatsDone = 0,
  actors = [],
  verseParts = [],
  bookReturn = 'map'

const verseTiles = {
  1: ['三人行', '必有', '我师焉'],
  6: ['己所', '不欲', '勿施', '于人'],
  10: ['欲速', '则', '不达'],
  15: ['故天将', '降大任', '于是人也', '必先', '苦其心志'],
}

const walkStamp = (i) => profile.journal?.[i] || 0

function leftStory(group) {
  let row = JOURNAL.slice(4 * group, 4 * group + 4),
    n = row.findIndex((v, k) => !walkStamp(4 * group + k))
  n < 0 && (n = 0)
  return 4 * group + n
}

function walkLabel() {
  let n = JOURNAL.filter((j, i) => walkStamp(i)).length
  return T('同行小记', 'Travel tales') + ' · ' + n + '/16'
}

function walkLink(id) {
  const k = leftStory(id)
  return alt('diary-' + id, T('同行小记 · ', 'Travel tales · ') + talk(JOURNAL[k].title), 'book')
}

function diaryMenu() {
  const stages = BOOK.slice(2),
    row = JOURNAL.slice(4 * chapterBook, 4 * chapterBook + 4),
    done = JOURNAL.reduce((s, v, i) => s + bits(walkStamp(i)), 0)
  const n = JOURNAL.filter((t, i) => walkStamp(i)).length
  return (
    bar(T('同行小记', 'Travel tales'), 'diaryBack') +
    '<div class="bar sub"><span>' +
    T('认字 ', 'Read ') +
    n +
    ' / 16</span><span>' +
    T('故事走法 ', 'Paths ') +
    done +
    ' / 30</span></div><div class="windTabs volumes">' +
    stages
      .map(
        (p, i) =>
          '<button class="' +
          (i === chapterBook ? 'on' : '') +
          '" data-act="volume-' +
          i +
          '">' +
          T(p.name.slice(0, 2), ['Falls', 'Pond', 'Fields', 'Moon'][i]) +
          '</button>',
      )
      .join('') +
    '</div><div class="walls entries">' +
    row
      .map((q, i) => {
        let k = 4 * chapterBook + i,
          f = walkStamp(k)
        return (
          '<button data-act="storygo-' +
          k +
          '" class="panel"><img alt="" src="packs/' +
          q.pic +
          '.webp"><span><strong>' +
          talk(q.title) +
          '</strong><small>' +
          T(
            q.credit ? (q.ways.length ? '经典' : '史记') : '生活',
            q.credit ? (q.ways.length ? 'Classic' : 'History') : 'Daily life',
          ) +
          ' · ' +
          q.py +
          '　' +
          bits(f) +
          ' / ' +
          (q.ways.length ? 2 : 1) +
          '</small></span><b class="' +
          (f ? 'sealed' : '') +
          '">' +
          q.char +
          '</b></button>'
        )
      })
      .join('') +
    '</div><p class="sub">' +
    T(
      '第三景起，每景四则。任选一则先读，换个选择，看看后来怎样了。',
      'These stories join the journey in scene three. Pick any one. Try a different choice to see another ending.',
    ) +
    '</p>' +
    act(
      'diaryBack',
      'page' === bookReturn ? T('回到诗页', 'Back to the poem') : T('回到画册', 'Back to voyages'),
      'book',
    )
  )
}

function intoStory(i) {
  visitNote = i
  chapterBook = Math.floor(i / 4)
  storyPhase = 0
  storySide = 0
  seatsDone = 0
  actors = []
  verseParts = []
  openModal('talePage')
  sounds.speak('open' + i)
}

function turnLeaf(phase, voice) {
  storyPhase = phase
  showSheet()
  voice && sounds.speak(voice)
}

function slotRow(list, a) {
  return (
    '<div class="tagrow">' +
    list.map((v, k) => '<button class="secondary" data-act="' + a + '-' + v + '">' + v + '</button>').join('') +
    '</div>'
  )
}

function seatPuzzle(q) {
  const step = seatsDone
  return (
    '<div class="seating">' +
    [T('北', 'N 北'), T('西', 'W 西'), T('东', 'E 东'), T('南', 'S 南')]
      .map(
        (v, i) =>
          '<button class="soft" data-act="seat-' +
          i +
          '" ' +
          (seatsDone && 1 === i ? 'disabled' : '') +
          '>' +
          (1 === i && step ? T('项羽', 'Xiang Yu') : v) +
          '</button>',
      )
      .join('') +
    '<b>' +
    T('席', 'Table') +
    '</b></div><p id="branchMessage" class="sub">' +
    (step
      ? T('刘邦面朝北，坐在哪边？', 'Liu Bang faces north. Choose his seat.')
      : T('项羽面朝东，先给他选座。', 'Xiang Yu faces east. Choose his seat first.')) +
    '</p>'
  )
}

const actorText = ['韩信', '追', '萧何']

function chasePuzzle(q) {
  return (
    '<p class="sub">' +
    T('依次点三块词签。谁追谁？', 'Who followed whom? Tap the three pieces.') +
    '</p><div id="storySlots">' +
    [0, 1, 2].map((a, i) => '<b>' + (null != actors[i] ? actorText[actors[i]] : '　　') + '</b>').join('') +
    '</div><div class="tagrow actors">' +
    actorText
      .map(
        (v, i) =>
          '<button class="secondary" data-act="actor-' +
          i +
          '" ' +
          (actors.includes(i) ? 'disabled' : '') +
          '>' +
          v +
          '<small>' +
          ['Hán Xìn', 'zhuī', 'Xiāo Hé'][i] +
          '</small></button>',
      )
      .join('') +
    '</div><p id="branchMessage" class="sub">' +
    T('韩信是离开的人。', 'Han Xin left. Xiao He followed.') +
    '</p>'
  )
}

function journalPage() {
  const q = JOURNAL[visitNote],
    id = visitNote,
    choices = q.ways,
    option = q.ways[storySide]
  const h = bar(talk(q.title), 'shelf')
  const isHistory = !choices.length
  let art =
    '<div class="journalArt"><img alt="' +
    talk(q.title) +
    '" src="packs/' +
    q.pic +
    '.webp"><i>' +
    (id + 1) +
    ' / 16</i></div>'
  let body = ''
  if (0 === storyPhase) {
    const welcome =
      '<button data-act="question" class="note situation"><img src="art/master.webp" alt=""><span>' +
      q.opening[0] +
      (en() ? '<small>' + q.opening[1] + '</small>' : '') +
      '</span>' +
      svg('sound') +
      '</button>'
    body =
      welcome +
      (isHistory
        ? 3 === id
          ? seatPuzzle(q)
          : chasePuzzle(q)
        : '<div class="routes">' +
          choices
            .map((a, k) =>
              alt('way-' + k, a[en() ? 1 : 0] + (walkStamp(id) & (1 << k) ? T(' · 已看', ' · Seen') : '')),
            )
            .join('') +
          '</div>')
    1 === id &&
      (body +=
        '<p class="sub">' + T('也可以直接点画里的伙伴。', 'You can also tap a friend in the picture.') + '</p>')
    1 === id &&
      (art =
        '<button data-act="mentor" aria-label="' +
        T('选一位伙伴', 'Choose a friend') +
        '" class="journalArt"><img alt="" src="packs/walk.webp"><i>2 / 16</i></button>')
  } else if (1 === storyPhase) {
    const lesson = option ? option[en() ? 3 : 2] : talk(q.hint)
    const title = option ? option[en() ? 1 : 0] : talk(q.line)
    body =
      '<div class="paperNote"><b>' +
      title +
      '</b><p>' +
      lesson +
      '</p></div><button class="soundWord" data-act="hearWord">' +
      svg('sound') +
      ' <b>' +
      q.word +
      '</b> ' +
      q.py +
      ' · ' +
      q.gloss +
      '</button>' +
      slotRow([...q.options], 'spell') +
      '<p class="sub" id="branchMessage">' +
      T('选一个字，把词补完整。', 'Fill the gap with a character.') +
      '</p>'
  } else if (2 === storyPhase) {
    const verse = verseTiles[id],
      order = verse.map((v, i) => (i + 1) % verse.length)
    body =
      '<button class="soundWord" data-act="sayLine">' +
      svg('sound') +
      ' ' +
      T('听一句，再拼起来', 'Listen, then rebuild the line') +
      '</button><div id="recite">' +
      verse
        .map(
          (v, j) =>
            '<b class="' +
            (j < verseParts.length ? 'inked' : '') +
            '">' +
            (j < verseParts.length ? v : '　'.repeat(v.length)) +
            '</b>',
        )
        .join('') +
      '</div><div class="tagrow strips">' +
      order
        .map(
          (j) =>
            '<button class="secondary" data-act="tile-' +
            j +
            '" ' +
            (verseParts.includes(j) ? 'disabled' : '') +
            '>' +
            verse[j] +
            '</button>',
        )
        .join('') +
      '</div><p class="sub" id="branchMessage">' +
      (en() ? q.line[1] : sounds.muted ? q.line[0] : q.hint[0]) +
      '</p>' +
      act('verseHelp', T('给我下一个词', 'Next word, please'), 'hint')
  } else {
    const origin = q.credit ? talk(q.credit) : T('夫子寄语 · 本作新编', 'Our guide · Original line')
    body =
      '<button class="soundWord readLine" data-act="sayLine">' +
      svg('sound') +
      '<span><b>' +
      (15 === id ? q.line[0].replace('，', '，<br>') : q.line[0]) +
      '</b>' +
      (q.roman ? '<small>' + q.roman + '</small>' : '') +
      (en() ? '<small>' + q.line[1] + '</small>' : '') +
      '</span></button><p class="sub center">' +
      origin +
      '</p><div class="note reflection"><button data-act="hearWord">' +
      q.char +
      '<small>' +
      q.py +
      '</small></button><p>' +
      talk(q.hint) +
      '</p></div><div class="actionrow">' +
      (choices.length
        ? alt('otherWay', T('换个选择', 'Another path'), 'redo')
        : alt('storygo-' + id, T('重试', 'Replay'), 'redo')) +
      (id % 4 === 3
        ? btn('shelf', T('收好小记', 'Back to tales'), 'book')
        : btn('storygo-' + (id + 1), T('下一则', 'Next tale'), 'book')) +
      '</div>' +
      act(
        'diaryBack',
        'page' === bookReturn ? T('回到诗页', 'Back to the poem') : T('回到画册', 'Back to voyages'),
      )
  }
  return h + art + '<section class="sideinfo">' + body + '</section>'
}

function finishStory() {
  const j = JOURNAL[visitNote]
  profile.journal = profile.journal || {}
  profile.journal[visitNote] = walkStamp(visitNote) | (1 << storySide)
  remember(j.char)
  storeProgress()
  pulse('medium')
  sounds.play('seal', 0.34)
  turnLeaf(3, 'line' + visitNote)
}

function storyAct(key, arg, point) {
  const i = visitNote,
    j = JOURNAL[i],
    n = Number(arg)
  switch (key) {
    case 'diary':
      bookReturn = 'page' === modal ? 'page' : 'map'
      chapterBook = null == arg ? clamp(chapter - 2, 0, 3) : n
      openModal('diary')
      break

    case 'diaryBack':
      if ('page' === bookReturn) {
        modal = 'page'
        sounds.stop()
        showSheet()
      } else {
        openModal('map')
      }
      break

    case 'volume':
      chapterBook = n
      showSheet()
      break

    case 'shelf':
      openModal('diary')
      break

    case 'storygo':
      intoStory(n)
      break

    case 'question':
      sounds.speak('open' + i)
      break

    case 'hearWord':
      sounds.speak(j.char)
      break

    case 'sayLine':
      sounds.speak('line' + i)
      break

    case 'way':
      storySide = n
      turnLeaf(1, j.char)
      break

    case 'mentor': {
      const r = document.querySelector('.journalArt').getBoundingClientRect()
      storySide = point?.detail && (point.clientX - r.left) / r.width > 0.595 ? 0 : 1
      turnLeaf(1, j.char)
      break
    }

    case 'otherWay':
      storySide = 1 - storySide
      verseParts = []
      turnLeaf(1, j.char)
      break

    case 'seat':
      if ((!seatsDone && 1 === n) || (1 === seatsDone && 3 === n)) {
        seatsDone++
        pulse()
        sounds.play('paper')
        2 === seatsDone ? turnLeaf(1, j.char) : showSheet()
      } else {
        $('branchMessage').textContent = seatsDone
          ? T('从南边看向对面，正好是北。', 'Look across from the south side to face north.')
          : T('试试坐在西边，面朝东。', 'Try the west side to face east.')
      }
      break

    case 'actor':
      if (n !== [2, 1, 0][actors.length]) {
        $('branchMessage').textContent =
          0 === actors.length
            ? T('韩信先离开，萧何动身去追。', 'Han Xin left. Start with Xiao He.')
            : 1 === actors.length
              ? T('接上动作「追」。', 'Choose the action 追.')
              : T('离开的人叫韩信。', 'Han Xin left.')
        sounds.play('paper')
        break
      }
      actors.push(n)
      pulse()
      sounds.play('drop')
      3 === actors.length ? turnLeaf(1, j.char) : showSheet()
      break

    case 'spell':
      if (arg !== j.char) {
        $('branchMessage').textContent = T('找「' + j.char + '」试试。', 'Try ' + j.char + ' · ' + j.gloss)
        sounds.speak(j.char)
        break
      }
      pulse()
      verseTiles[i] ? turnLeaf(2, 'line' + i) : finishStory()
      break

    case 'verseHelp':
      $('branchMessage').textContent =
        T('下一张是「', 'Next · ') + verseTiles[i][verseParts.length] + T('」。', '')
      sounds.speak('line' + i)
      break

    case 'tile':
      if (n === verseParts.length) {
        verseParts.push(n)
        pulse()
        sounds.play('drop', 0.19)
        verseParts.length === verseTiles[i].length ? finishStory() : showSheet()
      } else {
        $('branchMessage').textContent = T('听一听，再选下一张。', 'Listen and try the next piece.')
        sounds.speak('line' + i)
      }
      break

    default:
      galleryAct(key, arg, point)
  }
}
