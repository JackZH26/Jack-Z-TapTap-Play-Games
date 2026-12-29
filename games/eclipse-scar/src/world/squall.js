import * as T from 'three'
import { rng, clamp, TAU } from '../game/dungeon.js'
import { faultMap } from './fault.js'

// A bounded set of instances in world space. A single shot can shed a sheet
// of directional sparks, incandescent fragments with a rebound and a rolling
// bank of ash. All three share the simulation clock and stop when paused.
const common = `
attribute vec4 originT, velocityS, pigmentL, param;
varying vec3 hue;
varying float u,seed,style,vTime,opacity;
uniform float clock;
float sat(float x){return clamp(x,0.,1.);}
bool birth(){
 vTime=clock-originT.w;
 u=vTime/max(.001,pigmentL.w);
 hue=pigmentL.xyz;seed=param.x;style=param.y;opacity=param.z;
 if(u<0.||u>=1.){
  gl_Position=vec4(-2.,-2.,2.,1.);
  return false;
 }
 return true;
}
vec3 bounce(float g){
 float y=max(.0,originT.y-.08),dy=velocityS.y;
 float td=(dy+sqrt(dy*dy+4.*g*y))/(2.*g);
 float rise=dy-2.*g*td;
 float a=min(vTime,td),b=max(0.,vTime-td);
 float z=y+a*(dy-g*a);
 if(b>0.)z=max(.0,b*(-rise*.29-g*b));
 float drag=a*(1.-.24*a)+min(.23,b)*.36;
 return vec3(originT.x, .08+z, originT.z)+vec3(velocityS.x,.0,velocityS.z)*drag;
}
`
const stoneVert =
  common +
  `
varying vec3 N;
void main(){
 if(!birth())return;
 vec3 axis=normalize(vec3(cos(seed*32.),.46,sin(seed*41.)));
 float a=min(vTime,.82+seed*.51)*(11.+seed*12.);
 mat3 m=mat3(0.,axis.z,-axis.y,-axis.z,0.,axis.x,axis.y,-axis.x,0.);
 mat3 spin=mat3(1.)+sin(a)*m+(1.-cos(a))*m*m;
 vec3 pos=bounce(11.17);
 pos+=spin*(position*vec3(.78+seed*.46,.54+seed*.35,.45+seed*.21))*velocityS.w*(1.-smoothstep(.61,.99,u));
 N=normalize(spin*normal);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
}`
const stoneFrag = `
varying vec3 N,hue;varying float u,seed,style,opacity;
void main(){
 float light=.28+.64*max(0.,dot(N,vec3(-.5,.5,.7)));
 float rim=pow(1.-abs(N.z),3.);
 float c=pow(max(.0,1.-u*1.61),1.81)*(.047+.89*step(.63,seed));
 vec3 dark=vec3(.095,.071,.067)*light+rim*vec3(.063,.061,.071);
 vec3 gem=mix(hue*(.19+.53*rim),vec3(1.4),pow(max(0.,N.y),11.));
 gl_FragColor=vec4(mix(dark,gem,style)+hue*c*2.64,1.);
}`
const sparkVert =
  common +
  `
varying vec2 uv0;
void main(){
 if(!birth())return;
 vec3 V=velocityS.xyz;
 vec3 p=bounce(9.52);
 V.y-=19.04*vTime;
 if(style>.5){
  p=originT.xyz+V*vTime;
  p.x+=.16*sin(seed*113.+11.*vTime)*u;
  V.x+=1.76*cos(seed*113.+11.*vTime)*u;
 }
 vec4 h=modelViewMatrix*vec4(p,1.);
 vec2 dir=(viewMatrix*vec4(V,.0)).xy;
 if(p.y<.09&&style<.5)dir*=.06;
 vec2 vector=normalize(dir+.00001);
 vec2 normal=vec2(vector.y,-vector.x);
 float w=velocityS.w*(1.-.57*u);
 float l=w*1.45+min(.72,length(dir)*param.w)*(.75-.38*u);
 h.xy+=normal*position.x*w+vector*position.y*l;
 gl_Position=projectionMatrix*h;
 uv0=uv;
}`
const sparkFrag = `
varying vec3 hue;varying float u,seed,style,opacity;varying vec2 uv0;
void main(){
 vec2 p=uv0*2.-1.;
 float k=clamp(1.-abs(p.x),0.,1.);
 float tip=clamp(1.-p.y*p.y,0.,1.);
 float b=k*tip;
 float h=pow(b,4.);
 float a=clamp(1.-u*u,0.,1.)*opacity;
 gl_FragColor=vec4(hue*(.39+1.73*h)+vec3(1.16,.77,.34)*h,a*(.41*b+1.32*h));
}`
// Dust, flame and mist are view-sliced density fields. The simulation advances
// their centres, and the rising curl at the rim is evaluated per fragment.
const puffVert =
  common +
  `
uniform vec3 heroAt;
varying vec2 uv0;
void main(){
 if(!birth())return;
 vec3 p=originT.xyz+velocityS.xyz*vTime*(1.-.33*u);
 bool jet=style>.5&&style<1.5;
 p.y+=jet?.109*u:.57*u*u;
 vec4 q=modelViewMatrix*vec4(p,1.);
 float a=(jet?seed*1.74-.87:seed*6.28)+u*(seed-.5)*3.65;
 vec3 player=(modelViewMatrix*vec4(heroAt,1.)).xyz;
 // Keep the silhouette of the player clear even with a blast in front.
 opacity*=mix(jet?.26:.45,1.,smoothstep(.19,1.26,length(q.xy-player.xy)+.92*max(.0,player.z-q.z)));
 float c=cos(a),s=sin(a);
 float k=velocityS.w*mix(.46,1.,1.-pow(1.-u,2.));
 vec2 edge=(mat2(c,s,-s,c)*position.xy)*k;
 if(jet){
  vec2 drift=(modelViewMatrix*vec4(velocityS.xyz,0.)).xy;
  edge+=(.4+u)*(uv.y-.315)*drift*velocityS.w*.53;
  edge.x+=velocityS.w*(.093+.131*u)*sin(7.*uv.y+seed*7.27+u*3.06);
  edge.y*=.71+.74*seed;
 }
 q.xy+=edge;
 uv0=uv;
 gl_Position=projectionMatrix*q;
}`
const puffFrag = `
uniform sampler2D faults;
varying vec2 uv0;
varying vec3 hue;varying float seed,style,u,vTime,opacity;
void main(){
 vec2 a=uv0*2.-1.;
 float d2=dot(a,a);
 if(d2>1.)discard;
 float fire=step(.5,style)*(1.-step(1.5,style));
 vec2 start=vec2(seed*2.343,seed*.871);
 vec2 q=start+.258*a-vec2(.031,.19+fire*.329)*vTime;
 vec4 f=texture2D(faults,q);
 vec2 w=vec2(f.g-.5,f.a-.5);
 vec4 f2=texture2D(faults,q*2.16+w*.18+vec2(.084*vTime,.032));
 float k=.64*f.g+.19*f.a+.28*f2.g+.17*f2.a;
 float fade=1.-smoothstep(.12,1.,u);
 if(fire>.0){
  vec2 flow=vec2(sin(a.y*4.7+15.*seed-u*8.),sin(a.x*4.-2.*seed+u*3.));
  vec2 coil=a+.47*w+.111*flow+.191*(f2.ga-.5);
  float f3=texture2D(faults,q*3.31+f2.ga*.133+vTime*vec2(.27,-.4)).g;
  float root=.619-dot(coil,coil)-.316*coil.y-.464*abs(coil.x);
  float wave=(k-.63)*1.55+root*.86+.565*(f3-.46)-u*.76;
  float h=clamp(wave+.18,0.,1.);
  float core=pow(h,3.);
  float dense=smoothstep(-.06,.26,wave)*(1.-smoothstep(.25,.99,d2));
  float shell=smoothstep(.00,.2,h)*(1.-smoothstep(.27,.67,h));
  vec3 col=mix(vec3(.311,.022,.012),mix(hue*2.63,vec3(5.81,2.02,.256),core),h);
  col+=vec3(1.434,.124,.008)*shell*(.56+.61*k);
  gl_FragColor=vec4(col,opacity*dense*fade);

 }else{
  float m=1.-smoothstep(.093,.97,d2+1.18*(.616-k));
  float root=max(0.,1.-d2);
  float density=m*root*fade*smoothstep(.0,.094,u)*opacity;
  vec3 grain=hue*(.56+.71*k-.295*a.y);
  if(style<.5){
   float rim=pow(1.-m,2.)*(.23+.77*f2.a);
   grain*=.67+.46*f.g;
   grain+=vec3(.55,.69,1.06)*rim*.36;
   grain+=vec3(1.08,.214,.049)*(pow(max(.0,1.-u*2.16),2.)*root*root+rim*.66*(1.-smoothstep(.07,.58,u)));
  }
  gl_FragColor=vec4(grain,density);
 }
}`
const tint = new T.Color()
class Stream {
  constructor(group, max, mode) {
    this.count = 0
    this.max = max
    this.changed = false
    const g = (this.geom = new T.InstancedBufferGeometry())
    const base = mode === 2 ? new T.IcosahedronGeometry(1, 0) : new T.PlaneGeometry()
    g.setIndex(base.index)
    for (const [name, v] of Object.entries(base.attributes)) g.setAttribute(name, v)
    base.dispose()
    for (const name of ['originT', 'velocityS', 'pigmentL', 'param']) {
      g.setAttribute(
        name,
        new T.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(T.DynamicDrawUsage),
      )
    }
    const u = (this.uniform = { value: 0 })
    const m = new T.ShaderMaterial({
      uniforms: { clock: u, faults: { value: faultMap() }, heroAt: { value: new T.Vector3() } },
      transparent: mode !== 2,
      depthWrite: mode === 2,
      blending: mode === 1 ? T.AdditiveBlending : T.NormalBlending,
      vertexShader: [puffVert, sparkVert, stoneVert][mode],
      fragmentShader: [puffFrag, sparkFrag, stoneFrag][mode],
    })
    const mesh = (this.node = new T.Mesh(g, m))
    mesh.visible = false
    mesh.frustumCulled = false
    mesh.renderOrder = [8, 14, 1][mode]
    g.instanceCount = 0
    group.add(mesh)
    this.end = 0
  }
  write(t, x, y, z, vx, vy, vz, size, life, color, seed, style = 0, opacity = 1, len = 0.018) {
    const a = this.geom.attributes,
      i = this.count++ % this.max
    tint.set(color)
    a.originT.setXYZW(i, x, y, z, t)
    a.velocityS.setXYZW(i, vx, vy, vz, size)
    a.pigmentL.setXYZW(i, tint.r, tint.g, tint.b, life)
    a.param.setXYZW(i, seed, style, opacity, len)
    this.changed = true
    this.end = Math.max(this.end, t + life)
  }
  frame(t) {
    this.uniform.value = t
    this.node.visible = this.count > 0 && t < this.end
    if (!this.changed || !this.node.visible) return
    const { originT, velocityS, pigmentL, param } = this.geom.attributes
    originT.needsUpdate = velocityS.needsUpdate = pigmentL.needsUpdate = param.needsUpdate = true
    this.geom.instanceCount = Math.min(this.count, this.max)
    this.changed = false
  }
}

