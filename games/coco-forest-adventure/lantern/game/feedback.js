import * as T from 'three'
import { world, V } from '../../grove/common.js'
import { blink } from '../slice/forms.js'
import { nearTent, tent } from './map.js'
import { dist, vitality } from './sim.js'

// Ribbon sweeps the same angle as the folded parasol. Sample the full arc even on a slow GPU.
export function blade() {
  const n = 32,
    geo = new T.BufferGeometry(),
    positions = new Float32Array((n + 1) * 9),
    colors = [],
    indices = []
  for (let i = 0; i <= n; i++) {
    const u = i / n,
      j = 3 * i
    colors.push(0.04, 0.17, 0, 0.54, 1, 0.008, 1, 1, 0.46)
    if (i < n) for (const k of [j, j + 1]) indices.push(k, k + 1, k + 3, k + 1, k + 4, k + 3)
  }
  geo.setAttribute('position', new T.BufferAttribute(positions, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setIndex(indices)
  const mat = new T.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
  })
  mat.forceSinglePass = true
  const edge = new T.Mesh(geo, mat)
  edge.name = 'Lime crescent'
  edge.frustumCulled = false
  world.add(edge)
  return function sweep(s, hero) {
    const a = s.attack,
      t = a ? s.time - a.at : 0
    edge.visible = !!a && t > a.contact * 0.61 && t < a.contact + 0.23
    if (!edge.visible) return
    edge.position.copy(hero.position)
    edge.rotation.y = hero.rotation.y
    const head = T.MathUtils.smoothstep(t / a.contact, 0.6, 1.3)
    const drain = T.MathUtils.smoothstep(t - a.contact, 0.022, 0.23)
    mat.opacity = (1 - drain) * 0.97
    const tail = Math.max(head - 0.85, drain * head)
    for (let i = 0; i <= n; i++) {
      const u = i / n,
        f = tail + (head - tail) * u,
        angle = -1.34 + f * 2.51
      const width = 0.37 * Math.sin(Math.PI * u) ** 0.67
      for (let j = 0; j < 3; j++) {
        const len = 1.36 - 0.19 * f - width * [1, 0.32, 0][j]
        geo.attributes.position.setXYZ(
          i * 3 + j,
          Math.sin(angle) * len,
          0.88 - 0.54 * f + 0.02 * j,
          0.086 + Math.cos(angle) * len,
        )
      }
    }
    geo.attributes.position.needsUpdate = true
  }
}
export function dogPose(d, legs) {
  let prone = 0
  return (dog, t, dt, now) => {
    const rest = dog.idle === 'lie' && !dog.alert && !dog.moving
    const sniff = dog.idle === 'sniff',
      look = dog.idle === 'look'
    prone += ((rest ? 1 : 0) - prone) * (1 - Math.exp(-dt * (rest ? 4.6 : 15)))
    const bark = now - (dog.barked ?? -10),
      puff = bark < 0.43 && bark >= 0 ? Math.max(0, Math.sin(bark * 25.8)) : 0
    d.b.position.y = 0.458 - 0.244 * prone + 0.009 * Math.sin(t * (rest ? 2.2 : 4))
    d.b.rotation.x = 0.092 * prone - 0.08 * puff
    for (const [obj, z] of legs) {
      const fore = obj.name.startsWith('Fore')
      obj.position.z += prone * (fore ? 0.366 : 0.117)
      obj.rotation.x = -prone * (fore ? 0.97 : 0.43)
      obj.scale.y = 1 - prone * (fore ? 0.17 : 0.54)
    }
    d.head.rotation.set(
      0.01 + 0.18 * prone + (sniff ? 0.24 + 0.1 * Math.sin(t * 11) : 0) - 0.29 * puff,
      look ? 0.68 * Math.sin(t * 2.4) : 0.084 * Math.sin(t * 2),
      look ? 0.22 * Math.sin(t * 2) : 0.045 * prone,
    )
    d.neck.rotation.x = -0.12 + 0.51 * prone + (sniff ? 0.55 : 0) - (dog.alert ? 0.18 : 0)
    d.ears.forEach(
      (ear, i) =>
        (ear.rotation.z = (i ? 1 : -1) * (dog.alert ? 0.16 : -0.16 - 0.39 * prone + 0.075 * Math.sin(t * 3))),
    )
    d.tail.rotation.y =
      (dog.alert ? 0.08 : prone > 0.6 ? 0.06 : dog.moving ? 0.51 : 0.26) * Math.sin(t * (dog.moving ? 12 : 5))
    d.mouth.rotation.x = 0.057 + puff * 0.67
    blink(d.eyes, Math.max(prone, Math.max(0, Math.sin(t * 1.8)) ** 90))
  }
}
export function nameplates(s, q, cam, floor) {
  const parent = document.getElementById('markers')
  function tag(cls, content) {
    const el = document.createElement('span')
    el.className = cls
    el.innerHTML = content
    el.hidden = true
    parent.appendChild(el)
    return el
  }
  const life = tag('health player', '<i></i>'),
    foes = new Map(),
    marker = tag('friendly', '!'),
    bark = tag('soundWaves', '<i></i>'),
    rest = tag('restHint', '点帐篷休息')
  let button, bed
  function hide(el, value = true) {
    if (el.hidden !== value) el.hidden = value
  }
  function show(el, v, height, offset = 0) {
    const u = V(v.x, height + floor(v.x, v.z), v.z).project(cam)
    const x = ((u.x + 1) * innerWidth) / 2,
      y = ((1 - u.y) * innerHeight) / 2 - offset
    hide(el, Math.abs(u.x) > 1 || u.z > 1 || y < 0 || y > innerHeight)
    el.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px) translate(-50%,-100%)'
    return { x, y }
  }
  // Reuse DOM bounds between HUD changes; keep world prompts clear of the task controls.
  let cached = '',
    rects = []
  function promptPos(el, pos, w, h) {
    const quest = document.getElementById('quest'),
      hud = document.getElementById('hud')
    const key = [
      innerWidth,
      innerHeight,
      quest.textContent,
      hud.hidden,
      document.getElementById('forage')?.hidden,
      s.lesson,
    ].join('|')
    if (key !== cached) {
      cached = key
      rects = Array.from(hud.querySelectorAll('.head,.trailbar button,#forage,#homePath,#actions,#stick'))
        .map((n) => n.getBoundingClientRect())
        .filter((r) => r.width && r.height)
    }
    const x0 = Math.max(w / 2 + 4, Math.min(innerWidth - w / 2 - 4, pos.x)),
      y0 = pos.y
    let best = Infinity,
      x = x0,
      y = y0
    for (const X of [x0, ...rects.flatMap((r) => [r.left - w / 2 - 4, r.right + w / 2 + 4])]) {
      for (const Y of [y0, ...rects.flatMap((r) => [r.top - 4, r.bottom + h + 4])]) {
        if (
          X < w / 2 ||
          X > innerWidth - w / 2 ||
          Y < h + 1 ||
          Y > innerHeight ||
          rects.some((r) => X + w / 2 > r.left && X - w / 2 < r.right && Y > r.top && Y - h < r.bottom)
        )
          continue
        const score = Math.hypot(X - x0, Y - y0)
        if (score < best) {
          best = score
          x = X
          y = Y
        }
        if (!score) break
      }
      if (!best) break
    }
    el.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px) translate(-50%,-100%)'
    return { x, y }
  }
  function draw(t, title, hero, enemy) {
    const busy = title || s.talk || s.page === 'sleep',
      battle = !busy && !!q.foe()
    for (const [m, el] of foes)
      if (!s.mobs.includes(m)) {
        el.remove()
        foes.delete(m)
      }
    button = bed = null
    if (busy || s.reward) hide(marker)
    if (busy || !nearTent(s.p) || battle) hide(rest)
    if (busy || s.time - (s.dog.barked ?? -5) >= 0.86) hide(bark)
    if (!battle) hide(life)
    if (!busy && !s.reward) {
      const pos = show(marker, s.friend, 0.94 + 0.067 * Math.sin(3 * t), 3)
      if (pos.y > 0 && pos.y < innerHeight && dist(s.p, s.friend) < 2.72) hide(marker, false)
      if (!marker.hidden) {
        const { x, y } = promptPos(marker, pos, 32, 36)
        button = { x, y: y - 16, v: s.friend }
      }
    }
    if (!busy && nearTent(s.p) && !battle) {
      const pos = show(rest, tent, innerWidth > innerHeight ? 0.86 : 1.12, 1)
      if (!rest.hidden) bed = promptPos(rest, pos, 98, 33)
    }
    if (!busy && s.time - (s.dog.barked ?? -5) < 0.86) show(bark, s.dog, 0.74)
    const occupied = []
    if (battle) {
      occupied.push(show(life, s.p, s.open ? 1.82 : 1.43, 4))
      life.firstChild.style.width = s.hp + '%'
    }
    for (const m of s.mobs) {
      let el = foes.get(m)
      if (!el) {
        el = tag('health monster', '<i></i><b></b>')
        foes.set(m, el)
      }
      if (!battle || m.phase === 'away' || dist(m, s.p) > 3.4) {
        hide(el)
        continue
      }
      const size = enemy.get(m)[0].userData.badgeY
      let offset = 6,
        pos = show(el, m, size, offset)
      for (
        let i = 0;
        i < 3 && occupied.some((p) => Math.abs(pos.x - p.x) < 57 && Math.abs(pos.y - p.y) < 13);
        i++
      )
        pos = show(el, m, size, (offset += 14))
      occupied.push(pos)
      const max = m.maxHp || vitality(m.id)
      el.firstChild.style.width = (100 * (m.hp ?? max)) / max + '%'
      el.lastChild.style.backgroundSize = 100 / max + '% 100%'
    }
  }
  return {
    draw,
    tap(x, y) {
      if (bed && Math.abs(x - bed.x) < 48 && Math.abs(y - bed.y + 13) < 18) return tent
      if (button && Math.hypot(x - button.x, y - button.y) < 24) return button.v
    },
  }
}
