import { transfer as motion, relay } from './transfer.js'

import { flightDeck } from './console.js'

import { plate } from './port42.js'

import { buildHarbor, radiusToLift } from './harbor.js'

import { lensPass } from './optics.js'

import { climber, bearing, driveCase, sheave } from './climber.js'

import { finishSurface } from './foundry.js'

import * as T from './three.js'

import { HDRLoader } from './three.js'

import {
  setSteel,
  jaws,
  pallet,
  hoist,
  latchArm,
  cargo,
  deck,
  shaft,
  joint,
  gantry,
  slider,
  group,
} from './models.js'

import { instruments, base, type, clamp, load, wind, routes } from './rules.js'

const $ = (id) => document.getElementById(id),
  smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b)

const asset = (key) => window.assets?.[key] || 'assets/' + key

export function pickCargo(ray, freight) {
  let hit = ray.intersectObjects(freight.children, !0)[0]?.object
  while (hit && hit.parent !== freight) {
    hit = hit.parent
  }
  return hit?.userData.ref
}

export async function view(gl) {
  const renderer = new T.WebGLRenderer({
    canvas: gl.canvas,
    context: gl,
    antialias: !1,
    alpha: !1,
    powerPreference: 'high-performance',
  })
  renderer.shadowMap.enabled = !0
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.025
  const render = lensPass(renderer)
  let stats = {}
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(42, 1, 0.37, 2700)
  const tl = new T.TextureLoader(),
    [port, earth, cloud, hdr] = await Promise.all(
      ['port.webp', 'earth.webp', 'cloud.png']
        .map((n) => tl.loadAsync(asset(n)))
        .concat(new HDRLoader().loadAsync(asset('light.hdr'))),
    )
  const maps = await Promise.all(['steel.webp', 'arm.webp', 'nor_gl.webp'].map((k) => tl.loadAsync(asset(k))))
  setSteel(maps[0])
  finishSurface(...maps)
  if (hdr) {
    hdr.mapping = T.EquirectangularReflectionMapping
    scene.environment = hdr
    scene.environmentIntensity = 0.58
  }
  earth.colorSpace = port.colorSpace = T.SRGBColorSpace
  port.anisotropy = 4
  const sun = new T.DirectionalLight(0xffefce, 3.8),
    hemi = new T.HemisphereLight(0xe5efff, 0xa39284, 1.15)
  sun.position.set(-21, 16, 8)
  sun.castShadow = !0
  Object.assign(sun.shadow.camera, {
    left: -12,
    right: 12,
    top: 12,
    bottom: -12,
    near: 0.5,
    far: 70,
  })
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.009
  sun.shadow.bias = -0.000082
  const edge = new T.DirectionalLight(0xd6e7ff, 1.23)
  edge.position.set(8, 8, -14)
  const warm = new T.PointLight(0xffbd76, 9, 9, 2),
    cold = new T.PointLight(0xcfeaff, 9, 11, 2)
  warm.position.set(-5.34, 2.6, 1.9)
  cold.position.set(5.54, 2.84, 2.14)
  scene.add(sun, hemi, edge, warm, cold)
  function stencil(
    o,
    title,
    x,
    y,
    z,
    w,
    h,
    top = !1,
    bg = '#182129',
    light = '#f7f4e6',
    fine = 'S P A C E P O R T    /    42',
  ) {
    const c = document.createElement('canvas')
    c.width = 512
    c.height = 192
    let ctx = c.getContext('2d')
    if (title.startsWith('@')) {
      plate(ctx, title, bg, light)
    } else {
      const fill = '#182129' === bg ? '#242824' : bg
      ctx.fillStyle = fill
      ctx.fillRect(0, 0, 512, 192)
      ctx.fillStyle = light
      ctx.fillRect(14, 11, 484, 3)
      ctx.fillRect(14, 138, 484, 3)
      ctx.font = '700 121px Arial'
      ctx.fillText(title, 18, 122, 473)
      ctx.font = '500 29px Arial'
      ctx.fillText(fine, 18, 178, 470)
    }
    let tex = new T.CanvasTexture(c)
    tex.colorSpace = T.SRGBColorSpace
    tex.anisotropy = 8
    let m = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshStandardMaterial({
        map: tex,
        roughness: 0.59,
        metalness: 0.18,
      }),
    )
    top && (m.rotation.x = -Math.PI / 2)
    if (title.startsWith('@')) {
      m.material.emissiveMap = tex
      m.material.emissive.set(0xffffff)
      m.material.emissiveIntensity = '@port' === title ? 0.33 : 0.105
    }
    m.position.set(x, y, z)
    m.receiveShadow = !0
    o.add(m)
  }
  for (let i of [0, 6]) {
    stencil(cargo[i], '@unit' + i, 0, 1.466, 0, 1.576, 0.918, !0)
    stencil(cargo[i], '@unit' + i, 0, 0.864, 1.272, 1.402, 0.847)
    for (let side of [-1, 1]) {
      stencil(cargo[i], '@caution', 0, 1.456, 0.894 * side, 1.221, 0.193, !0)
    }
  }
  for (let j = -1; j <= 1; j++) {
    const x = 1.797 * j
    stencil(
      cargo[1],
      0 === j ? '@unit1' : 1 === j ? 'H₂O' : '›››',
      x,
      1.455,
      0.944,
      1.013,
      0.645,
      !1,
      '#d5ef29',
      '#222721',
      1 === j ? 'WATER   /   30 T' : 'FLOW   +   052',
    )
  }
  stencil(cargo[2], '@unit2', 0, 0.983, 1.212, 0.581, 0.341)
  stencil(cargo[3], '@unit3', 0, 2.659, 0, 1.119, 0.716, !0)
  stencil(cargo[3], '@unit3', 0, 1.207, 1.327, 0.766, 0.49)
  stencil(cargo[4], '@unit4', 0, 3.46, 0, 1.28, 0.799, !0)
  stencil(cargo[5], '@unit5', 1.47, 3.299, 0, 0.848, 0.558, !0)
  stencil(cargo[5], '@unit5', -1.911, 2.029, 1.045, 1.03, 0.525)
  stencil(cargo[5], '@sign', 1.336, 1.868, 1.15, 0.94, 0.204)
  const lcd = flightDeck(deck)
  stencil(slider, 'TRIM', 0, -0.033, 0.649, 1.071, 0.612, !1, '#1c262b', '#eee9db', 'B A L L A S T   /   A')
  stencil(climber, '@white', -0.246, 1.472, 1.249, 0.675, 0.473, !1, '#dad8ce', '#273740', 'C L M B')
  for (let i = 0; i < 8; i++) {
    stencil(
      deck,
      '0' + (i + 1),
      3 * ((i % 4) - 1.5),
      0.048,
      3 * (Math.floor(i / 4) - 0.5),
      0.914,
      0.586,
      !0,
      '#252c28',
      '#c2d7c6',
      'STOW    /    LOCK',
    )
  }
  const photos = cargo.map((_, i) => asset('unit' + i + '.webp'))
  scene.fog = new T.FogExp2(0xa3b7c2, 0.004)
  const globe = new T.Mesh(
    new T.SphereGeometry(510, 112, 72),
    new T.MeshBasicMaterial({
      map: earth,
      fog: !1,
      toneMapped: !1,
      color: 0xb8d7ff,
    }),
  )
  globe.rotation.set(0.23, 1.55, 0.53)
  const layer = new T.Mesh(
    new T.SphereGeometry(514, 112, 72),
    new T.MeshBasicMaterial({
      map: cloud,
      transparent: !0,
      depthWrite: !1,
      opacity: 0.93,
      fog: !1,
      toneMapped: !1,
    }),
  )
  layer.rotation.copy(globe.rotation)
  layer.material.onBeforeCompile = (program) => {
    program.fragmentShader = program.fragmentShader.replace(
      '#include <map_fragment>',
      '\n vec2 q=vMapUv;\n float a=texture2D(map,q).a;\n float b=texture2D(map,q*7.72+.3).a;\n float c=texture2D(map,q*19.33+.63).a;\n float shade=texture2D(map,q+vec2(.003,-.005)).a;\n float body=smoothstep(.035,.89,.73*a+.31*b+.23*c);\n diffuseColor.rgb*=mix(vec3(.24,.36,.49),vec3(1.08,1.055,1.),clamp(.48+.53*(a-shade)+.31*b+.15*c,0.,1.));\n diffuseColor.a*=body*.88;\n ',
    )
  }
  cloud.wrapS = cloud.wrapT = T.RepeatWrapping
  cloud.repeat.set(4, 4)
  const veil = layer.clone()
  veil.material = layer.material.clone()
  veil.material.map = cloud.clone()
  veil.material.map.repeat.set(12, 12)
  veil.material.map.needsUpdate = !0
  veil.material.opacity = 0.21
  veil.scale.setScalar(1.002)
  scene.add(veil)
  const halo = new T.Mesh(
    new T.SphereGeometry(515.5, 96, 64),
    new T.ShaderMaterial({
      transparent: !0,
      depthWrite: !1,
      blending: T.AdditiveBlending,
      vertexShader:
        'varying float edge; void main(){vec4 p=modelViewMatrix*vec4(position,1.);edge=1.-max(0.,dot(normalize(normalMatrix*normal),normalize(-p.xyz)));gl_Position=projectionMatrix*p;}',
      fragmentShader: 'varying float edge;void main(){gl_FragColor=vec4(.086,.334,.78,pow(edge,7.)*.72);}',
    }),
  )
  const sky = new T.Mesh(
    new T.SphereGeometry(1180, 48, 32),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: !1,
      uniforms: {
        deep: {
          value: 0,
        },
      },
      vertexShader:
        'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec3 d;uniform float deep;void main(){vec3 v=normalize(d);float k=clamp(v.y*1.6+.18,0.,1.);vec3 day=mix(vec3(.84,.91,.99),vec3(.16,.43,.66),k);vec3 night=vec3(.012,.023,.044)+vec3(.026,.07,.16)*exp(-abs(v.y+.17)*4.);\n  vec2 sc=vec2(atan(v.z,v.x),asin(clamp(v.y,-1.,1.)))*298.;\n  float star=fract(sin(dot(floor(sc),vec2(12.9898,78.233)))*43758.5453);\n  night+=smoothstep(.991,1.,star)*(1.-smoothstep(.03,.26,length(fract(sc)-.5)))*vec3(.74,.81,1.);\n  night+=vec3(.14,.184,.23)*pow(max(0.,dot(v,normalize(vec3(-.88,-.19,-.24)))),5.);gl_FragColor=vec4(pow(mix(day,night,deep),vec3(1.86)),1.);}',
    }),
  )
  sky.renderOrder = -100
  sky.material.depthTest = !1
  const ground = new T.Mesh(
    new T.PlaneGeometry(2100, 2100),
    new T.ShaderMaterial({
      transparent: !0,
      depthWrite: !1,
      uniforms: {
        land: {
          value: port,
        },
        waves: {
          value: cloud,
        },
        opacity: {
          value: 1,
        },
      },
      vertexShader:
        'varying vec2 dx;void main(){dx=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 dx;uniform sampler2D land,waves;uniform float opacity;\n void main(){\n vec2 a=dx/vec2(151.,86.);vec2 p=a+.5;\n float n=texture2D(waves,dx*.0013).a*.38+texture2D(waves,dx*.006).a*.34+texture2D(waves,dx*.023).a*.25;\n float edge=max(abs(a.x),abs(a.y));\n float coast=1.-smoothstep(.36,.495,edge+.065*n);\n vec3 sea=vec3(.063,.22,.245)+vec3(.23,.32,.33)*n;\n vec3 color=mix(sea,pow(texture2D(land,p).rgb,vec3(.47)),coast);\n float fog=1.-exp(-length(dx)*.0049);\n color=mix(color,vec3(.78,.853,.89),fog);\n gl_FragColor=vec4(pow(color,vec3(2.3))*.79,opacity*(1.-smoothstep(380.,925.,length(dx))));\n }',
    }),
  )
  ground.rotation.x = -Math.PI / 2
  const platform = group(),
    freight = group(),
    harbor = buildHarbor(stencil),
    station = harbor.scene
  platform.add(deck, slider, freight, jaws, pallet)
  const bogies = []
  for (let i of [-1, 1]) {
    for (let j of [-1, 1]) {
      let drive = climber.clone(),
        pivot = bearing.clone()
      const outer = driveCase.clone()
      outer.scale.x = i
      drive.add(outer)
      const pulleys = []
      for (let y of [0.337, -0.749]) {
        let rotor = sheave.clone()
        rotor.position.set(-0.034, y, 1.385 * j)
        drive.add(rotor)
        pulleys.push(rotor)
      }
      scene.add(drive, pivot)
      const piston = new T.Mesh(
        new T.CylinderGeometry(0.124, 0.124, 1, 14),
        new T.MeshStandardMaterial({
          color: 0xc2c7c9,
          metalness: 0.91,
          roughness: 0.21,
        }),
      )
      const ram = new T.Mesh(
        new T.CylinderGeometry(0.205, 0.205, 1, 16),
        new T.MeshStandardMaterial({
          color: 0x333d45,
          metalness: 0.72,
          roughness: 0.37,
        }),
      )
      scene.add(piston, ram)
      bogies.push({
        drive,
        pivot,
        piston,
        ram,
        i,
        j,
        pulleys,
      })
    }
  }
  const axis = new T.Vector3(0, 1, 0),
    linkA = new T.Vector3(),
    linkB = new T.Vector3(),
    dir = new T.Vector3()
  function rig(k) {
    platform.updateMatrixWorld()
    for (const { drive, pivot, piston, ram, i, j, pulleys } of bogies) {
      for (let spindle of pulleys) {
        spindle.rotation.z = i * j * Math.min(0.876, k) * 126
      }
      pivot.position.set(5.89 * i, -0.577, 3.077 * j).applyMatrix4(platform.matrixWorld)
      drive.position.set(6.885 * i, pivot.position.y + 0.406, 3.061 * j)
      pivot.rotation.z = 0.5 * platform.rotation.z
      pivot.scale.x = Math.max(0.94, 0.953 * (6.885 - Math.abs(pivot.position.x)))
      linkA.copy(drive.position)
      linkA.y -= 1.906
      linkB.set(4.207 * i, -1.349, 3.019 * j).applyMatrix4(platform.matrixWorld)
      dir.subVectors(linkB, linkA)
      piston.scale.y = dir.length()
      ram.scale.y = 1.361
      piston.position.lerpVectors(linkA, linkB, 0.5)
      ram.position.lerpVectors(linkA, linkB, 0.716)
      dir.normalize()
      piston.quaternion.setFromUnitVectors(axis, dir)
      ram.quaternion.copy(piston.quaternion)
    }
  }
  const arms = [latchArm, latchArm.clone()]
  arms[1].rotation.y = Math.PI
  scene.add(hoist, ...arms)
  scene.add(sky, globe, layer, halo, ground, gantry, shaft, platform, station)
  scene.add(sun.target)
  const moving = Array.from(
    {
      length: 8,
    },
    () => {
      let a = joint.clone()
      scene.add(a)
      return a
    },
  )
  const ghost = new T.Mesh(
    new T.BoxGeometry(2.89, 0.08, 2.89),
    new T.MeshBasicMaterial({
      color: 0xdafa34,
      transparent: !0,
      opacity: 0.5,
    }),
  )
  platform.add(ghost)
  ghost.visible = !1
  const outline = group()
  const marker = new T.MeshBasicMaterial({
    color: 0xdafa34,
    toneMapped: !1,
  })
  for (const i of [-1, 1]) {
    for (const j of [-1, 1]) {
      let m = new T.Mesh(new T.BoxGeometry(0.352, 0.043, 0.065), marker)
      let n = new T.Mesh(new T.BoxGeometry(0.066, 0.043, 0.361), marker)
      m.position.set(1.22 * i, 0, 1.396 * j)
      n.position.set(1.364 * i, 0, 1.242 * j)
      outline.add(m, n)
    }
  }
  platform.add(outline)
  let dist,
    portrait,
    width = 0,
    height = 0,
    aspect = 1,
    cy = 0,
    last = '',
    frame = 0
  function resize() {
    width = innerWidth
    height = innerHeight
    aspect = width / height
    portrait = aspect < 1
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8, Math.sqrt(2350000 / width / height)))
    renderer.setSize(width, height, !1)
    camera.aspect = aspect
    camera.fov = portrait ? Math.max(48, (360 * Math.atan(0.164 / aspect)) / Math.PI) : 39
    camera.updateProjectionMatrix()
  }
  resize()
  const vec = new T.Vector3()
  function project(x, y, z) {
    vec.set(x, y, z).applyMatrix4(platform.matrixWorld).project(camera)
    return [((vec.x + 1) * width) / 2, ((1 - vec.y) * height) / 2]
  }
  let flightCenter
  const crane = hoist.clone()
  const wire = new T.MeshStandardMaterial({
    color: 0xb4bfc0,
    metalness: 0.64,
    roughness: 0.45,
  })
  for (const dx of [-5.38, 5.38]) {
    for (const dz of [-2.78, 2.78]) {
      const rope = new T.Mesh(new T.CylinderGeometry(0.084, 0.084, 75, 6), wire)
      rope.position.set(dx, 37.5, dz)
      crane.add(rope)
    }
  }
  platform.add(crane)
  return {
    draw: function draw(s, sel, done, now, tour = null, pan = 0, preview = !1) {
      ;(width === innerWidth && height === innerHeight) || resize()
      let launch = 't' in s,
        k = launch ? clamp(s.t / routes[s.r][2], 0, 1) : 0,
        angle = launch ? s.angle : 0.48 * load(s.list).bias
      const arrival = s.arrival || 0,
        entry = smooth(0, 0.145, k),
        space = smooth(0.22, 0.57, k),
        dock = smooth(0.74, 1, k)
      const key = JSON.stringify(s.list.map((p) => [p.id, p.x, p.y, p.z, p.rot]))
      if (last !== key) {
        last = key
        freight.clear()
        for (const p of s.list) {
          let m = cargo[type(p)].clone()
          m.userData.ref = p.id
          freight.add(m)
        }
      }
      const move = relay(s, preview),
        curve = motion(arrival)
      crane.visible = !!move && !preview && move.out < 1
      if (crane.visible) {
        const isTank = 1 === move.id,
          p = s.list.find((p) => p.id === move.id)
        const across = isTank && !(p?.rot % 2)
        crane.scale.set(across ? 0.49 : 0.23, 0.43, isTank && !across ? 0.96 : 0.48)
        crane.position.set(move.x, 2.18 + 28 * move.grip + move.up, move.z)
      }
      let a = load(s.list)
      if (move) {
        const f = preview ? 1 : smooth(0.45, 1.6, s.stop)
        a.pitch = T.MathUtils.lerp(a.pitch, move.remaining.pitch, f)
        preview && (angle = 0.48 * move.remaining.bias)
      }
      platform.rotation.z = (-angle * Math.PI) / 180
      platform.rotation.x = 0.014 * a.pitch
      slider.position.set(launch ? 4.34 * s.trim : 0, -1.627, 4.309)
      jaws.position.y = launch && s.lock > 0 ? 0.19 : -0.55
      if (launch && !0 === s.ok) {
        platform.rotation.z *= 1 - curve.settle
        platform.rotation.x *= 1 - curve.settle
      }
      const readings = instruments(s, (180 * -platform.rotation.z) / Math.PI)
      lcd(readings)
      outline.visible = !1
      freight.children.forEach((m, i) => {
        let p = s.list[i],
          [x, z] = base(p)
        m.position.set(3 * x + 0.51 * (p.slip || 0), 0.09 + 1.48 * p.z + (p.id === move?.id ? move.up : 0), 3 * z)
        m.rotation.y = (-p.rot * Math.PI) / 2
        m.rotation.z = 0.17 * -(p.slip || 0)
        if (p.id === (preview ? move?.id : sel) && !launch) {
          outline.position.copy(m.position)
          outline.position.y += 0.041
          outline.rotation.y = m.rotation.y
          outline.scale.x = [1, 3, 5].includes(type(p)) ? 2.066 : 1
          outline.visible = !0
        }
      })
      const approach = launch ? smooth(0.71, 0.838, k) : 0,
        lock = launch ? smooth(0, 1, s.aligned || 0) : 0
      arms.forEach((arm, i) => {
        arm.visible = approach > 0
        arm.position.set((i ? -1 : 1) * (6.87 + 13 * (1 - approach) + 2.6 * (1 - lock)), 0, 0)
      })
      const { lift, slide: transfer, lower, wide, sweep } = curve
      const liftY = 4.16 * lift - 1.77 * lower
      hoist.visible = k > 0.72
      const ceiling = 365 * Math.pow(1 - smooth(0.51, 0.862, k), 1.37)
      const hook = 4.91 + 5.44 * (1 - curve.capture) + liftY + 3.05 * curve.release
      hoist.position.set(0, hook, 12.82 * -transfer)
      freight.position.set(0, liftY, 12.82 * -transfer)
      pallet.visible = liftY > 0.006
      pallet.position.copy(freight.position)
      arrival > 0 && (jaws.position.y = -0.55)
      const { right = 0, top = 0, bottom = 0 } = window.portSafe || {}
      const avail = height - top - bottom
      const vw = Math.min(
        width - right,
        avail * (portrait ? 1 : 1.48),
        window.portSafe && !launch
          ? 1.5 * Math.max(150, avail - ($('dock').offsetHeight + document.querySelector('header').offsetHeight))
          : 1 / 0,
      )
      const track = smooth(0.16, 0.48, arrival)
      cy =
        T.MathUtils.lerp(
          portrait ? (launch ? 0.45 : 0.408) : height < 630 ? 0.358 : 0.379 + 0.038 * smooth(750, 1110, height),
          0.5,
          smooth(0, 0.194, arrival),
        ) -
        (portrait ? 0.034 : 0.092) * wide
      if (window.portSafe) {
        const head = document.querySelector('header'),
          foot = $(launch ? 'flight' : 'dock')
        const lo = head.hidden ? top : head.getBoundingClientRect().bottom,
          hi = foot.hidden ? height - bottom : foot.getBoundingClientRect().top
        const center = (lo + hi) / 2 / height
        launch && null == s.ok && hi > lo && (flightCenter = center)
        cy = s.ok
          ? T.MathUtils.lerp(flightCenter ?? center, (height + top - bottom) / 2 / height, curve.center)
          : center
      }
      const pitch =
        (portrait ? 1.01 : 0.89) -
        entry * (portrait ? 0.42 : 0.39) -
        0.12 * dock +
        0.06 * curve.center +
        0.15 * wide -
        0.054 * pan
      const tangent = Math.tan((camera.fov * Math.PI) / 360)
      dist =
        ((portrait ? 9.11 : 10.74) / ((tangent * vw) / height)) *
        (1 + 0.11 * entry) *
        (portrait ? 1 : height < 630 ? 1.28 : 1.146 - 0.109 * smooth(750, 1110, height))
      const az = 0.23 * curve.center - 0.11 * pan
      const fullDist =
        148 /
        Math.sin(Math.atan(tangent * Math.min(0.915 * aspect * (1 - right / width), (1.29 * avail) / height)))
      const range =
        Math.exp(T.MathUtils.lerp(Math.log(dist * (1 + 0.13 * track + 0.05 * pan)), Math.log(fullDist), wide)) *
        (tour?.zoom || 1)
      const elevation =
        T.MathUtils.lerp(pitch - 0.13 * track, 0.498 + 0.118 * sweep + wide * (portrait ? 0.173 : 0), wide) +
        (tour?.tilt || 0)
      const yaw = az + 0.069 * track + 0.413 * sweep + (tour?.yaw || 0)
      const focusZ = 8.15 * -transfer - (radiusToLift - 8.15) * Math.pow(wide, 1.72),
        focusY = 0.54 + 4.91 * track + 3 * wide
      camera.position.set(
        range * Math.cos(elevation) * Math.sin(yaw),
        focusY + range * Math.sin(elevation) - 0.54,
        focusZ + range * Math.cos(elevation) * Math.cos(yaw),
      )
      camera.lookAt(0, focusY, focusZ)
      camera.setViewOffset(width, height, 0.5 * right, height * (0.5 - cy), width, height)
      let up = 65 * entry + 80 * k
      gantry.position.y = -up
      gantry.visible = up < 48
      ground.position.set(0, -19 - 0.76 * up, -2)
      ground.visible = k < 0.26
      ground.scale.setScalar(1 + 0.45 * entry)
      ground.material.uniforms.opacity.value = 1 - smooth(0.105, 0.242, k)
      let altitude = 23 + 19 * space + 17 * k + 105 * (1 - smooth(0.17, 0.36, k))
      for (const m of [globe, layer, halo, veil]) {
        m.position.set(-125 * wide, -510 - altitude - wide * (portrait ? 155 : 87), -111 * wide)
        m.visible = k > 0.105
      }
      globe.rotation.y = 1.55 - 0.31 * k
      layer.rotation.y = 1.59 - 0.35 * k
      veil.rotation.y = 1.54 - 0.33 * k
      sky.material.uniforms.deep.value = space
      sky.position.copy(camera.position)
      scene.background = null
      const fog = smooth(0.084, 0.21, k) * (1 - smooth(0.21, 0.349, k))
      scene.fog.density = 0.0045 + 0.003 * fog - 0.00436 * space
      $('mist').style.opacity = String(0.118 * fog)
      scene.environmentIntensity = 0.49 - 0.32 * space + 0.26 * fog
      scene.environmentRotation.y = 1.49 + 0.83 * entry + 0.21 * space
      hemi.intensity = 0.71 - 0.13 * fog - 0.26 * space
      hemi.color.set(0xc8daf9)
      hemi.groundColor.set(space > 0.5 ? 0x94b7ee : 0xe0b888)
      sun.position.set(4 * space - 22, 15 + 1 * space + 7 * fog, 4 + 1.6 * space)
      const spread = 1 + 13 * wide
      sun.position.lerp(vec.set(-20, 9.4, -10.84), wide).multiplyScalar(spread)
      sun.target.position.set(0, 0, focusZ)
      sun.position.z += focusZ
      Object.assign(sun.shadow.camera, {
        left: -12 * spread,
        right: 12 * spread,
        top: 12 * spread,
        bottom: -12 * spread,
        far: 70 * spread,
      })
      sun.shadow.camera.updateProjectionMatrix()
      sun.shadow.normalBias = 0.009 * spread
      sun.color.set(0xffd89f).lerp(new T.Color(0xfff4e4), space)
      sun.intensity = 4.69 + 1.57 * space - 3.64 * fog + 0.54 * wide
      edge.intensity = 1.18 + 1.64 * space - 0.84 * fog - 1.83 * wide
      warm.intensity = 6 + 12 * fog + 1.4 * space
      cold.intensity = 7 + 8 * space + 7 * fog
      harbor.fly(k, arrival, done, s.r, hoist, s.alreadyBuilt)
      hoist.position.y += ceiling
      const cap = 10.04 + station.position.y + 188 * (1 - smooth(0.746, 0.862, k))
      shaft.position.y = Math.min(0, cap - 198)
      moving.forEach((m, i) => {
        m.position.y = 16 * i - 48 - ((490.56 * readings.travel) % 16)
        m.visible = Math.abs(m.position.y) > 3.98 && m.position.y < cap
      })
      rig(0.876 * readings.travel)
      camera.updateMatrixWorld()
      stats = render(scene, camera, k) || {}
      frame++
    },
    photos,
    pick: function pick(x, y) {
      let ray = new T.Raycaster()
      ray.setFromCamera(
        {
          x: (x / width) * 2 - 1,
          y: 1 - (y / height) * 2,
        },
        camera,
      )
      return pickCargo(ray, freight)
    },
    nearest: function nearest(x, y) {
      let id = -1,
        best = 1 / 0
      for (let i = 0; i < 8; i++) {
        let [a, b] = project(3 * ((i % 4) - 1.5), 0.1, 3 * (Math.floor(i / 4) - 0.5)),
          d = Math.hypot(x - a, y - b)
        if (d < best) {
          best = d
          id = i
        }
      }
      return best < Math.min(0.155 * width, 0.24 * height) ? id : -1
    },
    highlight: function highlight(p, valid = !0) {
      ghost.visible = !!p
      if (!p) {
        return
      }
      const [x, z] = base(p)
      ghost.position.set(3 * x, 0.12 + 1.48 * (p.z || 0), 3 * z)
      ghost.scale.set(1 + (x % 1 === 0 ? 1 : 0), 1, 1 + (0 === z ? 1 : 0))
      ghost.material.color.set(valid ? 0xdafa34 : 0xff4122)
    },
    project,
    info: () => ({
      frame,
      ...stats,
    }),
  }
}
