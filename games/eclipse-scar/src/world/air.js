import * as T from 'three'
import { plumes, leavesOfAsh } from './embers.js'
import { v, TAU } from './geometry.js'
let flareTexture
export function hazeMap() {
  if (flareTexture) return flareTexture
  const n = 128,
    raw = new Uint8Array(n * n * 4)
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const k = (i + j * n) * 4,
        r = Math.hypot((i + 0.5) / n - 0.5, (j + 0.5) / n - 0.5) * 2
      raw[k] = raw[k + 1] = raw[k + 2] = 255
      raw[k + 3] = Math.max(
        0,
        Math.min(
          255,
          255 *
            (Math.exp(-4 * r * r) * 0.36 + 0.36 * Math.exp(-16 * r * r) + 0.36 * Math.exp(-128 * r * r)) *
            (1 - r * r),
        ),
      )
    }
  const t = new T.DataTexture(raw, n, n)
  t.magFilter = t.minFilter = T.LinearFilter
  t.needsUpdate = true
  flareTexture = t
  return t
}
export function cloudMat(col, opacity = 0.5) {
  return new T.SpriteMaterial({
    map: hazeMap(),
    color: col,
    opacity,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
}
export function atmosphere(scene, r, p, lamps, rand) {
  const rain = p[7] === 'rain',
    snow = p[7] === 'snow',
    fire = p[7] === 'fire',
    fog = p[7] === 'mist'
  const u = { t: { value: 0 }, stretch: { value: rain ? 1 : 0 } }
  const geo = new T.BufferGeometry(),
    N = rain ? 3200 : snow ? 2050 : 990
  const points = [],
    data = [],
    clrs = []
  const cold = new T.Color(rain ? 0xacc6df : snow ? 0xeafaff : fire ? 0xff812e : p[6])
  for (let i = 0; i < N; i++) {
    const x = (rand() - 0.5) * r.w * 2.12,
      z = (rand() - 0.5) * r.h * 2.12,
      y = rand() * 14
    const speed = (0.5 + 0.8 * rand()) * (rain ? 21 : snow ? 1.61 : fire ? -1.8 : -0.38)
    const sz = (rain ? 0.013 : snow ? 0.051 : 0.042) * (0.41 + rand())
    const h = rand() * TAU,
      c = cold.clone().multiplyScalar(0.4 + rand() * 0.92)
    for (let j = 0; j < (rain ? 2 : 1); j++) {
      points.push(x, y, z)
      data.push(speed, sz, h, j)
      clrs.push(c.r, c.g, c.b)
    }
  }
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geo.setAttribute('aSeed', new T.Float32BufferAttribute(data, 4))
  geo.setAttribute('col', new T.Float32BufferAttribute(clrs, 3))
  const mat = new T.ShaderMaterial({
    uniforms: u,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
  uniform float t;uniform float stretch;
  attribute vec4 aSeed;attribute vec3 col;
  varying vec4 tint;
  void main(){
   vec3 loc=position;
   float time=t*aSeed.x,h=mod(loc.y-time,14.);
   float phase=aSeed.z+time*.07;
   loc.y=h+stretch*aSeed.w*.42;
   loc.x+=stretch>.5?-.215*loc.y:sin(t+phase)*.67;
   loc.z+=stretch>.5?-.032*loc.y:.41*cos(.7*t+phase);
   vec4 mv=modelViewMatrix*vec4(loc,1.);
   gl_Position=projectionMatrix*mv;
   gl_PointSize=clamp(aSeed.y*1350./max(.1,-mv.z),1.,7.);
   float light=smoothstep(.0,.18,h)*(1.-smoothstep(5.,12.,h));
   tint=vec4(col,light*(stretch>.5?.24-.16*aSeed.w:.27+.19*sin(phase+t*2.)));
  }`,
    fragmentShader: `
  uniform float stretch;varying vec4 tint;
  void main(){
   float f=1.;
   if(stretch<.5)f=1.-smoothstep(.08,.5,length(gl_PointCoord-.5));
   gl_FragColor=vec4(tint.rgb,tint.a*f);
  }`,
  })
  const air = rain ? new T.LineSegments(geo, mat) : new T.Points(geo, mat)
  air.frustumCulled = false
  scene.add(air)
  const lights = []
  for (const o of lamps) {
    if (o.gain < 0.92 || o.radius > 2.8 || o.radius === 2.55) continue
    const group = new T.Sprite(cloudMat(o.color, 0.36))
    group.position.set(o.x, o.y ?? (o.radius < 1.9 ? 0.39 : 1.63), o.z)
    const s = o.radius * 1.75
    group.scale.set(s, s, 1)
    scene.add(group)
    lights.push(group)
  }
  const beams = []
  const colors = r.id === 4 || r.id === 3 ? [0x159bff, 0x363dda, 0xff7b21, 0xfc331f] : [p[2]]
  if ([1, 2, 3, 4, 8, 10, 11, 13, 14, 16].includes(r.id)) {
    for (let j = 0; j < (r.id === 4 ? 12 : 6); j++) {
      const a = j % 2 === 0 ? 1 : -1,
        X = a * (1.35 + rand() * 7),
        Z = rand() * 20 - 10
      const start = v(X, -0.2, Z),
        end = v(a * 13, 13, Z - 5)
      const d = end.clone().sub(start)
      const g = new T.CylinderGeometry(0.49 + rand() * 0.91, 1.21 + rand() * 1.25, d.length(), 12, 1, true)
      const m = new T.ShaderMaterial({
        uniforms: {
          ...u,
          col: {
            value: new T.Color(colors.length > 1 ? colors[(a > 0 ? 2 : 0) + ((j >> 1) % 2)] : colors[0]),
          },
          amount: { value: r.id === 4 ? 0.15 : 0.057 },
        },
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        side: T.FrontSide,
        vertexShader: `varying vec2 q;varying vec3 n;varying vec3 eye;
    void main(){q=uv;n=normalize(normalMatrix*normal);vec4 x=modelViewMatrix*vec4(position,1.);eye=-x.xyz;gl_Position=projectionMatrix*x;}`,
        fragmentShader: `varying vec2 q;varying vec3 n;varying vec3 eye;
    uniform vec3 col;uniform float amount,t;
    void main(){
     float f=smoothstep(.02,.23,q.y)*(1.-smoothstep(.68,1.,q.y));
     float r=.72+.13*cos(q.x*64.+.27*t)+.075*sin(q.x*172.-t*.53);
     gl_FragColor=vec4(col,amount*f*r*pow(abs(dot(normalize(n),normalize(eye))),1.6));
    }`,
      })
      const mesh = new T.Mesh(g, m)
      mesh.position.lerpVectors(start, end, 0.5)
      mesh.quaternion.setFromUnitVectors(v(0, 1, 0), d.normalize())
      scene.add(mesh)
      beams.push(mesh)
    }
  }
  const mist = []
  if (fog || snow || rain) {
    for (let j = 0; j < 21; j++) {
      const obj = new T.Sprite(
        new T.SpriteMaterial({
          map: hazeMap(),
          color: fog ? 0x92b4c1 : 0xcddeee,
          transparent: true,
          opacity: fog ? 0.175 : 0.094,
          depthWrite: false,
        }),
      )
      obj.scale.set(7 + rand() * 7, 1.02 + rand() * 1.04, 1)
      obj.position.set((rand() - 0.5) * r.w * 2, 0.26 + rand() * 0.34, (rand() - 0.5) * r.h * 2)
      obj.userData.home = obj.position.x
      scene.add(obj)
      mist.push(obj)
    }
  }
  const fires = plumes(scene, r, rand),
    leaves = leavesOfAsh(scene, r, rand)
  return (time, low, volume) => {
    fires?.(time, low)
    leaves?.(time, low)
    u.t.value = time
    air.geometry.setDrawRange(0, (rain ? 2 : 1) * Math.floor(N * (low ? 0.54 : 1)))
    for (let j = 0; j < lights.length; j++)
      lights[j].material.opacity =
        0.34 + 0.064 * Math.sin(time * 6 + j * 16) + 0.036 * Math.cos(time * 11 + j * 8)
    for (let j = 0; j < mist.length; j++) {
      mist[j].visible = !volume
      if (!volume) mist[j].position.x = mist[j].userData.home + Math.sin(time * 0.35 + j) * 2.73
    }
    for (let j = 0; j < beams.length; j++) beams[j].visible = !volume && (!low || j % 3 !== 0)
  }
}
