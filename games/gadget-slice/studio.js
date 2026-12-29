import * as T from './three.mjs'

import { assemble, setOpen } from './slice.mjs'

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
  const library = new Map(),
    live = new Map()
  function free(root) {
    root.traverse((o) => {
      o.geometry && o.geometry.dispose()
    })
  }
  function entry(id) {
    if (library.size >= 9 && !library.has(id)) {
      for (const [old, cached] of library) {
        if (0 !== old && ![...live.keys()].some((o) => o.id === old)) {
          free(cached.body.root)
          for (const { g } of cached.parts) {
            g.dispose()
          }
          library.delete(old)
          break
        }
      }
    }
    if (!library.has(id)) {
      let parts = product(id),
        body = assemble(parts, 0, 0, !1, !0)
      library.set(id, {
        parts,
        body,
      })
    }
    return library.get(id)
  }
  function buildItem(obj) {
    const { body, parts } = entry(obj.id)
    const mount = new T.Group(),
      intact = body.root.clone()
    mount.add(intact)
    scene.add(mount)
    const item = {
      mount,
      intact,
      parts,
    }
    live.set(obj, item)
    return item
  }
  function draw(items, w, h, room = 0) {
    for (const [obj, item] of live) {
      if (!items.includes(obj)) {
        scene.remove(item.mount)
        item.cut && free(item.cut.root)
        item.sub && free(item.sub.root)
        live.delete(obj)
      }
    }
    scene.children[0].color.setHex([0xfff7eb, 0xffd6ac, 0xc0d7ff][room])
    scene.children[1].color.setHex([0xffdfb9, 0xb4dfff, 0xffaf68][room])
    renderer.toneMappingExposure = 2 === room ? 1.01 : 1.17
    for (const obj of items) {
      const item = live.get(obj) || buildItem(obj),
        { mount, intact, parts } = item
      const unit = obj.span / catalog[obj.id].size
      mount.scale.setScalar(unit)
      mount.position.set(obj.x - w / 2, h / 2 - obj.y, 0)
      mount.rotation.set(obj.pitch || 0, obj.yaw || 0, obj.roll || 0, 'ZXY')
      if (obj.cut && !item.cut) {
        let a = obj.angle - obj.roll,
          dx = Math.cos(a),
          dy = Math.sin(a)
        const nx = -dy * Math.cos(obj.yaw || 0) + dx * Math.sin(obj.pitch || 0) * Math.sin(obj.yaw || 0)
        const ny = dx * Math.cos(obj.pitch || 0)
        a = Math.atan2(-nx, ny)
        item.cut = assemble(
          parts,
          a,
          (obj.offset || 0) / Math.max(0.96, Math.hypot(nx, ny)),
          !!obj.hero && 0 === obj.id,
        )
        mount.add(item.cut.root)
        intact.visible = !1
      }
      if (item.cut) {
        const u = 1 - (1 - Math.min(1, obj.age / 0.21)) ** 3
        setOpen(item.cut, u, 0)
        if (null != obj.burst) {
          const side = item.cut.sides[0]
          if (!item.sub) {
            const chips = side.children.map((o) => ({
              m: o.material,
              cut: o.material,
              g: o.geometry,
              label: o.name,
            }))
            const cross = obj.cross - obj.roll
            const point = item.cut.north.clone().multiplyScalar((obj.offset || 0) + 0.28)
            item.sub = assemble(chips, cross, point.y * Math.cos(cross) - point.x * Math.sin(cross))
            side.visible = !1
            mount.add(item.sub.root)
            item.sub.root.position.copy(side.position)
            item.sub.root.quaternion.copy(side.quaternion)
          }
          let v = Math.min(1, obj.burst / 0.44)
          setOpen(item.sub, Math.sqrt(v), v)
          item.cut.sides[1].position.addScaledVector(item.cut.north, 0.49 * -v)
          item.cut.sides[1].rotateX(0.91 * -v)
        }
      }
    }
    renderer.render(scene, camera)
  }
  return {
    size: function size(w, h, dpr) {
      renderer.setPixelRatio(dpr)
      renderer.setSize(w, h, !1)
      Object.assign(camera, {
        left: -w / 2,
        right: w / 2,
        top: h / 2,
        bottom: -h / 2,
        near: 0.1,
        far: 11000,
      })
      camera.position.z = 5200
      camera.updateProjectionMatrix()
    },
    draw,
    prepare: entry,
    dispose() {
      draw([], 1, 1)
      for (let { body, parts } of library.values()) {
        free(body.root)
        for (let { g } of parts) {
          g.dispose()
        }
      }
      renderer.dispose()
    },
  }
}
