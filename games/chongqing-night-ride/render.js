import { streetLight, illuminate } from './lighting.js'

import * as T from './three.module.min.js'

import { center, height, width, stairs, world } from './course.js'

const fog =
  '\nfloat dist=length(wp-cameraPosition);\nfloat fog=1.-exp(-.00285*dist-.000043*dist*dist)*(1.-smoothstep(86.,134.,dist));\ngl_FragColor=vec4(mix(rgb,vec3(.083,.163,.238),fog),1.);'

const head = `\nvarying vec2 tc;\nvarying vec3 p,c,wp;\nuniform sampler2D tex,norm,hill;\n ${illuminate}\n`

const rock =
  head +
  `\nvoid main(){\n vec2 uv=wp.xz*.33;\n vec3 n=texture2D(norm,uv).xyz*2.-1.;\n vec3 stone=texture2D(tex,uv).rgb;\n float vein=texture2D(tex,uv*.37).g;\n float wet=1.-smoothstep(.27,.53,vein);\n vec2 cell=fract(vec2(tc.x*1.08+floor(tc.y)*.5,tc.y));\n float edge=min(cell.x,1.-cell.x);\n float f=min(edge,min(cell.y,1.-cell.y)*.56);\n float seam=smoothstep(.001,.013,f+abs(n.y)*.01);\n vec3 eye=normalize(cameraPosition-wp);\n float v=length(wp-cameraPosition);\n float across=abs(tc.x);\n float rough=.10+.19*(1.-wet);\n vec2 noise=n.xy*rough;\n vec3 r=reflect(-eye,normalize(vec3(noise.x,1.,noise.y)));\n float glint=clamp(.26+.7*wet+n.x*.3,.05,1.);\n vec3 rgb=(stone*.4+.04)*vec3(.43,.55,.72)*c.b;\n float light=exp(-.16*abs(tc.x))*(1.-smoothstep(2.,13.,v));\n rgb+=stone*light*.24;\n rgb+=vec3(.081,.14,.18)*glint*(.7+n.y);\n // Local signs, lanterns and coping reflected in the rough stone.\n for(int i=0;i<2;i++){\n  float side=i==0?-1.:1.;\n  float x=c.r*side-tc.x;\n  float off=i==0?0.:5.;\n  float z=mod(-p.z+off,12.);\n  float id=floor((-p.z+off)/12.);\n  vec3 glow=mod(id+off,3.)<1.?vec3(.03,.65,.97):vec3(1.,.145,.045);\n  if(mod(id+off,4.)<1.)glow=vec3(1.,.51,.153);\n  float a=abs(x)+.04;\n  float led=exp(-a*3.7);\n  rgb+=vec3(1.,.405,.092)*led*(.55+n.x);\n  float spec=abs(x-2.65*r.x/max(.09,r.y)+n.y*.9);\n  float shine=exp(-spec*2.75)*glint*.55;\n  float pool=smoothstep(0.,2.8,min(z,12.-z));\n  rgb+=glow*(.055+glint*.4)*exp(-a*.55)*pool;\n  rgb+=glow*shine*pool*(1.+n.y);\n }\n float band=abs(tc.x+.58*sin(p.z*.48));\n float tracks=1.-smoothstep(.0,.43,abs(band-.57));\n float rain=smoothstep(.31,.59,texture2D(tex,p.xz*vec2(.35,.12)).r);\n vec2 reflected=vec2(.66+r.x*.36+n.x*.056,clamp(.47+r.y*.23+n.y*.13,.1,.9));\n vec3 river=texture2D(hill,reflected).rgb;\n vec3 local=ambientAt(p+vec3(0.,.26,0.));\n rgb*=.83;\n rgb+=local*(.45+glint*.33);\n rgb+=ambientAt(p+vec3(0.,.6,0.)+r*2.45)*wet*.51;\n rgb+=river*(wet*.17+tracks*.17)*rain;\n rgb*=.52+.48*seam;\n rgb+=.066*max(0.,n.y);\n rgb+=vec3(.23,.22,.19)*exp(-cell.y*42.)*c.g;\n rgb*=mix(.37,1.,smoothstep(.0,.74,c.r-across));\n rgb*=.77+.23*smoothstep(.09,.28,abs(fract((p.z+.4*tc.x)/1.5)-.5)+.32*(c.r-across));\n rgb+=vec3(.26,.208,.17)*exp(-.52*(tc.x*tc.x+pow(abs(v-5.)*.35,2.)))*(.4+stone.g)*.5;\n rgb+=vec3(.44,.31,.18)*smoothstep(.953,.994,cell.y)*c.g;\n ${fog}\n}`

