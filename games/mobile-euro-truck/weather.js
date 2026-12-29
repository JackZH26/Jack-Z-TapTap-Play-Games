const beads = [],
  dropArt = canvas(42, 50)

{
  const c = dropArt.getContext('2d')
  c.scale(1, 1.2)
  let g = c.createRadialGradient(19, 16, 3, 21, 21, 19)
  g.addColorStop(0, 'rgba(162,196,215,.02)')
  g.addColorStop(0.68, 'rgba(50,76,97,.22)')
  g.addColorStop(0.86, '#17294088')
  g.addColorStop(1, '#b1d0e323')
  c.fillStyle = g
  c.beginPath()
  c.arc(21, 21, 19, 0, 7)
  c.fill()
  rim(c, 21, 21, 13, 5, 0.86, 2.34, '#eefaffb0')
  rim(c, 21, 21, 15, 3, 3.8, 4.5, '#faffff97')
}

function weatherStep(s, dt) {
  if (!s.weather && s.time >= s.change) {
    s.cycle = 1 - s.cycle
    s.change = s.time + (s.cycle ? pick(26, 60) : pick(45, 105))
  }
  let target = s.weather ? Number(1 === s.weather) : s.cycle
  s.cloud += clamp(target - s.cloud, -dt * (s.weather ? 0.25 : 0.075), dt * (s.weather ? 0.38 : 0.105))
  s.rain = clamp(1.48 * (s.cloud - 0.28), 0, 1) * (0.88 + 0.12 * sin(0.65 * s.time))
  s.wet += clamp(s.rain - s.wet, 0.04 * -dt, 0.28 * dt)
  let prev = s.swing
  if (s.rain > 0.08 || s.wiper > 0) {
    let before = s.wiper
    s.wiper += dt * (0.53 + 0.27 * s.rain)
    ;(0 === before || (before < 0.5 && s.wiper >= 0.5)) && sound.wipe(0 === before)
    s.wiper >= 1 && (s.wiper = 0)
    s.swing = 0.5 * (1 - cos(2 * PI * s.wiper))
  }
  let count = s.rain * dt * 535
  for (let i = 0; i < floor(count + Math.random()) && beads.length < 550; i++) {
    beads.push({
      x: pick(0, 655),
      y: pick(52, extra + 434),
      size: 1.35 + Math.random() ** 3 * 7,
      age: 0,
      k: pick(0.5, 1.6),
    })
  }
  for (let i = beads.length - 1; i >= 0; i--) {
    let b = beads[i]
    b.age += dt
    if (b.size > 5) {
      b.y += dt * (b.size - 4) * b.k * 5
      b.x += dt * (0.75 * sin(0.2 * b.y) + s.lat) * 1.8
    }
    let gone = b.y > extra + 440 || b.age > 6 || s.rain < 0.04
    for (let pivot of [406, 730]) {
      let x = pivot - b.x,
        y = extra + 425 - b.y,
        d = Math.hypot(x, y),
        a = Math.atan2(y, x)
      d < 371 &&
        d > 48 &&
        a > 0.055 + 1.76 * min(prev, s.swing) &&
        a < 0.119 + 1.76 * max(prev, s.swing) &&
        (gone = !0)
    }
    gone && beads.splice(i, 1)
  }
}

function glass(c, s) {
  if (!(s.rain < 0.01 && 0 === s.swing)) {
    c.save()
    c.beginPath()
    c.rect(0, 0, 648, 445 + extra)
    c.clip()
    c.fillStyle = 'rgba(80,109,143,' + 0.056 * s.rain + ')'
    c.fillRect(0, 0, 648, 445 + extra)
    c.globalAlpha = 0.24 * s.rain
    c.lineWidth = 0.83
    c.beginPath()
    for (let i = 0; i < 156; i++) {
      let y = (s.time * (483 + (i % 7) * 29) + 117.47 * i) % (445 + extra),
        x = (153.75 * i + 2034 - 0.15 * y + 70 * sin(37 * i)) % 685
      c.moveTo(x, y)
      c.lineTo(x - 1.6, y + 7 + (i % 11))
    }
    c.strokeStyle = '#d0e5ff'
    c.stroke()
    c.globalAlpha = min(1, 2.5 * s.rain)
    for (let b of beads) {
      c.drawImage(dropArt, b.x - b.size / 2, b.y - b.size / 2, b.size, 1.22 * b.size)
    }
    c.globalAlpha = 1
    if (s.swing > 0 || s.rain > 0.04) {
      for (let pivot of [406, 730]) {
        c.save()
        c.translate(pivot, 425 + extra)
        c.rotate(0.087 + 1.76 * s.swing)
        c.lineCap = 'round'
        line(-46, 0, -370, 0, 8, '#11181f')
        line(-49, -3, -367, -3, 1, '#707d82')
        line(-10, 0, -168, 12, 12, '#11171b')
        line(-168, 12, -221, 0, 9, '#151b1e')
        line(-8, -3, -166, 8, 2, '#515961')
        c.fillStyle = '#252b31'
        c.fillRect(-234, -6, 28, 14)
        c.restore()
      }
    }
    c.restore()
  }
}
