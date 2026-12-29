'use strict'

let artRequest,
  position = 0,
  beatIndex = 0,
  currentId = 0,
  lastCut = -1,
  lineY = 0

let judgementAnim,
  art = new Map(),
  pendingCuts = [],
  visible = new Set(),
  deckIndexes = [],
  keyNodes = []

const directions = [
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, 0],
]

const laneLights = []

const readBytes = (response) => response.arrayBuffer()

async function fetchFile(path, signal, read = readBytes, priority = 'high') {
  for (let tryNo = 0; ; tryNo++) {
    try {
      if (path.startsWith('packs/') && !human) {
        throw Error('Pack not active')
      }
      const r = await fetch(asset(path), {
        signal,
        redirect: 'error',
        priority,
      })
      if (!r.ok) {
        throw Error('Asset unavailable')
      }
      return await read(r, signal)
    } catch (e) {
      if (signal.aborted || tryNo || !navigator.onLine) {
        throw e
      }
      await new Promise((resolve) => setTimeout(resolve, 240))
    }
  }
}

function poseURL(id) {
  return art.get(id)?.src || asset(posePath(id))
}

function stopArt() {
  artRequest?.abort()
  artRequest = null
}

function clearStage(keepAlbum = !1) {
  stopArt()
  $('model').replaceChildren()
  $('road').replaceChildren()
  visible.clear()
  currentId = 0
  if (!keepAlbum) {
    $('album').replaceChildren()
    for (const [id, img] of art) {
      img.src.startsWith('blob:') && URL.revokeObjectURL(img.src)
      tracks[0].deck.includes(id) || art.delete(id)
    }
  }
}

async function loadArt() {
  stopArt()
  const controller = (artRequest = new AbortController()),
    signal = controller.signal
  const t = tracks[song]
  const todo = [...new Set([t.pose, ...tracks[0].deck.slice(0, 4), ...t.deck])].filter((id) => !art.has(id))
  async function loadPose(id) {
    const path = posePath(id)
    let src
    try {
      src = path.startsWith('packs/')
        ? URL.createObjectURL(await fetchFile(path, signal, (r) => r.blob(), 'low'))
        : asset(path)
      const img = new Image()
      img.fetchPriority = id === t.pose ? 'high' : 'low'
      img.src = src
      await img.decode()
      if (signal.aborted) {
        throw Error('Stopped')
      }
      art.set(id, img)
      'playfield' !== currentScreen || (currentId && (-1 !== lastCut || id !== t.pose)) || cut(id, 2, !1, !0)
    } catch {
      src?.startsWith('blob:') && URL.revokeObjectURL(src)
    }
  }
  async function worker() {
    while (todo.length && !signal.aborted) {
      await loadPose(todo.shift())
    }
  }
  currentId ||
    (art.has(t.pose)
      ? cut(t.pose, 2, !1, !0)
      : song
        ? art.has(tracks[0].pose) && cut(tracks[0].pose, 2, !1, !0)
        : await loadPose(todo.shift()))
  'complete' !== document.readyState &&
    (await new Promise((ready) =>
      addEventListener('load', ready, {
        once: !0,
      }),
    ))
  0 === song ? await worker() : await Promise.all([worker(), worker(), worker()])
}

function layout() {
  lineY = $('line').offsetTop
}

function animate(el, frames, ms, easing = 'cubic-bezier(.17,.72,.3,1)') {
  if (!reduced) {
    for (const a of el.getAnimations()) {
      a.cancel()
    }
    return el.animate(frames, {
      duration: ms,
      easing,
      fill: 'none',
    })
  }
}