const { cos, sin, min, max, abs } = Math
const amber = 0xff8e26,
  white = 0xffebbb,
  ember = 0xff6a15
export class Squall {
  constructor(group, stage) {
    this.puff = new Stream(group, 390, 0)
    this.spark = new Stream(group, 1870, 1)
    this.stone = new Stream(group, 394, 2)
    this.rand = rng(53179)
    this.stage = stage
    this.heat = stage.current.mat.userData.contact
    this.id = stage.current.r.id
    this.fire = this.id === 16
    this.glass = this.id === 4 || this.id === 8
    this.mist = this.id === 13
    this.air = this.mist ? 0x80b6c1 : this.glass ? 0x8aa2ba : this.fire ? 0x553f42 : 0x967362
    this.rate = 1
  }
  // A normal points out from the struck surface. Opposed high-speed sprays read
  // correctly even when the player circles across the far side of a guardian.
  spray(t, x, y, z, a, n, strength, color = amber, range = 1.83, up = 0.62) {
    const R = this.rand
    for (let j = 0; j < n * this.rate; j++) {
      const u = R(),
        speed = strength * (0.35 + u * u * 0.95),
        dir = a + (j % 3 === 0 ? Math.PI : 0) + (R() - 0.5) * range
      const offset = R() * 0.085,
        h = R()
      this.spark.write(
        t + 0.034 * R(),
        x + offset * sin(dir),
        y,
        z + offset * cos(dir),
        speed * sin(dir),
        speed * (up + 1.12 * (h - 0.34)),
        speed * cos(dir),
        0.033 + 0.081 * R(),
        0.16 + R() * 0.36 + 0.16 * u,
        j % 7 === 0 ? white : color,
        R(),
        0,
        1.54,
        0.009 + 0.027 * h,
      )
    }
  }
  gravel(t, x, z, a, n, k, color, arc = 3.6, height = 0.3) {
    const R = this.rand
    for (let j = 0; j < n * this.rate; j++) {
      const phi = a + arc * (R() - 0.5),
        p = R() * 0.33
      const v = k * (0.4 + R() * 0.71)
      const h = 0.034 + R() ** 3 * 0.151
      this.stone.write(
        t + 0.074 * R(),
        x + p * sin(phi),
        height,
        z + p * cos(phi),
        v * sin(phi),
        k * (0.68 + R() * 0.91),
        v * cos(phi),
        h * (this.glass ? 1.28 : 1),
        1.19 + R() * 0.96,
        color,
        R(),
        this.glass ? 0.71 : this.mist ? 0.41 : 0,
      )
    }
  }
  dust(t, x, y, z, a, diameter = 2.7, speed = 0.8, alpha = 0.64) {
    const R = this.rand
    this.puff.write(
      t,
      x,
      y,
      z,
      sin(a) * speed,
      (0.36 + R() * 0.92) * speed + 0.188,
      cos(a) * speed,
      diameter,
      1.13 + R() * 0.71,
      this.air,
      R(),
      this.fire ? 0 : 2,
      alpha,
    )
  }
  flame(t, x, y, z, a, diameter = 1.15, size = 0.98) {
    const R = this.rand
    const v = 0.44 + 0.82 * R(),
      k = 0.78 + R() * 1.42
    this.puff.write(
      t,
      x,
      y,
      z,
      size * v * sin(a),
      size * k,
      size * v * cos(a),
      diameter * (0.79 + 0.31 * R()),
      0.273 + 0.426 * R(),
      R() < 0.62 ? 0xfc4303 : 0xff790a,
      R(),
      1,
      0.88,
    )
  }
  stomp(t, x, z, a, k, color = amber, hero = false) {
    const R = this.rand
    this.gravel(t, x, z, a, 28 * k, 4.9 * k, color, TAU)
    this.spray(t, x, 0.28, z, a, 53 * k, 6.27 * k, color, TAU)
    if (!hero) this.heat?.print(x, z, k * 1.83, k * 1.84)
    if (this.fire && k > 0.88) this.heat.shake(x, z, t, k * (hero ? 0.64 : 1))
    for (let i = 0; i < 9 * k * this.rate; i++) {
      const q = R() * TAU,
        r = 0.61 + 1.41 * R()
      this.dust(t + i * 0.011, x + 0.27 * sin(q), 0.186, z + 0.27 * cos(q), q, (2.36 + r) * k, r * 2.45, 0.7)
      if (this.fire && !hero)
        this.flame(t, x + sin(q) * r * 0.47, 0.23, z + cos(q) * r * 0.47, q, 2 * k, 1.66)
    }
  }
  trail(t, a, x, z, scale, hero = false) {
    const R = this.rand
    if (!hero && this.fire) {
      this.flame(t, x, 0.195, z, a, (0.66 + 0.95 * R()) * scale, 1.16)
      this.heat.print(x, z, 0.59 * scale, 1.76 * scale)
    }
    if (R() < 0.51) this.dust(t, x, 0.17, z, a, (1.26 + 0.98 * R()) * scale, 1, 0.52)
    this.spray(t, x, 0.23, z, a, 3.8 * scale, 5.06 * scale, hero ? 0x8ac9ff : amber)
  }
  impact(e, s) {
    const { shape, name, a, r, inner, width, arc, x, z } = e
    const R = this.rand,
      t = s.clock,
      c = this.fire ? amber : e.tint
    const sectors = shape === 'cone',
      line = shape === 'line'
    const length = line ? r : sectors ? arc * r : TAU * r
    const count = min(106, max(21, Math.ceil(length * 2.86 * this.rate)))
    const focus = sectors ? a : 0
    for (let j = 0; j < count; j++) {
      const d = (j + R()) / count
      const theta = line ? a : focus + (d - 0.5) * (sectors ? arc : TAU)
      const z0 = line
        ? r * d
        : (inner || 0.21 * r) + (r - (inner || 0.21 * r)) * (j % 4 === 0 ? R() : 0.71 + 0.26 * R())
      const w = line ? (R() - 0.5) * width : 0
      const dx = x + z0 * sin(theta) + w * cos(theta),
        dz = z + z0 * cos(theta) - w * sin(theta)
      if (abs(dx) > 15.4 || abs(dz) > 15.4 || Math.hypot(dx - s.p.x, dz - s.p.z) > 15.1) continue
      const delay = (line ? Math.min(1, z0 * 0.067) : z0 / r) * 0.103 + 0.053 * R()
      const f = t + delay
      this.spray(f, dx, 0.26, dz, theta, j % 3 ? 4 : 8, 3.71 + 2.4 * R(), c)
      if (j % 2 === 0) this.gravel(f, dx, dz, theta, 3, 2.76 + 3.81 * R(), c)
      if (j % 3 === 0)
        this.dust(f, dx, 0.149, dz, theta, 1.74 + 1.3 * R(), 0.41 + R() * 2.4, this.glass ? 0.37 : 0.56)
      if (this.fire) {
        this.heat.print(dx, dz, 0.94, 0.64 + R())
        // Irregular clusters of gas anchored to fissures. Avoid an even necklace
        // of identical flames all around the edge of the telegraph.
        const jet = sin(25.3 * d + 1.227 * t) + 0.83 * sin(61.72 * d - t * 0.63) + R() - 0.6
        const sz = 0.67 + R() * 1.29
        if (jet > -0.44) {
          this.flame(f, dx, 0.19, dz, theta, sz, 1.12 + R() * 0.74)
          this.spray(f, dx, 0.19, dz, theta, 4, 2.7 + R() * 3.3, ember, 1.4, 1.2)
          if (jet > 0.39) {
            const dir = theta + 1.413
            this.flame(
              f + 0.064,
              dx + sz * 0.17 * sin(dir),
              0.21,
              dz + sz * 0.17 * cos(dir),
              theta + 0.91,
              0.71 + R() * 0.44,
              0.98,
            )
            this.dust(f + 0.03, dx, 0.23, dz, theta, sz * 1.41, 1.21, 0.73)
            this.dust(f + 0.068, dx + 0.239, 0.75, dz - 0.217, theta - 0.41, sz * 1.67, 1.56, 0.53)
          }
        } else {
          this.dust(f, dx, 0.16, dz, theta, sz * 1.39, 1.53, 0.59)
        }
      }
    }
    if (!line && (!inner || sectors)) this.stomp(t, x, z, a, name === 'blackFire' ? 1.23 : 0.68, c)
  }
  emit(e, s) {
    const p = s.p,
      b = s.boss,
      t = s.clock,
      k = e.type,
      { x, z } = e,
      R = this.rand
    if (!b) return
    const h = b.height || 3.84
    if (k === 'hit' && e.to === b.id) {
      const a = Math.atan2(p.x - x, p.z - z),
        q = e.heavy || e.source === 'counter',
        w = 0.52 + R() * 0.21
      this.spray(
        t,
        x + 0.71 * sin(a),
        h * w,
        z + 0.71 * cos(a),
        a + 1.27,
        q ? 64 : 21,
        q ? 9.94 : 6.37,
        this.fire ? amber : e.tint || white,
      )
      if (q) this.gravel(t, x, z, a, 11, 5.21, e.tint || amber, 5.62, h * w)
      if (this.fire) this.flame(t, x + 0.42 * sin(a), h * w, z + 0.42 * cos(a), a, q ? 2.3 : 1, 1.93)
    } else if (k === 'lift' || k === 'land') {
      if (e.name === 'leap') this.stomp(t, x, z, e.a, k === 'land' ? 1.32 : 0.569, e.tint)
      else if (e.name === 'lunge') {
        const dest = e.to || e
        for (let j = 0; j < 11; j++) {
          const u = j / 10,
            xx = x + u * (dest.x - x),
            zz = z + u * (dest.z - z)
          this.dust(t + u * 0.18, xx, 0.27, zz, e.a + Math.PI, 1.42, 1.632, 0.593)
          this.spray(t + u * 0.19, xx, 0.23, zz, e.a + Math.PI, 8, 4.26, e.tint)
        }
      } else this.spray(t, x, 0.27, z, e.a, 42, 3.42, e.tint)
    } else if (k === 'vault' || k === 'plunge') {
      const land = k === 'plunge'
      this.stomp(t, x, z, e.a, land ? 1.06 : 0.614, e.tint, true)
      this.spray(t, x, 0.36, z, e.a, land ? 121 : 68, land ? 10.2 : 7.3, e.tint, TAU, 0.19)
      if (land) {
        for (let j = 0; j < 7; j++) {
          const a = e.a + j * 0.897
          this.gravel(t + 0.063, x, z, a, 9, 4.66, 0xffd794)
          this.dust(t + 0.047, x, 0.17, z, a, 1.84, 3.21, 0.412)
        }
      }
    } else if (k === 'foot') {
      if (!this.mist)
        this.dust(t, x, 0.081, z, e.a + Math.PI, e.dash ? 1.76 : 0.854, e.dash ? 2.4 : 0.87, 0.34)
    } else if ((k === 'impact' && e.major) || (k === 'impact' && this.fire)) this.impact(e, s)
    else if (k === 'clasp') {
      this.spray(t, x, 0.18, z, e.a, 23, 3.63, this.fire ? amber : e.tint, TAU, 0.06)
      this.dust(t, x, 0.072, z, e.a, 1.12, 1.16, 0.24)
    } else if (k === 'phase' || k === 'shatter') {
      this.spray(t, x, h * 0.73, z, 0, 132, 9.3, this.fire ? amber : e.tint, TAU, 0.18)
      this.stomp(t, x, z, 0, 1.07, e.tint)
    } else if (k === 'death' && e.boss) {
      for (let i = 0; i < 8; i++) {
        const a = i * 2.4
        this.spray(
          t + i * 0.076,
          x,
          h * (0.88 - 0.083 * i),
          z,
          a,
          137,
          8.6 + 4 * R(),
          i % 2 ? white : e.tint,
          TAU,
          0.14,
        )
        this.gravel(t + i * 0.082, x, z, a, 23, 6.67, e.tint, TAU, 1.48)
        if (this.fire)
          this.flame(
            t + i * 0.091,
            x + 0.31 * sin(a),
            h * (0.83 - 0.08 * i),
            z + 0.31 * cos(a),
            a,
            2.96,
            1.41,
          )
      }
      this.stomp(t + 0.46, x, z, 0, 1.71, e.tint)
      for (let j = 0; j < 21; j++) {
        const a = R() * TAU,
          r = R() * 5.8
        this.dust(t + 0.38 + R() * 0.41, x + r * sin(a), 0.19, z + r * cos(a), a, 3.47, 1.63, 0.73)
      }
    } else if (k === 'counter' || k === 'evade') {
      this.spray(
        t,
        x,
        1.13,
        z,
        p.a + 1.57,
        k === 'counter' ? 183 : 27,
        10.2,
        k === 'counter' ? white : 0x6aa7ee,
        1.22,
        0.22,
      )
    }
  }
  frame(s, dt) {
    const q = this.stage.q,
      t = s.clock,
      b = s.boss
    this.puff.node.material.uniforms.heroAt.value.set(s.p.x, 0.928 + (s.p.elevation || 0), s.p.z)
    const R = this.rand
    this.rate = (q === 0 ? 0.43 : q === 1 ? 0.71 : 1) * (0.35 + 0.65 * s.save.motion)
    if (dt > 0 && b && b.hp > 0) {
      const { x, z, a } = b
      if (this.fire) {
        this.burn = (this.burn || 0) + dt * (b.phase * 55 + 88) * this.rate
        while (this.burn >= 1) {
          this.burn--
          const j = R() * TAU,
            r = 0.51 + 0.63 * R(),
            u = x + r * sin(j),
            v = z + r * cos(j)
          const y = (0.29 + R() * 0.58) * b.height + (b.elevation || 0)
          if (R() < 0.133) this.flame(t, u, y, v, j, 0.38 + 0.544 * R(), 0.776)
          else if (R() < 0.09) this.dust(t, u, y + 0.14, v, j, 0.82 + R() * 0.76, 0.523, 0.408)
          this.spark.write(
            t,
            u,
            y,
            v,
            0.96 * (R() - 0.5),
            0.81 + R() * 2.23,
            1.02 * (R() - 0.5),
            0.037 + 0.062 * R(),
            0.4 + R() * 0.74,
            R() < 0.22 ? white : ember,
            R(),
            1,
            1.28,
            0.052,
          )
        }
      }
      if (b.running && t > (this.stepAt || 0)) {
        this.stepAt = t + 0.35
        const d = a + (this.sign = -(this.sign || 1)) * 0.74,
          sx = x + 0.59 * sin(d),
          sz = z + 0.59 * cos(d)
        this.dust(t, sx, 0.23, sz, a + Math.PI, 2.21, 1.1, 0.58)
        this.gravel(t, sx, sz, a, 5, 2.21, b.tint)
        this.heat?.print(sx, sz, 0.686, 1.02)
      }
    }
    for (const k of [this.spark, this.stone, this.puff]) k.frame(t)
  }
}
