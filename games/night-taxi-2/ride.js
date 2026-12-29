'use strict'

const pick = (a, b) => a + Math.random() * (b - a)

let wide = !1,
  W = 648

let state,
  ledger = !1,
  paused = !1,
  last = 0,
  press = null,
  input = 0,
  muted = !1

const pedals = new Set()

function readPedals() {
  input =
    press?.pedal || (pedals.has('ArrowDown') ? -1 : pedals.has('KeyS') ? -0.5 : pedals.has('ArrowUp') ? 1 : 0)
}

function releasePointer() {
  press = null
  readPedals()
}

function release() {
  pedals.clear()
  releasePointer()
  state && (state.charge = 0)
}

addEventListener('blur', release)

function reset(n = 0, id = null, practice = !1) {
  const run = null != id,
    job = run ? challenge(id) : orders[n]
  switchRoad(run ? 10 : n)
  manual = !1
  ledger = !1
  page = -1
  tab = run ? 1 : 0
  state = {
    job,
    flow: trafficState(job),
    n,
    id,
    run,
    practice,
    refs: [...picked],
    cargo: job.cargo,
    seats: makeSeats(job),
    part: 0,
    points: 0,
    wins: 0,
    segments: [],
    flags: [],
    hit: -1,
    side: 0,
    turn: 0,
    charge: 0,
    hold: 0,
    clock: 0,
    changes: 0,
    radio: 2 === n,
    gate: !1,
    changed: !1,
    done: !1,
    left: !1,
    rear: passengerState(),
    phase: 'offer',
    z: max(0, job.at - 90),
    v: 0,
    x: 0,
    lat: 0,
    rpm: 710,
    look: 0,
    bob: 0,
    roll: 0,
    steer: 0,
    time: 0,
    elapsed: 0,
    night: n || run ? 1 : 0,
    rain: job.rain,
    wet: 0.73,
    wiper: 0,
    swing: 0,
    boarded: !1,
    zoom: 0,
    focus: 0,
    resume: null,
    finger: -100,
    line: '',
    speaker: '',
    until: 0,
    braking: !1,
    stop: null,
    ending: -1,
    pulse: -5,
    staticAt: -30,
    twitch: -20,
    move: 0,
    trace: [],
  }
  sound.cutVoice()
  beads.length = 0
  paused = !1
  release()
}

function change(phase) {
  state.phase = phase
  state.elapsed = 0
  release()
  'reveal' === phase && fileReceipt(state)
}

function say(who, line, duration = 3.8) {
  let s = state
  s.speaker = who
  s.line = line
  s.until = s.time + duration
  s.said = s.time
}

function startSound() {
  audible() && sound.start(state)
}

function accept() {
  const s = state
  change(s.run ? 'ride' : 'pickup')
  startDriving()
  startSound()
  sound.order()
  if (s.run) {
    s.boarded = !0
    s.z = s.job.at
    checkpoint(s, 0)
    say('回程', promptLeg(s))
  }
}

function openOrder(n, id = null, practice = !1) {
  sound.pause()
  forgetRanking()
  reset(n, id, practice)
  last = performance.now()
  paint()
}

function nextOrder() {
  if (state.run) {
    book(1)
  } else if (9 === state.n) {
    change('coda')
    sound.horn()
    paint()
  } else {
    openOrder(state.n + 1)
  }
}

function retry(s, checkpointOnly = !1) {
  if (null == s.practiceLeg) {
    if (s.run && checkpointOnly) {
      const p = max(
        0,
        s.segments.findIndex((q) => !q),
      )
      resumeTrip({
        run: s.id,
        part: p,
        cargo: s.job.legs[p].prev,
      })
      return
    }
    if (checkpointOnly) {
      resumeTrip({
        n: s.n,
        d: rewindAt[s.n],
        refs: s.refs,
      })
    } else {
      openOrder(s.n, s.id, s.run && s.practice)
      accept()
    }
  } else {
    resumeTrip({
      run: s.id,
      part: s.part,
      cargo: leg(s).prev,
    })
  }
}

