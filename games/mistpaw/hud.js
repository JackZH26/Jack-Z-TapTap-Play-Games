import { tr } from './locale.js'

export function panel(canvas) {
  canvas.width = 800
  canvas.height = 1200
  const c = canvas.getContext('2d'),
    ink = '#152f40',
    amber = '#ffc452'
  function pill(x, y, w, h, r, color) {
    c.fillStyle = color
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fill()
  }
  function print(str, x, y, size, color = '#fff3cf') {
    c.fillStyle = color
    c.font = '900 ' + size + 'px system-ui,sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(str, x, y, 652 === x ? 154 : 189 === x ? 260 : 464)
  }
  return (s, time, best, friend, ai) => {
    c.clearRect(0, 0, 800, 1200)
    for (let i = 0; i < 12; i++) {
      const y = (137 * i + time * (36 + 2 * i)) % 1200
      const x = (i % 2 ? 756 : 44) + 25 * Math.sin(0.016 * y + i)
      c.save()
      c.translate(x, y)
      c.rotate(i + 0.018 * y)
      c.fillStyle = s.stage >= 6 ? '#b6fff5' : i % 3 ? '#ffb038' : '#ff7433'
      c.globalAlpha = 0.78
      c.beginPath()
      c.moveTo(0, -13)
      c.lineTo(4, -3)
      c.lineTo(10, -7)
      c.lineTo(6, 3)
      c.lineTo(11, 6)
      c.lineTo(0, 8)
      c.lineTo(-10, 5)
      c.lineTo(-7, 2)
      c.lineTo(-9, -8)
      c.lineTo(-4, -3)
      c.fill()
      c.restore()
    }
    pill(42, 10, 716, 94, 38, ink)
    print(
      tr('bridge', {
        n: s.stage + 1,
      }),
      189,
      56,
      41,
    )
    print(String(s.score).padStart(4, '0'), 435, 56, 55, amber)
    pill(566, 22, 172, 70, 29, s.bells ? amber : '#839393')
    print(
      tr('bell', {
        n: s.bells,
      }),
      652,
      57,
      38,
      ink,
    )
    const n = s.path.length,
      done = s.row === n
    const text = s.lost
      ? tr('miss')
      : done
        ? 7 === s.stage
          ? tr('peak')
          : tr('clear', {
              n: s.used || (s.base && 0 === s.stage) ? 100 : 250,
            })
        : s.show
          ? s.row
            ? tr('look')
            : tr('memorize')
          : tr('step', {
              n: s.row + 1,
              max: n,
            })
    pill(145, 991, 510, 74, 32, s.lost ? '#af3026' : ink)
    print(text, 400, 1026, 41)
    if (s.lost || s.won) {
      if (s.wait > 0.47) {
        pill(116, 430, 568, 292, 49, ink)
        print(s.won ? tr('win') : tr('lose'), 400, 505, 64, s.won ? amber : '#ffa478')
        print(
          tr('score', {
            n: s.score,
            best,
          }),
          400,
          583,
          41,
        )
        pill(207, 635, 386, 114, 52, amber)
        print(tr('retry'), 400, 689, 50, ink)
      }
    } else if (!done) {
      for (let i = 0; i < 3; i++) {
        let x = 195 + 205 * i,
          hot = s.show && s.path[s.row] === i
        pill(x - 93, 1084, 186, 107, 32, ink)
        pill(x - 89, 1082, 178, 96, 29, hot ? amber : '#fff3cf')
        print(['↖', '↑', '↗'][i], x, 1126, 66, ink)
        if (ai && hot && s.idle > 0.72) {
          c.fillStyle = 'white'
          c.shadowColor = ink
          c.shadowBlur = 10
          c.beginPath()
          c.arc(x + 18, 1149 - 42 * Math.min(1, s.idle - 0.72), 25, 0, 7)
          c.fill()
          c.shadowBlur = 0
        }
      }
    }
    if (s.won && s.wait < 3) {
      for (let i = 0; i < 40; i++) {
        const x = (117 * i + 80 * Math.sin(time + i) + 800) % 800,
          y = (390 * s.wait + 71 * i) % 1150
        y < 144 ||
          y > 950 ||
          (x > 99 && x < 704 && y > 390 && y < 780) ||
          pill(x, y, 9, 14, 4, i % 2 ? '#fff3cf' : amber)
      }
    }
    if (friend && !s.lost && !s.won) {
      pill(160, 111, 480, 55, 27, ink)
      print(
        tr('friend', {
          name: Array.from(friend.label || '')
            .slice(0, 5)
            .join(''),
          n: friend.value,
        }),
        400,
        138,
        31,
      )
    }
  }
}
