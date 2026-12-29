import * as T from 'three'
import { recover } from './assets'
import atlasURL from './atlas'

// A compact, local mip of each environment and both surface maps is ready
// without another round trip. Swapping in the 4K sky won't reset the wash.
const atlas = new Image()
atlas.src = atlasURL
const atlasReady = atlas.decode().then(
  () => true,
  () => false,
)
function preview(site) {
  const crop = (x, y, w, h, plain) => {
    const frame = document.createElement('canvas')
    frame.width = w
    frame.height = h
    const ctx = frame.getContext('2d')
    if (atlas.naturalWidth) ctx.drawImage(atlas, x, site * 256 + y, w, h, 0, 0, w, h)
    else {
      ctx.fillStyle = plain
      ctx.fillRect(0, 0, w, h)
    }
    return new T.CanvasTexture(frame)
  }
  return [
    crop(0, 0, 512, 256, '#8094a1'),
    crop(512, 0, 128, 128, '#766b61'),
    crop(512, 128, 128, 128, '#8080c1'),
  ]
}
import { runoffMap } from './drain'
import { scenery } from './surroundings'
const V = T.Vector3
const vertex = `
varying vec4 clip;
varying vec3 v;
void main(){
 vec4 a=modelMatrix*vec4(position,1.);v=a.xyz;
 gl_Position=projectionMatrix*viewMatrix*a;
 clip=gl_Position;
}`
const shared = `
varying vec3 v;
uniform float site,captureRadius,energy;
uniform sampler2D worldMap;
vec2 sphere(vec3 a){
 vec3 d=normalize(a);
 return vec2(atan(d.z,d.x)*.159154943+.5,asin(clamp(d.y,-1.,1.))*.318309886+.5);
}
// Place the panorama on a distant cylinder, with the capture point at eye level.
// The floor clips the bottom half and blends into the cylinder beyond the car.
vec3 world(vec3 ray){
 vec3 orig=cameraPosition;
 orig.xz*=min(.44,.55*captureRadius/max(.01,length(orig.xz)));
 orig.y=1.63+.445*(orig.y-1.63);
 vec3 o=orig-vec3(0.,1.63,0.);
 float b=dot(ray.xz,o.xz),a=max(.00001,dot(ray.xz,ray.xz));
 float c=dot(o.xz,o.xz)-captureRadius*captureRadius;
 float distanceToWall=(sqrt(max(.01,b*b-a*c))-b)/a;
 vec3 q=o+ray*distanceToWall;
 // Limit near-ceiling parallax on upward rays.
 q=mix(q,ray*captureRadius,.45*smoothstep(.28,.84,abs(ray.y)));
 vec2 u=sphere(q);
 vec2 dx=dFdx(u),dy=dFdy(u);
 dx.x=fract(dx.x+.5)-.5;dy.x=fract(dy.x+.5)-.5;
 vec3 p=textureGrad(worldMap,u,dx,dy).rgb;
 return p*energy*(1.+.52*smoothstep(.47,.96,p.g));
}`
const skyFrag =
  shared +
  `
void main(){
 gl_FragColor=vec4(world(normalize(v-cameraPosition)),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
const ground =
  shared +
  `