function resumeTrip(r = safeRide) {
  if (!r) {
    openOrder(offered())
    return
  }
  openOrder(r.n || 0, r.run ?? null, !0)
  const s = state
  change('ride')
  s.boarded = !0
  if (s.run) {
    s.part = r.part
    s.cargo = r.cargo
    s.z = s.job.at + 252 * s.part
    s.practiceLeg = s.part
  } else {
    s.z = s.job.at + r.d
    s.refs = [...r.refs]
  }
  s.v = 16
  s.time = 2
  s.resume = null
  startSound()
  say('上个弯', s.run ? promptLeg(s) : s.job.board, 3)
  paint()
}

function station(s) {
  return s.run ? 0 : 'pickup' === s.phase ? s.job.at : 'ride' === s.phase && 9 !== s.n ? s.job.end : 0
}

function near(s) {
  let t = station(s)
  return !!t && t - s.z <= (8 === s.n && s.boarded ? 44 : 45)
}

function pullIn() {
  let s = state
  if (near(s) && null === s.stop) {
    s.stop = max(station(s), s.z)
    sound.tick()
    release()
  }
}

function reveal(s) {
  s.v = 0
  s.stop = null
  s.tableTime = s.time
  s.radio = !1
  s.focus = 0
  s.ending = result(s)
  s.line = ''
  s.departed = !0
  change('reveal')
  s.run || sound.door()
}

function arrive(s) {
  s.v = 0
  s.z = s.stop
  s.stop = null
  s.resume = null
  if ('pickup' === s.phase) {
    change('board')
    s.line = ''
    sound.door()
  } else {
    reveal(s)
  }
}

function inspect() {
  const s = state
  if (!(s.side || s.turn > 0 || s.departed)) {
    s.focus = s.focus ? 0 : 3.6
    if (s.focus && 8 === s.n && !s.glimpse && s.boarded && trip(s) > 145 && !s.departed) {
      s.glimpse = !0
      chill(s)
      vocal(s, 'sigh', 0.44)
    }
  }
}

function steer(left) {
  shiftLane(state, left)
}

function leaveSide(s) {
  s.side = 0
  s.turn = 0
  s.turnAge = 0
  s.locked = !1
  release()
}

function sideView(s) {
  if (s.locked && s.time - s.pulse > 0.45) {
    if (s.side) {
      leaveSide(s)
    } else {
      s.side = 1
      s.looked = !0
      s.turnAge = 0
      sound.cue('cup')
      vocal(s, 'sigh', gentle ? 0.24 : 0.6)
    }
  }
}

function swap(s, a) {
  if (a.used) {
    return
  }
  const i = a.id,
    old = s.cargo
  a.used = !0
  s.charge = 0
  if (isPhantomChair(s, a)) {
    s.reflection = !0
    s.twitch = s.time
    sound.wipe(!0)
    say('我', '纸条在玻璃里面。')
  } else if ('none' !== a.item || 'none' !== old) {
    human && gentle
    s.hit = i
    s.pulse = s.time
    s.lastSeat = a
    s.hold = 0.92
    s.changes++
    s.given = old
    s.error = abs(trip(s) - a.at)
    s.cargo = a.item
    a.item = old
    s.trace.push([i, old, s.cargo])
    s.focus = 0
    sound.cue('cup')
    if (door(s) && i % 3 === 0) {
      s.taken = !0
      s.clock = 0
      s.open = null
      say('我', s.run ? promptLeg(s) : 1 === s.n ? '卷门在往下落。' : '幕布才刚刚动。', 2.3)
    } else if (!s.run) {
      s.done = !0
      s.changed = !0
      if (4 === s.n) {
        s.locked = !0
        chill(s)
        s.line = ''
        sound.cue('buckle')
      } else {
        if (8 === s.n || 9 === s.n) {
          reveal(s)
          return
        }
        say('我', 'none' === s.cargo ? '后座空出来了一块。' : '怎么多了' + loads[s.cargo] + '？', 2.35)
      }
    }
  } else {
    a.used = !1
    sound.tick()
  }
}

