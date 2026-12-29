import { board, nearest, count } from './logic.js'
import { draw, build, economy } from './stage.js'
const $ = (id) => document.getElementById(id),
  key = 'prismrelay.stars.v1'
let running = !0,
  safe = {},
  frozen = !1
let store,
  audio,
  friend,
  started = !1
let progress = [],
  best = 0,
  clock = 0,
  elapsed = 0,
  beat = 0,
  last = performance.now(),
  aiStep = 1
let pending,
  cursor = -1,
  cue = -1,
  slow = 0
try {
  store = localStorage
  const record = JSON.parse(store?.getItem(key) || '{}')
  Array.isArray(record.stars) &&
    (progress = record.stars.slice(0, count).map((n) => ([1, 2, 3].includes(n) ? n : 0)))
  best = Number(record.best) || 0
} catch {}
function unlocked() {
  for (let i = 0; i < count; i++) {
    if (!progress[i]) {
      return i
    }
  }
  return count - 1
}
function fresh(i) {
  const b = board(i)
  b.base = b.par
  return b
}
let s = fresh(unlocked())
function phase() {
  return s.solutions.includes(s.mask) ? 'win' : s.moves >= s.limit ? 'fail' : 'move'
}
const live = () => running && !document.hidden && !frozen
const won = () => 'win' === phase()
function soundInit() {
  try {
    audio || (audio = new AudioContext())
    ;(live() ? audio.resume() : audio.suspend()).catch(() => {})
  } catch {}
}
function chime(bad) {
  if (!audio || !live()) {
    return
  }
  const notes = bad
    ? [260, 170]
    : won()
      ? [523, 659, 784, 1046]
      : [293 * 2 ** ([0, 2, 4, 7, 9, 12][s.moves % 6] / 12)]
  notes.forEach((f, i) => {
    const o = audio.createOscillator(),
      g = audio.createGain(),
      t = audio.currentTime + 0.09 * i
    o.type = bad ? 'triangle' : 'sine'
    o.frequency.value = f
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.145, t + 0.008)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32)
    o.connect(g)
    g.connect(audio.destination)
    o.start(t)
    o.stop(t + 0.34)
  })
}
function score() {
  return won() ? Math.max(1, 100 * s.base - 30 * (s.moves - s.par) - 50 * s.tips) : 0
}
function stars() {
  return s.partial || s.tips ? 1 : s.moves === s.par ? 3 : 2
}
function state(type = 'state') {
  phase()
  beat = 0
}
function begin() {
  if (!started) {
    started = !0
    ;(s.index, progress[s.index])
    s.auth
  }
}
function finish() {
  const value = score()
  s.auth
  if (won()) {
    if (!s.partial) {
      try {
        3 === stars() && s.n
        3 === stars() && s.index
      } catch {}
    }
    best = Math.max(best, value)
    progress[s.index] = Math.max(stars(), progress[s.index] || 0)
    try {
      store?.setItem(
        key,
        JSON.stringify({
          stars: progress,
          best,
        }),
      )
    } catch {}
    stars()
  }
  started = !1
  friend = null
  state()
}
function reset(i, reason = 'restart') {
  s = fresh(i)
  started = !1
  cue = cursor = -1
  elapsed = 0
  aiStep = 1
  render()
  state()
}
function update() {
  const mode = phase(),
    stop = 'move' !== mode
  document.body.className = mode
  $('num').textContent = s.index + 1 + ' / ' + count
  $('steps').textContent = s.limit - s.moves + ' 步'
  $('prev').disabled = !s.index
  $('next').disabled = s.index >= unlocked()
  $('tip').disabled = stop
  $('rank').hidden = !0
  $('action').textContent = won() ? (s.index === count - 1 ? '回首关' : '下一关') : '重试'
  $('msg').textContent = won()
    ? '★'.repeat(stars()) + '  ' + (s.index === count - 1 ? '全阵贯通' : '点亮！') + '  ' + score() + ' 分'
    : stop
      ? '步数用完 · 还有光束未归位'
      : cue >= 0
        ? '点亮圈处交换两束光'
        : nearest(s).steps > s.limit - s.moves
          ? '余步不足 · 可重试'
          : '点 ⇄ 交换光路 · 对齐底部图形'
  $('friend').textContent = friend
    ? '好友 ' + String(friend.label).slice(0, 6) + ' · ' + friend.value + ' 分'
    : progress[s.index]
      ? '本关最佳 ' + '★'.repeat(progress[s.index])
      : ''
  document.querySelectorAll('.switch').forEach((el, i) => {
    el.classList.toggle('cue', !stop && i === (cue >= 0 ? cue : s.moves || s.index ? -1 : 0))
    el.classList.toggle('selected', cursor === i)
  })
}
function render() {
  build(s, safe)
  update()
  draw(clock, elapsed, phase())
}
function flip(i) {
  if ('move' !== phase() || !s.gates[i]) {
    return
  }
  begin()
  s.mask ^= 1 << i
  s.moves++
  cue = -1
  'move' !== phase() && finish()
  chime('fail' === phase())
  render()
  state()
  const el = document.querySelector('[data-gate="' + i + '"]')
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
    el.animate(
      [
        {
          boxShadow: '0 0 0 2px #fff',
        },
        {
          boxShadow: '0 0 0 22px transparent',
        },
      ],
      320,
    )
    won() &&
      document.querySelectorAll('.lit').forEach((n) =>
        n.animate(
          [
            {
              boxShadow: '0 0 18px 4px #ffefa6',
            },
            {
              boxShadow: 'none',
            },
          ],
          670,
        ),
      )
  }
}
function press(el) {
  if (live() && el && !el.disabled) {
    soundInit()
    if (null != el.dataset.gate) {
      return flip(+el.dataset.gate)
    }
    'action' === el.id && reset(won() ? (s.index + 1) % count : s.index)
    'prev' === el.id && s.index && reset(s.index - 1, 'exit')
    'next' === el.id && s.index < unlocked() && reset(s.index + 1, 'exit')
    ;(el.id, 0) && void 0
    if ('tip' === el.id && 'move' === phase()) {
      if (cue >= 0) {
        return
      }
      if (nearest(s).steps > s.limit - s.moves) {
        $('msg').textContent = '已无解，重试再来'
        return
      }
      begin()
      s.tips++
      cue = nearest(s).id
      update()
    }
  }
}
document.addEventListener('pointerdown', () => {
  live() && !audio && soundInit()
})
document.addEventListener('click', (e) => {
  cursor = -1
  press(e.target.closest('button'))
})
addEventListener('keydown', (e) => {
  if (!live() || e.repeat) {
    return
  }
  const k = e.key
  if (k.startsWith('Arrow')) {
    const n = s.gates.length
    cursor = cursor < 0 ? 0 : (cursor + n + (['ArrowDown', 'ArrowRight'].includes(k) ? 1 : -1)) % n
    update()
  } else if ('Enter' === k || ' ' === k) {
    if (cursor < 0 && 'BUTTON' === document.activeElement.tagName) {
      return
    }
    press('move' === phase() ? document.querySelectorAll('.switch')[Math.max(0, cursor)] : $('action'))
  } else if ('r' === k || 'R' === k) {
    reset(s.index)
  } else {
    if ('h' !== k && 'H' !== k) {
      return
    }
    press($('tip'))
  }
  e.preventDefault()
})
function pause() {
  last = performance.now()
  pending = null
  audio && soundInit()
  state()
}
document.addEventListener('visibilitychange', pause)
document.addEventListener('freeze', () => {
  frozen = !0
  pause()
})
document.addEventListener('resume', () => {
  frozen = !1
  pause()
})
addEventListener('blur', () => {
  running = !1
  pause()
})
addEventListener('focus', () => {
  running = !0
  pause()
})
addEventListener('pagehide', () => {})
addEventListener('contextmenu', (e) => e.preventDefault())
addEventListener('resize', function resize() {
  render()
})
render()
state('ready')
requestAnimationFrame(function loop(now) {
  const dt = Math.max(0, (now - last) / 1000)
  last = now
  if (live()) {
    clock += Math.min(dt, 0.1)
    beat += dt
    elapsed += dt
    if (dt > 0.045 && 12 === ++slow) {
      economy()
      render()
    }
    if (pending) {
      const { x, y, expires } = pending
      pending = null
      now < expires && press(document.elementFromPoint(x, y)?.closest('button'))
    }
    draw(clock, elapsed, phase())
    beat > 0.42 && state()
  }
  requestAnimationFrame(loop)
})

