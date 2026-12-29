import * as T from './three.module.min.js'

import { center, height, world, L } from './course.js'

export function streetLight() {
  const D = 2 * L,
    tile = D / 16,
    depth = tile + 1,
    N = 1792
  let baked = !1
  const map = new Uint8Array(16 * N * depth * 4),
    axis = new Float32Array(4 * D)
  const volume = new T.Data3DTexture(map, 224, 128, depth)
  volume.format = T.RGBAFormat
  volume.type = T.UnsignedByteType
  volume.minFilter = volume.magFilter = T.LinearFilter
  const line = new T.DataTexture(axis, D, 1, T.RGBAFormat, T.FloatType)
  for (let z = 0; z < D; z++) {
    axis[4 * z] = center(0.5 * z)
    axis[4 * z + 1] = height(0.5 * z)
  }
  line.needsUpdate = !0
  const flares = []
  const uniforms = {
    bounce: {
      value: volume,
    },
    courseAxis: {
      value: line,
    },
  }
  return {
    lamp: function lamp(x, y, z, r, color, power, halo = 0) {
      if (baked) {
        return
      }
      const k = 2 * -z,
        R = 2 * r
      if (halo) {
        const [wx, wz] = world(x, -z)
        flares.push({
          x: wx,
          y,
          z: wz,
          halo,
          color,
        })
      }
      for (let layer = Math.floor(k - R); layer <= k + R; layer++) {
        const j = (layer + D) % D,
          t = Math.floor(j / tile)
        const origin = (t % 4) * 56 + 4 * N * Math.floor(t / 4) + 16 * N * (j % tile)
        const u = 2 * (x - axis[4 * j]) + 28,
          v = 2 * (y - axis[4 * j + 1]) + 9
        const dz = (layer - k) ** 2
        for (let b = Math.max(0, Math.floor(v - R)); b <= Math.min(31, v + R); b++) {
          const d = dz + (b - v) * (b - v)
          if (!(d >= R * R)) {
            for (let a = Math.max(0, Math.floor(u - R)); a <= Math.min(55, u + R); a++) {
              const l = (d + (a - u) * (a - u)) / (R * R)
              if (l > 1) {
                continue
              }
              const gain = (255 * power * (1 - l) * (1 - l)) / (1 + 4 * l),
                i = 4 * (origin + a + 56 * b * 4)
              for (let t = 0; t < 3; t++) {
                map[i + t] = Math.min(255, map[i + t] + color[t] * gain)
              }
            }
          }
        }
      }
    },
    uniforms,
    finish: function finish(scene) {
      baked = !0
      for (let t = 0; t < 16; t++) {
        const origin = (i) => 4 * ((i % 4) * 56 + 4 * N * Math.floor(i / 4))
        for (let y = 0; y < 32; y++) {
          const src = origin((t + 1) % 16) + 16 * y * 56
          map.copyWithin(origin(t) + 16 * y * 56 + tile * N * 64, src, src + 224)
        }
      }
      volume.needsUpdate = !0
      const xyz = [],
        uv = [],
        col = [],
        indices = []
      for (const { x, y, z, halo, color } of flares) {
        const k = xyz.length / 3
        for (const [u, v] of [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ]) {
          uv.push(u * halo, v * halo)
          col.push(...color)
          xyz.push(x, y, z)
        }
        indices.push(k, k + 1, k + 2, k, k + 2, k + 3)
      }
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
      geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      geo.setAttribute('color', new T.Float32BufferAttribute(col, 3))
      geo.setIndex(indices)
      const glow = new T.Mesh(
        geo,
        new T.ShaderMaterial({
          vertexColors: !0,
          transparent: !0,
          depthWrite: !1,
          blending: T.AdditiveBlending,
          vertexShader:
            '\n    varying vec2 coord;varying vec3 tint;\n    void main(){\n     vec4 p=modelViewMatrix*vec4(position,1.);\n     coord=sign(uv);\n     tint=color*(1.-smoothstep(21.,55.,-p.z))*smoothstep(0.,1.5,-p.z);\n     p.z+=.25;\n     p.xy+=uv;\n     gl_Position=projectionMatrix*p;\n     if(-p.z>55.)gl_Position=vec4(3.,3.,3.,1.);\n    }',
          fragmentShader:
            '\n    varying vec2 coord;varying vec3 tint;\n    void main(){\n     float r=length(coord);\n     gl_FragColor=vec4(tint,.24*exp(-r*4.9)*(1.-smoothstep(.8,1.,r)));\n    }',
        }),
      )
      glow.renderOrder = 4
      scene.add(glow)
      return glow
    },
  }
}

export const illuminate =
  '\nuniform highp sampler3D bounce;\nuniform highp sampler2D courseAxis;\nvec3 ambientAt(vec3 w){\n float z=mod(-w.z*2.,3456.);\n int i=int(floor(z));\n vec2 a=mix(texelFetch(courseAxis,ivec2(i,0),0).xy,texelFetch(courseAxis,ivec2((i+1)%3456,0),0).xy,fract(z));\n vec2 offset=(w.xy-a)*2.+vec2(28.,9.);\n if(any(lessThan(offset,vec2(0.)))||any(greaterThan(offset,vec2(55.,31.))))return vec3(0.);\n float tile=floor(z/216.);\n vec2 corner=vec2(mod(tile,4.)*56.,floor(tile/4.)*32.);\n return texture(bounce,(vec3(corner+offset,mod(z,216.))+.5)/vec3(224.,128.,217.)).rgb;\n}\nvec3 stationLights(vec3 p){\n vec3 q=p-vec3(-17.,-92.6,-311.);\n q.xz=mat2(.975897,.21823,-.21823,.975897)*q.xz;\n if(q.x< -143.||q.x>133.||q.y>70.||q.y<0.||abs(q.z)>30.)return vec3(0.);\n vec3 glow=vec3(.035,.67,.87)*exp(-.43*length(vec3(q.x,q.y*.27-5.9,q.z-9.12)));\n float u=mod(q.x+68.,26.)-13.;\n float street=length(vec3(u*.84,(q.y-8.28)*.42,q.z-15.85));\n glow+=vec3(1.,.73,.42)*.68*exp(-.24*street);\n if(q.x<0.){\n  float dx=mod(q.x+22.5,27.)-13.5;\n  float spot=length(vec3(dx*.9,(q.y-21.96)*.54,abs(q.z)-3.73));\n  glow+=vec3(1.,.68,.27)*.74*exp(-.48*spot);\n  glow+=vec3(.23,.42,.62)*.29*exp(-.51*abs(q.y-23.61));\n }else{\n  float ceiling=abs(mod(q.x+3.46,8.25)-4.125);\n  glow+=vec3(.91,.79,.59)*exp(-.71*ceiling-.42*abs(q.y-29.6)-.28*abs(abs(q.z)-4.24));\n  float bands=mod(q.x,5.5);\n  float k=min(bands,5.5-bands);\n  float spill=exp(-1.33*k-.78*abs(q.z-11.41));\n  glow+=vec3(.69,.248,.047)*spill*(.56+.44*cos(q.y*1.63))*(1.-smoothstep(29.,31.,q.y));\n  glow+=vec3(.2,.39,.52)*exp(-.74*abs(q.y-29.8))*exp(-.31*abs(q.z-4.));\n }\n return glow;\n}'