function legEnd(s) {
  const l = leg(s),
    idx = 3 * s.part + l.target
  const good = s.hit === idx && s.cargo === l.goal && (!l.carry || s.given === l.prev) && (!door(s) || s.taken)
  const clean = s.changes === (door(s) ? 2 : 1) && !s.supply
  const pts = good ? 100 + (clean ? 20 : 0) + (clean && s.error <= 2 ? 5 : 0) : 0
  s.segments.push(pts)
  s.points += pts
  good ? s.wins++ : (s.miss = !1 === s.open ? 'timeout' : s.changes ? 'wrong' : 'miss')
  if (3 === s.part || null != s.practiceLeg) {
    reveal(s)
    return
  }
  s.part++
  s.taken = !1
  s.open = null
  s.clock = 0
  s.hit = -1
  s.changes = 0
  s.left = !1
  s.charge = 0
  s.supply = !1
  s.moving = !1
  const next = leg(s)
  if (next.carry && s.cargo !== next.prev) {
    s.cargo = next.prev
    s.supply = !0
  }
  checkpoint(s, 0)
  say(s.supply ? '已补货' : pts ? '送达  +' + pts : '错过一站', promptLeg(s), 3)
  pts && sound.tick()
}

function taleStep(s, old, dt) {
  let d = trip(s),
    before = old - s.job.at
  if ('pickup' === s.phase) {
    if (!s.described && null != s.seenAt && s.time - s.seenAt >= 0.42 && s.zoom < 0.18) {
      s.described = !0
      say('我', s.job.approach, 3.3)
    }
    return
  }
  if ('board' === s.phase) {
    if (s.elapsed >= 0.6 && !s.boarded) {
      s.boarded = !0
      s.rear.turn = s.time
      sound.tick()
      vocal(s, 2 === s.n ? 'groan' : 'sigh', 0.5)
    }
    s.elapsed >= 0.89 && s.elapsed - dt < 0.89 && say(9 === s.n ? '手机' : '后排', s.job.board, 4.4)
    if (s.elapsed >= 4.6) {
      change('ride')
      checkpoint(s, 0)
    }
    return
  }
  if ('ride' !== s.phase) {
    return
  }
  if (s.run && d >= 252 * (s.part + 1)) {
    legEnd(s)
    return
  }
  if (s.locked) {
    if (s.side) {
      s.turnAge += dt
      s.turn = unit(s.turnAge / 0.32)
      s.turnAge > 1.25 && s.turnAge - dt <= 1.25 && say('我', '这杯子刚才没盖。')
      s.turnAge > 3 && leaveSide(s)
    }
    return
  }
  !s.run && before < rewindAt[s.n] && d >= rewindAt[s.n] && checkpoint(s, rewindAt[s.n])
  if (door(s) && s.taken) {
    s.v > 0.05 && (s.moving = !0)
    s.moving && (s.clock += dt)
    const mark = s.seats[1 + (s.run ? 3 * s.part : 0)].at - 24
    if (d >= mark && null == s.open) {
      s.open = gateOpen(s)
      sound.cue(s.open ? 'bell' : 'punch')
      s.open || say('我', s.run ? '门已关。这段得再来一次。' : '门没开。往前再送一站。', 2.6)
    }
  }
  const a = nearby(s)
  if (a && enabled(s, a) && abs(a.at - d) <= radius(s) && s.v <= 2 && -1 === input && s.hold <= 0) {
    s.charge += dt
    s.charge >= 0.75 && swap(s, a)
  } else {
    s.charge = 0
  }
  if (!s.run && 'ride' === s.phase) {
    if (8 === s.n) {
      let u = unit((d - 737) / 13)
      s.move = u * u * (3 - 2 * u)
      before < 737 && d >= 737 && sound.cue('scrape')
    }
    for (const [at, who, text, cue] of s.job.lines) {
      if (!(before >= at || d < at)) {
        say(who, 'function' === typeof text ? text(s) : text, 4.1)
        'static' === cue && (s.rear.smirk = s.time + 0.62)
        if ('static' === cue) {
          s.staticAt = s.time
          chill(s)
        }
        if ('dry' === cue) {
          s.twitch = s.time
          sound.wipe(!0)
        }
        'dog' === cue && (s.dogAt = s.time)
        ;('dog' !== cue && 'cup' !== cue) || sound.cue(cue)
        if ('voice' === cue) {
          sound.cue('voice')
          vocal(s, 'wheeze', 0.51)
        }
        'cough' === cue && (s.rear.startle = s.time + 1)
        'cough' === cue && vocal(s, 'cough', gentle ? 0.34 : 0.69)
        'horn' === cue && sound.horn()
      }
    }
  }
}

