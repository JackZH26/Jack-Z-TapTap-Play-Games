import * as T from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'

// One full-screen pass. Sample real view-space distances to darken contact,
// and blend blurred levels of the camp lights back into the scene.
export function lens(renderer, cam, mobile) {
  const f16 =
    renderer.extensions.has('EXT_color_buffer_float') && renderer.extensions.has('OES_texture_float_linear')
  const target = new T.WebGLRenderTarget(4, 4, {
    type: f16 ? T.HalfFloatType : T.UnsignedByteType,
    depthTexture: new T.DepthTexture(4, 4, T.UnsignedIntType),
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
    samples: mobile ? 0 : Math.min(4, renderer.capabilities.maxSamples),
  })
  const uniforms = {
    beauty: { value: target.texture },
    depthMap: { value: target.depthTexture },
    size: { value: new T.Vector2() },
    frustum: { value: new T.Vector4() },
    focus: { value: 4 },
  }
  const material = new T.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: `varying vec2 tex;
   void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
    varying vec2 tex;
    uniform sampler2D beauty;
    uniform highp sampler2D depthMap;
    uniform vec2 size;
    uniform vec4 frustum;
    uniform float focus;
    vec3 viewPos(vec2 st){
      float d=textureLod(depthMap,st,0.).r;
      float z=frustum.z/(1.-d*frustum.w);
      return vec3((st-.5)*frustum.xy,-1.)*z;
    }
    vec3 tight(vec3 a,vec3 b){return abs(a.z)<abs(b.z)?a:-b;}
    float ao(vec3 p){
      if(p.z < -14.)return 1.;
      vec2 h=1./size;
      vec3 dx=tight(viewPos(tex+vec2(h.x,0))-p,viewPos(tex-vec2(h.x,0))-p);
      vec3 dy=tight(viewPos(tex+vec2(0,h.y))-p,viewPos(tex-vec2(0,h.y))-p);
      vec3 n=normalize(cross(dx,dy));
      float phi=6.283185*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      vec2 dir=vec2(cos(phi),sin(phi));
      vec2 r=clamp(.235/(-p.z*frustum.y),.007,.112)*vec2(size.y/size.x,1.);
      float occ=0.;
      const int samples=${mobile ? 9 : 18};
      for(int j=0;j<samples;j++){
        float u=(float(j)+.54)/float(samples);
        vec3 delta=viewPos(tex+dir*r*(.08+.92*u*u))-p;
        float dist=length(delta)+.0001;
        float visible=max(0.,dot(n,delta)/dist-.146);
        occ+=visible*(1.-smoothstep(.055,.396,dist))*smoothstep(.003,.016,dist);
        dir=mat2(-.737369,.67549,-.67549,-.737369)*dir;
      }
      return max(.41,1.-2.35*occ/float(samples));
    }
    void main(){
      vec3 p=viewPos(tex);
      float depth=-p.z;
      float soft=smoothstep(1.15,6.4,depth-focus);
      float nearSoft=smoothstep(.37,.82,1.-depth/focus);
      float lod=clamp(log2(size.y/720.),-.5,1.6);
      float blur=(soft*.97+nearSoft*2.1);
      vec3 c=textureLod(beauty,tex,max(0.,blur+lod*blur*.51)).rgb;
      c*=mix(vec3(.035,.008,.065),vec3(1.),ao(p));
      vec3 scatter=textureLod(beauty,tex,3.+lod).rgb*.49+
                   textureLod(beauty,tex,4.3+lod).rgb*.32+
                   textureLod(beauty,tex,5.5+lod).rgb*.19;
      vec3 light=max(scatter-.29,vec3(0));
      c+=light*.34+scatter*.035;
      // Bloom the citron pigment alone, preserving the skin and campfire.
      vec3 wide=textureLod(beauty,tex,6.1+lod).rgb;
      float lime=max(0.,scatter.g-max(.98*scatter.r,1.36*scatter.b)-.034);
      float haze=max(0.,wide.g-max(wide.r,1.3*wide.b)-.02);
      c+=vec3(.47,1.,.047)*(.38*lime+.31*haze);
      c=pow(max(vec3(.00003),c),vec3(1.056))*vec3(1.155,1.12,1.095);
      c=mix(vec3(dot(c,vec3(.22,.69,.09))),c,1.055);
      c=mix(c,vec3(.003,.004,.016),.043);
      c=min(c,vec3(.78))+vec3(.22)*(1.-exp(-max(c-.78,vec3(0))*4.54));
      gl_FragColor=vec4(max(c,vec3(.001)),1.);
      #include <colorspace_fragment>
    }`,
  })
  const quad = new FullScreenQuad(material)
  renderer.info.autoReset = false
  return function draw(world, focus) {
    renderer.info.reset()
    const w = renderer.domElement.width,
      h = renderer.domElement.height
    target.setSize(w, h)
    uniforms.size.value.set(w, h)
    const a = 2 * Math.tan((cam.fov * Math.PI) / 360)
    uniforms.frustum.value.set(a * cam.aspect, a, cam.near, 1 - cam.near / cam.far)
    uniforms.focus.value = focus
    renderer.setRenderTarget(target)
    renderer.render(world, cam)
    renderer.setRenderTarget(null)
    quad.render(renderer)
  }
}
