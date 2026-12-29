import * as T from 'three'
import { rand } from './rng.js'
// A camera-centred sliding volume. World positions stay fixed relative to
// the road while the rider moves through the rain, snow and windblown sand.
export function precipitation(scene, U) {
  const random = rand(76015)
  function layer(flakes) {
    let n = flakes ? 1950 : 3640,
      seed = new Float32Array(n * 4)
    for (let i = 0; i < n * 4; i++) seed[i] = random()
    let g = new T.InstancedBufferGeometry()
    g.copy(new T.IcosahedronGeometry(1, 0))
    g.instanceCount = n
    g.setAttribute('seed', new T.InstancedBufferAttribute(seed, 4))
    let drift = { value: new T.Vector3() }
    let m = new T.ShaderMaterial({
      uniforms: { ...U, drift, flakes: { value: flakes ? 1 : 0 } },
      transparent: true,
      depthWrite: false,
      vertexShader: `
   attribute vec4 seed;
   uniform float tm,wet,dust,gold,snow,reverse,flakes,night;
   uniform vec3 drift;
   varying vec4 rgba;
   void main(){
    vec3 box=vec3(31.,14.,35.);
    vec3 center=mod(seed.xyz*box+drift-cameraPosition+box*.5,box)-box*.5;
    float d=length(center),s=seed.w;
    float depthFade=smoothstep(.49,2.,d)*(1.-smoothstep(9.,16.,d));
    float fade=depthFade*(1.-smoothstep(5.5,7.,abs(center.y)));
    vec3 col,axis;
    vec3 p=position;
    if(flakes<.5){
     col=mix(vec3(.89,.96,1.),vec3(.66,.82,1.),night);
     axis=normalize(vec3(-.18,1.-2.*reverse,.018));
     vec3 across=normalize(cross(axis,vec3(0.,0.,1.)));
     p=(across*p.x+cross(axis,across)*p.z)*(.0042+.007*s)+axis*p.y*(.096+s*.19);
     fade*=wet*(.22+.29*s);
    }else{
     float w=sin(tm*1.8+s*171.);
     center.xz+=vec2(.23*w,.24*cos(tm*1.7+s*151.));
     col=mix(vec3(.89,.95,1.),vec3(1.,.75,.38),gold);
     col=mix(col,vec3(.99,.54,.24),dust);
     p*=.009+s*.024;
     p.x*=1.+2.88*dust;
     fade*=(snow+gold+dust)*(.66+.24*w);
    }
    gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(center+p),1.);
    rgba=vec4(col,fade*(.71+.29*normal.y));
   }`,
      fragmentShader: `varying vec4 rgba;void main(){gl_FragColor=rgba;}`,
    })
    let o = new T.Mesh(g, m)
    o.name = flakes ? 'Windborne particles' : 'Rain streaks'
    o.frustumCulled = false
    o.visible = false
    o.renderOrder = 401
    scene.add(o)
    return (dt) => {
      o.visible = (flakes ? U.snow.value + U.gold.value + U.dust.value : U.wet.value) > 0.001
      if (!o.visible) return
      let p = drift.value
      p.x += dt * (flakes ? -0.48 - 8 * U.dust.value : 2.4)
      p.y += dt * (flakes ? -0.98 + 2.15 * U.gold.value : -13.2 + 26.4 * U.reverse.value)
      p.z += dt * (flakes ? 0.25 : -0.26)
      p.set(p.x % 31, p.y % 14, p.z % 35)
    }
  }
  let rain = layer(false),
    snow = layer(true)
  return (dt) => {
    rain(dt)
    snow(dt)
  }
}