function advance(dt) {
  const s = state
  s.time += dt
  s.elapsed += dt
  s.hold = max(0, s.hold - dt)
  s.focus = max(0, s.focus - dt)
  s.zoom += ((s.focus > 0 ? 1 : 0) - s.zoom) * (1 - exp(9 * -dt))
  const old = s.z,
    driving = 'pickup' === s.phase || 'ride' === s.phase,
    st = station(s),
    a = nearby(s)
  let target = driving ? (-1 === input ? 0 : -0.5 === input ? 12 : 1 === input ? 56 : 39) : 0
  st && (target = min(target, st - s.z < 51 ? 22 : 56, 8 * sqrt(max(0, st - s.z))))
  !a || (door(s) && a.id % 3 === 1 && null == s.open) || !enabled(s, a) || (target = min(target, 22))
  const guard =
    s.run || 'ride' !== s.phase || s.done || (0 !== s.n && 9 !== s.n) ? 0 : s.job.at + s.seats.at(-1).at
  guard && (target = min(target, 8 * sqrt(max(0, guard - s.z))))
  null !== s.stop && (target = clamp(7.5 * sqrt(max(0, s.stop - s.z)), 4, 25))
  driving && (target = flowTarget(s, dt, target))
  ;(s.hold > 0 || s.locked || 'reveal' === s.phase) && (target = 0)
  let dv = clamp(target - s.v, 30 * -dt, 13 * dt)
  s.v = max(0, s.v + dv)
  s.braking = dv < -0.05 || input < 0
  s.z += (s.v * dt) / 3.6
  st && (s.z = min(s.z, st))
  guard && (s.z = min(s.z, guard))
  driving && moveTraffic(s, dt)
  if (null !== s.stop && s.z >= s.stop) {
    arrive(s)
  } else if ('reveal' === s.phase) {
    const e = s.run ? null : s.job.results[s.ending]
    const wait = 8 === s.n ? 4 : 1
    e && s.elapsed >= wait && s.elapsed - dt < wait && say('我', e[1], 3.1)
    e && s.elapsed >= wait + 3.2 && s.elapsed - dt < wait + 3.2 && say('我', e[2], 3.4)
    s.elapsed >= (s.run ? 1 : wait + 6.7) && change('end')
  } else {
    taleStep(s, old, dt)
  }
  const curve = yaw(s.z + 14) - yaw(s.z),
    ease = 1 - exp(4 * -dt)
  const f = s.flow,
    passing = driving && (f.lane || (s.x < -1.55 && alongside(s)))
  const offset = passing ? -3.38 : fork(s) && s.left ? -2.1 : null !== s.stop || 'board' === s.phase ? 0.49 : 0
  const dx = offset - s.x
  s.x += dx * (1 - exp(3.45 * -dt))
  s.look += (0.26 * curve + 0.027 * dx - s.look) * ease
  const shake = gentle ? 0 : max(0, f.lock - 0.68) * sin(33 * s.time) * 0.047
  s.roll += (0.21 * curve - 0.011 * dx + shake - s.roll) * ease
  s.steer += (clamp(1.29 * curve + 0.089 * dx, -0.28, 0.28) - s.steer) * ease
  s.bob = gentle ? 0 : 0.5 * sin(1.36 * s.z) + 0.7 * sin(0.53 * s.z) + 0.12 * sin(19 * s.time)
  s.rpm += (710 + 11 * s.v + 144 * max(0, dv) - s.rpm) * ease
  let n = unit((s.z - 30) / 264)
  s.night = s.n || s.run ? 1 : n * n * (3 - 2 * n)
  weatherStep(s, dt)
}

function pauseGame() {
  if (!ledger && ['pickup', 'board', 'ride', 'reveal'].includes(state.phase)) {
    paused = !paused
    sync()
    paint()
  }
}

function book(index = 0) {
  tab = index
  page = -1
  ledger = !0
  sync()
  paint()
}

function closeBook() {
  ledger = !1
  page = -1
  sync()
  paint()
}

