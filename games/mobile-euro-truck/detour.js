'use strict'

const showNames = [
  'automatic',
  'rain',
  'clear',
  'aurora',
  'meteors',
  'twister',
  'embers',
  'rainbow',
  'eclipse',
  'snow',
  'dusk',
]

const dark = [0, 0, 0, 0.95, 0.95, 0.5, 0.71, 0.12, 0.79, 0.39, 0.22]

const routes = [3, 4, 5, 6, 7, 8, 9, 10]

const freightNames = ['loading', 'egg', 'air', 'lavender', 'gpu', 'loaf', 'ice', 'orbit']

const adSites = [114, 313, 667, 851, 1141, 1313, 1697, 1973]

let fleet, small, freight, skySeed

function variation() {
  skySeed = (Math.imul(1664525, skySeed) + 1013904223) >>> 0
  return skySeed / 4294967296
}

function tripReset(s) {
  fleet = small = freight = 0
  skySeed = routeSalt
  Object.assign(s, {
    dial: 0,
    show: 0,
    mix: 0,
    dim: 0,
    sheen: 0,
    quip: 0,
    autoShow: 0,
    nextSky: 7,
    skyBag: [3],
    reward: 0,
    cued: !1,
    waitMerge: null,
    upcoming: -1,
    lap: 0,
    postTime: 0,
    postcards: 65535 & (Number(readSetting('d900', 0)) || 0),
  })
}

function trimLevel(type) {
  const id = type < 2 ? fleet++ : 2 === type ? small++ : freight++
  const star = 0 === type && id % 6 === 0
  const load = [4, 0, 2, 1, 5, 7, 6, 3][id % 8]
  const roof = (id + 3 * type) % 10
  return {
    ink: star ? 2 : [4, 2, 3, 6, 5, 1][(5 * id + 2 * type) % 6],
    star,
    print: roof < 4 ? 8 + roof : roof < 8 ? 52 + roof : -1,
    load,
  }
}

function selectScene(s, n) {
  s.dial = n
  s.weather = 0 === n ? 0 : 1 === n ? 1 : 2
  if (!n) {
    s.cycle = s.cloud > 0.5 ? 1 : 0
    s.change = s.time + pick(18, 38)
    s.nextSky = s.time + 5
    s.autoShow = 0
  }
}

function forecast(s) {
  if (!(s.time < s.nextSky || s.danger || s.lock > 0)) {
    if (s.autoShow) {
      s.autoShow = 0
      s.nextSky = s.time + 12 + 19 * variation()
    } else if (!(s.cycle || s.rain > 0.04 || (s.z > 380 && s.z < 585) || (s.z > 1430 && s.z < 1550))) {
      if (!s.skyBag.length) {
        const bag = routes.slice()
        while (bag.length) {
          s.skyBag.push(bag.splice(floor(variation() * bag.length), 1)[0])
        }
      }
      s.autoShow = s.skyBag.pop()
      s.nextSky = s.time + 19 + 12 * variation()
    }
  }
}

function countBits(n) {
  let total = 0
  while (n) {
    n &= n - 1
    total++
  }
  return total
}

function logbook(s) {
  const count = countBits(s.postcards)
  $('#journal').textContent =
    gameText.text('journal', {
      count,
    }) +
    ' · ' +
    gameText.text(16 === count ? 'complete' : 'next')
  const album = $('#album')
  const keys = freightNames.concat(showNames.slice(3))
  const cells = [4, 0, 2, 1, 5, 7, 6, 3, 8, 9, 10, 11, 12, 13, 14, 15].map((i) => {
    const cell = document.createElement('span')
    cell.textContent = gameText.text(keys[i])
    cell.className = (i < 8 ? 'cargo' : 'sky') + (s.postcards & (1 << i) ? ' earned' : '')
    return cell
  })
  album.replaceChildren(...cells)
}

function safeReturn(s, trip) {
  s.reward = 1
  const sky = s.show >= 3 && s.mix > 0.6 ? s.show : 0
  let stamps = s.postcards
  sky && (stamps |= 1 << (sky + 5))
  if (trip.load >= 0) {
    stamps |= trip.cargo | (1 << trip.load)
    let nearest = 1 / 0
    for (let i = 0; i < adSites.length; i++) {
      const distance = (adSites[i] + LOOP - s.z) % LOOP
      if (distance >= 70 && distance < nearest) {
        s.upcoming = i
        nearest = distance
      }
    }
    s.punchline = trip.load
    s.adTo = s.meters + nearest + 45
  }
  if (stamps !== s.postcards) {
    const newFreight = stamps & ~s.postcards & 255
    s.postcards = stamps
    save('d900', stamps)
    s.postTime = s.time + 3.5
    s.postNote = newFreight ? freightNames[31 - Math.clz32(newFreight)] : showNames[sky]
  }
  3 === sky || 4 === sky ? sound.hitCue(sky) : sound.hitCue(4 === trip.load ? 'fan' : 'clear')
}

