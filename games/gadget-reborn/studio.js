import * as T from './three.mjs'

import { catalog } from './catalog.js'

import { M, product } from './product.mjs'

export function studio(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: !0,
    antialias: !0,
    preserveDrawingBuffer: !1,
    powerPreference: 'high-performance',
  })
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.19
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 60)
  camera.position.z = 9
  const env = new T.Scene()
  env.background = new T.Color(0.23, 0.21, 0.194)
  function card(x, y, z, w, h, b, color = 16774895, a = 0) {
    let obj = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        color: new T.Color(color).multiplyScalar(b),
        side: T.DoubleSide,
      }),
    )
    obj.position.set(x, y, z)
    obj.lookAt(0, 0, 0)
    obj.rotateZ(a)
    env.add(obj)
    return obj
  }
  card(-3.3, 2, 4, 4, 5, 0.07)
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      card(1.06 * i - 4.65, 0.9 + 1.22 * j, 3.7 + 0.84 * i, 1.17, 1.12, 5.6, 0xfffaff)
    }
  }
  card(2, 5, 1, 6, 0.6, 6.6)
  card(4, 2, 3, 1.1, 4, 2)
  card(3, -3, 4, 3, 1, 0.6)
  card(-2, -4, -1, 2, 3, 2)
  card(1, 1, -4, 6, 4, 2)
  card(1, -0.9, 4, 2, 2, 0.07)
  card(-1.7, 1.9, 5, 3, 0.4, 2.1, 0xe5edff, -0.15)
  const pm = new T.PMREMGenerator(renderer)
  scene.environment = pm.fromScene(env, 0.01, 0.1, 30, {
    size: 256,
  }).texture
  pm.dispose()
  scene.environmentIntensity = 0.88
  function light(color, p, x, y, z) {
    const l = new T.DirectionalLight(color, p)
    l.position.set(x, y, z)
    scene.add(l)
  }
  light(0xfff7eb, 2.1, -3, 4, 5)
  light(0xffdfb9, 2.6, 2, 4, -3)
  light(0xffcc9f, 0.6, 4, -3, 1)
  renderer.shadowMap.enabled = !1
  renderer.shadowMap.type = T.PCFSoftShadowMap
  for (let [name, m] of Object.entries(M)) {
    const apple = 'glass' === name,
      china = 'shell' === name || 'red' === name || 'rim' === name,
      steel = 'steel' === name || 'bright' === name
    const inner = [
      'navy',
      'steel',
      'warm',
      'bright',
      'black',
      'shadow',
      'chip',
      'deep',
      'seal',
      'copper',
      'pad',
      'bone',
      'varnish',
      'trace',
      'cutmetal',
    ].includes(name)
    m.customProgramCacheKey = () => name
    m.onBeforeCompile = (s) => {
      s.vertexShader =
        'varying vec3 vgPos;varying vec3 vgNorm;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvgPos=position;vgNorm=normal;',
        )
      let fx =
        '\n vec3 rfx=reflect(vec3(0.,0.,-1.), normal);\n vec2 uvw=vec2(atan(rfx.x,rfx.z),asin(clamp(rfx.y,-1.,1.)));\n vec2 grid=vec2((uvw.x+1.03)*3.15,(uvw.y-.11)*4.65);\n vec2 pane=abs(fract(grid)-.5);\n float uMask=(1.-smoothstep(.31,.46,pane.x))*(1.-smoothstep(.34,.47,pane.y))*step(.0,grid.x)*step(.0,grid.y)*step(grid.x,2.)*step(grid.y,3.);\n float fill=exp(-pow(abs(uvw.y-.73)*24.,2.0))*smoothstep(.0,.6,uvw.x)*(1.-smoothstep(.8,1.35,uvw.x));\n float vd=length(vgPos.xy-vec2(-.029,.048));\n '
      apple &&
        (fx +=
          '\n outgoingLight*=.64;\n outgoingLight+=vec3(.75,.835,1.)*(uMask*.76+fill*.7);\n outgoingLight+=vec3(.038,.035,.04)*(1.-smoothstep(.014,.021,abs(vd-.596)));\n outgoingLight+=vec3(.09,.078,.065)*exp(-pow(abs(vd-.70)*54.,2.));\n outgoingLight+=vec3(.064,.067,.09)*smoothstep(.61,.66,uvw.x)*(1.-smoothstep(1.03,1.08,uvw.x))*smoothstep(.0,.8,uvw.y);\n ')
      china &&
        (fx +=
          '\n outgoingLight+=vec3(1.,.92,.86)*(uMask*1.92+fill*.81);\n outgoingLight*=1.01+.13*vgPos.y+.15*max(-vgPos.x,0.);\n ')
      'shell' === name &&
        (fx +=
          '\n if (vgPos.z>.5) outgoingLight*=1.-.27*exp(-abs(vd-.816)*52.)-.35*exp(-abs(distance(vgPos.xy,vec2(.693,.879))-.17)*49.);\n ')
      inner && (fx += '\n outgoingLight*= .55+.57*smoothstep(-.23,.53,vgPos.z);\n ')
      'shell' === name &&
        (fx +=
          '\n float largePane=(1.-smoothstep(.33,.46,abs(fract((uvw.x+1.74)*2.18)-.5)))*(1.-smoothstep(.33,.44,abs(fract((uvw.y+.055)*2.84)-.5)));\n outgoingLight+=vec3(2.,1.84,1.75)*largePane*smoothstep(.18,.32,uvw.y)*smoothstep(-1.93,-1.6,uvw.x)*(1.-smoothstep(-.1,.0,uvw.x));\n outgoingLight+=vec3(.37,.22,.13)*smoothstep(.8,1.12,abs(vgPos.y));\n ')
      'red' === name &&
        (fx +=
          '\n outgoingLight*=.73+smoothstep(.71,.94,normal.z)*.26;\n outgoingLight+=vec3(.017,.008,.007)*smoothstep(.5,1.,normal.z);\n ')
      'steel' === name &&
        (fx +=
          '\n float glint=pow(abs(sin(atan(vgPos.y-.048,vgPos.x+.029)*3.+vgPos.z*.9)),7.);\n outgoingLight+=vec3(.56,.5,.47)*glint*max(dot(normal,vec3(.2,.2,.8)),.08);\n ')
      ;('black' !== name && 'shadow' !== name) || (fx += 'outgoingLight*=.34;')
      'copper' === name &&
        (fx += '\n outgoingLight*=1.38;\n outgoingLight+=vec3(.42,.123,.023)*pow(max(normal.z,.0),4.);\n ')
      'shell' === name &&
        (fx +=
          '\n outgoingLight+=vec3(.45,.30,.22)*smoothstep(.71,.99,abs(normal.x))*max(0.,-normal.x);\n outgoingLight+=vec3(1.,.91,.86)*smoothstep(.4,.64,normal.x)*smoothstep(.6,.93,normal.z)*.69;\n ')
      steel &&
        (fx +=
          '\n float brush=fract(sin(dot(floor(vgPos.zy*vec2(2300.,2.)),vec2(12.98,78.2)))*437.5);\n outgoingLight*=.94+brush*.2;\n outgoingLight+=vec3(1.,.96,.93)*pow(abs(rfx.y*.84+rfx.x*.47),16.)*.64;\n ')
      steel &&
        (fx +=
          '\n if(vd>.505&&vd<.524&&vgPos.z>-.57&&vgPos.z<.486){\n float v=abs(dot(vec3(normalize(vgPos.xy-vec2(-.029,.048)),0.),vgNorm));\n outgoingLight=mix(vec3(.006,.004,.005),outgoingLight,smoothstep(.58,.98,v));}\n ')
      s.fragmentShader =
        'varying vec3 vgPos;varying vec3 vgNorm;\n' +
        s.fragmentShader.replace('#include <opaque_fragment>', fx + '\n#include <opaque_fragment>')
    }
  }
  M.glass.transparent = !0
  M.glass.opacity = 0.946
  let rig, model, dimension
  renderer.toneMappingExposure = 1.17
  return function render(id, n, t, yaw, photo, calm = !1) {
    if (!rig || id !== model) {
      if (rig) {
        scene.remove(rig.root)
        rig.free()
      }
      model = id
      rig = workshop(id, photo)
      scene.add(rig.root)
    }
    if (n !== dimension) {
      dimension = n
      renderer.setSize(n, n, !1)
      camera.zoom = 0.65
      camera.updateProjectionMatrix()
    }
    rig.root.scale.setScalar(2.6 / catalog[id].size)
    rig.root.rotation.set(0.17, yaw, 0)
    rig.pose(calm ? 1 : t)
    renderer.render(scene, camera)
    return canvas
  }
}

