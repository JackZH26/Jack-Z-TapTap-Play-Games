import * as T from 'three'
import { faultMap } from './fault.js'
// One transparent draw for local flames, hot metal and upward water. Each
// plume is a set of intersecting, animated sleeves with a visible hot core.
export function plumes(scene, room, rand) {
  const id = room.id,
    sites = [],
    water = id === 13
  const add = (x, y, z, r, h, intensity = 1) => sites.push({ x, y, z, r, h, intensity })
  for (const f of [-1, 1])
    for (const k of [-1, 1]) {
      if (id === 6 && k * f < 0) add(f * 4.65, 1.588, k * 4.65, 0.55, 1.08)
      if ([12, 16].includes(id))
        add(f * (id === 12 ? 8 : 10), 1.71, k * (id === 12 ? 5.9 : 9), 0.691, id === 16 ? 2.4 : 1.71)
      if (id === 12) add(f * 6, 0.1, k * 11, 0.52, 1.13)
      if (id === 15) add(7.45 * f, 0.29, k * 5.4, 0.85, 1.41, 0.52)
      if (id === 13) {
        add(f * 8.4, 0.59, k * 7.5, 0.515, 4.58, 0.42)
        if (k > 0) add(f * 5.16, 0.045, 13, 0.727, 6.92, 0.51)
        if (f < 0) add(-14, 0.045, k * 5.16, 0.725, 6.82, 0.51)
      }
      if (id === 9) add(f * 8, 2.88, k * 6, 0.31, 1.34, 0.83)
      if (id === 14) add(f * 11.64, 0.46, k * 12.8, 1.14, 2.26, 0.58)
    }
  if (!sites.length) return
  const g = new T.BufferGeometry(),
    positions = [],
    size = [],
    detail = [],
    idx = []
  for (const q of sites) {
    for (let j = 0; j < 7; j++) {
      const n = 8,
        m = 16,
        o = positions.length / 3,
        phi = j * 2.399,
        R = j > 0 ? 0.68 : 0,
        h = j === 0 ? 1 : 0.47 + rand() * 0.51
      const cx = q.x + q.r * Math.sin(phi) * R,
        cz = q.z + q.r * Math.cos(phi) * R,
        S = rand() * 118
      for (let t = 0; t <= m; t++)
        for (let k = 0; k < n; k++) {
          positions.push(cx, q.y, cz)
          size.push(q.r * (j ? 0.35 : 0.69), q.h * h, S, q.intensity)
          detail.push((k * Math.PI * 2) / n, t / m)
          if (t < m) {
            const a = o + t * n + k,
              b = o + t * n + ((k + 1) % n)
            idx.push(a, a + n, b, b, a + n, b + n)
          }
        }
    }
  }
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('aPlume', new T.Float32BufferAttribute(size, 4))
  g.setAttribute('aLoc', new T.Float32BufferAttribute(detail, 2))
  g.setIndex(idx)
  const uniforms = {
    uClock: { value: 0 },
    uLow: { value: 0 },
    uFlux: { value: faultMap() },
    uWater: { value: water ? 1 : 0 },
    uSpirit: { value: water || id === 9 ? 1 : 0 },
  }
  const mat = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.FrontSide,
    vertexShader: `
   uniform float uClock,uWater;
   attribute vec4 aPlume;attribute vec2 aLoc;
   varying vec4 uvw;varying vec3 world;
   void main(){
    float s=aPlume.z,t=uClock*(uWater>.5?1.5:4.65)+s;
    float a=aLoc.x,h=aLoc.y;
    float f=h*(.87+.13*sin(t-.21*h))*(1.+.097*sin(4.*a+1.63*t+11.*h));
    float w=(1.-smoothstep(.09,1.,h))*(.74+.23*sin(s+t+2.2*a+11.*h)+.18*sin(1.87*t-5.*a-h*14.));
    vec3 p=position;
    p.xz+=aPlume.x*(w*vec2(sin(a),cos(a))+f*vec2(sin(1.46*t-7.*f),cos(t-5.16*f)));
    p.x+=.051*h*aPlume.y;
    if(uWater<.5){
     float gust=sin(1.19*uClock+.39*position.x)*.14+sin(1.73*uClock+.73*position.z)*.088;
     p.xz+=aPlume.y*h*h*vec2(gust+.082,.037*sin(2.*h+t*.25));
     p.y+=.118*aPlume.y*h*sin(1.76*t-5.24*h+.16*sin(4.*a));
    }
    p.y+=f*aPlume.y;
    uvw=vec4(h,t,s,aPlume.w);
    world=p;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
    fragmentShader: `
   uniform float uWater,uSpirit,uLow;uniform sampler2D uFlux;varying vec4 uvw;varying vec3 world;
   void main(){
    float h=uvw.x,t=uvw.y;
    float r=world.x*15.7+world.z*8.7;
    float wave=.57+.24*sin(h*16.45-t*2.81+r)+.15*cos(h*35.72-t*3.51-r*1.3+sin(1.39*r+2.06*t));
    float a=smoothstep(.12,.56,1.-h+.34*wave-.23)*(.24+.57*wave);
    a*=smoothstep(-.08,.17,h)*uvw.w;
    vec3 fire=mix(vec3(2.74,.73,.076),vec3(.74,.039,.006),smoothstep(.11,.66,h));
    fire+=vec3(.65,.49,.16)*max(0.,.6-h)*wave;
    // Advect fine tongues up the moving sleeves. World space avoids the
    // join artefacts of angular UVs on the crowns of the fires.
    if(uSpirit<.5&&uLow<.5){
     vec2 st=vec2(dot(world.xz,vec2(.241,.199))+.09*sin(4.69*h-.375*t),
                  .47*h-.154*t+.15*world.x-.198*world.z);
     vec4 A=texture2D(uFlux,st);
     vec4 B=texture2D(uFlux,st*vec2(2.783,1.943)+vec2(.15*A.a,.13*A.g+.109*t));
     float signal=.48*A.g+.34*A.a+.23*B.g+.15*B.a;
     float body=signal-h*.67+.14*wave+.127;
     float vivid=smoothstep(.23,.92,body);
     float skin=smoothstep(.07,.264,body);
     vec3 flame=mix(vec3(.512,.011,.001),vec3(2.66,.428,.031),vivid);
     flame+=vec3(1.293,1.41,.32)*pow(vivid,3.66);
     fire=flame*(.66+.61*B.g);
     a=uvw.w*skin*(.34+.416*signal)*smoothstep(-.026,.12,h)*(1.-smoothstep(.68,1.,h));
    }
    vec3 tide=mix(vec3(.035,.7,.48),vec3(.027,.18,.24),h);
    if(uWater>.5)tide+=vec3(.56,.75,.96)*pow(max(0.,sin(r*.58+sin(h*6.4-t+r))),8.);
    gl_FragColor=vec4(mix(fire,tide,uSpirit),a);
   }`,
  })
  const mesh = new T.Mesh(g, mat)
  mesh.frustumCulled = false
  mesh.renderOrder = 2
  scene.add(mesh)
  return (t, low) => {
    uniforms.uClock.value = t
    uniforms.uLow.value = low ? 1 : 0
    mesh.visible = true
  }
}
export function leavesOfAsh(scene, r, rand) {
  if (r.id !== 14) return
  // A curled, dog-eared surface shared by all airborne pages. Geometry is
  // deformed before instancing so the depth pass sees the same outline.
  const g = new T.PlaneGeometry(1, 1.33, 6, 8).rotateX(-Math.PI * 0.5)
  const pos = g.attributes.position
  for (let j = 0; j < pos.count; j++) {
    const x = pos.getX(j),
      z = pos.getZ(j)
    const torn = x < -0.49 ? 0.069 * Math.sin(j * 87) : 0
    const tip = Math.max(0, x - z - 0.739)
    pos.setXYZ(
      j,
      x + torn - tip * 0.38,
      0.16 * x * x + 0.145 * Math.sin(3.67 * z + 0.72 * x) + tip * tip * 2.11,
      z + x * x * 0.11 + tip * 0.31,
    )
  }
  g.computeVertexNormals()
  const m = new T.MeshStandardMaterial({ roughness: 0.91, metalness: 0, side: T.DoubleSide })
  m.customProgramCacheKey = () => 'curled-vellum-v2'
  m.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 vellum;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n vellum=vec3(uv,float(gl_InstanceID));',
      )
    s.fragmentShader =
      'varying vec3 vellum;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
   #include <color_fragment>
   vec2 p=vellum.xy,edge=abs(p-.5);
   float seed=vellum.z*.57;
   float span=.5-max(edge.x,edge.y);
   float scorch=smoothstep(.0,.243,span+.067*sin(p.x*10.+seed)*cos(p.y*14.+seed)+.082*cos(p.y*6.+seed));
   float trim=(1.-smoothstep(.0,.022,abs(span-.103)))*.49;
   vec2 textline=p*vec2(14.,11.);
   float letter=fract(sin(dot(floor(textline),vec2(7.214,8.139))+seed)*1721.21);
   float ink=step(.28,letter)*step(.43,fract(textline.y))*(1.-smoothstep(.031,.122,fwidth(p.y)));
   float body=smoothstep(.111,.152,span)*step(.12,p.y)*step(p.x,.714+.131*fract(seed+floor(textline.y)*.37));
   diffuseColor.rgb*=mix(vec3(.13,.044,.02),vec3(.936,.881,.796),scorch)*(.96-trim-.79*ink*body);
   totalEmissiveRadiance+=vec3(.64,.052,.002)*smoothstep(.46,.87,sin(seed*11.))*pow(1.-scorch,4.);
  `,
      )
  }
  const N = 65,
    mesh = new T.InstancedMesh(g, m, N),
    p = new T.Object3D(),
    seed = []
  for (let j = 0; j < N; j++) {
    seed.push([rand() * 40, rand() * 1.68 + 0.5, rand() * 0.226 + 0.09])
    mesh.setColorAt(j, new T.Color(j % 4 === 0 ? 0xd38956 : j % 3 ? 0xe3c798 : 0x875737))
  }
  mesh.castShadow = true
  mesh.frustumCulled = false
  scene.add(mesh)
  return (t, low) => {
    mesh.count = low ? 34 : N
    for (let j = 0; j < mesh.count; j++) {
      const [u, w, k] = seed[j],
        t0 = u + w * t * 0.38
      const half = (j % 2 ? 1 : -1) * 5.2,
        f = 0.55 * Math.sin(u) * 0.85
      const R = 1.37 + (j % 17) * 0.21
      const height = (40 + u + t * w * 0.64) % 8
      p.position.set(half + R * Math.cos(t0), 0.13 + height, half * 0.35 + R * Math.sin(t0) + f)
      p.scale.setScalar(k * Math.min(1, 2.5 * height, (8 - height) * 1.4))
      p.rotation.set(t0 * 2.12, u * 3.4 + t0 * 0.76, 1.42 * Math.sin(t0))
      p.updateMatrix()
      mesh.setMatrixAt(j, p.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  }
}