function detourStep(s, dt) {
  s.dial || forecast(s)
  const mode = s.dial || (s.cycle && 5 !== s.autoShow ? 0 : s.autoShow)
  if (s.show !== mode || mode < 3) {
    s.mix = max(0, s.mix - dt * (s.dial ? 2.4 : 0.38))
    if (!s.mix) {
      s.show = mode
      s.cued = !1
    }
  } else {
    s.mix = min(1, s.mix + dt * (s.dial ? 1.8 : 0.34))
  }
  s.dim = dark[s.show] * s.mix
  s.sheen = (7 === s.show || 3 === s.show || 4 === s.show ? 0.69 : 0.23) * s.mix
  if (!s.cued && s.mix > 0.71 && !s.danger && !s.lock) {
    sound.hitCue(s.show)
    s.cued = !0
  }
  s.reward = max(0, s.reward - 0.44 * dt)
  if (s.lock > 0 || s.danger) {
    ;(s.quip || s.reward) && sound.hush()
    s.quip = s.postTime = s.reward = 0
    s.lock && (s.waitMerge = null)
  }
  if (s.waitMerge && 0 === s.lane && s.x > -0.25 && !s.danger) {
    human && safeReturn(s, s.waitMerge)
    s.waitMerge = null
  }
  for (let v of s.traffic) {
    if (!v.star || v.called) {
      continue
    }
    const d = v.z - s.z
    if (d < 32) {
      v.called = !0
      if (d > 8 && 0 === s.lane && s.x > -0.35 && s.lock <= 0 && !s.danger) {
        if (human) {
          s.quip = s.time + 2.05
          sound.hitCue('robot')
        }
      } else {
        v.hideGuest = !0
      }
    }
  }
}

function cabLight(c, s) {
  if (!s.mix) {
    return
  }
  c.save()
  c.globalCompositeOperation = 'source-atop'
  c.fillStyle = 'rgba(5,15,38,' + 0.59 * s.dim + ')'
  c.fillRect(0, -extra, 648, H)
  const glow = c.createLinearGradient(0, 235, 0, 790)
  const ink =
    3 === s.show
      ? '47,245,182'
      : 6 === s.show || 10 === s.show
        ? '255,122,39'
        : 8 === s.show
          ? '255,189,80'
          : '120,161,252'
  glow.addColorStop(0, 'rgba(' + ink + ',0)')
  glow.addColorStop(0.34, 'rgba(' + ink + ',.18)')
  glow.addColorStop(1, 'rgba(' + ink + ',0)')
  c.globalAlpha = s.mix
  c.fillStyle = glow
  c.fillRect(0, 235, 648, 560)
  c.restore()
}

function flakes(c, s) {
  if (9 === s.show && s.mix) {
    c.save()
    c.fillStyle = '#f8fcff'
    for (let i = 1; i <= 168; i++) {
      const k = (i % 5) + 1,
        span = 451 + extra
      let y = (133.31 * i + s.time * (39 + 19 * k)) % span
      let x = (((119.17 * i - 18 * s.time + 17 * sin(s.time + k)) % 700) + 700) % 700
      c.globalAlpha = (0.17 + 0.084 * k) * s.mix
      c.beginPath()
      c.ellipse(x, y, 0.48 * k, 0.75 * k, 0.4, 0, 7)
      c.fill()
    }
    c.restore()
  }
}

const sheetHeight = 1920

