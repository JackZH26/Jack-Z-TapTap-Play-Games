import { tr } from './locale.js'

const ink = '#10373b',
  gold = '#ffd45d',
  red = '#da3924'

export function sign(canvas) {
  const g = canvas.getContext('2d')
  function plate(x, y, w, h, c, r = 0.17) {
    g.beginPath()
    g.roundRect(x - w / 2, y - h / 2, w, h, r)
    g.fillStyle = c
    g.fill()
  }
  function text(str, x, y, size, c = '#fff1c9') {
    g.fillStyle = c
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = '900 ' + 100 * size + 'px system-ui, sans-serif'
    g.save()
    g.translate(x, y)
    g.scale(0.01, 0.01)
    g.fillText(
      str,
      0,
      0,
      4 === y
        ? 545
        : 1.33 === y
          ? 459
          : 3.08 === y
            ? 492
            : 3.85 === y
              ? 520
              : 2.86 === y
                ? 600
                : y < 0
                  ? 374
                  : 750,
    )
    g.restore()
  }
  function poly(c, ...p) {
    g.beginPath()
    for (let i = 0; i < p.length; i += 2) {
      g.lineTo(p[i], p[i + 1])
    }
    g.closePath()
    g.fillStyle = c
    g.fill()
  }
  function star(x, y, r, c) {
    g.save()
    g.translate(x, y)
    poly(
      c,
      0,
      -r,
      0.31 * r,
      0.31 * -r,
      r,
      0,
      0.31 * r,
      0.31 * r,
      0,
      r,
      0.31 * -r,
      0.31 * r,
      -r,
      0,
      0.31 * -r,
      0.31 * -r,
    )
    g.restore()
  }
  function pointer(x, y, c, d) {
    poly(c, x - 0.22, y, x + 0.22, y, x, y + 0.22 * d)
  }
  return function (s, { best, friend, now, over, demo, started, delay }) {
    const k = canvas.width / 10
    g.setTransform(k, 0, 0, k, 5 * k, 5.5 * k)
    g.clearRect(-5, -5.5, 10, 11)
    const t = s.t / s.duration,
      pulse = Math.sin(6 * now),
      warn = s.heat > 0.1 && Math.abs(s.x - s.centre) > 0.46
    plate(0, -4.87, 8.8, 0.096, ink)
    plate(0, -4.83, 6.3, 1.14, '#562c1a')
    plate(0, -4.88, 6.26, 1.12, gold)
    plate(0, -4.88, 6.17, 1.02, ink)
    text('◆ ' + String(s.n).padStart(2, '0') + ' / 18', -1.65, -4.9, 0.405, gold)
    plate(-0.18, -4.86, 0.03, 0.65, '#65847b')
    text(String(s.score).padStart(4, '0'), 1.36, -4.92, 0.69)
    if (s.event && !over) {
      const u = 1.65 * (s.event.slot - 2) - s.x
      const x = s.x + Math.cos(s.angle) * u - 0.45 * Math.sin(s.angle),
        y = -0.978 * (u * Math.sin(s.angle) + 0.45 * Math.cos(s.angle))
      if (s.event.mass) {
        const a = s.angle,
          dist = s.lift * (1 - 0.43 * Math.max(0, Math.sin(a) * u))
        const h = 0.97 + 0.24 * s.event.mass
        const hookX = x - Math.sin(a) * (h + dist),
          hookY = y - 0.978 * Math.cos(a) * (h + dist)
        if (dist > 0.09) {
          for (let i = 0.24; i < dist - 0.14; i += 0.28) {
            plate(x - i * Math.sin(a), y - i * Math.cos(a), 0.062, 0.159, ink)
          }
          const top = Math.abs(hookX) < 3.2 ? -4.29 : -4.88
          plate(hookX, (top + hookY) / 2, 0.046, Math.abs(hookY - top), '#3a322898')
          plate(hookX, hookY - 0.09, 0.18, 0.27, ink, 0.065)
          plate(hookX, hookY - 0.11, 0.19, 0.08, gold)
        }
        dist > 0.63 && pointer(x, y - 0.43 + 0.074 * pulse, ink, 1)
      } else {
        const yy = y - 2.28 + 0.08 * pulse
        for (const d of [-1, 1]) {
          plate(x + 0.83 * d, yy + 0.92, 0.063, 1.68, red)
        }
        plate(x, yy, 1.27, 0.52, ink)
        text(tr('lift'), x, yy, 0.39, gold)
      }
    }
    if (over) {
      if (delay > 0.42) {
        plate(0, 2.8, 6.81, 4.26, '#341b14b0')
        plate(0, 2.68, 6.77, 4.16, '#fff1c9')
        for (const d of [-1, 1]) {
          star(2.59 * d, 1.35, 0.236, 'win' === over ? '#c38b38' : red)
          for (let i = 0; i < 11; i++) {
            plate(d * (0.22 + 0.262 * i), 2.5, 0.135, 0.025, '#b99369')
          }
        }
        text(tr(over), 0, 1.33, 0.68, 'win' === over ? ink : red)
        text(s.n + tr('bagsUnit') + s.score + tr('points'), 0, 2.13, 0.44, ink)
        text('win' === over ? tr('best') + best : tr('center'), 0, 2.86, 0.37, ink)
        plate(0, 3.89, 5.55, 1.08, ink, 0.54)
        text(tr('retry'), 0, 3.85, 0.55, gold)
      }
    } else {
      const x = s.centre
      poly(ink, x - 0.26, 0.02, x + 0.26, 0.02, x, 0.46)
      pointer(x, 0.08, 'white', 1)
      plate(x, 0.98, 0.09, 1.21, ink)
      plate(x, 0.98, 0.038, 1.21, 'white')
      plate(0, 2.15, 8.45, 0.71, '#102e34', 0.355)
      for (let i = -3; i <= 3; i++) {
        plate(i, 2.15, 0.043, 0.19, '#5d7671')
      }
      for (const d of [-1, 1]) {
        const a = (3.62 + 0.086 * pulse) * d
        poly(
          '#fff1c9',
          a + 0.33 * d,
          2.15,
          a,
          1.94,
          a,
          2.08,
          a - 0.28 * d,
          2.08,
          a - 0.28 * d,
          2.22,
          a,
          2.22,
          a,
          2.36,
        )
      }
      plate(s.x, 2.15, 0.43, 0.61, '#ff8b37')
      plate(s.x, 2.15, 0.21, 0.49, '#fff1c9')
      if (s.event) {
        const x = s.target
        g.beginPath()
        g.arc(x, 2.15, 0.396, -Math.PI / 2, Math.PI * (2 * t - 0.5))
        g.lineWidth = 0.09
        g.strokeStyle = gold
        g.stroke()
        star(x, 2.15, 0.39, ink)
        star(x, 2.15, 0.323 + 0.047 * pulse, gold)
      }
      demo && plate(s.x, 2.91, 0.49, 0.49, '#fff', 0.25)
      if (warn && (s.n || s.t < 1.75)) {
        plate(0, 3.1, 5.4, 0.68, red)
        text((s.x > s.centre ? '◀ ' : '') + tr('back') + (s.x < s.centre ? ' ▶' : ''), 0, 3.08, 0.41)
        plate(2.41 * (s.heat - 1), 3.38, 4.82 * s.heat, 0.08, gold)
      } else if (s.n && s.t < 0.64) {
        const y = 3.24 - 0.6 * s.t
        plate(0, y, 4.1, 0.68, ink)
        text((s.chain ? tr('combo') + s.chain : tr('caught')) + '   +' + s.gain, 0, y, 0.405, gold)
        if (s.chain) {
          for (let i = 0; i < 12; i++) {
            const a = (i * Math.PI) / 6
            star(
              s.x + Math.cos(a) * (0.8 + 2 * s.t),
              0.84 + Math.sin(a) * (0.8 + s.t) * 0.76,
              0.176 * (1 - s.t / 0.65),
              gold,
            )
          }
        }
      }
      const hint =
        warn && (s.n || s.t < 1.75)
          ? tr('balance')
          : started || demo
            ? 18 === s.n
              ? tr('steady')
              : s.event.mass
                ? tr('incoming')
                : tr('unload')
            : tr('drag')
      plate(0, 4.01, 5.81, 0.87, ink, 0.435)
      text(hint, 0, 4, 0.444)
      text(friend ? tr('friend') + friend.value : tr('best') + best, 0, 4.9, 0.35)
    }
  }
}
