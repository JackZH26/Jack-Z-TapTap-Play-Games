import { by } from './icons.js'
import { clamp } from '../game/dungeon.js'

const moveKeys = {
  KeyA: [-1, 0],
  KeyD: [1, 0],
  KeyW: [0, -1],
  KeyS: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}
const buttons = {
  KeyH: 'quiet',
  KeyQ: 'swap',
  KeyE: 'skill',
  ShiftLeft: 'dash',
  ShiftRight: 'dash',
  Space: 'release',
  KeyF: 'enter',
  KeyR: 'normal',
  KeyM: 'map',
  KeyI: 'bag',
  KeyB: 'arms',
  Escape: 'pause',
  KeyP: 'pause',
  Digit1: 'arm0',
  Digit2: 'arm1',
  Digit3: 'arm2',
  Digit4: 'arm3',
  BracketRight: 'cw',
  BracketLeft: 'ccw',
  KeyC: 'center',
}
const combat = new Set(['swap', 'skill', 'dash', 'release', 'enter'])
export class Input {
  constructor(stage, handle, wake, play) {
    this.stage = stage
    this.handle = handle
    this.wake = wake
    this.play = play
    this.nub = by('nub')
    this.stick = by('stick')
    this.keys = new Set()
    this.thumb = null
    this.pan = null
    this.x = this.y = 0
    this.held = null
    this.cancel = () => {
      this.bearing = undefined
      this.keys.clear()
      this.drop()
      this.pan = null
      this.held = null
    }
    const down = (e) => {
      if (!this.play() && !e.target.closest('#modal, #boot button')) return
      wake()
      if (e.target.closest('#modal,#boot')) return
      const control = e.target.closest('button[data-key]')
      if (control) {
        const k = control.dataset.key
        // A second finger doesn't generate a click. Keep ordinary pause taps
        // on click so touch-up can't hit the menu's overlapping close button.
        const second = k === 'pause' && e.pointerType === 'touch' && !e.isPrimary
        if ((combat.has(k) || second) && !control.disabled) {
          e.preventDefault()
          handle(k)
        }
        return
      }
      if (!this.play()) return
      const { pointerId: id, clientX: x, clientY: y } = e
      const touch = e.pointerType !== 'mouse',
        look = e.button === 2 || e.button === 1 || (touch && x > innerWidth * 0.655)
      if ((look && this.pan) || (!look && this.thumb)) return
      e.preventDefault()
      by('stage').focus({ preventScroll: true })
      try {
        by('stage').setPointerCapture(id)
      } catch {}
      if (look) {
        this.pan = { id, x, y }
        return
      }
      const rect = this.stick.getBoundingClientRect(),
        r = rect.width / 2
      const ox = rect.x + r,
        oy = rect.y + r,
        fixed = Math.hypot(x - ox, y - oy) < r * 1.06
      this.thumb = {
        id,
        x: fixed ? ox : x,
        y: fixed ? oy : y,
        max: Math.max(24, r * 0.71),
        time: performance.now(),
        far: false,
        fixed,
      }
      this.stick.classList.add('pushed')
      this.stick.classList.toggle('floating', !fixed)
      if (fixed) this.move(x, y)
      else this.stick.style.transform = 'translate(' + (x - ox) + 'px,' + (y - oy) + 'px)'
    }
    document.addEventListener('pointerdown', down, { passive: false })
    document.addEventListener('pointermove', (e) => {
      if (!this.play()) return
      const { pointerId: id, clientX: x, clientY: y } = e
      if (this.thumb?.id === id) this.move(x, y)
      if (this.pan?.id === id) {
        this.stage.rotate((-(x - this.pan.x) * 5.8) / Math.max(480, innerWidth))
        this.stage.look = clamp(this.stage.look + (y - this.pan.y) * 0.0011, -0.18, 0.21)
        this.pan.x = x
        this.pan.y = y
      }
    })
    const up = (e) => {
      if (this.pan?.id === e.pointerId) this.pan = null
      if (this.thumb?.id !== e.pointerId) return
      const tap = !this.thumb.far && performance.now() - this.thumb.time < 360
      this.drop()
      if (!this.play() || e.type !== 'pointerup' || this.keys.size) return
      handle(tap ? 'normal' : 'stop')
    }
    for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) document.addEventListener(k, up)
    document.addEventListener('contextmenu', (e) => e.preventDefault())
    document.addEventListener(
      'wheel',
      (e) => {
        if (!this.play()) return
        e.preventDefault()
        this.stage.zoom = clamp(this.stage.zoom * (1 + Math.sign(e.deltaY) * 0.032), 0.925, 1.068)
      },
      { passive: false },
    )
    document.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-key]')
      if (!b || b.disabled) return
      const k = b.dataset.key
      if (combat.has(k) && e.detail > 0 && !b.closest('#modal')) return
      wake()
      handle(k)
    })
    document.addEventListener('keydown', (e) => {
      if (e.metaKey || e.altKey || e.ctrlKey || e.key === 'Tab') return
      if (e.target.matches('input,select') && e.code !== 'Escape') return
      if (e.code === 'Space' && e.target.matches('button') && !this.play()) return
      const k = e.code
      if (!buttons[k] && !moveKeys[k]) return
      e.preventDefault()
      if (e.repeat) return
      wake()
      if (moveKeys[k]) {
        if (this.play()) this.keys.add(k)
        return
      }
      handle(buttons[k], true)
    })
    document.addEventListener('keyup', (e) => {
      if (this.keys.delete(e.code) && !this.keys.size && !this.thumb && this.play()) handle('stop')
    })
    window.addEventListener('blur', this.cancel)
  }
  move(x, y) {
    const t = this.thumb,
      dx = x - t.x,
      dy = y - t.y,
      d = Math.hypot(dx, dy)
    if (d > 6) t.far = true
    const f = clamp((d - 3) / (t.max - 3), 0, 1) / Math.max(1, d)
    this.x = dx * f
    this.y = dy * f
    this.nub.style.transform = 'translate(' + this.x * t.max + 'px,' + this.y * t.max + 'px)'
  }
  drop() {
    this.thumb = null
    this.x = this.y = 0
    this.stick.style.transform = ''
    this.nub.style.transform = ''
    this.stick.classList.remove('pushed', 'floating')
  }
  read() {
    let x = this.x,
      y = this.y
    for (const k of this.keys) {
      const v = moveKeys[k]
      x += v[0]
      y += v[1]
    }
    const a = Math.atan2(x, y)
    const change = Math.cos(a - (this.prev ?? a))
    if (!this.stage.aim || this.bearing == null || change < 0.997 || (!x && !y))
      this.bearing = this.stage.orbit
    this.prev = a
    const yaw = this.bearing,
      c = Math.cos(yaw),
      sn = Math.sin(yaw)
    return { x: x * c + y * sn, z: y * c - x * sn }
  }
}