function printSheet() {
  const sheet = canvas(1024, 1920),
    c = sheet.getContext('2d', {
      willReadFrequently: !0,
    })
  function box(x, y, w, h, col, r = 0) {
    c.fillStyle = col
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fill()
  }
  function text(s, x, y, size, col, maxW = 231) {
    c.textAlign = 'center'
    c.font = '900 ' + size + 'px Arial'
    c.fillStyle = col
    c.fillText(s, x, y, maxW)
  }
  function arc(x, y, r, col) {
    c.fillStyle = col
    c.beginPath()
    c.arc(x, y, r, 0, 7)
    c.fill()
  }
  const cream = '#fff5dc',
    navy = '#142638',
    amber = '#f39822'
  function baguette(x, y) {
    c.save()
    c.translate(x, y)
    box(-92, -17, 184, 38, '#904916', 19)
    box(-92, -21, 184, 36, '#efac45', 18)
    for (let i = -62; i <= 68; i += 31) {
      c.save()
      c.translate(i, -6)
      c.rotate(0.56)
      box(-4, -13, 9, 27, cream, 5)
      c.restore()
    }
    c.restore()
  }
  const boards = [
    ['BAGUETTE', 'PRO MAX', '#174333'],
    ['404', 'PLAGE INTROUVABLE', '#134676'],
    ['99%', 'CHARGEMENT…', '#4a2f62'],
    ['5G', 'OIES MOBILES', '#91272e'],
    ['800 m', 'CAFÉ  EXPRESS', '#742d1f'],
    ['MISTRAL', 'AIR DE PROVENCE', '#195665'],
    ['RADIO SUD', 'FM  103.2', '#c74317'],
    ['D 900', 'DÉJÀ VU ?', '#2d3a26'],
  ]
  for (let i = 0; i < 28; i++) {
    c.save()
    c.translate((i % 4) * 256, 120 * floor(i / 4))
    c.scale(1, 120 / 144)
    if (i < 8) {
      const [big, little, color] = boards[i]
      box(4, 4, 248, 136, navy, 5)
      box(7, 7, 242, 129, cream, 4)
      box(10, 10, 236, 123, color, 3)
      if (0 === i) {
        baguette(126, 38)
        text(big, 128, 95, 40, cream)
      } else if (3 === i) {
        text('5G', 62, 90, 70, cream)
        for (let j = 0; j < 5; j++) {
          let x = 126 + 21 * j,
            y = 79 - 10 * j
          box(x - 4, y, 9, 18 + 10 * j, cream, 4)
          arc(x, y, 8, cream)
          box(x + 5, y - 1, 9, 4, amber)
        }
      } else if (2 === i) {
        text(big, 128, 73, 67, cream)
        box(42, 81, 172, 10, navy)
        box(42, 81, 158, 10, '#b2ee7b')
      } else {
        text(big, 128, 87, Math.min(73, 370 / big.length), cream)
      }
      text(little, 128, 121, 22, '#ffcd68')
    } else if (8 === i) {
      box(20, 68, 211, 70, navy, 15)
      box(25, 75, 201, 40, '#dc8841', 10)
      box(120, 68, 14, 70, '#342315')
      box(45, 115, 14, 22, navy)
      box(187, 115, 14, 22, navy)
    } else if (9 === i) {
      baguette(128, 100)
      box(50, 73, 10, 65, navy)
      box(188, 73, 10, 65, navy)
    } else if (10 === i) {
      box(50, 74, 156, 63, navy, 12)
      box(56, 78, 144, 52, '#ffc532', 11)
      text('TAXI', 128, 119, 43, navy)
    } else if (11 === i) {
      box(11, 117, 234, 20, '#44312c', 6)
      box(42, 78, 92, 41, '#94794e', 5)
      box(136, 52, 80, 67, '#a43429', 6)
      box(167, 52, 11, 67, cream)
      box(74, 78, 13, 42, navy)
    } else if (i >= 12 && i < 16) {
      const [big, little, color] = [
        ['99%', 'EN COURS', '#382452'],
        ['FRAGILE', 'UN OEUF', '#c04e19'],
        ['AIR', 'DE PROVENCE', '#185768'],
        ['N° 5', 'LAVANDE', '#4b376d'],
      ][i - 12]
      box(4, 4, 248, 136, color, 4)
      for (let u = 14; u < 255; u += 14) {
        box(u, 4, 2, 134, '#ffffff16')
      }
      if (12 === i) {
        text('99%', 128, 79, 80, cream)
        box(18, 98, 220, 16, navy)
        box(18, 98, 210, 16, '#bcf481')
      } else {
        text(big, 128, 85, 60, cream)
        text(little, 128, 119, 23, '#ffce65')
      }
    } else if (i >= 16 && i < 20) {
      const bob = [-0.37, 0.16, 0.54, 0.16][i - 16]
      for (const j of [-1, 1]) {
        c.save()
        c.translate(128 + 39 * j, 103)
        c.rotate(j * (0.65 + j * bob * 0.63))
        box(-10, -68, 20, 84, navy, 8)
        box(-6, -57, 12, 61, amber, 5)
        for (let a = -1; a <= 1; a++) {
          box(10 * a - 14 + 10, 4 * a * a - 89, 8, 32, cream, 4)
        }
        box(-14, -73, 29, 24, cream, 8)
        c.restore()
      }
      box(92, 89, 72, 50, navy, 10)
      box(99, 99, 58, 39, '#ff8b12', 9)
      box(78, 19, 100, 80, navy, 30)
      box(83, 23, 90, 70, '#ff951c', 27)
      box(88, 37, 80, 47, '#05212c', 18)
      arc(110, 56, 7, '#8bfff8')
      arc(146, 56, 7, '#8bfff8')
      box(117, 69, 22, 5, cream, 2)
    } else if (20 === i) {
      box(3, 4, 250, 136, '#302245')
      box(13, 43, 230, 55, '#181b2c')
      box(18, 50, 219, 41, '#b8f15d')
    } else if (21 === i) {
      box(5, 6, 246, 132, '#f4be64')
      box(84, 103, 86, 12, '#ab6426', 6)
      c.fillStyle = cream
      c.beginPath()
      c.ellipse(127, 67, 29, 41, 0.13, 0, 7)
      c.fill()
    } else if (22 === i) {
      box(5, 6, 246, 132, '#9ec7ba')
      c.strokeStyle = navy
      c.lineWidth = 2
      c.beginPath()
      c.moveTo(130, 80)
      c.quadraticCurveTo(150, 116, 120, 137)
      c.stroke()
      arc(130, 53, 31, '#e94226')
      arc(120, 39, 6, '#f7c885')
    } else if (23 === i) {
      box(5, 6, 246, 132, '#50346a')
      text('PROVENCE', 128, 87, 50, cream)
    } else if (i >= 24) {
      const color = ['#4f3768', '#f3ba5d', '#449679', '#4b3972'][i - 24]
      box(7, 7, 242, 130, navy, 6)
      box(11, 10, 234, 124, cream, 4)
      box(14, 13, 228, 118, color, 3)
      text(['100%', 'COCOTTE', 'O₂', 'N° 5'][i - 24], 128, 91, 57, cream)
    }
    c.restore()
  }
  c.save()
  c.translate(0, 1015)
  c.scale(0.487, 0.5)
  const line = (d, color) => {
    const p = new Path2D(d)
    c.fillStyle = color
    c.fill(p)
  }
  const grad = (y, b, ...cols) => {
    let g = c.createLinearGradient(0, y, 0, b)
    cols.forEach((q, j) => g.addColorStop(j / (cols.length - 1), q))
    return g
  }
  for (const x of [38, 429]) {
    box(x, -78, 52, 76, '#101214', 12)
  }
  line(
    'M28 -39 Q9 -68 30 -176 L60 -205 Q15 -205 11 -221 Q12 -240 53 -225 L69 -209 Q111 -321 160 -327 Q256 -342 352 -327 Q398 -321 440 -209 L457 -224 Q502 -239 501 -221 Q496 -205 454 -205 L482 -176 Q505 -68 479 -39 Q255 -27 28 -39',
    grad(-339, -29, '#dce6ee', '#697581', '#fffbf0', '#b5c0c8', '#778796'),
  )
  line(
    'M83 -206 Q112 -286 153 -312 Q251 -329 359 -312 Q394 -289 429 -206 Q258 -222 83 -206',
    grad(-328, -205, '#658695', '#263347', '#101722'),
  )
  line('M62 -190 L155 -140 L357 -140 L450 -190 Q257 -230 62 -190', '#e1e7e4')
  line('M42 -43 L69 -87 L126 -77 L384 -77 L443 -87 L470 -43 Q245 -17 42 -43', '#161d27')
  for (let i = 0; i < 2; i++) {
    c.save()
    if (i) {
      c.translate(512, 0)
      c.scale(-1, 1)
    }
    line('M43 -183 Q120 -154 147 -124 Q38 -125 43 -183', '#182432')
    line('M53 -171 L136 -134 Q59 -144 53 -171', '#e6faff')
    line('M85 -204 L145 -310 L183 -314 L112 -209', '#fff4df24')
    c.restore()
  }
  box(182, -102, 148, 39, '#fefcf1', 5)
  text('TESLA ?', 256, -73, 30, navy)
  c.restore()
  const lime = '#aade1c',
    black = '#101821'
  function goggles() {
    for (let j of [-1, 1]) {
      const x = 34 * j
      arc(x, 0, 31, black)
      arc(x, 0, 25, '#28688c')
      arc(x - 3, -2, 20, '#0c2133')
      arc(x - 5, -9, 7, '#e5ffff')
      arc(x + 9, 5, 4, lime)
    }
  }
  function cat(x, y, scale, wave) {
    c.save()
    c.translate(x, y)
    c.scale(scale, scale)
    box(-56, 31, 112, 80, black, 24)
    box(-50, 35, 100, 76, lime, 22)
    for (let j of [-1, 1]) {
      c.save()
      c.scale(j, 1)
      line('M10 -36 L62 -79 L66 11 L31 16', black)
      line('M18 -32 L57 -67 L60 8 L28 7', amber)
      line('M31 -25 L51 -53 L52 2', '#fa7560')
      c.restore()
    }
    box(-73, -49, 146, 111, black, 47)
    box(-68, -44, 136, 98, amber, 44)
    box(-36, 19, 72, 35, cream, 17)
    goggles()
    arc(0, 25, 7, black)
    box(-8, 36, 16, 5, navy, 2)
    for (let j of [-1, 1]) {
      box(49 * j - 6, 65, 12, 42, cream, 3)
      box(16 * j - 4, -43, 8, 11, '#aa4917', 4)
    }
    if (wave >= 0) {
      c.save()
      c.translate(57, 78)
      c.rotate(0.25 + 0.23 * wave)
      box(-12, -61, 30, 74, black, 11)
      box(-6, -61, 19, 67, amber, 9)
      arc(4, -69, 25, black)
      arc(4, -69, 21, cream)
      arc(4, -65, 10, '#f38c70')
      for (let j = -1; j <= 1; j++) {
        arc(4 + 10 * j, 4 * j * j - 79, 4, '#f38c70')
      }
      c.restore()
    }
    c.restore()
  }
  function gpu(x, y, phase) {
    box(x - 3, y + 5, 83, 32, '#667689', 3)
    box(x - 5, y + 2, 4, 38, cream)
    box(x, y + 7, 80, 26, black, 3)
    box(x + 16, y + 35, 35, 3, '#ffd447')
    for (let j = 0; j < 3; j++) {
      c.save()
      c.translate(x + 13 + 25 * j, y + 20)
      arc(0, 0, 12, '#667689')
      arc(0, 0, 11, '#17252c')
      c.rotate(phase)
      for (let k = 0; k < 7; k++) {
        line('M-2 0 Q-7 -7 1 -10 L4 -9 Q1 -5 2 0', '#afbec0')
        c.rotate(0.898)
      }
      arc(0, 0, 3, lime)
      c.restore()
    }
    box(x + 76, y + 11, 3, 16, lime)
  }
  function sign(big, small, color) {
    box(5, 5, 246, 134, navy, 6)
    box(9, 8, 238, 127, cream, 6)
    box(13, 12, 230, 119, color, 5)
    text(big, 128, 85, min(68, 342 / big.length), cream, 218)
    text(small, 128, 117, 24, '#ffdd92', 212)
  }
  for (let i = 30; i < 64; i++) {
    if (32 !== i) {
      c.save()
      c.translate((i % 4) * 256, 120 * floor(i / 4))
      c.scale(1, 120 / 144)
      if (33 === i) {
        box(5, 5, 246, 134, black)
        box(6, 6, 244, 39, lime)
        text('NVIDIA', 128, 40, 43, black)
        cat(128, 94, 0.61, 2)
      } else if (i < 36) {
        const frame = (i % 2) + (i > 31 ? 2 : 0)
        box(4, 3, 248, 138, black, 4)
        box(4, 3, 248, 42, lime)
        text('NVIDIA', 128, 38, 41, '#121811')
        for (let k = 0; k < 2; k++) {
          for (let j = 0; j < 2; j++) {
            gpu(17 + 89 * j, 47 + 44 * k, 0.225 * frame)
          }
        }
        cat(216, 95, 0.4, [0, 1, 2, 1][frame])
        box(5, 136, 246, 4, lime)
      } else if (36 === i) {
        cat(115, 64, 0.73, 1)
      } else if (37 === i) {
        box(3, 4, 250, 136, '#71342c')
        text('XXL', 128, 69, 72, cream)
        baguette(128, 100)
      } else if (38 === i) {
        sign('-18°C', 'GLACIER EXPRESS', '#15749c')
      } else if (39 === i) {
        sign('MOON', 'LIVRAISON 24H', '#363569')
      } else if (40 === i) {
        box(3, 4, 250, 136, black)
        for (let k = 0; k < 3; k++) {
          for (let j = 0; j < 2; j++) {
            gpu(33 + 102 * j, 7 + 43 * k, 0.25)
          }
        }
        for (let x of [8, 242]) {
          box(x, 4, 6, 136, lime)
        }
      } else if (41 === i) {
        box(3, 4, 250, 136, '#953523')
        baguette(128, 69)
      } else if (42 === i) {
        box(3, 4, 250, 136, '#85bfc9')
        for (let j = 0; j < 3; j++) {
          box(37 + 60 * j, 42, 51, 57, '#e2fdff', 10)
        }
      } else if (43 === i) {
        box(3, 4, 250, 136, '#172947')
        arc(127, 72, 50, cream)
        arc(110, 90, 14, '#cfc0ab')
        arc(140, 46, 12, '#cfc0ab')
      } else if (44 === i) {
        sign('60 FPS', 'MERCI GPU', '#35500d')
      } else if (45 === i) {
        sign('2 m', 'PAIN SANS FIN', '#873329')
      } else if (46 === i) {
        sign('H₂O', 'OUVERT EN ÉTÉ', '#206477')
      } else if (47 === i) {
        sign('RETOUR', 'MISSION LUNE', '#3a385c')
      } else if (48 === i) {
        line('M82 140 L94 52 L162 52 L174 140', '#cfaa79')
        line('M77 56 L128 7 L179 56', '#743829')
        box(117, 111, 21, 29, '#382826', 8)
        box(116, 76, 22, 18, navy)
        box(121, 77, 11, 16, '#ffe387')
      } else if (49 === i) {
        box(18, 60, 220, 80, '#d9ad7a')
        line('M6 62 L31 33 L225 33 L250 62', '#80392a')
        for (let j of [43, 109, 175]) {
          box(j, 95, 38, 45, navy, 6)
          box(j + 4, 101, 30, 25, '#ffdd8b', 3)
        }
        for (let j = 0; j < 12; j++) {
          box(13 + 19 * j, 75, 20, 22, j % 2 ? '#b44131' : cream, 4)
        }
        baguette(128, 30)
      } else if (50 === i) {
        box(48, 80, 160, 61, '#b6a896')
        arc(127, 79, 54, '#e7d3b5')
        box(72, 76, 111, 12, '#667689')
        c.save()
        c.translate(129, 52)
        c.rotate(-0.55)
        box(-23, -9, 93, 18, '#667689')
        box(61, -13, 11, 26, black)
        c.restore()
        box(108, 108, 40, 33, navy)
        box(115, 111, 26, 14, amber)
      } else if (51 === i) {
        c.save()
        c.translate(128, 72)
        for (let j = 0; j < 4; j++) {
          box(0, -67, 16, 49, cream)
          box(-3, -68, 5, 70, '#47291e')
          c.rotate(Math.PI / 2)
        }
        arc(0, 0, 10, black)
        c.restore()
      } else if (52 === i) {
        sign('FSD ?', 'AUTO-ÉCOLE', '#7d3030')
      } else if (53 === i) {
        sign('Ctrl + Z', 'DEMI-TOUR', '#184561')
      } else if (54 === i) {
        sign('AFK', 'CAFÉ À 800 m', '#75401a')
      } else if (55 === i) {
        sign('404', 'LA MER EST ICI', '#195e7a')
      } else if (56 === i) {
        for (let j of [-1, 1]) {
          arc(126 + 63 * j, 108, 29, navy)
          arc(126 + 63 * j, 108, 22, cream)
        }
        line(
          'M63 109 L109 60 L142 105 L63 109 L142 105 L172 56 L190 110 L182 110 L170 72 L144 113 L53 113 L104 54 L96 39 L115 39 L115 51 L147 95 L165 49 L155 36 L185 36 L185 44 L169 44 L181 64 L172 65 L144 110 L110 67 L72 109',
          '#dc3817',
        )
      } else if (57 === i) {
        for (let j = 0; j < 3; j++) {
          box(8 + 4 * j, 124 - 17 * j, 237 - 7 * j, 16, [cream, amber, '#20808a'][j], 8)
        }
      } else if (58 === i) {
        box(42, 108, 172, 29, navy)
        arc(127, 85, 48, '#ffaf25')
        arc(145, 64, 7, black)
        box(163, 79, 51, 13, '#c3381d', 5)
      } else if (59 === i) {
        box(15, 115, 226, 22, black, 5)
        for (let j = 0; j < 3; j++) {
          box(34 + 68 * j, 53, 59, 63, '#80a7c2', 26)
          arc(54 + 68 * j, 71, 8, cream)
        }
      } else {
        60 === i
          ? sign('88.6', 'RIVIERA JAZZ', '#3f3932')
          : 61 === i
            ? sign('96.4', 'NUIT ÉLECTRO', '#523276')
            : 62 === i
              ? sign('103.2', 'SUD ROCK', '#8e3421')
              : sign('MUTE', 'LE SILENCE', '#344d3e')
      }
      c.restore()
    }
  }
  return sheet
}

