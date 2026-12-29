import { clamp, sub, dot, random } from './math.js'

import { at } from './track.js'

import { control, AIR_ACCEL } from './core.js'

const CHANCE = {
  careful: 0.2,
  balanced: 0.5,
  adventurous: 0.8,
}

export function guideShortcut(race, r, q) {
  if ('air' === r.status) {
    const error = dot(sub(q.target, r.p), r.flightRight),
      side = dot(r.v, r.flightRight)
    return clamp((2 * error - 1.5 * side) / AIR_ACCEL, -1, 1)
  }
  return r.s < q.window[0] ? clamp(2 * -r.d, -1, 1) : clamp(2 * (at(race.track, r.s).w + 0.8 - r.d), -1, 1)
}

export function clearBot(race, id = 0) {
  const r = race.racers[id]
  if (r) {
    r.plan = null
    r.decision = 0
    r.input = 0
    r.targetD = r.d
  }
}

export function updateBots(race, dt, autoPlayer, skill = 0.8) {
  if ('racing' !== race.phase) {
    return
  }
  const player = race.racers[0]
  let close = 0
  for (const r of race.racers) {
    if ((0 !== r.id || autoPlayer) && ['track', 'air'].includes(r.status)) {
      r.decision -= dt
      if (r.plan && 'track' === r.status && r.s > r.plan.targetS[0]) {
        r.plan = null
        r.targetD = 0
      }
      if (r.decision <= 0) {
        const rand = random(race.seed + 104729 * r.id + 97 * Math.floor(120 * race.elapsed)),
          interval =
            0 === r.id
              ? 0.6 + 0.5 * (1 - skill) + 0.15 * rand()
              : 'careful' === r.profile
                ? 0.35
                : 'balanced' === r.profile
                  ? 0.25
                  : 0.2
        r.decision = interval
        if ('track' === r.status && !r.plan) {
          const q = race.track.shortcuts.find(
            (q) => r.s >= q.window[0] - 15 && r.s <= q.window[1] && !r.attempted.includes(q.id),
          )
          if (q) {
            r.attempted.push(q.id)
            const chance = 0 === r.id ? 0.75 : 1 === race.track.index && r.id > 2 ? 0 : CHANCE[r.profile]
            rand() < chance && (r.plan = q)
          }
          r.targetD = r.noise
          if (r.id && Math.abs(r.s - player.s) < 2) {
            close++
            close > 2 && (r.targetD = (r.id % 2 ? 1 : -1) * (race.track.halfWidth - 0.7))
          }
        }
      }
      r.plan
        ? control(race, r.id, guideShortcut(race, r, r.plan))
        : 'track' === r.status
          ? control(race, r.id, clamp(2 * (r.targetD - r.d) - 0.22 * r.vd, -1, 1))
          : control(race, r.id, clamp(0.25 * -dot(r.v, r.flightRight), -1, 1))
    }
  }
}
