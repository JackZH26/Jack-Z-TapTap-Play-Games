import * as T from 'three'

// Keep just the moving character's relief and distance in a small crop.
// No enemy/particle depth writes can cut holes in this view. The screen
// resolve decides how much of it to reveal, using the real scene depth.
const vertexShader = `
 #include <common>
 #include <skinning_pars_vertex>
 uniform float zBase;
 varying float relative;
 varying vec3 N,eye,silk;
 varying vec3 atlas;
 void main(){
  #include <skinbase_vertex>
  #include <beginnormal_vertex>
  #include <skinnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  #include <project_vertex>
  relative=mvPosition.z+zBase;
  #ifdef USE_SKINNING
   atlas=vec3(uv,1.);
  #else
   atlas=vec3(0.);
  #endif
  silk=color.rgb;
  N=transformedNormal;
  eye=-mvPosition.xyz;
 }
`
const fragmentShader = `
 uniform sampler2D cloth;
 varying float relative;
 varying vec3 N,eye,silk;
 varying vec3 atlas;
 void main(){
  vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
  float glint=pow(1.-clamp(dot(n,normalize(eye)),0.,1.),2.41);
  float key=.47+.43*dot(n,normalize(vec3(-.32,.71,.52)));
  // Encode cloth value and normal relief together. The far side of the
  // cape stays indigo and the silver locks still catch light through a boss.
  vec3 pigment=silk;
  if(atlas.z>.5)pigment=texture2D(cloth,atlas.xy).rgb;
  float value=sqrt(clamp(dot(pigment,vec3(.278,.603,.119)),0.,1.));
  gl_FragColor=vec4(1.,.61*key+.47*value,glint,.5+.137*relative);
 }
`
const val = (value) => ({ value })
export class Silver {
  constructor(touch) {
    const w = touch ? 256 : 384
    this.tile = new T.WebGLRenderTarget(w, w, { generateMipmaps: false, depthBuffer: true })
    this.cover = new T.Scene()
    this.cover.matrixWorldAutoUpdate = false
    this.cover.background = new T.Color(0)
    this.origin = new T.Vector3()
    this.camera = new T.PerspectiveCamera()
    this.camera.matrixAutoUpdate = false
    this.camera.matrixWorldAutoUpdate = false
    this.window = new T.Matrix4()
    this.cover.overrideMaterial = new T.ShaderMaterial({
      vertexShader,
      fragmentShader,
      side: T.DoubleSide,
      vertexColors: true,
      uniforms: { zBase: val(0), cloth: val(null) },
    })
    this.cover.overrideMaterial.defaultAttributeValues.color = [0.18, 0.012, 0.022]
    this.stroke = {
      silver: val(this.tile.texture),
      region: val(new T.Vector4()),
      contrast: val(0),
      silverZ: val(0),
      silverStep: val(1 / w),
    }
  }
  watch(gl, c, actor, s, active) {
    const { contrast, region, silverZ } = this.stroke
    contrast.value = 0
    if (!active || !actor?.ghost || !s?.p || !s.started || s.won || s.daybreak || s.fitting) return
    const p = s.p,
      b = s.boss
    const crowd = actor.obscured
    if (!b && !crowd) return
    const near = b ? 1 - T.MathUtils.smoothstep(Math.hypot(b.x - p.x, b.z - p.z), 2.17, 6.51) : 0
    if (!crowd && near <= 0) return
    const { camera: target, origin, cover, window } = this
    origin.set(p.x, 0.92 + (p.elevation || 0), p.z).applyMatrix4(c.matrixWorldInverse)
    const d = -origin.z
    if (d < 1) return
    const fx = c.projectionMatrix.elements[0],
      fy = c.projectionMatrix.elements[5]
    const k = 2.75,
      sx = d / (k * fx),
      sy = d / (k * fy),
      x = (fx * origin.x) / d,
      y = (fy * origin.y) / d
    // Crop the existing projection. Perspective, zoom and aim never change.
    window.set(sx, 0, 0, -x * sx, 0, sy, 0, -y * sy, 0, 0, 1, 0, 0, 0, 0, 1)
    target.projectionMatrix.multiplyMatrices(window, c.projectionMatrix)
    target.projectionMatrixInverse.copy(target.projectionMatrix).invert()
    target.matrixWorldInverse.copy(c.matrixWorldInverse)
    target.matrixWorld.copy(c.matrixWorld)
    target.near = c.near
    target.far = c.far
    region.value.set(0.5 + 0.5 * x, 0.5 + 0.5 * y, sx, sy)
    silverZ.value = cover.overrideMaterial.uniforms.zBase.value = d
    cover.overrideMaterial.uniforms.cloth.value = actor.mats[0].map
    contrast.value = Math.max(crowd ? 0.61 : 0, near)
    // Borrow the already posed, world-updated subtree for exactly this pass.
    // The cape, selected weapon and fitted armour keep their real transforms.
    const ghost = actor.ghost,
      was = ghost.visible
    ghost.visible = false
    cover.children.push(actor.pivot)
    try {
      gl.setRenderTarget(this.tile)
      gl.render(cover, target)
    } finally {
      cover.children.length = 0
      ghost.visible = was
    }
  }
  dispose() {
    this.tile.dispose()
    this.cover.overrideMaterial.dispose()
  }
}
export const silverSight = `
uniform sampler2D silver;
uniform vec4 region;
uniform float silverZ,contrast,silverStep;
vec3 keepSilver(vec3 col,float z,vec2 px,vec2 uv){
 vec2 t=(uv-region.xy)*region.zw+.5;
 if(contrast<=.0||any(greaterThan(abs(t-.5),vec2(.499))))return col;
 vec4 me=texture2D(silver,t);
 vec2 stepPx=max(vec2(silverStep*.83),px*region.zw*1.09);
 vec2 dx=vec2(stepPx.x,0.),dy=vec2(0.,stepPx.y);
 float around=texture2D(silver,t+dx).r+texture2D(silver,t-dx).r+
              texture2D(silver,t+dy).r+texture2D(silver,t-dy).r;
 float inward=me.r*(1.-.25*around);
 float outer=(1.-me.r)*.25*around;
 float tip=1.-smoothstep(.392,.492,max(abs(t.x-.5),abs(t.y-.5)));
 float guard=contrast*tip;
 float depth=silverZ-(me.a/max(.02,me.r)-.5)/.137;
 float under=smoothstep(.045,.212,depth-z);
 float glare=smoothstep(.68,1.84,dot(col,vec3(.43,.51,.06)));
 float ember=smoothstep(.18,.88,col.r-col.b);
 float light=guard*me.r;
 vec3 bright=vec3(.218,.654,1.05);
 vec3 edge=vec3(.275,.681,.983);
 float grade=smoothstep(.24,.923,me.g);
 vec3 cold=mix(vec3(.008,.052,.128),vec3(.379,1.18,1.49),grade*grade);
 cold+=vec3(.13,.68,.927)*me.b+.11*grade*bright;
 // Keep real albedo except where fire or an actual occluder covers it.
 vec3 cooled=min(col,vec3(.114,.144,.187)+me.g*vec3(.116,.117,.128))+cold*.094;
 col=mix(col,cooled,light*glare*.976);
 col=mix(col,cold,tip*me.r*under*.954);
 col+=light*(.092+.112*ember)*me.b*bright;
 col=mix(col,vec3(.009,.021,.042),guard*clamp(outer*1.49,0.,.86));
 col+=guard*(1.09+.38*ember)*edge*inward;
 return col;
}
`