function printFace(arr, i, a, b, c, d, br = 1) {
  const u = (i % 4) * 256,
    w = 120 * floor(i / 4)
  quad(arr, a, b, c, d, [(u + 2) / 1024, (w + 2) / 1920, (u + 254) / 1024, (w + 118) / 1920], 10, br)
}

function poster(arr, i, x, z, y, w, h) {
  let [a, b] = pt(x, z, y),
    u = (w * cos(yaw(z))) / 2,
    d = (w * sin(yaw(z))) / 2
  printFace(arr, i, [a - u, b, z + d], [a + u, b, z - d], [a + u, b + h, z - d], [a - u, b + h, z + d])
}

function costume(arr, v, s, d) {
  if (v.star && d > 0.65) {
    const [a, b, z] = pt(v.x, v.z),
      u = 1.05 * cos(yaw(z)),
      q = 1.05 * sin(yaw(z))
    quad(
      arr,
      [a - u, b, z + q],
      [a + u, b, z - q],
      [a + u, b + 1.56, z - q],
      [a - u, b + 1.56, z + q],
      [0, 0.440625, 0.244, 1015 / 1920],
      10,
      1.19,
    )
  }
  if (d > 120) {
    return
  }
  let z = v.z,
    x = v.x
  if (3 === v.type) {
    const gpu = 4 === v.load
    const rear = gpu ? [30, 31, 34, 35][floor(10 * s.time) % 4] : v.load < 4 ? 12 + v.load : 32 + v.load
    d > 0.65 && poster(arr, rear, x, z - 0.075, gpu ? 1.06 : 1.38, 2.25, gpu ? 2.49 : 1.65)
    const t = yaw(z)
    function edge(l, h) {
      return [
        path(z) + x - 1.264 * cos(t) + sin(t) * l,
        rise(z + cos(t) * l) + h,
        z + cos(t) * l + 1.264 * sin(t),
      ]
    }
    if (gpu) {
      for (let a of [0.2, 3.12, 6.04]) {
        printFace(
          arr,
          0.2 === a ? 33 : 40,
          edge(a + 2.69, 1.05),
          edge(a, 1.05),
          edge(a, 3.62),
          edge(a + 2.69, 3.62),
        )
      }
      printFace(arr, 36, edge(11.19, 1.96), edge(9.48, 1.96), edge(9.48, 3.35), edge(11.19, 3.35))
    } else {
      printFace(
        arr,
        v.load < 4 ? 20 + v.load : 36 + v.load,
        edge(7.8, 1.23),
        edge(0.99, 1.23),
        edge(0.99, 3.34),
        edge(7.8, 3.34),
      )
    }
  } else {
    v.star && !v.hideGuest && 0 === s.lane && s.x > -0.45 && s.lock <= 0
      ? poster(arr, 16 + (floor(8 * s.time) % 4), x - 0.63, z - 0.14, 1.16, 1.66, 0.98)
      : !v.star &&
        v.print >= 0 &&
        poster(arr, v.print, x, z, [1.45, 2.14, 1.64][v.type], 9 === v.print ? 2.21 : 1.37, 0.69)
  }
}

