import { base } from './ground.js'

import { CourtCamera } from './court-camera.js'

export class AsyncCourt {
  constructor(canvas, floor, onLost) {
    this.canvas = canvas
    this.framing = new CourtCamera()
    this.worker = new Worker('./src/paint-worker.js', {
      type: 'module',
    })
    this.ready = this.open(floor, onLost)
  }
  async open(floor, onLost) {
    const horizon = new Image()
    horizon.src = base + 'bay.webp'
    await horizon.decode()
    const bay = await createImageBitmap(horizon)
    const canvas = this.canvas.transferControlToOffscreen()
    return new Promise((resolve, reject) => {
      const fail = (reason) => {
        reject(new Error(reason))
        this.lost = !0
        this.painted?.()
        onLost()
      }
      this.worker.onerror = (e) => {
        e.preventDefault()
        fail(e.message)
      }
      this.worker.onmessage = ({ data: m }) => {
        if (m.ready) {
          this.rigs = 6
          resolve()
        } else if (m.failed || m.lost) {
          fail(m.failed || 'Lost canvas')
        } else if (m.paint) {
          this.draws = m.draws
          this.reframing && this.drawSize === this.size && (this.reframing = !1)
          this.busy = !1
          this.painted?.()
          this.painted = null
          if (this.afterResize) {
            const repaint = this.afterResize
            this.afterResize = null
            this.draw(...repaint)
          }
        }
      }
      this.worker.postMessage(
        {
          canvas,
          bay,
        },
        [canvas, bay],
      )
    })
  }
  resize(w, h, insets) {
    this.reframing = void 0 !== this.size && (w !== this.framing.w || h !== this.framing.h)
    this.size = (this.size ?? 0) + 1
    this.framing.resize(w, h, insets)
    this.worker.postMessage({
      size: [w, h, insets, devicePixelRatio || 1],
    })
  }
  upgradeAthlete(id, buf) {
    this.lost ||
      this.worker.postMessage(
        {
          upgrade: {
            id,
            buf,
          },
        },
        [buf],
      )
  }
  draw(s, dt, wall, reduced) {
    if (this.lost) {
      return
    }
    if (this.busy) {
      this.framing.cut && (this.afterResize = [s, dt, wall, reduced])
      return
    }
    this.busy = !0
    this.drawSize = this.size
    const elapsed = Math.min(0.12, Math.max(dt, wall - (this.previous ?? wall)))
    this.previous = wall
    this.framing.update(s, elapsed, reduced)
    this.worker.postMessage({
      state: {
        ...s,
        events: [],
      },
      dt: elapsed,
      wall,
      reduced,
    })
  }
  async warm(s, wall, reduced) {
    if (!this.lost) {
      this.draw(s, 0.016, wall, reduced)
      await new Promise((resolve) => {
        this.painted = resolve
      })
    }
  }
  dispose() {
    this.worker.terminate()
  }
}