function cut(id, lane, star = !1, immediate = !1) {
  if (!id || !art.has(id)) {
    return
  }
  const stage = $('model'),
    img = art.get(id)
  if (id === currentId && !star) {
    return
  }
  const old = stage.lastElementChild === img ? null : stage.lastElementChild
  const [dx, dy] = directions[lane]
  for (const child of [...stage.children]) {
    child !== old && child.remove()
  }
  currentId = id
  $('stage').style.setProperty('--edgeA', edges[id - 1][0])
  $('stage').style.setProperty('--edgeB', edges[id - 1][1])
  stage.append(img)
  if (reduced || immediate || !old) {
    stage.replaceChildren(img)
    star &&
      animate(
        $('ink'),
        [
          {
            opacity: 1,
          },
          {
            opacity: 0,
          },
        ],
        400,
      )
    return
  }
  const ms = star ? 285 : 185
  const first = 'translate(' + -12 * dx + '%,' + -10 * dy + '%) scale(1.15)'
  const last = 'translate(' + 20 * dx + '%,' + 15 * dy + '%) scale(1.09)'
  animate(
    old,
    [
      {
        opacity: 1,
      },
      {
        opacity: 0,
        transform: last,
      },
    ],
    ms,
  )
  const motion = animate(
    img,
    [
      {
        opacity: 0.15,
        transform: first,
      },
      {
        opacity: 1,
        offset: 0.5,
      },
      {
        opacity: 1,
        transform: 'none',
      },
    ],
    ms,
  )
  motion.onfinish = () => {
    old !== stage.lastElementChild && old.remove()
  }
  if (star) {
    animate(
      $('slash'),
      [
        {
          transform: 'translateX(-160%) skewX(-28deg)',
          opacity: 0.94,
        },
        {
          transform: 'translateX(170%) skewX(-28deg)',
          opacity: 0,
        },
      ],
      350,
    )
    animate(
      $('ink'),
      [
        {
          opacity: 1,
        },
        {
          opacity: 0,
        },
      ],
      400,
    )
  }
}

function stepTo(lane, at, shot = 0) {
  const t = tracks[song],
    group = deckIndexes[lane]++ % (t.deck.length / 4)
  const id = t.deck[lane + 4 * group]
  const fallback = t.deck.find((i, n) => n % 4 === lane && art.has(i)) || tracks[0].deck[lane]
  const available = art.has(id) ? id : fallback
  if (shot && art.has(available)) {
    run.photos[shot - 1] = available
    $('film').children[shot - 1].classList.add('caught')
  }
  pendingCuts.push({
    id: available,
    lane,
    at,
    shot,
  })
  pendingCuts.sort((a, b) => a.at - b.at || b.shot - a.shot)
}

function editToBeat(t) {
  const beats = tracks[song].beats
  let beat = !1
  while (beatIndex < beats.length && beats[beatIndex] <= 1000 * t) {
    beatIndex++
    beat = !0
  }
  beat &&
    (beatIndex - 1 - tracks[song].barOffset) % 4 === 0 &&
    t > 2 &&
    t - lastCut > 1.6 &&
    !pendingCuts.length &&
    stepTo((beatIndex >> 2) % 4, t)
  beat &&
    beatIndex % 2 === 1 &&
    animate(
      $('model'),
      [
        {
          transform: 'scale(1.019)',
        },
        {
          transform: 'none',
        },
      ],
      220,
    )
  while (pendingCuts.length && pendingCuts[0].at <= t + 0.005) {
    const c = pendingCuts.shift()
    if (
      (c.shot || !(c.at - lastCut < (reduced ? 0.72 : Math.max(0.34, 50 / tracks[song].bpm)))) &&
      (c.shot || !pendingCuts.some((next) => next.shot && next.at - c.at < 0.18))
    ) {
      cut(c.id, c.lane, c.shot)
      lastCut = c.at
    }
  }
}

function arrow(lane) {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg'),
    path = document.createElementNS(ns, 'path')
  svg.setAttribute('viewBox', '0 0 48 48')
  svg.setAttribute('aria-hidden', 'true')
  path.setAttribute('d', 'M3 24 23 4H31L20 18H45V30H20L31 44H23Z')
  path.setAttribute('transform', 'rotate(' + [0, -90, 90, 180][lane] + ' 24 24)')
  svg.append(path)
  return svg
}

function setupRoad() {
  for (let l = 0; l < 4; l++) {
    const key = document.createElement('div')
    key.className = 'key c' + l
    const hint = document.createElement('b')
    hint.textContent = keys[l]
    key.append(arrow(l), hint)
    keyNodes.push(key)
    $('keys').append(key)
    const light = document.createElement('span')
    laneLights.push(light)
    $('line').append(light)
    $('film').append(document.createElement('i'))
  }
  new ResizeObserver(layout).observe($('board'))
}