export function pipeline(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: !1,
    powerPreference: 'high-performance',
  })
  renderer.autoClear = !1
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(72, 1, 0.04, 850)
  const rt = new T.WebGLRenderTarget(1, 1, {
    samples: matchMedia('(pointer:coarse)').matches ? 0 : 2,
  })
  const shadow = new T.Scene(),
    q = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const vs = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}'
  const post = new T.ShaderMaterial({
    depthTest: !1,
    vertexShader: vs,
    uniforms: {
      pic: {
        value: rt.texture,
      },
      bloom: {
        value: null,
      },
      stepSize: {
        value: new T.Vector2(),
      },
      impact: {
        value: 0,
      },
    },
    fragmentShader:
      '\n varying vec2 v;\n uniform sampler2D pic,bloom;\n uniform vec2 stepSize;\n uniform float impact;\n void main(){\n  vec2 uv=v-.5;\n  float r=dot(uv,uv);\n  vec3 a=texture2D(pic,v).rgb;\n  vec3 b=texture2D(bloom,v).rgb*.32;\n  for(int i=1;i<=4;i++){\n   vec2 t=stepSize*float(i*i)*1.35;\n   b+=(texture2D(bloom,v+t.xy).rgb+texture2D(bloom,v-t.xy).rgb+texture2D(bloom,v+vec2(t.x,-t.y)).rgb+texture2D(bloom,v-vec2(t.x,-t.y)).rgb)*.045;\n  }\n  a+=b*.58;\n  a=pow(a,vec3(1.06,1.035,1.018))*1.08;\n  a*=1.03-.83*r;\n  a+=vec3(1.,.13,.035)*impact*r;\n  float noise=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);\n  gl_FragColor=vec4(a+(noise-.5)*.018,1.);\n }',
  })
  const small = new T.WebGLRenderTarget(1, 1, {
    depthBuffer: !1,
  })
  const filter = new T.ShaderMaterial({
    depthTest: !1,
    vertexShader: vs,
    uniforms: post.uniforms,
    fragmentShader:
      '\n varying vec2 v; uniform sampler2D pic; uniform vec2 stepSize;\n void main(){\n vec3 b=vec3(0.);\n for (int x=-1;x<=1;x++) for(int y=-1;y<=1;y++){\n vec3 t=texture2D(pic,v+vec2(float(x),float(y))*stepSize*1.7).rgb;\n b+=t*smoothstep(.48,.98,max(t.r,max(t.g,t.b)));\n }\n gl_FragColor=vec4(b/9.,1.);\n }',
  })
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), filter)
  shadow.add(quad)
  return {
    scene,
    camera,
    resize: function resize(w, h, quality = 1) {
      const budget = quality * (matchMedia('(pointer:coarse)').matches ? 940000 : 2150000)
      const scale = Math.min(devicePixelRatio, 2, Math.sqrt(budget / (w * h)))
      const W = Math.floor(w * scale),
        H = Math.floor(h * scale)
      renderer.setSize(W, H, !1)
      rt.setSize(W, H)
      small.setSize(Math.ceil(W / 5), Math.ceil(H / 5))
      post.uniforms.stepSize.value.set(1 / W, 1 / H)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    },
    draw: function draw(rig, view, hit) {
      renderer.setRenderTarget(rt)
      renderer.clear()
      renderer.render(scene, camera)
      if (rig) {
        renderer.clearDepth()
        renderer.render(rig, view)
      }
      renderer.setRenderTarget(small)
      quad.material = filter
      renderer.render(shadow, q)
      post.uniforms.bloom.value = small.texture
      post.uniforms.impact.value = hit
      renderer.setRenderTarget(null)
      quad.material = post
      renderer.render(shadow, q)
    },
    renderer,
  }
}

