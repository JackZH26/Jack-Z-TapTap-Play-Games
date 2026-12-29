import { tr } from './language.js'

import { revision, climate, wetStart, zone, road, point, clamp, smooth } from './course.js'

import { Mesh, add, mul, norm, cross, sub } from './mesh.js'

import { basis, sector, distant, vehicle, wheel, canister, transform } from './art.js'

import { pose } from './effects.js'

import { depthMap } from './wetland.js'

import { vs, fs, mirrorFS, dustVS, dustFS, finishFS, bgVS, bgFS } from './lights.js'

const transpose = (a) => [a[0], a[3], a[6], a[1], a[4], a[7], a[2], a[5], a[8]]

const zero = [0, 0, 0],
  identity = basis(0)

export async function renderer(canvas) {
  const gl = canvas.getContext('webgl2', {
    alpha: !0,
    antialias: !0,
    preserveDrawingBuffer: location.search.includes('capture'),
  })
  if (!gl) {
    throw Error(tr('gl'))
  }
  const im = new Image()
  im.src = 'noise.webp'
  await im.decode()
  function program(v, f) {
    const p = gl.createProgram()
    for (const [type, src] of [
      [gl.VERTEX_SHADER, v],
      [gl.FRAGMENT_SHADER, f],
    ]) {
      const s = gl.createShader(type)
      gl.shaderSource(s, src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        throw Error(gl.getShaderInfoLog(s))
      }
      gl.attachShader(p, s)
      gl.deleteShader(s)
    }
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      throw Error(gl.getProgramInfoLog(p))
    }
    const a = {
      p,
    }
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const k = gl.getActiveUniform(p, i).name
      a[k] = gl.getUniformLocation(p, k)
    }
    return a
  }
  const obj = program(vs, fs),
    dust = program(dustVS, dustFS),
    bg = program(bgVS, bgFS)
  const depth = program(vs, '#version 300 es\nprecision highp float;void main(){}')
  const bind = (unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit)
    const t = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, t)
    return t
  }
  const T = gl.TEXTURE_2D
  bind(0)
  gl.texImage2D(T, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im)
  gl.generateMipmap(T)
  function linear(unit) {
    const texture = bind(unit)
    gl.texParameteri(T, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(T, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    return texture
  }
  linear(3)
  gl.texImage2D(T, 0, gl.R8, depthMap.w, depthMap.h, 0, gl.RED, gl.UNSIGNED_BYTE, depthMap.values)
  const mirror = program(vs, mirrorFS),
    reflect = linear(4),
    refFB = gl.createFramebuffer(),
    refDepth = gl.createRenderbuffer()
  let rw = 0,
    rh = 0
  function prepareMirror(w, h) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, refFB)
    const scale = Math.min(reduced ? 0.32 : 0.5, 720 / Math.max(w, h))
    const x = Math.max(1, Math.round(w * scale)),
      y = Math.max(1, Math.round(h * scale))
    if (rw !== x || rh !== y) {
      rw = x
      rh = y
      gl.activeTexture(gl.TEXTURE4)
      gl.texImage2D(T, 0, gl.RGBA, rw, rh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, T, reflect, 0)
      gl.bindRenderbuffer(gl.RENDERBUFFER, refDepth)
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, rw, rh)
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, refDepth)
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
        throw Error('Reflection framebuffer incomplete')
      }
    }
    gl.viewport(0, 0, rw, rh)
    gl.clearColor(0.56, 0.65, 0.69, 0)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
  }
  let res = 1536,
    reduced = !1
  const shadow = bind(1)
  gl.texImage2D(T, 0, gl.DEPTH_COMPONENT24, res, res, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null)
  gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(T, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE)
  const finish = program(bgVS, finishFS)
  bind(2)
  gl.texParameteri(T, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(T, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  let cw = 0,
    ch = 0
  const fb = gl.createFramebuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, T, shadow, 0)
  gl.drawBuffers([gl.NONE])
  gl.readBuffer(gl.NONE)
  gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  function buffer(mesh, fields = [3, 3, 3, 3]) {
    const vao = gl.createVertexArray(),
      buf = gl.createBuffer(),
      stride = fields.reduce((a, b) => a + b)
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    let offset = 0
    fields.forEach((n, i) => {
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i, n, gl.FLOAT, !1, 4 * stride, 4 * offset)
      11 === stride && gl.vertexAttribDivisor(i, 1)
      offset += n
    })
    mesh && gl.bufferData(gl.ARRAY_BUFFER, mesh.data, gl.STATIC_DRAW)
    return {
      vao,
      buf,
      count: mesh ? mesh.data.length / stride : 0,
    }
  }
  function write(b, data, stride) {
    gl.bindBuffer(gl.ARRAY_BUFFER, b.buf)
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW)
    b.count = data.length / stride
  }
  let lastPaint,
    lastRevision = revision
  const weather = new Float32Array(10)
  const models = [0, 1, 2].map((i) => buffer(vehicle(i))),
    tire = buffer(wheel()),
    tank = buffer(canister())
  const workspace = new Mesh()
  const smoke = buffer(null, [3, 4, 4]),
    marks = buffer(),
    fans = buffer(),
    terrain = new Map()
  const sun = norm([-0.85, 0.68, 0.56]),
    right = norm(cross([0, 1, 0], sun)),
    light = transpose([...right, ...cross(sun, right), ...mul(sun, -1)])
  function tile(i) {
    terrain.has(i) || terrain.set(i, buffer(sector(i, workspace.clear())))
    return terrain.get(i)
  }
  for (let i = -64; i <= 160; i += 32) {
    tile(i)
  }
  function camera(g, w, h) {
    const r = road(g.s),
      wide = smooth((w / h - 0.52) / 0.81)
    const curve = smooth(25 * Math.abs(r.k)),
      dash = Math.max(smooth(g.boost / 1.2), 1.35 * g.jet)
    const yaw =
      0.39 * r.yaw +
      0.34 * road(g.s - 8).yaw +
      0.27 * road(g.s + 15).yaw -
      (0.109 + 0.245 * wide) -
      0.108 * Math.sin(g.angle)
    const pitch = -0.402 - 0.082 * curve + 0.046 * wide + 0.38 * r.slope
    const axes = basis(yaw, pitch, -0.042 * g.turn + 0.006 * Math.sin(53 * g.time) * g.hit)
    const half = (9.35 + 1.92 * curve + 0.93 * dash + 0.029 * g.v) / Math.max(0.66, Math.pow(w / h, 0.71))
    const o = point(g.s, 0.79 * g.x, 0.72 + 0.37 * g.air)
    const pivot = add(o, mul(axes.slice(6), 1.6))
    const distance = 19.5 + 3 * wide + 3 * curve
    return {
      target: pivot,
      cam: transpose(axes),
      eye: add(pivot, mul(axes.slice(6), -distance)),
      lens: [(half * w) / h, half, distance, 0.025 * dash - 0.303],
    }
  }
  return function drawScene(g, fx, quality = 1) {
    if (!reduced && quality < 0.8) {
      reduced = !0
      res = 896
      gl.activeTexture(gl.TEXTURE1)
      gl.texImage2D(T, 0, gl.DEPTH_COMPONENT24, res, res, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null)
    }
    if (lastRevision !== revision) {
      for (const b of terrain.values()) {
        gl.deleteBuffer(b.buf)
        gl.deleteVertexArray(b.vao)
      }
      terrain.clear()
      lastRevision = revision
    }
    if (g.paint !== lastPaint) {
      lastPaint = g.paint
      write(models[0], vehicle(0, lastPaint).data, 12)
    }
    climate(g.s, weather)
    const w = canvas.width,
      h = canvas.height,
      { target, eye, cam, lens } = camera(g, w, h)
    const items = [],
      mirrorItems = [],
      i0 = 32 * Math.floor(g.s / 32)
    for (let i = i0 - 64; i <= i0 + 160; i += 32) {
      const item = [tile(i), zero, identity]
      items.push(item)
      i + 32 >= g.s - 35 && i <= g.s + 69 && mirrorItems.push(item)
    }
    const terrainCount = items.length
    for (const [k, b] of terrain) {
      if (k < i0 - 64 || k > i0 + 160) {
        gl.deleteBuffer(b.buf)
        gl.deleteVertexArray(b.vao)
        terrain.delete(k)
      }
    }
    for (const can of g.cans) {
      if (can.taken || can.s < g.s - 22 || can.s > g.s + 98) {
        continue
      }
      const bob = Math.sin(4.2 * g.time + can.s)
      items.push([tank, point(can.s, can.x, 0.45 + 0.105 * bob), basis(road(can.s).yaw + 0.31 * bob, 0, -0.11)])
    }
    let hero
    for (const [i, c] of [g, ...g.traffic].entries()) {
      if (Math.abs(c.s - g.s) > 106) {
        continue
      }
      const p = pose(c)
      i || (hero = p)
      items.push([models[i ? (c.heavy ? 1 : 2) : 0], p.o, p.m])
      for (const wheel of p.wheel) {
        const m = basis(p.yaw + (wheel.z > 0 ? 0.31 * c.steer : 0), c.spinWheel)
        items.push([tire, add(wheel.p, [0, 0.475, 0]), m])
      }
    }
    const { data, mesh, water } = fx.render(g)
    water.used && write(fans, water.data, 12)
    write(marks, new Float32Array(mesh.data), 12)
    write(smoke, data, 11)
    const mat = (u, m) => gl.uniformMatrix3fv(u, !1, m)
    function use(p) {
      gl.useProgram(p.p)
      p.cam && mat(p.cam, cam)
      p.lens && gl.uniform4fv(p.lens, lens)
      gl.uniform3fv(p.target, target)
      p['weather[0]'] && gl.uniform1fv(p['weather[0]'], weather)
      p.wetStart && gl.uniform1f(p.wetStart, wetStart)
      p.time && gl.uniform1f(p.time, g.time)
      p.light && mat(p.light, light)
      p.lamps && gl.uniform3f(p.lamps, g.brake, g.tail, g.boost)
      p.bake && gl.uniform1i(p.bake, p === depth ? 1 : 0)
    }
    function render(p, b, o, m) {
      mat(p.model, m)
      gl.uniform3fv(p.origin, o)
      gl.bindVertexArray(b.vao)
      gl.drawArrays(gl.TRIANGLES, 0, b.count)
    }
    gl.enable(gl.DEPTH_TEST)
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
    gl.viewport(0, 0, res, res)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    use(depth)
    for (let i = 0; i < items.length; i++) {
      ;(i < terrainCount && i0 - 64 + 32 * i > g.s + 96) || render(depth, ...items[i])
    }
    if ([i0 - 64, i0, i0 + 160].some((s) => 2 === zone(s) || 5 === zone(s))) {
      prepareMirror(w, h)
      const r = road(g.s + 4),
        n = norm([-r.slope * r.si, 1, -r.slope * r.co])
      use(mirror)
      gl.uniform4f(mirror.plane, ...n, -(r.x * n[0] + r.y * n[1] + r.z * n[2]))
      for (const item of mirrorItems) {
        render(mirror, ...item)
      }
      for (let i = terrainCount; i < items.length; i++) {
        render(mirror, ...items[i])
      }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, w, h)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.disable(gl.DEPTH_TEST)
    gl.bindVertexArray(null)
    gl.useProgram(bg.p)
    gl.uniform1fv(bg['weather[0]'], weather)
    gl.uniform1f(bg.aspect, w / h)
    gl.uniform2f(bg.where, g.s, road(g.s).yaw)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.enable(gl.DEPTH_TEST)
    use(obj)
    gl.uniform1i(obj.reduced, reduced ? 1 : 0)
    gl.uniform1i(obj.wetMap, 3)
    gl.uniform1i(obj.reflectionTex, 4)
    gl.uniform4fv(obj['wakes[0]'], fx.wakes)
    gl.uniform1i(obj.shadowTex, 1)
    gl.uniform3fv(obj.eye, eye)
    gl.uniform3fv(obj.sun, sun)
    gl.uniform3fv(obj.head, hero.o)
    gl.uniform3fv(obj.nose, hero.m.slice(6))
    gl.uniform2f(obj.size, w, h)
    for (const item of items) {
      render(obj, ...item)
    }
    render(obj, marks, zero, identity)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
    gl.depthMask(!1)
    water.used && render(obj, fans, zero, identity)
    use(dust)
    gl.uniform3fv(dust.head, hero.o)
    gl.bindVertexArray(smoke.vao)
    gl.drawArraysInstanced(gl.TRIANGLE_FAN, 0, 4, smoke.count)
    gl.disable(gl.BLEND)
    gl.depthMask(!0)
    gl.activeTexture(gl.TEXTURE2)
    if (w !== cw || h !== ch) {
      gl.texImage2D(T, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
      cw = w
      ch = h
    }
    gl.copyTexSubImage2D(T, 0, 0, 0, 0, 0, w, h)
    gl.generateMipmap(T)
    gl.bindVertexArray(null)
    gl.disable(gl.DEPTH_TEST)
    gl.useProgram(finish.p)
    gl.uniform1i(finish.scene, 2)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
}