varying vec4 clip;
uniform vec3 carDim;
uniform vec2 axle;
uniform vec3 runPoint;
uniform mat4 sunSpace;
uniform sampler2D paving,surface,mirror,shade,drainage;
uniform float time,pool,soapPool,surfaceScale,sunStrength;
float h2(vec2 p){vec3 k=fract(vec3(p.xyx)*.1031);k+=dot(k,k.yzx+33.33);return fract((k.x+k.y)*k.z);}
float noise2(vec2 p){
 vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(h2(i),h2(i+vec2(1.,0.)),u.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.)),u.x),u.y);
}
float shadeAt(vec3 p,float r){
 vec2 q=(sunSpace*vec4(p,1.)).xy*.5+.5;
 float result=texture2D(shade,q).r*2.;
 for(int k=0;k<8;k++){
  float a=float(k)*2.399963;
  result+=texture2D(shade,q+vec2(cos(a),sin(a))*(.5+float(k)*.105)*r).r;
 }
 return mix(result*.1,1.,smoothstep(.464,.5,max(abs(q.x-.5),abs(q.y-.5))));
}
float boxRange(vec2 a,vec2 b){vec2 d=abs(a)-b;return length(max(d,vec2(0.)))+min(max(d.x,d.y),0.);}
float around(float d,float r){return 1.-smoothstep(.37*r,r,abs(d));}
void main(){
 vec2 p=v.xz;
 vec3 look=normalize(v-cameraPosition);
 vec2 u=p*surfaceScale+.328;
 vec3 far=world(look);
 vec3 base=texture2D(paving,u).rgb;
 vec3 detail=texture2D(surface,u).rgb;
 vec2 slope=detail.rg*2.-1.;
 float rough=detail.b;
 float dirt=noise2(p*.64),grit=noise2(p*18.),fine=noise2(p*73.);
 float lump=noise2(p*2.43),spatter=h2(floor(p*519.));
 float seams=dot(base,vec3(.213,.714,.073));
 float d=boxRange(p,carDim.xz*vec2(.442,.43));
 float outside=boxRange(p,site<.5?vec2(4.87,5.45):site<1.5?vec2(3.42,8.3):site<3.5?vec2(5.9,6.03):vec2(4.07,5.35));
 float border=site<1.5?smoothstep(-.03,1.,outside):smoothstep(-1.52,.829,outside);
 // Patina, dense tarmac and moss remain in the joints, even after wetting.
 if(site<.5){
  base=base*vec3(2.83,3.12,3.35)+vec3(.031,.026,.021);
  base*=.72+.45*dirt+.15*grit;
  border=smoothstep(-.064,.056,outside+.04*lump);
 }else if(site<1.5){
  base*=vec3(.44,.56,.71)*(.77+.4*dirt);
  float marking=max(around(p.x+2.85,.051),around(p.x-2.824,.068)*step(.31,fract(.234*p.y)));
  base=mix(base,vec3(.52,.5,.413),marking*.83*(.3+grit*.6));
 }else if(site<3.5){
  float joint=min(abs(fract(p.x/3.57+.5)-.5),abs(fract((p.y+.64)/3.57+.5)-.5));
  float stripe=around(abs(p.x)-1.758,.069)+around(p.y+3.27,.05)*step(abs(p.x),1.793);
  vec3 lineColor=site<2.5?vec3(.785,.754,.665):vec3(.937,.533,.057);
  base=site<2.5?base*vec3(.61,.58,.633)+vec3(.142):base*vec3(1.14,1.202,1.366)+vec3(.112,.108,.097);
  base=mix(base,lineColor,min(1.,stripe)*(.58+.41*grit)*smoothstep(.05,.26,fine));
  base*=1.-.54*around(joint,.0021);
 }else{
  border=smoothstep(-.7,.093,outside+.392*lump+.05*grit);
  base=base*vec3(.75,.86,.79);
 }
 // The panorama is the far wall. Pixels between the lens and the car always
 // come from the ground mesh, even when the camera backs out past the bay.
 float camRadius=max(.001,length(cameraPosition.xz));
 float behind=dot(-p,cameraPosition.xz)/camRadius;
 float distant=smoothstep(.58,3.93,behind);
 border*=distant;
 float apron=site<.5?smoothstep(.01,.12,outside):site<1.5?1.-smoothstep(-3.47,-3.26,p.x):0.;
 if(apron>0.){
  vec2 tileIndex=vec2((p.x+.18)/1.12,(p.y+.21)/1.12);
  vec2 gutter=abs(fract(tileIndex+.5)-.5);
  float blocks=min(gutter.x,gutter.y);
  float striae=.11*noise2(p*vec2(18.,94.));
  vec3 path=site<.5?vec3(.253,.243,.219):vec3(.088,.112,.142);
  path*=.63+.31*dirt+.144*lump+.115*grit+.111*fine+.15*h2(floor(tileIndex+.5))+striae;
  path*=1.-.44*around(blocks,.005);
  base=mix(base,path,apron);
  rough=mix(rough,.815,apron);
 }
 float dirtyTrack=around(abs(p.x-.05*sin(p.y))-.832,.158)*(.32+.68*grit)*smoothstep(.25,.49,dirt);
 base*=1.-dirtyTrack*.329*(1.-smoothstep(.0,2.7,outside));
 // Three scales of erosion make the water line follow rough and recessed areas.
 vec2 fluid=texture2D(drainage,p*.1+.5).rg*(1.-smoothstep(4.52,5.,max(abs(p.x),abs(p.y))));
 float runoff=smoothstep(.043,.623,fluid.r+.06*(grit-.5));
 float edge=d-.177-.71*runoff+.171*(rough-.61)+.43*(lump-.5)+.126*(grit-.5)+.052*(fine-.5)+.67*(dirt-.59);
 float channel=abs(.837-p.y+.177*sin(p.x*2.87)+.117*noise2(p*3.))-.024-.073*pool;
 float bank=min(edge,channel+max(0.,abs(p.x)-2.28)+.23*(1.-pool));
 float bath=(1.-smoothstep(-.044,.062,bank))*(1.-.52*smoothstep(.77,1.,rough+dot(slope,slope)*.6));
 float damp=max(.84*runoff,1.-smoothstep(-.05,.727,edge));
 float spots=smoothstep(.637,.69,.45*dirt+.268*lump+.282*grit+.022*spatter);
 float wet=max(max(bath,damp*.63),spots*.71);
 float street=site>.5&&site<1.5?1.:0.;
 wet=max(wet,street*.34)*(1.-.758*apron);
 float ripple=length(p-runPoint.xz);
 float wake=runPoint.y*exp(-2.*ripple)*sin(ripple*60.-time*16.);
 vec2 flow=vec2(.051*sin(24.*p.x-2.*time+p.y*11.),.072*sin(21.*p.y+17.*p.x+1.21*time))*.11*pool;
 vec2 bumps=slope*(1.-bath*.81)*.49+flow+vec2(.009,.024)*wake;
 vec3 n=normalize(vec3(bumps.x,1.,bumps.y));
 float fres=pow(1.-abs(dot(look,n)),3.);
 vec2 q=clip.xy/clip.w*.5+.5;
 // Mirrored camera preserves the horizontal camera basis. Its vertical basis flips.
 vec2 sc=vec2(q.x,1.-q.y)+bumps*vec2(.051,.126)+vec2(spatter-.5)*(1.-bath*.78)*.008;
 vec3 mir=texture2D(mirror,clamp(sc,.001,.999)).rgb;
 vec3 env=texture2D(worldMap,sphere(reflect(look,n))).rgb*energy;
 float crop=smoothstep(.478,.511,max(abs(sc.x-.5),abs(sc.y-.5)));
 mir=mix(mir,env,crop);
 float blot=noise2(p*1.021+vec2(7.))*.59+.28*noise2(p*4.6)+.13*grit;
 float sun=shadeAt(v,.0021+(.001+.002*min(1.,max(0.,d))));
 float shadeMass=1.-(1.-sun)*sunStrength;
 float leaves=(site>3.5?1.:site<.5?.59:0.)*smoothstep(.973,4.,length(p));
 float projected=1.-.53*leaves*smoothstep(.41,.512,blot);
 vec3 lit=base*(1.01+.083*spatter-.56*wet)*(1.-.25*dot(slope,vec2(-.41,.88)));
 lit*=shadeMass*projected;
 float amount=(.019+.28*fres)*(.23+.77*(1.-rough)) +wet*(.076+fres*.29)+bath*(.18+.193*fres)+.04*street;
 vec3 col=mix(lit,mir,clamp(amount,0.,.79));
 // Broad underbody penumbra with separate footprints at the four wheel contacts.
 vec2 tires=vec2(abs(p.x)-carDim.x*.429,min(abs(p.y-axle.x),abs(p.y-axle.y)));
 float wheel=length(tires*vec2(.98,1.18));
 float contact=smoothstep(-.147,.511,d);
 col*=mix(.12,1.,contact)*mix(.094,1.,smoothstep(.068,.337,wheel));
 float foamHead=smoothstep(.087,.71,fluid.g+.147*(grit-.5)+.21*(lump-.5));
 float streamEdge=abs(fluid.g+.17*(grit-.5)+.141*(lump-.5)-.196+.039*sin(p.x*5.+time*.51));
 float suds=(around(streamEdge,.107)*(.644+.45*grit)+foamHead*(.31+.471*smoothstep(.39,.63,blot)))*(.632+.63*fine);
 col=mix(col,vec3(.773,.795,.829)*(.65+.35*spatter)*shadeMass,clamp(suds,0.,.965)*smoothstep(.018,.083,fluid.g)*(.31+.69*contact));
 gl_FragColor=vec4(mix(col,far,border),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`

export function stage(scene, renderer, camera, light, rim, hemi) {
  const skyLens = new T.PerspectiveCamera(),
    sunLens = new T.OrthographicCamera(-7.82, 7.82, 7.82, -7.82, 0.1, 48)
  const reflection = new T.WebGLRenderTarget(256, 256, { depthBuffer: true })
  const shadow = new T.WebGLRenderTarget(1024, 1024, { depthBuffer: true })
  const ink = new T.MeshBasicMaterial({ color: 0x000000, side: T.DoubleSide })
  const water = runoffMap()
  const uv = {
    drainage: { value: water.map },
    mirror: { value: reflection.texture },
    shade: { value: shadow.texture },
    sunSpace: { value: new T.Matrix4() },
    site: { value: 0 },
    energy: { value: 1 },
    captureRadius: { value: 18 },
    surfaceScale: { value: 0.304 },
    sunStrength: { value: 0.51 },
    paving: { value: null },
    surface: { value: null },
    worldMap: { value: null },
    carDim: { value: new V() },
    axle: { value: new T.Vector2() },
    runPoint: { value: new V() },
    time: { value: 0 },
    pool: { value: 0 },
    soapPool: { value: 0 },
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(74, 40, 20),
    new T.ShaderMaterial({
      uniforms: uv,
      vertexShader: vertex,
      fragmentShader: skyFrag,
      side: T.BackSide,
      depthWrite: false,
    }),
  )
  sky.renderOrder = -9
  sky.visible = false
  sky.frustumCulled = false
  const floor = new T.Mesh(
    new T.PlaneGeometry(124, 124),
    new T.ShaderMaterial({ uniforms: uv, vertexShader: vertex, fragmentShader: ground }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.y = -0.002
  floor.visible = false
  scene.add(sky, floor)
  let current = -1,
    dirty = true,
    version = 0,
    env,
    background,
    accents,
    previous = '',
    lastPaint = -1000
  const loader = new T.TextureLoader()
  function locationFor(c) {
    water.reset(c.site)
    uv.carDim.value.set(c.W, c.Y, c.L)
    uv.pool.value = uv.soapPool.value = 0
    uv.runPoint.value.set(0, 0, 0)
    uv.axle.value.set(c.L / 2 - c.overhang, c.L / 2 - c.overhang - c.wheelbase)
    dirty = true
    if (current === c.site) return
    current = c.site
    const i = current,
      stamp = ++version
    let full = false
    scene.userData.stableSite = -1
    function apply([tex, p, n], detailed = true) {
      if (stamp !== version) {
        tex.dispose()
        p.dispose()
        n.dispose()
        return
      }
      const canvas = document.createElement('canvas')
      canvas.width = 1024
      canvas.height = 512
      const ctx = canvas.getContext('2d')
      ctx.drawImage(tex.image, 0, 0, 1024, 512)
      const map = new T.CanvasTexture(canvas)
      map.colorSpace = T.SRGBColorSpace
      map.mapping = T.EquirectangularReflectionMapping
      tex.colorSpace = p.colorSpace = T.SRGBColorSpace
      p.wrapS = p.wrapT = n.wrapS = n.wrapT = tex.wrapS = T.RepeatWrapping
      p.anisotropy = n.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8)
      const old = [env, background, uv.paving.value, uv.surface.value]
      scene.environment = env = map
      scene.userData.sky = background = tex
      uv.worldMap.value = tex
      uv.paving.value = p
      uv.surface.value = n
      old.forEach((t) => t?.dispose())
      if (!accents || uv.site.value !== i) {
        if (accents) {
          scene.remove(accents)
          accents.dispose()
        }
        accents = scenery(i)
        scene.add(accents)
      }
      if (detailed) {
        full = true
        scene.userData.stableSite = i
      }
      sky.visible = floor.visible = true
      uv.site.value = i
      uv.energy.value = [1.42, 2.14, 1.02, 1.07, 1.2][i]
      uv.surfaceScale.value = [0.39, 0.281, 0.3, 0.268, 0.337][i]
      uv.captureRadius.value = [17.1, 17.5, 11.32, 14.38, 13.2][i]
      uv.sunStrength.value = [0.63, 0.34, 0.31, 0.38, 0.6][i]
      light.position.set(
        ...[
          [-4.5, 8, 4.5],
          [-2.4, 7, 1.8],
          [-1, 7, 2],
          [1.9, 7, -2.5],
          [-5, 7.5, -1.6],
        ][i],
      )
      light.color.set([0xfff4d6, 0xcfdfff, 0xf6f6ff, 0xfff3ec, 0xffecc9][i])
      light.intensity = [2.31, 1.71, 1.31, 1.42, 2.124][i]
      rim.intensity = [0.87, 1.25, 0.51, 0.74, 0.83][i]
      rim.color.set([0xc4dcff, 0xffceb0, 0xece9de, 0xdceeff, 0xd1e5fb][i])
      hemi.intensity = [0.61, 0.79, 0.46, 0.69, 0.7][i]
      hemi.groundColor.set([0x8d7462, 0x665e55, 0x968572, 0x998777, 0x706757][i])
      scene.environmentIntensity = [1.075, 1.38, 0.894, 0.854, 1.02][i]
      renderer.toneMappingExposure = [1.036, 1.287, 1.04, 1.023, 1.115][i]
      dirty = true
    }
    if (atlas.complete && atlas.naturalWidth) apply(preview(i), false)
    else
      atlasReady.then(() => {
        if (stamp === version && !full) apply(preview(i), false)
      })
    Promise.all(
      ['', 'p', 'n'].map((f) =>
        recover(
          () => loader.loadAsync('./' + i + f + '.webp'),
          () => version === stamp,
        ),
      ),
    )
      .then((list) => {
        if (list.some((t) => !t)) list.forEach((t) => t?.dispose())
        else apply(list)
      })
      .catch((e) => {
        console.warn('The wash bay did not finish loading.', e)
        if (stamp === version) current = -1
      })
  }
  function beforeDraw(gun, changing, now) {
    if (!floor.visible) return
    const coords =
      camera.position
        .toArray()
        .map((t) => t.toFixed(3))
        .join('/') +
      '_' +
      camera.fov +
      '_' +
      camera.aspect
    const was = gun.visible
    gun.visible = false
    floor.visible = false
    if (dirty) {
      sunLens.position.copy(light.position).normalize().multiplyScalar(18)
      sunLens.lookAt(0, 0, 0)
      sunLens.updateMatrixWorld()
      uv.sunSpace.value.multiplyMatrices(sunLens.projectionMatrix, sunLens.matrixWorldInverse)
      sky.visible = false
      accents.children.forEach((g) => {
        g.visible = true
      })
      scene.overrideMaterial = ink
      const bg = scene.background
      scene.background = new T.Color(0xffffff)
      renderer.setRenderTarget(shadow)
      renderer.render(scene, sunLens)
      scene.overrideMaterial = null
      scene.background = bg
      sky.visible = true
      previous = ''
      dirty = false
    }
    accents.follow(camera)
    if (previous !== coords || (changing && now - lastPaint > 100) || now - lastPaint > 820) {
      previous = coords
      lastPaint = now
      skyLens.copy(camera)
      skyLens.position.y = -camera.position.y
      const f = camera.getWorldDirection(new V())
      f.y *= -1
      skyLens.lookAt(skyLens.position.clone().add(f))
      renderer.setRenderTarget(reflection)
      renderer.render(scene, skyLens)
    }
    renderer.setRenderTarget(null)
    gun.visible = was
    floor.visible = true
  }
  const resize = (w, h) => {
    reflection.setSize(Math.max(1, Math.round(w * 0.662)), Math.max(1, Math.round(h * 0.662)))
    previous = ''
  }
  function runoff(on, soap, point, dt) {
    water.tick(on ? point : null, soap, dt)
    uv.time.value += dt
    if (on && point) {
      uv.pool.value = Math.min(1, uv.pool.value + dt * (soap ? 0.081 : 0.051))
      uv.soapPool.value = T.MathUtils.clamp(uv.soapPool.value + dt * (soap ? 0.138 : -0.012), 0, 1)
      uv.runPoint.value.set(point.x, 1, point.z)
    }
    uv.runPoint.value.y *= Math.exp(-dt * 2.67)
  }
  return { locationFor, beforeDraw, resize, runoff }
}