function selectTab(x, y) {
  let dy = y - H / 2
  if (page >= 0) {
    if (dy > 230 && dy < 360) {
      if (x < 212) {
        picked[page] = receipts[page][leaf]
        saveBook()
        page = -1
      } else {
        x < 416
          ? resumeTrip({
              n: page,
              d: rewindAt[page],
              refs: picked,
            })
          : openOrder(page)
      }
    } else {
      dy > -185 && dy < 212 ? (leaf = (leaf + 1) % receipts[page].length) : (page = -1)
    }
  } else if (dy < -320 && dy > -426) {
    tab = x > 324 ? 1 : 0
  } else if (dy >= -305 && dy < 375) {
    if (tab) {
      const i = 2 * floor((dy + 305) / 85) + Number(x >= 324)
      weekly[i] && openOrder(0, i, i !== weekInfo().id)
    } else {
      const i = floor((dy + 305) / 68)
      if (receipts[i]?.length) {
        page = i
        leaf = max(0, receipts[i].indexOf(picked[i]))
      } else {
        i === cleared() && openOrder(i)
      }
    }
  } else {
    closeBook()
  }
  paint()
}

function equipment(s) {
  if (s.locked) {
    sideView(s)
  } else if (near(s)) {
    pullIn()
  } else if (musicSwitch(s)) {
    s.radio = !s.radio
    sound.tick()
    say('我', s.radio ? '调回原来的频率。' : '关了，还在唱。', 1.6)
  }
}

function action(x, y) {
  const s = state
  if (!(!human || !active() || x < 0 || x > W || y < 0 || y > H)) {
    if (wide) {
      tapWide(x, y)
    } else if (ledger) {
      selectTab(x, y)
    } else {
      if (paused) {
        const i = floor((y - H / 2 + 217) / 88)
        0 === i && pauseGame()
        1 === i && retry(s)
        2 === i && book(s.run ? 1 : 0)
        if (3 === i) {
          gentle = !gentle
          saveBook()
        }
        if (4 === i) {
          hideGoal = !hideGoal
          forgetRanking()
          saveBook()
        }
        paint()
        return
      }
      if ('coda' !== s.phase) {
        if ('offer' !== s.phase && 'end' !== s.phase) {
          if (canResume(s) && y > 194 && y < 284 && x > 353) {
            resumeTrip()
          } else if (x > 545 && y < 180) {
            pauseGame()
          } else if (x < 107 && y < 180) {
            muted = !muted
            syncAudio()
          } else {
            s.locked && s.side
              ? leaveSide(s)
              : (y < 237 && x >= 107) || (s.zoom > 0.3 && y < 364)
                ? inspect()
                : s.locked
                  ? x > 392
                    ? sideView(s)
                    : y > H - 252 && leaveSide(s)
                  : (y > H - 232 || (x > 421 && y > H - 682)) && equipment(s)
          }
        } else {
          if (y >= 187 && y < 287) {
            if (x < 226) {
              gentle = !gentle
              saveBook()
            } else {
              x > 424 ? book() : book(1)
            }
            paint()
            return
          }
          if ('offer' === s.phase) {
            if (safeRide && y > H - 283 && y < H - 172 && x < 418) {
              resumeTrip()
              return
            }
            ;(y > H - 170 || (x > 420 && y > H - 690)) && accept()
          } else {
            y > H - 162 ? (x < 324 ? retry(s) : nextOrder()) : y > H - 261 && retry(s, !0)
          }
        }
      } else {
        book(y > H - 161 ? 1 : 0)
      }
    }
  }
}

function pos(e) {
  let b = main.getBoundingClientRect()
  return [((e.clientX - b.x) * W) / b.width, ((e.clientY - b.y) * H) / b.height]
}

main.onpointerdown = (e) => {
  if (!loaded || !human || !active() || press) {
    return
  }
  e.preventDefault()
  main.setPointerCapture(e.pointerId)
  const [x, y] = pos(e)
  press = {
    x,
    y,
    id: e.pointerId,
    drag: !1,
  }
  paused || ledger || 'offer' === state.phase || startSound()
}

