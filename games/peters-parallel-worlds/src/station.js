import { companions } from './crew'
import { guideStar } from './encounters'
import { sky as scenery } from './sky'
import { depthWorld } from './depth'
import { smooth, tint, clamp, planet } from './journey'
import * as T from 'three'
import { commuter } from './rail/train.ts'
import { makePeter } from './hero'
import { grasp } from './grip'
import { paperWind } from './wind'

const clip = T.MathUtils.clamp,
  mix = T.MathUtils.lerp
const asset = (key) => window.PACK?.[key] ?? './' + key
const near = 0.04,
  far = 380

// Reproject the three photographic exposures and the view-space Z buffer from
// the same optical centre. Trains and loose paper can pass behind the gates.
function platform([day, night, eclipse, depthMap]) {
  depthMap.minFilter = depthMap.magFilter = T.NearestFilter
  depthMap.generateMipmaps = false
  const uniforms = {}
  for (const [key, value] of Object.entries({
    day,
    night,
    eclipse,
    depthMap,
    turn: new T.Matrix3(),
    fov: new T.Vector2(),
    phase: 0,
    elapsed: 0,
    wave: 0,
    glow: 0,
    hue: new T.Vector3(1, 1, 1),
    route: 0,
  }))
    uniforms[key] = { value }
  const material = new T.ShaderMaterial({
    uniforms,
    vertexShader: `
    varying vec2 view;
    void main(){
      view=position.xy;
      gl_Position=vec4(view,0.,1.);
    }`,
    fragmentShader: `
    varying vec2 view;
    uniform sampler2D day, night, eclipse, depthMap;
    uniform mat3 turn;
    uniform vec2 fov;
    uniform float phase,elapsed,wave,glow,route;
    uniform vec3 hue;
    void main(){
      vec3 ray=turn*vec3(view*fov,-1.);
      vec2 uv=.5+ray.xy/(-ray.z)*vec2(.375,.5);
      vec2 zsky=texture2D(depthMap,uv).rg;
      float invZ=zsky.r*(-ray.z)/.8;
      gl_FragDepth=clamp((380.-15.2*invZ)/379.96,0.,.999999);
      vec2 v=(uv-vec2(.621,.671))*vec2(1.333,1.);
      float d=length(v);
      float amount=smoothstep(.16,.91,phase);
      float reveal=smoothstep(.39,1.,phase);
      float aperture=reveal*.57;
      float halo=exp(-abs(d-aperture)*43.)*sin(reveal*3.14159);
      float ring=exp(-abs(d-wave*.74)*56.)*sin(wave*3.14159);
      // The horizon expands through the wires. Only bend light in the sky.
      vec2 tc=uv+v*(halo*.080+ring*.042)*zsky.g;
      vec3 dusk=mix(texture2D(day,tc).rgb,texture2D(night,tc).rgb,amount);
      vec3 col=mix(dusk,texture2D(eclipse,tc).rgb,
                    (1.-smoothstep(aperture-.09,aperture+.08,d))*smoothstep(.0,.16,reveal));
      col+=vec3(1.,.64,.29)*(.33*halo+.54*ring)*(.21+.79*zsky.g);
      col+=vec3(1.,.55,.25)*glow*exp(-abs(d-.075)*18.);
      col+=vec3(1.,.56,.22)*reveal*(.028+.021*sin(3.*elapsed+23.*v.x))*exp(-abs(d-.078)*93.);
      float ang=atan(v.y,v.x);
      float filament=sin(53.*ang+elapsed*.7+1.9*sin(ang*13.-elapsed*.37));
      float flare=pow(.5+.5*filament,5.)*exp(-120.*abs(d-.082));
      float arch=length(v-vec2(.063,.049))-.019+.0016*sin(23.*ang+2.*elapsed);
      col+=vec3(1.,.54,.12)*reveal*zsky.g*smoothstep(.069,.078,d)*
        (.26*flare+.52*exp(-abs(arch)*920.)+.045*exp(-abs(d-.093)*33.));
      // A marked ticket colours the ejected light. The sun stays black at its core.
      float sky=zsky.g*smoothstep(.068,.15,d);
      float cut=smoothstep(.24,.48,wave);
      vec3 light=mix(vec3(1.,.65,.26),hue,route);
      col=mix(col,dot(col,vec3(.28,.59,.13))*(hue+.25),sky*route*(.59+.31*cut));
      float band=abs(v.y-.283*v.x+.026);
      float beam=exp(-band*76.)*(.6+sin(elapsed*.9+8.*v.x)*.23);
      col+=light*(beam*reveal*(.31+cut*.39)+.24*ring+cut*.15*exp(-abs(d-.076)*37.));
      col*=1.025-.098*dot(view,view);
      gl_FragColor=vec4(col,1.);
    }`,
  })
  const mesh = new T.Mesh(new T.PlaneGeometry(2, 2), material)
  mesh.renderOrder = -100
  mesh.frustumCulled = false
  return { mesh, uniforms }
}

