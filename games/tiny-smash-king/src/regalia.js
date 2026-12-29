import * as T from 'three'

// Use the island sky and a warm ground reflection, plus broad specular
// strips. All lobes live in world space, so they run across the barrel
// when the player turns or throws it. No per-frame reflection pass.
function polished(sky, hex, dome = 0) {
  const color = new T.Color(hex)
  const mat = new T.ShaderMaterial({
    name: 'Polished gold',
    uniforms: { ...sky, metalTint: { value: color }, dome: { value: dome } },
    vertexShader: `
      varying vec3 normalW,eye;
      varying vec2 facePoint;
      uniform float dome;
      void main(){
        vec3 n=normal;
        facePoint=position.xz;
        // The circular striking faces have a shallow convex finish.
        if(abs(n.y)>.99)n+=vec3(position.x,0.,position.z)*dome;
        normalW=(vec4(normalMatrix*n,0.)*viewMatrix).xyz;
        vec4 pos=modelMatrix*vec4(position,1.);
        eye=cameraPosition-pos.xyz;
        gl_Position=projectionMatrix*viewMatrix*pos;
      }`,
    fragmentShader: `
      varying vec3 normalW,eye;
      varying vec2 facePoint;
      uniform sampler2D clouds;
      uniform vec3 metalTint,haze;
      uniform float moon,dome;
      float band(float x,float w){
        return 1.-smoothstep(w*.54,w+fwidth(x)*.68,abs(x));
      }
      void main(){
        vec3 N=normalize(normalW),V=normalize(eye),R=reflect(-V,N);
        float vn=clamp(dot(V,N),0.,1.);
        float edge=pow(1.-vn,4.);
        vec2 uv=vec2(atan(R.x,-R.z)*.63661977+.43,mix(.196,.074,moon)+asin(clamp(R.y,0.,1.))*.735);
        vec3 sky=textureLod(clouds,uv,3.).rgb;
        float y=R.y+.09*R.x;
        float lit=smoothstep(-.07,.08,y);
        vec3 lower=vec3(.52,.305,.19)+.54*pow(max(-R.y,0.),1.7);
        vec3 upper=vec3(.57,.61,.67)+sky*sky*.8+haze*.28;
        vec3 env=mix(lower,upper,lit);
        env*=1.-.51*band(y+.115,.108);
        float window=dot(R,normalize(vec3(.81,-.23,.32)));
        float shine=.95*band(window-.23,.105)+.43*band(window-.425,.038);
        shine*=smoothstep(-.58,.19,R.y);
        shine+=.44*band(y-.32,.055)+.19*band(y+.58,.12);
        float sun=clamp(dot(R,normalize(vec3(-.52,.89,.57))),0.,1.);
        shine+=2.1*pow(sun,92.)+.45*pow(sun,9.);
        float key=max(0.,dot(N,normalize(vec3(-.53,.96,.49))));
        vec3 reflected=mix(metalTint,vec3(1.),edge*.84);
        vec3 c=reflected*(env*.84+vec3(.17+.25*key))+.018*sky*lit;
        c+=mix(reflected,vec3(1.,.94,.77),.68)*shine;
        c+=vec3(.56,.51,.33)*edge;
        if(dome>.0)c+=vec3(.38,.21,.06)*band(length(facePoint)-.319,.008);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  })
  mat.color = color
  return mat
}

export function royalGear(body, grip, sky) {
  const gold = polished(sky, 0xffb509),
    honey = polished(sky, 0xf89904)
  const cap = polished(sky, 0xffc316, 0.89),
    mint = polished(sky, 0x72dfbd)
  mint.name = 'Mint alloy'
  grip.traverse((m) => {
    if (!m.isMesh) return
    const c = m.material.color.getHex()
    if (c === 0xfff6eb) return // original enamel stars
    m.material =
      c === 0x83d6b7 || c === 0xa4e6bd ? mint : c === 0xffda19 ? cap : c === 0xffad00 ? honey : gold
  })

  // One closed ring with a rolled lower edge, scalloped lip and an inner
  // wall. Each bead and bezel is baked into the same draw as the band.
  const crown = new T.Group()
  crown.name = 'Crown'
  crown.position.set(0, 0.588, 0)
  crown.scale.z = 0.87
  body.add(crown)
  const buckets = new Map()
  const ruby = new T.MeshPhongMaterial({
    color: 0xf20b36,
    emissive: 0x390207,
    shininess: 85,
    specular: 0xffdde3,
    flatShading: true,
  })
  const aqua = new T.MeshPhongMaterial({
    color: 0x00c7df,
    emissive: 0x041c24,
    shininess: 80,
    specular: 0xd3ffff,
    flatShading: true,
  })
  const goldRim = polished(sky, 0xffce38)
  const add = (material, geo) => {
    const pieces = buckets.get(material) || []
    const g = geo.index ? geo.toNonIndexed() : geo
    pieces.push(g)
    buckets.set(material, pieces)
  }
  const n = 8,
    res = 16,
    sections = n * res
  const { PI, sin, cos } = Math
  const coords = [],
    idx = []
  const polar = (a, r, y) => [r * sin(a), y, r * cos(a)]
  for (let i = 0; i < sections; i++) {
    const a = (i * 2 * PI) / sections,
      u = Math.abs((2 * (i % res)) / res - 1)
    const h = 0.144 + (0.146 + 0.069 * cos(a) ** 8) * u ** 2.24
    const r = 0.344 + h * 0.206
    const profile = [
      [0.335, -0.008],
      [r, h - 0.013],
      [r - 0.007, h],
      [r - 0.029, h],
      [r - 0.036, h - 0.013],
      [0.31, -0.008],
    ]
    for (let j = 0; j < 6; j++) {
      coords.push(...polar(a, ...profile[j]))
      const k = 6 * i + j,
        v = 6 * i + ((j + 1) % 6)
      idx.push(k, (k + 6) % (6 * sections), v, v, (k + 6) % (6 * sections), (v + 6) % (6 * sections))
    }
  }
  const band = new T.BufferGeometry()
  band.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  band.setIndex(idx)
  band.computeVertexNormals()
  add(gold, band)
  for (const [y, r, w] of [
    [0.003, 0.342, 0.023],
    [0.063, 0.352, 0.012],
  ]) {
    add(goldRim, new T.TorusGeometry(r, w, 8, 64).rotateX(PI / 2).translate(0, y, 0))
  }
  for (let i = 0; i < n; i++) {
    const a = (i * PI * 2) / n,
      centre = i % 4 === 0,
      h = centre ? 0.359 : 0.292
    add(
      goldRim,
      new T.SphereGeometry(centre ? 0.051 : 0.041, 12, 8).translate(...polar(a, 0.33 + 0.206 * h, h)),
    )
    if (i % 4 === 2) continue
    const s = centre ? 0.081 : 0.055
    for (const [metal, k, r] of [
      [goldRim, 1.29, 0.381],
      [centre ? ruby : aqua, 1, 0.404],
    ]) {
      const gem = new T.OctahedronGeometry(1, 0).scale(s * 0.86 * k, s * 1.16 * k, 0.052 * k)
      add(metal, gem.rotateY(a).translate(...polar(a, r, centre ? 0.169 : 0.133)))
    }
  }
  for (const [material, parts] of buckets) {
    const merged = new T.BufferGeometry()
    for (const key of ['position', 'normal']) {
      const values = []
      for (const p of parts) values.push(...p.attributes[key].array)
      merged.setAttribute(key, new T.Float32BufferAttribute(values, 3))
    }
    const m = new T.Mesh(merged, material)
    crown.add(m)
    for (const p of parts) p.dispose()
  }
  return crown
}
