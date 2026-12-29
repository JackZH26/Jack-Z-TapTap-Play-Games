import * as T from 'three'
import { Silver, silverSight } from './silver.js'
import { volumeUniforms, prepareVolume, vapour, dissolve } from './penumbra.js'

// Resolve the HDR scene once; downsample and blur light before filmic mapping.
// Labels, controls and captions remain physical CSS pixels above this pass.
const vertexShader = `
varying vec2 uv0;
void main(){uv0=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`
const quad = () => {
  const q = new T.BufferGeometry()
  q.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3))
  return q
}
const uniform = (value) => ({ value })
const shader = (uniforms, fragmentShader, toneMapped = false) =>
  new T.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader: 'varying vec2 uv0;\n' + fragmentShader,
    depthTest: false,
    depthWrite: false,
    toneMapped,
  })
const extract = `
uniform sampler2D color;
uniform vec2 offset;
vec3 sampleLight(vec2 delta){
 vec3 c=clamp(texture2D(color,uv0+delta).rgb,vec3(0.),vec3(12.));
 float lum=max(max(c.r,c.g),c.b);
 float s=smoothstep(.57,2.25,lum);
 return c*s;
}
void main(){
 vec2 x=vec2(offset.x,0.),y=vec2(0.,offset.y);
 vec3 glow=sampleLight(vec2(0.))*.28;
 glow+=.18*(sampleLight(x+y)+sampleLight(x-y)+sampleLight(y-x)+sampleLight(-x-y));
 gl_FragColor=vec4(glow,1.);
}`
const blur = `
uniform sampler2D source;
uniform vec2 dir;
void main(){
 vec3 a=.169*texture2D(source,uv0).rgb;
 a+=.280*(texture2D(source,uv0+dir*1.434).rgb+texture2D(source,uv0-dir*1.434).rgb);
 a+=.118*(texture2D(source,uv0+dir*3.37).rgb+texture2D(source,uv0-dir*3.37).rgb);
 a+=.0175*(texture2D(source,uv0+dir*5.24).rgb+texture2D(source,uv0-dir*5.24).rgb);
 gl_FragColor=vec4(a,1.);
}`
const finish =
  silverSight +
  dissolve +
  `
uniform sampler2D color,depth,glow,wide;
uniform vec2 tanFov,px;
uniform float near,far,amount,quality,edgeFilter;
uniform vec3 shade;
float distanceAt(vec2 uv){
 float z=textureLod(depth,uv,0.).x;
 return far*near/(far-z*(far-near));
}
vec3 loc(vec2 p,float r){return vec3((p*2.-1.)*tanFov,-1.)*r;}
float ao(vec2 o,float z){
 vec3 center=loc(o,z);
 vec3 a=dFdx(center),b=dFdy(center);
 vec3 N=normalize(cross(a,b));
 float s=0.;
 if(z>=far*.97||max(abs(a.z),abs(b.z))>.425)return 1.;
 // A metre in view space sets the tap radius, not a resolution-dependent px count.
 vec2 radius=.41/(tanFov*z);
 vec2 spin=vec2(.948683,.316228);
 mat2 rot=mat2(-.73737,.67549,-.67549,-.73737);
 for(int i=0;i<12;i++){
  float u=(float(i)+1.)/12.;
  vec2 p=clamp(o+spin*(.065+.935*u*u)*radius,px,1.-px);
  float d=distanceAt(p);
  vec3 delta=loc(p,d)-center;
  float gap=length(delta)+.001;
  float f=max(0.,(dot(N,delta)-.018)/gap-.089);
  s+=f*(1.-smoothstep(.05,1.01,gap));
  spin=rot*spin;
 }
 return max(.46,exp(-.415*s));
}
// Single-sample mobile HDR keeps its memory budget. Resolve steep diagonal
// edges in the scene colour only. Hardware depth, controls and lettering
// never use filtered samples.
float valueOf(vec3 c){
 float l=dot(c,vec3(.228,.692,.08));
 return l/(l+.31);
}
vec3 antialias(vec2 u,vec3 c){
 vec3 nw=texture2D(color,u+px*vec2(-1.,1.)).rgb, ne=texture2D(color,u+px).rgb;
 vec3 sw=texture2D(color,u-px).rgb, se=texture2D(color,u+px*vec2(1.,-1.)).rgb;
 vec4 y=vec4(valueOf(nw),valueOf(ne),valueOf(sw),valueOf(se));
 float v=valueOf(c);
 float lo=min(v,min(min(y.x,y.y),min(y.z,y.w)));
 float hi=max(v,max(max(y.x,y.y),max(y.z,y.w)));
 float delta=hi-lo;
 if(delta<max(.047,.188*hi))return c;
 vec2 g=vec2(y.x+y.y-y.z-y.w,y.x+y.z-y.y-y.w);
 float edge=max(abs(g.x),abs(g.y));
 if(edge<.042)return c;
 vec2 dir=px*g/(edge+.033);
 vec3 sum=texture2D(color,u-.527*dir).rgb+texture2D(color,u+.527*dir).rgb;
 vec3 nearMix=sum*.5;
 vec3 longMix=.624*nearMix+.188*(texture2D(color,u-1.47*dir).rgb+texture2D(color,u+1.47*dir).rgb);
 float outLuma=valueOf(longMix);
 vec3 pick=outLuma<lo||outLuma>hi?nearMix:longMix;
 float conserve=1.-.53*smoothstep(.31,.61,abs(valueOf(pick)-v));
 return mix(c,pick,smoothstep(.072,.238,delta)*conserve*.834);
}
void main(){
 vec2 u=uv0;
 vec3 col=texture2D(color,u).rgb;
 if(edgeFilter>.5)col=antialias(u,col);
 float z=distanceAt(u);
 float occ=1.;
 if(quality>1.5)occ=ao(u,z);
 // A narrow and a wide penumbra keep candle flames legible at walking scale.
 vec3 light=texture2D(glow,u).rgb*.18+texture2D(wide,u).rgb*.139;
 vec2 norm=2.*(u-.5);
 float corners=dot(norm,norm);
 float vignette=1.-.32*smoothstep(.28,1.98,corners);
 float lum=dot(col,vec3(.229,.676,.095));
 col=mix(vec3(lum),col,1.087);
 col=max(col,vec3(0.))*occ;
 col=mix(col,col*shade,.21*(1.-smoothstep(.06,.34,lum)));
 vec3 airLight=integrateAir(u,z);
 col=col*(1.-clamp(dot(airLight,vec3(.51,1.06,.52)),.0,.198))+.82*airLight;
 col+=light*amount;
 col=keepSilver(col,z,px,u)*vignette;
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 gl_FragColor.rgb+=vec3((grain-.5)*.0077);
}`
const V = () => new T.Vector2()
export class Finish {
  constructor(gl, touch) {
    this.gl = gl
    this.touch = touch
    this.supported = gl.extensions.has('EXT_color_buffer_float')
    if (!this.supported) return
    this.scene = new T.Scene()
    this.camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    const common = { type: T.HalfFloatType, depthBuffer: false, stencilBuffer: false }
    this.solid = new T.WebGLRenderTarget(1, 1, {
      ...common,
      depthBuffer: true,
      depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
    })
    this.shroud = new T.WebGLRenderTarget(1, 1, common)
    this.mist = shader(volumeUniforms(this.solid.depthTexture), vapour)
    this.streaks = [1, 2, 3, 4].map(() => new T.WebGLRenderTarget(1, 1, common))
    const [seed, middle, blur0, blur1] = this.streaks
    const color = uniform(this.solid.texture)
    this.light = shader({ color, offset: uniform(V()) }, extract)
    this.soft = shader({ source: uniform(null), dir: uniform(V()) }, blur)
    this.silver = new Silver(touch)
    this.compose = shader(
      {
        ...this.silver.stroke,
        veil: uniform(this.shroud.texture),
        puffPx: uniform(V()),
        color,
        depth: uniform(this.solid.depthTexture),
        glow: uniform(seed.texture),
        wide: uniform(blur1.texture),
        tanFov: uniform(V()),
        px: uniform(V()),
        near: uniform(0.12),
        far: uniform(105),
        amount: uniform(1),
        edgeFilter: uniform(0),
        shade: uniform(new T.Color()),
        quality: uniform(2),
      },
      finish,
      true,
    )
    this.mesh = new T.Mesh(quad(), this.light)
    this.mesh.frustumCulled = false
    this.scene.add(this.mesh)
  }
  size(w, h, q) {
    this.active = this.supported && q > 0
    if (!this.active) {
      if (this.supported) {
        this.solid.setSize(1, 1)
        this.shroud.setSize(1, 1)
        for (const g of this.streaks) g.setSize(1, 1)
      }
      return
    }
    this.q = q
    const samples = this.touch ? 0 : q > 1 ? Math.min(4, this.gl.capabilities.maxSamples) : 0
    if (this.solid.samples !== samples) {
      this.solid.dispose()
      this.solid.samples = samples
    }
    this.compose.uniforms.edgeFilter.value = samples === 0 && q >= 2 ? 1 : 0
    this.solid.setSize(w, h)
    const m = q === 1 ? 6 : this.touch ? 5 : 4
    this.shroud.setSize(Math.max(1, Math.ceil(w / m)), Math.max(1, Math.ceil(h / m)))
    this.compose.uniforms.puffPx.value.set(1 / this.shroud.width, 1 / this.shroud.height)
    const n = q === 1 ? 5 : 3
    for (const [j, g] of this.streaks.entries()) {
      const div = j < 2 ? n : 2 * n
      g.setSize(Math.max(1, Math.ceil(w / div)), Math.max(1, Math.ceil(h / div)))
    }
    this.light.uniforms.offset.value.set((n * 0.26) / w, (n * 0.26) / h)
    this.compose.uniforms.px.value.set(1 / w, 1 / h)
  }
  prime() {
    if (!this.active) return
    const previous = this.mesh.material,
      gl = this.gl,
      target = gl.getRenderTarget()
    try {
      for (const mat of [this.light, this.soft, this.mist, this.compose]) {
        gl.setRenderTarget(mat === this.compose ? null : this.streaks[0])
        this.mesh.material = mat
        gl.compile(this.scene, this.camera)
      }
    } finally {
      this.mesh.material = previous
      gl.setRenderTarget(target)
    }
  }
  bind() {
    if (this.active) this.gl.setRenderTarget(this.solid)
  }
  paint(mat, target) {
    this.mesh.material = mat
    this.gl.setRenderTarget(target)
    this.gl.render(this.scene, this.camera)
  }
  filter(source, target, x, y) {
    const data = this.soft.uniforms
    data.source.value = source.texture
    data.dir.value.set(x / source.width, y / source.height)
    this.paint(this.soft, target)
  }
  show(c, view, actor, s, active) {
    if (!this.active) return
    const [seed, middle, blur0, blur1] = this.streaks
    this.silver.watch(this.gl, c, actor, s, active)
    prepareVolume(this.mist.uniforms, c, view, this.q, this.touch)
    this.paint(this.mist, this.shroud)
    this.paint(this.light, seed)
    this.filter(seed, middle, 1, 0)
    this.filter(middle, seed, 0, 1)
    this.filter(seed, blur0, 3.61, 0)
    this.filter(blur0, blur1, 0, 1.82)
    const u = this.compose.uniforms,
      t = Math.tan((c.fov * Math.PI) / 360)
    u.tanFov.value.set(t * c.aspect, t)
    u.near.value = c.near
    u.far.value = c.far
    u.quality.value = this.q
    u.shade.value.setRGB(0.87, 0.93, 1.18)
    u.amount.value = view.r.id === 16 ? 1.22 : view.r.id === 4 ? 0.96 : 0.81
    this.paint(this.compose, null)
  }
  dispose() {
    if (!this.supported) return
    this.silver.dispose()
    this.solid.dispose()
    this.shroud.dispose()
    this.mist.uniforms.air.value.dispose()
    this.streaks.forEach((x) => x.dispose())
    for (const mat of [this.light, this.soft, this.mist, this.compose]) mat.dispose()
    this.mesh.geometry.dispose()
  }
}
