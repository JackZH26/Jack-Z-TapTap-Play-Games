export function weeklyGoal(now = Date.now()) {
  const week = Math.floor((now - Date.UTC(2026, 0, 5)) / 604800000)
  return [
    ['divert', '成功换轨', 3],
    ['advance', '绿区前半段换轨通过', 4],
    ['meet', '换轨避车', 5],
    ['express', '连续不用慢行', 16],
  ][((week % 4) + 4) % 4]
}

export function milestones() {
  let passed = 0,
    early = 0,
    trains = 0,
    unassisted = 0,
    bestStreak = 0
  const chosen = new Map(),
    slow = new Set()
  return {
    progress(id) {
      return {
        divert: passed,
        advance: early,
        meet: trains,
        express: bestStreak,
      }[id]
    },
    choose(index, firstHalf, changed) {
      chosen.set(index, {
        firstHalf,
        changed,
      })
    },
    slow(index) {
      slow.add(index)
    },
    pass(index, traffic) {
      const choice = chosen.get(index)
      if (choice?.changed) {
        passed++
        choice.firstHalf && early++
        traffic && trains++
      }
      slow.has(index) ? (unassisted = 0) : ++unassisted > bestStreak && (bestStreak = unassisted)
      chosen.delete(index)
      slow.delete(index)
    },
  }
}

export class Journey {
  constructor(round) {
    this.round = round
    this.goal = weeklyGoal()
    this.first = 1 / 0
    this.started = !1
  }
  begin(index, atStart, practice) {
    if (!this.started) {
      this.started = !0
      this.first = index + Number(!atStart)
      this.practice = practice
      this.marks = milestones()
    }
  }
  goalText() {
    const [id, title, n] = this.goal
    const done = Math.min(n, this.marks?.progress(id) ?? 0)
    return (done === n ? '本周挑战达成 · ' : '本周挑战 · ') + title + ' ' + done + '/' + n
  }
  pass(index, traffic) {
    if (this.started && index >= this.first) {
      const [id, , target] = this.goal
      const before = this.marks.progress(id)
      this.marks.pass(index, traffic)
      this.goalReached = before < target && this.marks.progress(id) >= target
    }
  }
  finish(reason, score) {
    this.started && (this.started = !1)
  }
}
