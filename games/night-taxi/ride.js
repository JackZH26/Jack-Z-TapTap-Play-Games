'use strict'

const pick = (a, b) => a + Math.random() * (b - a)

let W = 648,
  wide = !1

let state,
  ledger = !1,
  paused = !1,
  last = 0,
  press = null,
  input = 0,
  muted = !1

const ends = [
  ['多了一位', '我只开了一次门。', '怎么收到了两笔车费？', '乘客 2 人    ·    实收 ¥ 37.20'],
  ['末班船', '她提着袋子，朝河面走去。', '我这才看见，河上根本没有桥。', '乘客 1 人    ·    实收 ¥ 18.60'],
  ['原地等候', '我开了这么久，怎么还在村口？', '手机响了。还是那个号码。', '乘客未下车    ·    行程异常'],
  ['合影', '两个人都下了车。', '照片背面，写着明天的日期。', '红星照相馆    ·    实收 ¥ 12.00'],
  ['单人照', '老人指着我旁边的空座。', '“要不，您替她坐一回？”', '红星照相馆    ·    车费已退回'],
]

function reset(n = 0) {
  let second = 1 === n,
    job = orders[n]
  switchRoad(n)
  manual = !1
  ledger = !1
  page = -1
  state = {
    n,
    job,
    chosen: !1,
    watch: 0,
    signals: 0,
    high: 0,
    blackout: 0,
    listen: 0,
    finger: -10,
    second,
    rear: passengerState(n),
    flash: 0,
    shot: !1,
    phase: 'offer',
    z: second ? 630 : n ? job.at - 90 : 0,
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
    night: n ? 1 : 0,
    rain: second ? 0.94 : 0.15,
    wet: 0.73,
    wiper: 0,
    swing: 0,
    face: 0,
    boarded: !1,
    zoom: 0,
    focus: 0,
    resume: null,
    line: '',
    speaker: '',
    until: 0,
    braking: !1,
    stop: null,
    ending: -1,
    gone: 0,
    glimpse: !1,
  }
  sound.cutVoice()
  beads.length = 0
  paused = !1
  release()
}

const pedals = new Set()

function readPedals() {
  input = press?.pedal || (pedals.has('ArrowDown') ? -1 : pedals.has('ArrowUp') ? 1 : 0)
}

function releasePointer() {
  press = null
  readPedals()
}

function release() {
  pedals.clear()
  releasePointer()
}

addEventListener('blur', release)

function change(phase) {
  state.phase = phase
  state.elapsed = 0
  release()
  'reveal' === phase && fileReceipt(state)
}

function say(who, line, duration = 4) {
  const s = state
  s.speaker = who
  s.line = line
  s.until = s.time + duration
  s.said = s.time
}

function startSound() {
  audible() && sound.start(state)
}

function accept() {
  change('pickup')
  startDriving()
  startSound()
  sound.order()
  state.n < 2 && say('我', state.second ? '渡口还有人在叫车。' : '今天头一单，就要进山。', 3.6)
}

function station(s) {
  return s.n >= 2
    ? 'pickup' === s.phase
      ? s.job.at
      : 'ride' !== s.phase
        ? 0
        : 9 === s.n && trip(s) < 386
          ? s.job.at + 384
          : s.job.end
    : s.second
      ? 'pickup' === s.phase
        ? 690
        : 'ride' === s.phase
          ? 1000
          : 0
      : 'pickup' === s.phase
        ? 114
        : 'ride' === s.phase
          ? s.z < 404
            ? 402
            : s.z < 692
              ? 690
              : 0
          : 0
}

function near(s) {
  let t = station(s)
  return !!t && t - s.z <= 45
}

function pullIn() {
  let s = state,
    t = station(s)
  if (near(s) && !s.stop) {
    9 === s.n && 'ride' === s.phase && (s.chosen = t !== s.job.end)
    s.stop = max(t, s.z)
    s.lat = 0
    sound.tick()
    release()
  }
}

