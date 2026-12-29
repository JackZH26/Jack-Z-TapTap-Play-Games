import * as T from 'three'
import { world, V, C, U, rand, pi, cos, sin, floor } from '../../grove/common.js'
import { lighting } from '../../grove/light.js'
import { forest } from './woods.js'
import { meadow } from './ground.js'
import { camp } from './hearth.js'
import { actors, batch } from './actors.js'
const climate = new T.Vector4(1, 0, 0, 0)
U.vegetationCut = { value: 0 }
U.clearing = { value: 0 }
U.fireCenter = { value: new T.Vector2(1.512, -0.293) }
U.climate = { value: climate }
U.pixelScale = { value: 1 }
U.bloomSeason = { value: 0 }
const def = 'uniform vec4 climate;\n'
function paint(m) {
  const mat = m.material,
    k = mat.name
  if (!['blades', 'leaves', 'bark', 'flowers', 'granite', 'needles', 'soil', 'stone'].includes(k)) return
  if (k === 'blades') {
    const p = m.geometry.attributes.position,
      rise = new Float32Array(p.count)
    for (let i = 0; i < p.count; i++) rise[i] = p.getY(i) - p.getY(i - (i % 5))
    m.geometry.setAttribute('rise', new T.BufferAttribute(rise, 1))
  }
  const original = mat.onBeforeCompile
  mat.onBeforeCompile = (s) => {
    original(s)
    const tx = {
      blades: `
     vec3 hue=climate.x*mix(vec3(.16,.041,.018),vec3(.76,.373,.062),patchMix)+climate.y*vec3(.65,.81,1.)+climate.z*vec3(.065,.59,.252)+climate.w*mix(vec3(.038,.295,.102),vec3(.47,.553,.079),patchMix);
     vColor.rgb=mix(vColor.rgb,hue*value,.91);
     float trim=1.-smoothstep(.45,1.08,abs(position.x+.18));
     transformed.y-=rise*max(trim*.56*smoothstep(1.48,2.08,position.z),1.03*climate.y+.12*climate.w);
     transformed.xz+=flex*.116*vec2(sin(position.z*5.),cos(position.x*5.))*climate.y;`,
      flowers: `
     transformed.y-=.51*(1.-climate.z-.54*climate.w);
     vColor.rgb*=.63+.74*climate.z;`,
      leaves: `
     vec3 autumn=mix(vec3(.44,.037,.013),vec3(.99,.382,.029),patchMix);
     vec3 foliage=climate.x*autumn+climate.y*vec3(.046,.123,.19)+climate.z*vec3(.11,.55,.247)+climate.w*vec3(.041,.28,.135);
     vColor.rgb=foliage*value*.92;
     vColor.rgb=mix(vColor.rgb,vec3(.69,.81,.97)*(.75+.46*value),climate.y*smoothstep(.01,.62,normal.y+.12*patchMix));`,
      needles: `
     vColor.rgb=(vec3(.021,.095,.085)+vec3(.022,.122,.11)*value);
     vColor.rgb+=climate.y*vec3(.23,.34,.55)*smoothstep(.3,.68,normal.y);
     vColor.rgb+=climate.x*vec3(.092,.035,.01)*patchMix;`,
      bark: `
     vColor.rgb*=vec3(.71,.64,.74);
     vColor.rgb=mix(vColor.rgb,vec3(.63,.79,.98),climate.y*smoothstep(.31,.65,normal.y+.14*patchMix));
     vColor.rgb*=1.-climate.z*.34;`,
      stone: 'vColor.rgb*=.36;',
      granite: 'vColor.rgb=mix(vColor.rgb*.81,vec3(.69,.82,1.),climate.y*smoothstep(.19,.69,normal.y));',
      soil: `
    float dry=smoothstep(.81,1.85,length(position.xz-fireCenter));
    vec2 tent=abs(mat2(.887,.462,-.462,.887)*(position.xz-vec2(-2.26,-1.29)));
    float edge=max(tent.x,tent.y);
    float snow=climate.y*dry*smoothstep(1.,1.39,edge);
    float lift=snow*smoothstep(1.54,2.98,length(position.xz))*smoothstep(1.24,1.6,edge);
    transformed.y+=lift*(.085+.081*patchMix);
    float moss=smoothstep(.0,.075,vColor.g-vColor.r*.85);
    vColor.rgb=mix(vColor.rgb,vec3(.24,.105,.035)*(.65+.55*patchMix),moss*climate.x);
    vColor.rgb=mix(vColor.rgb*vec3(.46,.47,.49)*(1.-.44*climate.z),vec3(.57,.717,.871)*(.7+.38*patchMix),snow);
    vColor.rgb*=.5+.5*smoothstep(.25,1.25,length(position.xz-vec2(-2.26,-1.29)));
   `,
    }[k]
    s.vertexShader =
      'uniform vec2 fireCenter; uniform float clearing;\n' +
      def +
      (k === 'blades' ? 'attribute float rise;\n' : '') +
      s.vertexShader.replace(
        '#include <project_vertex>',
        `
   float patchMix=.5+.242*sin(position.x*2.35+position.z*1.64+position.y*1.55)+.244*cos(position.x*4.1+2.1*position.z-2.78*position.y);
   float value=clamp(dot(vColor.rgb,vec3(.74,2.29,.65)),.015,1.5);
   ${tx}
   ${
     ['blades', 'flowers', 'granite', 'soil'].includes(k)
       ? `
     float circle=clearing*(1.-smoothstep(4.6,5.25,length((position.xz-vec2(0.,.71))*vec2(1.,1.5))));
     ${k === 'soil' ? 'transformed.y-=lift*(.085+.081*patchMix)*circle;' : 'transformed.y-=circle*.77;'}
   `
       : ''
   }
   #include <project_vertex>`,
      )
    const plant = ['bark', 'leaves', 'needles'].includes(k)
    if (plant)
      s.fragmentShader =
        'uniform float vegetationCut;\n' +
        s.fragmentShader.replace(
          '#include <clipping_planes_fragment>',
          `
    #include <clipping_planes_fragment>
    if(vViewPosition.z<vegetationCut) discard;
  `,
        )
    s.fragmentShader =
      'uniform vec2 fireCenter;\n' +
      def +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
    ${
      k === 'soil'
        ? `
     vec2 loc=vGarden.xz;
     vec2 puddle=loc*2.7+vec2(.4,.7);
     float pool=smoothstep(.25,.74,.55*sin(puddle.x+puddle.y)+.62*cos(puddle.x*1.5-puddle.y*.22)+.26*sin(puddle.y*3.+puddle.x));
     float spec=pow(max(0.,dot(reflect(normalize(vGarden-cameraPosition),vec3(0,1,0)),normalize(vec3(fireCenter.x,.78,fireCenter.y)-vGarden))),32.);
     vec2 rings=loc*2.;
     float phase=fract(clock*1.32+fract(sin(dot(floor(rings),vec2(12.41,86.76)))*783.19));
     float r=length(fract(rings)-.5);
     float hoop=(1.-smoothstep(.008,.038,abs(r-.44*phase)))*(1.-phase);
     outgoingLight+=climate.z*pool*(vec3(.039,.086,.14)*(.3+1.6*hoop)+vec3(1.,.364,.045)*spec*.8);
     outgoingLight*=1.-.4*exp(-dot(loc-vec2(.134,1.1),loc-vec2(.134,1.1))*4.)-.3*exp(-dot(loc-vec2(-.75,.94),loc-vec2(-.75,.94))*6.);
     outgoingLight=mix(outgoingLight,outgoingLight*(1.-.055*sand-.05*speck),climate.y);
    `
        : ''
    }
    ${
      k === 'blades' || k === 'leaves'
        ? `
      float glow=pow(max(0.,dot(normalize(vGarden-cameraPosition),normalize(vec3(1.,3.,-4.)))),5.);
      outgoingLight+=diffuseColor.rgb*glow*vec3(.18,.17,.22);
    `
        : ''
    }
    #include <opaque_fragment>`,
      )
  }
}
function sky() {
  const back = world.getObjectByName('Procedural cloud sky').material
  back.fragmentShader =
    def +
    back.fragmentShader.replace(
      'gl_FragColor=vec4(c,1.);',
      `
   float d=length(D-normalize(vec3(.008,.108,-1.)));
   vec3 skyTint=climate.x*vec3(.81,.63,1.07)+climate.y*vec3(.76,.99,1.18)+climate.z*vec3(.42,.87,.95)+climate.w*vec3(.89,.57,1.19);
   c*=skyTint;
   c+=vec3(.38,.56,.69)*exp(-d*6.)*(1.-.7*climate.z);
   c=mix(c,vec3(.98,.954,.813),(.98-.47*climate.z)*(1.-smoothstep(.045,.0465,d)));
   gl_FragColor=vec4(pow(max(c,vec3(.001)),vec3(2.15)),1.);`,
    )
  const lake = world.getObjectByName('Rippling lake').material
  lake.fragmentShader =
    def +
    lake.fragmentShader.replace(
      'gl_FragColor=vec4(c,1.);',
      `
   c+=vec3(.28,.43,.61)*pow(max(0.,dot(R,normalize(vec3(.052,.133,-1.)))),68.)*smoothstep(.48,.78,wave);
   c=mix(c,vec3(.31,.45,.58)*(.95+.06*wave),climate.y);
   gl_FragColor=vec4(pow(max(c,vec3(.001)),vec3(2.15)),1.);`,
    )
}
function air() {
  const g = new T.BufferGeometry()
  const v = new Float32Array(2250 * 3)
  for (let i = 0; i < v.length; i++) v[i] = rand(-6.8, 6.8)
  g.setAttribute('position', new T.BufferAttribute(v, 3))
  const mat = new T.ShaderMaterial({
    uniforms: U,
    transparent: true,
    depthWrite: false,
    vertexShader: `
 uniform float clock,pixelScale;uniform vec4 shelter;
 uniform vec4 climate;
 varying float a;
 varying float rain;
 void main(){
   float f=fract(position.x*31.+position.y*6.7);
   vec3 p=position;
   rain=step(.34,f);
   float speed=rain>.5?5.3:.74+f*1.6;
   p.y=mod(position.y-speed*clock,7.7);
   p.x+=(rain>.5?-.16*p.y:.67*sin(clock+position.z));
   vec4 q=modelViewMatrix*vec4(p,1.);
   gl_Position=projectionMatrix*q;
   gl_PointSize=clamp((rain>.5?135.:20.+119.*f)*pixelScale/-q.z,1.,max(3.,pixelScale*33.));
   a=(rain>.5?climate.z*.65:climate.y*.9)*smoothstep(1.65,3.66,-q.z);
   a*=smoothstep(.0,.46,p.y);
   vec2 tent=abs(mat2(.887,.462,-.462,.887)*(p.xz-vec2(-2.26,-1.29)));
   if(p.y<shelter.y && length(p.xz-shelter.xz)<shelter.w*.93)a=0.;
   if(tent.y<1.22 && p.y+1.38*tent.x<1.68)a=0.;
 }`,
    fragmentShader: `
 varying float a,rain;
 void main(){
  vec2 p=gl_PointCoord-.5;
  p.x-=.16*p.y;
  p.x*=mix(1.,13.,rain);
  gl_FragColor=vec4(.68,.856,1.,a*(1.-smoothstep(.06,.48,length(p))));
 }`,
  })
  const p = new T.Points(g, mat)
  p.frustumCulled = false
  world.add(p)
  // Small, folded leaves tumble down in front of the canopy, then settle on the slope.
  let leaf = new T.BufferGeometry()
  leaf.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [
        0, 0, -1, -0.54, 0.08, -0.23, -0.34, 0.12, 0.52, 0, 0, 1, 0.46, 0.08, 0.3, 0.52, 0.16, -0.27, 0,
        -0.18, 0,
      ],
      3,
    ),
  )
  leaf.setIndex([0, 1, 6, 1, 2, 6, 2, 3, 6, 3, 4, 6, 4, 5, 6, 5, 0, 6])
  leaf.computeVertexNormals()
  const lmat = new T.MeshLambertMaterial({ side: T.DoubleSide })
  lmat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace(
      '#include <begin_vertex>',
      `
    #include <begin_vertex>
    transformed*=smoothstep(.72,2.05,length((modelViewMatrix*instanceMatrix)[3].xyz));
   `,
    )
  }
  const leaves = new T.InstancedMesh(leaf, lmat, 386),
    seeds = []
  world.add(leaves)
  leaves.frustumCulled = false
  const work = new T.Object3D()
  for (let j = 0; j < leaves.count; j++) {
    let x = rand(-5, 5),
      z = rand(-4.4, 4.6)
    seeds.push([x, z, rand(0, 7), rand(0.034, 0.102)])
    leaves.setColorAt(j, C([0xe7852b, 0xe24918, 0xffb13e, 0xaf3620][j % 4]))
  }
  return (t) => {
    leaves.visible = climate.x > 0.01
    p.visible = climate.y + climate.z > 0.01
    if (!leaves.visible) return
    seeds.forEach(([x, z, seed, size], j) => {
      const drop = j < 106 ? (seed + t * 0.651) % 7 : 0
      const px = x + sin(drop * 1.8 + seed) * 0.37,
        pz = z + 0.23 * cos(seed + drop * 3)
      let k = climate.x * T.MathUtils.smoothstep(Math.hypot(px, pz - 1), 0.8, 1.54)
      if (Math.hypot(px + 2.26, pz + 1.29) < 1.73) k *= T.MathUtils.smoothstep(drop, 1.62, 1.93)
      if (drop) k *= T.MathUtils.smoothstep(drop, 0, 0.36)
      work.position.set(px, floor(px, pz) + 0.02 + drop, pz)
      work.rotation.set(sin(drop * 4) * 1.35, seed + drop * 3, 0.98 * sin(drop * 3))
      work.scale.setScalar(k * size)
      work.updateMatrix()
      leaves.setMatrixAt(j, work.matrix)
    })
    leaves.instanceMatrix.needsUpdate = true
  }
}
// Thin complete blades and sprays on touch devices, keeping the silhouettes
// near the camp. Reuse the same seed and positions as the full forest.
function thinFoliage(mesh) {
  const grass = mesh.material.name === 'blades'
  if (!grass && mesh.name !== 'Individual leaf sprays') return
  const g = mesh.geometry,
    idx = g.index.array,
    p = g.attributes.position
  const stride = grass ? 9 : 6
  let n = 0
  for (let i = 0; i < idx.length; i += stride) {
    const v = idx[i]
    const distant = Math.hypot(p.getX(v), p.getZ(v)) > 3.9 || p.getY(v) > 3.5
    if (distant && (i / stride) % 2) continue
    for (let j = 0; j < stride; j++) idx[n++] = idx[i + j]
  }
  g.setDrawRange(0, n)
}
export function build(mobile) {
  const update = lighting(mobile)
  sky()
  forest()
  meadow()
  world.getObjectByName('Mountain ridges').scale.y = 0.46
  world.traverse((n) => {
    if (n.isMesh) {
      paint(n)
      if (mobile) thinFoliage(n)
    }
  })
  const grass = world.getObjectByName('Wind grass'),
    flowers = world.getObjectByName('Buttercups and anemones')
  const fire = camp(),
    hero = actors(),
    particles = air()
  batch(world.getObjectByName('Hearth'))
  const [key, fill] = world.children.filter((n) => n.isDirectionalLight)
  const hemi = world.children.find((n) => n.isHemisphereLight)
  Object.assign(key.shadow.camera, { left: -4.4, right: 4.4, top: 4.4, bottom: -4.4, near: 2, far: 31 })
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.radius = 2.2
  key.shadow.normalBias = 0.009
  const rim = new T.DirectionalLight(0xb8dbff, 1.62)
  rim.position.set(4, 3, -4)
  world.add(rim)
  function blend(colors) {
    let c = C(0)
    for (let i = 0; i < 4; i++) c.add(C(colors[i]).multiplyScalar(climate.getComponent(i)))
    return c
  }
  function render(t, phase, transition) {
    let a = Math.floor(phase) % 4,
      b = (a + 1) % 4,
      x = T.MathUtils.smoothstep(phase % 1, 0.66, 1)
    climate.set(0, 0, 0, 0)
    climate.setComponent(a, 1 - x)
    climate.setComponent(b, x)
    if (transition) climate.lerp(transition.start, 1 - transition.mix)
    update(t, 23 / 24)
    const snow = climate.y,
      rain = climate.z
    grass.visible = snow < 0.999
    flowers.visible = snow < 0.999
    U.bloomSeason.value = climate.w
    U.sway.value = 0.88 - 0.59 * snow + 0.36 * rain - 0.4 * climate.w
    world.fog.color.copy(blend([0x30375b, 0x3b597f, 0x285363, 0x23274b]))
    world.fog.density = 0.052 + 0.012 * snow + 0.019 * rain - 0.007 * climate.w
    key.position.set(-3, 7, -4).setLength(16)
    key.color.copy(blend([0xa9bafd, 0xb1dfff, 0x83c9cd, 0xa7a0f8]))
    key.intensity = 1.3 + 0.28 * snow
    hemi.color.copy(key.color)
    hemi.groundColor.setHex(0x76628e)
    hemi.intensity = 0.94
    rim.color.copy(key.color)
    rim.intensity = 1.68
    fill.intensity = 0.55
    fill.color.setHex(0xffeadb)
    fill.position.set(1, 2, 4)
    fire(t, climate.w)
    hero.animate(t)
    particles(t)
  }
  return { render, hero, climate }
}
