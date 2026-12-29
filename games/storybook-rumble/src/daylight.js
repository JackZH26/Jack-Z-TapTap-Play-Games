import { T, mesh } from './shapes.js'

export function lights(s, low = !1) {
  const sky = new T.HemisphereLight(0xe4edff, 0xffdbd1, 1.51)
  const sun = new T.DirectionalLight(0xffe3cd, 2.96)
  sun.position.set(-22, 35, -25)
  sun.castShadow = !low
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, {
    left: -34,
    right: 34,
    top: 34,
    bottom: -34,
    near: 0.1,
    far: 107,
  })
  sun.shadow.bias = -0.00017
  sun.shadow.normalBias = 0.019
  sun.shadow.radius = 2.3
  const fill = new T.DirectionalLight(0xffe2e3, 1.04)
  fill.position.set(6, 4, 7)
  s.add(sky, sun, sun.target, fill)
  const morning = new T.Color(0xe4edff),
    evening = new T.Color(0xd5d1ff)
  return (k) => {
    sky.color.copy(morning).lerp(evening, k)
    sky.intensity = 1.79 + 0.1 * k
    sun.intensity = 2.59 - 0.38 * k
    fill.intensity = 1.12 - 0.12 * k
  }
}

export function horizon(scene) {
  const shader = new T.ShaderMaterial({
    depthWrite: !1,
    side: T.BackSide,
    uniforms: {
      time: {
        value: 0,
      },
    },
    vertexShader:
      'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:
      'varying vec3 dir; uniform float time;\n   float star(vec2 p){\n    float a=atan(p.x,p.y)+3.14159;\n    float v=abs(mod(a+.62832,1.25664)-.62832);\n    return length(p)*(.45*cos(v)+.91*sin(v))-.078;\n   }\n   void main(){\n    vec3 d=normalize(dir);\n    vec3 color=mix(vec3(1.,.542,.376),vec3(.072,.45,.65),smoothstep(.008,.42,d.y));\n    vec2 q=(d.xy-vec2(.295,.142))/.149;\n    float r=length(q);\n    float disc=max(r-1.,.218-length(q-vec2(.736,.636)));\n    vec3 biscuit=mix(vec3(1.,.61,.34),vec3(1.,.9,.605),.56+.35*q.y);\n    biscuit+=.36*smoothstep(-.048,0.,disc);\n    biscuit-=vec3(.13,.17,.12)*(1.-smoothstep(.003,.016,abs(star(q))));\n    color+=vec3(.225,.133,.061)*exp(-2.*abs(disc));\n    if(d.z<0.)color=mix(color,biscuit,1.-smoothstep(-.001,.005,disc));\n    float u=atan(d.x,-d.z);\n    for(int i=0;i<3;i++){\n     float k=float(i),x=fract(u*1.44+.48*k+time*.002)-.5;\n     float y=d.y-.085-.084*k;\n     float lobes=length(vec2(x*1.12,(y-.002)*4.))-.142;\n     lobes=min(lobes,length(vec2(x-.122,y*4.))-.081);\n     lobes=min(lobes,length(vec2(x+.107,y*4.))-.108);\n     color=mix(color,mix(vec3(.788,.45,.52),vec3(1.,.76,.663),smoothstep(.009,.034,y)),.88*(1.-smoothstep(-.005,.003,max(lobes,-y))));\n    }\n    for(int i=0;i<3;i++){\n     float k=float(i),h=.049-.019*k+.012*sin(17.*u+k*3.6)+.013*cos(9.*u-k);\n     color=mix(color,vec3(.72,.39,.55)-k*vec3(.108,.05,.066),1.-smoothstep(h-.001,h+.001,d.y));\n    }\n    gl_FragColor=vec4(color,1.);\n    #include <colorspace_fragment>\n   }',
  })
  const sky = mesh(scene, new T.SphereGeometry(114, 32, 16), shader)
  sky.renderOrder = 5
  return (camera, t) => {
    sky.visible = !camera.isOrthographicCamera
    sky.position.copy(camera.position)
    shader.uniforms.time.value = t
  }
}
