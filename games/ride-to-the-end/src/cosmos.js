import * as T from 'three'
import deep from './deep.glsl?raw'
import vapor from './vapor.glsl?raw'
const V = (...v) => new T.Vector3(...v),
  U = (v) => ({ value: v })
const fsHead = `
uniform float alpha,tm,night,body;
uniform vec3 lowC,source;
uniform highp sampler3D atlas;
uniform sampler2D maria,lola;
varying vec3 P,eye;
varying vec2 coord;
float relief(vec2 p){return texture2D(lola,p).r;}
float grain(vec3 p){return texture(atlas,p).g;}
float bands(float d){
 float b=.6+.17*sin(142.*d)+.075*sin(466.*d)+.08*cos(204.*d)+.055*sin(901.*d);
 return b*(.55+.45*smoothstep(1.4,1.96,d))*(1.-.91*(1.-smoothstep(.016,.041,abs(d-1.86))))*(1.-.7*smoothstep(2.21,2.33,d));
}
`
const vert = `uniform float body;uniform sampler2D lola;
varying vec3 P,eye;
varying vec2 coord;
void main(){
 coord=uv;P=position;
 if(body<.5)P*=1.+(texture2D(lola,uv).r-.459)*.019;
 eye=(modelMatrix*vec4(P,1.)).xyz-cameraPosition;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);
}`
const shade =
  fsHead +
  `
uniform vec3 viewer;
void main(){
 vec3 N=normalize(P),V=normalize(viewer-P),L=normalize(source);
 float mu=max(dot(N,V),0.),edge=1.-mu;
 vec3 col;
 if(body<.5){
  vec2 e=vec2(1./4096.,0.);
  float dx=relief(coord+e)-relief(coord-e);
  float dy=relief(coord+2.*e.yx)-relief(coord-2.*e.yx);
  vec3 tangent=normalize(cross(vec3(0,1,0),N));
  vec3 B=cross(N,tangent);
  vec3 n=normalize(N-tangent*dx*8.9-B*dy*7.94);
  vec3 raw=texture2D(maria,coord).rgb;
  vec3 ground=clamp((raw-.465)*1.53+.46,.045,1.);
  float key=dot(n,L);
  float day=smoothstep(-.062,.105,dot(N,L));
  float lam=clamp(key,0.,1.);
  vec2 towards=normalize(vec2(dot(L,tangent),dot(L,B)*.5)+.00001)*e.x;
  float lip=max(relief(coord+towards*2.)-relief(coord),.48*(relief(coord+towards*5.)-relief(coord)));
  float valley=smoothstep(.024,.149,lip-.088*lam);
  float bounce=.243+.79*pow(lam,.64)*(1.-.58*valley);
  vec3 sun=vec3(1.18,1.11,1.065)*bounce;
  vec3 earthshine=vec3(.076,.125,.243);
  col=ground*mix(earthshine,sun,day)+earthshine*(.25+.19*edge);
  col+=vec3(.44,.5,.68)*pow(edge,5.)*(.16+.68*day);
  col=mix(col,lowC,.91*exp(-max(.0,normalize(eye).y)*20.));
 }else if(body<1.5){
  float a=grain(N*.44+vec3(tm*.00044,0.,0.));
  float b=grain(N*1.6+.056*a);
  float lat=N.y+.051*(a-.5)+.014*(b-.5);
  float belt=.52+.183*sin(39.*lat)+.088*cos(98.*lat)+.043*sin(430.*lat)+.44*(a-.5);
  vec3 hot=mix(vec3(.52,.184,.115),vec3(1.,.914,.71),belt);
  vec3 cool=mix(vec3(.047,.24,.34),vec3(.75,1.,.92),belt);
  vec3 ground=mix(hot,cool,smoothstep(.5,.8,night));
  float d=-P.y/L.y,r=length((P+L*d).xz);
  float occ=(d>0.&&r>1.28&&r<2.34)?bands(r)*.79:0.;
  float key=dot(N,L);
  col=ground*(vec3(.121,.139,.26)+1.19*pow(max(0.,key),.64)*(1.-occ));
  col+=mix(vec3(.94,.52,.28),vec3(.18,.87,.92),night)*pow(edge,2.9)*(.46+.36*key);
  col+=.12*vec3(.64,.86,1.)*pow(edge,11.);
 }else if(body>2.5){
  float lit=grain(N*.71+vec3(tm*.001,0.,0.));
  col=vec3(.009,.007,.018)+vec3(.033,.028,.045)*lit+vec3(1.,.52,.22)*pow(edge,14.)*.29;
 }else{
  float f=grain(N*1.2+tm*.002),h=grain(N*5.+f*.24-tm*.003);
  col=mix(vec3(1.,.284,.051),vec3(1.27,1.08,.68),.42*f+.72*h)*(1.19-.25*edge);
 }
 gl_FragColor=vec4(col,alpha);
}`
const belt =
  fsHead +
  `
void main(){
 float r=length(P.xz);vec3 L=normalize(source);
 float sh=dot(P,L)<0.?smoothstep(.91,1.03,length(cross(P,L))):1.;
 float f=bands(r),speck=grain(P*4.)*.14;
 vec3 c=mix(vec3(.63,.45,.39),vec3(1.17,1.08,.91),f+speck)*mix(vec3(1.,.87,.84),vec3(.71,.96,1.),night);
 gl_FragColor=vec4(c*(.27+.76*sh),alpha*min(.95,1.3*f)*smoothstep(1.28,1.43,r)*(1.-smoothstep(2.28,2.34,r)));
}`
const domeVertex =
  'varying vec3 D;void main(){D=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
