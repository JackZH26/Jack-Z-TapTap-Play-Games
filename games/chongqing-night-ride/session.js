import { L, airGoal, adaptRun } from './course.js'

export const embedded = !1

export const localState = {
  muted: !1,
}

export function read() {
  try {
    const data = JSON.parse(localStorage?.getItem('cq-night-ride.v2') || '{}')
    if (3 === data.circuit) {
      return data
    }
    const { quiet, run, journal, sprint, ...records } = data
    const archive =
      2 === data.circuit
        ? {
            sprint,
            previousLap: records,
          }
        : {
            sprint: records,
          }
    resumable(run) && adaptRun(run)
    return {
      circuit: 3,
      quiet,
      journal,
      ...archive,
      run: resumable(run) ? run : null,
    }
  } catch {
    return {
      circuit: 3,
    }
  }
}

export function resumable(run) {
  return (
    !!run &&
    !run.done &&
    (!run.crash || 0 === run.rule) &&
    [0, 1, 2, 3].includes(run.rule) &&
    Number.isFinite(run.d) &&
    run.d >= 0 &&
    run.d < L &&
    Number.isFinite(run.t) &&
    run.t >= 0
  )
}

export function save(values) {
  try {
    const data = {
      ...read(),
      ...values,
    }
    resumable(data.run) || (data.run = null)
    const raw = JSON.stringify(data)
    localStorage.setItem('cq-night-ride.v2', raw)
  } catch {}
}
