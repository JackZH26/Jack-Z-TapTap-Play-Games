import * as T from './vendor/three.module.js'

import { filmTarget, negative, quad } from './air.js'

const { sin, PI, min, max } = Math

const smooth = (x) => {
  x = max(0, min(1, x))
  return x * x * (3 - 2 * x)
}

export function cutDuration(kind, final, reduce) {
  return reduce ? 0 : 'hurt' === kind ? 0.52 : 'headshot' === kind || 'kill' === kind ? (final ? 1.16 : 0.78) : 0
}

function tracer() {
  const geometry = new T.PlaneGeometry(1, 1, 64, 38)
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {
      turn: {
        value: 0,
      },
      environment: {
        value: null,
      },
    },
    vertexShader:
      '\n    varying vec3 N,E;\n    varying vec2 st;\n    float profile(float u){\n      float r=sqrt(max(0.,1.-pow(max(0.,(u-.37)/.63),1.61)));\n      return r*smoothstep(0.,.025,u)*(.922+.078*smoothstep(.052,.13,u))\n             *(1.-.056*exp(-pow(abs(u-.121)*58.,2.)));\n    }\n    void main(){\n      float t=uv.y;\n      float a=uv.x*6.283185;\n      vec2 d=vec2(cos(a),sin(a));\n      float r=profile(t);\n      vec3 pos=vec3(d*r*.059,(.5-t)*.465);\n      vec4 wp=modelMatrix*vec4(pos,1.);\n      float slope=(profile(t+.001)-profile(t-.001))*.5*126.88;\n      vec3 n=normalize(vec3(d,slope));\n      if(t<.016)n=vec3(0.,0.,1.);\n      N=normalize(mat3(modelMatrix)*n);\n      E=cameraPosition-wp.xyz;\n      st=uv;\n      gl_Position=projectionMatrix*viewMatrix*wp;\n    }',
    fragmentShader:
      '\n    varying vec3 N,E;\n    varying vec2 st;\n    uniform sampler2D environment;\n    uniform float turn;\n    void main(){\n      vec3 n=normalize(N), eye=normalize(E);\n      float u=st.y;\n      float angle=6.283185*st.x+turn;\n      float brush=.03*sin(620.*u+2.*sin(17.*angle))+.023*sin(angle*163.+u*38.);\n      vec3 reflected=reflect(-eye,n);\n      float edge=pow(1.-clamp(dot(eye,n),0.,1.),3.);\n      vec3 env=texture2D(environment,.5+.42*reflected.xy,3.).rgb;\n      float key=pow(max(dot(reflected,normalize(vec3(-.63,.68,.37))),0.),9.);\n      float sky=smoothstep(-.05,.07,reflected.y);\n      vec3 copper=mix(vec3(.244,.098,.041),vec3(.917,.547,.247),sky);\n      copper*=.28+1.12*env+.27*max(0.,n.y)+brush;\n      copper+=vec3(1.,.83,.46)*exp(-abs(reflected.y-.11)*17.)*.96;\n      copper+=vec3(1.,.91,.71)*(1.8*key+.37*pow(max(n.y,0.),5.));\n      copper+=vec3(.44,.52,.62)*(.43*edge+.28*pow(max(0.,-reflected.y),7.));\n      float seam=1.-smoothstep(.003,.011,abs(u-.177));\n      copper*=1.-.61*seam;\n      copper+=.24*exp(-abs(u-.19)*300.);\n      if (u<.028){\n        float d=u/.028;\n        copper=vec3(.171,.076,.036)+env*.09+vec3(.784,.387,.178)*pow(d,3.);\n        copper+=.021*sin(186.*d)+.015*sin(103.*angle);\n        copper+=vec3(.44,.253,.124)*(1.-smoothstep(.016,.05,abs(d-.66)));\n        copper*=.69+.37*cos(angle-.54);\n        copper*=.72+.28*smoothstep(.27,.38,d);\n      }\n      vec3 hot=max(copper-.75,0.);\n      gl_FragColor=vec4(copper-hot+hot/(1.+hot*3.45),1.);\n    }',
  })
  const m = new T.Mesh(geometry, material)
  m.frustumCulled = !1
  return m
}

const rackFocus =
  negative +
  '\n  uniform sampler2D valley;\n  uniform float phase;\n  uniform vec4 center;\n  uniform vec4 focus;\n  varying vec2 v;\n  void main(){\n    vec2 d=(v-focus.xy)*focus.zw;\n    float edge=length(d);\n    float rack=smoothstep(.47,.94,phase);\n    float circle=clamp(edge*.88-.085,0.,.95);\n    float blur=.015+2.07*circle+(1.-rack)*1.02;\n    vec2 dir=(v-focus.xy)*(.041+.069*rack)*min(.90,edge*1.84);\n    vec2 a=(v-center.xy)*focus.zw;\n    vec2 axis=normalize((focus.xy-center.xy)*focus.zw+vec2(.00001));\n    float back=-dot(a,axis);\n    float side=dot(a,vec2(-axis.y,axis.x));\n    float trail=exp(-abs(side)*17.)*smoothstep(.024,.182,back)*(.97-rack*.97);\n    float ripple=sin(208.*(abs(side)-.142*back)+phase*43.);\n    vec2 refraction=axis*(.011*ripple*trail)/focus.zw;\n    vec3 col=vec3(0.);\n    for(int i=0;i<7;i++){\n      col+=texture2D(valley,v+refraction-dir*(float(i)/6.-.46),blur).rgb;\n    }\n    col/=7.;\n    vec3 warm=vec3(1.,.658,.273);\n    vec3 bloom=texture2D(valley,v,4.).rgb;\n    col=printFilm(col,bloom,v);\n    col+=warm*.154*trail*(1.+ripple*.38);\n    float halo=exp(-length(a)/max(.001,center.z));\n    col*=1.-.39*smoothstep(.18,1.,edge);\n    col+=warm*halo*.27+warm*vec3(.095,.095,.077)*exp(-abs(a.y*43.))*halo;\n    col+=vec3(.87,.76,.47)*(.28*exp(-phase*35.)+.27*smoothstep(.96,1.,phase));\n    gl_FragColor=vec4(col,1.);\n  }\n'

