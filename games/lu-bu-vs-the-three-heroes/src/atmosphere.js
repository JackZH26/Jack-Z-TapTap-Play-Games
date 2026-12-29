import * as T from 'three'
import { rng, V } from './workshop.js'
export function atmosphere(scene, renderer, camera, mobile, economy = false) {
  const sun = new T.DirectionalLight(0xffd598, 3.95)
  sun.position.set(-55, 37, 29)
  sun.castShadow = true
  sun.shadow.mapSize.set(mobile ? 1536 : 3072, mobile ? 1536 : 3072)
  Object.assign(sun.shadow.camera, { near: 1, far: 164, left: -47, right: 47, bottom: -46, top: 46 })
  sun.shadow.normalBias = 0.035
  sun.shadow.bias = -0.000095
  sun.shadow.radius = 2.1
  scene.add(sun)
  scene.add(new T.HemisphereLight(0xc1d6ff, 0xb7917c, 1.65))
  const rim = new T.DirectionalLight(0xffedd7, 0.39)
  rim.position.set(8, 11, -12)
  scene.add(rim)
  // The riders retain their soft contact shadows without a second scene pass.
  renderer.shadowMap.enabled = !economy
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  // Snow has fixed world coordinates. It falls across rooftops and the court,
  // never rotates with the viewer, and can be occluded by every solid object.
  const pos = [],
    attrs = []
  for (let i = 0; i < (economy ? 14500 : 57000); i++) {
    pos.push(rng(-77, 77), rng(0, 69), rng(-77, 77))
    attrs.push(rng(0.57, 1.7), rng(0, 6.28), rng(0.018, 0.108), rng(0.36, 0.93))
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('phase', new T.Float32BufferAttribute(attrs, 4))
  const time = { value: 0 },
    size = { value: new T.Vector2(1, 1) }
  const flurries = new T.Points(
    g,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { time, size },
      vertexShader: `
      attribute vec4 phase;
      uniform float time;uniform vec2 size;
      varying float alpha;
      void main(){
        vec3 p=position;
        p.y=mod(p.y-phase.x*time,69.);
        p.x=mod(p.x+77.+.31*time,154.)-77.+.58*sin(time*1.44+phase.y+position.z*.1);
        p.z+=.53*cos(time*1.69+phase.y);
        vec4 v=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*v;
        float d=-v.z;
        float w=phase.z*(size.y*.58*projectionMatrix[1][1])/max(1.,d);
        gl_PointSize=clamp(w,1.,size.y*.024);
        alpha=phase.w*min(1.,w)*smoothstep(.45,7.,d)*(1.-smoothstep(32.,87.,d))*smoothstep(0.,.8,p.y);
      }`,
      fragmentShader: `
      varying float alpha;
      void main(){
        vec2 q=gl_PointCoord*2.-1.;q.x=q.x*1.26+.21*q.y;
        gl_FragColor=vec4(1.,1.02,1.04,alpha*(1.-smoothstep(.1,1.,length(q))));
      }`,
    }),
  )
  flurries.frustumCulled = false
  flurries.renderOrder = 8
  scene.add(flurries)
  const target = new T.WebGLRenderTarget(1, 1, {
    type: renderer.extensions.has('EXT_color_buffer_float') ? T.HalfFloatType : T.UnsignedByteType,
    samples: mobile ? 0 : 2,
  })
  target.depthTexture = new T.DepthTexture(1, 1, T.UnsignedIntType)
  const post = new T.Scene(),
    screen = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2)
  const mat = new T.ShaderMaterial({
    uniforms: {
      focus: { value: 0 },
      cinema: { value: 0 },
      base: { value: target.texture },
      depth: { value: target.depthTexture },
      size,
      world: { value: camera.matrixWorld },
      invP: { value: camera.projectionMatrixInverse },
      sun: { value: sun.position.clone().normalize() },
      clip: { value: new T.Vector2(camera.near, camera.far) },
    },
    vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
    varying vec2 st;
    uniform sampler2D base,depth;
    uniform vec2 size,clip;uniform float focus,cinema;
    uniform vec3 sun;
    uniform mat4 world,invP;
    float eyeDepth(vec2 uv){
      float d=texture2D(depth,uv).x;
      return clip.x*clip.y/(clip.y-d*(clip.y-clip.x));
    }
    float hash(vec2 p){
      vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);
      return fract((q.x+q.y)*q.z);
    }
    void main(){
      vec3 c=texture2D(base,st).rgb;
      float z=eyeDepth(st);
      vec3 view=(invP*vec4(st*2.-1.,1.,1.)).xyz;
      vec3 ray=normalize(mat3(world)*view);
      float into=max(0.,dot(ray,sun));
      float d=z*length(view);
      float altitude=world[3].y;
      vec3 haze=mix(vec3(.29,.411,.56),vec3(1.14,.72,.37),pow(into,5.));
      vec3 sky=mix(haze,vec3(.048,.097,.163),smoothstep(-.14,.34,ray.y));
      sky+=vec3(1.,.72,.46)*(.21*pow(into,40.)+.8*pow(into,384.));
      float seed=hash(gl_FragCoord.xy);
      vec2 radial=vec2(1.,0.);
      float shade=0.;
      float reach=clamp(size.y*.64/z,3.,46.);
      vec3 bleed=vec3(0.);
      // Pair opposite depth samples to reject planar surfaces.
      for(int i=0;i<${economy ? 2 : 7};i++){
        radial=mat2(-.737,.676,-.676,-.737)*radial;
        float q=(float(i)+.51+seed*.29)/${economy ? 2 : 7}.;
        float r=reach*q*q+1.;
        vec2 du=radial*r/size;
        float a=z-eyeDepth(st+du),b=z-eyeDepth(st-du);
        float s=z*r/size.y;
        vec2 delta=vec2(a,b);
        vec2 bend=delta*inversesqrt(delta*delta+vec2(s*s));
        bend*=1.-smoothstep(.34,1.87,abs(delta));
        shade+=max(0.,bend.x+bend.y-.09);
        vec3 p=texture2D(base,st+radial*(q*q*.022)*vec2(size.y/size.x,1.)).rgb;
        bleed+=max(vec3(0.),p-.82)+vec3(.9,.27,.065)*max(0.,p.r-p.b-.65);
      }
      if(focus>0.&&z>focus+.91){
        float radius=min(1.,(z-focus-.91)/6.)*size.y*.012;
        vec3 sum=c;float weight=1.;
        for(int j=1;j<${economy ? 5 : 17};j++){
          radial=mat2(-.737,.676,-.676,-.737)*radial;
          vec2 at=st+radial*radius*sqrt(float(j)/${economy ? 5 : 17}.)/size;
          float w=smoothstep(focus+.81,focus+2.,eyeDepth(at));
          sum+=texture2D(base,at).rgb*w;weight+=w;
        }
        c=mix(sum/weight,vec3(.023,.033,.051),.13);
      }
      c*=exp(-shade*${economy ? '.32' : '.103'});
      c+=bleed*${economy ? '.105' : '.036'};
      float distanceFog=max(0.,d-.87*max(0.,altitude-14.)-22.);
      float fog=1.-exp(-.000199*distanceFog*distanceFog);
      c=mix(c,sky,max(fog,smoothstep(175.,224.,d)));
      c+=vec3(.12,.059,.014)*pow(into,12.);
      c*=1.-.58*dot(st-.5,st-.5);
      float halo=1.-smoothstep(.15,.53,length((st-.5)*vec2(1.16,.78)));
      c=mix(c,mix(vec3(.004,.005,.01),c*1.35,halo),cinema*.94);
      c=max(c,vec3(0.));
      c=c*(1.+.24*c)/(1.+.93*c);
      c=mix(vec3(dot(c,vec3(.26,.62,.12))),c,1.10);
      c=pow(max(c,vec3(.0002)),vec3(1.10));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      gl_FragColor.rgb+=(seed-.5)*.017;
    }`,
  })
  post.add(new T.Mesh(new T.PlaneGeometry(2, 2), mat))
  let lastShadow = -1
  return function draw(t) {
    time.value = t
    mat.uniforms.focus.value = camera.userData.focus || 0
    mat.uniforms.cinema.value = camera.userData.cinema || 0
    renderer.getDrawingBufferSize(size.value)
    target.setSize(size.value.x, size.value.y)
    // The traveller moves through real sun shadows on the court.
    renderer.shadowMap.needsUpdate = !mobile || t - lastShadow > 0.09 || t < lastShadow
    if (renderer.shadowMap.needsUpdate) lastShadow = t
    renderer.setRenderTarget(target)
    renderer.render(scene, camera)
    const { calls, triangles } = renderer.info.render
    renderer.setRenderTarget(null)
    renderer.render(post, screen)
    return { calls, triangles }
  }
}
