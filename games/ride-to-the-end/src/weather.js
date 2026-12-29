import { skyProgram } from './sky-timing.js'
import { precipitation } from './particles.js'
import { cosmos } from './cosmos.js'
import * as T from 'three'
export const skies = [
  ['蓝风原', 0x00b9bd, 0x14cdc4, 0xffdfbf, 0],
  ['双日流沙', 0xfca974, 0xffc06b, 0xffdfac, 0.04],
  ['玫瑰星环', 0x8258a1, 0xfc8883, 0xffdca9, 0.23],
  ['太阳雨', 0x466892, 0x77cace, 0xffd6b1, 0.17, 0.77],
  ['地平巨月', 0x070b31, 0x254176, 0x97c4d9, 0.89],
  ['月海余晖', 0x151634, 0x545384, 0xfc9f92, 0.9],
  ['星河深井', 0x07071f, 0x161841, 0x7f80af, 1],
  ['极光帷幕', 0x080e33, 0x0f4661, 0x80dcbe, 0.9],
  ['雨夜长灯', 0x090d22, 0x202b49, 0x727f94, 1, 1],
  ['引力之眼', 0x02030d, 0x141526, 0xa17a65, 1],
  ['三重晨虹', 0x2f8ab6, 0x82d5ce, 0xffe4be, 0.08, 0.28],
  ['光之日冕', 0x1cb8d3, 0xafe7c9, 0xffe8b7, 0.01],
  ['无声日蚀', 0x250f31, 0x693451, 0xf7934b, 0.81],
  ['赤砂季风', 0xcc6441, 0xee8055, 0xffca7e, 0.2],
  ['蓝雪沙海', 0x456aa5, 0x82c9de, 0xfbeaf0, 0.3],
  ['逆流雨', 0x1f2451, 0x6c5ea1, 0xd487ad, 0.75, 0.76],
  ['玉环行星', 0x0f1842, 0x284875, 0x9cdcc8, 0.82],
  ['流星渡口', 0x080b29, 0x283254, 0xbf92ad, 1],
  ['天穹拱桥', 0x15203d, 0x224b6a, 0xf79e82, 0.74],
  ['琥珀涟漪', 0x582957, 0xb14d62, 0xf7ad62, 0.47],
  ['紫电之海', 0x1d123d, 0x564278, 0xd768aa, 0.93, 0.86],
  ['光柱森林', 0x101d38, 0x154564, 0x58dfdd, 0.9],
  ['星云海岸', 0x130d34, 0x553275, 0xfc8a87, 0.78],
  ['金色黎明', 0xe45c52, 0xff935c, 0xffe08b, 0.16],
]
const noise = `
float hash(vec2 p){
 vec3 v=fract(p.xyx*vec3(.1031,.1030,.0973));
 v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);
}
float n(vec2 p){
 vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
 return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+vec2(1)),b.x),b.y);
}
float fb(vec2 p){return .5*n(p)+.29*n(p*2.1)+.14*n(p*4.5)+.07*n(p*9.7);}
`
function color(i, k) {
  return new T.Color(skies[i][k]).convertLinearToSRGB()
}
export function climate(scene, sphere, sun, hemi) {
  let params = {
    snow: 0,
    reverse: 0,
    gold: 0,
    tm: 0,
    scaleV: 1,
    mode: 0,
    yaw: 0,
    night: 0,
    wet: 0,
    vis: 1,
    aspect: 1,
    highC: color(0, 1),
    midC: color(0, 2),
    lowC: color(0, 3),
    lamp: new T.Vector3(),
    forward: new T.Vector3(),
    water: 0,
  }
  const U = Object.fromEntries(Object.entries(params).map(([k, value]) => [k, { value }]))
  const universe = cosmos(scene, sphere, U, noise)
  const weatherFX = precipitation(scene, U)
  // A tiny tubular inscription at the same bearing as the lens.
  const tag = new T.Group(),
    lettering = new T.MeshBasicMaterial({ color: 0xffebce, depthWrite: false, transparent: true, fog: false })
  function stroke(points) {
    let path = new T.CatmullRomCurve3(points.map(([x, y]) => new T.Vector3(x - 1.65, y - 0.42, 0)))
    tag.add(new T.Mesh(new T.TubeGeometry(path, Math.max(3, 3 * points.length), 0.047, 6), lettering))
  }
  stroke([
    [0.9, 0.84],
    [0.58, 0.972],
    [0.24, 0.865],
    [0.083, 0.5],
    [0.23, 0.135],
    [0.61, 0.035],
    [0.93, 0.16],
    [0.93, 0.48],
    [0.57, 0.48],
  ])
  stroke([
    [1.18, 0.035],
    [1.18, 0.701],
  ])
  stroke([
    [1.18, 0.481],
    [1.35, 0.677],
    [1.57, 0.68],
  ])
  stroke(
    Array.from({ length: 14 }, (_, i) => [
      1.982 + 0.293 * Math.cos((2 * Math.PI * i) / 13),
      0.36 + 0.33 * Math.sin((2 * Math.PI * i) / 13),
    ]),
  )
  stroke([
    [2.54, 0.03],
    [2.54, 1.019],
  ])
  stroke([
    [2.54, 0.26],
    [3.03, 0.712],
  ])
  stroke([
    [2.748, 0.432],
    [3.089, 0.027],
  ])
  scene.add(tag)
  tag.name = 'Grok'
  tag.scale.setScalar(3.35)
  let current = -1,
    age = 0
  function surface(mat, road = false, animal = false) {
    if (mat.userData.sky) return
    mat.userData.sky = true
    mat.customProgramCacheKey = () => (road ? 'wet' : animal ? 'fauna' : 'sand')
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U)
      s.vertexShader =
        'varying vec3 wp;\n' +
        s.vertexShader.replace(
          '#include <worldpos_vertex>',
          '#include <worldpos_vertex>\nwp=(modelMatrix*vec4(transformed,1.)).xyz;',
        )
      s.fragmentShader =
        'varying vec3 wp;uniform float night,water,tm;uniform vec3 lamp,forward,lowC;\n' +
        noise +
        s.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
    vec3 delta=wp-lamp;
    float z=dot(delta,forward);
    float lateral=length(delta.xz-forward.xz*z);
    float angle=lateral/max(z,1.);
    float beam=(.74*exp(-38.*angle*angle)+.26*exp(-16.*angle*angle))*smoothstep(.13,4.7,z)*(1.-smoothstep(31.,119.,z));
    float verge=1.-smoothstep(2.0,6.8,lateral);
    beam*=.57+.43*verge;
    beam*=1.-smoothstep(1.3,3.2,delta.y-forward.y*z);
    beam*=.78+.22*exp(-angle*angle*86.)+.029*cos(angle*71.);
    vec3 base=outgoingLight;
    vec3 fill=mix(vec3(.024,.071,.196),pow(lowC,vec3(2.))*vec3(.061,.133,.27),.52);
    outgoingLight=mix(base,base*fill+vec3(.009,.014,.047)+beam*(base+vec3(.078)) *vec3(1.45,1.33,1.05),night);
    ${
      !road && !animal
        ? `outgoingLight*=.91+.142*n(wp.xz*.39)+.085*n(wp.xz*4.);
    float height=wp.y-lamp.y;
    float hood=smoothstep(2.8,7.,height);
    float layers=.63*fb(vec2(wp.x+wp.z*.23,wp.y*7.)*.58)+.37*n(vec2(wp.y*.42,wp.z*.062));
    outgoingLight*=1.+.32*hood*(layers-.57);
    outgoingLight+=hood*night*(.024+.06*layers)*lowC*lowC;`
        : ''
    }
    ${
      animal
        ? `// Broad reflected light and a cool key around the fur at the headlamp fringe.
    vec3 nW=inverseTransformDirection(normal,viewMatrix);
    float edge=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
    float key=smoothstep(-.47,.82,dot(nW,normalize(vec3(-.46,.77,-.39))));
    float distant=smoothstep(6.,26.,z)*(1.-smoothstep(48.,85.,z));
    vec3 downlight=vec3(.69,.83,1.)*(.53*edge*edge+.27*key);
    outgoingLight+=night*(base*vec3(.77,.79,.87)+vec3(.053,.039,.031)+downlight*(.48+.79*distant)+distant*vec3(.062,.041,.022));`
        : ''
    }
    ${
      road
        ? `
    float a=fb(wp.xz*vec2(.92,3.25));
    float wetmask=water*smoothstep(.22,.62,a);
    float glint=pow(max(.0,1.-lateral/(abs(z)*.48+1.1)),4.);
    outgoingLight=mix(outgoingLight,outgoingLight*.39+lowC*lowC*(.14+.49*glint)+vec3(.2,.22,.29)*glint*step(.67,a),wetmask);
    outgoingLight+=vec3(.55,.006,.001)*water*smoothstep(.0,1.,-z)*exp(-lateral*4.)*a;
    float width=dot(delta.xz,vec2(-forward.z,forward.x));
    float contacts=length(vec2(width*6.1,(abs(z)-.72)*2.59));
    float pooled=length(vec2((width-.18)*1.38,z*.89));
    outgoingLight*=1.-.89*(1.-smoothstep(.1,1.,contacts));
    outgoingLight*=1.-.43*(1.-smoothstep(.75,1.04,pooled));
    outgoingLight+=vec3(.42,.008,.001)*night*smoothstep(.2,.93,-z)*exp(-lateral*4.-abs(z+1.21)*1.31);
    `
        : ''
    }
    #include <opaque_fragment>`,
        )
    }
  }
  let lastChoice = null,
    from = null,
    w = null,
    progress = 1
  function reset() {
    lastChoice = null
    from = null
    w = null
    progress = 1
    current = -1
    age = 0
    U.water.value = 0
  }
  function update(d, manual, t, dt, cam, vehicle, heading, elapsed = t) {
    const { a, b, f, id } = skyProgram(elapsed)
    const target = skies.map((_, j) =>
      manual < 0 ? (j === a ? 1 - f : j === b ? f : 0) : Number(j === manual),
    )
    if (lastChoice !== manual && w) {
      from = w.slice()
      progress = 0
    }
    lastChoice = manual
    progress = Math.min(1, progress + dt / 3.25)
    const amount = T.MathUtils.smootherstep(progress, 0, 1)
    w = target.map((x, j) => (progress === 1 ? x : T.MathUtils.lerp(from[j], x, amount)))
    const ix = Array.from(w.keys()).sort((i, j) => w[j] - w[i])
    let i = manual < 0 && progress === 1 ? id : ix[0]
    U.slot.value.fromArray(ix)
    U.weights.value.fromArray(ix.map((k) => w[k])).multiplyScalar(1 / (w[ix[0]] + w[ix[1]] + w[ix[2]]))
    if (i !== current) {
      age = 0
      current = i
    }
    age += dt
    let mix = (k) => w.reduce((s, x, j) => s + (skies[j][k] || 0) * x, 0),
      night = mix(4)
    U.mode.value = i
    U.wet.value = mix(5)
    U.night.value = night
    U.snow.value = w[14]
    U.gold.value = w[23]
    U.reverse.value = w[15]
    U.water.value += (mix(5) - U.water.value) * (1 - Math.exp(-dt * (mix(5) > 0.4 ? 1.65 : 0.135)))
    U.tm.value = t
    U.aspect.value = cam.aspect
    U.yaw.value = heading
    U.lamp.value.copy(vehicle.position)
    U.forward.value.set(0, 0, -1).applyQuaternion(vehicle.quaternion)
    for (let [j, k] of ['highC', 'midC', 'lowC'].entries()) {
      let result = U[k].value.setRGB(0, 0, 0)
      for (let q = 0; q < w.length; q++) if (w[q] > 0.000001) result.add(color(q, j + 1).multiplyScalar(w[q]))
    }
    scene.fog.color
      .copy(U.lowC.value)
      .multiplyScalar(1 - 0.335 * night)
      .convertSRGBToLinear()
    scene.fog.far = 487 - 258 * w[13] - 79 * mix(5)
    let theta = universe.update(cam, d, t, w) - 0.036
    tag.visible = w[9] > 0.001 && age > 3.4 && i === 9
    tag.rotation.y = -theta
    lettering.opacity =
      T.MathUtils.smoothstep(age, 3.4, 5.1) * w[9] * T.MathUtils.smoothstep(w[9], 0.55, 0.93)
    tag.position.set(208 * Math.sin(theta), 208 * 0.077, -208 * Math.cos(theta)).add(cam.position)
    sun.intensity = 2.36 - night * 1.05 - mix(5) * 0.48
    sun.color
      .copy(scene.fog.color)
      .lerp(new T.Color(0xfff2d6), 0.58)
      .lerp(new T.Color(0x8cabf9), night * 0.92)
    hemi.intensity = 2.13 - night * 0.97
    hemi.color.set(0xfff9ee).lerp(new T.Color(0xabafff), night)
    weatherFX(dt)
    return {
      i,
      night,
      wet: mix(5),
      age,
      progress,
      cover: U.cover.value,
      moon: w[4] + w[5],
      fog: scene.fog.far,
    }
  }
  return { surface, update, reset, ready: universe.ready, upgrade: universe.upgrade, U }
}