export class Pursuit {
  constructor() {
    this.view = new T.OrthographicCamera()
    this.rt = filmTarget()
    this.rt.stencilBuffer = !0
    this.pass = quad(
      {
        valley: {
          value: this.rt.texture,
        },
        phase: {
          value: 0,
        },
        climate: {
          value: 0,
        },
        center: {
          value: new T.Vector4(),
        },
        focus: {
          value: new T.Vector4(),
        },
      },
      rackFocus,
    )
    this.prop = tracer()
    this.prop.material.uniforms.environment.value = this.rt.texture
    this.goal = new T.Vector3()
    this.pt = new T.Vector3()
    this.look = new T.Vector3()
    this.ndc = new T.Vector3()
  }
  prepare({ renderer, scene }) {
    const saved = renderer.getRenderTarget()
    try {
      renderer.compile(this.pass, this.view)
      renderer.compile(this.prop, this.view)
      renderer.setRenderTarget(this.rt)
      renderer.compile(scene, this.view)
    } finally {
      renderer.setRenderTarget(saved)
    }
  }
  render(world, shot) {
    const { canvas, renderer, backdrop, unit: U, area: A, base } = world
    const { actor: a, head } = shot
    const t = min(1, shot.elapsed / shot.duration)
    const H = (1.055 * a.size) / U
    const end = smooth((t - 0.62) / 0.38)
    const w = canvas.width,
      h = canvas.height,
      side = min(w, h)
    const size = min(1, Math.sqrt(1100000 / (w * h)))
    this.rt.setSize(Math.ceil(w * size), Math.ceil(h * size))
    const goal = this.goal.set(
      (a.x - A.x - 0.5 * A.w) / U,
      H * (head ? 0.91 : 0.62),
      (a.y + 0.52 * a.size - base) / (0.4 * U),
    )
    head && shot.face && goal.copy(shot.face)
    const follow = 6.25 * (1 - t) * (0.96 + 0.31 * t) + 0.13
    const pt = this.pt.copy(goal)
    pt.z += H * follow
    pt.y += H * follow * 0.327
    const view = this.view
    const tail = 0.48 + 0.24 * t + 0.72 * end
    const dx = (0.364 - 0.083 * t) * (1 - end) * (goal.x < 0 ? -1 : 1)
    const dy = 0.215 + 0.082 * sin(PI * t)
    view.position.set(pt.x + dx * H, pt.y + (0.327 * tail + dy * (1 - end)) * H, pt.z + H * tail)
    this.look.copy(pt)
    this.look.z -= H * (0.86 + 0.42 * t)
    this.look.x -= dx * H * (0.63 - 0.41 * t)
    this.look.y += 0.327 * (this.look.z - pt.z) - 0.26 * dy * H * (1 - end)
    view.lookAt(this.look)
    view.rotateZ(0.145 * sin((1 - t) * PI * 1.4))
    view.updateMatrixWorld()
    const k = 0.012 * H,
      f = k * (0.622 - 0.204 * t)
    view.projectionMatrix.makePerspective(
      (-f * w) / side,
      (f * w) / side,
      (f * h) / side,
      (-f * h) / side,
      k,
      180,
    )
    view.projectionMatrixInverse.copy(view.projectionMatrix).invert()
    const saved = renderer.autoClear
    try {
      renderer.setRenderTarget(this.rt)
      renderer.render(world.scenery, view)
      renderer.autoClear = !1
      backdrop.visible = !1
      renderer.clearDepth()
      renderer.render(world.scene, view)
      renderer.setRenderTarget(null)
      const u = this.pass.material.uniforms
      u.phase.value = t
      u.climate.value = world.s
      const p = this.ndc.copy(goal).project(view)
      u.focus.value.set(0.5 + 0.5 * p.x, 0.5 + 0.5 * p.y, w / side, h / side)
      p.copy(pt).project(view)
      u.center.value.set(0.5 + 0.5 * p.x, 0.5 + 0.5 * p.y, 0.165 - 0.124 * end, 0)
      renderer.render(this.pass, view)
      this.prop.position.copy(pt)
      this.prop.scale.setScalar(H * (1 - 0.79 * end))
      this.prop.rotation.x = -Math.atan(0.327)
      this.prop.material.uniforms.turn.value = 8 * t
      renderer.clearDepth()
      renderer.render(this.prop, view)
    } finally {
      renderer.autoClear = saved
      backdrop.visible = !0
      renderer.setRenderTarget(null)
    }
  }
}
