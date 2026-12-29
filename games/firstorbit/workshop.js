import { distantBay } from './bayLighting.js'

import * as T from './three.js'

import {
  assembly,
  Fe,
  carbon,
  chrome,
  alloy,
  seal,
  ash,
  paint,
  oxide,
  copper,
  orange,
  work,
  ice,
  beacon,
  green,
  pi,
} from './foundry.js'

import { moduleModel, round } from './detail.js'

const clamp = (x) => Math.min(1, Math.max(0, x)),
  ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))

const ink = [0x172528, 0.62, 0.52, 0.75],
  zinc = [0x6e7d7b, 0.44, 0.65, 0.76]

function hall() {
  const room = assembly(({ hull, box, cyl, link, pipe }) => {
    box(ink, 0, 16, -6, 55, 80, 0.32)
    for (let i = -6; i <= 6; i++) {
      let x = 3.4 * i
      box(carbon, x, 16, -5.77, 0.24, 80, 0.28)
      for (let j = 0; j < 11; j++) {
        box(zinc, x + 0.3 * j, 16, -5.76, 0.043, 80, 0.086)
      }
      for (let j = -2; j < 10; j++) {
        let y = 5.1 * j
        box(Fe, x, y, -5.42, 3.33, 0.13, 0.39)
        link(Fe, [x - 1.64, y, -5.36], [x + 1.64, y + 5.1, -5.36], 0.1)
        if (i % 2 === 0) {
          box(ink, x, y + 0.31, -5.3, 2.67, 0.37, 0.48)
          box(ice, x, y + 0.31, -5.03, 2.42, 0.09, 0.08)
        }
      }
    }
    for (let s of [-1, 1]) {
      let x = s > 0 ? 2.39 : -8.81
      for (let k = 0; k < 3; k++) {
        cyl(0 == k ? copper : Fe, x + s * k * 0.27, 16, -2.37, 0.117, 60)
      }
      for (let k of [-1, 1]) {
        box(ash, x + 0.39 * k, 16, -2.01, 0.13, 60, 0.18)
      }
      for (let j = -4; j < 20; j++) {
        let y = 2.43 * j
        box(Fe, x, y, -2.16, 1.35, 0.22, 1.22)
        box(oxide, x, y, -1.49, 1.36, 0.095, 0.065)
        for (let k = 0; k < 9; k++) {
          box(alloy, x, y + 0.26 * k, -1.99, 0.78, 0.034, 0.039)
        }
        j % 3 === 0 && box(work, x + 0.21, y + 0.44, -1.52, 0.071, 0.6, 0.065)
      }
    }
    for (let j = -2; j <= 6; j++) {
      let y = 6.8 * j
      box(Fe, -3, y, -4.1, 26, 0.22, 2.53)
      for (let k = -22; k < 18; k++) {
        box(ash, 0.78 * k, y + 0.48, -2.94, 0.032, 0.96, 0.042)
      }
      for (let k = 1; k < 3; k++) {
        box(orange, -2, y + 0.48 * k, -2.94, 32, 0.035, 0.05)
      }
      for (let k = 0; k < 3; k++) {
        cyl(0 === k ? oxide : alloy, -3, y - 0.39 - 0.19 * k, -3.21, 0.068, 26, 'x')
      }
    }
  })
  return room
}

function carrier() {
  return assembly(({ box, arc, cyl, ring, link, hull, studs }) => {
    for (let s of [-1, 1]) {
      box(Fe, 1.09 * s, 0, -0.24, 0.192, 3.84, 0.37)
      box(chrome, 1.06 * s, 0, -0.037, 0.063, 3.77, 0.056)
      cyl(copper, 1.225 * s, 0, -0.11, 0.041, 3.84)
      for (let j = -4; j <= 4; j++) {
        box(s > 0 ? ash : alloy, 1.17 * s, 0.384 * j, -0.098, 0.18, 0.038, 0.194)
      }
      for (let j of [-1, 1]) {
        hull(paint, 1.102 * s, 1.42 * j, 0.16, 0.29, 0.56, 0.46, 0.048)
        box(ink, 1.102 * s, 1.42 * j, 0.399, 0.23, 0.411, 0.029)
        for (let k = 0; k < 4; k++) {
          box(orange, 1.102 * s, 1.54 * j - j * k * 0.08, 0.424, 0.2, 0.038, 0.02, 0, 0, 0.31)
        }
      }
    }
    for (let k of [-1, 1]) {
      let y = 1.79 * k
      arc(Fe, 1.08, y, 0.26, 0.16, 2 * pi, 0, 40)
      ring(alloy, 0, y, 0, 1.175, 0.043, 'y', 48)
      studs(0, y + 0.091, 0, 1.058, 30, 0.034, 'y')
      arc(orange, 1.195, y, 0.034, 0.061, 1.41, 0, 18)
    }
    for (let j = 0; j < 10; j++) {
      const a = (pi * (j + 0.5)) / 10
      cyl(j % 3 === 0 ? bronzeColor : ash, Math.cos(a), 0, -Math.sin(a), 0.042, 3.52)
    }
    for (let k of [-1, 1]) {
      box(ice, 0.89 * k, 0, -0.78, 0.05, 2.58, 0.05)
    }
  })
}