function workshop(id, photo) {
  const root = new T.Group(),
    ticks = [],
    materials = new Set(),
    meshes = product(id).map(({ g, m }) => {
      const o = new T.Mesh(g, m)
      root.add(o)
      return o
    })
  const clamp = (t) => Math.max(0, Math.min(1, t)),
    ease = (t) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(t)),
    pulse = (t) => Math.sin(Math.PI * clamp(t))
  function range(a, b, x = 0, y = 0, z = 0) {
    const g = new T.Group()
    root.add(g)
    g.position.set(x, y, z)
    for (const o of meshes.slice(a, b + 1)) {
      g.add(o)
      o.position.set(-x, -y, -z)
    }
    return g
  }
  function solid(g, col, x, y, z) {
    const m = new T.MeshStandardMaterial({
      color: col,
      roughness: 0.39,
    })
    materials.add(m)
    const o = new T.Mesh(g, m)
    root.add(o)
    o.position.set(x, y, z)
    return o
  }
  function flat(x, y, z, w, h, paint, alpha = !1) {
    let c = document.createElement('canvas')
    c.width = 512
    c.height = 512
    let p = c.getContext('2d')
    paint(p)
    const u = new T.CanvasTexture(c)
    u.colorSpace = T.SRGBColorSpace
    let m = new T.MeshBasicMaterial({
      map: u,
      transparent: alpha,
      toneMapped: !1,
      side: T.DoubleSide,
    })
    materials.add(m)
    let o = new T.Mesh(new T.PlaneGeometry(w, h, 1, 16), m)
    o.position.set(x, y, z)
    root.add(o)
    return o
  }
  function pop(icon, x, y, z, col) {
    return flat(
      x,
      y,
      z,
      0.45,
      0.45,
      (c) => {
        c.fillStyle = '#' + col.toString(16).padStart(6, '0')
        c.textAlign = 'center'
        c.font = 'bold 406px Arial'
        c.fillText(icon, 256, 400)
      },
      !0,
    )
  }
  function blink(a, time) {
    ticks.push((t) => (meshes[a].visible = t > time))
  }
  function push(i, time) {
    ticks.push((t) => (meshes[i].position.z = -0.072 * pulse(5 * (t - time))))
  }
  if (18 === id) {
    for (let i = 65; i < 68; i++) {
      let g = meshes[i].geometry,
        full = g.index.count
      ticks.push((t) => g.setDrawRange(0, 3 * Math.floor((full * ease(2.9 * (t - 0.115 * (i - 65)))) / 3)))
    }
    for (let i of [68, 69]) {
      ticks.push((t) => {
        meshes[i].visible = t > 0.4
        meshes[i].rotation.z =
          (68 === i ? 0.68 : 2.18) * (1 - ease(2.1 * (t - 0.4))) - (69 === i && t > 0.92 ? 0.105 : 0)
      })
    }
  } else if (0 === id) {
    const drum = range(61, 77, -0.029, 0.048),
      window = meshes[51]
    window.material = M.glass.clone()
    window.material.opacity = 0.19
    window.material.depthWrite = !1
    materials.add(window.material)
    ticks.push((t) => (drum.rotation.z = 5.6 * ease(1.54 * t) - 2 * ease(3.5 * (t - 0.7))))
    for (let i = 0; i < 2; i++) {
      const sock = new T.Group()
      root.add(sock)
      for (let [x, y, w, h, col] of [
        [0, 0, 0.125, 0.181, i ? 0xffa526 : 0x2cbaa8],
        [0.076, -0.108, 0.153, 0.092, i ? 0xffba34 : 0x3ccbbb],
        [0, 0.097, 0.132, 0.032, 0xfff7df],
      ]) {
        let piece = solid(new T.SphereGeometry(1, 24, 16), col, x, y, 0)
        piece.scale.set(w, h, 0.09)
        sock.add(piece)
      }
      ticks.push((t) => {
        let a = clamp(1.19 * (t - 0.12 * i)),
          u = ease(2.25 * a),
          fall = clamp(3.7 * (a - 0.43)),
          v = ease(3.7 * (a - 0.72))
        sock.position.set(
          (i ? -0.2 : 0.19) * (1 - u) + 0.41 * Math.sin(2.3 * u) - 0.56 * fall + v * (i ? 0.49 : -0.17),
          0.584 * u - 0.278 - 0.625 * fall ** 2 + 0.104 * Math.sin(Math.PI * v),
          0.39 + 0.109 * i,
        )
        sock.rotation.z = i + 2.3 * u + 2.7 * fall - 1.9 * v
      })
    }
    for (let j = 0; j < 32; j++) {
      let x = 0.091 * ((j % 11) - 5),
        o = solid(
          new T.SphereGeometry(0.043 + (j % 3) * 0.026, 12, 9),
          j % 2 ? 0xf6ffff : 0x96dfed,
          x,
          0,
          0.532 + 0.002 * j,
        )
      ticks.push(
        (t) =>
          (o.position.y =
            x * x * 0.81 - 0.51 + 0.041 * Math.sin(4 * j + 17 * t) + 0.12 * pulse(4 * (t - 0.59)) * (j % 4)),
      )
    }
  } else if (29 === id || 1 === id) {
    const camera = 1 === id
    const card = flat(0, 0, 1, 1.4, 1.11, (p) => {
      p.fillStyle = '#fff9ed'
      p.fillRect(0, 0, 512, 512)
      p.fillStyle = '#f6cb91'
      p.fillRect(18, 18, 476, 421)
      p.drawImage(photo, 80, 10, 352, 432)
    })
    if (camera) {
      let glass = range(84, 96),
        lamp = flat(
          0.89,
          0.426,
          0.53,
          1.19,
          1.19,
          (p) => {
            let g = p.createRadialGradient(256, 256, 0, 256, 256, 252)
            g.addColorStop(0, '#fff')
            g.addColorStop(0.2, '#ffffef')
            g.addColorStop(1, '#fef9d300')
            p.fillStyle = g
            p.fillRect(0, 0, 512, 512)
            p.translate(256, 256)
            p.fillStyle = 'white'
            for (let i = 0; i < 4; i++) {
              p.rotate(Math.PI / 4)
              p.fillRect(-251, -4, 502, 8)
            }
          },
          !0,
        )
      ticks.push((t) => {
        glass.position.z = 0.14 * pulse(1.6 * t)
        meshes[97].position.y = -0.075 * pulse(4 * (t - 0.19))
        lamp.material.opacity = pulse(7 * (t - 0.27))
        lamp.visible = lamp.material.opacity > 0.03
        card.position.set(0.68, -0.531, 1.024)
        card.rotation.z = -0.137
        card.scale.setScalar(0.67 * ease(3.3 * (t - 0.54)))
        card.visible = t > 0.54
      })
    } else {
      range(60, 62).visible = !1
      const g = card.geometry,
        v = g.attributes.position,
        uv = g.attributes.uv
      ticks.push((t) => {
        let progress =
          0.04 + 0.26 * ease(5 * (t - 0.08)) + 0.32 * ease(5 * (t - 0.324)) + 0.38 * ease(4.3 * (t - 0.581))
        meshes[0].position.y = -0.348 * progress
        for (let i = 0; i < v.count; i++) {
          let d = Math.floor(i / 2) / 16,
            f = progress * d
          v.setY(i, -0.305 - 1.023 * f)
          v.setZ(i, 0.416 * f - 0.261 - 0.117 * f * f + 0.095 * pulse(5.3 * (t - 0.81)) * f)
          uv.setY(i, progress - f)
        }
        uv.needsUpdate = v.needsUpdate = !0
        g.computeBoundingSphere()
        root.position.y = 0.178
      })
    }
  } else if (17 === id) {
    let blades = range(41, 46, 0, 0.245)
    ticks.push((t) => (blades.rotation.z = -17 * t * t))
    for (let i = 0; i < 3; i++) {
      let s = pop('~', 0, 0, 0.426, 0xffffff)
      ticks.push((t) => {
        let a = (2 * t + 0.26 * i) % 1
        s.position.set(0.32 + 0.91 * a, 0.63 - 0.34 * i + 0.087 * Math.sin(6 * a), 0.44)
        s.scale.setScalar(pulse(a) * ease(3 * t) * (1 - ease(5.6 * (t - 0.82))))
      })
    }
  } else if (5 === id) {
    for (let i of [0, 1]) {
      let d = i ? 1 : -1,
        ear = range(i ? 51 : 6, i ? 93 : 48, 0.8 * d, -0.6),
        note = pop('♪', 0, 0, 0.49, i ? 0xb52537 : 0x176568)
      ticks.push((t) => {
        let a = 1.45 * (t - 0.23 * i)
        ear.scale.setScalar(1 + 0.17 * pulse(2.3 * a))
        note.position.set(d * (0.65 - 0.65 * a), 0.86 * a - 0.34, 0.49)
        note.scale.setScalar(1.4 * pulse(a))
      })
    }
  } else if (13 === id) {
    for (let i = 87; i < 186; i++) {
      'Phosphor' === meshes[i].material.name && blink(i, 0.12 + (i % 9) * 0.032)
    }
    for (let i = 0; i < 5; i++) {
      push(187 + i, 0.25 + 0.105 * i)
    }
    ticks.push((t) => root.scale.multiplyScalar(1 + 0.05 * pulse(3 * t) + 0.045 * pulse(3 * (t - 0.52))))
  } else if (3 === id) {
    for (let i = 0; i < 2; i++) {
      let a = range(86 + 40 * i, 87 + 40 * i)
      ticks.push((t) => {
        let u = 6.28 * ease(2.5 * (t - 0.18 * i))
        a.position.set(0.102 * Math.sin(u), 0.062 * (1 - Math.cos(u)), 0)
      })
    }
    for (let j = 0; j < 4; j++) {
      push(131 + 2 * j, 0.48 + 0.102 * j)
    }
  } else if (22 === id) {
    for (let i = 0; i < 2; i++) {
      let reel = range(70 + 8 * i, 76 + 8 * i, i ? 0.345 : -0.345, 0.21)
      ticks.push((t) => (reel.rotation.z = -t * (i ? 7 : 10)))
    }
    push(88, 0.02)
    let n = pop('♫', 0, 0, 0.64, 0xfff2bf)
    ticks.push((t) => {
      n.position.set(0.488, 0.54 + 0.33 * t, 0.64)
      n.scale.setScalar(pulse(t))
    })
  } else if (9 === id || 8 === id) {
    let offset = 9 === id ? 52 : 67
    if (9 === id) {
      let lid = range(0, 55, 0, -0.375, -0.16)
      ticks.push((t) => (lid.rotation.x = 1.93 * (1 - ease(1.77 * t))))
    }
    for (let i = 0; i < 4; i++) {
      let o = meshes[offset + i]
      ticks.push((t) => {
        let s = ease(4 * (t - (9 === id ? 0.425 : 0.04) - 0.11 * i))
        o.visible = s > 0.01
        o.scale.x = o.scale.y = s
      })
    }
  } else if (12 === id) {
    range(68, 71).visible = !1
    let face = flat(
      0,
      0,
      0.46,
      0.33,
      0.33,
      (c) => {
        c.fillStyle = '#ffce58'
        c.fillRect(25, 25, 462, 462)
        c.fillStyle = '#452340'
        for (let x of [129, 337]) {
          c.fillRect(x, 136, 49, 101)
        }
        c.fillRect(173, 328, 166, 42)
      },
      !0,
    )
    solid(new T.BoxGeometry(0.156, 0.15, 0.05), 0xde4b3e, 0, -0.223, 0.426)
    ticks.push((t) => {
      face.position.set(0.94 * ease(1.27 * t) - 0.47, 0.443 * pulse(1.64 * (t - 0.085)) - 0.157, 0.46)
    })
    push(80, 0.05)
  } else if (24 === id) {
    for (let i = 63; i <= 71; i++) {
      ticks.push((t) => {
        meshes[i].position.y = 0.045 * Math.sin(12 * t)
      })
    }
    let star = pop('★', 0.392, -0.537, 0.577, 0xffdf54),
      pointer = pop('➤', 0, 0, 0.589, 0xffffff)
    ticks.push((t) => {
      let a = ease(1.55 * t)
      pointer.position.set(0.835 * a - 0.58, 0.26 * Math.sin(2.71 * a) - 0.74, 0.589)
      star.scale.setScalar(0.5 + 0.78 * ease(5 * (t - 0.59)))
      pointer.visible = t < 0.83
      meshes[51].position.z = -0.064 * pulse(4 * (t - 0.64))
    })
  }
  return {
    root,
    pose(t) {
      ticks.forEach((f) => f(t))
    },
    free() {
      root.traverse((o) => o.geometry?.dispose())
      for (let m of materials) {
        m.map?.dispose()
        m.dispose()
      }
    },
  }
}
