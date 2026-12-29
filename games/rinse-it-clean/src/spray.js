import * as T from 'three'
const V = T.Vector3
const { random, PI, cos, sin, min, max } = Math
// The jet is a thin, turbulent fan between the actual muzzle and the first ray hit.
// The cross-axis is projected onto the panel so the water stops at its surface.
export function spraySystem(scene) {
  const group = new T.Group()
  scene.add(group)
  const clock = { value: 0 },
    soap = { value: 0 },
    from = { value: new V() },
    target = { value: new V() },
    edge = { value: new V() },
    thickness = { value: new V() }
  const jet = new T.Mesh(
    new T.PlaneGeometry(2, 1, 20, 19),
    new T.ShaderMaterial({
      uniforms: { clock, soap, from, target, edge, thickness },
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      vertexShader: `
   uniform float clock,soap; uniform vec3 from,target,edge,thickness;
   varying vec2 st;
   void main(){
    float t=uv.y,b=position.x;
    float wave=sin(b*31.+clock*72.-t*29.)+.64*sin(b*9.-clock*36.+t*16.);
    vec3 p=mix(from,target,t)+edge*b*(.022+t*.978)*(1.+.046*wave);
    p+=thickness*(t*(.36+.52*soap)*wave+.4*(1.-b*b)*sin(11.*t-clock*31.));
    p.y+=sin(t*3.141592)*(.016+.025*soap);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    st=vec2(b,t);
   }`,
      fragmentShader: `
   uniform float clock,soap;
   varying vec2 st;
   float hash(vec2 u){
    vec3 a=fract(vec3(u.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);
   }
   float flake(vec2 x){
    vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);
   }
   void main(){
    float width=abs(st.x),t=st.y;
    float movement=t-clock*(4.21-1.31*soap);
    float streak=flake(vec2(st.x*79.,movement*3.43));
    float scatter=flake(vec2(st.x*171.,movement*12.1));
    float plume=flake(vec2(st.x*9.,movement*7.6));
    float falloff=(1.-smoothstep(.75,.991,width+.103*(plume-.5)))*(1.-smoothstep(.939,1.01,t)*.68);
    float a=(.274+.336*streak+.218*scatter+.137*plume+.11*soap)*
     (.59+.412*(1.-width))*(1.-.179*t)*falloff;
    vec3 tint=mix(vec3(.773,.858,.955),vec3(.987,.902,.736),soap);
    gl_FragColor=vec4(tint*(.942+.359*scatter+.093*(1.-t)),a);
    #include <colorspace_fragment>
   }`,
    }),
  )
  jet.renderOrder = 5
  jet.frustumCulled = false
  group.add(jet)
  const maxDrops = 960,
    pos = new Float32Array(maxDrops * 3),
    settings = new Float32Array(maxDrops * 4)
  const attrs = new T.BufferGeometry()
  attrs.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage))
  attrs.setAttribute('info', new T.BufferAttribute(settings, 4).setUsage(T.DynamicDrawUsage))
  const pixel = { value: 512 }
  const flecks = new T.Points(
    attrs,
    new T.ShaderMaterial({
      uniforms: { pixel },
      transparent: true,
      depthWrite: false,
      vertexShader: `
   uniform float pixel;attribute vec4 info;varying vec4 style;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*p;
    gl_PointSize=clamp(info.x*pixel/max(.16,-p.z),1.,196.);
    style=info;
   }`,
      fragmentShader: `
   varying vec4 style;
   void main(){
    vec2 t=gl_PointCoord*2.-1.;
    float r=dot(t,t);
    if(r>1.)discard;
    float a=style.y;
    vec3 col=mix(vec3(.771,.839,.911),vec3(1.,.894,.749),style.z);
    if(style.w<.5){
     a*=pow(1.-r,2.7);
    }else{
     a*=(1.-smoothstep(.43,1.,r));
     col*=.681+.481*smoothstep(.14,.94,r)+.31*step(0.,-t.y);
    }
    gl_FragColor=vec4(col,a);
    #include <colorspace_fragment>
   }`,
    }),
  )
  flecks.renderOrder = 6
  flecks.frustumCulled = false
  group.add(flecks)
  const drops = []
  const v = new V(),
    n = new V(),
    beam = new V(),
    cross = new V(),
    side = new V(),
    eye = new V()
  function emit(q, s, particle, foam) {
    if (drops.length >= maxDrops) return
    const a = 2 * PI * random(),
      b = random(),
      rad = particle ? 0.055 + random() * 0.889 : 0.012 + b * 0.59
    const org = q
      .clone()
      .addScaledVector(s, (random() * 2 - 1) * 0.945)
      .addScaledVector(n, 0.025 + random() * 0.064)
    const vel = n.clone().multiplyScalar(0.27 + random() * (particle ? 1.88 : 0.75))
    vel.addScaledVector(cross, cos(a) * rad * 2.17).addScaledVector(side, sin(a) * rad * 2.14)
    vel.y += particle ? 0.34 : 0.13
    const life = (particle ? 0.13 : 0.146) + random() * (particle ? 0.351 : 0.226)
    const size = particle
      ? 0.0031 + random() * (foam ? 0.017 : 0.01)
      : 0.086 + random() * (foam ? 0.186 : 0.245)
    drops.push({
      p: org,
      v: vel,
      life,
      t: 0,
      size,
      foam,
      particle,
      a: particle ? 0.32 + 0.632 * random() : 0.09 + 0.105 * random(),
    })
  }
  function step(camera, muzzle, aim, normal, firing, isFoam, dt, hide) {
    clock.value += dt
    soap.value = Number(isFoam)
    pixel.value = camera.projectionMatrix.elements[5] * scene.userData.pixelHeight * 0.5
    if (hide) {
      drops.length = 0
      group.visible = false
      return
    }
    jet.visible = firing
    if (firing) {
      from.value.copy(muzzle)
      target.value.copy(aim)
      beam.copy(aim).sub(muzzle).normalize()
      eye.copy(camera.position).sub(aim).normalize()
      if (normal) {
        n.copy(normal)
        if (n.dot(eye) < 0) n.negate()
      } else n.copy(eye)
      if (n.lengthSq() < 0.51) n.copy(eye)
      target.value.addScaledVector(n, 0.022)
      cross.crossVectors(beam, eye)
      if (cross.lengthSq() < 0.001) cross.set(1, 0, 0).applyQuaternion(camera.quaternion)
      cross.normalize()
      const C = Math.abs(cross.dot(n))
      cross.addScaledVector(n, -cross.dot(n) * 0.815)
      if (C > 0.971) cross.set(0, 1, 0).applyQuaternion(camera.quaternion)
      cross.normalize()
      side.crossVectors(cross, n).normalize()
      v.crossVectors(beam, cross).normalize()
      thickness.value.copy(v).multiplyScalar(isFoam ? 0.037 : 0.019)
      const radius = (isFoam ? 0.351 : 0.279) * (1 + random() * 0.088)
      edge.value.copy(cross).multiplyScalar(radius)
      if (normal) {
        const count = min(81, Math.ceil(1754 * dt))
        for (let i = 0; i < count; i++) emit(target.value, edge.value, i % 3 !== 0, isFoam ? 1 : 0)
      }
    }
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i]
      d.t += dt
      if (d.t > d.life || d.p.y < 0.009) {
        drops[i] = drops[drops.length - 1]
        drops.pop()
        continue
      }
      d.v.y -= dt * (d.particle ? 9.81 : 1.12)
      d.v.multiplyScalar(Math.exp(-(d.particle ? 1.62 : 2.73) * dt))
      d.p.addScaledVector(d.v, dt)
    }
    for (let i = 0; i < drops.length; i++) {
      const d = drops[i],
        k = d.t / d.life
      d.p.toArray(pos, i * 3)
      settings[4 * i] = d.size * (d.particle ? 1.12 - k * 0.43 : 0.932 + k * 1.91)
      settings[4 * i + 1] = d.a * (1 - k) * (d.particle ? 1.04 : 1.18)
      settings[4 * i + 2] = d.foam
      settings[4 * i + 3] = Number(d.particle)
    }
    attrs.setDrawRange(0, drops.length)
    if (drops.length) {
      attrs.attributes.position.needsUpdate = true
      attrs.attributes.info.needsUpdate = true
    }
    group.visible = firing || drops.length > 0
  }
  return {
    group,
    step,
    reset() {
      drops.length = 0
      group.visible = false
    },
  }
}
