import { clamp } from './world.js'

const { sin, cos, PI, exp } = Math

const pulse = (t, a, b) => sin(PI * clamp((t - a) / (b - a), 0, 1))

const peak = (t, at, width) => exp(-(((t - at) / width) ** 2))

const smooth = (x) => x * x * (3 - 2 * x)

const cadence = [11.4, 12.5, 10.3, 8.5, 10.1, 12.2, 9.3, 8, 14.3, 10.8]

const wag = [0.24, 0.47, 0.28, 0.22, 0.39, 0.28, 0.41, 0.51, 0.34, 0.32]

const rigs = new WeakMap()

function rig(model) {
  if (!rigs.has(model)) {
    const parts = {
      eyes: [],
    }
    model.traverse((m) => {
      m.name && (parts[m.name] = m)
      m.morphTargetInfluences && parts.eyes.push(m)
    })
    rigs.set(model, parts)
  }
  return rigs.get(model)
}

export function pose(model, t, speed = 0, bite = 0, boost = 0, extra = {}) {
  const r = rig(model),
    kind = model.userData.kind
  const quad = 3 === kind || 4 === kind || 7 === kind,
    shy = 0 === kind || 1 === kind,
    heavy = 3 === kind || 7 === kind
  const { belly, head, jaw, tail } = r,
    { tall, forward, headSize } = head.userData
  const { dt = 0.016, beat = 0, split = 0, glide = !1, turn = 0, display = !1 } = extra
  const effort = clamp(0.46 * speed, 0, 1)
  if (void 0 === r.run) {
    r.run = effort
    r.phase = 3 * t
    r.bank = 0
  }
  r.run += (effort - r.run) * (1 - exp(19 * -dt))
  r.bank += (clamp(turn, -0.8, 0.8) - r.bank) * (1 - exp(10 * -dt))
  const running = r.run,
    idle = 1 - running
  r.phase += dt * cadence[kind] * (0.78 + 0.22 * clamp(speed / 3, 0, 2.4))
  const phase = r.phase,
    step = sin(phase),
    beatStep = cos(2 * phase)
  const breath = sin(3.1 * t),
    cycle = (t + 0.227 * kind) % 5.43
  const curious = pulse(cycle, 1.06, 2.77) - 0.61 * pulse(cycle, 3.87, 4.91)
  const wave = pulse(cycle, 2.71, 3.63) * idle
  const blink = clamp(
    peak(cycle, 0.412, 0.065) +
      peak(cycle, 3.71, 0.079) +
      0.92 * peak(cycle, 3.946, 0.063) +
      peak(bite, 0.474, 0.082),
    0,
    1,
  )
  for (const eye of r.eyes) {
    eye.morphTargetInfluences[0] = smooth(blink)
    eye.visible = blink < 0.87
  }
  for (const s of [-1, 1]) {
    r['lash' + s].visible = blink >= 0.87
  }
  const open = pulse(bite, 0.041, 0.492),
    gulp = pulse(bite, 0.385, 0.768),
    after = pulse(bite, 0.704, 0.894)
  const wind = boost ? peak(boost, 0.61, 0.047) : 0,
    stretch = boost ? pulse(boost, 0.05, 0.59) : 0
  const flight = glide ? pulse(glide, 0, 0.3) : 0
  const land = beatStep * running * 0.044 + 0.19 * wind + 0.06 * beat + 0.18 * split
  const lift = running * (heavy ? 0.069 : 0.108) * Math.max(0, 0.26 - beatStep) + 0.61 * flight
  const sway = sin(phase - 0.31) * running
  const inflate = 0.37 * gulp - 0.087 * after
  belly.scale.set(
    1 + inflate + land + 0.022 * breath,
    1 + 0.8 * inflate - land + 0.023 * breath,
    1 + 0.53 * inflate + 0.16 * stretch,
  )
  belly.rotation.z = 0.065 * sway + 0.026 * idle * breath - 0.22 * r.bank
  belly.position.y = 0.58 + 0.022 * breath - 0.039 * land
  const headLag = sin(2 * phase - 0.877) * running
  head.rotation.x =
    0.009 +
    0.047 * breath * idle +
    0.086 * headLag +
    1.77 * open -
    0.187 * stretch +
    0.17 * gulp -
    0.126 * beat +
    0.087 * wave
  head.rotation.z = idle * curious * 0.153 + 0.079 * sway + 0.194 * gulp + -0.103 * after - 0.21 * r.bank
  head.rotation.y = idle * curious * 0.215 - 0.419 * r.bank + 0.054 * sin(phase) * running
  head.position.z = -forward - 0.798 * open + 0.101 * gulp - 0.257 * stretch - 0.087 * running
  head.position.y =
    tall +
    0.023 * breath -
    0.048 * headLag -
    0.202 * wind -
    0.183 * stretch -
    0.076 * beat +
    0.123 * after -
    0.115 * gulp +
    0.1 * wave
  const chomp = headSize * (1 + 0.384 * open + 0.031 * beat)
  head.scale.set(
    chomp * (1 + 0.218 * gulp + 0.35 * land),
    chomp * (1 - 0.117 * gulp - 0.23 * land),
    chomp * (1 + 0.067 * gulp),
  )
  display || (head.rotation.x += (1 - open) * (0.138 + 0.416 * (extra.facing || 0) + 0.126 * idle * wave))
  jaw.rotation.x = -1.14 * open
  tail.rotation.y =
    (0 === kind ? 0.12 : 0.29) * sin(3.22 * t) * idle +
    running * wag[kind] * sin(phase - (heavy ? 1.65 : 1.18)) +
    0.47 * r.bank +
    0.225 * gulp
  tail.rotation.x = -0.108 * breath - 0.1 * headLag - 0.113 * stretch
  for (const side of [-1, 1]) {
    const wing = r['wing' + side],
      arm = r['arm' + side],
      leg = r['leg' + side]
    const stride = step * side * running
    if (wing) {
      wing.rotation.z =
        side *
        (0.08 +
          0.112 * sin(4.3 * t) * idle +
          running * (5 === kind ? 0.52 * sin(2 * phase - 0.69) : 0.324 * sin(phase - 0.69)) +
          0.79 * open +
          0.509 * flight -
          0.31 * stretch +
          0.35 * wave)
      wing.rotation.y = -side * (0.32 * stretch + 0.09 * sway)
      wing.rotation.x = 0.28 * -running - 0.22 * flight
    }
    leg.rotation.x = 0.46 * -stride + 0.37 * flight
    leg.position.z = 0.209 + 0.154 * stride
    leg.position.y = 0.386 + 0.124 * Math.max(0, cos(phase) * side) * running - 0.028 * land
    const paw = shy && 1 === side ? wave : 0
    arm.rotation.x =
      stride * (quad ? 0.58 : 0.45) + 0.41 * flight + 0.187 * gulp + 0.058 * idle * breath + 1.03 * paw
    quad && (arm.position.y = 0.546 + 0.128 * Math.max(0, -cos(phase) * side) * running)
    arm.rotation.z = side * (0.09 * running + 0.45 * open + 0.33 * flight + paw * (0.56 + 0.201 * sin(30 * t)))
    quad || (arm.rotation.y = side * (0.03 * idle - 0.23 * running))
  }
  if (display) {
    model.rotation.z = 0.013 * breath
    if (0 === kind || 2 === kind || 1 === kind) {
      for (const s of [-1, 1]) {
        const hand = r['arm' + s]
        hand.rotation.y -= s * (2 === kind ? 0.411 : 0.15)
        hand.rotation.x -= 2 === kind ? 0.44 : 0
      }
    }
  }
  return lift + 0.248 * gulp + 0.043 * split
}
