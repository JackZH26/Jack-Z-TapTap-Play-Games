import { word, waveLabel, unitLabel } from './language.js'

import { imageOf, field } from './rules.js'

import { cameraRow } from './battle-camera.js'

const COLORS = ['#e7c877', '#c6d695', '#e9ae72', '#e1ca8e', '#f2a271', '#c8b6e9', '#96d6e5', '#a8d68c']

export class BattleView {
  constructor(paintSprite) {
    this.paintSprite = paintSprite
    this.stage = document.querySelector('#stage')
    this.layer = document.querySelector('#unit-layer')
    this.canvas = document.querySelector('#effects')
    this.ctx = this.canvas.getContext('2d')
    this.nodes = new Map()
    this.particles = []
    this.shots = []
    this.numbers = []
    this.areas = []
    this.selected = null
    this.time = 0
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    this.metrics = {
      attacks: 0,
      melee: 0,
      projectiles: 0,
      aoe: 0,
      hits: 0,
    }
    this.warning = document.createElement('div')
    this.warning.id = 'boss-warning'
    this.warning.hidden = !0
    this.warning.setAttribute('role', 'status')
    this.warning.innerHTML = '<b></b><span></span>'
    this.stage.append(this.warning)
  }
  resize() {
    const r = this.stage.getBoundingClientRect()
    this.cell = r.width / 10
    this.visibleRows = r.height / this.cell
    const dpr = Math.min(2, devicePixelRatio || 1)
    this.canvas.width = Math.round(r.width * dpr)
    this.canvas.height = Math.round(16 * this.cell * dpr)
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    this.transition ? this.animateTransition(0) : this.follow(!0)
  }
  pointToCell(x, y) {
    const r = this.stage.getBoundingClientRect()
    return {
      col: Math.floor((x - r.left) / this.cell),
      row: Math.floor((y - r.top) / this.cell + (this.camera || 0)),
      inside: x >= r.left && x < r.right && y >= r.top && y < r.bottom,
    }
  }
  follow(snap = !1, dt = 0) {
    if (!this.cell || !this.units || this.dragging || this.transition) {
      return
    }
    const goal = cameraRow(this.units, this.visibleRows, this.fighting)
    this.camera =
      snap || !Number.isFinite(this.camera) ? goal : this.camera + (goal - this.camera) * Math.min(1, 7 * dt)
    document.querySelector('#battle-world').style.transform = `translateY(${-this.camera * this.cell}px)`
    this.stage.dataset.cameraRow = this.camera
    const ahead = this.units.filter(
      (u) => u.hp > 0 && 2 === u.team && u.row + (u.boss ? 1.5 : 1) <= this.camera,
    ).length
    const marker = document.querySelector('#ahead-marker')
    marker.hidden = !ahead
    marker.textContent = word('ahead', {
      n: ahead,
    })
  }
  sync(s, fighting = 'battle' === s.status) {
    if (this.transition) {
      return
    }
    const units =
      s.battle && ['battle', 'defeat'].includes(s.status)
        ? s.battle.units
        : field(s).map((u) => ({
            ...u,
            col: u.formation.col,
            row: u.formation.row,
          }))
    const changedMode = this.fighting !== fighting
    this.units = units
    this.fighting = fighting
    this.follow(changedMode || !fighting)
    this.paintUnits(units)
  }
  paintUnits(units) {
    const wanted = new Set(units.map((u) => u.id))
    for (const [id, el] of this.nodes) {
      if (!wanted.has(id)) {
        el.remove()
        this.nodes.delete(id)
      }
    }
    for (const u of units) {
      let el = this.nodes.get(u.id)
      if (!el) {
        el = document.createElement('button')
        el.dataset.unit = u.id
        el.className = 'unit'
        el.innerHTML =
          '<img class="sprite" alt=""><span class="hp"><i></i></span><span class="shield" hidden></span><span class="stars"></span><span class="level"></span>'
        this.layer.append(el)
        this.nodes.set(u.id, el)
      }
      el.classList.toggle('enemy', 2 === u.team)
      el.classList.toggle('ally', 1 === u.team)
      el.classList.toggle('boss', !!u.boss)
      el.classList.toggle('dead', u.hp <= 0)
      el.classList.toggle('selected', u.id === this.selected)
      el.disabled = u.hp <= 0
      el.style.setProperty('--x', u.col - (u.boss ? 1 : 0))
      el.style.setProperty('--y', u.row - (u.boss ? 1 : 0))
      el.style.setProperty('--hp', Math.max(0, (u.hp / u.maxHp) * 100) + '%')
      el.dataset.star = u.star || 0
      this.paintSprite(el.querySelector('img'), imageOf(u))
      el.setAttribute(
        'aria-label',
        word('hpLabel', {
          side: word(1 === u.team ? 'ours' : 'enemy'),
          unit: unitLabel(u),
          star: u.star || 0,
          hp: Math.ceil(u.hp),
        }),
      )
      el.querySelector('.stars').textContent = '★'.repeat(u.star || 0)
      el.querySelector('.level').textContent = u.boss ? 'BOSS' : u.level + 1
      el.querySelector('.shield').hidden = !(u.shield > 0)
    }
    const boss = units.find((u) => u.boss && u.hp > 0),
      caption = document.querySelector('#boss-caption')
    caption.hidden = !boss
    boss && (caption.textContent = `${unitLabel(boss)} · ${Math.ceil(boss.hp).toLocaleString()}`)
  }
  get transitioning() {
    return !!this.transition
  }
  get marching() {
    return 'march' === this.transition?.kind
  }
  startTransition(kind, units, bossLabel = null) {
    const stage = this.stage.getBoundingClientRect(),
      from = new Map()
    for (const u of this.units || []) {
      const el = this.nodes.get(u.id)
      if (!el || 1 !== u.team || u.hp <= 0) {
        continue
      }
      const r = el.getBoundingClientRect()
      from.set(u.id, {
        col: (r.left - stage.left) / this.cell,
        row: (r.top - stage.top) / this.cell + (this.camera || 0),
      })
    }
    if (!this.units?.length) {
      for (const u of units) {
        1 === u.team &&
          from.set(u.id, {
            col: u.col,
            row: u.row,
          })
      }
    }
    for (const el of this.nodes.values()) {
      el.querySelector('.sprite')
        .getAnimations()
        .forEach((a) => a.cancel())
    }
    this.shots = []
    this.numbers = []
    this.areas = []
    this.transition = {
      kind,
      units,
      from,
      camera: this.camera || 0,
      elapsed: 0,
      bossLabel,
      boss: !!bossLabel,
      warning: bossLabel ? (this.reduced ? 0.45 : 0.65) : 0,
      duration: this.reduced ? (bossLabel ? 0.65 : 0.16) : 'march' === kind ? 1.6 : bossLabel ? 1.2 : 0.55,
    }
    this.warning.hidden = !bossLabel
    this.refreshWarning()
    this.stage.dataset.transition = kind
    document.body.classList.add('in-travel')
    document.querySelector('#ahead-marker').hidden = !0
    this.animateTransition(0)
  }
  startMarch(s) {
    this.startTransition(
      'march',
      field(s).map((u) => ({
        ...u,
        col: u.formation.col,
        row: u.formation.row,
      })),
    )
  }
  refreshWarning() {
    const title = this.transition?.bossLabel
    if (title) {
      this.warning.querySelector('b').textContent = '// ' + word('warning') + ' //'
      this.warning.querySelector('span').textContent = title()
    }
  }
  enterBattle(s) {
    const { units, spec } = s.battle,
      boss = units.find((u) => u.boss)
    this.startTransition(
      'arrival',
      units,
      boss
        ? () =>
            unitLabel(boss) +
            ' · ' +
            ((spec.chapterBoss ?? spec.boss) ? word('royal') : waveLabel(spec.name).replace('Boss · ', ''))
        : null,
    )
  }
  animateTransition(dt) {
    const tr = this.transition
    if (!tr || !this.cell) {
      return !1
    }
    tr.elapsed = Math.min(tr.duration, tr.elapsed + dt)
    const marching = 'march' === tr.kind,
      delay = marching ? 0.12 : tr.warning,
      p = tr.elapsed < delay ? 0 : this.reduced ? 1 : Math.max(0, (tr.elapsed - delay) / (tr.duration - delay)),
      ease = (x) => x * x * (3 - 2 * x),
      t = ease(p)
    const walk = marching ? ease(Math.min(1, p / 0.68)) : t,
      follow = marching ? ease(Math.max(0, (p - 0.68) / 0.32)) : t
    const goal = cameraRow(tr.units, this.visibleRows, !marching),
      camera = tr.camera + (goal - tr.camera) * follow
    const distance = Math.ceil(
      Math.max(
        3,
        ...tr.units.filter((u) => 1 === u.team).map((u) => u.row - (tr.from.get(u.id)?.row ?? u.row) + 2),
      ),
    )
    this.camera = camera
    document.querySelector('#battle-world').style.transform = `translateY(${-camera * this.cell}px)`
    this.stage.dataset.cameraRow = camera
    this.stage.dataset.travelProgress = p
    this.stage.style.setProperty(
      '--march-offset',
      (marching && !this.reduced ? distance * t * this.cell : 0) + 'px',
    )
    const sourceFront = Math.min(...[...tr.from.values()].map((u) => u.row)),
      targetFront = Math.min(...tr.units.filter((u) => 1 === u.team).map((u) => u.row))
    const forward = Number.isFinite(sourceFront) ? targetFront - Math.max(tr.camera + 0.25, sourceFront - 1.5) : 0
    const displayed = tr.units.map((u) => {
      if (2 === u.team) {
        return {
          ...u,
          row: u.row - (this.reduced ? 0 : 1.8 * (1 - t)),
        }
      }
      const from = tr.from.get(u.id) || {
        col: u.col,
        row: Math.max(u.row, tr.camera + this.visibleRows),
      }
      const ahead = marching && !this.reduced ? u.row - forward : u.row,
        walked = from.row + (ahead - from.row) * walk
      return {
        ...u,
        col: from.col + (u.col - from.col) * walk,
        row: walked + (u.row - walked) * follow,
      }
    })
    this.units = displayed
    this.paintUnits(displayed)
    if (tr.boss) {
      this.warning.hidden = tr.elapsed > tr.warning + 0.18
      this.warning.style.opacity = String(
        this.reduced
          ? 1
          : Math.min(1, tr.elapsed / 0.1) * (1 - Math.max(0, Math.min(1, (tr.elapsed - tr.warning) / 0.18))),
      )
      t || (document.querySelector('#boss-caption').hidden = !0)
    }
    for (const u of displayed) {
      const el = this.nodes.get(u.id),
        sprite = el.querySelector('.sprite')
      el.style.opacity = String(2 === u.team ? t : tr.from.has(u.id) ? 1 : t)
      const gait = 18 * tr.elapsed + 1.7 * u.id,
        step = this.reduced ? 0 : Math.sin(Math.PI * p)
      sprite.style.transform = `translateY(${-Math.abs(Math.sin(gait)) * this.cell * 0.08 * step}px) rotate(${2.5 * Math.sin(gait) * step}deg)`
    }
    if (tr.elapsed < tr.duration) {
      return !1
    }
    this.units = tr.units
    this.fighting = !marching
    this.endTransition()
    this.follow(!0)
    this.paintUnits(this.units)
    return !0
  }
  endTransition() {
    this.transition = null
    delete this.stage.dataset.transition
    delete this.stage.dataset.travelProgress
    this.warning.hidden = !0
    this.stage.style.removeProperty('--march-offset')
    document.body.classList.remove('in-travel')
    for (const el of this.nodes.values()) {
      el.style.removeProperty('opacity')
      el.querySelector('.sprite').style.removeProperty('transform')
    }
  }
  events(events, sound) {
    for (const e of events) {
      if ('attack' === e.kind) {
        this.metrics.attacks++
        const sprite = this.nodes.get(e.id)?.querySelector('.sprite')
        if (e.channel < 3) {
          this.metrics.melee++
          const dx = (e.to[0] - e.from[0]) * this.cell,
            dy = (e.to[1] - e.from[1]) * this.cell,
            len = Math.hypot(dx, dy) || 1,
            range = Math.min(len, this.cell * (e.boss ? 1.1 : 0.7))
          sprite?.animate(
            [
              {
                transform: 'translate(0,0) scale(1)',
              },
              {
                transform: `translate(${(dx / len) * range}px,${(dy / len) * range}px) scale(1.08)`,
              },
              {
                transform: 'translate(0,0) scale(1)',
              },
            ],
            {
              duration: this.reduced ? 20 : 1000 * e.duration + 130,
              easing: 'ease-in-out',
            },
          )
          sound.play('melee')
        } else {
          this.metrics.projectiles++
          e.area && this.metrics.aoe++
          this.shots.push({
            ...e,
            age: 0,
            life: e.duration,
          })
          sound.play(['', '', '', 'arrow', 'fire', 'thunder', 'ice', 'heal'][e.channel])
        }
      } else if ('hit' === e.kind || 'heal' === e.kind) {
        this.metrics.hits++
        const el = this.nodes.get(e.id)?.querySelector('.sprite')
        el?.animate(
          [
            {
              filter: 'brightness(1.7)',
            },
            {
              filter: 'brightness(1)',
            },
          ],
          {
            duration: this.reduced ? 20 : 140,
          },
        )
        e.amount > 0 &&
          this.numbers.length < 22 &&
          this.numbers.push({
            x: (e.col + 0.5) * this.cell,
            y: (e.row + 0.25) * this.cell,
            text: 'heal' === e.kind ? '+' + Math.ceil(e.amount) : Math.ceil(e.amount),
            color: 'heal' === e.kind ? '#69a665' : e.critical ? '#bf7b39' : '#8b724b',
            age: 0,
            life: 0.55,
          })
        'hit' === e.kind && sound.play('hit', e.id)
      } else if ('death' === e.kind) {
        this.burst(
          (e.col + 0.5) * this.cell,
          (e.row + 0.5) * this.cell,
          2 === e.team ? '#e3c56b' : '#d9e0c1',
          e.boss ? 24 : 7,
        )
        2 === e.team && sound.play('coin')
      } else {
        'wave-clear' === e.kind ? sound.play('win') : 'defeat' === e.kind && sound.play('defeat')
      }
    }
  }
  burst(x, y, color, count = 12) {
    this.reduced && (count = Math.min(count, 3))
    for (let i = 0; i < count && this.particles.length < 180; i++) {
      const angle = (i / count) * Math.PI * 2
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * (22 + (i % 4) * 11),
        vy: Math.sin(angle) * (22 + (i % 4) * 11) - 15,
        color,
        age: 0,
        life: 0.35 + (i % 4) * 0.08,
      })
    }
  }
  update(dt) {
    const transitioned = this.animateTransition(dt)
    this.follow(!1, dt)
    const c = this.ctx,
      w = this.canvas.width / Math.min(2, devicePixelRatio || 1),
      h = this.canvas.height / Math.min(2, devicePixelRatio || 1)
    c.clearRect(0, 0, w, h)
    for (const p of this.shots) {
      p.age += dt
      const t = Math.min(1, p.age / p.life),
        x = (p.from[0] + 0.5 + (p.to[0] - p.from[0]) * t) * this.cell,
        y = (p.from[1] + 0.5 + (p.to[1] - p.from[1]) * t) * this.cell,
        color = COLORS[p.channel]
      c.save()
      c.strokeStyle = color
      c.fillStyle = color
      c.lineWidth = 2
      c.shadowColor = color
      c.shadowBlur = 8
      const length = Math.hypot(p.to[0] - p.from[0], p.to[1] - p.from[1]) || 1
      c.strokeStyle = 1 === p.team ? '#64b9aa' : '#d97a69'
      c.shadowBlur = 0
      c.lineWidth = 3
      c.beginPath()
      c.moveTo(x - ((p.to[0] - p.from[0]) / length) * 9, y - ((p.to[1] - p.from[1]) / length) * 9)
      c.lineTo(x, y)
      c.stroke()
      c.strokeStyle = color
      c.lineWidth = 2
      if (3 === p.channel) {
        const angle = Math.atan2(p.to[1] - p.from[1], p.to[0] - p.from[0])
        c.translate(x, y)
        c.rotate(angle)
        c.beginPath()
        c.moveTo(-8, 0)
        c.lineTo(5, 0)
        c.moveTo(1, -3)
        c.lineTo(6, 0)
        c.lineTo(1, 3)
        c.stroke()
      } else if (5 === p.channel) {
        c.beginPath()
        c.moveTo(x - 6, y - 5)
        c.lineTo(x + 3, y - 2)
        c.lineTo(x - 2, y + 2)
        c.lineTo(x + 6, y + 6)
        c.stroke()
      } else {
        c.beginPath()
        if (6 === p.channel) {
          c.moveTo(x, y - 5)
          c.lineTo(x + 4, y)
          c.lineTo(x, y + 5)
          c.lineTo(x - 4, y)
        } else {
          c.ellipse(x, y, 4 === p.channel ? 5 : 4, 4 === p.channel ? 7 : 4, 0, 0, 2 * Math.PI)
        }
        c.fill()
      }
      c.restore()
      if (1 === t) {
        this.burst((p.to[0] + 0.5) * this.cell, (p.to[1] + 0.5) * this.cell, color, p.area ? 18 : 5)
        p.area &&
          this.areas.push({
            col: p.to[0],
            row: p.to[1],
            color,
            age: 0,
          })
      }
    }
    this.shots = this.shots.filter((p) => p.age < p.life)
    for (const a of this.areas) {
      a.age += dt
      c.globalAlpha = Math.max(0, 1 - a.age / 0.3)
      c.strokeStyle = a.color
      c.lineWidth = 2
      const left = Math.max(0, a.col - 1),
        top = Math.max(0, a.row - 1),
        right = Math.min(10, a.col + 2),
        bottom = Math.min(16, a.row + 2)
      c.strokeRect(left * this.cell, top * this.cell, (right - left) * this.cell, (bottom - top) * this.cell)
    }
    this.areas = this.areas.filter((a) => a.age < 0.3)
    c.globalAlpha = 1
    for (const p of this.particles) {
      p.age += dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.vy += 60 * dt
      c.globalAlpha = Math.max(0, 1 - p.age / p.life)
      c.fillStyle = p.color
      c.beginPath()
      c.arc(p.x, p.y, 2.2, 0, 2 * Math.PI)
      c.fill()
    }
    this.particles = this.particles.filter((p) => p.age < p.life)
    for (const n of this.numbers) {
      n.age += dt
      c.globalAlpha = Math.max(0, 1 - n.age / n.life)
      c.font = `bold ${Math.max(10, 0.35 * this.cell)}px sans-serif`
      c.textAlign = 'center'
      c.lineWidth = 3
      c.strokeStyle = '#fff7db'
      c.strokeText(n.text, n.x, n.y - 25 * n.age)
      c.fillStyle = n.color
      c.fillText(n.text, n.x, n.y - 25 * n.age)
    }
    this.numbers = this.numbers.filter((n) => n.age < n.life)
    c.globalAlpha = 1
    return transitioned
  }
  celebrateMerge(result) {
    const el = this.nodes.get(result.id)
    if (!el) {
      return
    }
    const duration = this.reduced ? 20 : 3 === result.star ? 1200 : 650,
      sprite = el.querySelector('img')
    sprite.animate(
      [
        {
          transform: 'scale(.7)',
        },
        {
          transform: 'scale(1.2)',
          offset: 0.65,
        },
        {
          transform: 'scale(1)',
        },
      ],
      {
        duration,
      },
    )
    for (let i = 0; i < 3; i++) {
      const copy = sprite.cloneNode()
      copy.className = 'merge-spark'
      copy.style.cssText = `position:absolute;pointer-events:none;z-index:8;width:${0.7 * this.cell}px;height:${0.7 * this.cell}px;left:${el.offsetLeft + 0.15 * this.cell}px;top:${el.offsetTop + 0.15 * this.cell}px`
      document.querySelector('#battle-world').append(copy)
      const angle = (i * Math.PI * 2) / 3,
        dx = Math.cos(angle) * this.cell * 1.2,
        dy = Math.sin(angle) * this.cell * 1.2
      const animation = copy.animate(
        [
          {
            transform: `translate(${dx}px,${dy}px) scale(.8)`,
            opacity: 0.8,
          },
          {
            transform: 'translate(0,0) scale(.3)',
            opacity: 0,
          },
        ],
        {
          duration: 0.65 * duration,
          easing: 'ease-in',
        },
      )
      animation.finished.then(
        () => copy.remove(),
        () => copy.remove(),
      )
    }
    this.burst(el.offsetLeft + 0.5 * this.cell, el.offsetTop + 0.5 * this.cell, '#e3c56b', 24)
  }
  clear() {
    this.endTransition()
    this.units = []
    this.camera = void 0
    this.shots = []
    this.particles = []
    this.numbers = []
    this.areas = []
    this.stage.querySelectorAll('.merge-spark').forEach((n) => n.remove())
    this.nodes.forEach((n) => n.remove())
    this.nodes.clear()
  }
}
