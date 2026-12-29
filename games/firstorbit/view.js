import { steam } from './exhaust.js'

import { scenery } from './launchSite.js'

import { tiangong } from './tiangong.js'

import { pose, schedule } from './ascent.js'

import { nozzles } from './flame.js'

import { createWorkshop } from './workshop.js'

import * as T from './three.js'

import { finishSurface } from './foundry.js'

import { pad, rocket } from './vehicle.js'

import { payload, moduleModel } from './detail.js'

const clamp = (x) => Math.min(1, Math.max(0, x)),
  smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))

function spriteMap() {
  let c = document.createElement('canvas')
  c.width = c.height = 128
  let g = c.getContext('2d'),
    s = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (let [k, a] of [
    [0, 1],
    [0.28, 0.71],
    [0.7, 0.17],
    [1, 0],
  ]) {
    s.addColorStop(k, 'rgba(255,255,255,' + a + ')')
  }
  g.fillStyle = s
  g.fillRect(0, 0, 128, 128)
  return new T.CanvasTexture(c)
}

function clear(group) {
  group.removeFromParent()
  group.traverse((o) => {
    o.geometry?.dispose()
    if (o.material?.map) {
      o.material.map.dispose()
      o.material.dispose()
    }
  })
}

export async function init(canvas, assets, onInstalled, joining) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: !0,
    alpha: !1,
    powerPreference: 'high-performance',
  })
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.13
  renderer.shadowMap.enabled = !0
  renderer.shadowMap.type = T.PCFSoftShadowMap
  let scene = new T.Scene(),
    cam = new T.PerspectiveCamera(31, 1, 0.3, 400)
  const tl = new T.TextureLoader()
  const [metal, arm, norm, earth, cl, hdr, atlas] = await Promise.all(
    assets.map((v, i) => (5 === i ? new T.HDRLoader().loadAsync(v) : tl.loadAsync(v))),
  )
  finishSurface(metal, arm, norm)
  hdr.mapping = T.EquirectangularReflectionMapping
  scene.environment = hdr
  scene.environmentIntensity = 0.79
  let noise = new Uint8Array(16384),
    seed = 42
  for (let i = 0; i < noise.length; i++) {
    seed = (16807 * seed) % 2147483647
    noise[i] = seed % 256
  }
  const field = new T.DataTexture(noise, 128, 128, T.RedFormat)
  field.wrapS = field.wrapT = T.RepeatWrapping
  field.minFilter = field.magFilter = T.LinearFilter
  field.needsUpdate = !0
  atlas.wrapS = T.RepeatWrapping
  atlas.anisotropy = 4
  const gaze = new T.Vector2()
  const uniforms = {
    climb: {
      value: 0,
    },
    dark: {
      value: 0,
    },
    coast: {
      value: 0,
    },
    atlas: {
      value: atlas,
    },
    look: {
      value: gaze,
    },
    field: {
      value: field,
    },
    terrain: {
      value: earth,
    },
    clouds: {
      value: cl,
    },
    inspect: {
      value: 0,
    },
    ratio: {
      value: 1,
    },
    heightF: {
      value: 0,
    },
    elapsed: {
      value: 0,
    },
  }
  const plane = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      depthTest: !1,
      depthWrite: !1,
      vertexShader: 'varying vec2 uv0; void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:
        '\nvarying vec2 uv0;\nuniform sampler2D terrain,clouds,field,atlas;\nuniform float climb,dark,coast,heightF,ratio,inspect,elapsed;\nuniform vec2 look;\nfloat n(vec2 p){return texture2D(field,p/128.).r;}\nfloat fb(vec2 p){return .54*n(p)+.26*n(p*2.24)+.13*n(p*4.9)+.07*n(p*10.53);}\nvoid main(){\n vec2 p=vec2((uv0.x-.5)*ratio,uv0.y);\n float t=heightF;\n float y=p.y+.05+t*.43;\n vec3 air=mix(vec3(.98,.79,.55),vec3(.29,.48,.62),smoothstep(.0,.58,y));\n air=mix(air,vec3(.065,.18,.292),smoothstep(.33,1.44,y));\n float glow=length(vec2(p.x-.42,y-.32));\n air+=vec3(1.,.76,.44)*(.053/(.066+glow));\n vec2 q=vec2(p.x+elapsed*.0016,1.7)*4./max(.063,y-.088);\n q+=vec2(.72*fb(3.1*q),.98*fb(q*2.2+4.5));\n float mist=fb(q)+.13*fb(q*6.7);\n air=mix(air,vec3(.25,.58,.79)+vec3(.46,.34,.24)*(1.-smoothstep(.14,.74,y)),coast*.59);\n air=mix(air,mix(vec3(.49,.56,.57),vec3(1.,.944,.825),smoothstep(.39,.82,mist)),smoothstep(.49,.77,mist)*smoothstep(.05,.28,y)*(1.-smoothstep(.39,1.34,y))*.89);\n float ridge=.09+.046*fb(vec2(p.x*14.,6.))+.016*fb(vec2(p.x*72.,9.));\n air=mix(air,vec3(.42,.47,.49),1.-smoothstep(ridge-.004,ridge,y));\n air=mix(air,vec3(.246,.294,.32),1.-smoothstep(.059,.08,y));\n vec3 dusk=mix(vec3(.105,.161,.218),vec3(.006,.022,.048),smoothstep(.0,.78,y));\n dusk+=vec3(.313,.137,.041)*exp(-7.5*abs(y-.084))+.08*smoothstep(.51,.86,mist);\n dusk+=texture2D(atlas,vec2(.653,.472)+vec2(.15*p.x,.24*p.y)).rgb*.38*smoothstep(.27,.66,y);\n air=mix(air,dusk,dark);\n float fade=smoothstep(.19,.965,t);\n float high=smoothstep(48.,132.,climb);\n air=mix(air,vec3(.023,.086,.173)+.09*pow(1.-uv0.y,3.),high*.77);\n vec2 path=vec2(p.x,p.y+climb*.059);\n vec2 driftCloud=path*vec2(3.,5.);\n float layer=fb(driftCloud+.51*fb(driftCloud*3.4));\n float layerMix=smoothstep(26.,44.,climb)*(1.-smoothstep(48.,75.,climb));\n vec3 vaporColor=mix(vec3(.55,.655,.765),vec3(.985,.963,.928),smoothstep(.17,.8,layer))*(1.-.63*dark);\n air=mix(air,vaporColor,layerMix*smoothstep(.21,.64,layer));\n\n float limb=.06+t*.32-p.x*p.x*.157-p.x*.14;\n float d=p.y-limb;\n vec2 coord=vec2(.55+p.x*.15+elapsed*.0006,.39+sqrt(max(0.,-d))*.34);\n vec3 earth=texture2D(terrain,coord).rgb;\n vec2 drift=vec2(fb(coord*85.),fb(coord.yx*86.+14.7))-.5;\n vec2 weather=coord*vec2(1.26,1.4)+drift*.021;\n float vapor=texture2D(clouds,weather).r*.57+texture2D(clouds,weather*1.14).r*.22+.21*fb(coord*164.);\n vapor*=.6+.46*fb(coord*19.+9.5);\n float turbulent=fb(coord*418.)-.48;\n float cirrus=smoothstep(.15,.95,vapor+.49*turbulent);\n float cloudShadow=texture2D(clouds,weather+vec2(.0017,-.00054)).r;\n earth=pow(max(earth,vec3(.001)),vec3(1.21))*vec3(.56,.8,.99);\n earth=mix(earth*(1.-.24*cloudShadow),vec3(.94,.957,1.)*(.93+.3*turbulent),cirrus);\n earth=mix(earth,vec3(.13,.418,.73),.185+.57*exp(-abs(d)*10.));\n // The source texture .v axis is north up. Rotate the field slowly with the view, not with time on the surface.\n vec2 sight=vec2(p.x,p.y-.68)+.042*look+vec2(.018*(1.-t),.15*(1.-t));\n vec2 sUV=vec2(.729,.375)+mat2(.838,.546,-.546,.838)*sight*vec2(.146,.292);\n vec3 stars=texture2D(atlas,sUV).rgb;\n vec3 starlight=max(vec3(.0),stars-vec3(.024));\n vec3 space=vec3(.007,.015,.031)+vec3(.012,.024,.04)*(1.-uv0.y);\n space+=starlight*vec3(.85,.96,1.15)*(.58+.39*smoothstep(.14,.53,starlight.g))*smoothstep(.008,.098,d);\n space+=vec3(.017,.056,.122)*exp(-abs(d)*11.);\n space=mix(space,earth,1.-smoothstep(-.002,.001,d));\n space+=exp(-abs(d)*72.)*vec3(.124,.421,.69)+exp(-abs(d)*280.)*vec3(.51,.5,.46);\n vec3 c=mix(air,space,fade);\n if(inspect>.5)c=mix(vec3(.36,.41,.42),vec3(.068,.087,.099),smoothstep(0.,.84,distance(p,vec2(.16,.62))));\n c*=1.-.21*dot(uv0-.5,uv0-.5);\n c+=(n(gl_FragCoord.xy)-.5)*.016;\n gl_FragColor=vec4(c,1.);\n}',
    }),
  )
  plane.frustumCulled = !1
  plane.renderOrder = -999
  scene.add(plane)
  const sun = new T.DirectionalLight(0xffefd5, 3.65),
    rim = new T.DirectionalLight(0xb6daff, 2.5)
  sun.position.set(32, 38, 16)
  sun.target.position.set(0, 14, 0)
  rim.position.set(-16, 8, -20)
  sun.castShadow = !0
  Object.assign(sun.shadow.camera, {
    left: -23,
    right: 23,
    top: 24,
    bottom: -24,
    near: 0.3,
    far: 102,
  })
  sun.shadow.mapSize.set(1536, 1536)
  sun.shadow.normalBias = 0.012
  sun.shadow.bias = -0.00022
  const hemi = new T.HemisphereLight(0xdcecff, 0xa7a29b, 1.04)
  scene.add(sun, sun.target, hemi, rim)
  let site,
    ground = pad(),
    exhaust = steam(field)
  scene.add(ground, exhaust.mesh)
  let halo = spriteMap(),
    plumes = new T.Group(),
    cloud = exhaust.mesh
  const sprite = (parent, c, add) => {
    let t = new T.Sprite(
      new T.SpriteMaterial({
        map: halo,
        transparent: !0,
        color: c,
        depthWrite: !1,
        blending: add ? T.AdditiveBlending : T.NormalBlending,
        toneMapped: !1,
      }),
    )
    parent.add(t)
    return t
  }
  for (let j = 0; j < 18; j++) {
    sprite(plumes, j % 3 === 1 ? 0xfff6c5 : j % 3 ? 0xffae50 : 0xff530b, !0)
  }
  const fire = new T.PointLight(0xff833c, 0, 19)
  scene.add(fire)
  let station,
    pass = -1,
    tracking = !1,
    passLabel = ''
  const stage = document.getElementById('stage'),
    caption = document.getElementById('inspect'),
    tracker = document.getElementById('transit')
  function passCamera(span) {
    station && (station.visible = !1)
    if (!obj || 'payload' !== mode) {
      return
    }
    obj.visible = !tracking
    obj.position.set(0, 0, 0)
    if (pass < 0 && !tracking) {
      return
    }
    if (!station) {
      station = tiangong()
      scene.add(station)
    }
    if (tracking) {
      station.visible = !0
      station.position.set(0, 0, 0)
      station.scale.setScalar(((span * Math.min(1, cam.aspect)) / 39) * zoom)
      station.rotation.set(0.22 + tilt, 0.65 * Math.sin(rot - 0.2), -0.27, 'YXZ')
      return
    }
    if (pass < 0.6) {
      return
    }
    let phase = clamp((pass - 0.6) / 11.6)
    let framed = smooth(4 * phase) * smooth(4 * (1 - phase))
    if (phase >= 1) {
      pass = -1
      stage.classList.remove('passing')
      caption.textContent = passLabel
      return
    }
    if (!stage.classList.contains('passing')) {
      stage.classList.add('passing')
      caption.textContent = '今日轨道　/　天宫空间站过境'
    }
    obj.position.set(0.12 * span * framed, -0.182 * span * framed, 0)
    station.visible = !0
    const z = 1.84,
      arc = Math.sin(phase * Math.PI)
    station.scale.setScalar(span * z * (0.0114 + 0.0053 * arc) * Math.min(1, cam.aspect))
    station.position.set(
      span * z * cam.aspect * (1.74 * phase - 0.87),
      span * z * (0.183 + 0.041 * arc + 0.039 * phase),
      -1.516 * span,
    )
    station.rotation.set(0.49 - 0.27 * phase, 0.78 * phase - 0.36, 0.21 * phase - 0.42, 'YXZ')
  }
  const workshop = createWorkshop(scene, canvas, onInstalled, joining)
  renderer.localClippingEnabled = !0
  const mist = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      transparent: !0,
      depthWrite: !1,
      depthTest: !1,
      vertexShader: plane.material.vertexShader,
      fragmentShader:
        '\n varying vec2 uv0;uniform sampler2D field;uniform float ratio,climb,dark;\n float fl(vec2 p){return texture2D(field,p/128.).r;}\n void main(){\n   vec2 p=vec2((uv0.x-.5)*ratio,uv0.y+climb*.067)*vec2(2.6,4.8);\n   p+=.62*fl(3.1*p)+vec2(.085*climb,0.);\n   float f=.48*fl(p)+.28*fl(2.32*p)+.15*fl(p*5.46)+.09*fl(p*11.);\n   float fade=smoothstep(33.,47.,climb)*(1.-smoothstep(46.,63.,climb));\n   gl_FragColor=vec4(mix(vec3(.58,.69,.83),vec3(1.,.981,.915),f)*(1.-dark*.59),fade*.8*smoothstep(.09,.76,f));\n }',
    }),
  )
  mist.frustumCulled = !1
  mist.renderOrder = 25
  mist.visible = !1
  scene.add(mist)
  const planeCut = new T.Plane(new T.Vector3(0, 0, -1), -0.14)
  let jets,
    plan,
    cutMaterials = [],
    xray = !1
  function cut(on, partial = !1) {
    for (let [mesh, original, section] of cutMaterials) {
      mesh.material = on ? section : original
    }
    if (veh) {
      for (let [pod] of veh.pods) {
        pod.visible = !on || partial
      }
      veh.cargo && (veh.cargo.visible = !on || partial)
      veh.orb && (veh.orb.visible = !on || partial)
    }
  }
  let veh,
    obj,
    appeared = 0,
    rot = 0.42,
    tilt = 0,
    zoom = 1,
    mode = 'rocket',
    width = 0,
    height = 0,
    t = 0,
    lastDraw = 0
  function reset() {
    workshop.reset()
    rot = 0.42
    tilt = 0
    zoom = 1
  }
  function show(kind, id, number) {
    pass = -1
    tracking = !1
    station && (station.visible = !1)
    if (obj) {
      clear(obj)
      obj = null
    }
    mode = kind
    reset()
    appeared = performance.now() / 1000
    xray = !1
    cut('bay' === kind)
    workshop.show('bay' === kind)
    if ('rocket' === kind || 'bay' === kind) {
      return
    }
    obj = new T.Group()
    let model = 'payload' === kind ? payload(id, number) : moduleModel(id, number)
    let bb = new T.Box3().setFromObject(model),
      center = bb.getCenter(new T.Vector3())
    model.position.sub(center)
    obj.add(model)
    obj.userData.span = bb.getSize(new T.Vector3())
    obj.rotation.order = 'YXZ'
    'payload' === kind && 'ball' === id
      ? ((tilt = -0.24), (rot = 0.19))
      : (tilt = 'part' === kind && 0 === id ? -0.43 : 0.16)
    obj.userData.rot = rot
    obj.userData.tilt = tilt
    scene.add(obj)
  }
  function magnify(f) {
    zoom = Math.max(0.75, Math.min(3.6, zoom * f))
    lastDraw = 0
  }
  let hand = null
  canvas.onpointerdown = (e) => {
    if ('bay' === mode) {
      return workshop.pointerDown(e)
    }
    canvas.setPointerCapture(e.pointerId)
    hand = [e.clientX, e.clientY]
  }
  canvas.onpointermove = (e) => {
    if ('bay' === mode) {
      return workshop.pointerMove(e)
    }
    if (hand) {
      rot += 0.012 * (e.clientX - hand[0])
      tilt = Math.min(1.5, Math.max(-1.5, tilt + 0.013 * (e.clientY - hand[1])))
      hand = [e.clientX, e.clientY]
      lastDraw = 0
    }
  }
  canvas.onpointerup = (e) => {
    'bay' === mode && workshop.pointerUp(e)
    hand = null
  }
  canvas.onlostpointercapture = canvas.onpointercancel = (e) => {
    'bay' === mode && workshop.pointerUp(e, !0)
    hand = null
  }
  canvas.onwheel = (e) => {
    e.preventDefault()
    magnify(Math.exp(-0.001 * e.deltaY))
  }
  let nextPaint = 0,
    dirty = !0
  function present(now) {
    renderer.render(scene, cam)
    lastDraw = now
    dirty = !1
    nextPaint = 0
  }
  return {
    select: function select(m, num) {
      if (veh) {
        workshop.detach()
        veh.root.traverse((o) => {
          o.material?.isShaderMaterial && o.material.dispose()
        })
        cut(!1)
        plumes.removeFromParent()
        clear(veh.root)
        for (let m of cutMaterials) {
          m[2].dispose()
        }
        cutMaterials = []
      }
      veh = rocket(m, num)
      site && clear(site.tower)
      site = scenery(veh.id, num)
      ground.add(site.tower)
      uniforms.coast.value = +site.coastal
      uniforms.dark.value = +site.dark
      for (let sprite of plumes.children) {
        sprite.material.color.setHex(
          veh.star ? 0x749fff : 'cz5b' === veh.id || 'cz5' === veh.id ? 0xffbd82 : 0xff8839,
        )
      }
      const cache = new Map()
      veh.root.traverse((o) => {
        if (o.isMesh) {
          if (!cache.has(o.material)) {
            let mat = o.material.clone()
            mat.onBeforeCompile = o.material.onBeforeCompile
            mat.clippingPlanes = [planeCut]
            mat.clipShadows = !0
            mat.side = T.DoubleSide
            cache.set(o.material, mat)
          }
          cutMaterials.push([o, o.material, cache.get(o.material)])
        }
      })
      plan = schedule(veh)
      jets = nozzles(veh, field)
      workshop.attach(veh)
      veh.root.add(plumes)
      scene.add(veh.root)
      show('rocket')
    },
    show,
    draw: function draw(game, delta, now, force = !1, frozen = !1) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight
      if (!h || !w) {
        return
      }
      if (w !== width || h !== height) {
        hand = null
        workshop.resize?.()
        width = w
        height = h
        dirty = !0
        cam.aspect = w / h
        cam.updateProjectionMatrix()
        uniforms.ratio.value = w / h
      }
      'bay' === mode && workshop.draw(cam, delta, zoom)
      pass >= 0 && !tracking && !frozen && (pass += delta)
      force && (dirty = !0)
      if (!dirty && lastDraw) {
        if (frozen) {
          return
        }
        const moving = 'bay' === mode || (game && !game.film.finished) || pass >= 0 || hand
        if (!moving && now - lastDraw < (obj ? 32 : 95)) {
          return
        }
      }
      if (dirty) {
        const scale = Math.min(devicePixelRatio, 1.75, Math.sqrt(1700000 / (w * h)))
        renderer.getPixelRatio() !== scale && renderer.setPixelRatio(scale)
        ;(canvas.width === Math.floor(w * scale) && canvas.height === Math.floor(h * scale)) ||
          renderer.setSize(w, h, !1)
      }
      let night = site.dark && 'rocket' === mode ? 1 - smooth((game?.film?.time || 0) / 4.2) : 0
      sun.intensity = 3.65 - 2.52 * night
      sun.color.setHex(night > 0.54 ? 0xafd0ff : 0xffefd5)
      rim.intensity = 2.5 - 0.79 * night
      hemi.intensity = 1.04 - 0.73 * night
      scene.environmentIntensity = 0.79 - 0.57 * night
      if ('bay' === mode) {
        jets(null)
        mist.visible = ground.visible = cloud.visible = plumes.visible = !1
        fire.intensity = 0
        veh.root.visible = !0
        uniforms.inspect.value = 1
        workshop.expose(renderer, cam)
        present(now)
        return
      }
      frozen || (t = now / 1000)
      let flying = !!game?.film && !obj && (!game.done || game.ok || game.t > 0)
      let shot = flying ? pose(veh, game.film, cam.aspect, rot - 0.42) : null,
        alt = shot?.alt || 0
      jets(flying ? game : null, shot, t, alt)
      workshop.displayFlight(game?.film)
      flying && 2 === game.stage && Math.max(0, game.t - game.split)
      const { lower, upper, root, pods, sep, radial } = veh
      uniforms.climb.value = flying ? game.film.elapsed : 0
      mist.visible = uniforms.climb.value > 33 && uniforms.climb.value < 63
      let rise = flying ? game.film.elapsed / 18 : 0
      ground.visible = !obj && rise < 3.2
      ground.position.y = -rise * rise * (3.7 + 0.99 * rise)
      site.arms.position.x = 5.45 * -smooth(((flying ? game.film.time : -2) + 0.82) / 1.09)
      root.visible = !obj
      plumes.visible =
        flying &&
        (!game.done || game.ok) &&
        !game.wait &&
        game.film.time > -0.84 &&
        (!plan.at.release || game.film.time < plan.at.release - 0.34) &&
        !shot.external &&
        !(plan.at.restart && game.film.time > plan.at.restart - 0.7 && game.film.time < plan.at.restart)
      uniforms.elapsed.value = t
      uniforms.inspect.value = 'part' === mode ? 1 : 0
      uniforms.heightF.value = 'payload' === mode ? 1 : alt
      let span,
        target = 16,
        offset = 0,
        pitch = -0.092
      if (obj) {
        let v = obj.userData.span
        span =
          (Math.max(v.y, Math.max(v.x, v.z) / cam.aspect) * (1.37 + 0.36 * (1 - smooth((t - appeared) / 0.32)))) /
          zoom
        target = 0
        pitch = 0.015
        obj.rotation.y = rot + 0.16 * Math.sin(0.52 * t)
        obj.rotation.x = tilt
        obj.rotation.z = 'payload' === mode ? -0.28 : 0
      } else {
        if (flying) {
          target = shot.target
          offset = shot.offset
          span = shot.span / zoom
          pitch = shot.pitch
          veh.shuttle && shot.external && (span *= 0.84)
          let shake = (1 - smooth(rise / 2.2)) * smooth((game.film.time + 0.88) / 0.64) * 0.047
          offset += shake * Math.cos(89.2 * t)
          target += shake * Math.sin(123.3 * t)
        } else {
          root.rotation.order = 'ZYX'
          root.rotation.y = rot
          root.rotation.z = 0
          target = cam.aspect > 1.05 ? 14.12 : 15.12
          pitch = Math.min(0.57, Math.max(-0.58, tilt - 0.092))
          span = Math.max(42, 19 / cam.aspect) / zoom
        }
        let plumeBase = shot?.thrustBase || 0
        shot?.flipped && (plumeBase = sep)
        fire.color.setHex(veh.star ? 0x93c6ff : 0xff9744)
        fire.intensity = plumes.visible
          ? (264 + 32 * Math.sin(61 * t)) * smooth(2.11 * (game.film.time + 0.84))
          : 0
        fire.position.set(
          -plumeBase * Math.sin(root.rotation.z),
          plumeBase * Math.cos(root.rotation.z) - 0.52,
          1.7,
        )
        plumes.visible &&
          plumes.children.forEach((o, i) => {
            let a = (i / 18 + 3 * t) % 1,
              w = (1 - 0.74 * a) * (2 === game.stage ? 3.6 : 5.1)
            o.position.set(
              0.22 * Math.sin(51 * i + 17 * t),
              plumeBase - 7 * a - 0.72,
              'shuttle' === veh.id ? 4.1 : 0.35,
            )
            o.scale.set(w, w * (2.44 + 0.28 * Math.sin(41 * t)), 1)
            o.material.opacity = 0.061 * (1 - a * a) * clamp(1.86 * (game.film.time + 0.84)) * (1 - 0.62 * alt)
          })
      }
      obj && (fire.intensity = 0)
      exhaust.update(
        flying && !game.done ? (game.film.time < 0 ? game.film.time : rise) : -3,
        site.dark,
        veh.star,
        ground.position.y,
      )
      obj &&
        'payload' === mode &&
        (span *= tracking
          ? zoom
          : 1 + (pass >= 0 ? 0.23 * smooth((pass - 0.6) / 2.9) * smooth((12.2 - pass) / 2.9) : 0))
      passCamera(span)
      gaze.set(Math.sin(rot - 0.42), tilt)
      let distance = span / (2 * Math.tan((cam.fov * Math.PI) / 360))
      cam.position.set(offset, target + distance * Math.sin(pitch), distance * Math.cos(pitch))
      cam.lookAt(offset, target, 0)
      present(now)
    },
    orbit: function orbit(automatic) {
      passLabel = caption.textContent
      pass = automatic ? 0 : -1
      tracker.textContent = '追踪天宫'
      tracker.classList.remove('on')
    },
    track: function track() {
      if ('payload' === mode) {
        tracking = !tracking
        pass = -1
        reset()
        if (!tracking && obj) {
          rot = obj.userData.rot
          tilt = obj.userData.tilt
        }
        tracker.textContent = tracking ? '返回载荷' : '追踪天宫'
        tracker.classList.toggle('on', tracking)
        stage.classList.toggle('observing', tracking)
        stage.classList.remove('passing')
        caption.textContent = tracking ? '天宫 · 神舟十六号绕飞视角　/　拖动旋转' : passLabel
        lastDraw = 0
      }
    },
    magnify,
    reset,
    section: function section() {
      xray = !xray
      cut(xray, !0)
      lastDraw = 0
      return xray
    },
    workshop,
    upgradeStarmap: function upgradeStarmap(img) {
      if (img) {
        // Release the old GPU allocation before changing texture dimensions.
        atlas.dispose()
        atlas.image = img
        atlas.needsUpdate = !0
        lastDraw = 0
      }
    },
    atlas: earth.image,
    get plan() {
      return plan
    },
  }
}
