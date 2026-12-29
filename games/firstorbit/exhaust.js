import * as T from './three.js'

export function steam(noise) {
  const vertices = [],
    index = [],
    seed = [],
    order = []
  for (let j = 0; j < 44; j++) {
    let i = j >> 1,
      k = i % 3,
      side = j % 2 === 0 ? -1 : 1
    order.push([i, side, k, 4.06 * k - 4 + 1.33 * Math.cos(73 * i)])
  }
  order.sort((a, b) => a[3] - b[3])
  for (let [i, side, k, z] of order) {
    let start = vertices.length / 3
    for (let [a, b] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      vertices.push(a, b, 0)
      seed.push(side, 0.089 * i + 0.049 * Math.cos(32 * i) * side, i + 23 * side, z)
    }
    index.push(start, start + 1, start + 2, start, start + 2, start + 3)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setAttribute('seed', new T.Float32BufferAttribute(seed, 4))
  geo.setIndex(index)
  const uniforms = {
    noise: {
      value: noise,
    },
    clock: {
      value: 0,
    },
    night: {
      value: 0,
    },
    bloom: {
      value: 0,
    },
  }
  const mat = new T.ShaderMaterial({
    uniforms,
    transparent: !0,
    depthWrite: !1,
    toneMapped: !1,
    vertexShader:
      '\n  uniform float clock; attribute vec4 seed;\n  varying vec2 coord; varying vec4 state;\n  void main(){\n   float age=max(0.,clock-seed.y);\n   float left=seed.x;\n   float wobble=sin(seed.z*21.83);\n   float farField=1.-smoothstep(-2.,3.,seed.w);\n   float size=(.64+3.55*sqrt(age)+1.28*age)*(.93+.17*wobble)*(.82+.24*farField);\n   float travel=age*(6.6+1.37*sin(13.*seed.z)+1.95*farField);\n   float x=left*(2.22+travel)+.59*age*age;\n   float y=-1.44+(.91+farField+.81*wobble)*age+.57*age*age+.46*sin(5.*age+seed.z);\n   float opacity=smoothstep(0.,.21,age)*(1.-smoothstep(1.4,3.04,age));\n   vec3 origin=vec3(x,y,seed.w+sin(seed.z)*age);\n   vec4 eye=modelViewMatrix*vec4(origin,1.);\n   eye.xy+=position.xy*vec2(1.16,.97)*size;\n   coord=position.xy;state=vec4(age,seed.z,opacity,farField);\n   gl_Position=projectionMatrix*eye;\n  }',
    fragmentShader:
      '\n  varying vec2 coord;varying vec4 state;\n  uniform sampler2D noise; uniform float clock,night,bloom;\n  float n(vec2 p){return texture2D(noise,p*.0078125).r;}\n  float f(vec2 p){return .485*n(p)+.251*n(p*2.13)+.143*n(p*4.47)+.081*n(p*8.7)+.04*n(p*17.6);}\n  void main(){\n   if(state.z<.003||dot(coord,coord)>1.)discard;\n   float age=state.x,sgn=sign(state.y);\n   vec2 uv=coord;\n   float swirl=-sgn*(.51*age+.4*length(uv));\n   uv=mat2(cos(swirl),sin(swirl),-sin(swirl),cos(swirl))*uv;\n   vec2 flow=uv*3.67+vec2(state.y*7.37,-age*.77+state.y*4.32);\n   float billow=f(flow+vec2(.69*n(flow*2.3),age*.26));\n   float depth=.77-dot(uv,uv)+(billow-.53)*1.53;\n   float density=smoothstep(.0,.69,depth);\n   float sun=smoothstep(.13,1.21,.49+.39*coord.y+.24*coord.x+.46*(billow-.45));\n   float lit=clamp(.65*sun+1.36*(billow-f(flow+.36))+.24,0.,1.);\n   vec3 gray=mix(vec3(.286,.316,.345),vec3(1.,.994,.958),lit);\n   gray*=mix(vec3(1.),vec3(.29,.378,.497),night);\n   float flare=(.51+night*.8)*exp(-1.44*age)*clamp(1.-coord.x*sgn,0.,1.5);\n   gray+=mix(vec3(1.,.57,.22),vec3(.55,.74,1.),bloom)*flare*(1.16-.44*density);\n   gl_FragColor=vec4(gray,state.z*density*(.67+.14*state.w));\n  }',
  })
  const mesh = new T.Mesh(geo, mat)
  mesh.frustumCulled = !1
  mesh.visible = !1
  mesh.renderOrder = 3
  return {
    mesh,
    update(time, night, cool, groundY) {
      let t = time + 0.832
      mesh.visible = t > 0 && t < 3.56
      mesh.position.y = groundY
      uniforms.night.value = +night
      uniforms.clock.value = t
      uniforms.bloom.value = cool ? 0.56 : 0
    },
  }
}
