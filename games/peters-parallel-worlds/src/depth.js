import { viaduct } from './rail/way'
import { clockScene, mirrorP, guideStar } from './encounters'
import * as T from 'three'
import { skyBodies, assemble, clockMetal as metal } from './celestial'
import { shoals } from './shoal'
import { lagoon } from './lagoon'
import { createOrrery } from './codevember/orrery'
import { BASE_LIFT } from './codevember/plinth'
import { PLANETS } from './codevember/motion'
import { clamp, smooth, mix, tint, gatePosition, planet, target, orb, timePoint, syncWindow } from './journey'

const TAU = Math.PI * 2
export function randomSequence() {
  let seed = 3031
  return () => ((seed = (Math.imul(1664525, seed) + 1013904223) | 0) >>> 0) / 4294967296
}
// Camera has tangent half-FOV .5. Screen normalized width changes with aspect.
export function point(v, x, y, ar, z = 0) {
  return v.set((x - 0.5) * ar * (10 - z), (0.5 - y) * (10 - z), z)
}
function sheen() {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const g = c.getContext('2d'),
    fill = g.createRadialGradient(128, 128, 0, 128, 128, 128)
  for (const [n, a] of [
    [0, 1],
    [0.065, 0.92],
    [0.18, 0.44],
    [0.43, 0.135],
    [1, 0],
  ])
    fill.addColorStop(n, 'rgba(255,255,255,' + a + ')')
  g.fillStyle = fill
  g.fillRect(0, 0, 256, 256)
  return new T.CanvasTexture(c)
}
function sprite(parent, map, tint) {
  const m = new T.Sprite(
    new T.SpriteMaterial({
      map,
      color: tint,
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    }),
  )
  m.renderOrder = 9
  parent.add(m)
  return m
}
function strandGeometry() {
  const v = [],
    uv = [],
    ix = []
  for (let j = 0; j <= 24; j++)
    for (let i = 0; i <= 4; i++) {
      const k = i * 0.5 - 1,
        u = j / 24
      const span = Math.pow(Math.sin(u * Math.PI), 0.61) * (0.11 + u * 0.32)
      v.push(
        k * span * (1 + 0.11 * Math.sin(u * 46 + k)),
        u * 3,
        span * (0.47 * k * k + 0.48 * k * Math.sin(12 * u) + 0.32 * Math.sin(21 * u + 2 * k)),
      )
      uv.push(k * 0.5 + 0.5, u)
      const a = j * 5 + i
      if (j && i) ix.push(a - 6, a - 5, a - 1, a - 5, a, a - 1)
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(ix)
  return g
}
function weeds(root, rand) {
  const mat = new T.ShaderMaterial({
    transparent: true,
    side: T.DoubleSide,
    uniforms: { fade: { value: 1 }, t: { value: 0 }, flow: { value: 0 }, pilot: { value: new T.Vector3() } },
    vertexShader: `uniform float t,flow;uniform vec3 pilot; varying vec2 local; varying vec3 wp;
    void main(){
      local=uv;
      vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
      float mid=instanceMatrix[3].z;
      p.z+=mod(mid+flow*4.,39.)-35.-mid;
      p.x+=.36*sin(p.y*.62+t*.81)+uv.y*uv.y*.46*sin(p.z+t*1.3+4.*uv.y);
      p.y+=.13*cos(p.x+p.z+t);
      vec2 d=p.xy-pilot.xy;
      p.xy+=d*exp(-.42*dot(d,d))*exp(-.2*abs(p.z))*1.9;
      wp=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,
    fragmentShader: `uniform float fade;varying vec2 local;varying vec3 wp;uniform float t;
    void main(){
      vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
      float v=abs(local.x-.5)*2.;
      float ray=abs(dot(n,normalize(vec3(-.42,.82,.39))));
      float vein=pow(1.-v,24.)*.30+pow(v,9.)*.16;
      float line=v*11.-local.y*87.+4.*sin(local.y*9.)+1.7*sin(v*3.);
      float lines=.041*pow(.5+.5*sin(line),7.)*(1.-smoothstep(.2,3.25,fwidth(line)));
      lines+=.04*sin(6.*v-14.*local.y);
      float caustic=pow(max(0.,cos(wp.x*4.+sin(wp.y*3.+t)*1.24+t)),9.);
      vec3 leaf=mix(vec3(.009,.116,.108),vec3(.61,.71,.19),ray*ray*.72+vein+lines+caustic*.16);
      leaf*=.59+local.y*.46;
      leaf+=vec3(.22,.47,.10)*pow(v,6.)*ray+vec3(.04,.15,.15)*caustic;
      leaf=mix(leaf,vec3(.014,.15,.12),.36*(1.-smoothstep(-1.,1.,sin(wp.z*1.9))));
      gl_FragColor=vec4(mix(leaf,vec3(.025,.325,.323),1.-exp(-.054*max(0.,-wp.z))),fade*smoothstep(-34.,-22.,wp.z)*(1.-smoothstep(1.,4.,wp.z)));
    }`,
  })
  const N = 23,
    M = 28,
    mesh = new T.InstancedMesh(strandGeometry(), mat, N * M)
  mesh.frustumCulled = false
  root.add(mesh)
  // The stipe endpoints are exactly the leaf roots, including the water displacement.
  const tube = new T.CylinderGeometry(0.019, 0.029, 1, 5, 1, true)
  for (let i = 0; i < tube.attributes.uv.count; i++) tube.attributes.uv.setY(i, 0)
  const stems = new T.InstancedMesh(tube, mat, N * (M - 1))
  stems.frustumCulled = false
  root.add(stems)
  const o = new T.Object3D(),
    up = new T.Vector3(0, 1, 0),
    axis = new T.Vector3()
  for (let i = 0; i < N; i++) {
    const z = rand() * 39,
      x = (i % 2 ? 1 : -1) * (3.24 + rand() * 12)
    for (let k = 0; k < M; k++) {
      o.position.set(x + 0.7 * Math.sin(0.3 * k + i), -13 + k * 0.93, z)
      o.scale.setScalar(0.59 + rand() * 0.69)
      o.rotation.set((rand() - 0.5) * 1.92, rand() * TAU, (rand() - 0.5) * 1.67)
      o.updateMatrix()
      mesh.setMatrixAt(i * M + k, o.matrix)
      if (k < M - 1) {
        axis.set(0.7 * (Math.sin(0.3 * (k + 1) + i) - Math.sin(0.3 * k + i)), 0.93, 0)
        o.position.addScaledVector(axis, 0.5)
        o.scale.set(1, axis.length(), 1)
        o.quaternion.setFromUnitVectors(up, axis.normalize())
        o.updateMatrix()
        stems.setMatrixAt(i * (M - 1) + k, o.matrix)
      }
    }
  }
  return (d, t, ar, k) => {
    stems.visible = mesh.visible = k > 0.01
    mat.uniforms.t.value = t
    mat.uniforms.flow.value = d.travel + t * 0.087
    point(mat.uniforms.pilot.value, d.x, d.y, ar)
    // Keep nearest leaves off the pilot while the doors close.
    mat.uniforms.flow.value += 1 - k
    mat.uniforms.pilot.value.z = k
    mat.uniforms.fade.value = k
  }
}

// One real articulated instrument, including the original counterweights,
// bearing frame, carrier arms, orbits and pinion ratios of Orrery (MIT).
function instrument(root, map) {
  const ivory = metal(0xffdda4, 0.35)
  const palette = ['#dd9460', tint[1], tint[2], tint[0], tint[3]]
  const parts = {
    ivory,
    base: metal(0x291c24, 0.24),
    brass: metal(0xf4b552),
    darkMetal: metal(0x52373d),
    pole: metal(0xa57847),
    dial: metal(0x17454b, 0.22),
    ...skyBodies(),
  }
  const kit = createOrrery(parts)
  const animate = assemble(kit, parts)
  const centre = new T.Group(),
    y0 = 5.55 + BASE_LIFT
  root.add(centre)
  centre.add(kit.group)
  kit.group.position.y -= y0
  const glow = sprite(centre, map, 0xffac4a)
  glow.scale.set(5.2, 5.2, 1)
  glow.material.opacity = 0.55
  // Keep both point lights in the scene. Changing the light count during
  // the transition would force shader recompiles while the train appears.
  const core = new T.PointLight(0xffb957, 0, 14, 1.6)
  root.add(core)
  core.position.y = 0.035
  const lights = kit.planets.map(({ globe }, i) => sprite(globe, map, palette[i]))
  const catcher = new T.Mesh(
    new T.TorusGeometry(0.52, 0.03, 12, 80),
    new T.MeshBasicMaterial({ color: 0xfff7d9 }),
  )
  centre.add(catcher)
  const output = new T.Vector3()
  const lock = new T.Group()
  for (let i = 0; i < 2; i++) {
    const band = new T.Mesh(new T.TorusGeometry(5.68 + i * 0.084, 0.011, 6, 192), parts.brass)
    lock.add(band)
  }
  centre.add(lock)
  return (d, t, ar, f, camera) => {
    centre.visible = f > 0.003
    if (!centre.visible) {
      core.intensity = 0
      return
    }
    const i = planet(d),
      s = PLANETS[i]
    centre.position.set(0, 0.035, 0)
    centre.rotation.set(0.66 + 0.05 * Math.sin(t * 0.38), 0, 0)
    lock.rotation.z = t * 0.16
    // Only move in after release. The interactive target never moves under
    // the finger. The same geared carrier leads the camera out to the train.
    const q = d.c === 4 ? d.transition : 0
    const visit = smooth(0.015, 0.24, q) * (1 - smooth(0.27, 0.63, q))
    const scale = 0.787 * Math.min(1, ar) * f * (1 + 0.83 * visit)
    centre.scale.setScalar(scale)
    core.intensity = 41 * scale ** 1.6
    kit.update(d.angle)
    lights.forEach((l, j) => {
      l.scale.setScalar((j === i ? 3.65 : 1.23) * (j === i ? 1 + 0.098 * Math.cos(t * 4) : 1))
      l.material.opacity = (j === i ? 0.48 : 0.15) * (1 - 0.74 * visit)
      const magnify = j === i ? (j === 4 ? 1.24 : 1.39) : 1.11
      kit.planets[j].globe.scale.setScalar(
        (j === 4 ? magnify * 1.05 : magnify) * (j === i ? 1 + 0.32 * visit : 1),
      )
    })
    const angle = target(d)
    catcher.position.set(s.orbit * Math.cos(angle), s.height - 5.55, -s.orbit * Math.sin(angle))
    catcher.quaternion.copy(centre.quaternion).invert()
    catcher.scale.setScalar(1.04 + 0.13 * Math.sin(t * 3.25))
    catcher.visible = q < 0.19 && !guideStar(d)
    catcher.scale.multiplyScalar(1 - smooth(0.02, 0.19, q))
    centre.updateMatrixWorld(true)
    if (visit > 0) {
      kit.planets[i].body.getWorldPosition(output)
      centre.position.x -= output.x * visit * 0.76
      centre.position.y -= output.y * visit * 0.76
      centre.position.z = visit * 1.32
      centre.updateMatrixWorld(true)
    }
    core.position.copy(centre.position)
    animate(t, i, d.angle, camera)
    function project(obj) {
      obj.getWorldPosition(output).project(camera)
      return { x: output.x * 0.5 + 0.5, y: 0.5 - 0.5 * output.y }
    }
    return { world: project(kit.planets[i].body), lock: project(catcher) }
  }
}

export function depthWorld(root, train) {
  const rand = randomSequence(),
    halo = sheen()
  const garden = lagoon(root),
    plant = weeds(root, rand),
    fish = shoals(root, rand),
    machine = instrument(root, halo),
    rail = viaduct(root, train)
  const fog = new T.BufferGeometry(),
    particles = []
  for (let i = 0; i < 1350; i++) particles.push(rand() * 46 - 23, rand() * 26 - 13, rand() * 36)
  fog.setAttribute('position', new T.Float32BufferAttribute(particles, 3))
  const dust = new T.ShaderMaterial({
    uniforms: { t: { value: 0 }, water: { value: 0 }, drive: { value: 0 }, size: { value: 1 } },
    vertexShader: `uniform float t,water,drive,size;varying float a;
    void main(){
      vec3 p=position;
      p.z=mod(p.z+drive,36.)-29.;
      p.y=mod(p.y+13.+water*t*.38,26.)-13.;
      p.x+=sin(.72*t+p.y)*.20;
      vec4 q=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*q;
      a=.25+.54*pow(abs(sin(p.y*3.11+t*.54)),4.);
      gl_PointSize=clamp(size*(28.+25.*a+water*55.*step(.69,a))/-q.z,1.,24.);
    }`,
    fragmentShader: `uniform float water;varying float a;void main(){
      float l=length(gl_PointCoord-.5);
      float shell=exp(-abs(l-.375)*26.);
      float sparkle=exp(-19.*length(gl_PointCoord-vec2(.32,.22)));
      gl_FragColor=vec4(mix(vec3(1.,.71,.32),vec3(.63,1.,1.),water),a*mix(exp(-l*7.),.36*shell+.86*sparkle+.11*exp(-l*3.),water));
    }`,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  const snow = new T.Points(fog, dust)
  snow.frustumCulled = false
  snow.renderOrder = 7
  root.add(snow)
  // The current sheds droplets when the pilot passes through a dial.
  const debris = new T.BufferGeometry(),
    seed = []
  for (let i = 0; i < 220; i++) seed.push(rand() * TAU, rand(), rand())
  debris.setAttribute('position', new T.Float32BufferAttribute(seed, 3))
  const rays = new T.ShaderMaterial({
    uniforms: {
      origin: { value: new T.Vector2() },
      age: { value: 0 },
      ar: { value: 1 },
      tone: { value: new T.Color() },
    },
    vertexShader: `uniform vec2 origin;
    uniform float ar,age;
    varying float alpha;
    void main(){
      float k=position.y;
      float s=position.z;
      float p=position.x+age*.62*(.3+s);
      float r=.08+(.13+.52*k)*age;
      vec2 v=vec2(cos(p)/ar,sin(p))*min(ar,1.)*r;
      v.y+=age*age*.09;
      gl_Position=vec4(2.*(origin+v)-1.,0.,1.);
      gl_PointSize=(1.6+5.5*s)*(1.-.63*age);
      alpha=(1.-age)*(1.-age)*(.23+.77*s);
    }`,
    fragmentShader: `uniform vec3 tone;varying float alpha;
    void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(tone,alpha*(1.-smoothstep(.0,.51,r)));}`,
    depthTest: false,
    depthWrite: false,
    transparent: true,
    blending: T.AdditiveBlending,
  })
  const spray = new T.Points(debris, rays)
  spray.frustumCulled = false
  spray.renderOrder = 9
  root.add(spray)
  const gates = []
  for (let i = 0; i < 3; i++) {
    const node = new T.Group()
    const glow = sprite(node, halo, 0xffffcc)
    glow.scale.set(4.4, 4.4, 1)
    glow.material.opacity = 0.44
    const a = new T.MeshBasicMaterial({ color: 0xffebb1 }),
      b = new T.MeshBasicMaterial({ color: 0xf5a443 })
    const backing = new T.Mesh(new T.TorusGeometry(1, 0.054, 10, 112), metal(0xb16a32, 0.72))
    backing.position.z = -0.053
    const border = new T.Mesh(new T.TorusGeometry(1, 0.018, 8, 112), a)
    const pins = new T.InstancedMesh(new T.OctahedronGeometry(0.086), b, 4)
    for (let j = 0; j < 4; j++) {
      const angle = (j * TAU) / 4
      pins.setMatrixAt(
        j,
        new T.Matrix4()
          .makeRotationZ(angle)
          .scale(new T.Vector3(0.67, 1.36, 0.65))
          .setPosition(-Math.sin(angle), Math.cos(angle), 0.055),
      )
    }
    node.add(backing, pins)
    const thin = new T.Mesh(new T.TorusGeometry(1.096, 0.009, 6, 128), b)
    const ticks = new T.InstancedMesh(new T.BoxGeometry(0.024, 0.14, 0.023), a, 48)
    const o = new T.Object3D()
    for (let j = 0; j < 48; j++) {
      const q = (TAU * j) / 48
      o.position.set(1.055 * Math.sin(q), 1.055 * Math.cos(q), 0)
      o.rotation.z = -q
      o.scale.y = j % 4 ? 0.34 : 1.34
      o.updateMatrix()
      ticks.setMatrixAt(j, o.matrix)
    }
    node.add(border, thin, ticks)
    root.add(node)
    gates.push({ node, a, b, ticks, thin, glow })
  }
  return (d, t, ar, camera, h) => {
    const c = d.c,
      q = d.transition
    const sea = c === 1 ? smooth(0.4, 0.82, q) : c === 2 ? 1 - smooth(0.2, 0.83, q) : 0
    const k =
      c === 1
        ? smooth(0.83, 1, d.age) * (1 - smooth(0.3, 0.82, q))
        : c === 2
          ? smooth(0, 0.64, d.st) * (1 - smooth(0.5, 0.95, q))
          : c === 3
            ? smooth(0, 0.63, d.st) * (1 - smooth(0.1, 0.53, q))
            : 0
    const scale = c === 3 ? smooth(0.45, 0.93, q) : c === 4 ? 1 - smooth(0.19, 0.82, q) : 0
    const track = c === 4 ? smooth(0.5, 0.9, q) : c === 5 ? 1 - smooth(0.12, 0.487, q) : 0
    garden(d, t, ar)
    fish(d, t, ar, k)
    plant(d, t, ar, sea)
    const markers = machine(d, t, ar, scale, camera)
    rail(d, t, ar, track)
    const small = Math.min(1, ar)
    dust.uniforms.size.value = clamp(h / 620, 0.76, 2)
    dust.uniforms.water.value =
      c === 1 ? smooth(0.22, 0.86, q) : c === 2 ? 1 : c === 3 ? 1 - smooth(0.12, 0.74, q) : 0
    dust.uniforms.t.value = t
    dust.uniforms.drive.value = t * 1.6 + d.travel * 5 * (1 - smooth(0.35, 1, q)) + smooth(0, 1, q) * 36
    snow.visible = c < 6
    spray.visible = d.ripple > 0 && d.heat > 0.01
    if (spray.visible) {
      rays.uniforms.ar.value = ar
      rays.uniforms.age.value = 1 - d.ripple
      rays.uniforms.origin.value.set(d.rx, 1 - d.ry)
      rays.uniforms.tone.value.set(c === 2 ? 0x89faff : c === 3 && d.fish >= 0 ? tint[d.fish] : 0xffd579)
    }
    const targets = []
    if (!q && d.st > 0.16) {
      if (c === 1 && d.age === 1) targets.push([mirrorP(d), 0.093, 0])
      if (c === 2 && d.path < 0)
        targets.push([{ x: 0.32, y: 0.33 }, 0.108, 0], [{ x: 0.68, y: 0.65 }, 0.108, 1])
      if (c === 2 && d.path >= 0 && !clockScene(d))
        targets.push([gatePosition(d), 0.064 + 0.091 * d.phase, d.focus ? 2 : 0])
      if (c === 5) targets.push([timePoint(d), 0.141, 0])
    }
    gates.forEach(({ node, a, b, ticks, thin, glow }, i) => {
      node.visible = !!targets[i]
      if (!node.visible) return
      const [p, r, j] = targets[i]
      const z = c === 2 && d.path >= 0 ? mix(-8, 0.6, d.phase) : -0.15
      point(node.position, p.x, p.y, ar, z)
      node.scale.setScalar((10 - z) * small * r * smooth(0.16, 0.54, d.st))
      node.rotation.set(0.15 * Math.sin(t * 1.48), 0.17 * Math.sin(t * 1.54), 0.6 * t)
      if (c === 1) node.rotation.set(-0.89 + 0.042 * Math.sin(2 * t), 0, 0.31 * t)
      a.color.set([0xffebad, 0x70fffa, 0xff8a69][j])
      glow.material.color.copy(a.color)
      ticks.rotation.z = -t * 0.88
      thin.scale.setScalar(c === 5 ? Math.max(0.025, syncWindow(d) * 0.908) : 0.91 + 0.06 * Math.cos(3 * t))
    })
    return markers
  }
}
