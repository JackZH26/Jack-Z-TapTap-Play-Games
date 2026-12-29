export class Link {
  constructor(skin, receive, lost) {
    this.frame = 0
    this.food = new Map()
    this.receive = receive
    this.lost = lost
    {
      const shared = new SharedWorker('./shared.js', {
        type: 'module',
        name: 'halo-herd-v2',
      })
      this.worker = shared
      this.port = shared.port
      shared.onerror = () => this.fail()
      this.port.onmessage = (e) => this.read(e.data)
    }
    this.send({
      op: 'join',
      skin,
    })
    this.timer = setInterval(
      () =>
        this.send({
          op: 'step',
        }),
      50,
    )
  }
  async send(m) {
    if (this.closed || this.busy) {
      return
    }
    this.busy = !0
    const input = this.input || {
      x: 0,
      z: 0,
    }
    Object.assign(m, input, {
      frame: ++this.frame,
      ack: this.ack,
    })
    this.input = {
      x: input.x,
      z: input.z,
    }
    this.watch = setTimeout(() => this.fail(), 4500)
    this.port && this.port.postMessage(m)
  }
  read(r) {
    if (!this.closed) {
      clearTimeout(this.watch)
      if (r.error) {
        this.fail()
      } else {
        this.last = performance.now()
        r.full && this.food.clear()
        for (const f of r.added) {
          this.food.set(f.id, f)
        }
        for (const id of r.removed) {
          this.food.delete(id)
        }
        this.ack = r.version
        r.state.food = Array.from(this.food.values())
        this.receive(r.state, r.id, r.humans)
        this.busy = !1
      }
    }
  }
  fail() {
    if (!this.closed) {
      this.close()
      this.lost()
    }
  }
  close() {
    this.closed = !0
    clearTimeout(this.watch)
    clearInterval(this.timer)
    if (this.port) {
      this.port.postMessage({
        op: 'leave',
      })
      this.port.close()
    }
  }
}

