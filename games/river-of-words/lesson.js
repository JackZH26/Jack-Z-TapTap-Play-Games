'use strict'

const Study = (() => {
  let node,
    d,
    order,
    stage,
    misses,
    tip,
    passed,
    view,
    turn,
    face,
    paper,
    checks,
    tiles,
    wrong,
    read,
    showModel,
    target,
    instance = 0
  let engine,
    anim,
    angle,
    dx,
    gesture,
    scroll = 0
  const st = (key, label, cl = '') => '<button class="' + cl + '" data-act="st' + key + '">' + label + '</button>'
  function mix(a) {
    const out = a.map((_, i) => i)
    shuffle(out)
    out.every((j, i) => a[j] === a[i]) && out.push(out.shift())
    return out
  }
  function sayingOptions() {
    const index = (node.id + 5 * stage + 7) % 48
    view = [
      tiles[stage][0],
      SAYING_SETS[index][(stage + 3) % 6][0],
      SAYING_SETS[(index + 17) % 48][(stage + 5) % 6][0],
    ]
    order = mix(view)
  }
  function alternatives() {
    const item = tiles[stage],
      options = EXTRA_WORDS.filter((q) => q[1] !== item[1] && !item[2].includes(q[0]))
    shuffle(options)
    view = [item, ...options.slice(0, 2)]
    order = mix(view)
  }
  const help = (s) => '<p class="stInstruction">' + s + '</p>'
  const question = (s) => '<h3>' + s + '</h3>'
  const passage = () =>
    '<div class="shortText">' +
    d.lines
      .map((s, i) => '<span class="' + (passed && i === d.proof ? 'evidence' : '') + '">' + s + '</span>')
      .join('') +
    '</div>'
  const footer = () => '<div class="stNotice" role="status">' + tip + '</div>'
  function choices(options, indices, large = !1) {
    return (
      '<div class="stOptions ' +
      (large ? 'stBig' : '') +
      '">' +
      indices.map((i) => st('Pick-' + i, options[i], i === wrong ? 'stWrong' : '')).join('') +
      '</div>'
    )
  }
  function lesson() {
    const { k, id } = node
    const sample = d.order.join('')
    if ('z' === k) {
      return (
        help(
          T('左右滑动印章，把合适的字转到正面。', 'Swipe the seal to bring the missing character to the front.'),
        ) +
        question(d.gap.replace('_', '<b id="sealLetter">' + face[turn] + '</b>')) +
        '<div class="turntable">' +
        st('Left', svgTurn(-1) + '<span>' + T('左转', 'Left') + '</span>') +
        '<div id="sealSlot"></div>' +
        st('Right', svgTurn(1) + '<span>' + T('右转', 'Right') + '</span>') +
        '</div><div id="stampFaces">' +
        face.map((v, i) => st('Face-' + i, v, turn === i ? 'selected' : '')).join('') +
        '</div>' +
        footer() +
        btn('stPress', T('盖上这个字', 'Stamp it'))
      )
    }
    if ('q' === k) {
      return (
        passage() +
        question(
          stage
            ? T('哪一句能证明“' + d.options[0] + '”？', 'Which line supports “' + d.options[0] + '”?')
            : d.ask,
        ) +
        choices(stage ? d.lines : d.options, stage ? [0, 1, 2] : order) +
        footer()
      )
    }
    if ('v' === k || 's' === k) {
      const verse = 'v' === k,
        p = verse ? POEM_BANK[id] : null
      const head = verse
        ? question(p[0]) + '<p class="stWriter">' + p[1] + '</p>'
        : help(T('把词放到合适的位置，先看谁在做什么。', 'Tap the strips to form the model sentence.'))
      return verse && !read
        ? head +
            '<div class="shortText verse">' +
            tiles.map((t) => '<span>' + t + '</span>').join('') +
            '</div>' +
            help(p[3]) +
            btn('stBegin', T('读好了，来拼诗', 'Put the poem in order'))
        : head +
            help(
              verse
                ? T('按原诗顺序点选诗句。', 'Tap in the order of the poem.')
                : T('从“' + tiles[0] + '”开始。', 'Begin with “' + tiles[0] + '”.'),
            ) +
            '<div class="tileLine ' +
            (verse ? 'verse' : '') +
            '">' +
            (stage
              ? tiles.slice(0, stage).join(verse ? '<br>' : '')
              : '<i>' + T('点下面的纸条', 'Tap a strip below') + '</i>') +
            '</div>' +
            choices(tiles, order) +
            footer() +
            alt('stHint', verse ? T('再看原诗', 'See poem') : T('看提示', 'Clue'), 'hint')
    }
    if ('w' === k) {
      const criteria =
        id < 16
          ? [T('我说清了谁做了什么', 'I said who did what'), T('我又加了一个细节', 'I added a detail')]
          : id < 32
            ? [
                T('我把前后顺序说清楚了', 'The order is clear'),
                T('我读了一遍，改了不通顺的地方', 'I reread and revised'),
              ]
            : [
                T('我回应了题目，说明了理由', 'I explained my idea'),
                T('我换了一个更准确的词', 'I improved a word'),
              ]
      return (
        question(d.write) +
        help(
          T(
            '说给身边的人听，或在下面写。读一遍，再改一处。',
            'Tell someone or write below. Read it back and revise.',
          ),
        ) +
        '<textarea id="scratch" maxlength="500" rows="4" autocomplete="off" placeholder="' +
        T('也可直接口述。离开本页即清空。', 'Optional. Cleared when you leave.') +
        '"></textarea><div class="selfReview">' +
        criteria.map((s, i) => st('Check-' + i, '<i></i>' + s, checks[i] ? 'selected' : '')).join('') +
        '</div>' +
        (showModel
          ? help(T('回看本卷例句', 'A sentence from this scroll') + ' · ' + sample)
          : st('Model', T('看本卷例句', 'Model sentence'), 'stLink')) +
        footer() +
        btn('stWrite', T('完成自评', 'Finish self-check'))
      )
    }
    if ('e' === k) {
      const [c, p, w] = tiles[stage]
      return (
        help(T('词中认字', 'Word clues') + ' · ' + (stage + 1) + ' / ' + tiles.length) +
        question(w.replaceAll(c, '<b>' + p + '</b>')) +
        help(T('哪个字能放进这个词？', 'Which character completes this word?')) +
        choices(
          view.map(([a, b]) => '<b>' + a + '</b>' + (wrong < 0 ? '' : '<small>' + b + '</small>')),
          order,
          !0,
        ) +
        footer() +
        (target ? btn('stMore', T('记住了', 'Next')) : '')
      )
    }
    if ('a' === k) {
      const [word, clue] = tiles[stage]
      return (
        help(T('哪句话和它最相配？', 'Choose the matching phrase.') + '　' + (stage + 1) + ' / 6') +
        question(clue) +
        (target
          ? '<div class="tileLine">' + word + '</div>' + btn('stMore', T('下一条', 'Next'))
          : choices(view, order) + footer())
      )
    }
    const a = RIVER_STORIES[id]
    return (
      question(a[0]) +
      '<div class="shortText">' +
      a[1] +
      '</div>' +
      help(T('下面哪件事也能用这个成语？', 'Which new situation fits the idiom?')) +
      choices(a.slice(2, 4), order) +
      footer()
    )
  }
  function reveal() {
    const { k, id } = node
    const main =
      'a' === k
        ? T('本卷六词', 'Six expressions')
        : 'z' === k
          ? d.gap.replace('_', d.faces[0])
          : 'q' === k
            ? d.options[0]
            : 's' === k
              ? d.order.join('')
              : 'w' === k
                ? T('自评完成', 'Self-check complete')
                : 'i' === k
                  ? RIVER_STORIES[id][0]
                  : 'e' === k
                    ? tiles.map((x) => x[0]).join(' ')
                    : POEM_BANK[id][0]
    const body =
      'a' === k
        ? '<div class="shortText">' +
          tiles.map(([w, c]) => '<span><b>' + w + '</b> · ' + c + '</span>').join('') +
          '</div>'
        : 'q' === k
          ? passage()
          : 'v' === k
            ? '<div class="shortText verse">' + tiles.join('<br>') + '</div>'
            : 'e' === k
              ? '<div class="shortText">' +
                tiles.map(([c, p, w]) => '<span>' + c + ' · ' + p + '　' + w + '</span>').join('') +
                '</div>'
              : ''
    const why =
      'z' === k
        ? d.why
        : 'q' === k
          ? T('你在文中找到了依据。', 'You found the evidence.')
          : 'v' === k
            ? POEM_BANK[id][3] + '<br><b>' + T('想一想', 'One reading') + '</b>　' + POEM_NOTES[id]
            : 'w' === k
              ? T(
                  '这一关记录你做过自评。可以再请同伴听一听。',
                  'Self-review recorded. Share your revision with a friend.',
                )
              : 'i' === k
                ? RIVER_STORIES[id][4]
                : T('大声读一遍，再试着换个说法。', 'Read aloud. Can you say it another way?')
    return (
      '<div class="redMark">' +
      ('z' === k ? d.faces[0] : T('成', 'OK')) +
      '</div>' +
      question(main) +
      body +
      help(why) +
      btn('stDone', T('收印上路', 'Back to the river'), 'sail')
    )
  }
  function win() {
    passed = !0
    leafTrack('win', 7, node.at + 1, !1, misses ? 1 : 2)
    profile.journey[node.key] = 1
    storeProgress()
    pulse('medium')
    sounds.play('seal', 0.32)
    showSheet()
  }
  function retry(i, msg) {
    wrong = i
    tip = msg
    misses++
    leafTrack('hint')
    sounds.play('paper', 0.25)
  }
  const svgTurn = (d) =>
    '<svg aria-hidden="true" viewBox="0 0 24 24" style="transform:scaleX(' +
    d +
    ')"><path d="M6 6c-7 10 12 10 14 4m-5-3 5 3-2 5"/></svg>'
  function paint(delta = 0) {
    const slot = $('sealSlot')
    if (slot) {
      if (window.drawSeal && !slot.dataset.flat) {
        try {
          window.drawSeal(slot, face.join(''), angle + delta, 0)
          slot.dataset.engine = 'three'
          return
        } catch {
          slot.dataset.flat = '1'
        }
      }
      slot.querySelector('.woodBlock') ||
        (slot.innerHTML =
          '<div class="woodBlock">' +
          face
            .map((s, i) => '<b style="transform:rotateY(' + 90 * i + 'deg) translateZ(42px)">' + s + '</b>')
            .join('') +
          '</div>')
      slot.querySelector('.woodBlock').style.transform =
        'rotateX(-15deg) rotateY(' + (-90 * (angle + delta) + 9) + 'deg)'
    }
  }
  function rotate(n) {
    turn = (turn + n + 4) % 4
    const to = 4 * Math.round((angle - turn) / 4) + turn
    $('sealLetter').textContent = face[turn]
    document.querySelector('.stNotice').textContent = ''
    ;[...$('stampFaces').children].forEach((b, i) => b.classList.toggle('selected', i === turn))
    sounds.play('drop', 0.18)
    cancelAnimationFrame(anim)
    const begin = performance.now(),
      initial = angle
    const tick = (t) => {
      const p = reduced ? 1 : Math.min(1, (t - begin) / 265)
      angle = initial + (to - initial) * (1 - (1 - p) ** 3)
      paint()
      p < 1 && (anim = requestAnimationFrame(tick))
    }
    tick(begin)
  }
  function bindSeal() {
    const slot = $('sealSlot'),
      run = instance
    engine ||
      (engine = new Promise((resolve) => {
        const script = document.createElement('script')
        script.src = 'packs/seal3d.js'
        script.onload = script.onerror = resolve
        document.head.append(script)
      }))
    paint()
    Promise.all([engine, document.fonts.ready]).then(() => {
      instance === run && slot.isConnected && paint()
    })
    slot.onpointerdown = (e) => {
      if (null == gesture && 0 === e.button) {
        gesture = e.pointerId
        dx = e.clientX
        slot.setPointerCapture(gesture)
      }
    }
    slot.onpointermove = (e) => {
      e.pointerId === gesture && paint(clamp((dx - e.clientX) / 90, -1, 1))
    }
    slot.onpointerup = (e) => {
      if (gesture === e.pointerId) {
        gesture = null
        rotate(Math.abs(e.clientX - dx) < 14 ? 0 : Math.sign(dx - e.clientX))
      }
    }
    slot.onpointercancel = () => {
      gesture = null
      paint()
    }
  }
  return {
    start: function start(n, replay) {
      node = n
      target = !1
      d = STUDY_PAGES[n.v - 1]
      passed = !1
      read = !1
      stage = 0
      tip = ''
      misses = 0
      checks = [!1, !1]
      showModel = !1
      paper = ''
      wrong = -1
      tiles = []
      const id = n.id
      if ('z' === n.k) {
        face = [...d.faces]
        shuffle(face)
        turn = face[0] === d.faces[0] ? 1 : 0
        angle = turn
      }
      'q' === n.k && (order = mix(d.options))
      if ('s' === n.k) {
        tiles = d.order
        order = mix(tiles)
      }
      if ('v' === n.k) {
        const poem = POEM_BANK[id][2]
        tiles = poem.match(/[^。？！；]+[。？！；]?/g)
        1 === tiles.length && (tiles = poem.match(/[^，。？！；]+[，。？！；]?/g))
        order = mix(tiles)
      }
      if ('e' === n.k) {
        tiles = EXTRA_WORDS.slice(5 * id, 5 * id + 5)
        const keep = profile.extraAt?.[id]
        keep > 0 && keep < tiles.length && (stage = keep)
        alternatives()
      }
      if ('a' === n.k) {
        tiles = SAYING_SETS[id]
        stage = profile.sayingAt?.[id] || 0
        sayingOptions()
      }
      'i' === n.k && (order = mix(RIVER_STORIES[id].slice(2, 4)))
      openModal('study')
    },
    act: function act(key, i) {
      if ('stDone' === key && passed) {
        Journey.award()
        return !0
      }
      if (passed) {
        return !0
      }
      const { k, id } = node
      leafTrack(
        'start',
        7,
        'i' === k ? 1201 + id : 'a' === k ? 1251 + id : node.at + 1,
        !!profile.journey[node.key],
      )
      tip = ''
      wrong = -1
      if ('z' === k) {
        if ('stPress' === key) {
          if (face[turn] === d.faces[0]) {
            win()
            return !0
          }
          retry(turn, T('读一读，换个字试试。', 'Try another face.'))
          document.querySelector('.stNotice').textContent = tip
        } else {
          rotate('stFace' === key ? ((i - turn + 6) % 4) - 2 : 'stLeft' === key ? -1 : 1)
        }
        return !0
      }
      'stCheck' === key && (checks[i] = !checks[i])
      'stModel' === key && (showModel = !0)
      if ('stWrite' === key) {
        if (checks.every(Boolean)) {
          win()
          return !0
        }
        tip = T('回看你的话，逐项检查后点选上面的两行。', 'Review both items above and tap each one.')
      }
      'stBegin' === key && (read = !0)
      if ('stHint' === key) {
        misses++
        leafTrack('hint')
        'v' === k ? (read = !1) : (tip = T('下一片以“', 'Look for “') + tiles[stage][0] + T('”开头。', '”.'))
      }
      if ('stPick' === key) {
        const right = 'q' === k && stage ? d.proof : 0
        if ('s' === k || 'v' === k) {
          if (tiles[i] !== tiles[stage]) {
            retry(i, T('这一片还要等一等。', 'This strip comes later.'))
          } else {
            order = order.filter((j) => j !== i)
            if (++stage === tiles.length) {
              win()
              return !0
            }
          }
        } else if (i !== right) {
          retry(
            i,
            'q' === k
              ? T('再读一遍，找和问题直接相关的词。', 'Reread and look for key words.')
              : 'a' === k
                ? T('抓住句子里的关键词。', 'Look for the key detail.')
                : 'i' === k
                  ? T('想想故事的结果，再选一次。', 'Think about the ending.')
                  : T('对照拼音再选一次。', 'Match the pronunciation.'),
          )
        } else if ('a' === k) {
          if (5 === stage) {
            delete (profile.sayingAt || {})[id]
            win()
            return !0
          }
          target = !0
        } else if ('q' !== k || stage) {
          if ('e' !== k) {
            win()
            return !0
          }
          tip = tiles[stage][2] + ' · ' + tiles[stage][1]
          target = !0
          if (stage + 1 === tiles.length) {
            delete (profile.extraAt || {})[id]
            target = !1
            win()
            return !0
          }
        } else {
          stage = 1
        }
      }
      if ('stMore' === key && target) {
        target = !1
        stage++
        if ('a' === k) {
          ;(profile.sayingAt ??= {})[id] = stage
          sayingOptions()
        } else {
          ;(profile.extraAt ??= {})[id] = stage
          alternatives()
        }
        storeProgress()
      }
      wrong < 0 && sounds.play('drop', 0.21)
      showSheet()
      if ('e' === k && target) {
        document.querySelectorAll('.stOptions button').forEach((b) => (b.disabled = !0))
        $('sheet').querySelector('[data-act="stMore"]').scrollIntoView({
          block: 'nearest',
        })
      }
      return !0
    },
    draw: function draw(el) {
      const label = roadLabel(node)
      scroll = 'study' === el.dataset.page ? el.scrollTop : 0
      el.className = 'studyPaper'
      el.dataset.page = 'study'
      el.innerHTML =
        '<div class="block">' +
        bar(
          (node.side ? T('支线', 'Story') : T('第 ' + (node.at + 1) + ' 关', 'Stop ' + (node.at + 1))) +
            ' · ' +
            label.kind,
          'home',
        ) +
        '<div class="stBody">' +
        (passed ? reveal() : lesson()) +
        '</div></div>'
      if ($('scratch')) {
        const pad = $('scratch')
        pad.value = paper
        pad.oninput = () => {
          paper = pad.value
        }
        pad.onfocus = () =>
          pad.scrollIntoView({
            block: 'nearest',
          })
      }
      $('sealSlot') && bindSeal()
      keysOn ? focusModal(0) : (el.scrollTop = passed ? 0 : scroll)
    },
    stop: function stop() {
      instance++
      anim && cancelAnimationFrame(anim)
      anim = 0
      gesture = null
    },
  }
})()
