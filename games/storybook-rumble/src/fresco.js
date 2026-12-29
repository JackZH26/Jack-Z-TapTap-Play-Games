import { gameIndices } from './distance.js'

import { T, mesh, group, merge, ball, box } from './shapes.js'

import { grain } from './grain.js'

import { M, random, len, cap, tau } from './sim.js'

const { sin, cos, PI } = Math

export function ground(scene, low, bay, tint) {
  const rng = random(444),
    size = low ? 1024 : 2048,
    c = document.createElement('canvas')
  c.width = c.height = size
  const p = c.getContext('2d'),
    span = 2 * M.hardRadius
  p.translate(size / 2, size / 2)
  p.scale(size / span, size / span)
  function slab(x, y, w, h, r, col) {
    p.beginPath()
    p.roundRect(x - w / 2, y - h / 2, w, h, r)
    p.fillStyle = col
    p.fill()
  }
  slab(0, 0, span, span, 0, '#d09a6a')
  for (let j = 0; j < M.n; j++) {
    for (let i = 0; i < M.n; i++) {
      let a = i - (M.n - 1) / 2,
        b = j - (M.n - 1) / 2,
        x = M.tile * a,
        y = M.tile * b,
        u = Math.abs(a),
        v = Math.abs(b),
        d = Math.max(u, v)
      const tone =
        d <= 2
          ? '#ffdb99'
          : Math.min(u, v) <= 1
            ? '#ffe8be'
            : d >= 10
              ? '#f8bb90'
              : d >= 6
                ? '#ffd196'
                : '#ffdaaa'
      slab(x, y, 1.983, 1.983, 0.142, '#ffe6b1')
      slab(x, y + 0.029, 1.974, 1.918, 0.145, tone)
      slab(x, y + 0.025, 1.968, 1.914, 0.146, 'rgba(195,112,59,' + 0.052 * rng() + ')')
      if (((2 === u || 2 === v) && d < 8) || 11 === d) {
        for (let h of [-0.73, 0.73]) {
          for (let k of [-0.73, 0.73]) {
            slab(x + h, y + k, 0.096, 0.096, 0.048, '#cd834958')
          }
        }
      }
    }
  }
  p.lineJoin = 'round'
  for (let i = 0; i < 4; i++) {
    p.rotate(PI / 2)
    p.beginPath()
    p.moveTo(-0.44, -1.2)
    p.lineTo(0, -1.87)
    p.lineTo(0.44, -1.2)
    p.lineWidth = 0.149
    p.strokeStyle = '#fff5ca'
    p.stroke()
    for (let z of [2.47, 3.46, 4.5, 5.46, 6.46, 7.5, 8.5, 9.46]) {
      slab(0, z, 0.108, 0.39, 0.054, '#da986355')
    }
  }
  p.beginPath()
  for (let i = 0; i < 16; i++) {
    let a = (i * PI) / 8,
      r = i % 2 ? 0.49 : i % 4 ? 0.76 : 1.17
    p.lineTo(r * sin(a), r * cos(a))
  }
  p.closePath()
  p.fillStyle = '#df965c'
  p.fill()
  p.strokeStyle = '#fff4c0'
  p.stroke()
  for (let list of [M.grass, M.cotton, M.wall]) {
    for (let [x, z, , hx, hy] of list) {
      for (let k = 5; k >= 0; k--) {
        slab(x + 0.063, z + 0.121, 2 * hx + 0.191 * k, 2 * hy + 0.191 * k, 0.235 + 0.105 * k, '#8443290d')
      }
      if (list !== M.wall) {
        slab(x, z, 2 * hx + 0.175, 2 * hy + 0.175, 0.32, '#fff5cf')
        slab(x, z, 2 * hx, 2 * hy, 0.28, list === M.grass ? '#77c1a6' : '#ed90ae')
      }
    }
  }
  let tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  let mat = new T.MeshStandardMaterial({
      map: tex,
      roughness: 0.87,
    }),
    n = grain()
  n.wrapS = n.wrapT = T.RepeatWrapping
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.grain = {
      value: n,
    }
    sh.uniforms.laneTone = tint.lane
    sh.fragmentShader =
      'uniform sampler2D grain; uniform vec3 laneTone;\n' +
      sh.fragmentShader
        .replace(
          '#include <color_fragment>',
          '\n   #include <color_fragment>\n   vec2 place=(vMapUv-.5)*46.;\n   vec3 grit=texture2D(grain,place*.33).rgb;\n   diffuseColor.rgb*=.823+.143*grit.r+.211*(texture2D(grain,place*1.51).g-.5);\n  ',
        )
        .replace(
          '#include <opaque_fragment>',
          '\n   float Y=dot(outgoingLight,vec3(.31,.59,.1));\n   outgoingLight=mix(vec3(Y),outgoingLight,.404)*laneTone;\n   #include <opaque_fragment>\n  ',
        )
  }
  let geo = new T.PlaneGeometry(span, span).rotateX(-PI / 2)
  mesh(scene, geo, mat, 0, -0.031, 0).receiveShadow = !0
  let time = {
    value: 0,
  }
  let water = new T.MeshStandardMaterial({
    color: 0x21c6d1,
    roughness: 0.21,
    metalness: 0.061,
  })
  water.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, {
      grain: {
        value: n,
      },
      bayTime: time,
      lakeTone: tint.lake,
    })
    sh.vertexShader =
      'varying vec2 waterXY;\n' +
      sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nwaterXY=position.xz;')
    sh.fragmentShader =
      'uniform vec3 lakeTone;uniform sampler2D grain;uniform float bayTime;varying vec2 waterXY;\n' +
      sh.fragmentShader.replace(
        '#include <opaque_fragment>',
        '\n   vec2 w=waterXY;float t=bayTime;float R=max(abs(w.x),abs(w.y));\n   vec3 a=texture2D(grain,w*vec2(.091,.212)+vec2(t*.013,-t*.019)).rgb;\n   float v=sin(w.y*8.+2.*a.y+sin(w.x*2.9-t*.7)*1.33+t*1.75);\n   float shore=1.-smoothstep(.0,1.83,abs(R-23.12));\n   float glint=smoothstep(.84,.992,v)*smoothstep(.49,.76,a.g);\n   float reef=sin(7.*(R+.16*a.y)+t*1.4);\n   outgoingLight=mix(vec3(.154,.389,.475),vec3(.316,.72,.709),a.r*.83+shore*.58)*lakeTone;\n   outgoingLight+=vec3(.38,.293,.185)*glint+shore*vec3(.54,.466,.337)*smoothstep(.79,.99,reef);\n   #include <opaque_fragment>\n  ',
      )
    bay.shader(sh)
  }
  mesh(scene, new T.PlaneGeometry(170, 170).rotateX(-PI / 2), water, 0, -1.192, 0)
  return (t) => (time.value = t)
}