function resetRoad() {
  const t = tracks[song]
  setPalette(t.tone, t.ink)
  position = beatIndex = 0
  pendingCuts = []
  lastCut = -1
  deckIndexes = [0, 0, 0, 0]
  $('mini').getAttribute('src') !== discPath(song) && ($('mini').src = discPath(song))
  $('playingName').textContent = songTitle(t)
  $('diff').textContent = names[level] + ' ' + pad(t.levels[level]) + ' / ' + Math.round(t.bpm) + ' BPM'
  $('score').textContent = '0000000'
  $('comboBox').hidden = !0
  clearStreak()
  $('verdict').textContent = ''
  delete $('pace').dataset.word
  $('pace').textContent = paceText()
  $('guidance').textContent = word('tap')
  $('guidance').hidden = !1
  $('finger').hidden = !0
  for (const slot of $('film').children) {
    slot.className = ''
  }
  for (const a of $('line').getAnimations({
    subtree: !0,
  })) {
    a.cancel()
  }
  for (const el of keyNodes) {
    el.classList.remove('pressed', 'holding')
  }
  layout()
}

function paceText() {
  return ['0.8×', '1.0×', '1.3×'][speed] + '  /  ' + names[level]
}

function showVerdict(label, color) {
  const el = $('verdict')
  el.textContent = label
  el.style.color = color
  judgementAnim?.cancel()
  judgementAnim = el.animate(
    reduced
      ? [
          {
            opacity: 1,
          },
          {
            opacity: 0,
          },
        ]
      : [
          {
            opacity: 1,
            scale: 1.23,
          },
          {
            opacity: 1,
            scale: 1,
            offset: 0.22,
          },
          {
            opacity: 1,
            offset: 0.7,
          },
          {
            opacity: 0,
            translate: '0 -26%',
          },
        ],
    {
      duration: 460,
      easing: 'ease-out',
    },
  )
}

function pulseLine(lane) {
  animate(
    $('flash'),
    [
      {
        opacity: 0.94,
      },
      {
        opacity: 0,
      },
    ],
    150,
    'ease-out',
  )
  animate(
    laneLights[lane],
    [
      {
        opacity: 1,
      },
      {
        opacity: 1,
        offset: 0.27,
      },
      {
        opacity: 0.09,
      },
    ],
    170,
    'ease-out',
  )
}

function hitHead(n, grade) {
  stepTo(n.lane, n.time, n.shot)
  feedback(n, grade)
  pulseLine(n.lane)
  n.el || makeHead(n)
  n.el.style.translate = ''
  n.el.classList.add('landed')
  if (n.duration) {
    keyNodes[n.lane].classList.add('holding')
    n.el.classList.add('held')
    animate(
      n.el.querySelector('span'),
      [
        {
          scale: 1,
        },
        {
          scale: 1.32,
          offset: 0.26,
        },
        {
          scale: 1,
        },
      ],
      170,
      'ease-out',
    )
    showVerdict('HOLD', '#fff')
  }
  const el = keyNodes[n.lane]
  animate(
    el,
    [
      {
        transform: 'scale(1.1)',
      },
      {
        transform: 'scale(1)',
      },
    ],
    165,
  )
}

function retireHead(n, miss) {
  const el = n.el
  if (!el) {
    return
  }
  visible.delete(n)
  n.el = null
  if (n.duration) {
    el.firstChild.remove()
    el.classList.remove('held')
    for (const a of el.querySelector('span').getAnimations()) {
      a.cancel()
    }
  }
  el.classList.add(miss ? 'miss' : 'hit')
  let exit
  exit = miss
    ? [
        {
          opacity: 0.44,
        },
        {
          opacity: 0.44,
          offset: 0.38,
        },
        {
          opacity: 0,
          transform: reduced ? 'none' : 'translateY(4cqh)',
        },
      ]
    : reduced
      ? [
          {
            opacity: 1,
          },
          {
            opacity: 0,
          },
        ]
      : [
          {
            transform: 'scale(1)',
          },
          {
            transform: 'scale(1.33)',
            opacity: 1,
            offset: 0.25,
          },
          {
            transform: 'scale(1.24)',
            opacity: 1,
            offset: 0.48,
          },
          {
            transform: 'scale(1.32)',
            opacity: 0,
          },
        ]
  const a = el.animate(exit, {
    duration: miss ? 220 : 175,
    easing: 'ease-out',
  })
  a.onfinish = a.oncancel = () => el.remove()
}