export async function materials() {
  const loader = new T.TextureLoader(),
    lighting = streetLight()
  const paths = [
    'homes.webp',
    'arcade.webp',
    'mural.webp',
    'rail.webp',
    'canopy.webp',
    'station.webp',
    'market.webp',
    'hillside.webp',
    'sky.webp',
    'wall.webp',
    'flats.webp',
    'concrete_floor_02_diff.jpg',
    'concrete_floor_02_nor_gl.jpg',
  ]
  const textures = await Promise.all(paths.map((src) => loader.loadAsync(src)))
  const [homes, arcade, mural, rail, canopy, station, market, hill, sky, shops, flats, stone, norm] = textures
  const ready = new Set()
  async function loadHD(path, signal) {
    const response = await fetch('packs/' + path, {
      signal,
    })
    if (!response.ok) {
      throw new Error('Texture unavailable')
    }
    const url = URL.createObjectURL(await response.blob())
    try {
      return await new T.ImageLoader().loadAsync(url)
    } finally {
      URL.revokeObjectURL(url)
    }
  }
  for (const t of [homes, arcade, mural, rail, canopy, station, market, hill, sky, shops, flats, stone, norm]) {
    t.anisotropy = 6
    t.wrapS = t.wrapT = T.RepeatWrapping
  }
  function surface(tex, body) {
    return new T.ShaderMaterial({
      defaultAttributeValues: {
        streetShift: [0, 0],
      },
      vertexColors: !0,
      side: T.DoubleSide,
      uniforms: {
        ...lighting.uniforms,
        tex: {
          value: tex,
        },
        norm: {
          value: norm,
        },
        hill: {
          value: hill,
        },
      },
      vertexShader:
        '\nattribute vec2 streetShift;\nvarying vec2 tc;\nvarying vec3 p,c,wp;\nvoid main(){\n tc=uv;c=color;p=(modelMatrix*vec4(position,1.)).xyz;\n wp=p;p.xz+=streetShift;\n gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);\n}',
      fragmentShader:
        body ||
        head +
          'void main(){vec3 rgb=c' +
          (tex ? '*texture2D(tex,tc).rgb' : '') +
          ';\n    float wet=texture2D(norm,p.xz*.44+p.xy*.12).y;\n    float local=exp(-.47*mod(abs(p.z-3.),6.));\n    rgb+=vec3(.109,.039,.009)*local*wet*(1.-smoothstep(4.,26.,length(wp-cameraPosition)));\n    vec3 face=normalize(cross(dFdx(wp),dFdy(wp)));\n    float shade=clamp(.77+.21*face.y+.12*face.z+.13*wet,.41,1.09);\n    float bright=smoothstep(.25,.89,max(rgb.r,max(rgb.g,rgb.b)));\n    vec3 radiance=ambientAt(p)+stationLights(p);\n    rgb*=mix(shade,1.,bright);\n    rgb+=radiance*(.29+rgb*.91)*(.88+.23*wet)*(1.-.46*bright);\n    rgb+=vec3(.01,.017,.03)*max(0.,face.y);\n    float under=1.-smoothstep(.0,.33,abs(fract((p.y+.01)/3.)-.93));\n    rgb*=1.-.18*under*(1.-bright);\n   ' +
          fog +
          '}',
    })
  }
  const skyMat = surface(
    sky,
    head +
      '\n void main(){\n // Project the photographed banks at two distinct depths; far peaks move least.\n vec3 ray=normalize(wp-cameraPosition);\n float rise=smoothstep(-.24,.24,ray.y);\n vec3 v=normalize(ray+(cameraPosition-vec3(-18.,-18.,-30.))*vec3(.8,1.,.43)/mix(575.,1570.,rise));\n float az=atan(v.x,-v.z);\n vec2 u=vec2(az*.15915494+.664+.108*sin(az),.42+asin(v.y)*.81);\n float wrap=fract(u.x);\n float skyY=clamp(u.y,.003,.998);\n vec3 rgb=texture2D(tex,vec2(wrap,skyY)).rgb;\n // Crossfade opposite edges of the non-periodic panorama on the far bank.\n rgb=mix(rgb,texture2D(tex,vec2(1.-wrap,skyY)).rgb,.5*(1.-smoothstep(0.,.035,min(wrap,1.-wrap))));\n vec2 other=vec2(.32+sin(az)*.31,clamp(u.y-.05,.003,.99));\n vec3 bank=texture2D(hill,other).rgb;\n bank*=mix(1.,.42,smoothstep(78.,90.,-cameraPosition.y));\n rgb=mix(rgb,bank,smoothstep(1.1,1.9,abs(az))*.14);\n rgb=mix(vec3(.016,.062,.108),rgb,smoothstep(-.06,.06,u.y));\n gl_FragColor=vec4(rgb,1.);\n }',
  )
  const flatsMat = surface(flats)
  flatsMat.top = surface(stone)
  const lantern = surface(
    null,
    head +
      `void main(){\n float t=tc.y;\n float rib=smoothstep(.05,.21,abs(fract(t*18.)-.5));\n float wire=smoothstep(.0,.045,abs(fract(tc.x*16.)-.5));\n float heat=pow(sin(t*3.14159),1.82);\n vec3 rgb=mix(vec3(.31,.012,.006),vec3(1.28,.215,.026),heat)*(.69+.19*rib+.12*wire);\n  float trim=1.-smoothstep(.003,.013,abs(abs(t-.5)-.308));\n  float deco=smoothstep(.005,.021,abs(abs(t-.5)-.27-.025*abs(sin(100.53*tc.x))));\n  rgb=mix(rgb,vec3(1.,.61,.133),.87*trim+.71*(1.-deco));\n  rgb*=.95+.07*sin(tc.x*37.23);\n ${fog}}`,
  )
  const foliage = surface(
    canopy,
    head +
      `void main(){\n  vec3 leaf=texture2D(tex,tc).rgb;\n  float grey=max(max(leaf.r,leaf.g),leaf.b);\n  if(grey<.048)discard;\n  vec3 rgb=leaf*c;\n rgb*=.82+ambientAt(p)*2.8+stationLights(p)*1.75;\n  ${fog}}`,
  )
  const carriage = surface(
    rail,
    head +
      `void main(){\n  vec3 base=texture2D(tex,tc).rgb;\n  float stripe=smoothstep(.07,.31,base.r-base.g)*(1.-step(.25,tc.y));\n  vec3 rgb=mix(base*.92,vec3(.043,.76,.5)*(base.r+.26),stripe);\n  vec3 e=normalize(cameraPosition-wp);\n  float windows=step(.39,tc.y)*step(tc.y,.84);\n  vec3 city=texture2D(hill,vec2(.5-e.x*.25,.45+e.y*.25)).rgb;\n  rgb+=city*(.11+windows*.27);\n  vec3 q=p-vec3(-17.,-92.6,-311.);\n  float inside=smoothstep(-1.,6.,dot(q.xz,vec2(.975897,-.21823)))*(1.-smoothstep(7.,15.,abs(dot(q.xz,vec2(.21823,.975897)))));\n  rgb*=c*(1.-.53*inside);\n  rgb+=stationLights(p)*.67;\n  rgb+=vec3(.05,.075,.097)*windows*(.65+.61*sin(p.x*.7));\n  ${fog}}`,
  )
  const steel = surface(
    stone,
    head +
      `void main(){\n   float side=sin(tc.y*6.2832);\n   vec3 spec=mix(vec3(.9,.41,.12),vec3(.18,.58,.83),.5+.5*sin(p.z*.27));\n   float grain=texture2D(tex,p.xz*2.+p.xy).r;\n   float edge=smoothstep(.91,1.,cos(tc.y*6.2832-1.23));\n   float t=sin((p.z+.45*p.x)*1.25);\n   vec3 rgb=c*(.56+.75*side+grain*.35)+spec*(.37+.28*t)*edge+ambientAt(p)*(.25+edge*.48);\n   ${fog}}`,
  )
  const road = surface(
    stone,
    head +
      `void main(){\n   vec3 grit=texture2D(tex,tc*vec2(5.,2.)).rgb;\n   vec2 noise=texture2D(norm,tc*vec2(3.,4.)).xy-.5;\n   vec3 r=reflect(normalize(wp-cameraPosition),normalize(vec3(noise.x*.26,1.,noise.y*.28)));\n   vec2 refl=vec2(.365+r.x*.3,clamp(.4+r.y*.46,.05,.97));\n   vec3 rgb=grit*vec3(.14,.18,.23)+texture2D(hill,refl).rgb*(.13+.65*grit.r);\n   float light=pow(abs(cos(tc.x*31.+noise.y*3.1+sin(tc.x*25.+tc.y*2.5))),14.);\n   rgb+=mix(vec3(.13,.072,.02),vec3(.04,.18,.23),smoothstep(.26,.44,tc.y))*light;\n   float reflection=exp(-abs(p.x+16.+noise.x*5.+r.x*14.)*.24);\n   rgb+=vec3(.003,.49,.59)*reflection*grit.r;\n   rgb*=.89+noise.x*.38;rgb+=stationLights(p)*(.52+grit*.73);\n   ${fog}}`,
  )
  const plaque = surface(
    mural,
    head +
      `void main(){\n  vec3 base=texture2D(tex,tc).rgb;\n  float light=.38+.44*smoothstep(.0,1.,tc.y)+.6*pow(abs(sin(tc.x*9.42478)),6.);\n  vec3 rgb=base*vec3(1.,.79,.65)*light;\n  ${fog}}`,
  )
  const water = surface(
    hill,
    head +
      `\n void main(){\n  vec3 ray=normalize(wp-cameraPosition);\n  float r=sin(wp.z*6.+wp.x*.42)*.016+texture2D(norm,wp.xz*vec2(.07,.37)).r*.063;\n  vec2 uv=vec2(atan(ray.x,-ray.z)*.37+r,.43-ray.y*.71+r);\n  vec3 rgb=vec3(.017,.073,.105)+texture2D(tex,uv).rgb*vec3(.55,.66,.84);\n  float glint=pow(abs(sin(uv.x*89.+r*4.)),24.);\n  rgb+=mix(vec3(.03,.28,.42),vec3(.85,.31,.06),step(.5,fract(uv.x*6.)))*glint*.55;\n  ${fog}\n }`,
  )
  const dome = new T.Mesh(new T.SphereGeometry(600, 48, 32), skyMat)
  skyMat.depthWrite = !1
  dome.renderOrder = -5
  return {
    water,
    dome,
    lighting,
    upgrade: async function upgrade(signal) {
      if (!document.querySelector('meta[name="staged"]') || navigator.connection?.saveData) {
        return
      }
      const pending = [8, 11, 6, 3, 7, 9, 0, 1, 4, 5, 10, 2, 12].filter((i) => !ready.has(i))
      async function next() {
        while (pending.length && !signal.aborted && !document.hidden) {
          const i = pending.shift(),
            path = 'hd/' + paths[i]
          try {
            const image = await loadHD(path, signal)
            if (signal.aborted || document.hidden) {
              return
            }
            textures[i].dispose()
            textures[i].image = image
            textures[i].needsUpdate = !0
            ready.add(i)
            await new Promise((resolve) => requestAnimationFrame(resolve))
          } catch {}
        }
      }
      await Promise.all([next(), next()])
    },
    homes: surface(homes),
    arcade: surface(arcade),
    road,
    plaque,
    station: surface(station),
    carriage,
    foliage,
    steel,
    surface,
    plain: surface(),
    rock: surface(stone, rock),
    market: surface(market),
    shops: surface(shops),
    flats: flatsMat,
    lantern,
    stone: surface(stone),
  }
}

