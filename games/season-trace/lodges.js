import * as T from './vendor/three.module.js'

import { random } from './mountains.js'

const hotels = [
  ['chalet', 5, 2, -1, 'gallery'],
  ['gallery', 6, 2, 1, 'chalet'],
  ['chalet', 4, 3, 1, 'chalet'],
  ['gallery', 5, 2, -1, 'gallery'],
  ['tower', 4, 4, 1, 'chalet'],
  ['glass', 6, 2, -1, 'gallery'],
  ['chalet', 4, 2, 1, 'glass'],
  ['glass', 5, 2, 1, 'chalet'],
  ['gallery', 6, 2, -1, 'glass'],
  ['chalet', 5, 3, -1, 'gallery'],
  ['gallery', 5, 2, 1, 'chalet'],
  ['glass', 6, 2, -1, 'glass'],
  ['tower', 4, 3, -1, 'gallery'],
  ['chalet', 6, 2, 1, 'gallery'],
  ['tower', 5, 3, 1, 'glass'],
  ['chalet', 4, 3, -1, 'chalet'],
  ['gallery', 6, 3, 1, 'chalet'],
  ['glass', 5, 3, -1, 'gallery'],
  ['chalet', 5, 2, 1, 'chalet'],
  ['chalet', 6, 2, -1, 'glass'],
  ['tower', 4, 4, -1, 'gallery'],
  ['gallery', 6, 3, -1, 'tower'],
  ['tower', 4, 3, 1, 'chalet'],
  ['tower', 4, 4, 1, 'gallery'],
  ['chalet', 5, 3, 1, 'tower'],
]

export function resortPlan(site) {
  const [style, bays, levels, side, annex] = hotels[site - 1]
  return {
    style,
    bays,
    levels,
    side,
    annex,
  }
}

