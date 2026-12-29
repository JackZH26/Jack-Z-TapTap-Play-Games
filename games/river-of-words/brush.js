'use strict'

const shan = [
  {
    path: 'M119 30 Q121 68 120 116 L119 194',
    points: [
      [119, 30],
      [120, 194],
    ],
    cn: '竖',
    us: 'down the middle',
  },
  {
    path: 'M46 90 Q46 138 45 195 Q118 193 194 192',
    points: [
      [46, 90],
      [45, 195],
      [194, 192],
    ],
    cn: '竖折',
    us: 'down the left, then right',
  },
  {
    path: 'M194 85 Q195 145 193 209',
    points: [
      [194, 85],
      [193, 209],
    ],
    cn: '竖',
    us: 'down the right',
  },
]

let brushStep = 0,
  brushing = null,
  brushBack = 'words'

function brushPage() {
  return (
    bar(T('山 · 试一笔', '山 · Try the brush'), 'brushClose') +
    '<p class="sub center">' +
    T('从朱点起笔，沿淡墨慢慢写。可随时返回。', 'Start at the red dot and follow the ink. Leave at any time.') +
    '</p><div id="traceWrap"><svg id="trace" viewBox="0 0 240 240" aria-label="山"><path d="M0 120H240M120 0V240M0 0L240 240M0 240L240 0" stroke="#c399696b" stroke-dasharray="4 6" stroke-width="1"/>' +
    shan
      .map((a, i) => '<path id="stroke' + i + '" d="' + a.path + '" stroke-width="15" stroke-linejoin="round"/>')
      .join('') +
    '<path id="wetInk" stroke="#123838" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><circle id="dot" r="7" fill="#c34127" stroke="#fff6e6" stroke-width="2"/></svg></div><p id="brushText" class="center"></p><div class="actionrow">' +
    act('brushAgain', T('重写', 'Reset'), 'redo') +
    alt('brushHear', T('听一听', 'Listen'), 'sound') +
    btn('brushClose', T('收笔', 'Done')) +
    '</div>'
  )
}

function brushDraw() {
  const pad = $('trace')
  if (!pad) {
    return
  }
  for (let i = 0; i < 3; i++) {
    $('stroke' + i).setAttribute('stroke', i < brushStep ? '#163a39' : i === brushStep ? '#acb0a1' : '#d3c8ad77')
  }
  const st = shan[brushStep]
  $('dot').style.display = st ? '' : 'none'
  $('wetInk').setAttribute('d', '')
  if (st) {
    $('dot').setAttribute('cx', st.points[0][0])
    $('dot').setAttribute('cy', st.points[0][1])
    $('brushText').textContent = brushStep + 1 + ' / 3 · ' + T(st.cn, st.us)
  } else {
    $('brushText').textContent = T('三笔成山。好！', 'Three strokes make a mountain.')
  }
}

function brushBind() {
  const pad = $('trace')
  brushing = null
  brushStep = 0
  brushDraw()
  const pos = (e) => {
    let r = pad.getBoundingClientRect()
    return [(240 * (e.clientX - r.left)) / r.width, (240 * (e.clientY - r.top)) / r.height]
  }
  const close = (a, b, tol = 26) => Math.hypot(a[0] - b[0], a[1] - b[1]) < tol
  pad.addEventListener('pointerdown', (e) => {
    e.preventDefault()
    if (brushing || brushStep > 2) {
      return
    }
    let start = shan[brushStep].points[0],
      p = pos(e)
    if (close(p, start, 31)) {
      pad.setPointerCapture(e.pointerId)
      brushing = {
        id: e.pointerId,
        cursor: 1,
        q: start,
        trail: 'M' + start.join(' '),
        completed: 'M' + start.join(' '),
      }
      $('dot').setAttribute('cx', shan[brushStep].points[1][0])
      $('dot').setAttribute('cy', shan[brushStep].points[1][1])
      sounds.play('paper', 0.24)
    } else {
      $('brushText').textContent = T('从朱点开始', 'Begin at the red dot.')
    }
  })
  function ink(e) {
    if (!brushing || brushing.id !== e.pointerId) {
      return
    }
    let a = brushing,
      s = shan[brushStep].points,
      i = a.cursor
    if (i >= s.length) {
      return
    }
    let [x, y] = pos(e),
      [x1, y1] = s[i - 1],
      [x2, y2] = s[i],
      dx = x2 - x1,
      dy = y2 - y1
    const u = clamp(((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy), 0, 1),
      q = [x1 + u * dx, y1 + u * dy]
    if (close(q, [x, y], 39)) {
      $('wetInk').setAttribute('d', a.completed + ' L' + q.join(' '))
      if (close(s[i], [x, y])) {
        a.completed += ' L' + s[i].join(' ')
        a.cursor++
        $('wetInk').setAttribute('d', a.completed)
        if (s[a.cursor]) {
          $('dot').setAttribute('cx', s[a.cursor][0])
          $('dot').setAttribute('cy', s[a.cursor][1])
        }
      }
    }
  }
  pad.addEventListener('pointermove', ink)
  pad.addEventListener('pointerup', (e) => {
    if (!brushing || brushing.id !== e.pointerId) {
      return
    }
    ink(e)
    const correct = brushing.cursor === shan[brushStep].points.length
    brushing = null
    if (correct) {
      brushStep++
      pulse()
      sounds.play('drop')
      if (3 === brushStep) {
        sounds.speak('山')
        profile.brush = !0
        storeProgress()
        sounds.play('seal', 0.27)
      }
    }
    brushDraw()
    correct || ($('brushText').textContent = T('再试一次，写到下一个朱点', 'Try again. Reach the next red dot.'))
  })
  pad.addEventListener('pointercancel', () => {
    brushing = null
    brushDraw()
  })
}

