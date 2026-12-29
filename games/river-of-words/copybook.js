'use strict'

const Copybook = (() => {
  let items = [],
    pos = 0,
    pointer = null,
    strokes = [],
    shown = !0
  function open(v) {
    const first = 50 * (v - 1)
    items = Array.from(
      {
        length: 50,
      },
      (_, j) => [LEAVES.text[first + j], leafChar[first + j], ''],
    )
    for (const n of COURSE.books[v - 1].list) {
      'e' === n.k && items.push(...EXTRA_WORDS.slice(5 * n.id, 5 * n.id + 5))
    }
    reset(0)
    openModal('tracing')
  }
  function reset(n) {
    pos = (items.length + n) % items.length
    pointer = null
    strokes = []
    shown = !0
  }
  function ink() {
    const c = $('brushPad'),
      ctx = c.getContext('2d')
    ctx.clearRect(0, 0, 500, 500)
    ctx.lineWidth = 15
    ctx.lineJoin = ctx.lineCap = 'round'
    ctx.strokeStyle = '#183e39'
    for (const a of strokes) {
      ctx.beginPath()
      ctx.moveTo(...a[0])
      for (const p of a) {
        ctx.lineTo(...p)
      }
      1 === a.length && ctx.lineTo(a[0][0] + 0.2, a[0][1] + 0.2)
      ctx.stroke()
    }
  }
  return {
    handle: function handle(key, i) {
      if ('copyBack' !== key) {
        if ('copyOpen' !== key) {
          if ('copyUndo' !== key) {
            if ('copyClear' !== key) {
              if ('copyHide' === key) {
                shown = !shown
                shown || (strokes = [])
              } else {
                reset('copyGo' === key ? +i : pos + ('copyNext' === key ? 1 : -1))
              }
              showSheet()
            } else {
              strokes = []
              pointer = null
              ink()
            }
          } else {
            strokes.pop()
            pointer = null
            ink()
          }
        } else {
          open(+i)
        }
      } else {
        strokes = []
        openModal('roadShelf')
      }
    },
    draw: function draw(el) {
      pointer = null
      el.className = 'copyDesk'
      el.dataset.page = 'tracing'
      const [c, py, word] = items[pos]
      el.innerHTML =
        '<div class="block">' +
        bar(T('田字格 · 自由练笔', 'Tracing practice'), 'copyBack') +
        `<div class="copyArea"><div class="writingGrid"><b>${shown ? c : ''}</b><canvas id="brushPad" width="500" height="500" aria-label="${c}"></canvas></div>\n    <div class="copySide"><div class="copyWord">${c}　${py} ${word ? ' · ' + word : ''}</div>\n    <div class="leafPair">${act('copyUndo', T('退一笔', 'Undo'), 'undo')}${act('copyClear', T('重写', 'Clear'), 'redo')}</div>\n    ${alt('copyHide', shown ? T('收起范字，试着默写', 'Hide guide') : T('对照范字', 'Show guide'))}\n    <div class="leafPair">${alt('copyPrev', T('上一个', 'Previous'))}${btn('copyNext', T('下一个', 'Next'))}</div>\n    <p class="sub">${T('自由临写，不判笔顺。换字清空笔迹。', 'Trace freely. No scoring. Ink clears on change.')}</p>\n    </div></div><div class="copyKeys">${items.map(([s], i) => act('copyGo-' + i, s, '', i === pos ? 'inked' : '')).join('')}</div></div>`
      const pad = $('brushPad')
      const add = (e) => {
        const r = pad.getBoundingClientRect()
        strokes.at(-1).push([(500 * (e.clientX - r.left)) / r.width, (500 * (e.clientY - r.top)) / r.height])
        ink()
      }
      pad.onpointerdown = (e) => {
        if (null === pointer && 0 === e.button) {
          pointer = e.pointerId
          pad.setPointerCapture(pointer)
          strokes.push([])
          add(e)
          e.preventDefault()
        }
      }
      pad.onpointermove = (e) => {
        pointer === e.pointerId && add(e)
      }
      pad.onlostpointercapture =
        pad.onpointercancel =
        pad.onpointerup =
          (e) => {
            pointer === e.pointerId && (pointer = null)
          }
      ink()
      el.scrollTop = 0
      keysOn && focusModal(0)
    },
  }
})()
