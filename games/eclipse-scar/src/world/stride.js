import { Quaternion, Vector3 } from 'three'
import { clamp, delta, lerp } from '../game/dungeon.js'
import { strideLength } from '../game/footing.js'
import { plant } from './limbs.js'

const pi = Math.PI,
  rad = 180 / pi
const soft = (x) => {
  x = clamp(x, 0, 1)
  return x * x * (3 - 2 * x)
}
const pulse = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin((pi * (t - a)) / (b - a)) ** 2)
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt))
const fract = (x) => x - Math.floor(x)

// Advance by measured travel, in skeleton heights. Holding a direction into
// stone will not run the legs. Look and travel may be completely opposed.
export function stride(e, pivot, initial) {
  const get = (k) => pivot.getObjectByName('mixamorig' + k)
  const legs = ['Right', 'Left'].map((side, i) => {
    const chain = ['UpLeg', 'Leg', 'Foot'].map((k) => get(side + k))
    const rest = pivot
      .getWorldQuaternion(new Quaternion())
      .invert()
      .multiply(chain[2].getWorldQuaternion(new Quaternion()))
    return { chain, rest, sign: i ? 1 : -1, goal: new Vector3(), pin: null, stamp: -1, lag: 0 }
  })
  let lastX = e.x,
    lastZ = e.z,
    lastYaw = e.a,
    speed = 0,
    vx = 0,
    vz = 1,
    go = 0,
    f = initial || 0
  let rushing = 0,
    load = 0,
    landing = 0,
    brake = 0,
    turn = 0,
    pivotSide = 0,
    plantTime = 1,
    swept = 0
  const state = {}
  function sample(dt, angle, scale) {
    if (!dt) return state
    const dx = e.x - lastX,
      dz = e.z - lastZ,
      moved = Math.hypot(dx, dz)
    lastX = e.x
    lastZ = e.z
    const dash = e.dash > 0,
      air = e.elevation > 0
    const d = e.running && moved < 1.12 && !dash && !air ? moved : 0
    const velocity = Math.min(11, d / dt)
    const halt = dash || air ? 0 : Math.max(0, speed - velocity - 1)
    brake = Math.max(brake * Math.exp(-dt * 13), Math.min(1, halt * 0.18))
    if (!dash && !air) {
      speed = damp(speed, velocity, 23, dt)
      go = damp(go, soft(velocity / 0.94), velocity > 0.2 ? 21 : 15, dt)
    }
    const fast = soft((speed - 0.75) / 5.7)
    const stride = strideLength(e.pace ?? speed)
    const swivel = delta(lastYaw, angle),
      yawRate = clamp((swivel / dt) * 0.083, -1, 1)
    // When a target changes sides at rest, lead with the inside foot.
    // Let the other heel pivot in place and catch up on the next step.
    const still = !dash && !air && go < 0.31
    plantTime = Math.min(1, plantTime + dt / 0.133)
    if (still) {
      swept = clamp(swept + swivel, -Math.PI, Math.PI)
      if (Math.abs(swept) > 0.24 && plantTime >= 1) {
        pivotSide = pivotSide ? -pivotSide : Math.sign(swept)
        plantTime = 0
        swept = 0
      } else if (Math.abs(yawRate) < 0.03 && plantTime >= 1) {
        pivotSide = 0
        swept = 0
      }
    } else {
      swept = 0
      plantTime = 1
      pivotSide = 0
    }
    for (const l of legs) {
      const moving = l.sign === pivotSide
      l.lag = clamp(
        (l.lag + (still ? swivel : 0)) * Math.exp(-dt * (!still || moving ? 29 : plantTime >= 1 ? 14 : 3)),
        -0.67,
        0.67,
      )
    }
    lastYaw = angle
    turn = damp(turn, yawRate, 19, dt)
    f = e.stride ?? f + Math.min(0.22, d / scale / stride)
    if (d > 0.0001 || dash) {
      const a = dash ? e.move : Math.atan2(dx, dz)
      const blend = go < 0.17 || dash ? 1 : 1 - Math.exp(-dt * 26)
      vx = lerp(vx, Math.sin(a), blend)
      vz = lerp(vz, Math.cos(a), blend)
    }
    const sin = Math.sin(angle),
      cos = Math.cos(angle)
    const side = vx * cos - vz * sin,
      forward = vz * cos + vx * sin
    const was = rushing
    // Reach zero in finite time. A tiny exponential tail used to keep
    // the stance foot unpinned for the rest of the room after one dash.
    load = clamp(load + dt * (dash ? 11.1 : -8.9), 0, 1)
    rushing = soft(load)
    landing = damp(landing, !dash && was > 0.28 ? 1 : 0, dash ? 27 : 18, dt)
    const reach = soft((0.195 - (e.dash || 0)) / 0.177)
    const power = go * (1 - rushing)
    const phase = 2 * pi * (f - 0.088)
    Object.assign(state, {
      f,
      side,
      forward,
      sin,
      cos,
      go: power,
      legs: go,
      turn,
      fast,
      stride,
      rushing,
      landing,
      reach,
      brake,
      drive: Math.cos(phase) * power,
      bob: -Math.cos(2 * phase) * power,
      shift: Math.sin(phase) * power,
      free: Math.max(go, rushing),
      scale,
    })
    return state
  }
  // A stance foot is pinned to a world point. Once unweighted the ankle
  // continues behind the hips, folds, passes the support leg and lands heel first.
  function feet(p) {
    // The legs blend straight from the last stride into the dash. Masking
    // them twice made the supporting knee buckle on the first frame.
    const { side, forward, sin, cos, fast, stride, scale, free, legs: go, reach } = state
    const lat = Math.abs(side),
      hold = lerp(0.48, 0.235, fast) * (1 - 0.24 * lat)
    const half = stride * hold * 0.5
    const { time, power, lead, air, down, vault, tag } = p
    const step = soft((time - 0.31) / 0.6) * (1 - soft((time - 1.3) / 0.57))
    const brace = power * (1 - free)
    const widen = tag === 2 ? 0.043 : tag === 3 ? 0.01 : 0.025
    const reachStep = tag === 1 ? 0.216 : tag === 2 ? 0.144 : 0.13
    const yaw = clamp(p.turn * 0.29, -20, 20)
    for (const leg of legs) {
      const { sign, chain, goal, rest } = leg
      const first = sign === lead
      const lunge = first ? step * reachStep : -(0.028 + step * 0.023)
      let x = sign * (0.104 + widen * brace)
      const stepLift = first ? pulse(time, 0.34, 0.89) + 0.63 * pulse(time, 1.35, 1.96) : 0
      let z = 0.022 + sign * 0.053 + lunge * brace
      if (lead < 0) z -= sign * 0.107 * step * brace
      let lift = stepLift * 0.066 * brace
      let toe = first ? stepLift * 8 * brace : 23 * brace * step
      let twist = sign * 9 + brace * yaw * (first ? 0.48 : 1)
      if (pivotSide === sign) {
        const weight = pulse(plantTime, 0, 1) * (1 - 0.7 * brace)
        lift += 0.073 * weight
        toe += 16 * weight
      }
      if (Math.abs(leg.lag) > 0.0001) {
        const a = -leg.lag * (1 - 0.74 * brace),
          b = Math.cos(a),
          c = Math.sin(a)
        const u = b * x + c * z
        z = b * z - c * x
        x = sign * Math.max(0.036, sign * u)
        twist += a * rad
      }
      if (free > 0.002) {
        const cycle = f + (sign > 0 ? 0.5 : 0),
          u = fract(cycle),
          moving = u >= hold
        const swing = clamp((u - hold) / (1 - hold), 0, 1)
        // The inside foot passes behind the outside foot when strafing.
        const lane = sign * lerp(0.068, 0.14, lat)
        const path = moving
          ? -half +
            2 * half * soft((swing - 0.18) / 0.73) -
            0.102 * fast * pulse(swing, 0, 0.42) +
            0.044 * fast * pulse(swing, 0.7, 1)
          : half - u * stride
        let tx = lane + side * path,
          tz = 0.028 + forward * path + sign * side * 0.11
        if (!moving && go > 0.61 && !rushing && !air) {
          if (leg.stamp !== Math.floor(cycle) || !leg.pin) {
            leg.pin ??= new Vector3()
            leg.pin.set(e.x + (cos * tx + sin * tz) * scale, 0, e.z + (cos * tz - sin * tx) * scale)
            leg.stamp = Math.floor(cycle)
          }
          const dx = (leg.pin.x - e.x) / scale,
            dz = (leg.pin.z - e.z) / scale
          tx += clamp(dx * cos - dz * sin - tx, -0.105, 0.105)
          tz += clamp(dx * sin + dz * cos - tz, -0.133, 0.133)
        } else leg.stamp = -1
        // Never scissor the feet when the player reverses direction mid-strike.
        tx = sign * clamp(tx * sign, 0.031, 0.306)
        const liftOff = pulse(swing, -0.057, 0.805)
        const ankle = moving
          ? (0.05 + 0.079 * fast) * Math.sin(pi * swing) ** 1.3 + 0.051 * fast * liftOff
          : 0
        const roll = moving ? 47 * liftOff * (0.43 + 0.57 * fast) - 11 * pulse(swing, 0.68, 1) : 0
        x = lerp(x, tx, go)
        z = lerp(z, tz, go)
        toe = lerp(toe, roll, go)
        lift = lerp(lift, ankle, go)
        twist = lerp(twist, 5 * sign + side * 28, go)
      }
      if (rushing > 0.001) {
        const l = sign * (0.234 - 0.462 * reach)
        x = lerp(x, sign * 0.114 + side * l, rushing)
        z = lerp(z, 0.032 + forward * l + sign * 0.081 * side, rushing)
        lift = lerp(lift, 0.008 + 0.113 * soft(0.29 - 2 * l) + 0.066 * Math.sin(pi * reach), rushing)
        toe = lerp(toe, 20 - 54 * l, rushing)
        twist = lerp(twist, sign * 12 + side * 27, rushing)
      }
      // Lead knee to the chest, trailing heel tucked. Open the stance just
      // before touchdown so the compression is visible through hit stop.
      if (vault && air) {
        x = lerp(x, sign * 0.12, air)
        z = lerp(z, first ? 0.189 + 0.084 * down : -0.255 + 0.18 * down, air)
        lift = lerp(lift, first ? 0.331 - 0.218 * down : 0.191 - 0.076 * down, air)
        toe = lerp(toe, first ? 15 : 52, air)
      }
      const heel = 0.072 * Math.sin(Math.max(0, toe) / rad)
      goal.set(x, 0.091 + lift + heel, z)
      plant(chain, pivot, goal, 1, sign, 1, toe, twist, rest)
    }
  }
  sample(1 / 90, lastYaw, e.height * 0.91)
  return {
    sample,
    feet,
    get phase() {
      return f
    },
  }
}