export function buildings(maps, cfg, shadow) {
  const { season, site, span, water, plan } = cfg
  const r = random(311 + 816 * site)
  const { style, bays, levels, side, annex } = plan
  const shape = new T.BoxGeometry()
  const mat = new T.ShaderMaterial({
    uniforms: {
      peaks: {
        value: maps.alps,
      },
      wood: {
        value: maps.wood,
      },
      stone: {
        value: maps.rock,
      },
    },
    vertexShader:
      '\n      attribute vec4 finish;\n      varying vec4 surface;\n      varying vec3 pos,dir,local;\n      void main() {\n        surface=finish;local=position;\n        vec4 world=instanceMatrix*vec4(position,1.);\n        pos=world.xyz; dir=normalize(mat3(instanceMatrix)*normal);\n        gl_Position=projectionMatrix*modelViewMatrix*world;\n      }',
    fragmentShader:
      '\n      varying vec4 surface;\n      varying vec3 pos,dir,local;\n      uniform sampler2D wood,stone,peaks;\n      void main(){\n        vec3 c=surface.rgb;\n        vec2 p=vec2(pos.x+pos.z*.63, pos.y-pos.z*.35);\n        float light=.74+.38*max(dot(dir,normalize(sunVector)),0.);\n        if(surface.a<.5){\n          vec3 cedar=texture2D(wood,p*vec2(.46,1.25)).rgb;\n          float bevel=smoothstep(.006,.074,fract(p.y*9.4));\n          c*=cedar*(1.19+.58*bevel)+.045;\n          light*=.8+.2*smoothstep(.02,.26,pos.y);\n        }\n        else if(surface.a<1.5)c*=.54+texture2D(stone,p*1.15).rgb*1.17;\n        else if(surface.a<2.5){\n          vec2 uv=vec2(.47+pos.x*.042+dir.x*.325,.465+pos.y*.084);\n          vec3 sky=texture2D(peaks,uv).rgb;\n          float fresnel=pow(1.-abs(dir.z),3.);\n          c=mix(c,sky*vec3(.75,.86,1.),.47+.42*fresnel);\n          c+=.048*sin(21.*pos.x)*smoothstep(-.36,.34,local.y);\n          c*=.59+.4*smoothstep(-.38,.34,local.y);\n          light=1.;\n        }\n        else if(surface.a>4.5) {\n          vec2 tile=vec2(pos.x*5.7+pos.z*1.2,pos.z*4.1);\n          float ridge=smoothstep(.08,.18,fract(tile.x))*(1.-smoothstep(.76,.94,fract(tile.x)));\n          vec3 grain=texture2D(stone,tile*.043).rgb;\n          c*=.66+grain*.43+.105*ridge;\n          light+=.124*pow(max(0.,dot(dir,normalize(vec3(-.4,1.,.22)))),8.);\n        }\n        else if(surface.a>3.5){\n          float folds=sin(51.*local.x+pos.z)*.083+.09*sin(25.*local.x);\n          vec2 q=local.xy-vec2(.08,.26);\n          float glow=exp(-10.*length(q));\n          c=mix(c*vec3(1.,.84,.72),vec3(1.,.96,.78),glow);\n          light=1.34+.95*glow+.22*local.y+folds;\n          c*=vec3(1.23,1.,.79);\n          c+=texture2D(peaks,pos.xy*.12).rgb*.16;\n        }\n        if(surface.a>3.5&&surface.a<4.5){\n          vec3 lace=vec3(.85,.72,.56)+.12*sin(local.x*76.);\n          c*=lace/mix(indirect,vec3(1.),.19);\n        }\n        gl_FragColor=vec4(c*light,1.);\n      }',
  })
  const M = new T.Object3D(),
    matrix = [],
    finishes = []
  const timber = site % 3 === 0 ? 0x8f6952 : site % 3 === 1 ? 0xad8262 : 0xbc997a
  const metal = 0x273039
  const roof = 0 === season ? 0xf3f7ff : site % 3 ? 0x465059 : 0x594036
  function cube(col, type, x, y, z, w, h, d, yaw = 0, roll = 0) {
    M.position.set(x, y, z)
    M.scale.set(w, h, d)
    M.rotation.set(0, yaw, roll, 'YXZ')
    M.updateMatrix()
    matrix.push(M.matrix.clone())
    finishes.push((col >> 16) / 255, ((col >> 8) & 255) / 255, (255 & col) / 255, type)
  }
  function wing(x, z, kind, n, stories, k, yaw) {
    const half = 0.47 * n,
      height = 1.06 * stories + 0.21
    function box(col, type, u, v, w, sx, sy, sz, roll = 0, turn = 0) {
      cube(
        col,
        type,
        x + k * (u * Math.cos(yaw) + w * Math.sin(yaw)),
        k * v,
        z + k * (w * Math.cos(yaw) - u * Math.sin(yaw)),
        k * sx,
        k * sy,
        k * sz,
        yaw + turn,
        roll,
      )
    }
    const curved = 'tower' === kind
    const bend = (u) => (curved ? 0.175 : 0.018) * u * u
    const glass = 'glass' === kind
    const chalet = 'chalet' === kind
    box(0x9d9689, 1, 0, 0.02, -1, 2 * half + 0.12, 0.52, 2.17)
    box(7754042, 0, 0, 0.5 * height, -1.38, 2 * half, height, 1.48)
    for (let i = 0; i < n; i++) {
      const u = 0.94 * (i - 0.5 * (n - 1))
      const a = Math.atan((curved ? 0.35 : 0.036) * u),
        v = -bend(u)
      const bay = (col, type, dx, y, w, W, H, D) =>
        box(
          col,
          type,
          u + dx * Math.cos(a) + w * Math.sin(a),
          y,
          v + w * Math.cos(a) - dx * Math.sin(a),
          W,
          H,
          D,
          0,
          a,
        )
      const door = i === Math.floor(n / 2)
      for (let j = 0; j < stories; j++) {
        const y = 0.22 + 1.06 * j
        const lit = (door && 0 === j) || r() < 0.31
        bay(timber, 0, 0, y + 0.51, -0.45, 1.04, 1.055, 0.86)
        bay(3747370, 3, 0, y + 0.52, 0, 0.92, 1, 0.07)
        bay(
          lit ? (0 === season ? 0xffc97a : 0xf9c488) : 0x17313d,
          lit ? 4 : 2,
          0,
          y + 0.55,
          0.044,
          0.82,
          0.83,
          0.03,
        )
        for (let d of [-1, 1]) {
          bay(7754042, 0, 0.457 * d, y + 0.51, 0.09, 0.073, 1.04, 0.13)
          bay(metal, 3, 0.195 * d, y + 0.55, 0.074, 0.022, 0.85, 0.045)
        }
        bay(timber, 0, 0, y + 0.13, 0.068, 0.89, 0.09, 0.097)
        if (j > 0) {
          bay(metal, 3, 0, y + 0.03, 0.24, 1.16, 0.096, 0.62)
          for (let a = 0; a < 3; a++) {
            bay(timber, 0, 0, y + 0.15 + 0.118 * a, 0.52, 1.17, 0.062, 0.052)
          }
          for (let d of [-1, 1]) {
            bay(3747370, 3, 0.44 * d, y + 0.26, 0.523, 0.032, 0.45, 0.045)
          }
          0 === season && bay(0xe3eef9, 3, 0, y + 0.444, 0.52, 1.14, 0.053, 0.073)
        } else if (door) {
          for (let step = 0; step < 3; step++) {
            bay(0xb1ab9a, 1, 0, 0.176 - 0.07 * step, 0.28 + 0.21 * step, 1.34, 0.11, 0.31)
          }
          bay(metal, 3, 0, 0.58, 0.097, 0.036, 0.87, 0.046)
          for (let a of [-1, 1]) {
            bay(0xffcd77, 4, 0.47 * a, 0.85, 0.18, 0.066, 0.21, 0.083)
          }
        }
        if ('gallery' === kind || glass) {
          for (let slat = 0; slat < (glass ? 2 : 5); slat++) {
            bay(timber, 0, 0, y + 1 - 0.076 * slat, 0.23, 1.06, 0.034, 0.076)
          }
        }
      }
      bay(metal, 3, 0, height, 0.21, 1.23, 0.15, 1.21)
      bay(roof, 3, 0, height + 0.083, 0.21, 1.22, 0.105, 1.2)
    }
    if (chalet) {
      const angle = 0.45
      for (let j = 0; j < 13; j++) {
        const t = (j + 0.5) / 13
        box(timber, 0, 0, height + t * half * 0.48, -0.99, (1 - t) * half * 2, 0.113, 2.09)
      }
      for (let d of [-1, 1]) {
        box(3747370, 3, d * half * 0.53, height + 0.242 * half, -0.9, 1.37 * half, 0.116, 3.2, -d * angle)
        box(
          roof,
          season ? 5 : 3,
          d * half * 0.53,
          height + 0.242 * half + 0.09,
          -0.9,
          1.38 * half,
          0.124,
          3.25,
          -d * angle,
        )
        for (let j = 0; j <= 6; j++) {
          box(7754042, 0, (d * half * j) / 6, height + half * (1 - j / 6) * 0.48 - 0.079, 0.22, 0.086, 0.13, 0.89)
        }
      }
      box(metal, 3, 0, height + 0.33, 0.106, 0.49, 0.49, 0.069)
      box(0xffcc88, 4, 0, height + 0.33, 0.153, 0.367, 0.39, 0.044)
      box(3747370, 3, 0, height + 0.33, 0.19, 0.032, 0.39, 0.04)
      box(0x847365, 1, 0.57 * half, height + 0.27 * half, -1.17, 0.35, 1.18, 0.37)
      box(metal, 3, 0.57 * half, height + 0.27 * half + 0.61, -1.17, 0.44, 0.09, 0.47)
    } else {
      box(roof, season ? 5 : 3, 0, height + 0.07, -1.23, 2 * half + 0.44, 0.19, 2.28)
      curved && box(metal, 3, 0, height + 0.27, -1.24, 1.29 * half, 0.33, 1.26)
    }
    shadow(x + 0.25, z - 0.78, k * n * 1.6, 3.2 * k, 0.67)
  }
  const k = Math.min(0.171 * span, 0.0195 * cfg.depth, 1.24)
  wing(side * span * 0.48, 0.4, style, bays, levels, k, 0.21 * -side)
  wing(
    -side * span * 0.736,
    -0.37,
    annex,
    'tower' === annex ? 3 : 4,
    'tower' === annex ? 4 : 2,
    0.81 * k,
    0.32 * side,
  )
  if (span > 8) {
    wing(-0.05 * span, -1.69, 'gallery', 6, 2, 0.94 * k, -0.05)
    wing(0.88 * side * span, -0.6, 'chalet', 4, 2, 0.87 * k, 0.4 * -side)
  }
  for (let j of [-1, 1]) {
    wing(j * span * 1.42, -0.96, 'gallery', 5, 2, 0.85 * k, 0.18 * -j)
    for (let i = 0; i < 3; i++) {
      const x = j * span * 0.977,
        z = cfg.depth * (0.097 + 0.137 * i)
      cube(0x76634d, 1, x, 0.127, z, 0.23, 0.26, 0.25)
      cube(metal, 3, x, 0.473, z, 0.096, 0.66, 0.096)
      cube(0xffdc9c, 4, x, 0.838, z, 0.134, 0.21, 0.134)
      cube(metal, 3, x, 0.966, z, 0.18, 0.052, 0.18)
    }
  }
  for (let step = 0; step < 3; step++) {
    cube(timber, 0, side * span * 0.48, 0.044 * step + 0.014, 0.9 - 0.16 * step, 1.62, 0.09, 0.26)
  }
  if (water) {
    const x = side * span * 0.48,
      run = Math.min(0.07 * cfg.depth, 3.19)
    cube(7754042, 0, x, 0.032, 0.5 * run, 1.56, 0.14, run)
    for (let j of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        cube(3747370, 0, x + 0.76 * j, 0.26, (0.1 + 0.212 * i) * run, 0.061, 0.51, 0.061)
      }
      cube(timber, 0, x + 0.76 * j, 0.52, 0.52 * run, 0.074, 0.061, 0.88 * run)
    }
  }
  shape.setAttribute('finish', new T.InstancedBufferAttribute(new Float32Array(finishes), 4))
  const mesh = new T.InstancedMesh(shape, mat, matrix.length)
  matrix.forEach((m, i) => mesh.setMatrixAt(i, m))
  return mesh
}
