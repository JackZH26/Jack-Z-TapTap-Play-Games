import { Quaternion, Vector3 } from 'three'
import { faceFrame, plant, rotate, translate } from './limbs.js'
import { jointLimit } from './bearing.js'
import { scores, strokeName, beat, sample, accents, endTime } from './strokes.js'

const pi = Math.PI
const v = () => new Vector3(),
  q = () => new Quaternion()
const norm = (x) => Math.max(0, Math.min(1, x))
const soft = (x) => {
  x = norm(x)
  return x * x * (3 - 2 * x)
}
const ramp = (x, a, b) => soft((x - a) / (b - a))
const a = v()
const stance = {
  // yaw, pitch, roll, sink, grip azimuth + elevation, side, height, reach
  dead: [-15, 18, 7, 5, -61, -39, -28, -28, 10],
  elite: [-28, 5, 2, 4, -49, 58, -15, -10, 21],
  archer: [-26, 11, 5, 6, 17, 14, -12, -13, 13],
  witch: [19, 12, -5, 5, -43, 68, -24, -14, 14],
  heavy: [-17, 10, 6, 6, -60, 49, -24, -7, 12],
  severin: [-15, 4, 1, 3, -62, 69, -24, -16, 18],
  bell: [-24, 15, 3, 7, -59, 43, -16, -10, 23],
  king: [-28, 10, 8, 7, 7, 24, -13, -10, 24],
  mother: [12, -4, -6, 2, -68, 64, -22, -15, 10],
  demon: [-31, 12, 5, 6, -76, 31, -23, -9, 13],
}
function reaction(e, time) {
  const r = e.recoil
  if (!r || time - r.at > 0.346) return 0
  const t = time - r.at
  return (beat(t, 0.072, 0.072, 0.176) - 0.21 * beat(t, 0.234, 0.098, 0.112)) * r.force
}
function biped(model, e, pivot) {
  const get = (k) => model.getObjectByName('mixamorig' + k)
  const pelvis = get('Hips'),
    spine = get('Spine'),
    back = get('Spine1'),
    shoulders = get('Spine2'),
    neck = get('Neck'),
    head = get('Head')
  const limitNeck = jointLimit(neck, 38),
    limitHead = jointLimit(head, 26)
  const legs = [-1, 1].map((sign) => {
    const pre = sign > 0 ? 'Left' : 'Right'
    return ['UpLeg', 'Leg', 'Foot'].map((name) => get(pre + name))
  })
  const feet = [v(), v()]
  const body = new Float64Array(15),
    chosen = new Float64Array(15)
  const type = e.arm || (e.boss ? e.model : e.kind)
  const neutral = stance[type]
  const p = {
    body,
    amount: 0,
    flare: 0,
    roll: 0,
    turn: 0,
    pitch: 0,
    riposte: 0,
    bind: 0,
    coat: 0,
    landing: 0,
    trail: 0,
  }
  const caster = ['severin', 'mother', 'witch'].includes(type)
  const both = ['bell', 'king', 'demon', 'elite', 'archer'].includes(type)
  const freq =
    type === 'bell' ? 1.94 : type === 'mother' ? 1.77 : e.boss ? 2.61 : type === 'dead' ? 3.72 : 3.02
  let strafe = 0,
    linger = null
  return (s, dt, run, fallen) => {
    if (!neutral || !pelvis) return null
    faceFrame(pivot)
    const t = s.time,
      u = (s.started === false && !s.won ? s.clock : t) * freq + (e.id || 0) * 1.782,
      inhale = Math.sin(u),
      exhale = Math.sin(u - 0.71)
    if (e.motion) linger = e.motion
    else if (
      e.stagger > 0 ||
      e.cc > 0 ||
      s.final ||
      fallen ||
      (linger && t - linger.start >= endTime(strokeName(e, linger), linger))
    )
      linger = null
    const m = linger,
      time = m ? t - m.start : 0
    const stroke = m ? strokeName(e, m) : ''
    // Raid advances a new warning on the step it is issued. Center the pose
    // on that step, including the tide lance that lands before the drift ends.
    const contact = m ? m.wind - (type === 'mother' ? 0.05 : 0) - 1 / 180 : 1
    const age = m ? time - contact : 0,
      ratio = time / contact
    const tail = m ? endTime(stroke, m) : 0
    const trailing = m?.returning
    const power = m
      ? (trailing ? 1 : ramp(time, 0, Math.min(0.226, m.wind * 0.24))) *
        ramp(tail - time, 0.006, Math.min(0.271, (tail - contact) * 0.72))
      : 0
    const recover = fallen ? 1 - soft(fallen / 0.35) : 1
    const pace = m?.drive?.style === 'stride' ? Math.sin(pi * norm((time - 0.089) / (m.wind - 0.089))) : 0
    const gait = run * (1 - power) + pace
    const wave = run * Math.sin(9.74 * t + (e.id || 0)),
      shudder = reaction(e, t) * (e.boss ? 0.56 : 1) * (1 - 0.61 * power)
    const rx = (e.recoil?.forward || 0) * shudder,
      rz = (e.recoil?.side || 0) * shudder
    const flinch = e.flinch,
      down = flinch && e.stagger > 0 ? ramp(t - flinch.start, 0, 0.173) * soft(e.stagger / 0.305) : 0
    const bend = down * (0.88 + 0.12 * Math.cos(9.83 * (t - (flinch?.start || 0))))
    const guard = e.boss && s.final && !fallen ? 1 : 0
    const sag = Math.max(guard, bend)
    strafe += ((e.strafe || 0) - strafe) * (1 - Math.exp(-dt * 16))
    const [yaw, pitch, roll, dip, az, el, x, y, z] = neutral
    const rest = 1 - power
    body[1] = yaw + exhale * 5.7 + 6 * wave + strafe * 18
    body[2] = pitch + 2.95 * inhale + 5.9 * gait
    body[3] = roll + 3.15 * exhale - 8.1 * strafe
    body[4] = dip + 0.99 * inhale + 1.3 * gait
    body[5] = 1.75 * exhale + 2 * wave
    body[6] = 1.83 * Math.cos(u * 0.66)
    body[7] = az + exhale * 6.2 + 9 * wave
    body[8] = el + inhale * 6.45 + 7 * wave - 12 * gait
    body[9] = x - 2 * inhale + wave
    body[10] = y + 3.18 * exhale + 4.3 * wave
    body[11] = z + 2.5 * inhale - 4 * wave
    body[12] = caster ? 26 + 3 * exhale : 21 + 3 * wave
    body[13] = caster ? -15 + 5 * inhale : -25 + 4.6 * exhale
    body[14] = (caster ? 16 : 10) - 8 * wave
    let echo = 0
    if (power > 0) {
      sample(scores[stroke], age < 0 ? ratio : 1 + age, chosen)
      echo = accents(stroke, m, time, chosen)
      for (let j = 1; j <= (both ? 11 : 14); j++) body[j] = body[j] * rest + power * chosen[j]
    }
    // Cinematic hit stop freezes these curves as well as the damage clock.
    body[1] += 10 * rz + sag * (-24 + 7 * exhale)
    body[2] += -17 * rx + 39 * sag
    body[3] += 14 * rz + 13 * sag
    body[4] += 2.9 * shudder + 16 * sag
    body[5] += 6 * sag - 5 * rx
    body[6] -= 5 * rz + 4 * sag
    body[7] -= sag * 21
    body[8] -= (el + 34) * sag - 18 * rx
    body[10] -= 17 * sag + 3 * rx
    body[11] += 4 * sag
    const lean = body[2] * recover,
      spin = body[1] * recover,
      bank = body[3] * recover
    const drop = body[4] * 0.01 * recover,
      ride = body[5] * 0.01 * recover,
      slip = body[6] * 0.01 * recover
    const style = m?.drive?.style
    const aerial = style === 'leap' ? norm((e.elevation || 0) / (m.drive.height || 1)) : 0
    const thrust = stroke === 'sabre',
      arc = stroke === 'crown' || stroke === 'chime' || stroke === 'sickle' || stroke === 'backlash'
    const slowStep = stroke === 'heavy' || stroke === 'bell' || stroke === 'elite'
    const lead = stroke === 'chime' || stroke === 'elite' || thrust ? -1 : 1
    for (let i = 0; i < 2; i++) pivot.worldToLocal(legs[i][2].getWorldPosition(feet[i]))
    const base = pivot.worldToLocal(pelvis.getWorldPosition(a)).z
    translate(pelvis, pivot, slip, -drop, ride)
    // The pelvis leads the hands by a few frames at release.
    const whorl =
      power * (arc ? 16 : 6) * beat(age, -0.108, 0.165, 0.127) * (stroke === 'chime' || trailing ? -1 : 1)
    rotate(pelvis, 0.29 * lean, 0.41 * spin + whorl, 0.29 * bank)
    rotate(spine, 0.41 * lean, 0.32 * spin - 0.52 * whorl, 0.36 * bank)
    rotate(back, 0.3 * lean, 0.27 * spin - 0.48 * whorl, 0.35 * bank)
    rotate(shoulders, 1.4 * exhale, 1.6 * exhale, -1.3 * inhale)
    rotate(neck, -0.33 * lean + 17 * sag, -0.43 * spin, -0.27 * bank)
    rotate(head, -0.28 * lean - 7 * rx, -0.27 * spin + 12 * rz, -0.36 * bank)
    limitNeck()
    limitHead()
    const step = m ? ramp(ratio, slowStep ? 0.48 : 0.56, slowStep ? 0.935 : 0.95) : 0
    const lift = m
      ? beat(ratio, slowStep ? 0.72 : 0.77, slowStep ? 0.23 : 0.21, slowStep ? 0.21 : 0.18) * power
      : 0
    const ground = 1 - 0.94 * pace
    const spread = arc ? 0.075 : caster ? 0.017 : 0.041
    const stepSize = thrust ? 0.276 : arc ? 0.142 : caster ? 0.11 : 0.18
    const brace = m ? power * (trailing ? 1 : ramp(ratio, 0.06, 0.42)) : 0
    for (let i = 0; i < 2; i++) {
      const sign = i ? 1 : -1,
        front = sign === lead
      const foot = feet[i]
      // Lock the supporting shoe as the pelvis travels. Free the lead shoe
      // only for the gather, then land it before the weapon arrives.
      const stride = front ? stepSize * step : thrust ? -0.16 : -0.054
      const height = front ? lift * (slowStep ? 0.136 : 0.079) : step * 0.033 * power
      foot.x = foot.x * (1 - brace) + sign * (0.108 + spread) * brace
      foot.z = foot.z * (1 - brace) + (base + stride + (front ? 0.024 : -0.02)) * brace
      foot.y += height
      if (Math.abs(strafe) > 0.01) {
        const slide = foot.z - base
        foot.x += slide * strafe * 0.81
        foot.z -= slide * Math.abs(strafe) * 0.81
      }
      if (aerial) {
        foot.y += aerial * (front ? 0.3 : 0.123)
        foot.z += aerial * (front ? 0.17 : -0.19)
      }
      plant(
        legs[i],
        pivot,
        foot,
        recover * ground,
        sign,
        1,
        front ? lift * 9 : step * power * 26,
        spin * (front ? 0.11 : 0.3),
      )
    }
    p.turn = spin
    p.pitch = lean
    p.roll = bank
    p.sink = drop
    p.ride = ride
    p.slip = slip
    p.amount = power * recover
    p.bind = power * step
    p.lean = lean
    p.coat =
      (inhale * 0.068 +
        power * (beat(ratio, 0.74, 0.44, 0.29) * 0.58 - beat(age, 0.066, 0.089, 0.293) * 0.24)) *
      (1 - sag)
    p.flare = power * (beat(age, -0.027, 0.254, 0.15) + echo * 0.6)
    p.landing = Math.max(0, (flinch?.height || 0) * (1 - ramp(t - (flinch?.start || 0), 0, 0.176)))
    p.trail = power * Math.max(beat(age, 0.018, arc ? 0.225 : 0.182, arc ? 0.212 : 0.161), echo * 0.57)
    p.sag = sag
    p.id = stroke
    p.ratio = ratio
    p.age = age
    return p
  }
}

