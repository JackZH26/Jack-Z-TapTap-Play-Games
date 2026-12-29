import { gameIndices } from './distance.js'

import { T, group, merge, ball, box } from './shapes.js'

import { M, random, tau } from './sim.js'

const { sin, cos } = Math

export function candyfloss(s, low, tint) {
  let root = group(s),
    rng = random(83),
    foot = {
      value: new T.Vector2(),
    },
    clock = {
      value: 0,
    }
  for (let [x, z, , hx, hy] of M.cotton) {
    box(root, 0xef96ad, x, 0.226, z, 2 * hx - 0.046, 0.527, 2 * hy - 0.046, 0.249)
    const nx = Math.round(2.34 * hx),
      nz = Math.round(2.34 * hy)
    for (let j = 0; j < nz; j++) {
      for (let i = 0; i < nx; i++) {
        let a = x + (i / (nx - 1) - 0.5) * (2 * hx - 1.02),
          b = z + (j / (nz - 1) - 0.5) * (2 * hy - 1.02)
        let v = 0.513 + 0.062 * rng(),
          h = 0.396 + 0.18 * rng()
        ball(
          root,
          [0xf79bb1, 0xf9b5c1, 0xf6c4c7, 0xf5a6b7][Math.floor(4 * rng())],
          a,
          h,
          b,
          v,
          0.446,
          v,
          low ? 7 : 10,
        )
        ;(i + 3 * j) % 5 === 0 && ball(root, 0xffebde, a - 0.13, h + 0.381, b - 0.163, 0.145, 0.081, 0.146, 6)
      }
    }
  }
  let mat = new T.MeshStandardMaterial({
    vertexColors: !0,
    roughness: 1,
  })
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, {
      foot,
      clock,
      cloudTone: tint.cloud,
    })
    sh.vertexShader =
      'varying float rise;uniform vec2 foot;uniform float clock;\n' +
      sh.vertexShader.replace(
        '#include <begin_vertex>',
        '\n   #include <begin_vertex>\n   vec2 diff=position.xz-foot;float spread=1.-smoothstep(.59,1.65,length(diff));\n   transformed.xz+=.29*diff*position.y*spread;\n   transformed.y*=1.-.784*spread+.031*sin(clock*2.34+position.x*.93+position.z*1.32);\n   rise=clamp(transformed.y/1.21,0.,1.);\n  ',
      )
    sh.fragmentShader =
      'uniform vec3 cloudTone; varying float rise;\n' +
      sh.fragmentShader.replace(
        '#include <opaque_fragment>',
        '\n    float fuzz=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.);\n    outgoingLight=outgoingLight*mix(vec3(.816,.591,.627),vec3(1.,.997,.97),rise)\n      +vec3(.36,.218,.165)*fuzz+vec3(.058,.01,.004);\n    outgoingLight=mix(vec3(dot(outgoingLight,vec3(.32,.54,.14))),outgoingLight,.784)*cloudTone;\n    float crystal=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.005838))));\n    outgoingLight*=.951+.103*crystal;outgoingLight+=vec3(.204)*step(.988,crystal)*rise;\n    #include <opaque_fragment>\n  ',
      )
  }
  mat.gameIndices = (g) => gameIndices(g, low)
  let o = merge(root, mat)
  o.castShadow = !1
  return (t, me) => {
    clock.value = t
    foot.value.set(me.x, me.y)
  }
}