function roadAds(arr, s) {
  for (const [i, at] of adSites.entries()) {
    const d = (at + LOOP - s.z) % LOOP
    if (d < 1 || d > 158) {
      continue
    }
    const x = i % 3 === 2 ? -7.8 : 7.65,
      z = s.z + d
    for (let j of [-1, 1]) {
      pole(arr, x + 1.44 * j, z, 0.135, 2.11, 0.24)
    }
    const reward = i === s.upcoming && s.meters < s.adTo
    const lap = s.lap + Number(at < s.z),
      normal = (i + 3 * lap) % 12
    const ad = 6 === normal ? 60 + s.station : normal < 8 ? normal : 44 + normal
    poster(arr, reward ? (s.punchline < 4 ? 24 : 40) + s.punchline : ad, x, z - 0.1, 1.54, 5.3, 2.79)
  }
  for (const [id, at] of [171, 740, 1016, 1619, 1885].entries()) {
    const d = (at + LOOP - s.z) % LOOP
    if (d <= 1 || d > 164) {
      continue
    }
    const x = id % 2 ? -13 : 13,
      z = s.z + d
    const kind = id % 3
    poster(arr, 48 + kind, x, z, -0.2, 13, 1 === kind ? 6 : 9)
    if (0 === kind) {
      const angle = s.time * (5 === s.show ? 1.65 : 0.56)
      const rotor = (u, v) => pt(x + u * cos(angle) - v * sin(angle), z - 1, 5 + u * sin(angle) + v * cos(angle))
      printFace(arr, 51, rotor(-6, -3.3), rotor(6, -3.3), rotor(6, 3.3), rotor(-6, 3.3))
    }
  }
}