function quadruped(model, e, pivot) {
  const get = (k) => model.getObjectByName(k)
  const root = get('root'),
    spine = get('spine2'),
    chest = get('chest'),
    neck = get('neck1'),
    head = get('head'),
    jaw = get('jaw_01')
  const tail = ['tail2', 'tail3', 'tail4'].map(get),
    ears = ['earR_01', 'earL_01'].map(get)
  const limbs = []
  for (const front of [true, false])
    for (const side of ['R', 'L']) {
      const names = front
        ? ['clavicle', 'frontLwr', 'frontHorselink', 'frontFoot']
        : ['rearLwr', 'rearLeg', 'rearHorselink', 'rearFoot']
      const chain = names.map((n) => get(n + side + (n === 'rearLeg' ? '_02' : '')))
      limbs.push({ front, sign: side === 'R' ? -1 : 1, chain, goal: v(), ankle: v() })
    }
  const p = { amount: 0, landing: 0 }
  return (s, dt, run, fallen) => {
    faceFrame(pivot)
    const m = e.motion,
      elapsed = m ? s.time - m.start : 0,
      age = m ? elapsed - m.wind : 0
    const x = m ? elapsed / m.wind : 0
    const weight = m ? ramp(elapsed, 0, 0.121) * ramp(m.dur - elapsed, 0.01, 0.228) : 0
    const bunch = weight * beat(x, 0.474, 0.455, 0.141)
    const extend = weight * beat(x, 0.742, 0.202, 0.268)
    const bite = weight * beat(x, 0.975, 0.183, 0.117)
    const land = weight * beat(age, 0.077, 0.093, 0.181)
    const snarl = weight * (0.72 * beat(x, 0.472, 0.45, 0.33) + beat(x, 0.87, 0.25, 0.14))
    const f = e.flinch,
      dazed = f ? ramp(s.time - f.start, 0, 0.15) * soft(e.stagger / 0.24) : 0
    const reactionAmt = reaction(e, s.time)
    const breathe = Math.sin(4.12 * (s.started === false ? s.clock : s.time) + (e.id || 0))
    const willing = (1 - weight) * (1 - run) * (1 - soft(fallen / 0.18))
    const tuck = 0.183 * bunch + 0.15 * land + 0.21 * dazed
    for (const { chain, goal, ankle } of limbs) {
      pivot.worldToLocal(chain[2].getWorldPosition(goal))
      pivot.worldToLocal(chain[3].getWorldPosition(ankle))
    }
    translate(
      root,
      pivot,
      0,
      -tuck + 0.021 * breathe * willing,
      -0.198 * bunch + 0.075 * extend + 0.099 * bite - 0.093 * reactionAmt,
    )
    rotate(spine, 9 * bunch - 14 * extend + 11 * bite + 4 * land, 6 * breathe * willing, 4 * reactionAmt)
    rotate(chest, -7 * bunch - 6 * extend + 7 * bite + 8 * dazed, 0, 3 * breathe)
    rotate(
      neck,
      -24 * bunch - 8 * extend + 4 * bite + 12 * land - 23 * reactionAmt,
      -9 * willing * breathe,
      6 * breathe,
    )
    rotate(
      head,
      -6 * snarl - 6 * extend - 12 * bite - 12 * land - 8 * willing * breathe,
      11 * land - 12 * reactionAmt,
      7 * snarl,
    )
    rotate(jaw, 43 * snarl + 6 * (1 + breathe) * willing - 5 * bite)
    for (let i = 0; i < 3; i++) {
      const flutter = Math.sin(5.59 * s.time - 0.83 * i)
      rotate(tail[i], -26 * extend + 18 * bunch + 22 * land, flutter * (17 - i * 3.3))
    }
    for (let i = 0; i < 2; i++)
      rotate(ears[i], -24 * extend + 22 * land, 0, (i ? 1 : -1) * (19 * snarl + 7 * breathe))
    for (const { chain, goal, ankle, sign, front } of limbs) {
      const drive = norm(weight + willing * 0.72 + dazed)
      const dtip = front ? 0.48 + sign * 0.062 : -0.504 - sign * 0.096
      const step = front
        ? 0.386 * extend + 0.142 * bite + 0.153 * land
        : -0.436 * extend - 0.26 * bite + 0.07 * bunch
      const lift = front ? 0.22 * extend + 0.046 * snarl : 0.164 * extend + 0.046 * bite
      // Place the carpal joint above the paw, not the other way around.
      const legZ = goal.z - ankle.z,
        legY = goal.y - ankle.y
      goal.x = sign * (front ? 0.21 : 0.226) + (front ? 0.09 : 0.062) * bunch
      goal.y = legY + 0.104 + lift
      goal.z = legZ + dtip + step
      plant(chain, pivot, goal, drive, sign, front ? -1 : 1, front ? -27 * extend + 19 * land : 37 * extend)
    }
    p.amount = weight
    p.landing = (f?.height || 0) * (1 - ramp(s.time - (f?.start || 0), 0, 0.16))
    return p
  }
}

