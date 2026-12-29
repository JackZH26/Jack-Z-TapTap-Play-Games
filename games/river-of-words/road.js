'use strict'

const Journey = (() => {
  const { path, books, lookup } = COURSE
  let rewardTimer = 0,
    active = null,
    volume = 1,
    grade = 1,
    fromHome = !1,
    old = null,
    motion = null,
    watcher = null,
    arrive = null,
    spot = null
  const own = (n) =>
    !!profile.journey?.[n.key] ||
    ('r' === n.k && !!profile.marks[Math.floor(n.id / 7)]) ||
    ('p' === n.k && !!profile.panels?.done[n.id]) ||
    ('l' === n.k && leafOwn(n.id)) ||
    ('t' === n.k && !!profile.journal?.[n.id]) ||
    ('g' === n.k && !!profile.gaze?.[n.id]) ||
    ('b' === n.k && !!profile.brush)
  const frontier = () => path.find((n) => !own(n))
  const open = (n) => own(n) || n.at <= (frontier()?.at ?? path.length)
  function migrate() {
    if (!profile.journey) {
      profile.journey = {}
      for (let j = 0; j < profile.step; j++) {
        profile.journey['r' + (7 * profile.chapter + j)] = 1
      }
      storeProgress()
    }
  }
  function clear() {
    clearTimeout(rewardTimer)
    motion && cancelAnimationFrame(motion)
    watcher?.disconnect()
    watcher = null
    motion = null
    Study.stop()
  }
  function restore() {
    if (old) {
      Object.assign(profile, old)
      old = null
      storeProgress()
    }
  }
  function leave() {
    clear()
    restore()
    active = null
    fromHome = !1
    arrive = null
    spot = null
  }
  function home(center = !1) {
    leafLeave()
    restore()
    clear()
    migrate()
    ;(!center && volume) || (volume = frontier()?.v || 50)
    active = null
    fromHome = !0
    openModal('road')
  }
  function launch(key, trial = !1) {
    const n = lookup.get(key)
    if (!n || (!trial && !open(n))) {
      return
    }
    clear()
    leafLeave()
    active = n
    volume = n.v
    fromHome = !1
    arrive = null
    const { k, id } = n
    if ('r' === k) {
      const c = Math.floor(id / 7),
        j = id % 7
      const preserve = own(n) || (!!profile.link && (profile.chapter !== c || profile.step !== j))
      preserve &&
        (old = Object.fromEntries(['chapter', 'step', 'stats', 'link', 'foundFish'].map((a) => [a, profile[a]])))
      start('story', c, j, !preserve && profile.chapter === c && profile.step === j)
      return
    }
    if ('p' !== k) {
      if ('l' !== k) {
        if ('t' !== k) {
          if ('g' !== k) {
            if ('b' !== k) {
              Study.start(n, own(n))
            } else {
              brushBack = 'road'
              openModal('brush')
            }
          } else {
            openGaze(id, 'road')
          }
        } else {
          intoStory(id)
        }
      } else {
        leafOrigin = 'road'
        leafGo(id, !0)
      }
    } else {
      panels.open(id)
    }
  }
  function award() {
    const n = active
    if (!n) {
      return
    }
    profile.journey[n.key] = 1
    storeProgress()
    pulse('medium')
    sounds.play('seal', 0.26)
    const target = frontier()
    volume = target?.v || 50
    arrive = {
      prev: n,
      to: target,
    }
    home()
  }
  function unmount() {
    'road' !== modal && clear()
    $('overlay').classList.toggle('voyage', 'road' === modal)
  }
  function index() {
    const current = frontier()
    const tabs = COURSE.limits
      .map((_, i) =>
        act(
          'roadGrade-' + (i + 1),
          T('一二三四五六'[i] + '年', String(i + 1)),
          '',
          grade === i + 1 ? 'chosen' : '',
        ),
      )
      .join('')
    return (
      bar(T('山河求学路', 'River school'), 'home') +
      '<p class="sub">' +
      T(
        '按建议年级选卷。循序过关，或进书房自由练习。',
        'Suggested years. Follow the path or practise in the study.',
      ) +
      '</p><div class="gradeRow">' +
      tabs +
      '</div><div class="bookList">' +
      books
        .filter((b) => b.grade === grade)
        .map(
          (b) =>
            `<section class="${b.v === current?.v ? 'current' : ''}"><button data-act="roadBook-${b.v}"><span>${String(b.v).padStart(2, '0')}</span><b>${leafTag(b.v)}</b><small>${b.list.filter(own).length} / ${b.list.length}</small></button><button data-act="roadSelect-${b.v}">${T('书房', 'Study')}</button></section>`,
        )
        .join('') +
      '</div>' +
      btn('roadHere', T('回到当前关', 'Current stop'), 'sail')
    )
  }
  function shelf() {
    const b = books[volume - 1]
    return (
      bar(leafTag(volume), 'roadIndex') +
      '<p class="sub">' +
      T(
        '书房里可提前试学。练完回到主线最早未过的一关。',
        'Try a lesson. Return to your first unfinished stop afterwards.',
      ) +
      '</p>' +
      btn('copyOpen-' + volume, T('田字格 · 练本卷的字', 'Trace characters'), 'book') +
      '<div class="studyList">' +
      [...b.list, ...b.side]
        .filter((n) => 'r' !== n.k)
        .map((n) => {
          const a = roadLabel(n)
          return `<button data-act="roadTry-${n.key}"><b>${a.glyph}</b><span>${a.kind}${a.kind !== a.name ? ' · ' + a.name : ''}</span>${own(n) ? ' <small>' + T('已练', 'Done') + '</small>' : ''}</button>`
        })
        .join('') +
      '</div>' +
      alt('roadBook-' + volume, T('看本卷路线', 'See path'), 'trail')
    )
  }
  const X = [127, 200, 233, 177, 116, 151, 226, 217, 133, 114, 189, 238, 185, 120, 138, 221]
  const loc = (i) => [X[i % X.length], 86 + 118 * i]
  function map(el) {
    clear()
    const b = books[volume - 1],
      v = b.v,
      now = frontier(),
      inBook = now?.v === v,
      count = b.list.filter(own).length
    const last = b.list.length - 1,
      H = loc(last)[1] + 111,
      m = arrive
    arrive = null
    const focus = spot ?? (inBook ? now.row : count === last + 1 ? last : 0)
    spot = null
    const prior = m?.prev?.v === v && !m.prev.side && inBook && m.prev.at < now.at ? m.prev.row : null
    const going = null !== prior && !reduced
    const header = `<div class="roadHead"><div class="roadBar"><button data-act="roadIndex">${svg('list')}${T('课程', 'Scrolls')}</button><strong>${T('山河求学路', 'River school')}</strong><button data-act="roadOpts" aria-label="${T('设置', 'Settings')}"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 7h5m5 0h8M3 17h9m5 0h4"/><circle cx="10.5" cy="7" r="2.5"/><circle cx="14.5" cy="17" r="2.5"/></svg></button></div>\n    <div class="roadChapter"><div class="printNo">${T('卷', 'VOL')}<b>${String(v).padStart(2, '0')}</b></div><div class="volumeName"><small>${T('一二三四五六'[b.grade - 1] + '年级 · 孺子可教', 'Year ' + b.grade + ' · River of Words')}</small><h2>${leafTag(v)}</h2></div><span>${T('已过 ', 'Done ')}${count} / ${last + 1}</span></div>\n    <div class="roadBarLine"><i style="width:${(100 * count) / (last + 1)}%"></i></div></div>`
    let flow = 'M' + X[0] + ' -12 L' + loc(0).join(' '),
      edges = '',
      stops = '',
      spurs = ''
    b.list.forEach((n, i) => {
      const [x, y] = loc(i),
        done = own(n),
        lit = n === now,
        a = roadLabel(n),
        side = x < 180 ? 'toRight' : 'toLeft'
      if (i) {
        const [px, py] = loc(i - 1),
          c = ` C${px} ${py + 55} ${x} ${y - 55} ${x} ${y}`
        flow += c
        edges += `<path id="bend${i}" class="${n.at <= (now?.at ?? path.length) ? 'touched' : 'beyond'}" d="M${px} ${py}${c}" pathLength="100"/>`
      }
      const title = a.name === a.kind ? a.kind : a.kind + ' · ' + a.name
      const lead = lit
        ? T(m ? '点我继续' : '点我出发', m ? 'Tap to go' : 'Start')
        : done
          ? T('已过', 'Done')
          : T('第 ' + (n.at + 1) + ' 关', 'Stop ' + (n.at + 1))
      const lastTag = done ? svg('redo') : lit ? '' : svg('lock')
      stops += `<button class="roadStop ${side} ${done ? 'passed' : lit ? 'current' : 'future'}" style="left:${x / 3.6}%;top:${y}px" data-act="roadPlay-${n.key}" ${done || lit ? '' : 'disabled'} aria-label="${n.at + 1} · ${title} · ${lead}"><span class="stone"><b>${'r' === n.k && 1 === a.name.length ? a.name : a.glyph}</b><i>${done ? '<svg viewBox="0 0 24 24"><path d="m5 13 5 5 9-12"/></svg>' : n.at + 1}</i></span><span class="roadTag"><small>${lastTag}${lead}</small><strong>${'r' === n.k && 1 === a.name.length ? T('点亮', 'Light ') + '「' + a.name + '」' : a.name}</strong></span></button>`
    })
    for (const n of b.side) {
      const { row } = n,
        [x, y] = loc(row),
        offset = x >= 180 ? 306 : 54,
        dy = y + 23,
        a = roadLabel(n),
        done = own(n),
        ready = open(n)
      spurs += `<path d="M${x} ${y} Q${(x + offset) / 2} ${y - 22} ${offset} ${dy}" stroke="${ready ? '#a4793b' : '#93a99a'}" stroke-width="3.5" stroke-dasharray="2 7" stroke-linecap="round"/>`
      stops += `<button class="riverSide ${ready ? '' : 'wait'}" style="left:${offset / 3.6}%;top:${dy}px" data-act="roadPlay-${n.key}" ${ready ? '' : 'disabled'} aria-label="${a.kind} · ${a.name}"><span style="background-image:linear-gradient(#0a464813,#0a464881),url(${leafArt('t' === n.k ? LEAVES.vol.findIndex((t) => t[3] === n.id) + 1 : v)})"><i>${done ? T('收', 'OK') : a.glyph}</i></span><small>${a.name}</small></button>`
    }
    flow += ' L' + loc(last)[0] + ' ' + (H + 7)
    const end =
      v < 50
        ? act('roadBook-' + (v + 1), T('下一卷 · ', 'Next · ') + leafTag(v + 1), 'book', 'bankButton')
        : `<p>${T('千里同舟 · 学无止境', 'Home port')}</p>`
    el.scrollTop = 0
    el.className = 'riverHome'
    el.dataset.page = 'road'
    el.innerHTML =
      header +
      `<div class="valley"><div id="mapPan"><div class="reach" style="height:${H}px"><svg class="canal" viewBox="0 0 360 ${H}" preserveAspectRatio="none" fill="none" aria-hidden="true"><path d="${flow}" stroke="#7ca89b" stroke-width="58" opacity=".32"/><path d="${flow}" stroke="#fffcea" stroke-width="52"/><path d="${flow}" stroke="#70bdb3" stroke-width="46"/><path d="${flow}" stroke="#94cdbb" stroke-width="36"/>${spurs}${edges}</svg>${stops}${inBook ? '<div id="paperSkiff"><svg viewBox="0 0 84 60" aria-hidden="true"><ellipse cx="42" cy="52" rx="33" ry="4" fill="#36685b" opacity=".24"/><path fill="#ffc273" d="M6 29 42 9 80 30 45 46Z"/><path fill="#d54423" d="M22 36 47 1 56 39Z"/><path fill="#922e1b" d="M47 1 42 35 56 39Z"/><path fill="#bb321c" d="M2 25 43 36 80 26 65 49 21 49Z"/><path fill="#fa6a37" d="M2 25 65 49H21Z"/><path fill="#ffd68e" d="M2 25 43 36 80 26 45 39Z"/><path fill="none" stroke="#e8bd65" stroke-width="2" d="M19 46H66"/></svg></div>' : ''}<div class="bankEnd">${end}</div></div></div>${m ? '<div role="status" class="riverToast">' + (m.prev.side ? T('支线已收录', 'Story collected') : now ? (m.prev.v < now.v ? T('新卷展开', 'Scroll unlocked') : T('第 ' + (m.prev.at + 1) + ' 关已过', 'Stop ' + (m.prev.at + 1) + ' complete')) : T('千里同舟 · 全程通关', 'Course complete')) + '</div>' : ''}</div>\n   <nav class="roadFoot"><button data-act="roadTools">${svg('book')}${T('画册', 'Album')}</button><button data-act="roadHere" class="here">${svg('sail')}${now ? T('第 ' + (now.at + 1) + ' 关', 'Stop ' + (now.at + 1)) : T('全程通关', 'Complete')}</button><button data-act="roadSelect-${v}">${svg('museum')}${T('书房', 'Study')}</button></nav>`
    const pane = $('mapPan'),
      boat = $('paperSkiff'),
      current = el.querySelector('.roadStop.current'),
      reach = el.querySelector('.reach')
    const yPos = (i) => Math.max(0, loc(i)[1] - Math.max(80, Math.min(220, 0.37 * pane.clientHeight)))
    pane.scrollTop = yPos(going ? prior : focus)
    function place(x, y) {
      if (boat) {
        boat.style.left = x / 3.6 + '%'
        boat.style.top = y + 'px'
      }
    }
    function dock() {
      if (boat) {
        const [x, y] = loc(now.row)
        place(x + (x < 180 ? -52 : 52), y - 24)
      }
    }
    function done() {
      motion = null
      dock()
      current?.classList.remove('sailing')
      m &&
        current &&
        !reduced &&
        current.querySelector('.stone').animate(
          [
            {
              transform: 'scale(.78)',
            },
            {
              transform: 'scale(1.13)',
            },
            {
              transform: 'scale(1)',
            },
          ],
          {
            duration: 420,
          },
        )
      reach.classList.remove('inMotion')
      keysOn &&
        (current || el.querySelector('.here')).focus({
          preventScroll: !0,
        })
    }
    if (going) {
      current.classList.add('sailing')
      reach.classList.add('inMotion')
      const edges = b.list.slice(prior + 1, focus + 1).map((n) => $('bend' + n.row)),
        duration = Math.min(1750, 860 + 110 * edges.length)
      edges.forEach((e) => (e.style.strokeDashoffset = '100'))
      let elapsed = 0,
        prev = performance.now(),
        drag = !1
      pane.addEventListener('pointerdown', () => (drag = !0), {
        once: !0,
      })
      const go = (t) => {
        if (!pane.isConnected) {
          return
        }
        !document.hidden && (elapsed += Math.min(65, t - prev))
        prev = t
        const q = Math.min(1, elapsed / duration),
          u = q * q * (3 - 2 * q)
        const f = Math.min(edges.length - 0.00001, u * edges.length)
        const e = edges[Math.floor(f)],
          p = e.getPointAtLength(e.getTotalLength() * (f % 1))
        edges.forEach((edge, i) => (edge.style.strokeDashoffset = 100 - 100 * clamp(f - i, 0, 1)))
        drag || (pane.scrollTop = yPos(prior) + (yPos(focus) - yPos(prior)) * u)
        place(p.x + (u > 0.8 ? 5 * (u - 0.8) * (loc(focus)[0] < 180 ? -52 : 52) : 0), p.y - 24 * u)
        q < 1 ? (motion = requestAnimationFrame(go)) : done()
      }
      go(prev)
    } else {
      done()
    }
    if (window.ResizeObserver) {
      let h = pane.clientHeight
      watcher = new ResizeObserver(() => {
        const next = pane.clientHeight
        if (!next || h === next) {
          return
        }
        const center = pane.scrollTop < 4 ? 0 : Math.round((pane.scrollTop + Math.min(220, 0.37 * h) - 86) / 118)
        h = next
        motion || (pane.scrollTop = yPos(clamp(center, 0, last)))
      })
      watcher.observe(pane)
    }
  }
  return {
    draw: function draw() {
      unmount()
      const el = $('sheet')
      if ('road' === modal) {
        map(el)
        return !0
      }
      if ('study' === modal) {
        Study.draw(el)
        return !0
      }
      if ('tracing' === modal) {
        Copybook.draw(el)
        return !0
      }
      if (!['roadIndex', 'roadShelf', 'roadPrefs'].includes(modal)) {
        return !1
      }
      el.className = ''
      el.dataset.page = modal
      el.innerHTML =
        '<div class="block">' +
        ('roadIndex' === modal
          ? index()
          : 'roadShelf' === modal
            ? shelf()
            : bar(T('行舟设置', 'Settings'), 'home') +
              act('lang', T('English 引导', '中文引导')) +
              alt('music', profile.music ? T('配乐已开', 'Music on') : T('配乐已关', 'Music off')) +
              alt(
                'mute',
                profile.sound ? T('声音已开', 'Sound on') : T('声音已关', 'Sound off'),
                profile.sound ? 'sound' : 'silent',
              ) +
              '<p>' +
              T(
                '沿河点亮朱印，支线小故事可以稍后再读。长卷里的字能在书房提前练习。',
                'Tap the red seal. Optional stories can wait. Try any scroll in the study.',
              ) +
              '</p>') +
        '</div>'
      el.scrollTop = 0
      keysOn && focusModal(0)
      return !0
    },
    handle: function handle(key, arg) {
      if ('home' === key) {
        if ('r' === active?.k && locked && answerTime) {
          nextStep()
          return !0
        }
        if (
          active &&
          (('l' === active.k && leafOK) || ('p' === active.k && $('sheet').querySelector('.panelResult')))
        ) {
          award()
          return !0
        }
        if ((active?.side || 'study' === modal) && active && own(active)) {
          award()
          return !0
        }
        home(!active)
        return !0
      }
      if (key.startsWith('copy')) {
        Copybook.handle(key, arg)
        return !0
      }
      if ('roadPlay' === key) {
        launch(arg)
        return !0
      }
      if ('roadIndex' === key) {
        grade = books[volume - 1].grade
        openModal('roadIndex')
        return !0
      }
      if ('roadGrade' === key) {
        grade = +arg
        showSheet()
        return !0
      }
      if ('roadBook' === key) {
        volume = +arg
        spot = 0
        home()
        return !0
      }
      if ('roadHere' === key) {
        home(!0)
        return !0
      }
      if ('roadTry' === key) {
        launch(arg, !0)
        return !0
      }
      if ('roadSelect' === key) {
        volume = +arg
        openModal('roadShelf')
        return !0
      }
      if ('roadTools' === key) {
        openModal('map')
        return !0
      }
      if ('roadOpts' === key) {
        openModal('roadPrefs')
        return !0
      }
      if ('reset' === key && 'r' === active?.k) {
        const n = active
        restore()
        profile.link = own(n) ? profile.link : null
        launch(n.key)
        return !0
      }
      if (key.startsWith('st')) {
        return 'study' === modal && Study.act(key, +arg)
      }
      if ('t' === active?.k && 'shelf' === key) {
        home()
        return !0
      }
      if (
        active &&
        ['rdBack', 'rdPanelBack', 'rdForward', 'rdPanelForward', 'diaryBack', 'rdArtBack', 'brushClose'].includes(
          key,
        )
      ) {
        active.side && own(active) ? award() : home()
        return !0
      }
      if ('map' === modal && 'chapter' === key && !profile.marks[+arg] && fromHome) {
        const n = path.find((n) => 'r' === n.k && Math.floor(n.id / 7) === +arg && !own(n))
        n && open(n) ? launch(n.key) : home(!0)
        return !0
      }
      !['trial', 'review', 'wind', 'sailResume', 'revisit', 'next', 'chapter'].includes(key) ||
        ('chapter' === key && profile.marks[+arg]) ||
        leave()
      return !1
    },
    home,
    first: function first() {
      leave()
      volume = 0
      home(!0)
    },
    leave,
    after: function after() {
      const box = $('sheet')
      if (['pause', 'result', 'map', 'windResult'].includes(modal)) {
        const bar = box.querySelector('.bar')
        bar &&
          bar.insertAdjacentHTML(
            'afterend',
            act('home', T('回到求学路', 'Course map'), 'sail', 'soft roadReturn'),
          )
      }
      if (!active) {
        return
      }
      const k = active.k
      const replace = (key, label) =>
        box.querySelectorAll('[data-act^="' + key + '"]:not(.icon)').forEach((b) => {
          b.dataset.act = 'home'
          b.textContent = label
        })
      const title = T('回到学路', 'Course map')
      if ('t' === k && 3 === storyPhase) {
        replace('storygo-' + (active.id + 1), title)
        replace('shelf', title)
        box.querySelector('[data-act="diaryBack"]')?.remove()
      }
      'g' === k && gazeState && replace('rdArtBack', title)
      if ('l' === k && leafOK) {
        replace('rdForward', title)
        replace('rdHome', title)
        box.querySelector('[data-act="rdBack"]:not(.icon)')?.parentElement.remove()
        box
          .querySelectorAll('[data-act^="rdGo-"],[data-act="rdLook"],[data-act="rdReplay"],[data-act="rdEcho"]')
          .forEach((x) => x.remove())
      }
      if ('p' === k && box.querySelector('[data-act="rdPanelForward"]')) {
        replace('rdPanelForward', title)
        box.querySelector('[data-act="rdPanelRepeat"]')?.parentElement.remove()
      }
    },
    close: function close() {
      if ('road' === modal) {
        return !0
      }
      if ('tracing' === modal) {
        Copybook.handle('copyBack')
        return !0
      }
      if ('roadShelf' === modal) {
        openModal('roadIndex')
        return !0
      }
      if (['roadIndex', 'roadPrefs', 'study'].includes(modal)) {
        home()
        return !0
      }
      if ('map' === modal && fromHome) {
        home()
        return !0
      }
      if (active && ['readPanels', 'readGame', 'talePage', 'readArt', 'brush'].includes(modal)) {
        home()
        return !0
      }
      return !1
    },
    riverWin: function riverWin() {
      if ('r' !== active?.k) {
        return !1
      }
      if (old) {
        restore()
      } else {
        if (step + 1 >= total) {
          endCourse(!0)
          return !0
        }
        profile.step = step + 1
        profile.link = null
        profile.foundFish = -1
        profile.stats = {
          ...stats,
          combo: 0,
        }
      }
      award()
      return !0
    },
    completed: function completed(k) {
      if (active?.k !== k) {
        return
      }
      const n = active
      profile.journey[n.key] = 1
      storeProgress()
      const m = modal
      const proceed = () => {
        active === n && modal === m && (document.hidden ? (rewardTimer = setTimeout(proceed, 350)) : award())
      }
      clearTimeout(rewardTimer)
      rewardTimer = setTimeout(
        proceed,
        'l' === k ? Math.min(8500, Math.max(1650, 1000 * (AUDIO_MAP['read.' + leafN]?.[2] || 2) + 240)) : 1100,
      )
    },
    award,
    restore,
    get river() {
      return 'r' === active?.k
    },
    get node() {
      return active
    },
    get preserve() {
      return !!old
    },
    get free() {
      return fromHome
    },
  }
})()