main.onpointermove = (e) => {
  if (!press || press.id !== e.pointerId || paused || ledger) {
    return
  }
  const [x, y] = pos(e),
    dy = (y - press.y) / H,
    dx = (x - press.x) / 648
  if (['pickup', 'ride'].includes(state.phase)) {
    if (!press.pedal && abs(dx) > 0.077 && 648 * abs(dx) > abs(dy) * H) {
      press.drag = press.horizontal = !0
      press.x = x
      press.y = y
      steer(dx < 0)
    } else if (
      !(press.horizontal || (!press.pedal && 648 * abs(dx) > abs(dy) * H)) &&
      (abs(dy) > 0.04 || press.pedal)
    ) {
      if (state.locked && dy < -0.04) {
        leaveSide(state)
        return
      }
      press.drag = !0
      press.pedal = dy > 0.11 || (-1 === press.pedal && dy > 0.09) ? -1 : dy > 0.024 ? -0.5 : dy < -0.024 ? 1 : 0
      readPedals()
      input < 0 && near(state) && pullIn()
    }
  }
}

main.onpointerup = (e) => {
  if (!press || press.id !== e.pointerId) {
    return
  }
  !press.drag && abs(pos(e)[0] - press.x) > 50 && main.onpointermove(e)
  if (!press) {
    return
  }
  let tap = !press.drag
  releasePointer()
  tap && action(...pos(e))
}

main.onpointercancel = (e) => {
  press?.id === e.pointerId && releasePointer()
}

onkeydown = (e) => {
  if (!loaded || !human || !visible()) {
    return
  }
  const k = e.code,
    nav = e.key || k,
    s = state
  if (framed && ['PageUp', 'PageDown', 'Escape'].includes(nav)) {
    e.preventDefault()
    e.repeat
  } else if (!e.repeat && !roadLost) {
    if (ledger) {
      if ('Escape' === k || 'KeyB' === k) {
        page >= 0 ? (page = -1) : closeBook()
      } else if ('Enter' === k && page >= 0) {
        openOrder(page)
      } else if ('KeyT' === k && page < 0) {
        tab = 1 - tab
      } else if ('Enter' === k && tab) {
        openOrder(0, weekInfo().id)
      } else if (page >= 0 && ('ArrowRight' === k || 'ArrowLeft' === k)) {
        leaf = (leaf + 1) % receipts[page].length
      } else if (/^Digit/.test(k) && !tab) {
        let i = (+k.slice(5) || 10) - 1
        i <= cleared() && openOrder(i)
      }
      paint()
    } else if ('KeyG' !== k || ('offer' !== s.phase && !paused)) {
      if ('KeyB' !== k || (!paused && !['offer', 'end', 'coda'].includes(s.phase))) {
        if ('KeyT' === k && ['offer', 'end', 'coda'].includes(s.phase)) {
          book(1)
        } else {
          if ('Space' === k || 'Escape' === k) {
            return pauseGame()
          }
          if (!paused) {
            if ('KeyR' === k && 'end' === s.phase) {
              return retry(s, !0)
            }
            if ('KeyC' === k && ('offer' === s.phase || canResume(s))) {
              return resumeTrip()
            }
            'Enter' === k &&
              ('offer' === s.phase
                ? accept()
                : 'end' === s.phase
                  ? nextOrder()
                  : 'coda' === s.phase
                    ? book()
                    : equipment(s))
            'KeyE' === k && s.locked && sideView(s)
            'KeyM' === k && ['pickup', 'board', 'ride', 'reveal'].includes(s.phase) && inspect()
            ;('ArrowLeft' !== k && 'ArrowRight' !== k) || steer('ArrowLeft' === k)
            if (['ArrowUp', 'ArrowDown', 'KeyS'].includes(k) && ['pickup', 'ride'].includes(s.phase)) {
              if ('ArrowUp' === k && s.locked) {
                leaveSide(s)
                return
              }
              pedals.add(k)
              readPedals()
              'ArrowDown' === k && near(s) && pullIn()
            }
          }
        }
      } else {
        book()
      }
    } else {
      gentle = !gentle
      saveBook()
      paint()
    }
  }
}

onkeyup = (e) => {
  pedals.delete(e.code) && readPedals()
}