function arrive(s) {
  s.v = 0
  s.z = s.stop
  s.stop = null
  s.resume = null
  if ('pickup' === s.phase) {
    change('board')
    s.line = ''
    9 === s.n ? sound.tick() : sound.door()
  } else {
    s.radio = !1
    s.ending = s.n >= 2 ? 5 + Number(s.chosen) : s.second ? (s.shot ? 3 : 4) : s.z < 500 ? 0 : 1
    change('reveal')
    s.line = ''
    sound.door()
  }
}

function shutter(s) {
  return s.second && 'ride' === s.phase && s.z >= 846 && s.z < 951 && !s.shot
}

function inspect() {
  const s = state
  if (shutter(s)) {
    s.shot = !0
    startle(s, 1.01)
    vocal(s, 'gasp', 0.87)
    s.flash = 1
    s.focus = 3.5
    s.face = 2
    sound.tick()
    sound.door()
    say('我', '那件红花袄……我刚刚才送过她。', 4)
  } else {
    s.focus = s.zoom > 0.45 ? 0 : 3.6
    if (!s.n && s.focus && 'ride' === s.phase && !s.glimpse && s.z > 229 && s.z < 340) {
      s.glimpse = !0
      startle(s, 0.69)
      sound.knock()
      s.face = 2
      say('后排', '“师傅，别看我。看路边。”', 3.7)
    }
  }
}

function story(s, old, dt) {
  let hit = (x) => old < x && s.z >= x
  let after = (t) => s.elapsed >= t && s.elapsed - dt < t
  if (s.n >= 2) {
    if ('reveal' === s.phase) {
      if (after(0.76)) {
        s.departed = !0
        9 === s.n ? sound.horn() : sound.tick()
      }
      let e = nightEnding(s)
      after(1.12) && say('我', e[1], 3.5)
      after(4.75) && say('我', e[2], 3.65)
      after(8.6) && change('end')
    } else {
      taleStep(s, old, dt)
    }
  } else if (s.second && 'reveal' !== s.phase) {
    switch (s.phase) {
      case 'pickup':
        hit(663) && say('我', '老人怀里，抱着个空相框。', 4)
        break

      case 'board':
        if (after(0.65)) {
          s.boarded = !0
          s.face = 0
          sound.tick()
        }
        after(1) && say('后排', '“红星照相馆。去取我俩的合影。”', 3.4)
        if (after(4.6)) {
          change('ride')
          say('我', '我俩？上车的就他一个啊。', 4.3)
        }
        break

      case 'ride':
        if (hit(745)) {
          s.face = 1
          say('后排', '“她不上车，怕把座椅弄湿。”', 4)
        }
        hit(799) && say('后排', '“听见敲窗，点一下镜子就能见着她。”', 4.4)
        if (hit(846)) {
          s.face = 0
          sound.knock()
          say('我', '又是后排那扇窗。', 3.5)
        }
        hit(902) && !s.shot && sound.knock()
        if (hit(951)) {
          s.face = s.shot ? 2 : 1
          say('后排', s.shot ? '“这回，人总算齐了。”' : '“唉，又少了个人。”', 4.2)
        }
        hit(999.9) && !s.stop && say('我', '照相馆到了。', 1)
    }
  } else {
    switch (s.phase) {
      case 'pickup':
        hit(62) && say('我', '红花袄，手里拎个布袋。', 2.7)
        hit(113.9) && !s.stop && say('我', '她在等我停车。', 1)
        break

      case 'board':
        if (after(0.65)) {
          s.boarded = !0
          s.face = 1
          sound.tick()
        }
        after(1) && say('后排', '“去白水渡口，赶末班船。”', 3.5)
        if (after(4.6)) {
          change('ride')
          say('我', '渡口？那里早就停航了。', 4)
        }
        break

      case 'ride':
        hit(176) && say('后排', '“师傅，路边会有个跟我一样的人。”', 4.1)
        if (hit(244)) {
          s.face = 2
          sound.tick()
          say('后排', '“第二次看见我，再停车。”', 5)
        }
        if (hit(313)) {
          s.face = 1
          sound.horn()
          say('我', '山里怎么会有汽笛声？', 3.3)
        }
        if (hit(358)) {
          s.face = 2
          sound.knock()
          say('我', '那件红花袄……她明明在后排。', 5.6)
        }
        if (hit(405)) {
          s.face = 1
          sound.tick()
          say('后排', '“对，别给她开门。”', 4)
        }
        if (hit(475)) {
          s.face = 0
          sound.tick()
          say('我', '车门没开。她人呢？', 4.5)
        }
        if (hit(553)) {
          s.face = 2
          sound.knock()
          say('后排', '“师傅，您还记得在哪儿停吧？”', 4.8)
        }
        if (hit(615)) {
          s.face = 1
          sound.horn()
          say('我', '又是这块停运的牌子。', 3.8)
        }
        if (hit(646)) {
          s.face = 2
          sound.tick()
          say('我', '第二次了。要让她下车吗？', 6)
        }
        if (hit(694)) {
          s.face = 0
          sound.order()
          say('手机', '已返回上车点。', 3.2)
        }
        if (hit(737)) {
          s.ending = 2
          s.v = 0
          s.z = 0
          change('reveal')
        }
        break

      case 'reveal':
        if (after(0.65)) {
          s.face = [3, 0, 2, 3, 1][s.ending]
          s.gone = 2 === s.ending ? 0 : s.z
          if (s.second) {
            s.flash = 0.6
            sound.tick()
          } else {
            1 === s.ending ? sound.horn() : sound.knock()
          }
        }
        after(1.2) && say('我', ends[s.ending][1], 3.3)
        if (after(4.6)) {
          say('我', ends[s.ending][2], 3.7)
          sound.order()
        }
        if (after(8.5)) {
          change('end')
          s.focus = 0
        }
    }
  }
}