export class Block {
  constructor(group) {
    this.group = group
    this.data = new Map()
  }
  quad(mat, a, b, c, d, col, u = 0, v = 0, U = 1, V = 1) {
    this.data.has(mat) ||
      this.data.set(mat, {
        pos: [],
        rgb: [],
        uv: [],
        ix: [],
      })
    const t = this.data.get(mat),
      i = t.pos.length / 3
    t.pos.push(...a, ...b, ...c, ...d)
    t.ix.push(i, i + 1, i + 2, i, i + 2, i + 3)
    t.rgb.push(...col, ...col, ...col, ...col)
    t.uv.push(u, v, U, v, U, V, u, V)
  }
  pipe(mat, a, d, r, col, n = 8, r2 = r) {
    const A = new T.Vector3(...a),
      B = new T.Vector3(...d),
      axis = B.clone().sub(A).normalize()
    const v = new T.Vector3(0, 1, 0)
    Math.abs(axis.y) > 0.94 && v.set(0, 0, 1)
    const u = new T.Vector3().crossVectors(axis, v).normalize()
    v.crossVectors(u, axis)
    const pt = (o, t, r) =>
      o
        .clone()
        .addScaledVector(u, Math.cos(6.283185 * t) * r)
        .addScaledVector(v, Math.sin(6.283185 * t) * r)
        .toArray()
    for (let i = 0; i < n; i++) {
      const t = i / n,
        w = (i + 1) / n
      this.quad(mat, pt(A, t, r), pt(B, t, r2), pt(B, w, r2), pt(A, w, r), col, 0, t, 1, w)
    }
  }
  box(mat, x, y, z, w, h, l, col, scale = 1) {
    let a = x - w / 2,
      b = x + w / 2,
      c = y - h / 2,
      d = y + h / 2,
      e = z - l / 2,
      f = z + l / 2
    const face = (A, B, C, D, k, U, V) =>
      this.quad(
        mat,
        A,
        B,
        C,
        D,
        col.map((t) => t * k),
        0,
        0,
        U / scale,
        V / scale,
      )
    face([a, c, f], [b, c, f], [b, d, f], [a, d, f], 1, w, h)
    face([b, c, e], [a, c, e], [a, d, e], [b, d, e], 0.67, w, h)
    face([a, c, e], [a, c, f], [a, d, f], [a, d, e], 0.87, l, h)
    face([b, c, f], [b, c, e], [b, d, e], [b, d, f], 0.91, l, h)
    mat.top
      ? this.quad(mat.top, [a, d, e], [b, d, e], [b, d, f], [a, d, f], [0.24, 0.26, 0.31], 0, 0, w / 6, l / 6)
      : face([a, d, e], [b, d, e], [b, d, f], [a, d, f], 1.25, w, l)
    face([a, c, f], [b, c, f], [b, c, e], [a, c, e], 0.43, w, l)
  }
  flush(street = !1) {
    for (const [mat, t] of this.data) {
      const geo = new T.BufferGeometry()
      for (const [k, v, n] of [
        ['position', t.pos, 3],
        ['color', t.rgb, 3],
        ['uv', t.uv, 2],
      ]) {
        geo.setAttribute(k, new T.Float32BufferAttribute(v, n))
      }
      if (street) {
        const pos = geo.attributes.position,
          shift = new Float32Array(2 * pos.count)
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i),
            z = pos.getZ(i),
            [u, v] = world(x, -z)
          pos.setXYZ(i, u, pos.getY(i), v)
          shift[2 * i] = x - u
          shift[2 * i + 1] = z - v
        }
        geo.setAttribute('streetShift', new T.BufferAttribute(shift, 2))
      }
      geo.setIndex(t.ix)
      this.group.add(new T.Mesh(geo, mat))
    }
    this.data.clear()
  }
}