// Restore the last raw mixer result before advancing. PropertyMixer may
// skip identical samples on hit stop, at clip boundaries or when offscreen.
// No solver output is ever fed back as the next frame's animation input.
export function createChoreography(e, model, pivot) {
  const channels = []
  model.traverse((b) => {
    if (b.isBone)
      channels.push({
        bone: b,
        position: b.position.clone(),
        base: b.quaternion.clone(),
        rotation: b.quaternion.clone(),
      })
  })
  const hound = e.kind === 'hound'
  const animate = hound ? quadruped(model, e, pivot) : biped(model, e, pivot)
  let last,
    previous,
    bridge = null,
    flying = 0
  return {
    restore(clock, dead, final) {
      // A cancelled strike can be at any point on its arc. Preserve the last
      // visible stance once. Blend that snapshot to the live stagger, then solve
      // the grips on the blended shoulders. No hit boxes survive cancellation.
      if (previous && !e.motion && last && (e.stagger > 0 || e.cc > 0 || dead || final)) {
        bridge = {
          at: clock,
          duration: flying > 0.15 ? 0.208 : 0.156,
          drop: flying,
          body: last.body?.slice(),
          roll: last.roll,
        }
        for (const item of channels) {
          if (!hound && /(?:Arm|Hand)/.test(item.bone.name)) continue
          item.fromQ ??= q()
          item.fromV ??= v()
          item.fromQ.copy(item.bone.quaternion)
          item.fromV.copy(item.bone.position)
        }
      }
      previous = e.motion
      flying = e.elevation || 0
      if (bridge) {
        bridge.alpha = 1 - ramp(clock - bridge.at, 0, bridge.duration)
        if (!bridge.alpha || e.motion) bridge = null
      }
      for (const item of channels) {
        item.bone.position.copy(item.position)
        item.bone.quaternion.copy(item.rotation)
      }
    },
    pose(s, dt, run, dead) {
      const m = e.motion,
        mt = m ? s.time - m.start : 0
      const bind = m ? ramp(mt, 0, 0.17) * ramp(m.dur - mt, 0.015, 0.224) : 0
      for (const { bone, rotation, position, base } of channels) {
        rotation.copy(bone.quaternion)
        position.copy(bone.position)
        if (hound && bind) bone.quaternion.slerp(base, bind)
      }
      last = animate(s, dt, run, dead)
      if (bridge && last) {
        const alpha = bridge.alpha
        for (const { bone, fromQ, fromV } of channels) {
          if (!fromQ) continue
          bone.quaternion.slerp(fromQ, alpha)
          bone.position.lerp(fromV, alpha)
        }
        if (last.body && bridge.body) {
          for (let j = 7; j <= 14; j++) last.body[j] += (bridge.body[j] - last.body[j]) * alpha
          last.roll += (bridge.roll - last.roll) * alpha
        }
        last.landing = bridge.drop * alpha
      }
      return last
    },
  }
}
