import { clamp } from './match.js'

const gameKeys = new Set([
  'KeyA',
  'KeyD',
  'ArrowLeft',
  'ArrowRight',
  'Space',
  'ShiftLeft',
  'ShiftRight',
  'KeyE',
  'KeyS',
])

export class Controls {
  constructor(surface, pass, game) {
    this.surface = surface
    this.game = game
    this.down = null
    this.keys = new Set()
    surface.addEventListener('pointerdown', (e) => this.start(e, !1))
    pass.addEventListener('pointerdown', (e) => this.start(e, !0))
    for (const el of [surface, pass]) {
      el.addEventListener('pointermove', (e) => this.move(e))
      el.addEventListener('pointerup', (e) => this.up(e))
      for (const type of ['pointercancel', 'lostpointercapture']) {
        el.addEventListener(type, (e) => {
          this.down?.id === e.pointerId && this.reset()
        })
      }
    }
    window.addEventListener('keydown', (e) => this.key(e, !0))
    window.addEventListener('keyup', (e) => this.key(e, !1))
    surface.addEventListener('contextmenu', (e) => {
      e.preventDefault()
      this.reset()
    })
    window.addEventListener('blur', () => this.reset())
  }
  start(e, pass) {
    const g = this.game
    if (this.down || !g.canInput() || 0 !== e.button) {
      return
    }
    e.preventDefault()
    g.activity(!0)
    const p = {
      id: e.pointerId,
      t: performance.now(),
      x: e.clientX,
      y: e.clientY,
      last: e.clientX,
      mode: pass ? 'pass' : 'pressed',
      aim: g.actor().aim,
      has: g.hasBall(),
      el: e.currentTarget,
    }
    this.down = p
    p.el.setPointerCapture(e.pointerId)
    !pass && p.has && (this.timer = setTimeout(() => this.promote(), 170))
  }
  promote() {
    const p = this.down
    if (p && 'pressed' === p.mode && this.game.hasBall()) {
      p.mode = 'aim'
      this.game.command('charge')
    }
  }
  move(e) {
    const p = this.down
    if (!p || p.id !== e.pointerId) {
      return
    }
    const dx = e.clientX - p.x,
      dy = e.clientY - p.y,
      age = performance.now() - p.t
    p.last = e.clientX
    if ('aim' === p.mode) {
      dy > 52 && dy > 0.72 * Math.abs(dx)
        ? this.cancelCharge()
        : this.game.command('aim', clamp(p.aim + (13 * dx) / Math.max(170, 0.63 * innerWidth), -7.3, 7.3))
    } else if ('pressed' === p.mode || 'move' === p.mode) {
      if (age <= 125 && Math.abs(dx) >= 38 && Math.abs(dx) >= 1.5 * Math.abs(dy)) {
        clearTimeout(this.timer)
        this.game.command('move', 0)
        this.game.command('dash', Math.sign(dx))
        p.mode = 'dash'
      } else if (Math.abs(dx) > 10 && Math.abs(dx) >= 0.7 * Math.abs(dy)) {
        clearTimeout(this.timer)
        p.mode = 'move'
        this.game.command('move', clamp(dx / 42, -1, 1))
      } else if ('pressed' === p.mode && Math.abs(dy) > 12) {
        clearTimeout(this.timer)
        p.mode = 'cancelled'
      }
    }
  }
  up(e) {
    const p = this.down
    if (p && p.id === e.pointerId) {
      clearTimeout(this.timer)
      this.move(e)
      'pressed' === p.mode && p.has && performance.now() - p.t >= 170 && this.promote()
      if ('aim' === p.mode) {
        this.game.command('throw')
      } else if ('pass' === p.mode) {
        const dx = e.clientX - p.x
        this.game.command('pass', Math.abs(dx) > 18 ? Math.sign(dx) : 0)
      } else {
        'move' === p.mode
          ? this.game.command('move', 0)
          : 'pressed' === p.mode && !p.has && performance.now() - p.t <= 160 && this.game.command('catch')
      }
      this.down = null
      p.el.hasPointerCapture(e.pointerId) && p.el.releasePointerCapture(e.pointerId)
    }
  }
  cancelCharge() {
    'aim' === this.down?.mode && (this.down.mode = 'cancelled')
    return this.game.actor().chargeAt >= 0 && this.game.command('cancel')
  }
  key(e, pressed) {
    const g = this.game
    const k = e.code
    const filtered =
      e.defaultPrevented ||
      e.isComposing ||
      e.target.isContentEditable ||
      e.target.closest?.('input,textarea,select,summary') ||
      e.altKey ||
      e.metaKey ||
      e.ctrlKey
    if (pressed ? filtered : !this.keys.delete(k)) {
      return
    }
    if (pressed && 'Escape' === e.key && !e.repeat && g.canInput() && this.cancelCharge()) {
      e.preventDefault()
      g.activity(!0)
      return
    }
    if (!g.canInput() || !gameKeys.has(k)) {
      return
    }
    filtered || e.preventDefault()
    if (pressed && e.repeat) {
      return
    }
    if (pressed) {
      this.keys.add(k)
      g.activity(!0)
    }
    const dx =
      Number(this.keys.has('KeyD') || this.keys.has('ArrowRight')) -
      Number(this.keys.has('KeyA') || this.keys.has('ArrowLeft'))
    'Space' === k
      ? pressed
        ? g.hasBall()
          ? g.command('charge')
          : g.command('catch')
        : g.actor().chargeAt >= 0 && g.command(filtered ? 'cancel' : 'throw')
      : 'KeyE' === k && pressed
        ? g.command('pass')
        : 'KeyS' === k && pressed
          ? this.cancelCharge()
          : (k.startsWith('Shift') || 0 !== dx) &&
              pressed &&
              (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight'))
            ? g.command('dash', dx || 1)
            : (0 === dx || g.actor().chargeAt < 0) && g.command('move', dx)
  }
  tick(dt) {
    const g = this.game
    if (!g.canInput() || !this.keys.has('Space') || g.actor().chargeAt < 0) {
      return
    }
    const dx =
      Number(this.keys.has('ArrowRight') || this.keys.has('KeyD')) -
      Number(this.keys.has('ArrowLeft') || this.keys.has('KeyA'))
    dx && g.command('aim', clamp(g.actor().aim + 8 * dx * dt, -7.3, 7.3))
  }
  reset(notify = !0) {
    const pointer = this.down
    clearTimeout(this.timer)
    this.down = null
    this.keys.clear()
    pointer?.el.hasPointerCapture(pointer.id) && pointer.el.releasePointerCapture(pointer.id)
    notify && this.game.release()
  }
}
