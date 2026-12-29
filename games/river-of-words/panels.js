'use strict'

const panels = (() => {
  let round,
    origin = 'readHome',
    group = 0,
    stage = 'list'
  const shelf = () =>
    profile.panels || {
      done: {},
      parts: {},
      last: 0,
    }
  const volume = () => Math.floor(group / 10) + 1
  const five = (g) =>
    Array.from(
      {
        length: 5,
      },
      (_, i) => 5 * g + i,
    )
  const glyph = (i) => LEAVES.text[i]
  const reading = (i) => leafChar[i].split(' / ')[0]
  const title = () => T('五字开画', 'Unfold the painting')
  const count = (v = 0) => Object.keys(shelf().done).filter((k) => !v || Math.floor(k / 10) === v - 1).length
  function save() {
    const b = shelf()
    b.last = group
    if (round.queue.length) {
      b.parts[group] = round
    } else {
      delete b.parts[group]
      b.done[group] = Math.max(b.done[group] || 0, round.assisted ? 1 : 2)
    }
    profile.panels = b
    storeProgress()
  }
  function menu() {
    const v = volume(),
      b = shelf(),
      start = 10 * (v - 1)
    const rows = Array.from(
      {
        length: 10,
      },
      (_, i) => {
        const id = start + i,
          p = b.parts[id],
          n = b.done[id]
        const text = p
          ? T('继续', 'Resume')
          : 2 === n
            ? T('一遍全对', 'Clean run')
            : n
              ? T('已开画', 'Revealed')
              : T('第 ' + (i + 1) + ' 组', 'Set ' + (i + 1))
        return (
          '<button class="' +
          (n ? 'leafGood ' : '') +
          (p ? 'panelPart' : '') +
          '" data-act="rdPanelSet-' +
          id +
          '"><b>' +
          five(id).map(glyph).join('') +
          '</b><small>' +
          text +
          '</small></button>'
        )
      },
    ).join('')
    return (
      bar(title(), 'rdPanelBack') +
      '<div class="leafCover leafCompact" style="--art:url(' +
      leafArt(v) +
      ')"><strong>' +
      leafTag(v) +
      '</strong><span>' +
      T('第 ' + v + ' 卷', 'Scroll ' + v) +
      ' · ' +
      count(v) +
      '/10</span></div><div class="leafPair">' +
      alt('rdPanelPrev', T('上一卷', 'Previous')) +
      alt('rdPanelNext', T('下一卷', 'Next scroll')) +
      '</div><p class="sub">' +
      T(
        '先看五个字，再凭拼音开画。每个字只练一种读法。',
        'Study five characters, then match the pinyin. Try one reading per character.',
      ) +
      '</p><div class="panelMenu">' +
      rows +
      '</div>'
    )
  }
  function choices() {
    const k = round.queue[0]
    const other = five(group).filter((i) => i !== k && !leafChar[i].split(' / ').includes(reading(k)))
    shuffle(other)
    round.options = [k, ...other.slice(0, 2)]
    shuffle(round.options)
    const slot = round.options.indexOf(k)
    if (round.slot === slot && round.streak >= 2 && round.options.length > 1) {
      const swap = (slot + 1) % round.options.length
      ;[round.options[slot], round.options[swap]] = [round.options[swap], k]
    }
    const next = round.options.indexOf(k)
    round.streak = next === round.slot ? (round.streak || 0) + 1 : 1
    round.slot = next
  }
  function enter(id) {
    group = id
    round = shelf().parts[id]
    if (!round) {
      const queue = five(id)
      shuffle(queue)
      round = {
        queue,
        assisted: !1,
        lit: [],
        wrong: -1,
        started: !1,
      }
      choices()
    }
    stage = round.started ? 'play' : 'study'
    save()
  }
  function back() {
    leafLeave()
    sounds.stop()
    if ('list' !== stage) {
      stage = 'list'
      showSheet()
    } else {
      openModal(origin)
    }
  }
  function pick(i) {
    if ('play' !== stage || !round.options.includes(i)) {
      return
    }
    leafTrack('start', 6, group + 1, !!shelf().done[group])
    const k = round.queue[0]
    if (i !== k) {
      if (round.wrong < 0) {
        leafTrack('hint')
        round.queue.push(k)
      }
      round.assisted = !0
      round.wrong = i
      sounds.play('paper', 0.24)
    } else {
      round.queue.shift()
      round.wrong = -1
      pulse()
      round.queue[0] === k && round.queue.unshift(five(group).find((n) => n !== k))
      round.lit.includes(k) || round.lit.push(k)
      if (round.queue.length) {
        choices()
        sounds.play('drop', 0.24)
      } else {
        stage = 'done'
        leafTrack('win', 6, group + 1, !1, round.assisted ? 1 : 2)
        sounds.play('seal', 0.32)
      }
    }
    save()
  }
  return {
    draw: function draw() {
      if ('list' === stage) {
        return menu()
      }
      const v = volume(),
        done = 'done' === stage,
        study = 'study' === stage,
        k = round.queue[0],
        bad = round.wrong >= 0
      const picture =
        '<div class="paperPanels" style="--art:url(' +
        leafArt(v) +
        ')">' +
        five(group)
          .map(
            (i) => '<div class="' + (round.lit.includes(i) ? 'unfolded' : '') + '"><b>' + glyph(i) + '</b></div>',
          )
          .join('') +
        '</div>'
      const top = bar(
        T('卷 ' + v + ' · 第 ' + ((group % 10) + 1) + ' 组', 'Scroll ' + v + ' · Set ' + ((group % 10) + 1)),
        'rdPanelBack',
      )
      const cards =
        '<div class="panelCards">' +
        five(group)
          .map((i) => '<div><b>' + glyph(i) + '</b><small>' + reading(i) + '</small></div>')
          .join('') +
        '</div>'
      let side
      if (study) {
        side =
          cards +
          '<p class="sub">' +
          T('读一读，记住字形和读音。', 'Read the five sounds and remember their shapes.') +
          '</p>' +
          btn('rdPanelStart', T('记好了，开画', 'I’m ready'))
      } else if (done) {
        side =
          '<strong class="panelResult">' +
          T(
            round.assisted ? '画开了！再读一遍吧。' : '一遍全对！',
            round.assisted ? 'Revealed! Read once more.' : 'All five on the first try!',
          ) +
          '</strong>' +
          cards +
          btn('rdPanelForward', 499 === group ? T('回到目录', 'All sets') : T('下一组', 'Next set')) +
          '<div class="leafPair">' +
          alt('rdPanelRepeat', T('再练一遍', 'Again'), 'redo') +
          alt('rdPanelArt', T('画里有字', 'Explore'), 'museum') +
          '</div>'
      } else {
        const remaining = round.queue.reduce((n, x, i, q) => n + (i > 0 && q[i - 1] === x ? 2 : 1), 0)
        const cue = bad
          ? T('再试一次。这个字稍后还会出现。', 'Try again. This one will return.')
          : round.lit.includes(k)
            ? T('还记得这个音吗？', 'Remember this sound?')
            : T('哪一个字读这个音？', 'Which character matches?')
        side =
          '<div aria-live="polite"><p class="sub">' +
          cue +
          '</p><strong class="panelSound">' +
          reading(k) +
          '</strong></div><div class="leafOptions">' +
          round.options
            .map(
              (i) =>
                '<button class="readLight ' +
                (round.wrong === i ? 'leafTry' : '') +
                '" data-act="rdPanelPick-' +
                i +
                '"><b>' +
                glyph(i) +
                '</b>' +
                (bad ? '<small>' + reading(i) + '</small>' : '') +
                '</button>',
            )
            .join('') +
          '</div><div class="bar sub"><span>' +
          round.lit.length +
          ' / 5' +
          (round.assisted ? T(' · 还剩 ' + remaining + ' 次', ' · ' + remaining + ' left') : '') +
          '</span>' +
          act('rdPanelHint', T('再看五字', 'Study again'), 'hint') +
          '</div>'
      }
      return top + picture + '<div class="leafDo panelSide">' + side + '</div>'
    },
    entry: (v) => alt('rdPanels', title() + ' · ' + count(v) + ' / ' + (v ? 10 : 500), 'book'),
    act: function handle(key, i) {
      const before = round?.lit.length
      switch (key) {
        case 'rdPanels':
          origin = modal
          group = 'readVol' === origin ? 10 * (leafV - 1) : shelf().last
          stage = 'list'
          openModal('readPanels')
          return

        case 'rdPanelBack':
          back()
          return

        case 'rdPanelNext':
        case 'rdPanelPrev':
          group = (group + ('rdPanelNext' === key ? 10 : 490)) % 500
          break

        case 'rdPanelSet':
          enter(i)
          break

        case 'rdPanelRepeat':
          enter(group)
          break

        case 'rdPanelForward':
          if (499 === group) {
            stage = 'list'
            break
          }
          enter(group + 1)
          break

        case 'rdPanelStart':
          stage = 'play'
          round.started = !0
          save()
          break

        case 'rdPanelPick':
          pick(i)
          break

        case 'rdPanelHint':
          leafTrack('start', 6, group + 1, !!shelf().done[group])
          leafTrack('hint')
          round.assisted = !0
          round.started = !1
          stage = 'study'
          save()
          break

        case 'rdPanelArt':
          openGaze(volume())
          return

        default:
          return
      }
      showSheet()
      'done' === stage && Journey.completed('p')
      if (
        'rdPanelPick' === key &&
        before < round.lit.length &&
        !matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        const strip = document.querySelector('.paperPanels')?.children[i % 5]
        strip?.animate?.(
          [
            {
              background: '#245153',
              transformOrigin: 'left',
              transform: 'scaleX(1)',
            },
            {
              background: '#e3c288',
              transformOrigin: 'left',
              transform: 'scaleX(0)',
            },
          ],
          {
            duration: 360,
            easing: 'ease-out',
          },
        )
      }
      keysOn && 'play' === stage && document.querySelector('#sheet .readLight')?.focus()
    },
    back,
    open(id) {
      enter(id)
      openModal('readPanels')
    },
  }
})()