document.onvisibilitychange = () => {
  document.hidden && loaded && human && !paused && pauseGame()
  sync()
}

let stage

function resize() {
  const style = 'function' === typeof getComputedStyle ? getComputedStyle(document.body) : null
  const inset = (key, side) => max(safe[key] || 0, parseFloat(style?.getPropertyValue('--s' + side)) || 0)
  const left = inset('left', 'l'),
    top = inset('top', 't')
  const avail = innerWidth - left - inset('right', 'r'),
    h = innerHeight - top - inset('bottom', 'b')
  if (avail <= 0 || h <= 0) {
    return
  }
  const landscape = avail >= 0.94 * h
  const w = min(avail, h * (landscape ? 3.6 : 0.6)),
    x = left + (avail - w) / 2
  if (!stage || stage.x !== x || stage.y !== top || stage.w !== w || stage.h !== h || wide !== landscape) {
    pedals.clear()
    releasePointer()
    beads.length = 0
  }
  wide = landscape
  Object.assign(main.style, {
    left: x + 'px',
    top: top + 'px',
    width: w + 'px',
    height: h + 'px',
  })
  H = wide ? max(744, (1000 * h) / w) : (648 * h) / w
  W = wide ? (H * w) / h : 648
  extra = wide ? H - 560 : H - 968
  const scale = W / w
  stage = {
    x,
    y: top,
    w,
    h,
    left: x * scale,
    top: top * scale,
    width: innerWidth * scale,
    height: innerHeight * scale,
  }
  const pixels = min(devicePixelRatio, 2560 / max(innerWidth, innerHeight), scale * (wide ? 1.45 : 1.85))
  res = pixels / scale
  const width = Math.round(innerWidth * pixels),
    height = Math.round(innerHeight * pixels)
  hud.width !== width && (hud.width = width)
  hud.height !== height && (hud.height = height)
  const roadHeight = stage.top + H - (wide ? 0 : 516)
  view.width !== width && (view.width = width)
  const roadPixels = Math.round(roadHeight * res)
  view.height !== roadPixels && (view.height = roadPixels)
  view.style.height = roadHeight / scale + 'px'
  paint()
}

function paint() {
  if (!roadLost && state) {
    render(state)
    renderRear(state)
    wide ? wideCab(state) : cockpit(state)
  }
}

function frame(now) {
  let dt = clamp((now - last) / 1000, 0.001, 0.12)
  last = now
  if (active() && !paused && !ledger && !['end', 'offer', 'coda'].includes(state.phase)) {
    human || demo(dt)
    while (dt > 0.02) {
      advance(0.02)
      dt -= 0.02
    }
    dt > 0 && advance(dt)
    sound.update(state)
    paint()
  }
  requestAnimationFrame(frame)
}

async function start() {
  const loading = Promise.all(
    [
      'lake',
      'places',
      'waiting',
      'guests',
      'visitors',
      'hills',
      'props',
      'feast',
      'side',
      'tarmac',
      'scrub',
      'pierre',
      'verge',
      'cars',
      'cab',
      'mirror',
      'cargo',
      'village',
    ].map(async (k) => {
      let p = (pics[k] = new Image())
      p.src = assets[k] || k + '.webp'
      await p.decode()
    }),
  )
  prepareRoad()
  await loading
  initRenderer()
  initRear()
  reset(human ? offered() : 0)
  initCab()
  resize()
  onresize = resize
  tip.hidden = !0
  startSession()
  nightText.listen(() => {
    if (!roadLost) {
      refreshSigns()
      paint()
    }
  })
  view.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    roadLost = !0
    sync()
    tip.hidden = !1
    tip.textContent = nightText.line('画面中断，正在恢复…')
  })
  view.addEventListener('webglcontextrestored', () => {
    scene = []
    coords.length = 0
    shadows.length = 0
    frameW = frameH = 0
    routeIndex = 0
    prepareRoad()
    initRenderer()
    initRear()
    switchRoad(state.run ? 10 : state.n)
    roadLost = !1
    tip.hidden = !0
    sync()
    paint()
  })
  requestAnimationFrame(frame)
}

start().catch((e) => {
  tip.innerText = nightText.line(e.message)
  console.error(e)
})
