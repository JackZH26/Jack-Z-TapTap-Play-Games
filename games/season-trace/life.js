const { ceil, cos, sin, min, max, tanh, PI } = Math

const smooth = (x) => {
  const u = min(1, max(0, x))
  return u * u * (3 - 2 * u)
}

export function populateTerrace(q) {
  const { actors, n, pop } = q
  const across = ceil(pop / 2),
    down = ceil(pop / (pop <= 6 ? 2 : pop <= 15 ? 3 : 4))
  const free = (a) => a.id > (1 === n ? 0 : 1) && !a.activity
  const start = 1 === n ? 0 : (5 * n + 3 * q.step + q.variant) % pop
  let groups = 0
  for (let i = 0; i < pop && groups < (pop >= 13 ? 2 : 1); i++) {
    const j = (i + start) % pop
    const a = actors[j],
      b = actors[j + 1]
    if (b && free(a) && free(b) && (j + 1) % across !== 0 && (j + 1) % down !== 0) {
      for (const guest of [a, b]) {
        guest.activity = 'chat'
        guest.side = guest === a ? 1 : -1
        guest.dialogue = a.seed
      }
      groups++
    }
  }
  if (n <= 4 || n % 4 !== 1) {
    const walker = actors.findLast(free)
    walker && (walker.activity = 'dog')
  }
  const singles = actors.filter(free)
  1 !== n && singles.sort((a, b) => a.seed - b.seed)
  const plans = ['cafe', 'pace']
  pop >= 10 && plans.push('cafe')
  pop >= 17 && n % 4 === 1 && plans.push('dog')
  for (const [i, a] of singles.entries()) {
    a.activity = plans[i] ?? (a.idx % 3 === 0 ? 'rest' : 'pace')
  }
}

export function terraceMotion(a, baseX, baseY, slot, count, cell, beat, tight) {
  const { activity, seed, size: h } = a
  const time = beat + seed
  const side = slot < (count - 1) / 2 ? 1 : -1
  a.x = baseX
  a.y = baseY + 0.052 * h * sin(seed)
  if ('chat' === activity) {
    const s = a.side
    const cycle = (beat + a.dialogue) * (0.99 + 0.026 * a.dialogue)
    const phase = cycle + 0.24 * sin(0.68 * cycle) + 0.13 * cos(1.39 * cycle)
    const speaking = s * sin(phase)
    a.x += s * (0.5 * cell - 0.365 * h)
    a.y = baseY + 0.039 * s * h
    a.yaw = s * (1.09 - 0.12 * s)
    a.talk = smooth(0.5 + 2.4 * speaking)
    a.nod = smooth(-speaking) * (0.5 + 0.5 * cos(6 * phase))
    a.hand = a.talk * (0.66 + 0.19 * sin(3 * phase + seed) + 0.15 * cos(5.7 * phase))
    a.reply = smooth(0.46 + s * sin(phase - 0.39) * 1.36) * (0.44 + 0.22 * sin(3.5 * phase))
    return
  }
  if ('cafe' === activity) {
    const f = (beat + 0.57 + 1.09 * seed) % (5.75 + 0.18 * seed)
    a.sip = smooth(f / 0.86) * smooth((2.76 - f) / 1.03)
    a.tip = smooth((f - 0.88) / 0.46) * smooth((1.85 - f) / 0.36)
    a.yaw = side * (0.7 + 0.17 * cos(seed))
    a.x -= 0.143 * side * h
    a.y -= (0.045 + 0.103 * tight) * h
    return
  }
  const dog = 'dog' === activity
  const angle = time * (dog ? 0.94 : 1.14 + 0.043 * cos(seed))
  const phase = sin(angle)
  const walk = sin(0.5 * PI * phase)
  const span = min((dog ? 0.39 : 0.64) * h, 0.5 * cell - h * (dog ? 0.476 : 0.358))
  a.x += max(0.06 * h, span) * walk
  a.y += 0.042 * h * cos(angle)
  a.yaw = (dog ? 0.76 : 1.17) * tanh(2.25 * cos(angle))
  a.lead = (dog ? 0.85 : 1.34) * tanh(2.53 * cos(angle + 0.24))
  if (!dog) {
    return
  }
  a.y -= 0.215 * tight * h
  a.side = side
  a.x -= 0.185 * side * h
  a.yaw += 0.36 * side
  a.lead += 0.36 * side
  const sniff = smooth((side * walk - 0.54) / 0.41)
  const drive = cos(angle) * cos(0.5 * PI * phase)
  a.dog = {
    x: side * (0.402 + 0.022 * sin(2.4 * time) + 0.022 * sniff) + 0.038 * drive,
    z: 0.154 + 0.063 * cos(2.1 * time),
    yaw: 1.26 * tanh(2.57 * cos(angle)) * (1 - sniff) + side * (0.155 + 1.01 * sniff),
    step: 10.4 * time,
    speed: min(1, 1.9 * Math.abs(drive)),
    sniff,
  }
}