export function grassfield(s, low, tint) {
  let rng = random(512),
    p = group(s),
    foot = {
      value: new T.Vector2(),
    },
    clock = {
      value: 0,
    }
  const leafGeo = new T.SphereGeometry(1, low ? 5 : 7, low ? 3 : 4),
    v = leafGeo.attributes.position
  for (let i = 0; i < v.count; i++) {
    let h = v.getY(i),
      w = 0.92 + 0.221 * h
    v.setXYZ(i, v.getX(i) * w, h, v.getZ(i) * w + 0.22 * h * h)
  }
  for (let [x, z, , hx, hy] of M.grass) {
    box(p, 0x59b695, x, 0.182, z, 2 * hx - 0.088, 0.466, 2 * hy - 0.088, 0.224)
    let n = low ? 5 : 6
    for (let i = 0; i < n * n; i++) {
      let t = 2.4 * i,
        X = x + (((i % n) + 0.5) / n - 0.5) * (2 * hx - 0.23) + 0.123 * (rng() - 0.5),
        Z = z + ((Math.floor(i / n) + 0.5) / n - 0.5) * (2 * hy - 0.23) + 0.129 * (rng() - 0.5)
      let h = 0.665 + 0.143 * sin(i + z) + 0.216 * rng()
      for (let j = 0; j < (low ? 3 : 4); j++) {
        let node = group(p, X, 0, Z)
        node.rotation.y = j * (low ? 2.094 : 1.571) + t
        let leaf = ball(
          node,
          [0x53b696, 0x94dfad, 0x6dd1b7, 0x91e6b6][j],
          0,
          0.437 * h,
          0.186,
          0.264,
          0.571 * h,
          0.183,
          low ? 5 : 6,
        )
        leaf.geometry = leafGeo
        leaf.rotation.x = 0.47 + 0.337 * rng()
      }
      if (i % 9 === 1) {
        for (let j = 0; j < 5; j++) {
          ball(
            p,
            0xfff8e2,
            X + 0.136 * sin(1.257 * j),
            h + 0.021,
            Z + 0.136 * cos(1.257 * j),
            0.123,
            0.061,
            0.123,
            5,
          )
        }
        ball(p, 0xffc532, X, h + 0.079, Z, 0.098, 0.096, 0.099, 5)
      }
    }
  }
  let mat = new T.MeshStandardMaterial({
    vertexColors: !0,
    roughness: 0.573,
  })
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, {
      clock,
      foot,
      leafTone: tint.leaf,
    })
    sh.vertexShader =
      'uniform float clock;uniform vec2 foot;varying float height;\n' +
      sh.vertexShader.replace(
        '#include <begin_vertex>',
        '\n   #include <begin_vertex>\n   vec2 d=position.xz-foot;float push=1.-smoothstep(.31,1.53,length(d));\n   transformed.x+=sin(clock*2.4+position.z*1.82+position.x*.91)*position.y*.073;\n   transformed.xz+=d*push*.64*position.y;transformed.y*=1.-push*.76;height=transformed.y;\n  ',
      )
    sh.fragmentShader =
      'uniform vec3 leafTone; varying float height;\n' +
      sh.fragmentShader.replace(
        '#include <opaque_fragment>',
        '\n    outgoingLight*=mix(vec3(.324,.37,.467),vec3(1.05,1.,.881),smoothstep(.06,.968,height));\n    outgoingLight=mix(vec3(dot(outgoingLight,vec3(.32,.54,.14))),outgoingLight,.692)*leafTone;\n    #include <opaque_fragment>\n  ',
      )
  }
  mat.gameIndices = (g) => gameIndices(g, low)
  let o = merge(p, mat)
  o.castShadow = !1
  o.receiveShadow = !0
  return (t, me) => {
    clock.value = t
    foot.value.set(me.x, me.y)
  }
}
