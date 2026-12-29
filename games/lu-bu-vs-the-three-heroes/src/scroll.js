import lu from '../assets/bust0.webp'
import liu from '../assets/bust1.webp'
import guan from '../assets/bust2.webp'
import zhang from '../assets/bust3.webp'
import { names, clamp, cfg } from './sim.js'
const images = [lu, liu, guan, zhang],
  mark = ['奉先', '玄德', '云长', '翼德']
const $ = (id) => document.getElementById(id)
const major = new Set([3, 8, 11, 13])
// Render a reusable irregular dry-brush mask with split bristles and ink drops.
function brush() {
  const canvas = document.createElement('canvas')
  canvas.width = 1100
  canvas.height = 550
  const c = canvas.getContext('2d')
  let state = 101
  const r = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
  c.translate(0, 34)
  c.rotate(-0.043)
  for (let j = 0; j < 320; j++) {
    const t = (j - 160) / 160,
      y = 278 + 176 * t
    const start = 27 + r() ** 3 * 85,
      end = 960 - 161 * Math.abs(t) + r() ** 2 * 107
    c.strokeStyle = 'rgba(255,255,255,' + (0.44 + r() * 0.51) + ')'
    c.lineWidth = r() * 7 + 2
    c.beginPath()
    c.moveTo(start, y + r() * 14)
    c.bezierCurveTo(183, y + 17 * t, 431, y - 46 * t, end, y - 82 * t + r() * 18)
    c.stroke()
  }
  for (let j = 0; j < 513; j++) {
    const x = 64 + r() * 940,
      y = 120 + r() * 281 + Math.sin(j * 12) * 68
    c.beginPath()
    c.arc(x, y, 1 + r() ** 6 * 15, 0, 6.284)
    c.fill()
  }
  document.documentElement.style.setProperty('--brushmark', 'url(' + canvas.toDataURL() + ')')
}
export function scroll(app, profile) {
  brush()
  const cut = $('cut'),
    wash = $('wash'),
    stroke = $('clash'),
    el = $('face')
  images.forEach((src) => {
    const i = new Image()
    i.src = src
  })
  $('portrait').innerHTML = '<img alt="" src="' + lu + '">'
  let cine = null,
    enemy = -9,
    hero = -9,
    blow = 0,
    power = 1
  function clear() {
    document.body.classList.remove('filmic', 'portrait-in')
    cine = null
    enemy = -9
    hero = -9
    blow = 0
    cut.hidden = true
    app.rig.shot = null
    wash.style.opacity = stroke.style.opacity = '0'
  }
  function event(kind, a, s, g) {
    if (kind === 'counter' || kind === 'breach' || (kind === 'hit' && s >= 32)) {
      blow = 0.294
      power = kind === 'counter' ? 1.18 : 0.67
      stroke.style.setProperty('--angle', (kind === 'counter' ? -13 : 17) + 'deg')
    }
    if (kind !== 'skill' && kind !== 'warn') return
    if (profile.subtle || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const k = s.index,
      foe = a.id > 0,
      strong = major.has(k),
      now = g.time
    // Keep the player's strike readable until recovery. Enemy ground marks,
    // sound and the parry prompt continue through this camera-only guard.
    if (foe && g.p.move?.k === 3) return
    if (!strong && ((!foe && (k === 4 || k === 15)) || now - (foe ? enemy : hero) < (foe ? 4.35 : 0.74)))
      return
    if (cine && cine.strong && now - cine.start < 0.45 && k !== 3) return
    if (foe && !strong && now - hero < 1.56) return
    if (foe) enemy = now
    else hero = now
    const duration = foe ? Math.min(s.wind - 0.27, strong ? 0.74 : 0.61) : strong ? 0.84 : 0.59
    cine = { start: now, duration, id: a.id, strong, k, foe }
    if (strong || !foe) app.rig.shot = { ...cine, duration: foe ? duration : strong ? 0.494 : 0.265 }
    document.body.classList.toggle('portrait-in', foe)
    el.src = images[a.id]
    $('artname').textContent = s.name
    $('artist').textContent = names[a.id]
    $('signature').textContent = mark[a.id]
    cut.className = (foe ? 'enemy ' : '') + (strong ? 'grand' : 'fleeting')
    cut.style.setProperty('--glaze', ['#b92b17', '#4366a0', '#207357', '#b75829'][a.id])
    cut.hidden = false
  }
  function frame(g, d, play) {
    if (!play) {
      clear()
      return
    }
    document.body.classList.toggle('filmic', app.rig.close != null)
    blow = Math.max(0, blow - d)
    const light = blow / 0.294
    stroke.style.opacity = light * light * power
    stroke.style.transform = 'rotate(var(--angle)) scaleX(' + (1.33 - 0.57 * light) + ')'
    if (!cine) return
    const t = (g.time - cine.start) / cine.duration
    const { id, strong, foe } = cine
    if (t >= 1 || t < 0 || !g.units[id].hp || (foe && g.units[id].move?.k !== cine.k)) {
      document.body.classList.remove('portrait-in')
      cine = null
      cut.hidden = true
      wash.style.opacity = 0
      app.rig.shot = null
      return
    }
    const enter = 1 - (1 - clamp(t * 5)) ** 3,
      out = clamp((t - 0.71) / 0.29) ** 2
    const alpha = enter * (1 - out)
    cut.style.opacity = alpha
    cut.style.setProperty('--pose', (0.958 + t * 0.096).toFixed(3))
    cut.style.setProperty('--sweep', clamp(t * 5.2) * 100 + '%')
    cut.style.transform =
      'translateX(' + ((foe ? 1 : -1) * (56 * (1 - enter) + out * 10) - t * (foe ? 2 : -2)) + '%)'
    wash.style.opacity = alpha * (strong ? 0.88 : 0.29)
  }
  return { event, frame, clear }
}
