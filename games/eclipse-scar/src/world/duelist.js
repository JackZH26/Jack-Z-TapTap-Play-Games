import { clamp, delta, lerp, heading } from '../game/dungeon.js'
import { jointLimit } from './bearing.js'
import { faceFrame, rotate, translate } from './limbs.js'
import { guard, readForm, techniques } from './forms.js'
import { stride } from './stride.js'

const pi = Math.PI,
  rad = pi / 180
const norm = (x) => clamp(x, 0, 1)
const ease = (x) => {
  x = norm(x)
  return x * x * (3 - 2 * x)
}
const beat = (t, l, r) => ease((t - l) / (r - l))
const envelope = (t, a, b, c) => beat(t, a, b) * (1 - beat(t, b, c))

// Action time is the same clock as damage and interruption. A cast can
// replace a recovery, but never causes the previous pose to pop back to idle.
export function duelist(e, pivot) {
  const bone = (k) => pivot.getObjectByName('mixamorig' + k)
  const pelvis = bone('Hips'),
    spine = bone('Spine'),
    back = bone('Spine1'),
    chest = bone('Spine2')
  const neck = bone('Neck'),
    head = bone('Head')
  const neckStop = jointLimit(neck, 34),
    headStop = jointLimit(head, 25)
  const rig = []
  pivot.traverse((b) => {
    if (b.isBone) rig.push([b, b.position.clone(), b.quaternion.clone()])
  })
  const walk = stride(e, pivot)
  const body = new Float64Array(15),
    previous = new Float64Array(15),
    leading = new Float64Array(15)
  const result = { body, landing: 0 }
  const freePalm = new Float64Array(3)
  let supporting = false,
    carry = 0
  let prior = null,
    weapon = -1,
    join = -1,
    duration = 0.09,
    lastLook = e.a,
    stopped = -1,
    live = false,
    eyes = 0
  const look = (s, m) => {
    const t = s.time
    // Continue watching the opponent between blows while stepping away or
    // circling it. The aim of an already committed strike cannot drift.
    const foe = (m || prior)?.target
    const age = m ? t - m.start - m.wind : 0
    const victim = foe && s.en?.find((x) => x.id === foe && x.hp > 0)
    if (m) {
      stopped = t
      lastLook = m.a ?? e.a
      if (age > 0.048 && victim) lastLook += delta(lastLook, heading(e, victim)) * beat(age, 0.048, 0.255)
    } else if (foe && victim && t - stopped < 0.11) lastLook = heading(e, victim)
    const h = m || t - stopped < 0.098 ? lastLook : e.a
    const rip = e.reply,
      weight = rip && t >= rip.at ? envelope(t - rip.at, 0, 0.05, 0.293) : 0
    return h + delta(h, rip?.a ?? h) * weight
  }
  return {
    look,
    get phase() {
      return walk.phase
    },
    pose(s, dt, angle, scale, t) {
      for (const [b, q, r] of rig) {
        b.position.copy(q)
        b.quaternion.copy(r)
      }
      faceFrame(pivot)
      const m = e.motion,
        tag = m?.tag ?? s.save.weapon,
        vault = m?.name === 'vault'
      const special =
        m?.skill || m?.name === 'spin' || m?.name === 'smite' || m?.name === 'seal' || m?.name === 'lance'
      const pattern = vault ? 4 : special ? 3 : (m?.turn ?? 0)
      const elapsed = m ? s.time - m.start : 0,
        age = m ? elapsed - m.wind : -3
      const time = m ? clamp(age < 0 ? elapsed / m.wind : 1 + age / Math.max(0.001, m.dur - m.wind), 0, 2) : 0
      const power = m ? beat(time, 0, 0.34) * (1 - beat(time, 1.33, 2)) : 0
      if (weapon !== tag || (m && m !== prior)) {
        if (live) {
          previous.set(body)
          join = t - (m ? Math.min(dt, elapsed) : 0)
          duration = m ? Math.min(0.117, m.wind * (tag === 0 && pattern === 1 ? 0.686 : 0.57)) : 0.181
        }
        weapon = tag
      }
      if (m) prior = m
      live = true
      const gait = walk.sample(dt, angle, scale)
      const { drive, bob, shift, go, forward, side, fast, turn, rushing, landing, brake, reach } = gait
      const keys = techniques[tag][pattern]
      if (m) {
        // Draw the sword directly out of the previous cut. The first knot
        // already eases in. Applying that ease twice cost half the backswing.
        const from = t - join < duration ? keys[1][0] * 0.79 : 0
        readForm(keys, Math.max(time, from), body)
        carry = 0
      } else body.set(guard[tag])
      const rest = 1 - power,
        ready = rest * go,
        drop = rest * rushing
      const breath = Math.sin(t * 2.71) + 0.27 * Math.sin(t * 4.71 + 0.27)
      const breathe = rest * (1 - 0.71 * go) * (1 - rushing)
      const recoil = envelope(0.27 - (e.hit || 0), 0, 0.064, 0.27) * (1 - 0.68 * power)
      const sideStep = side * go
      // Offset the weight before moving the shoulders. The leg cycle is never
      // scaled down when a moving strike takes ownership of both arms.
      body[1] +=
        breathe * (3.1 * breath + 1.74 * Math.sin(1.49 * t)) +
        rest * drive * (tag === 0 ? 15 : 7) +
        sideStep * 11 * rest
      body[2] +=
        2.54 * breath * breathe +
        ready * (4 + fast * 9) * forward +
        (36 - 16 * reach) * drop * forward -
        11 * brake +
        11 * landing -
        18 * recoil
      body[3] +=
        breathe * 1.79 * Math.cos(2.36 * t) -
        sideStep * (8 + fast * 7) -
        15 * rushing * side +
        8 * turn +
        rest * shift * 3.5 -
        11 * recoil
      body[4] +=
        0.7 * breath * breathe +
        go * (2.71 * rest + 1.4) -
        bob * (1.63 + 2.16 * fast) * (1 - 0.43 * power) +
        rushing * (8.4 - 4 * Math.sin(pi * reach)) +
        brake * 4.6 +
        landing * 6.1 +
        recoil * 3
      body[5] = body[5] * (1 - 0.39 * go) + ready * forward * 2.9 + drop * forward * 6.1 - 3.8 * recoil
      body[6] += 1.62 * shift + turn * 1.46 + sideStep * 2.11
      body[7] += breathe * (3.4 * breath + 1.4 * Math.sin(5.2 * t)) + rest * drive * 5
      body[8] += breathe * 4.43 * Math.sin(2.71 * t - 0.51) + rest * bob * 3
      body[9] += breath * 1.7 * breathe + shift * 2 * rest
      body[10] += breathe * 1.95 * Math.sin(t * 2.71 - 0.39) - bob * 2.3 * rest
      body[11] += breath * 1.76 * breathe
      body[12] += breath * 1.12 * breathe
      body[13] -= breathe * 1.73 * Math.sin(t * 2.71 + 0.41)
      body[14] += breath * 2.17 * breathe
      if (tag === 0 || tag === 3) {
        body[7] += tag === 0 ? -62 * ready - (72 + 18 * reach) * drop : -39 * ready
        body[8] += tag === 0 ? 9 * ready + (5 + 14 * reach) * drop : -20 * ready - 32 * drop
        body[9] -= ready * 1.3 + 3.72 * drop
        body[10] += ready * 2 + rest * drive * 4.8 - 2 * drop
        body[11] += rest * (15 * drive * forward - 13 * go) - 16 * drop
        body[12] += ready * 1.78 + rest * 3 * shift
        body[13] += ready * 4.83 - 7 * rest * drive + 9 * drop
        body[14] += rest * (-17 * drive * forward - 13 * go) + (8 + 10 * reach) * drop
      } else {
        body[7] += (tag === 1 ? 2 : -22) * ready
        body[8] -= (tag === 1 ? 21 : 12) * ready + 22 * drop
        body[9] += 2 * rest * drive
        body[10] += 3 * ready - 3 * drop
        body[11] += 3 * rest * drive - 4 * drop
      }
      // Keep the rear leg and weapon loaded through the brief interval
      // between chained attacks. Settle out if the target dies or departs.
      if (m || (prior && weapon === prior.tag)) {
        const link = m || prior,
          after = s.time - link.start - link.dur
        if (m && pattern < 2 && time > 1.28 && m.target && s.save.weapon === tag) {
          const foe = s.en?.find((x) => x.id === m.target && x.hp > 0)
          if (foe) carry = beat(time, 1.31, 1.96)
        }
        if (carry > 0 && link.turn < 2 && after < 0.214) {
          readForm(techniques[tag][link.turn + 1], 0.399, leading)
          const w = carry * 0.72 * (1 - beat(after, 0.036, 0.214))
          for (let j = 1; j < 15; j++) body[j] = lerp(body[j], leading[j], w * (j >= 4 && j <= 6 ? 0.43 : 1))
        }
      }
      // Keep a parry in its own upper body layer. This can coincide with a
      // queued attack and must not reschedule it or spend its cooldown.
      const r = e.reply,
        h = r ? s.time - r.at : 5
      const parry = r?.kind === 'counter',
        guarding = r?.kind === 'guard'
      const reply = h >= 0 && h < 0.39 ? envelope(h, 0, parry ? 0.055 : 0.097, 0.39) : 0
      const accent = reply * (1 - 0.56 * power)
      if (accent) {
        const sign = parry ? 1 : -1
        body[1] = lerp(body[1], sign * 28, accent)
        body[2] = lerp(body[2], guarding ? 23 : 5, accent)
        body[4] += 5 * accent
        body[5] += sign * 4 * accent
        body[7] = lerp(body[7], guarding ? 58 : parry ? 16 : -69, accent)
        body[8] = lerp(body[8], parry ? 31 : 54, accent)
        body[9] = lerp(body[9], -11, accent)
        body[10] = lerp(body[10], guarding ? -14 : -1, accent)
        body[11] = lerp(body[11], parry ? 31 : 19, accent)
        body[13] = lerp(body[13], guarding ? 1 : -5, accent)
        body[14] = lerp(body[14], guarding ? 29 : -10, accent)
      }
      if (t - join < duration) {
        const u = ease((t - join) / duration)
        for (let j = 1; j < 15; j++) body[j] = lerp(previous[j], body[j], u)
      }
      // The free arm follows a weight change with a short delay. The casting
      // hand tightens up into contact. Do not soften the two-handed grips.
      if (tag === 0 || tag === 3) {
        const k = 1 - Math.exp(-dt * (tag === 3 && special ? 51 : 29))
        for (let j = 0; j < 3; j++) {
          if (supporting) body[12 + j] = lerp(freePalm[j], body[12 + j], k)
          freePalm[j] = body[12 + j]
        }
        supporting = true
      } else supporting = false
      const yaw = body[1],
        pitch = body[2],
        bank = body[3]
      let pre = 0
      if (m) {
        // The hips drive the turn slightly ahead of the edge. Shoulders briefly
        // resist, then catch up. Keep that torsion bounded on fast weapons.
        readForm(keys, Math.min(2, time + 0.138), leading)
        pre = clamp((leading[1] - yaw) * 0.37, -15, 15) * beat(elapsed, 0, 0.081) * (1 - beat(time, 1.79, 2))
      }
      const pivotYaw = clamp(yaw * 0.41 + pre + sideStep * 20 - 10 * drive + 9 * turn, -44, 44)
      const catchUp = yaw - pivotYaw
      translate(pelvis, pivot, body[6] * 0.01, -body[4] * 0.01, body[5] * 0.01)
      rotate(pelvis, pitch * 0.27, pivotYaw, bank * 0.26)
      rotate(spine, pitch * 0.36, catchUp * 0.45, bank * 0.33)
      rotate(back, pitch * 0.27, catchUp * 0.35, bank * 0.29)
      rotate(chest, pitch * 0.1, catchUp * 0.2, bank * 0.12)
      const focus = clamp(delta(angle, look(s, m)) / rad, -24, 24)
      eyes = lerp(eyes, focus, 1 - Math.exp(-dt * 18))
      const gaze = eyes + turn * 12 - yaw * 0.78
      rotate(neck, 3 - 0.36 * pitch, 0.56 * gaze, -0.32 * bank)
      rotate(head, -1 - 0.32 * pitch - 6 * recoil, 0.44 * gaze, -0.28 * bank)
      neckStop()
      headStop()
      // Fold over the ascent and extend before contact. A height cutoff
      // tucked the knee almost completely during the first three frames.
      const air =
        vault && e.elevation > 0 ? beat(elapsed, 0.033, m.wind * 0.38) * (1 - beat(time, 0.678, 1)) : 0
      const down = vault ? beat(time, 0.6, 0.967) : 0
      const contact =
        age >= 0 ? 1 - beat(age, 0.018, 0.178) : beat(elapsed / Math.max(0.001, m?.wind || 1), 0.62, 1)
      const load = m ? envelope(time, 0.08, 0.63, 1.07) : 0
      const edge = m ? envelope(time, 0.62, 1, tag === 2 ? 1.39 : 1.44) : 0
      Object.assign(result, {
        tag,
        time,
        power,
        age,
        load,
        air,
        down,
        vault,
        turn: yaw,
        lean: pitch,
        lead: tag === 1 || tag === 2 || pattern === 1 ? 1 : -1,
        amount: power,
        coat: go,
        side: sideStep + rushing * side,
        run: gait.free,
        flare: Math.max(contact, load * 0.44, reply),
        counter: parry ? reply : 0,
        trail: Math.max(edge * (tag === 1 || tag === 3 ? 0.55 : 1), parry ? reply : 0.18 * reply),
        roll: (tag === 0 ? 128 : tag === 2 ? 151 : 66) + bank * 0.8 + (tag === 0 && pattern === 1 ? -54 : 0),
      })
      walk.feet(result)
      return result
    },
  }
}