function advance(dt) {
  const s = state
  s.time += dt
  s.elapsed += dt
  s.flash = max(0, s.flash - 3 * dt)
  s.focus = max(0, s.focus - dt)
  s.zoom += ((s.focus > 0 ? 1 : 0) - s.zoom) * (1 - exp(9 * -dt))
  const old = s.z,
    driving = 'pickup' === s.phase || 'ride' === s.phase,
    st = station(s)
  let target = driving ? (input < 0 ? (2 === s.n && eventWindow(s) ? 16 : 0) : input > 0 ? 56 : 39) : 0
  st && st - s.z < 51 && (target = min(target, 22))
  const waitAt = 'pickup' === s.phase || (s.n > 0 && 'ride' === s.phase && st === s.job.end)
  waitAt && (target = min(target, 8 * sqrt(max(0, st - s.z))))
  null !== s.stop && (target = clamp(7.5 * sqrt(max(0, s.stop - s.z)), 4, 25))
  let dv = clamp(target - s.v, 30 * -dt, 13 * dt)
  s.v = max(0, s.v + dv)
  s.braking = dv < -0.05 || input < 0
  s.z += (s.v * dt) / 3.6
  waitAt && (s.z = min(s.z, st))
  null !== s.stop && s.z >= s.stop ? arrive(s) : story(s, old, dt)
  rearStep(s, old)
  const curve = yaw(s.z + 14) - yaw(s.z)
  let ease = 1 - exp(4 * -dt)
  s.x +=
    ((5 === s.n && s.chosen && 'ride' === s.phase && trip(s) < 467
      ? -2.51
      : null !== s.stop || 'board' === s.phase || 'reveal' === s.phase
        ? 0.54
        : 0) -
      s.x) *
    dt *
    1.5
  s.look += (0.26 * curve + 0.096 * s.x - s.look) * ease
  s.roll += (0.21 * curve - s.roll) * ease
  s.steer += (clamp(1.29 * curve, -0.14, 0.14) - s.steer) * ease
  s.bob = 0.51 * sin(1.36 * s.z) + 0.76 * sin(0.53 * s.z) + 0.12 * sin(7 * s.z) + 0.12 * sin(19 * s.time)
  s.rpm += (710 + 11 * s.v + 144 * max(0, dv) - s.rpm) * ease
  let n = clamp((s.z - 54) / 272, 0, 1)
  s.night = s.n || 2 === s.ending ? 1 : n * n * (3 - 2 * n)
  weatherStep(s, dt)
}