export function path(b, m, start, end) {
  for (let i = 2 * start; i < 2 * end; i++) {
    const d = 0.5 * i,
      s = stairs(d),
      h = height(d),
      H = height(d + 0.5),
      k = s ? h : H
    const x = center(d),
      X = center(d + 0.5),
      w = width(d),
      W = width(d + 0.5)
    const a = [x - w, h, -d],
      c = [x + w, h, -d],
      e = [X + W, k, -d - 0.5],
      f = [X - W, k, -d - 0.5]
    b.quad(m.rock, a, c, e, f, [w, s ? 1 : 0.15, 0.9 + 0.12 * Math.sin(751 * i)], -w, i, w, i + 1)
    s && b.quad(m.stone, f, e, [X + W, H, -d - 0.5], [X - W, H, -d - 0.5], [0.25, 0.19, 0.16], 0, 0, w, 0.13)
    for (const side of [-1, 1]) {
      const pt = (t, y, r) => [t ? X + side * (W + r) : x + side * (w + r), (t ? H : h) + y, t ? -d - 0.5 : -d]
      const band = (y, Y, r, R, col) => b.quad(m.plain, pt(0, y, r), pt(1, y, r), pt(1, Y, R), pt(0, Y, R), col)
      band(-0.52, 0.16, 0, 0, [0.13, 0.093, 0.078])
      band(0.16, 0.16, 0, 0.38, [0.31, 0.26, 0.225])
      band(0.04, 0.083, -0.004, -0.004, [1, 0.71, 0.29])
      band(0.16, -4, 0.38, 0.38, [0.05, 0.064, 0.085])
      if (i % 6 === 0) {
        for (let j = 0; j < 5; j++) {
          const t = 0.08 + 0.18 * j
          const a = pt(0, 0.162, 0.06),
            c = pt(1, 0.162, 0.06)
          const slot = (v, r) => a.map((n, k) => n + (c[k] - n) * v + (0 === k ? r * side : 0))
          b.quad(
            m.plain,
            slot(t, 0),
            slot(t, 0.24),
            slot(t + 0.065, 0.24),
            slot(t + 0.065, 0),
            [0.045, 0.052, 0.058],
          )
        }
      }
      for (const y of [0.42, 0.69, 0.97]) {
        b.pipe(
          m.steel,
          pt(0, y + 0.035, 0.17),
          pt(1, y + 0.035, 0.17),
          y > 0.9 ? 0.054 : 0.031,
          [0.21, 0.15, 0.115],
          y > 0.9 ? 10 : 6,
        )
        y > 0.9 && band(y + 0.014, y + 0.029, 0.115, 0.115, [0.79, 0.425, 0.19])
      }
      if (i % 3 === 0) {
        b.pipe(m.steel, pt(0, 0.16, 0.17), pt(0, 1.015, 0.17), 0.058, [0.23, 0.17, 0.135])
        const [x0, y0, z0] = pt(0, 0.19, 0.17)
        b.box(m.plain, x0, y0, z0, 0.26, 0.066, 0.26, [0.105, 0.107, 0.13])
        b.box(
          m.plain,
          x0 - 0.062 * side,
          y0 + 0.62,
          z0,
          0.028,
          0.097,
          0.092,
          i % 6 === 0 ? [1, 0.54, 0.12] : [0.9, 0.83, 0.61],
        )
        for (let j of [0.18, 0.24, 0.92]) {
          b.pipe(m.steel, pt(0, j, 0.17), pt(0, j + 0.04, 0.17), 0.18 === j ? 0.11 : 0.076, [0.46, 0.275, 0.132])
        }
      }
    }
  }
}
