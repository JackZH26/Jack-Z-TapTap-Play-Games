import { command, mates, receiver, skip, toCourt } from './match.js'

const keys = {
  KeyA: 'dash',
  KeyS: 'pass',
  KeyD: 'shot',
  KeyW: 'pick',
  Space: 'shot',
  KeyQ: 'first',
  KeyE: 'second',
}

export class Controls {
  constructor(game) {
    this.game = game
    this.held = new Map()
    this.arrows = new Set()
    this.knob = document.querySelector('#stick i')
    this.buttons = Object.fromEntries(
      [...document.querySelectorAll('#actions button')].map((el) => [el.dataset.k, el]),
    )
    document.addEventListener('pointerdown', (e) => this.press(e))
    document.addEventListener('pointermove', (e) => this.drag(e))
    document.addEventListener('pointerup', (e) => this.lift(e))
    for (const t of ['pointercancel', 'lostpointercapture']) {
      document.addEventListener(t, (e) => {
        this.held.has(e.pointerId) && this.cancel(e.pointerId)
      })
    }
    window.addEventListener('blur', () => this.reset())
    window.addEventListener('contextmenu', (e) => e.preventDefault())
    window.addEventListener('keydown', (e) => this.key(e, !0))
    window.addEventListener('keyup', (e) => this.key(e, !1))
  }
  press(e) {
    const g = this.game,
      s = g.state()
    if (!g.active() || 0 !== e.button || e.target.closest('section,#gear')) {
      return
    }
    if ('cheer' === s.phase) {
      skip(s)
      return
    }
    if ('play' !== s.phase) {
      return
    }
    const el = e.target.closest('[data-k],#stick') || e.target
    let k = el.dataset.k
    if (!k && 'stick' !== el.id) {
      const nearJoystick = e.clientX < 0.5 * innerWidth !== document.body.classList.contains('left')
      if (!nearJoystick || e.clientY < 0.5 * innerHeight) {
        if (e.target.closest('#surface,canvas')) {
          g.activity()
          const p = s.players[s.local]
          if (s.ball.owner !== p.id) {
            command(s, p.id, 'pass')
          } else {
            const at = g.point(p.id)
            command(
              s,
              p.id,
              'dash',
              toCourt(s, {
                x: e.clientX - at.x,
                z: e.clientY - at.y,
              }),
            )
          }
        }
        return
      }
    }
    k = k || 'stick'
    if ([...this.held.values()].some((a) => a.key === k)) {
      return
    }
    e.preventDefault()
    el.setPointerCapture(e.pointerId)
    const stick = 'stick' === el.id
    const c = ('stick' === k ? this.knob.parentElement : el).getBoundingClientRect()
    const rec = {
      stamp: e.timeStamp,
      key: k,
      el,
      cx: c.x + c.width / 2,
      cy: c.y + c.height / 2,
      x: stick ? c.x + c.width / 2 : e.clientX,
      y: stick ? c.y + c.height / 2 : e.clientY,
    }
    this.begin(e.pointerId, rec)
    this.drag(e)
  }
  begin(id, a) {
    const g = this.game,
      s = g.state(),
      p = s.players[s.local]
    g.activity()
    a.ball = s.ball
    a.team = s.team
    a.at = s.t
    a.guard = p.guard
    this.held.set(id, a)
    a.el?.classList.add('down')
    'stick' !== a.key &&
      (('pass' === a.key && s.ball.owner === p.id) ||
        ('pick' !== a.key
          ? ['first', 'second'].includes(a.key)
            ? command(s, p.id, 'pass', mates(s, p)[+('second' === a.key)].id)
            : command(s, p.id, a.key)
          : command(s, p.id, 'guard', !0)))
  }
  reposition() {
    for (const a of this.held.values()) {
      if (null == a.cx || ('stick' !== a.key && 'pass' !== a.key)) {
        continue
      }
      const rect = ('stick' === a.key ? this.knob.parentElement : a.el).getBoundingClientRect()
      const cx = rect.x + rect.width / 2
      const cy = rect.y + rect.height / 2
      a.x += cx - a.cx
      a.y += cy - a.cy
      a.cx = cx
      a.cy = cy
    }
  }
  drag(e) {
    const a = this.held.get(e.pointerId)
    if (!a) {
      return
    }
    const s = this.game.state(),
      x = e.clientX - a.x,
      z = e.clientY - a.y,
      l = Math.hypot(x, z)
    if ('stick' === a.key) {
      const r = 0.82 * this.knob.offsetWidth,
        d = Math.max(l, r),
        f = Math.min(1, Math.max(0, (l / r - 0.105) / 0.895))
      s.axis = {
        x: (f * x) / (l || 1),
        z: (f * z) / (l || 1),
      }
      this.knob.style.transform = 'translate(' + (x / d) * r + 'px,' + (z / d) * r + 'px)'
    } else if ('pass' === a.key && a.ball.owner === s.local) {
      a.aim = null
      if (l > 14) {
        const point = this.game.point,
          from = point(s.local)
        const angle = (p) => {
          const dest = point(p.id),
            dx = dest.x - from.x,
            dy = dest.y - from.y
          return (dx * x + dy * z) / Math.max(0.01, Math.hypot(dx, dy))
        }
        a.aim = mates(s, s.players[s.local]).sort((a, b) => angle(b) - angle(a))[0].id
      }
      this.selected = receiver(s, s.players[s.local], a.aim).id
    } else {
      'shot' === a.key &&
        document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-k=pass]') &&
        command(s, s.local, 'pass')
    }
  }
  lift(e) {
    const a = this.held.get(e.pointerId)
    a && this.finish(e.pointerId, e.timeStamp)
  }
  finish(id, stamp) {
    const a = this.held.get(id)
    if (!a) {
      return
    }
    const s = this.game.state()
    'shot' === a.key &&
      a.team === s.team &&
      command(s, s.local, 'up', a.ball.owner === s.local ? (stamp - a.stamp) / 1000 : void 0)
    'pass' === a.key && a.ball === s.ball && a.ball.owner === s.local && command(s, s.local, 'pass', a.aim)
    'pick' === a.key && stamp - a.stamp < 180 && a.team === s.team && command(s, s.local, 'pick')
    this.cancel(id)
  }
  cancel(id) {
    const s = this.game.state(),
      a = this.held.get(id)
    if (a) {
      if ('stick' === a.key) {
        this.knob.style.transform = ''
        s.axis = {
          x: 0,
          z: 0,
        }
      }
      'pick' === a.key && (s.players[s.local].guard = !1)
      'pass' === a.key && (this.selected = null)
      if ('shot' === a.key) {
        const p = s.players[s.local]
        if (p.wind) {
          p.wind = null
          p.busy = 0
        }
        'pass' === a.ball.kind && (a.ball.shotUntil = 0)
      }
      this.held.delete(id)
      a.el?.classList.remove('down')
    }
  }
  showDemo(s) {
    const p = s.players[s.local],
      speed = Math.hypot(p.vx, p.vz),
      moving = speed > 0.45 && !p.wind && !p.jump,
      scale = 82 / Math.max(4, speed)
    this.knob.classList.toggle('demo-touch', moving)
    const sign = s.full && s.team ? -1 : 1
    this.knob.style.transform = moving ? `translate(${-sign * p.vz * scale}%, ${sign * p.vx * scale}%)` : ''
    const { pick, pass, dash, shot } = this.buttons
    const tapping = s.t - p.at < 0.26
    const callingScreen = s.screen >= 0 && s.ball.owner === p.id && s.t - s.screenAt < 0.2
    pick.classList.toggle('demo-touch', p.guard || callingScreen)
    pass.classList.toggle('demo-touch', tapping && ['pass', 'bounce', 'reach'].includes(p.move))
    dash.classList.toggle('demo-touch', p.burst > s.t)
    shot.classList.toggle('demo-touch', !!p.wind || (tapping && ['block', 'board', 'dive'].includes(p.move)))
  }
  handoff() {
    const s = this.game.state()
    for (const [id, held] of this.held) {
      if (
        'stick' !== held.key &&
        !(
          'shot' === held.key &&
          'pass' === held.ball.kind &&
          held.ball.to === s.local &&
          held.ball.shotUntil > s.players[s.local].wind?.at
        )
      ) {
        held.el?.classList.remove('down')
        this.held.delete(id)
      }
    }
    this.selected = null
  }
  reset() {
    this.preview = null
    this.knob.classList.remove('demo-touch')
    this.knob.style.transform = ''
    for (const button of Object.values(this.buttons)) {
      button.classList.remove('demo-touch')
    }
    for (const id of this.held.keys()) {
      this.cancel(id)
    }
    this.arrows.clear()
    this.game.state().axis = {
      x: 0,
      z: 0,
    }
  }
  key(e, on) {
    const g = this.game,
      s = g.state(),
      k = e.code,
      d = keys[k]
    if ((!on || !e.repeat) && g.active()) {
      if (on && ['Escape', 'KeyP'].includes(k)) {
        g.pause()
      } else if (on && 'cheer' === s.phase && d) {
        skip(s)
      } else if ('play' === s.phase) {
        if (k.startsWith('Arrow')) {
          e.preventDefault()
          if (on) {
            g.activity()
            this.arrows.add(k)
          } else {
            this.arrows.delete(k)
          }
          const has = (v) => +this.arrows.has('Arrow' + v)
          const x = has('Right') - has('Left'),
            z = has('Down') - has('Up'),
            n = Math.hypot(x, z) || 1
          s.axis = {
            x: x / n,
            z: z / n,
          }
        } else if (d) {
          e.preventDefault()
          on
            ? this.begin(k, {
                stamp: e.timeStamp,
                key: d,
                el: this.buttons[d],
              })
            : this.finish(k, e.timeStamp)
        } else {
          on && ['PageUp', 'PageDown'].includes(k)
        }
      }
    }
  }
}
