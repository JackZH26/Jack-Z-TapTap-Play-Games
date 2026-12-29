'use strict'

const windows = [0.045, 0.09, 0.14],
  grades = ['PERFECT', 'GREAT', 'GOOD', 'MISS']

const difficulty = ['入门', '标准', '挑战'],
  names = ['EASY', 'NORMAL', 'HARD']

const laneLabels = ['←', '↓', '↑', '→'],
  keys = ['D', 'F', 'J', 'K']

const pad = (n) => String(n).padStart(2, '0')

const rank = (a) =>
  a >= 0.999999 ? 'SS' : a >= 0.95 ? 'S' : a >= 0.88 ? 'A' : a >= 0.75 ? 'B' : a >= 0.6 ? 'C' : 'D'

class Run {
  constructor(index, level, onJudge, onHead) {
    this.notes = tracks[index].charts[level].map(([ms, lane, shot = 0, msHeld = 0], i, chart) => ({
      lane,
      shot,
      time: ms / 1000,
      duration: msHeld / 1000,
      end: (ms + msHeld) / 1000,
      chord: chart[i - 1]?.[0] === ms || chart[i + 1]?.[0] === ms,
    }))
    this.counts = [0, 0, 0, 0]
    this.active = [null, null, null, null]
    this.photos = [0, 0, 0, 0]
    this.cursor = this.points = this.assisted = this.combo = this.bestChain = this.total = 0
    this.onJudge = onJudge
    this.onHead = onHead
  }
  get score() {
    return Math.round((10000 * this.points) / this.notes.length)
  }
  get personal() {
    return Math.round((10000 * (this.points - this.assisted)) / this.notes.length)
  }
  get accuracy() {
    return this.points / (100 * Math.max(1, this.total))
  }
  finish(n, g) {
    if (!n.done) {
      n.done = !0
      this.active[n.lane] === n && (this.active[n.lane] = null)
      this.counts[g]++
      this.total++
      this.points += [100, 80, 50, 0][g]
      this.combo = 3 === g ? 0 : this.combo + 1
      this.bestChain = Math.max(this.bestChain, this.combo)
      this.onJudge?.(n, g)
    }
  }
  advance(t) {
    for (const n of this.active) {
      n && (void 0 !== n.releasedAt ? this.release(n.lane, n.releasedAt) : t >= n.end && this.finish(n, n.grade))
    }
    while (this.cursor < this.notes.length) {
      const n = this.notes[this.cursor]
      if (n.done || n.down) {
        this.cursor++
      } else {
        if (n.time + windows[2] >= t) {
          break
        }
        this.finish(n, 3)
        this.cursor++
      }
    }
  }
  input(lane, t, inputId) {
    this.advance(t)
    let hit = null,
      distance = windows[2] + 1e-8
    for (let k = this.cursor; k < this.notes.length; k++) {
      const n = this.notes[k]
      if (n.time > t + windows[2]) {
        break
      }
      if (n.done || n.down || n.lane !== lane) {
        continue
      }
      const d = Math.abs(t - n.time)
      if (d < distance) {
        distance = d
        hit = n
      }
    }
    if (!hit) {
      return -1
    }
    const g = distance <= windows[0] + 1e-8 ? 0 : distance <= windows[1] + 1e-8 ? 1 : 2
    hit.grade = g
    hit.down = !0
    this.onHead?.(hit, g)
    if (hit.duration) {
      hit.inputId = inputId
      this.active[lane] = hit
    } else {
      this.finish(hit, g)
    }
    this.advance(t)
    return g
  }
  release(lane, t) {
    const n = this.active[lane]
    n && this.finish(n, t >= n.end - 0.075 ? n.grade : 3)
  }
}