const bronzeColor = [0x936c50, 0.49, 0.69, 0.64]

function clamps() {
  const group = new T.Group()
  for (let k of [-1, 1]) {
    let jaw = assembly(({ hull, cyl, box, ring, link }) => {
      for (let s of [-1, 1]) {
        hull(Fe, 0, 1.16 * s, 0.51, 0.43, 0.36, 0.42, 0.04)
        box(orange, 0, 1.16 * s, 0.74, 0.423, 0.22, 0.047)
        cyl(alloy, 0, 1.16 * s, 0.79, 0.067, 0.05, 'z', 8)
        cyl(chrome, 0.26 * k, 1.16 * s, 0.48, 0.094, 0.48, 'x')
        ring(Fe, 0, 1.16 * s, 0.804, 0.102, 0.013, 'z', 24)
        box(ink, 0, 1.16 * s, 0.821, 0.082, 0.018, 0.014)
        for (let i = -1; i < 2; i++) {
          cyl(0 === i ? copper : Fe, k * (0.28 + 0.067 * i), 1.16 * s, 0.48, 0.127, 0.037, 'x')
        }
        link(alloy, [0.1 * k, 1.02 * s, 0.44], [0.47 * k, 0.78 * s, 0.39], 0.05)
        box(ink, 0.18 * k, 1.174 * s, 0.705, 0.055, 0.213, 0.034)
        box(work, 0.18 * k, 1.174 * s, 0.737, 0.025, 0.165, 0.025)
      }
    })
    jaw.userData.sign = k
    group.add(jaw)
  }
  return group
}

function centerModule(id, variant) {
  let outer = new T.Group(),
    item = moduleModel(id, variant),
    box = new T.Box3().setFromObject(item),
    span = box.getSize(new T.Vector3())
  item.position.sub(box.getCenter(new T.Vector3()))
  outer.add(item)
  let extent = Math.max(span.x, span.z),
    scale = Math.min(1.93 / extent, 3.31 / span.y)
  outer.userData = {
    variant,
    scale,
    extent,
    diam: Math.max(span.y, extent),
    min: 0.5 * span.y * scale,
  }
  return outer
}

