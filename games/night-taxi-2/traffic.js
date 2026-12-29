'use strict'

const trafficPlan = [
  [-3, 184, -268],
  [-6, -344],
  [4, -12, -468],
  [2, -58],
  [2, -47, -325],
  [-25, -442],
  [-42, 340, -350],
  [-24, 390, -436],
  [175, -180, 407, -457],
  [8, -53, -286, -474],
]

function trafficState(job) {
  return {
    events: job.legs ? [] : trafficPlan[job.i],
    next: 0,
    cars: [],
    lane: 0,
    passes: 0,
    hits: 0,
    lock: 0,
    blink: 0,
    message: '',
    until: 0,
  }
}

function alongside(s) {
  return s.flow.cars.some((v) => v.type >= 2 && v.z - s.z < 6 && v.z - s.z > -v.length - 3)
}

function roadNotice(s, text, duration = 1.9) {
  s.flow.message = text
  s.flow.until = s.time + duration
}

function shiftLane(s, left) {
  const f = s.flow
  if (!(f.lock > 0 || s.locked || null !== s.stop) && ['ride', 'pickup'].includes(s.phase)) {
    if (fork(s)) {
      s.left = left
      f.lane = 0
      sound.tick()
    } else if ((!left || !(near(s) || nearby(s) || s.hold > 0)) && f.lane !== Number(left)) {
      f.until = 0
      f.lane = Number(left)
      f.blink = s.time + 1.35
      sound.tick()
      !left && alongside(s) && roadNotice(s, '并排中  ·  超过后自动并回')
    }
  }
}

function warning(s) {
  return (
    !(!s.flow.lane && s.x > -1.55) &&
    s.flow.cars.some((v) => v.speed < 0 && v.z >= s.z && v.z - s.z < 4.4 * (max(30, s.v) / 3.6 - v.speed))
  )
}

function drivingCue(s) {
  const f = s.flow
  if (warning(s) && f.lane) {
    return alongside(s) ? '右滑预约并回  ·  越过旁车后回正' : '右滑回到本车道'
  }
  if (f.until > s.time) {
    return f.message
  }
  if (f.lane) {
    return '借道中    ·    右滑并回'
  }
  const rear = f.cars.find((v) => v.type >= 2 && v.z > s.z && v.z - s.z < 52)
  if (!rear) {
    return ''
  }
  if (rear.speed > 9) {
    return ''
  }
  const meeting = f.cars.some((v) => v.speed < 0 && v.z > s.z)
  return meeting ? '对面有车    ·    先跟车' : '左滑超车    ·    右滑并回'
}

function flowTarget(s, dt, target) {
  const f = s.flow,
    d = trip(s)
  f.lock = max(0, f.lock - dt)
  ;(near(s) || nearby(s) || null !== s.stop || fork(s) || s.locked) && (f.lane = 0)
  if ('ride' === s.phase) {
    while (f.next < f.events.length && abs(f.events[f.next]) <= d) {
      const event = f.events[f.next++],
        at = abs(event),
        incoming = event < 0
      if (d > at + 1) {
        continue
      }
      const truck = !incoming && [0, 3, 7, 9].includes(s.n)
      f.cars.push({
        z: s.z + (incoming ? 154 : 64),
        x: incoming ? -1.76 : 1.76,
        type: incoming ? (s.n + f.next) % 2 : truck ? 3 : 2,
        speed: incoming ? -12 : 4.4,
        length: truck ? 8 : 4.6,
        start: at,
        age: 0,
      })
    }
  }
  const passing = f.lane || (alongside(s) && s.x < -1.55)
  passing && 39 === target && f.cars.some((v) => v.type >= 2 && !v.passed && v.z - s.z < 56) && (target = 53)
  f.lock > 0 && (target = min(target, 12))
  for (const v of f.cars) {
    const gap = v.z - s.z
    v.age += dt
    if (v.speed < 0) {
      if (gap < 19 && !v.heard) {
        v.heard = !0
        sound.cue('pass')
      }
    } else {
      !v.passed && gap > 6 && (d > v.start + 123 || v.age > 20) && (v.speed = min(20, v.speed + 4 * dt))
      v.passed && (v.speed = min(4.4, (s.v / 3.6) * 0.78))
      !passing && gap >= 0 && (target = min(target, max(0, 3.6 * v.speed + 1.72 * (gap - 13))))
    }
  }
  return target
}

function moveTraffic(s, dt) {
  const f = s.flow
  for (const v of f.cars) {
    v.z += v.speed * dt
    const gap = v.z - s.z
    v.type >= 2 && !v.passed && !f.lane && s.x >= -1.55 && gap >= 0 && gap < 5 && (s.v = min(s.v, 3.6 * v.speed))
    if (v.type < 2) {
      if (!v.hit && gap < 3.1 && gap > -1 && s.x < -1.55) {
        v.hit = !0
        f.hits++
        s.v *= 0.36
        f.lane = 0
        f.lock = 1.15
        sound.cue('scrapeCar')
        roadNotice(s, '擦碰  ·  减速回正', 2.2)
        human && gentle
      }
    } else if (!v.passed && gap <= -v.length - 3) {
      v.passed = !0
      f.passes++
      sound.tick()
      f.lock || roadNotice(s, '超车 +1    ·    ' + (f.lane ? '右滑并回' : '已并回'), 2.4)
    }
  }
  f.cars.length && (f.cars = f.cars.filter((v) => v.z > s.z - 26 && v.z < s.z + 250))
}