function judged(n, g) {
  retireHead(n, 3 === g)
  n.duration && keyNodes[n.lane].classList.remove('holding')
  n.shot && 3 === g && $('film').children[n.shot - 1].classList.add('lost')
  const text = n.shot && g < 3 ? '★ ' + grades[g] : grades[g]
  showVerdict(text, ['#e6ff32', '#40fff1', '#fff', '#ff7198'][g])
  $('score').textContent = String(run.score).padStart(7, '0')
  if (3 !== g && n.duration) {
    pulseLine(n.lane)
    playFx('tail')
  }
  $('combo').textContent = run.combo
  $('comboBox').hidden = run.combo < 2
  if (run.combo) {
    if (run.combo >= 2) {
      animate(
        $('combo'),
        [
          {
            scale: 1.53,
            rotate: '-6deg',
          },
          {
            scale: 0.94,
            rotate: '1deg',
            offset: 0.65,
          },
          {
            scale: 1,
            rotate: '0deg',
          },
        ],
        200,
      )
      run.combo % 10 === 0 && announceStreak(run.combo, !!n.shot)
    }
  } else {
    clearStreak()
  }
  human &&
    run.assisted &&
    ($('credit').textContent = word('personal') + ' ' + String(run.personal).padStart(7, '0'))
}

function makeHead(n) {
  const el = (n.el = document.createElement('div'))
  el.className = 'note c' + n.lane + (n.shot ? ' star' : '') + (n.duration ? ' hold' : '')
  el.style.left = 25 * n.lane + 12.5 + '%'
  n.duration && el.append(document.createElement('i'))
  const head = document.createElement('span')
  head.append(arrow(n.lane))
  el.append(head)
  if (n.shot) {
    const mark = document.createElement('b')
    mark.textContent = '★'
    el.append(mark)
  }
  $('road').append(el)
  visible.add(n)
}

function paintRoad(t) {
  const travel = [1.55, 1.24, 0.955][speed],
    scale = lineY / travel
  editToBeat(t)
  const phase = ((t - tracks[song].beats[0] / 1000) * tracks[song].bpm * Math.PI) / 120
  $('glow').style.opacity = reduced ? 0.55 : 0.55 + 0.45 * Math.cos(phase)
  $('progress').style.transform = 'scaleX(' + Math.max(0, t / tracks[song].length) + ')'
  while (position < run.notes.length && run.notes[position].time <= t + travel + 0.18) {
    const n = run.notes[position++]
    n.done || n.el || makeHead(n)
  }
  for (const n of visible) {
    if (!n.down) {
      const d = (t - n.time) / travel
      const y = lineY * (1 + (d > 0 ? d / (1 + 18 * d) : d))
      n.el.style.translate = '-50% ' + y.toFixed(1) + 'px'
    }
    n.duration && (n.el.firstChild.style.height = Math.max(0, (n.end - Math.max(t, n.time)) * scale) + 'px')
  }
  const guide = $('guidance')
  guide.hidden = t > Math.max(1.95, run.notes[0].time - 0.25)
  const n = run.notes[run.cursor]
  let key
  n && n.time - t < 1.35 && n.duration
    ? (key = 'hold')
    : n?.shot
      ? (key = 'snap')
      : n && n.time === run.notes[run.cursor + 1]?.time && (key = 'chord')
  const hint = key ? word(key) : paceText()
  if ($('pace').textContent !== hint) {
    key ? ($('pace').dataset.word = key) : delete $('pace').dataset.word
    $('pace').textContent = hint
  }
}

let streakTimer

function clearStreak() {
  clearTimeout(streakTimer)
  $('milestone').hidden = !0
  for (const a of $('milestone').getAnimations()) {
    a.cancel()
  }
}

function announceStreak(count, alreadyBuzzed) {
  clearStreak()
  const big = count % 50 === 0,
    el = $('milestone')
  $('streak').textContent = '×' + count
  el.classList.toggle('major', big)
  el.hidden = !1
  playFx(big ? 'fifty' : 'ten', big ? 1 : 1 + ((count / 10 - 1) % 5) * 0.018, big ? 0.8 : 0.69)
  human
  const ms = big ? 850 : 660
  animate(
    el,
    [
      {
        scale: 0.48,
        rotate: '-15deg',
        opacity: 0.35,
      },
      {
        scale: big ? 1.32 : 1.21,
        rotate: '3deg',
        opacity: 1,
        offset: 0.2,
      },
      {
        scale: 0.96,
        rotate: '-2deg',
        opacity: 1,
        offset: 0.37,
      },
      {
        scale: 1,
        rotate: '-2deg',
        opacity: 1,
        offset: 0.78,
      },
      {
        scale: 1.12,
        translate: '-50% -74%',
        opacity: 0,
      },
    ],
    ms,
    'linear',
  )
  streakTimer = setTimeout(() => (el.hidden = !0), ms)
}
