import * as T from 'three'
import { V, group, pos, pi } from './sculpt.js'
import { cfg, clamp, cos, sin, bearing, turns, finishRadius } from './sim.js'
import { halberd } from './halberd.js'
const rand = (a, b) => a + (b - a) * Math.random()
function inkPaper() {
  const n = 256,
    b = new Uint8Array(n * n)
  for (let i = 0; i < b.length; i++) b[i] = Math.random() * 255
  const tex = new T.DataTexture(b, n, n, T.RedFormat)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearMipMapLinearFilter
  tex.generateMipmaps = true
  tex.needsUpdate = true
  return tex
}
function ground(scene, paper, i) {
  const u = {
    paper: { value: paper },
    area: { value: V() },
    range: { value: 0 },
    phase: { value: 0 },
    kind: { value: 0 },
    shade: { value: 0 },
    width: { value: 0 },
  }
  const mat = new T.ShaderMaterial({
    uniforms: u,
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec2 p;
 void main(){p=position.xy*.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 p;
 uniform sampler2D paper;
 uniform vec3 area;
 uniform float range,width,phase,kind,shade;
 float grain(vec2 k){return texture2D(paper,k*.00390625).r;}
 void main(){
  vec2 v=vec2(p.x*area.x,p.y*area.y+area.z);
  float R=range;
  float d=length(v),sd=d-R;
  float angle=atan(v.x,v.y);
  float sweep=d/R;
  if(kind==1.) {
    float edge=abs(angle)-width;
    sd=max(sd,min(d-1.9,sin(clamp(edge,-1.57,1.57))*d));
  }
  if(kind==2.){
    sd=max(abs(v.x)-width,max(-.6-v.y,v.y-R));
    sweep=v.y/R;
  }
  float rough=grain(v*5.)*.14+grain(v*22.)*.095+grain(v*74.)*.049-.148;
  float edge=sd+rough;
  float hit=smoothstep(.77,.995,phase);
  float wet=1.-smoothstep(-.022,.025,edge);
  float brush=1.-smoothstep(.036,.163,abs(edge));
  float rim=1.-smoothstep(.008,.047,abs(edge+.243));
  float drip=step(.847,grain(v*19.))*(1.-smoothstep(.01,.44,abs(edge-.1)));
  float dash=step(.8,fract((kind==2.?v.y*.29:angle*4.46)+rough*.1))*(1.-smoothstep(.0,.09,abs(edge+.44)));
  float flow=step(sweep,phase+rough*.15);
  float glint=1.-smoothstep(.003,.023,abs(phase-sweep+rough*.154));
  vec3 red=shade>0.?vec3(.32,.036,.002):vec3(.58,.004,.003);
  vec3 paint=red*(.96+.26*rough+hit*.86);
  vec3 soot=vec3(.015,.008,.014);
  vec3 gold=vec3(2.6,1.08,.23);
  vec3 col=mix(paint,soot,brush);
  col=mix(col,mix(red*1.64,gold,hit),max(dash,rim));
  col=mix(col,gold,glint*wet);
  float alpha=wet*(.129+.218*flow+.22*hit+.47*glint+rough*.13)+.88*brush+rim*.93+dash*.85+drip*.46;
  if(shade>0.){alpha+=.25*wet*step(.6,fract((v.x+v.y)*.58));}
  if(shade<0.){col=mix(vec3(.028,.22,.26),gold,brush);alpha=alpha*.74;}
  if(alpha<.013) discard;
  gl_FragColor=vec4(col,min(1.,alpha));
 }`,
  })
  const o = new T.Mesh(new T.PlaneGeometry(2, 2), mat)
  o.rotation.order = 'YXZ'
  o.rotation.x = -pi / 2
  o.renderOrder = 1 + i
  o.visible = false
  scene.add(o)
  return (m, a) => {
    o.visible = !!m
    if (!m) return
    const { shape, range, width, wind } = cfg[m.k]
    const line = shape === 'line',
      L = range + 0.75
    const w = line ? width + 0.65 : L,
      v = line ? L * 0.5 + 0.56 : L,
      center = line ? (range - 0.6) * 0.5 : 0
    o.position.set(m.x + sin(m.h) * center, 0.026 + 0.003 * i, m.z - cos(m.h) * center)
    o.rotation.y = -m.h
    o.scale.set(w, v, 1)
    u.kind.value = shape === 'fan' ? 1 : line ? 2 : 0
    u.phase.value = clamp(m.t / wind)
    u.width.value = width
    u.shade.value = m.k === 13 ? 1 : i ? 0 : -1
    u.area.value.set(2 * w, 2 * v, center)
    u.range.value = range
  }
}
function ribbons(scene, paper, cut = () => false) {
  const free = [],
    live = []
  const n = 76,
    idx = [],
    uv = []
  for (let j = 0; j <= n; j++) {
    uv.push(j / n, 0, j / n, 1)
    if (j) {
      const x = 2 * j
      idx.push(x - 2, x - 1, x, x, x - 1, x + 1)
    }
  }
  function create() {
    const b = new T.BufferGeometry()
    const p = new T.BufferAttribute(new Float32Array(6 * (n + 1)), 3).setUsage(T.DynamicDrawUsage)
    b.setAttribute('position', p)
    b.setIndex(idx)
    b.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    const u = { paper: { value: paper }, progress: { value: 0 }, lum: { value: V() } }
    const mat = new T.ShaderMaterial({
      depthWrite: false,
      transparent: true,
      side: T.DoubleSide,
      uniforms: u,
      vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform sampler2D paper; uniform float progress;uniform vec3 lum;varying vec2 v;
    void main(){
      vec2 p=v*vec2(1.,.08);
      float grit=texture2D(paper,p*1.64).r;
      float bristle=texture2D(paper,p*vec2(.13,3.5)).r;
      float tip=v.y+(grit-.5)*.18+(bristle-.5)*.28;
      float alpha=smoothstep(.07,.33,tip)*(1.-smoothstep(.79,.98,tip))*(1.-smoothstep(.39,1.,progress));
      alpha*=smoothstep(.0,.17,v.x)*smoothstep(0.,.044,1.-v.x);
      vec3 col=mix(vec3(.009,.006,.012),lum,smoothstep(.46,.73,tip));
      col+=vec3(3.,2.33,1.5)*smoothstep(.804,.87,tip);
      gl_FragColor=vec4(col,alpha*.83);
    }`,
    })
    const obj = new T.Mesh(b, mat)
    obj.frustumCulled = false
    obj.renderOrder = 9
    scene.add(obj)
    return { obj, u, p }
  }
  function strike(a, s, deflect = false) {
    const m = a.move || a
    const special = [3, 8, 11, 13].includes(s.index) || deflect,
      all = s.shape === 'ring',
      linear = s.shape === 'line'
    for (let j = 0; j < (special ? 3 : s.index === 0 ? 1 : 2); j++) {
      const fx = free.pop() || create(),
        { u, obj } = fx
      obj.visible = true
      obj.position.set(m.x, 0, m.z)
      obj.rotation.y = -m.h
      u.lum.value.set(
        ...(deflect || s.index === 15
          ? [3, 1.69, 0.28]
          : a.id
            ? [1.7, 0.12, 0.024]
            : j % 2
              ? [4, 0.84, 0.085]
              : [2, 0.045, 0.018]),
      )
      Object.assign(fx, { j, s, all, linear, special, age: -j * 0.037, duration: s.live + 0.136, deflect })
      live.push(fx)
    }
  }
  function tick(d) {
    for (let l = live.length - 1; l >= 0; l--) {
      const fx = live[l],
        { obj, u, p, s, j, linear, all, special, deflect } = fx
      fx.age += d
      const f = clamp(fx.age / fx.duration)
      obj.visible = f > 0 && f < 1 && !cut()
      if (f === 1) {
        live.splice(l, 1)
        free.push(fx)
        continue
      }
      if (!obj.visible) continue
      const progress = 1 - (1 - f) ** 2.36
      u.progress.value = f
      const wide = all ? pi : s.width
      for (let i = 0; i <= n; i++)
        for (let k = 0; k < 2; k++) {
          const t = i / n,
            shr = sin(pi * t) ** 0.5
          let x, y, z
          if (linear) {
            x = (j % 2 ? 1 : -1) * s.width * (0.31 + 0.54 * t) + (0.74 + 0.17 * k) * sin(t * 4.5 + f)
            y = 0.38 + sin(t * pi) * 1.09 + shr * k * 0.87 + 0.39 * j
            z = -s.range * t * progress
          } else {
            const theta = (1 - 2 * (t * progress + 0.11 * f)) * wide + 0.38 * j
            const radius =
              s.range * (0.49 + 0.52 * progress - j * 0.046) - shr * (1 - k) * (special ? 1.33 : 0.97)
            x = sin(theta) * radius
            z = -cos(theta) * radius
            y = 0.83 + 0.224 * j + Math.cos(theta * 1.61 + j) * 0.422 + k * shr * 0.34 + f * 0.53
            if (deflect) y += 0.28
          }
          p.setXYZ(2 * i + k, x, y, z)
        }
      p.needsUpdate = true
    }
  }
  function clear() {
    for (const f of live) f.obj.visible = false
    free.push(...live.splice(0))
  }
  return { tick, strike, clear }
}
function motes(scene) {
  const max = 750,
    positions = new Float32Array(3 * max),
    tint = new Float32Array(3 * max),
    norms = new Float32Array(max * 2)
  const b = new T.BufferGeometry(),
    attrs = [positions, tint, norms].map((a, i) =>
      new T.BufferAttribute(a, i === 2 ? 2 : 3).setUsage(T.DynamicDrawUsage),
    )
  ;['position', 'tint', 'norms'].forEach((v, i) => b.setAttribute(v, attrs[i]))
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexColors: false,
    vertexShader: `attribute vec3 tint; attribute vec2 norms;varying vec4 hue;
   void main(){vec4 c=modelViewMatrix*vec4(position,1.0);
   gl_Position=projectionMatrix*c; gl_PointSize=clamp(norms.x*715./max(.8,-c.z),1.,42.); hue=vec4(tint,norms.y);}`,
    fragmentShader: `varying vec4 hue;void main(){float a=length(gl_PointCoord-.5);
    gl_FragColor=vec4(hue.rgb,hue.a*(1.-smoothstep(.21,.49,a)));}`,
  })
  const cloud = new T.Points(b, mat)
  cloud.frustumCulled = false
  cloud.renderOrder = 11
  scene.add(cloud)
  let bits = []
  function puff(x, y, z, count, force, palette = 0) {
    for (let i = 0; i < count; i++) {
      const h = rand(-pi, pi),
        speed = rand(0.18, 1) * force
      const color =
        palette === 1
          ? [1.47, 1.42, 1.31]
          : palette === 2 || i % 4 === 1
            ? [4.7, 1.8, 0.24]
            : i % 5 === 2
              ? [1.04, 0.066, 0.011]
              : [0.012, 0.007, 0.011]
      const ttl = rand(0.19, 0.56)
      bits.push({
        x,
        y,
        z,
        ttl,
        life: ttl,
        color,
        w: rand(0.024, palette === 1 ? 0.219 : 0.114),
        dx: sin(h) * speed,
        dz: -cos(h) * speed,
        dy: rand(-0.21, 1) * force,
      })
    }
  }
  function tick(d) {
    let i = 0
    if (bits.length > max) bits.splice(0, bits.length - max)
    bits = bits.filter((o) => {
      o.life -= d
      if (o.life < 0) return false
      o.x += o.dx * d
      o.y += o.dy * d
      o.dy -= 11 * d
      o.z += o.dz * d
      if (o.y < 0) return false
      attrs[0].setXYZ(i, o.x, o.y, o.z)
      attrs[1].setXYZ(i, ...o.color)
      attrs[2].setXY(i, o.w, clamp((o.life / o.ttl) * 2))
      i++
      return true
    })
    b.setDrawRange(0, i)
    attrs.forEach((a) => (a.needsUpdate = true))
  }
  return { puff, tick, clear: () => (bits = []) }
}
export function ink(stage) {
  const scene = stage.scene,
    tex = inkPaper()
  const zones = [0, 1, 2, 3].map((i) => ground(scene, tex, i)),
    blades = ribbons(scene, tex, () => stage.rig.close != null),
    dust = motes(scene)
  const special = halberd(stage, tex, dust)
  const guard = new T.Mesh(
    new T.TorusGeometry(1.83, 0.032, 5, 61, 2.77),
    new T.MeshBasicMaterial({ color: 0xffd475 }),
  )
  guard.rotation.x = -pi / 2
  const g = group(scene)
  g.add(guard)
  guard.rotation.z = 0.185
  const hooves = new T.InstancedMesh(
    new T.CircleGeometry(0.105, 7),
    new T.MeshBasicMaterial({ color: 0x5c6881, transparent: true, opacity: 0.29, depthWrite: false }),
    220,
  )
  hooves.count = 0
  hooves.frustumCulled = false
  scene.add(hooves)
  const stamp = new T.Object3D(),
    beat = [0, 0, 0, 0]
  let n = 0
  function event(type, a, arg) {
    if (type === 'return') {
      stage.rig.shake = 0.072
    }
    if (type === 'orbit' && arg === turns - 1) {
      for (let i = 0; i < 40; i++) {
        const angle = (i * pi) / 20,
          x = a.x + sin(angle) * finishRadius,
          z = a.z - cos(angle) * finishRadius
        dust.puff(x, 0.12, z, 4, 7, i % 3 === 0 ? 2 : 1)
        dust.puff(x, 0.18, z, 3, 5.8)
      }
      stage.rig.shake = 0.167
    }
    if (type === 'launch') {
      if (![2, 3, 5].includes(arg.index)) blades.strike(a, arg)
      if (arg.index === 5) stage.rig.shake = 0.14
      if ([3, 8, 11, 13].includes(arg.index)) {
        for (let i = 0; i < 24; i++) {
          const h = (pi * i) / 12
          dust.puff(a.x + sin(h) * 1.87, 0.23, a.z + cos(h) * 1.87, 7, 5.8, i % 2 ? 2 : 1)
        }
        stage.rig.shake = 0.124
      }
    }
    if (type === 'counter') {
      blades.strike({ ...a, h: bearing(a, arg) }, { index: 99, shape: 'ring', range: 4.7, live: 0.29 }, true)
      stage.rig.shake = 0.148
    }
    if (['block', 'counter', 'break', 'bind', 'breach'].includes(type))
      dust.puff(a.x + sin(a.yaw), 2.25, a.z - cos(a.yaw), 72, 6, 2)
    if (type === 'hit') {
      dust.puff(a.x, 1.98, a.z, arg >= 34 ? 81 : 36, arg >= 34 ? 7 : 4)
      stage.rig.shake = Math.max(stage.rig.shake, arg >= 34 ? 0.172 : 0.075)
    }
    if (type === 'down') dust.puff(a.x, 1.01, a.z, 102, 5)
  }
  function tick(game, t, d) {
    const p = game.p
    pos(g, p.x, 0.082, p.z)
    g.rotation.y = -p.yaw
    g.visible = game.guard
    guard.material.color.set(game.tap > 0 ? 0xffe17a : 0x405871).multiplyScalar(game.tap > 0 ? 2 : 1)
    for (const a of game.units) {
      const m = a.move
      zones[a.id](a.id && m && m.t < cfg[m.k].wind + cfg[m.k].live ? m : null, a)
      if (d > 0 && a.hp && Math.abs(beat[a.id] - a.walk) > 0.85) {
        beat[a.id] = a.walk
        for (const s of [-1, 1]) {
          const x = a.x + 0.238 * s * cos(a.yaw) - 0.791 * sin(a.yaw),
            z = a.z + 0.238 * s * sin(a.yaw) + 0.791 * cos(a.yaw)
          stamp.position.set(x, 0.008, z)
          stamp.rotation.set(-pi * 0.5, 0, a.yaw)
          stamp.scale.set(0.81, 1.29, 1)
          stamp.updateMatrix()
          hooves.setMatrixAt(n++ % 220, stamp.matrix)
          hooves.instanceMatrix.needsUpdate = true
          hooves.count = Math.min(n, 220)
          dust.puff(x, 0.1, z, 3, 1.84, 1)
        }
      }
      if (m && m.launched && [4, 7, 12, 15].includes(m.k) && cfg[m.k].live > m.t - cfg[m.k].wind && d > 0)
        dust.puff(a.x, 0.2, a.z, Math.ceil(370 * d), 4.21, 1)
    }
    special.tick(p.move, d)
    dust.tick(d)
    blades.tick(d)
  }
  function clear() {
    special.tick(null, 0)
    blades.clear()
    dust.clear()
    n = 0
    hooves.count = 0
    beat.fill(0)
  }
  return { tick, clear, event }
}