export function cosmos(scene, sky, uni, noise) {
  const url = (k) => window.files?.[k] || './' + k
  const data = (k) =>
    fetch(url(k))
      .then((r) =>
        k === 'lola.bin'
          ? new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
          : r.arrayBuffer(),
      )
      .then((b) => new Uint8Array(b))
  const textures = (small) =>
    Promise.all([
      data(small ? 'clouds.bin' : 'vapor.bin'),
      data(small ? 'relief.bin' : 'lola.bin'),
      new T.TextureLoader().loadAsync(url(small ? 'lunar.jpg' : 'moon.jpg')),
    ]).then(([v, h, m]) => {
      const n = small ? 48 : 96
      const tex = new T.Data3DTexture(v, n, n, n)
      tex.format = T.RGFormat
      tex.wrapS = tex.wrapT = tex.wrapR = T.RepeatWrapping
      tex.minFilter = tex.magFilter = T.LinearFilter
      tex.needsUpdate = true
      const l = new T.DataTexture(h, small ? 512 : 4096, small ? 256 : 2048, T.RedFormat)
      l.minFilter = l.magFilter = T.LinearFilter
      l.wrapS = m.wrapS = T.RepeatWrapping
      l.needsUpdate = true
      for (const x of [uni.atlas, uni.lola, uni.maria]) x.value?.dispose()
      uni.atlas.value = tex
      uni.lola.value = l
      uni.maria.value = m
    })
  const ready = textures(false)
  Object.assign(uni, {
    atlas: U(null),
    maria: U(null),
    lola: U(null),
    az: U(0),
    cover: U(0.5),
    haze: U(0),
    travel: U(0),
    moonRadius: U(0.3),
    moonDir: U(V(0, 0, -1)),
    starRotation: U(new T.Matrix3()),
    lunarWeight: U(0),
    sunDir: U(V()),
    dust: U(0),
    veil: U(0),
    slot: U(new T.Vector3()),
    weights: U(new T.Vector3()),
  })
  sky.material = new T.ShaderMaterial({
    uniforms: uni,
    vertexShader: domeVertex,
    fragmentShader: noise + deep,
    side: T.BackSide,
    depthWrite: false,
  })
  sky.renderOrder = -100
  const deck = new T.Mesh(
    new T.SphereGeometry(450, 48, 26),
    new T.ShaderMaterial({
      uniforms: uni,
      vertexShader: domeVertex,
      fragmentShader: noise + vapor,
      transparent: true,
      side: T.BackSide,
      depthWrite: false,
    }),
  )
  deck.renderOrder = -40
  scene.add(deck)
  function make(name, id) {
    let group = new T.Group()
    group.name = name
    let u = { ...uni, alpha: U(0), body: U(id), viewer: U(V()), source: U(V()) }
    let globe = new T.Mesh(
      new T.SphereGeometry(1, id === 0 ? 448 : 112, id === 0 ? 224 : 68),
      new T.ShaderMaterial({
        uniforms: u,
        vertexShader: vert,
        fragmentShader: shade,
        transparent: true,
        depthWrite: false,
      }),
    )
    globe.name = name + ' surface'
    globe.renderOrder = -60
    group.add(globe)
    if (id === 1) {
      // Split at the line of nodes so that the far half of the torus passes behind the planet.
      for (let i = 0; i < 2; i++) {
        const geo = new T.RingGeometry(1.28, 2.34, 224, 4, Math.PI * i, Math.PI)
        geo.rotateX(-Math.PI / 2)
        let disc = new T.Mesh(
          geo,
          new T.ShaderMaterial({
            uniforms: u,
            vertexShader: vert,
            fragmentShader: belt,
            side: T.DoubleSide,
            depthWrite: false,
            transparent: true,
            forceSinglePass: true,
          }),
        )
        disc.renderOrder = i ? -59 : -61
        group.add(disc)
      }
    }
    scene.add(group)
    return (cam, x, y, r, a, weight, t, light, tilt = 0) => {
      group.visible = weight > 0.0002
      if (!group.visible) return
      let dist = id === 1 ? 960 : 980,
        angle = a + x
      group.scale.setScalar(dist * Math.sin(r))
      if (id === 0) {
        // The lunar mesh stays behind the terrain. A shared astronomical frame
        // keeps the craters, crescent of light and sky glow together during turns.
        group.position.copy(uni.moonDir.value).multiplyScalar(dist).add(cam.position)
        group.quaternion.copy(cam.quaternion)
        group.rotateX(y - 0.083)
        group.rotateY(-Math.PI / 2 + 0.06 - x + 0.003 * Math.sin(t * 0.043))
        light.applyQuaternion(cam.quaternion)
      } else {
        group.position
          .set(Math.sin(angle) * Math.cos(y), Math.sin(y), -Math.cos(angle) * Math.cos(y))
          .multiplyScalar(dist)
          .add(cam.position)
        group.rotation.set(id === 1 ? 0.57 : 0, -angle, tilt, 'YZX')
      }
      group.updateMatrixWorld()
      u.alpha.value = weight
      u.viewer.value.copy(group.worldToLocal(cam.position.clone()))
      u.source.value.copy(light).applyQuaternion(group.quaternion.clone().invert())
    }
  }
  const moon = make('Lunar relief', 0),
    gas = make('Ringed planet', 1),
    sun = make('Sun', 2),
    second = make('Companion sun', 2),
    eclipse = make('Occulter', 3),
    halo = make('Halo sun', 2)
  function update(cam, d, t, w) {
    let wide = T.MathUtils.smoothstep(cam.aspect, 0.52, 1.45)
    // Solve the angular radius from the projected upper limb. The chase camera
    // changes FOV at speed and near herds; neither should make the moon breathe.
    const lens = Math.tan((0.5 * cam.fov * Math.PI) / 180)
    const elevation = 0.5 - (0.427 - 0.027 * wide)
    const drift = 0.007 * cam.matrixWorld.elements[8]
    const x = 2 * (-0.023 + drift) * lens * cam.aspect,
      y = 2 * elevation * lens
    const latitude = Math.atan(y)
    const radius = Math.atan(2 * (0.367 + 0.064 * wide) * lens) - latitude
    uni.moonDir.value.set(x, y, -1).normalize().applyQuaternion(cam.quaternion)
    uni.starRotation.value.setFromMatrix4(cam.matrixWorldInverse)
    // Other celestial events keep their own azimuth along the road.
    let a = -0.105 * Math.sin(d * 0.0063 - 0.52) - 0.058 * Math.cos(d * 0.015 + 0.25)
    let yaw = uni.yaw.value
    let bearing = 0.31 * a - (0.88 - 0.13 * wide) * yaw

    uni.az.value = bearing
    uni.moonRadius.value = radius
    uni.travel.value = d
    deck.position.copy(cam.position)
    let k = w[4] + w[5]
    let plan = w[2] + w[16],
      solar = w[1] + w[23]
    let clouds = 2 * (1 - w.reduce((s, f) => s + f * f, 0) + 2 * (0 - w[4] * w[5]))
    let gap = Math.min(1, clouds)
    let opacity = (z) => T.MathUtils.smoothstep(z, 0.17, 0.855)
    uni.lunarWeight.value = k
    moon(cam, Math.atan(x), latitude, radius, 0, opacity(k), t, V(-0.686, 0.195, 0.674))
    gas(cam, 0.024, 0.207, 0.117, bearing, opacity(plan), t, V(-0.77, 0.45, 0.48), -0.275)
    let sy = 0.102 + 0.022 * w[1]
    sun(cam, 0.066, sy, 0.076 + 0.055 * w[23], bearing, opacity(solar), t, V(0, 0, 1))
    second(cam, -0.132, 0.193, 0.027, bearing, opacity(w[1]), t, V(0, 0, 1))
    eclipse(cam, 0.04, 0.196, 0.117, bearing, opacity(w[12]), t, V(0, 0, 1))
    halo(cam, 0, 0.195, 0.061, bearing, opacity(w[11]), t, V(0, 0, 1))
    uni.sunDir.value.set(Math.sin(bearing - 0.45), 0.45, -Math.cos(bearing - 0.45)).normalize()
    uni.cover.value =
      0.439 +
      w[0] * 0.055 +
      0.36 * uni.wet.value -
      0.187 * (w[2] + w[16] + w[12]) -
      0.109 * (w[10] + w[11] + w[18] + w[19] + w[1] + w[23]) +
      0.096 * w[14] -
      0.253 * k -
      0.27 * (w[9] + w[6] + w[17]) -
      0.16 * (w[7] + w[21]) -
      0.092 * (w[10] + w[19] + w[1] + w[23])
    uni.cover.value += Math.max(0, 0.678 - uni.cover.value) * gap * gap
    uni.dust.value = w[13]
    uni.veil.value = w[20]
    return bearing
  }
  return { update, ready }
}