let dome, D

function initDome() {
  dome = gl.createProgram()
  gl.attachShader(
    dome,
    shader(
      gl.VERTEX_SHADER,
      '\n layout(location=0) in vec3 pos;\n layout(location=1) in vec2 uv;\n out vec2 v;\n void main(){v=uv;gl_Position=vec4(pos.xy,.99999,1.);}',
    ),
  )
  gl.attachShader(
    dome,
    shader(
      gl.FRAGMENT_SHADER,
      '\n in vec2 v;\n uniform sampler2D sky,noiseMap;\n uniform vec4 sun,screen,detour;\n uniform float mirror,crop;\n uniform vec2 climate;\n out vec4 outColor;\n float gray(vec3 c){return dot(c,vec3(.22,.69,.09));}\n  float h21(vec2 q){vec3 n=fract(q.xyx*.1031);n+=dot(n,n.yzx+33.33);return fract((n.x+n.y)*n.z);}\n float fogN(vec2 x){return textureLod(noiseMap,x/512.,0.).r;}\n float fb(vec2 u){return .51*fogN(u)+.26*fogN(u*2.15)+.15*fogN(u*4.21)+.08*fogN(u*9.54);}\n vec3 stars(vec2 uv,float scale,float t){\n  vec2 id=floor(uv*scale);float k=h21(id);\n  vec2 d=fract(uv*scale)-.16-.68*vec2(h21(id+31.9),h21(id+3.1));\n  return mix(vec3(.58,.86,1.),vec3(1.,.84,.63),fract(k*83.42))*smoothstep(.77,1.,k)*exp(-dot(d,d)*112.)*(.75+.21*sin(176.*k+t*2.5));\n }\n vec3 tails(vec2 uv,float t,bool fire){\n  vec3 c=vec3(0.);\n  float turbulence=fire?fb(uv*vec2(156.,64.)+vec2(0.,t*6.)):0.;\n  for(int i=0;i<7;i++){\n   if(fire&&i>3)break;\n   float n=float(i),tick=t*(fire?.38:.79)+n*.372;\n   float r=h21(vec2(n,floor(tick)));\n   float a=fract(tick);\n   vec2 v=normalize(vec2(fire?-.44+r*.38:-1.06+r*.64,1.));\n   vec2 pt=vec2(.197+fract(4.32*r+n*.732)*.77,.124+.17*r)+v*a*(fire?.55:.66);\n   vec2 q=uv-pt;\n   float x=abs(q.x*v.y-q.y*v.x),y=-dot(q,v);\n   float fade=smoothstep(.01,.17,a)*(1.-smoothstep(.81,1.,a));\n   float line=smoothstep(-.005,.003,y)*exp(-max(0.,y)*(fire?11.:16.));\n   float head=length(q);\n   if(fire){\n    float f=turbulence;\n    float w=.011+.11*abs(y);\n    float gas=exp(-x/w)*line*f*2.7;\n    c+=fade*(vec3(.09,.9,.45)*(gas+.45*exp(-32.*head))+\n       vec3(1.,.71,.15)*(exp(-x*320.)*line+exp(-head*77.))+\n       vec3(1.65,1.95,1.52)*(1.-smoothstep(.003,.011,head+f*.003)));\n   }else{\n    c+=fade*(vec3(.26,.60,1.)*(exp(-x*158.)*line*.76+exp(-head*72.)*.63)+vec3(1.05,1.07,.94)*(line*exp(-x*840.)*1.75+exp(-head*313.)*2.7));\n   }\n  }\n  return c;\n }\n vec3 celestial(vec3 day,vec3 l,vec2 p,float f){\n  int m=int(detour.x+.5);\n  if(m<3||detour.y<=0.)return day;\n  float t=detour.z;\n  // Keep the distant skyline anchored to the road as the cab crops in landscape.\n  float stretch=1.+1.42*crop;\n  vec2 q=vec2(.52+(p.x-.47)*1.32,.60+(p.y-.60)*stretch);\n  float x=q.x,y=q.y;\n  float horizon=1.-smoothstep(.524,.609,y+.042*(gray(l)-.64));\n  float light=gray(l);\n  vec3 c=day;\n  if(m==3||m==4){\n   vec3 low=m==3?vec3(.043,.192,.23):vec3(.315,.171,.35);\n   vec3 background=mix(vec3(.023,.043,.114),low,smoothstep(.05,.66,y));\n   float haze=fb(q*vec2(7.,10.)+t*.011)-.47;\n   background+=vec3(.204,.181,.324)*haze+.09*(l.b-l.r);\n   c=mix(l*vec3(.146,.237,.375),background+.076*(l-.56),horizon);\n   vec2 uv=q*vec2(1.36,1.);\n   c+=horizon*(stars(uv,38.,t)+.63*stars(uv,73.,t)+.31*stars(uv,113.,t));\n   if(m==3){\n    for(int i=0;i<3;i++){\n     float j=float(i);\n     float u=x*5.2+j*1.8+.16*sin(t*.36+x*17.)+.22*sin(12.*x+j*3.6+t*.23);\n     float bandY=.367+.111*sin(u+t*.29)+.031*sin(3.75*u+t*.35)+j*.064;\n     float h=bandY-y;\n     float wave=.46+.41*fb(vec2(u*6.+h*1.42,t*.32+j))+.18*sin(u*15.+t*.68);\n     float ray=.7+.44*fogN(vec2(u*52.+h*17.,.28*t));\n     float curtain=exp(-abs(h)*(h>0.?9.:56.))*smoothstep(-.048,.022,h)*wave*ray;\n     vec3 tint=mix(vec3(.017,.99,.51),vec3(.168,.47,.92),smoothstep(.012,.15,h));\n     tint=mix(tint,vec3(.78,.184,.88),smoothstep(.076,.209,h));\n     c+=horizon*(.81-j*.184)*(tint*curtain+.18*vec3(.09,.76,.68)*exp(-abs(h)*13.));\n    }\n   }else{\n    float stardust=exp(-7.*abs(y-.1-.44*x+.19*haze))*max(0.,.6+haze*2.8);\n    c+=horizon*(vec3(.33,.294,.46)*stardust+tails(q,t,false));\n   }\n  }else if(m==5){\n   vec2 z=q*vec2(6.,13.)+vec2(-t*.13,0.);\n   float cloud=fb(z),distanceToShelf=y-.245-.165*(cloud-.37);\n   vec3 base=mix(vec3(.12,.171,.213),vec3(.85,.73,.59),smoothstep(-.24,.396,distanceToShelf));\n   base=base*(.56+.74*light)+vec3(.17,.23,.26)*(cloud-.5);\n   c=mix(l*vec3(.78,.78,.77),base,horizon);\n   float bend=.074*sin(6.3*y+.39*t)+.015*sin(15.*y+t*.42);\n   float center=.626+.034*sin(.17*t)+bend;\n   float span=max(0.,.583-y);\n   float w=.016+1.81*span*span*span+.016*span;\n   float u=(x-center)/w;\n   float torn=fb(vec2(4.7*u+2.4*t,58.*y+u*2.7+t*1.9));\n   float fall=abs(u)+.64*(torn-.54);\n   float core=1.-smoothstep(.55,1.47,fall);\n   float curtain=exp(-abs(x-center)*6.)*.44;\n   float dust=length(vec2((x-center)*.79,(y-.569)*2.7));\n   float cloudbase=(1.-smoothstep(.04,.19,dust+cloud*.07))*(.45+torn*.6);\n   c=mix(c,vec3(.14,.153,.18)+.088*cloud,(1.-smoothstep(-.07,.06,distanceToShelf))*.81);\n   vec3 twister=vec3(.115,.126,.145)+.176*(torn-.27)+.125*clamp(u,-1.,1.);\n   float opa=smoothstep(.12,.285,y)*(1.-smoothstep(.58,.62,y));\n   c=mix(c,twister,clamp(core+.25*curtain,0.,1.)*opa);\n   c=mix(c,vec3(.362,.281,.221)+.14*cloud,cloudbase);\n  }else if(m==6){\n   float lava=fb(q*vec2(8.,14.)+vec2(0.,t*.08));\n   c=l*vec3(.268,.156,.186)+vec3(.24,.086,.033)+.33*(lava-.5);\n   c+=horizon*tails(q,t,true);\n   c+=vec3(.91,.34,.04)*exp(-abs(y-.575)*12.)*(.51+lava*.31);\n  }else if(m==7){\n   float a=length((q-vec2(.55,.863))*vec2(.89,1.));\n   vec3 rainbow=.5+.5*cos(vec3(0.,2.1,4.19)+clamp((a-.58)*85.,-4.3,.8));\n   float arc=exp(-pow(abs(a-.56)*42.,2.)); vec3 outer=.5+.5*cos(vec3(0.,2.1,4.19)+clamp((.628-a)*118.,-4.3,.8));\n   c=l*vec3(.753,.849,.97)+.14*smoothstep(.42,.63,y)+horizon*((rainbow-.12)*arc*.45+(outer-.12)*.24*exp(-pow(abs(a-.645)*62.,2.)));\n  }else if(m==8){\n   float r=length((q-vec2(.567,.404))*vec2(1.29+4.4*crop,1.));\n   float corona=exp(-abs(r-.097)*39.);\n   c=l*vec3(.38,.33,.374)+vec3(.251,.116,.062)*smoothstep(.31,.58,y);\n   c+=(vec3(.94,.663,.26)*corona+vec3(1.42,1.37,1.27)*exp(-abs(r-.097)*225.))*(.94+fogN(q*93.)*.14);\n   c=mix(vec3(.048,.042,.068),c,smoothstep(.089, .094,r));\n  }else if(m==9){\n   c=vec3(.505,.588,.727)+.36*(l-.33);\n  }else if(m==10){\n   c=l*vec3(1.21,.674,.52)+vec3(.29,.18,.168)*smoothstep(.3,.57,y);\n  }\n  if(detour.w>0.&&(m==3||m==4)){\n   float r=1.-detour.w;\n   vec2 d=q-vec2(.97-r*.91,.23+r*.32);\n   float trail=abs(d.y+.35*d.x);\n   c+=horizon*vec3(.65,.94,1.)*sin(3.14159*r)*(1.25*exp(-trail*280.-abs(d.x)*10.)*smoothstep(-.012,.002,d.x)+exp(-length(d)*100.));\n  }\n  return mix(day,c,detour.y);\n }\n\n void main(){\n   vec2 frag=gl_FragCoord.xy*screen.xy;\n   vec2 toSun=(frag-vec2(screen.z,screen.w))*vec2(1.,screen.x/screen.y);\n   float flare=exp(-3.45*length(toSun))*(1.-climate.x);\n\n    float f=mirror>0.5?2.*sun.z-v.y:v.y;\n    vec2 p=vec2(sun.x+(v.x-.5)*sun.y,(f-sun.z)*sun.w+.85);\n    vec3 l=texture(sky,vec2(1.-abs(mod(p.x,2.)-1.),clamp(p.y,.001,.994))).rgb;\n    vec3 overcast=vec3(.13,.171,.22)+gray(l)*vec3(.48,.49,.50);\n    float clouds=texture(sky,vec2(.82-.26*v.x,.035+.42*p.y)).r;\n    overcast+=vec3((clouds-.48)*.37)*(1.-smoothstep(.49,.72,p.y));\n    vec3 day=mix(l*vec3(1.038,1.035,1.04),overcast,climate.x)+vec3(1.,.77,.47)*flare*.083;\n    outColor=vec4(celestial(day,l,p,f),1.);return;\n }',
    ),
  )
  gl.linkProgram(dome)
  if (!gl.getProgramParameter(dome, gl.LINK_STATUS)) {
    throw Error('Sky ' + gl.getProgramInfoLog(dome))
  }
  gl.useProgram(dome)
  D = {}
  for (let n of ['sky', 'noiseMap', 'sun', 'screen', 'mirror', 'climate', 'detour', 'crop']) {
    D[n] = gl.getUniformLocation(dome, n)
  }
  gl.uniform1i(D.sky, 2)
  gl.uniform1i(D.noiseMap, 1)
  gl.useProgram(program)
}

function drawDome(st, mirror, ax, span, center, scale, sx, sy) {
  gl.useProgram(dome)
  gl.uniform1f(D.crop, cabCrop / 158)
  gl.uniform4f(D.sun, ax, span, center, scale)
  gl.uniform4f(D.screen, 1 / (mirror ? MW : view.width), 1 / (mirror ? MH : view.height), sx, sy)
  gl.uniform1f(D.mirror, mirror)
  gl.uniform2f(D.climate, st.cloud, st.wet)
  gl.uniform4f(D.detour, st.show || 0, st.mix || 0, st.time % 4096, st.reward || 0)
  draw(backdrop)
  gl.useProgram(program)
}