export async function station(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: false,
    antialias: true,
    powerPreference: 'high-performance',
  })
  const camera = new T.PerspectiveCamera(49, 1, near, far)
  const scene = new T.Scene()
  const loader = new T.TextureLoader()
  const [textures, { peter, pose, react }] = await Promise.all([
    Promise.all(
      ['platform.webp', 'night.webp', 'eclipse.webp', 'range.png'].map((key) => loader.loadAsync(asset(key))),
    ),
    makePeter(asset('peter.bin')),
  ])
  const { mesh, uniforms: u } = platform(textures)
  const holdTicket = grasp(peter)
  const backdrop = new T.Scene(),
    flightScene = new T.Scene(),
    actor = new T.Scene()
  const air = new T.PerspectiveCamera((2 * Math.atan(0.5) * 180) / Math.PI, 1, 0.05, 220)
  air.position.set(0, 0, 10)
  air.updateMatrixWorld()
  const flyLight = new T.HemisphereLight(0xf1f8ff, 0xaee0df, 2.02)
  const rim = new T.DirectionalLight(0xffd486, 4.5)
  rim.position.set(1.7, 3, -3)
  const fill = new T.DirectionalLight(0xffe2c3, 1.76)
  fill.position.set(-1, 3, 2)
  const seaLight = new T.DirectionalLight(0x83edff, 2.1)
  seaLight.position.set(-3, 2, -1)
  // Use the station's light layout so the avatar reuses the same compiled
  // skinning and morph programs on the very first frame of flight.
  actor.add(flyLight, rim, fill, seaLight, new T.PointLight(0x000000, 0, 1.35, 1.45))
  flightScene.add(flyLight.clone(), rim.clone(), fill.clone())
  const train = commuter(textures[0], textures[2], u.phase)
  const depth = depthWorld(flightScene, train)
  // The train needs pixel-accurate occlusion. The tide needs a continuous
  // depth field so the station silhouette cannot cut holes into the wave.
  const tideRange = textures[3].clone()
  tideRange.generateMipmaps = true
  tideRange.magFilter = T.LinearFilter
  tideRange.minFilter = T.LinearMipmapLinearFilter
  tideRange.needsUpdate = true
  const layers = { day: textures[0], range: tideRange }
  // Load the second lens after the station is playable. Keep sampler count bounded.
  const newMaps = ['summer', 'canopy', 'grove', 'temple']
  for (const name of newMaps) layers[name] = new T.Texture()
  const screen = scenery(layers)
  backdrop.add(screen.mesh)
  let crew
  let hydrated = false,
    failed = false,
    loading = false
  async function stream() {
    failed = false
    try {
      for (const name of newMaps) {
        const map = await loader.loadAsync(asset(name + '.webp'))
        screen.mesh.material.uniforms[name].value = map
        renderer.initTexture(map)
        await new Promise(requestAnimationFrame)
      }
    } catch (e) {
      failed = true
      console.warn('World textures', e)
    }
  }
  const hand = new T.Vector3(),
    anchor = new T.Vector3()
  const wake = [],
    trails = [],
    soft = new T.Vector3()
  for (let i = 0; i < 3; i++) {
    const geometry = new T.BufferGeometry()
    const points = new T.BufferAttribute(new Float32Array(40 * 3), 3)
    const tones = []
    for (let j = 0; j < 40; j++)
      tones.push(new T.Color(i === 0 ? 0xff6127 : i === 1 ? 0xffce70 : 0xff8c4d).multiplyScalar(1 - j / 40))
    geometry.setAttribute('position', points)
    geometry.setAttribute(
      'color',
      new T.Float32BufferAttribute(
        tones.flatMap((c) => c.toArray()),
        3,
      ),
    )
    const line = new T.Line(
      geometry,
      new T.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        blending: T.AdditiveBlending,
        opacity: 0.94,
        depthWrite: false,
      }),
    )
    line.frustumCulled = false
    line.renderOrder = 11
    actor.add(line)
    trails.push(line)
  }
  const traceColor = new T.Color()
  function trail(t, lift, drive, dir, d) {
    const a = peter.userData.leftTip
    if (!a) return
    a.getWorldPosition(hand)
    if (!wake.length || t < wake[0].t || t - wake[0].t > 0.24 || hand.distanceToSquared(wake[0].p) > 0.28)
      wake.length = 0
    // Keep the heading of each sample and taper in real time at every frame rate.
    // A change of heading should never flip the entire tail across the screen.
    if (!wake.length || t > wake[0].t + 0.009) wake.unshift({ p: hand.clone(), t, heading: Math.sin(dir) })
    while (wake.length && t - wake.at(-1).t > 0.39) wake.pop()
    wake.length = Math.min(40, wake.length)
    // Carry the selected shoal's colour through the glass and up to the planet.
    const hue =
      d.fish < 0
        ? 0
        : d.c === 3
          ? smooth(0, 0.45, d.st - d.caughtAt)
          : d.c === 4
            ? 1 - smooth(0.25, 0.95, d.transition)
            : 0
    if (hue > 0) traceColor.set(tint[d.fish])
    trails.forEach((m, i) => {
      const attribute = m.geometry.attributes.position
      m.visible = lift > 0.04 && wake.length > 1
      const r = mix(1, traceColor.r, hue),
        g = mix([0.16, 0.63, 0.37][i], traceColor.g, hue)
      const b = mix([0.04, 0.26, 0.14][i], traceColor.b, hue)
      for (let j = 0; j < wake.length; j++) {
        const q = clamp((t - wake[j].t) / 0.39)
        anchor.set(0, 0, 0)
        const radius = Math.min(j, 5)
        let weight = 0
        for (let k = -radius; k <= radius; k++) {
          const u = radius + 1 - Math.abs(k)
          weight += u
          soft.copy(wake[Math.min(wake.length - 1, j + k)].p).multiplyScalar(u)
          anchor.add(soft)
        }
        anchor.divideScalar(weight)
        anchor.y += q * (0.048 * Math.sin(9 * q - t * 5 + i * 0.82) - 0.066)
        anchor.x -= wake[j].heading * q * 0.22
        anchor.z -= q * 0.16
        attribute.setXYZ(j, anchor.x, anchor.y, anchor.z)
        const brightness = (1 - q) ** 1.65
        m.geometry.attributes.color.setXYZ(j, brightness * r, brightness * g, brightness * b)
      }
      m.material.opacity = lift * (0.54 + 0.44 * drive)
      m.geometry.setDrawRange(0, wake.length)
      attribute.needsUpdate = true
      m.geometry.attributes.color.needsUpdate = true
    })
  }
  const oldPos = new T.Vector3(),
    newPos = new T.Vector3(),
    pivot = new T.Vector3(),
    center = new T.Vector3(0, 1.04, 0)
  const oldQ = new T.Quaternion(),
    goalQ = new T.Quaternion(),
    bankQ = new T.Quaternion(),
    axis = new T.Vector3(0, 0, 1)
  const gold = new T.Color(0xffb65b),
    ice = new T.Color(0x6dfaff)
  function fly(d, t, F, aspect, quiet, grip) {
    const c = d.c,
      q = d.transition,
      small = Math.min(1, aspect)
    const lift = c === 1 ? smooth(0.11, 1.44, d.st) : c === 6 ? 1 - smooth(0.03, 1.84, d.st) : 1
    const w = Math.max(
      smooth(0, 0.94, d.drive),
      c === 1 ? 0.76 * (1 - smooth(1.5, 2.9, d.st)) : c === 4 ? 0.64 : 0.32,
    )
    const edgeX = (0.186 * small ** 0.68) / aspect
    const sx = clip(d.x, edgeX, 1 - edgeX),
      sy =
        d.y + (c === 1 ? 0.16 * (1 - smooth(0.3, 1.34, d.st)) : 0) + (quiet ? 0 : 0.011 * Math.sin(t * 2.45))
    const distance = 2.82 + 0.31 * Math.cos(t * 1.55)
    // Camera-space transform preserves the exact lens, roll, depth and pose at take-off.
    oldQ.copy(camera.quaternion).invert().multiply(peter.quaternion)
    oldPos.copy(center).applyMatrix4(peter.matrix)
    camera.worldToLocal(oldPos)
    newPos.set((sx - 0.5) * 2 * F * aspect * distance, (0.5 - sy) * 2 * F * distance, -distance)
    const arc = quiet ? 0 : Math.sin(Math.PI * lift) * 0.084
    oldPos.lerp(newPos, lift)
    oldPos.y += arc
    // Bend toward the water, streamline through it and flare to brake.
    const wave = (a, b, c1, d1) => smooth(a, b, q) * (1 - smooth(c1, d1, q))
    const plunge = c === 1 ? wave(0, 0.19, 0.39, 0.68) : 0
    const brake = c === 5 ? Math.sin(Math.PI * clip(d.hold / 0.98, 0, 1)) * (1 - smooth(0.05, 0.25, q)) : 0
    const burst = c === 5 && d.delay ? Math.sin((Math.PI * d.delay) / 1.22) : 0
    const turn = d.face + (c === 1 ? 1.03 * (1 - smooth(0.52, 2.14, d.st)) : 0)
    goalQ.setFromEuler(
      new T.Euler(
        0.65 + 0.55 * w + 0.047 * Math.sin(2 * t) + 0.64 * plunge - 0.51 * brake + 0.21 * burst,
        turn,
        0.12 * Math.sin(t * 1.6),
        'YXZ',
      ),
    )
    bankQ.setFromAxisAngle(
      axis,
      -d.bank * Math.sin(d.face) +
        0.12 * Math.sin(t * 1.2) +
        (c === 3 && !quiet ? Math.PI * 2 * smooth(0.2, 0.91, q) : 0),
    )
    goalQ.premultiply(bankQ)
    const shrink = (quiet ? 0 : 0.48) * Math.sin(Math.PI * q) ** 2
    const size =
      (0.308 + 0.019 * Math.sin(1.5 * t) - 0.038 * w) *
      small ** 0.68 *
      (1 - 0.17 * (c === 3 ? smooth(0.69, 0.99, q) : c === 4 ? 1 - smooth(0.06, 0.44, q) : 0))
    const scale = mix(1, ((2 * F * distance * size) / 1.85) * (1 - shrink), Math.pow(lift, 0.68))
    peter.scale.setScalar(scale)
    peter.quaternion.copy(camera.quaternion).multiply(oldQ.slerp(goalQ, lift))
    pivot.copy(center).multiplyScalar(scale).applyQuaternion(peter.quaternion)
    peter.position.copy(camera.localToWorld(oldPos)).sub(pivot)
    const wet = c === 1 ? smooth(0.18, 0.81, q) : c === 2 ? 1 : c === 3 ? 1 - smooth(0.1, 0.65, q) : 0
    const glide = c === 2 ? smooth(0, 0.33, d.phase) * (1 - smooth(0.72, 0.96, d.phase)) : 0
    const sweep = c === 3 ? 1 - smooth(0.26, 0.73, q) : 0
    const windup = c === 4 ? 1 - smooth(0.08, 0.73, q) : 0
    const salute = c === 6 ? smooth(0.12, 0.57, d.st) * (1 - smooth(0.81, 1.74, d.st)) : 0
    pose(
      t,
      c === 6 ? 0 : 1,
      0.2,
      0,
      0,
      0,
      lift,
      w,
      d.bank,
      wet,
      plunge,
      brake,
      burst,
      glide,
      sweep,
      windup,
      salute,
    )
    const extend = 0.96 - 0.32 * windup + 0.1 * wet * Math.sin(3.1 * t) - 0.45 * burst + 0.13 * salute
    holdTicket(camera, grip, c === 1 ? (grip?.hold || 0) * (1 - lift) : 0, extend, c === 1 ? 1 - lift : 0)
    peter.updateMatrixWorld(true)
    trail(t, lift, w, d.face, d)
    rim.color.lerpColors(
      gold,
      ice,
      c === 1 ? smooth(0.18, 0.81, q) : c === 2 ? 1 : c === 3 ? 1 - smooth(0.1, 0.65, q) : 0,
    )
    rim.intensity = 3.2 + Math.min(1, d.heat) * 3 + Math.sin(Math.PI * q) * 1.8
    fill.intensity = 1.25 + lift * 0.24
    const tone = new T.Color(tint[d.fish < 0 ? 0 : d.fish])
    seaLight.color.copy(tone)
    seaLight.intensity = lift * (c === 4 ? 1.85 : 1.18)
    if (c < 6 && hydrated) {
      screen.update(d, t, aspect, [tone.r, tone.g, tone.b], u)
      const marker = depth(d, t, aspect, air, height)
      if (c === 4 && marker) {
        d.world = marker.world
        d.lock = marker.lock
        if (!q && !guideStar(d)) {
          const reach = small ** 0.68
          d.tx = clip(marker.world.x - (0.157 * reach) / aspect, 0.136, 0.88)
          d.ty = clip(marker.world.y + 0.151 * reach, 0.22, 0.78)
        }
      }
      renderer.render(backdrop, air)
      renderer.clearDepth()
      renderer.render(flightScene, air)
      crew.draw(d, t, aspect, renderer, quiet)
    }
    renderer.clearDepth()
    if (peter.parent !== actor) actor.add(peter)
    renderer.render(actor, camera)
  }
  const sky = new T.HemisphereLight(0xfff7eb, 0xffc4a4, 1.7)
  const back = new T.DirectionalLight(0xffcc87, 3.3)
  back.position.set(3, 2, -4)
  const key = new T.DirectionalLight(0xffedd7, 1.45)
  key.position.set(3, 4, 2)
  const edge = new T.DirectionalLight(0x82d3ff, 1.1)
  edge.position.set(-3, 1, -2)
  const amber = new T.PointLight(0xffb44a, 0, 1.35, 1.45)
  scene.add(mesh, train, sky, key, back, edge, amber, peter)
  const wind = paperWind(scene)
  const turn = new T.Matrix4()
  const forward = new T.Matrix4().makeRotationY(0.35)
  const hole = new T.Vector3(0.121 / 0.375, 0.171 / 0.5, -1).applyAxisAngle(new T.Vector3(0, 1, 0), -0.35)
  const sun = new T.Vector3()
  const hues = [
    [1, 0.63, 0.26],
    [1, 0.53, 0.14],
    [0.14, 1, 0.93],
    [0.95, 0.45, 1],
  ]
  const noon = new T.Color(0xfff7eb),
    moon = new T.Color(0x93b7ff)
  const dayFill = new T.Color(0xffc4a4),
    blueFill = new T.Color(0x9289a6)
  camera.position.set(2.3, 1.53, 10.26)
  let width, height, aspect
  function resize(w, h) {
    wake.length = 0
    width = w
    height = h
    aspect = w / h
    air.aspect = camera.aspect = aspect
    air.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(2250000 / (w * h))))
    renderer.setSize(w, h, false)
  }
  function draw(state) {
    const { t, pan, tilt, flash, view } = state
    const d = view ? null : state.journey
    const backHome = d?.c === 6 || (d?.c === 5 && d.transition > 0.46)
    const progress = view || backHome ? 0 : state.progress
    const clock = backHome ? state.clock + (d.c === 6 ? Math.max(0, d.st - 1.15) : 0) : state.clock
    const ending = backHome || view ? -1 : state.ending
    peter.scale.setScalar(1)
    peter.rotation.set(0, 0, 0)
    peter.visible = true
    const s = T.MathUtils.smoothstep(progress, 0, 1)
    const breath = state.quiet ? 0 : 1 - s
    const tall = clip((1.22 - aspect) / 0.68, 0, 1)
    const stop = T.MathUtils.smootherstep(progress, 0.03, 0.95)
    const pull = ending >= 0 ? 1 - Math.exp(-ending * 2.5) : 0
    const ySpan = Math.min(0.813, 0.95 / aspect, Math.max(0.395 + 0.09 * stop, 0.421 / aspect))
    const xSpan = ySpan * aspect
    const centre = Math.max(mix(0.32, 0.413, tall), 0.662 - Math.atan(xSpan * 0.572))
    // Keep the centre of the eclipse inside the safe area, even when looking aside.
    const left = 0.662 - Math.atan(xSpan * Math.max(0.49, 1 - 113 / width))
    const yaw =
      Math.max(centre + pan * Math.min(0.104, 0.187 * xSpan), left) +
      Math.sin(0.6 * t) * 0.005 * breath +
      stop * 0.007
    const horizon = Math.max(
      0.109 - 0.061 * tall,
      0.319 - Math.atan(ySpan * Math.min(0.52, 1 - 184 / height)),
    )
    const pitch = clip(
      mix(0.003 - 0.077 * tall, horizon, stop) + tilt * 0.041 + 0.006 * Math.sin(t * 0.9) * breath,
      Math.max(-0.092, 0.293 - 0.89 * ySpan),
      Math.min(0.24, 0.82 - ySpan * 0.912),
    )
    const peterAngle = centre - Math.atan(xSpan * (0.405 + 0.041 * stop - 0.046 * tall))
    const distance = mix(1.12, 0.995, tall) + 0.3 * stop
    // A narrow phone and a wide screen keep Peter and the sun in the same shot.
    const px = 2.3 + distance * Math.sin(peterAngle)
    const pz = 10.26 - distance * Math.cos(peterAngle)
    peter.position.set(px, 0.009, pz)
    peter.rotation.y = 0.136 - peterAngle * 0.68 + 0.06 * s - 0.2 * view - 0.19 * pull
    const h = mix(ySpan * (1 - 0.09 * pull), Math.max(0.27, 0.201 / aspect), view)
    const w = h * aspect
    camera.fov = (2 * Math.atan(h) * 180) / Math.PI
    camera.rotation.set(
      mix(pitch, 0.097 / distance, view),
      -mix(yaw, peterAngle, view),
      -0.009 * Math.cos(0.63 * t) * (1 - view) * breath,
      'YXZ',
    )
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    u.fov.value.set(w, h)
    u.turn.value.setFromMatrix4(turn.multiplyMatrices(forward, camera.matrixWorld))
    u.elapsed.value = t
    u.phase.value = progress
    u.wave.value = clip(ending / 1.42, 0, 1)
    u.glow.value = flash
    u.hue.value.fromArray(hues[state.route || 0])
    u.route.value = state.route ? 1 : 0
    train.position.y = -0.245
    const travel = backHome ? Math.min(32, clock - state.clock) * 4 : 0
    train.position.z = ((clock * 6.35 + 28 + travel) % 127) - 30
    sky.intensity = 1.83 - 0.33 * s
    sky.color.lerpColors(noon, moon, s)
    sky.groundColor.lerpColors(dayFill, blueFill, s)
    key.intensity = 1.65 - 1.1 * s + 0.6 * view
    edge.intensity = 0.46 + s * 1.05 + pull * 0.7
    back.intensity = 3.6 + 0.6 * s + flash * 6
    amber.position.set(px + 0.42, 1.53, pz + 0.42)
    amber.intensity = 0.041 + 0.31 * s + 0.24 * flash + 0.09 * pull
    const light = hues[state.route || 0]
    edge.color.setRGB(...(state.route ? light : [0.33, 0.66, 1]))
    pose(
      t,
      s * (1 - view),
      (0.18 + 0.28 * s + pan * 0.8) * (1 - view) * (1 - pull),
      pull,
      tall,
      view ? 0 : state.reach || 0,
    )
    if (view || !d) react(t, stop, view, flash, state.reach || 0, pull)
    if (!d || d.c === 6)
      holdTicket(
        camera,
        state.grip,
        !view && !d && ending < 0 ? state.grip?.hold : 0,
        mix(0.96, 0.3, view),
        1 - view,
      )
    wind(t, progress * (1 - view), ending, state.hits)
    renderer.autoClear = false
    renderer.clear()
    const flying = d && !(d.c === 6 && d.st >= 1.84)
    if (peter.parent !== scene && !flying) scene.add(peter)
    peter.visible = !flying
    if (!d || d.c === 1 || backHome || !hydrated) renderer.render(scene, camera)
    if (flying) {
      peter.visible = true
      peter.updateMatrix()
      fly(d, t, h, aspect, state.quiet, state.grip)
    }
    renderer.autoClear = true
    sun.copy(hole).add(camera.position).project(camera)
    return { x: (0.5 + 0.5 * sun.x) * width, y: (0.5 - 0.5 * sun.y) * height }
  }
  // Prime all shader variants off the gameplay path.
  async function warm() {
    if (loading || hydrated) return
    loading = true
    try {
      await stream()
      if (failed) return
      const v = {
        c: 3,
        st: 1,
        age: 1,
        x: 0.25,
        y: 0.57,
        rx: 0,
        ry: 0,
        step: 0,
        travel: 0,
        path: 1,
        fish: 0,
        transition: 0,
        angle: 0,
        hold: 0,
      }
      const compile = async (s, cam) => {
        if (renderer.compileAsync) await renderer.compileAsync(s, cam)
        else renderer.compile(s, cam)
      }
      screen.mesh.visible = true
      await compile(backdrop, air)
      // Use the actor lighting without moving the live player out of the station.
      if (renderer.compileAsync) await renderer.compileAsync(peter, camera, actor)
      for (const c of [1, 2, 3, 4, 5]) {
        v.c = c
        depth(v, 0, aspect, air, height)
        await compile(flightScene, air)
        await new Promise(requestAnimationFrame)
      }
      crew = await companions()
      await compile(crew.scene, crew.cam)
      hydrated = true
    } catch (e) {
      failed = true
      console.warn('Warmup', e)
    } finally {
      loading = false
    }
  }
  return {
    resize,
    draw,
    warm,
    get ready() {
      return hydrated
    },
    get failed() {
      return failed
    },
  }
}