function pauseGame() {
  if (state && 'offer' !== state.phase && 'end' !== state.phase && 'coda' !== state.phase && !ledger) {
    paused = !paused
    sync()
    paint()
  }
}

function openOrder(n) {
  sound.pause()
  reset(n)
  last = performance.now()
  paint()
}

function nextOrder() {
  if (9 === state.n) {
    change('coda')
    sound.horn()
    paint()
  } else {
    openOrder(state.n + 1)
  }
}

function steer(left) {
  if (5 === state.n && eventWindow(state)) {
    state.chosen = left
    sound.tick()
  }
}

function action(x, y) {
  let s = state
  if (!(!human || !active() || x < 0 || x > W || y < 0 || y > H)) {
    if (wide) {
      wideTap(x, y)
    } else {
      if (ledger) {
        if (page >= 0) {
          y > 0.5 * H + 205 && y < 0.5 * H + 380
            ? x < 320
              ? (page = -1)
              : openOrder(page)
            : y > 0.5 * H + 48 && y < 0.5 * H + 205
              ? (leaf = (leaf + 1) % receipts[page].length)
              : (page = -1)
          paint()
          return
        }
        let i = floor((y - bookY()) / 75)
        if (i >= 0 && i < 10 && memory(i)) {
          page = i
          leaf = receipts[i].length - 1
          paint()
        } else if (i === cleared() && i < 10) {
          openOrder(i)
        } else if (y >= bookY() + 750 || y < bookY()) {
          ledger = !1
          paint()
        }
        return
      }
      if ('coda' !== s.phase) {
        if (canResume(s) && y > 195 && y < 285 && x > 363) {
          openOrder(min(9, cleared()))
        } else {
          if (paused) {
            const d = y - 0.5 * H
            if (abs(d) < 52) {
              pauseGame()
            } else if (abs(d - 111) < 46) {
              openOrder(s.n)
            } else if (abs(d - 211) < 46) {
              ledger = !0
              paint()
            } else if (abs(d - 310) < 47) {
              gentle = !gentle
              saveBook()
              paint()
            }
            return
          }
          if ('offer' === s.phase && y >= 194 && y < 282 && x < 200) {
            gentle = !gentle
            saveBook()
            paint()
          } else if (('end' === s.phase || 'offer' === s.phase) && y >= 194 && y < 282 && x > 424) {
            ledger = !0
            paint()
          } else if ('end' !== s.phase) {
            if ('offer' !== s.phase) {
              if (x > 547 && y < 180) {
                pauseGame()
              } else if ((y < 260 && x > 102) || (s.zoom > 0.3 && y < 382)) {
                inspect()
              } else if (x < 106 && y < 170) {
                muted = !muted
                syncAudio()
              } else {
                ;(y > H - 244 || (x > 425 && y > H - 682)) && (near(s) ? pullIn() : equipment(s))
              }
            } else {
              ;(y > H - 210 || (x > 410 && y > H - 688)) && accept()
            }
          } else {
            y > H - 205 && (x > 324 ? nextOrder() : openOrder(s.n))
          }
        }
      } else if (y > H - 214) {
        ledger = !0
        paint()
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
}

main.onpointermove = (e) => {
  if (!press || press.id !== e.pointerId || paused) {
    return
  }
  const [x, y] = pos(e),
    dy = y - press.y
  if (abs(x - press.x) > 48 && abs(x - press.x) > abs(dy) && 5 === state.n && eventWindow(state)) {
    press.drag || steer(x < press.x)
    press.drag = !0
  } else if (abs(dy) > 29 && ['pickup', 'ride'].includes(state.phase)) {
    press.drag = !0
    press.pedal = dy > 0 ? -1 : 1
    readPedals()
    input < 0 && near(state) && pullIn()
  }
}

main.onpointerup = (e) => {
  if (!press || press.id !== e.pointerId) {
    return
  }
  let tap = !press.drag
  releasePointer()
  tap && action(...pos(e))
}

main.onlostpointercapture = main.onpointercancel = (e) => {
  press?.id === e.pointerId && releasePointer()
}

onkeydown = (e) => {
  if (!loaded || !human || !visible()) {
    return
  }
  const k = e.code,
    nav = e.key || k
  if (framed && ['PageUp', 'PageDown', 'Escape'].includes(nav)) {
    e.preventDefault()
    e.repeat
  } else if (!e.repeat && !roadLost) {
    if (ledger && page >= 0) {
      'Enter' === k
        ? openOrder(page)
        : 'Escape' === k || 'KeyB' === k
          ? (page = -1)
          : ('ArrowRight' !== k && 'ArrowLeft' !== k) || (leaf = (leaf + 1) % receipts[page].length)
      paint()
    } else if (ledger) {
      if ('Escape' === k || 'KeyB' === k) {
        ledger = !1
        paint()
      } else if (/^Digit/.test(k)) {
        let i = (+k.slice(5) || 10) - 1
        i <= cleared() && openOrder(i)
      }
    } else if ('KeyG' !== k || 'offer' !== state.phase) {
      if ('KeyB' !== k || (!paused && !['offer', 'end', 'coda'].includes(state.phase))) {
        if ('Space' === k || 'Escape' === k) {
          return pauseGame()
        }
        if (!paused) {
          if ('Enter' === k) {
            if ('offer' === state.phase) {
              accept()
            } else if ('end' === state.phase) {
              nextOrder()
            } else if ('coda' === state.phase) {
              ledger = !0
              paint()
            } else {
              near(state) ? pullIn() : equipment(state)
            }
          }
          'KeyM' === k && ['pickup', 'board', 'ride', 'reveal'].includes(state.phase) && inspect()
          ;('ArrowLeft' !== k && 'ArrowRight' !== k) || steer('ArrowLeft' === k)
          if ('ArrowUp' === k || 'ArrowDown' === k) {
            pedals.add(k)
            readPedals()
            'ArrowDown' === k && near(state) && pullIn()
          }
        }
      } else {
        ledger = !0
        paint()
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
  document.hidden || upgradeHDTextures()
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
    release()
    beads.length = 0
  }
  wide = landscape
  Object.assign(main.style, {
    left: x + 'px',
    top: top + 'px',
    width: w + 'px',
    height: h + 'px',
  })
  H = wide ? 720 : (648 * h) / w
  W = wide ? (H * w) / h : 648
  extra = wide ? 114 : H - 968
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
  if (!roadLost) {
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
  await Promise.all(
    [
      'lake',
      'places',
      'waiting',
      'ridesA',
      'ridesB',
      'hills',
      'apparition',
      'tarmac',
      'scrub',
      'pierre',
      'verge',
      'cab',
      'mirror',
      'return',
      'studio',
      'trees',
      'village',
    ].map(async (k) => {
      let p = (pics[k] = new Image())
      p.src = assets[k] || k + '.webp'
      await p.decode()
    }),
  )
  initRenderer()
  initRear()
  reset(human ? min(cleared(), 9) : 0)
  initCab()
  resize()
  onresize = resize
  tip.hidden = !0
  startSession()
  view.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    roadLost = !0
    sync()
    tip.hidden = !1
    tip.textContent = taxiText.line('画面中断，正在恢复…')
  })
  view.addEventListener('webglcontextrestored', () => {
    scene = []
    coords.length = 0
    shadows.length = 0
    frameW = frameH = 0
    routeIndex = 0
    initRenderer()
    initRear()
    switchRoad(state.n)
    roadLost = !1
    tip.hidden = !0
    sync()
    paint()
  })
  requestAnimationFrame(frame)
}

let signLanguage

taxiText.listen(() => {
  const key = taxiText.line('槐 树 坪')
  if (loaded && !roadLost) {
    if (signLanguage !== key) {
      const unit = gl.getParameter(gl.ACTIVE_TEXTURE)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, sprites)
      coords.length = 0
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas())
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.activeTexture(unit)
    }
    paint()
  }
  signLanguage = key
})

start().catch((e) => {
  tip.innerText = e.message
  console.error(e)
})