export function createWorkshop(scene, canvas, dropHandler, joining) {
  const room = hall(),
    light = new T.PointLight(0xffebcf, 35, 14),
    bench = new T.Group()
  const backdrop = distantBay(room, scene.environment)
  const edge = new T.PointLight(0x9acaff, 21, 11)
  bench.add(backdrop.surface, light, edge)
  scene.add(bench)
  const bays = [],
    mounts = [],
    parts = [],
    rack = new T.Group()
  let hintTimer,
    holdTimer,
    sel,
    sourceX,
    sourceY,
    width,
    height,
    span,
    veh,
    focus = 1,
    installed = 0,
    pending = !1,
    progress = 0,
    goal = 0,
    at = 0,
    yaw = 0.38,
    pitch = -0.16,
    scale = 1,
    drag = null,
    anim = null,
    shift = 0,
    roll = 0
  const cradle = assembly(({ box, cyl, ring, link, studs, hull, pipe }) => {
    cyl(ink, 0, 0.001, 0, 0.836, 0.031, 'y', 56)
    for (let k = 0; k < 4; k++) {
      ring(3 === k ? copper : chrome, 0, 0.02, 0, 0.32 + 0.147 * k, 0.011, 'y', 54)
    }
    round(32, (x, z, a, i) => {
      box(i % 4 ? alloy : orange, 0.963 * x, -0.105, 0.963 * z, 0.023, 0.101, 0.174, 0, a)
      i % 4 === 0 && box(ash, 0.674 * x, 0.039, 0.674 * z, 0.088, 0.042, 0.32, 0, a)
    })
    for (let side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        pipe(0 === i ? copper : seal, 0.025, [
          [0.66 * side, -0.27, 0.56 + 0.05 * i],
          [0.88 * side, -0.44, 0.59 + 0.05 * i],
          [0.88 * side, -0.85, 0.61 + 0.045 * i],
          [0.77 * side, -0.96, 0.66 + 0.04 * i],
        ])
      }
      for (let j = 0; j < 7; j++) {
        box(Fe, 0.61 * side, -1.52 - 0.139 * j, 0.651, 0.085, 0.072, 0.063)
      }
      cyl(chrome, 0.85 * side, -1.95, 0.49, 0.071, 1.9)
      hull(carbon, 0.854 * side, -1.07, 0.964, 0.314, 0.181, 0.074, 0.019)
      for (let i = -1; i < 2; i++) {
        box(0 === i ? orange : alloy, 0.854 * side + 0.086 * i, -1.07, 1.01, 0.056, 0.066, 0.038)
      }
    }
    cyl(Fe, 0, -0.08, 0, 1.04, 0.18, 'y', 48)
    ring(orange, 0, 0, 0, 0.99, 0.026, 'y', 48)
    studs(0, 0.023, 0, 0.88, 28, 0.033, 'y')
    cyl(ink, 0, -0.294, 0, 0.72, 0.26, 'y', 48)
    cyl(chrome, 0, -0.645, 0, 0.45, 0.56, 'y', 48)
    for (let j of [-1, 1]) {
      box(Fe, 0.62 * j, -0.62, 0, 0.22, 0.63, 0.47)
      box(oxide, 0.62 * j, -0.52, 0.236, 0.225, 0.16, 0.036)
      box(ash, 0.89 * j, -0.174, 0, 0.118, 0.32, 0.16)
      link(alloy, [0.86 * j, -0.23, 0], [0.57 * j, -0.65, 0], 0.048)
    }
    hull(zinc, 0, -1.12, 0, 2.22, 0.46, 1.8, 0.046)
    box(ink, 0, -1.11, 0.92, 1.84, 0.315, 0.071)
    box(ice, 0, -1.1, 0.965, 0.87, 0.035, 0.02)
    box(carbon, 0, -2.93, 0, 1.46, 3.33, 1.28)
  })
  bench.add(cradle)
  const helper = document.getElementById('fitHint')
  function hint(text, delay = 1800) {
    clearTimeout(hintTimer)
    helper.hidden = !1
    helper.textContent = text
    delay && (hintTimer = setTimeout(() => (helper.hidden = !0), delay))
  }
  function releasePointer() {
    clearTimeout(holdTimer)
    drag = null
    helper.hidden = !0
    socket.classList.remove('ready')
  }
  const grip = document.getElementById('grip'),
    socket = document.getElementById('socket'),
    trace = document.getElementById('trace')
  for (let i = 0; i < 5; i++) {
    let bay = new T.Group(),
      jaw = clamps(),
      frame = carrier()
    bay.add(frame, jaw)
    bay.userData = {
      frame,
      jaw,
    }
    bays.push(bay)
    rack.add(bay)
  }
  function sync(choice, bits) {
    installed = bits
    for (let i = 0; i < 5; i++) {
      if (parts[i]?.userData.variant !== choice[i]) {
        if (parts[i]) {
          parts[i].removeFromParent()
          parts[i].traverse((o) => o.geometry?.dispose())
        }
        parts[i] = centerModule(i, choice[i])
        bays[i].add(parts[i])
      }
      let o = parts[i]
      o.position.set(0, 0, 0)
      o.rotation.set(0, 0, 0)
      o.scale.setScalar(o.userData.scale)
      o.visible = !!(bits & (1 << i))
      let lock = bays[i].userData.jaw
      lock.children.forEach((c) => (c.position.x = c.userData.sign * (o.visible ? 0.94 : 1.37)))
    }
  }
  function reset() {
    yaw = 0.47
    pitch = 0 === focus ? -0.42 : 0.21
    scale = 1
    roll = 0
  }
  function start() {
    if (pending && !anim && bench.visible) {
      releasePointer()
      anim = {
        from: progress,
        pitch,
        yaw,
        shift,
        t: 0,
      }
      document.getElementById('seat').textContent = '接合中'
      joining?.('motor')
      grip.hidden = socket.hidden = trace.hidden = !0
    }
  }
  function pointerDown(e, handle = !1) {
    if (anim || drag || !bench.visible) {
      return
    }
    e.target.setPointerCapture(e.pointerId)
    const rect = canvas.getBoundingClientRect()
    let x = e.clientX - rect.left,
      y = e.clientY - rect.top
    drag = {
      x,
      y,
      id: e.pointerId,
      grip: handle,
      yaw,
      pitch,
      roll,
      travel: 0,
      body: pending && Math.hypot(x - sourceX, y - sourceY) < 0.25 * width,
    }
    !handle &&
      drag.body &&
      (holdTimer = setTimeout(() => {
        if (drag && drag.travel < 8) {
          drag.grip = !0
          hint('已抓取 · 拖至右侧插槽', 0)
        }
      }, 320))
  }
  function pointerMove(e) {
    if (!drag || drag.id !== e.pointerId) {
      return
    }
    const rect = canvas.getBoundingClientRect()
    const dx = e.clientX - rect.left - drag.x,
      dy = e.clientY - rect.top - drag.y
    drag.travel = Math.hypot(dx, dy)
    drag.travel > 8 && clearTimeout(holdTimer)
    if (drag.grip) {
      let cx = (drag.x + dx) / width,
        cy = (drag.y + dy) / height
      const wasReady = drag.snap
      drag.snap = cx >= 0.56 && cx <= 0.91 && cy > 0.245 && cy < 0.875
      progress = drag.snap ? 1 : clamp(dx / (0.44 * width))
      shift = drag.snap ? 0 : (11.3 * -dy) / height
      drag.snap ? hint('接口已对齐 · 松手锁紧', 0) : hint('拖至右侧插槽或接口标签', 0)
      socket.classList.toggle('ready', drag.snap)
      drag.snap && !wasReady && joining?.('snap')
    } else if (pending) {
      yaw = drag.yaw + 0.017 * dx
      pitch = drag.pitch + 0.017 * dy
    } else {
      roll = Math.min(0.92, Math.max(-0.92, drag.roll + 0.014 * dx))
    }
  }
  function pointerUp(e, cancel = !1) {
    if (!drag || drag.id !== e.pointerId) {
      return
    }
    const d = drag
    releasePointer()
    if (d.grip) {
      if (!cancel && (d.travel < 7 || d.snap)) {
        start()
      } else {
        progress = 0
        shift = 0
        cancel || hint('未对齐 · 拖到右侧金属插槽后松手')
      }
      socket.classList.remove('ready')
    }
  }
  grip.onpointerdown = (e) => pointerDown(e, !0)
  grip.onpointermove = pointerMove
  grip.onpointerup = (e) => pointerUp(e)
  grip.onpointercancel = (e) => pointerUp(e, !0)
  grip.onclick = (e) => {
    0 === e.detail && start()
  }
  socket.onclick = start
  return {
    resize: function resize() {
      if (!anim) {
        releasePointer()
        progress = pending ? 0 : 1
        shift = 0
      }
    },
    expose: backdrop.expose,
    displayFlight: function displayFlight(film) {
      for (let i = 0; i < 5; i++) {
        const packed = !!(installed & (1 << i))
        const hidden =
          4 === i &&
          (film?.time >= film?.plan.at.fair || film?.time >= film?.plan.at.release || veh.star || veh.shuttle)
        parts[i].visible = packed && !hidden
      }
    },
    attach: function attach(v) {
      veh = v
      const r = 0.76 * Math.min(v.r, 1.57),
        sp = v.sep
      const centers = [
        1.98,
        Math.max(8.34, 0.64 * sp),
        Math.max(4.54, 0.3 * sp),
        sp + 0.55 * (Math.min(v.mid, 24) - sp),
        Math.min(v.base + 1.66, 28.25),
      ]
      for (let i = 0; i < 5; i++) {
        let bay = bays[i],
          y = centers[i],
          size = 0 === i ? 0.75 * r : 4 === i ? 0.78 * r : 2 === i ? 0.65 * r : r
        const owner = i < 3 ? v.lower : 4 === i && v.stage3 ? v.stage3 : v.upper
        let socket = new T.Group()
        socket.position.y = (y - owner.position.y) / owner.scale.y
        socket.scale.set(size / owner.scale.x, size / owner.scale.y, size / owner.scale.z)
        owner.add(socket)
        socket.add(bay)
        mounts[i] = socket
      }
    },
    detach: function detach() {
      for (let i = 0; i < 5; i++) {
        rack.add(bays[i])
      }
    },
    focusOn: function focusOn(i, choice, bits) {
      sel && (sel.visible = !!(bits & (1 << focus)))
      releasePointer()
      sync(choice, bits)
      focus = i
      sel = parts[i]
      pending = !(bits & (1 << i))
      goal = mounts[i].position.y
      at = 0
      progress = pending ? 0 : 1
      anim = null
      drag = null
      shift = 0
      at = goal
      reset()
      bench.visible = !0
    },
    sync,
    show: function show(visible) {
      bench.visible = visible
      grip.hidden = socket.hidden = trace.hidden = !visible || !pending
      if (!visible) {
        anim = null
        releasePointer()
        progress = 0
        shift = 0
        for (let i = 0; i < 5; i++) {
          let o = parts[i]
          if (o) {
            o.position.set(0, 0, 0)
            o.scale.setScalar(o.userData.scale)
            o.rotation.set(0, 0, 0)
            o.visible = !!(installed & (1 << i))
            bays[i].userData.frame.visible = bays[i].userData.jaw.visible = !1
          }
        }
      }
    },
    draw: function draw(cam, delta, zoom) {
      width = canvas.clientWidth
      height = canvas.clientHeight
      let aspect = width / height,
        fill = Math.min(1.29, Math.max(0.79, zoom))
      let size = mounts[focus].scale.x * mounts[focus].parent.scale.x
      let flightY = veh.upper.position.y,
        flightS = veh.upper.scale.y
      at = goal
      let center = focus < 3 ? at : flightY + at * flightS
      span = (Math.max(7.6, 9.7 / aspect) * size) / (pending ? 1 : fill)
      const wide = span * aspect
      if (anim) {
        anim.t += Math.min(0.066, delta)
        let f = ease(anim.t / 0.74)
        progress = anim.from + (1 - anim.from) * f
        pitch = anim.pitch * (1 - f)
        yaw = anim.yaw * (1 - f)
        shift = anim.shift * (1 - f)
      }
      const locked = pending ? (anim ? ease((anim.t - 0.71) / 0.28) : 0) : 1
      let preview = pending ? 1 - ease((progress - 0.28) / 0.72) : 0
      let offset = wide * (pending ? 0.206 - 0.206 * ease((progress - 0.8) / 0.2) : 0)
      let distance = span / (2 * Math.tan((cam.fov * pi) / 360))
      cam.position.set(-offset, center + 0.091 * distance, distance)
      cam.lookAt(-offset, center, 0)
      let main = veh.root
      main.position.set(0, 0, 0)
      main.rotation.set(0, pending ? 0 : roll, 0)
      room.position.set(-offset, center - 16 * size, -1.2 * size)
      room.scale.setScalar(Math.max(0.84, size))
      room.position.y = center - 16 * room.scale.x
      light.position.set(-2 * size, center + 2.8 * size, 3 * size)
      light.intensity = 24 * size * size
      edge.position.set(-offset - 3.6 * size, center + 1.85 * size, -1.69 * size)
      edge.intensity = 35 * size * size
      for (let i = 0; i < 5; i++) {
        let { frame, jaw } = bays[i].userData
        frame.visible = jaw.visible = i === focus
        i === focus && jaw.children.forEach((c) => (c.position.x = c.userData.sign * (1.39 - 0.45 * locked)))
        i !== focus && (parts[i].visible = !!(installed & (1 << i)))
      }
      const s = sel.userData
      sel.visible = !0
      sel.rotation.set(pitch * preview, yaw * preview, 0, 'YXZ')
      const drawSize = Math.min(0.56 * span, 0.39 * wide) * fill
      sel.scale.setScalar(s.scale + (drawSize / (size * s.diam) - s.scale) * preview)
      let x = -0.446 * wide * (1 - progress)
      sel.position.set(x / size, shift / size + 0.57 * Math.sin(progress * Math.PI), 0.14 * preview)
      cradle.visible = pending
      if (pending) {
        let cradleScale = Math.min(0.388 * drawSize, 0.147 * wide)
        cradle.scale.setScalar(cradleScale)
        cradle.position.set(-offset - 0.24 * wide, center - 0.51 * drawSize - 0.08 * size, 0)
      }
      sourceX = 0.26 * width
      sourceY = 0.5 * height
      grip.hidden = socket.hidden = trace.hidden = !pending || !!anim
      if (pending && !anim) {
        grip.style.left = 26 + 44 * progress + '%'
        grip.style.top = socket.style.top = '76%'
      }
      if (anim && anim.t >= 1.04) {
        anim = null
        pending = !1
        installed |= 1 << focus
        dropHandler(focus)
      }
    },
    start,
    reset,
    pointerDown,
    pointerMove,
    pointerUp,
    get active() {
      return !!anim
    },
    get open() {
      return bench.visible
    },
  }
}
