import * as T from 'three'
import { v } from './geometry.js'
import { finalBeat, BRACE_LEAD } from '../game/foes.js'
import { clamp, distance } from '../game/dungeon.js'

const U = (value) => ({ value })
const runeVertex = `varying vec2 plane;
void main(){plane=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
const runeFrag = `varying vec2 plane;
uniform vec2 size;
uniform float code,progress,last,inner,width,angle,radius,major,clock,invert,answer;
uniform vec3 hue;
float sat(float f){return clamp(f,0.,1.);}
float line(float f,float w){return 1.-smoothstep(w,w*1.27+fwidth(f),abs(f));}
void main(){
 vec2 v=(plane-.5)*vec2(1.,-1.)*size;
 if(code==2.)v.y+=radius*.5;
 float d=length(v);
 float ang=atan(v.x,v.y),q=(ang+3.14159265)/6.2831853;
 float border=radius-d;
 float f=d/radius;
 if(code==1.)border=min(border,min(d-inner,radius-d));
 if(code==2.){border=min(min(v.y,radius-v.y),width*.5-abs(v.x));f=v.y/radius;}
 if(code==3.)border=min(border,(angle*.5-abs(ang))*d);
 if(border<-.024)discard;
 float hot=step(last,progress)*step(.0,invert);
 float inside=sat(.5+border/max(fwidth(border),.012));
 float outer=line(border,.039+.012*major);
 float pin=line(border-.095,.007);
 float advance=sat((progress-f)*42.+.5);
 float band=line(f-progress,.014);
 float phase=code==2.?v.y*.79:q*48.;
 float bead=abs(fract(phase*.61+.5)-.5);
 float cut=abs(border-.143-1.07*bead);
 float glyph=line(cut,.011)*(1.-smoothstep(.13,.23,bead));
 glyph+=.73*line(abs(border-.222)+bead*1.61-.058,.017);
 float taper=1.-smoothstep(.31,.49,bead);
 float scratch=sin(38.6*phase+clock*5.1+sin(8.*phase-clock*4.)*3.)*.026;
 float frit=line(border-.107-.043*taper-scratch,.012)*smoothstep(.1,.68,taper);
 float pulse=.6+.4*cos(clock*13.7);
 float ripples=max(0.,sin(d*8.7+clock*-6.+.217*sin(ang*9.)));
 float hist=.023*ripples+.036*advance;
 vec3 ink=mix(hue,vec3(1.,.16,.014),hot*.64);
 float g=sin(v.x*64.33+v.y*91.81);
 float embers=smoothstep(.48,.97,.48*g+.52*sin(26.3*v.x+.38*g+9.88*v.y));
 float boundary=smoothstep(.0,.13,border)*(1.-smoothstep(.2,.922,border));
 float rush=1.-smoothstep(.01,.13,abs(f-progress));
 float alpha=inside*(.087+hist+.018*major+.044*hot+.057*hot*pulse+.18*boundary+.09*rush+.067*embers);
 float wire=.81*outer+.29*pin+.56*glyph+.21*band+.27*frit;
 wire+=.16*(1.-smoothstep(.0,.35,abs(border-.144)))*(.54+.46*cos(clock*4.+phase*3.));
 vec3 c=mix(ink*.61,ink*1.49+vec3(.08),smoothstep(.03,.57,wire));
 c+=vec3(.45,.33,.204)*(outer*.79*hot+band*.33+hot*glyph);
 // Leave the red footprint intact. A second silver inlay is exclusive
 // to the actual primed hit, not its overlapping aftershocks.
 if(answer>0.){
  float runout=sat(answer*1.32);
  float twin=abs(fract(phase*.25+.5)-.5);
  float notch=.203+.064*(1.-runout)+.079*smoothstep(.36,.5,twin);
  float tooth=(1.-smoothstep(.0,.114,abs(twin-.432)))*line(border-notch-.034,.07);
  float lead=line(border-notch,.024+.017*hot);
  float foil=(.39+.35*runout+.23*hot)*max(tooth,lead*(.61+.39*step(twin,.31+.18*runout)));
  c=mix(c,mix(vec3(.21,1.29,1.82),vec3(1.98,2.44,2.49),hot),foil);
  wire+=foil;
 }
 if(major>0.&&invert>0.){
  // The slim inner shadow makes the hit boundary readable over bright spells.
  float lip=line(border-.146,.043)*(1.-sat(outer+glyph+pin+answer));
  c=mix(c,vec3(.102,.016,.023),lip*.78);
  wire+=.39*lip+.19*outer;
 }
 if(invert<0.){
  alpha=inside*(.095+.039*pulse+.19*(1.-step(progress,q))+.05*ripples);
  wire=outer+.66*pin+.49*glyph+.72*line(q-progress,.005);
  c=ink+vec3(.25,.2,.09)*wire;
 }
 gl_FragColor=vec4(c,min(1.,alpha+inside*wire));
}`
const kind = { circle: 0, ring: 1, line: 2, cone: 3 }
function rune(root) {
  const plane = new T.PlaneGeometry()
  plane.rotateX(-Math.PI / 2)
  const u = {
    size: U(new T.Vector2()),
    code: U(0),
    progress: U(0),
    last: U(0),
    inner: U(0),
    width: U(0),
    angle: U(0),
    radius: U(0),
    major: U(0),
    clock: U(0),
    invert: U(1),
    answer: U(0),
    hue: U(new T.Color()),
  }
  const m = new T.Mesh(
    plane,
    new T.ShaderMaterial({
      uniforms: u,
      vertexShader: runeVertex,
      fragmentShader: runeFrag,
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -3,
    }),
  )
  m.material.forceSinglePass = true
  m.renderOrder = 3
  root.add(m)
  return { m, u }
}
export class Runes {
  constructor(group) {
    this.group = group
    this.pool = []
  }
  draw(s) {
    const reply = s.brace
    let n = 0
    const show = (h, pos = false) => {
      const { m, u } = this.pool[n] || (this.pool[n] = rune(this.group))
      const r = h.r,
        linear = h.shape === 'line'
      const sx = (linear ? h.width : r * 2) + 0.24,
        sz = (linear ? r : r * 2) + 0.24
      const a = h.a || 0,
        d = linear ? r * 0.5 : 0
      m.position.set(h.x + Math.sin(a) * d, 0.134 + n * 0.003, h.z + Math.cos(a) * d)
      m.rotation.y = a
      m.scale.set(sx, 1, sz)
      m.visible = true
      u.size.value.set(sx, sz)
      u.code.value = kind[h.shape] || 0
      u.progress.value = pos ? h.value / h.total : clamp(h.age / h.len, 0, 1)
      u.last.value = pos ? 2 : 1 - finalBeat(h) / h.len
      u.answer.value =
        h === reply ? 0.01 + 0.99 * clamp(1 - (h.len - h.age - finalBeat(h)) / BRACE_LEAD, 0, 1) : 0
      u.hue.value.setRGB(...(pos ? [0.18, 0.92, 0.87] : h.major ? [1, 0.107, 0.048] : [0.93, 0.166, 0.056]))
      u.inner.value = h.inner || 0
      u.width.value = h.width || 0
      u.angle.value = h.arc || 0
      u.radius.value = r
      u.major.value = h.major ? 1 : 0
      u.clock.value = s.clock
      u.invert.value = pos ? -1 : 1
      n++
    }
    for (const h of s.haz) show(h)
    if (s.lamp && !s.won && s.lamp.value < s.lamp.total) show(s.lamp, true)
    if (s.balance && !s.won && !s.balance.lock) show(s.balance, true)
    for (; n < this.pool.length; n++) this.pool[n].m.visible = false
  }
}
const particleVert = `
attribute vec3 force,hue;
attribute vec4 preset;
uniform float clock,dh;
varying vec3 col;
varying float age,style;
void main(){
 age=clamp((clock-preset.x)/max(.001,preset.y),0.,1.);
 style=preset.w;
 col=hue;
 float t=age*preset.y;
 vec3 p=position+force*t*(1.-.34*age);
 if(style<1.5)p.y-=6.25*t*t;else if(style<2.5)p.y+=.27*sin(4.*age);
 p.y=max(.061,p.y);
 vec4 wp=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*wp;
 gl_PointSize=clamp(preset.z*dh*(1.-age*.82)/max(.001,-wp.z),1.,84.);
 if(age>=.999||clock<preset.x)gl_Position=vec4(2.,2.,2.,1.);
}`
const particleFrag = `varying vec3 col;varying float age,style;
void main(){
 vec2 p=gl_PointCoord-.5;float d=length(p)*2.;
 if(d>1.)discard;
 float alpha=1.-age;
 float core=pow(1.-d,2.);
 float streak=smoothstep(0.,.5,.5-abs(p.y))*pow(max(0.,1.-14.*abs(p.x)),1.5);
 if(style>2.5){
  gl_FragColor=vec4(col,core*alpha*.47);
 }else{
  float k=style<1.5?max(streak,core):core;
  gl_FragColor=vec4(col+vec3(.4,.36,.225)*k,alpha*min(1.,k*(style<1.5?2.7:1.78)));
 }
}`
export class Sparks {
  constructor(group) {
    this.limit = 1600
    this.index = 0
    const g = (this.g = new T.BufferGeometry())
    for (const k of ['position', 'force', 'hue', 'preset']) {
      const n = k === 'preset' ? 4 : 3
      const attr = new T.BufferAttribute(new Float32Array(this.limit * n), n)
      attr.setUsage(T.DynamicDrawUsage)
      g.setAttribute(k, attr)
    }
    const mat = new T.ShaderMaterial({
      uniforms: { dh: U(800), clock: U(0) },
      vertexShader: particleVert,
      fragmentShader: particleFrag,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    })
    this.u = mat.uniforms
    const points = new T.Points(g, mat)
    points.frustumCulled = false
    points.renderOrder = 11
    group.add(points)
    this.dirty = true
    this.q = 2
  }
  add(t, p, color, width, life, vx, vy, vz, style = 1) {
    const a = this.g.attributes,
      i = this.index++ % this.limit
    a.position.setXYZ(i, p.x, p.y, p.z)
    a.force.setXYZ(i, vx, vy, vz)
    a.hue.setXYZ(i, color.r, color.g, color.b)
    a.preset.setXYZW(i, t, life, width, style)
    this.dirty = true
  }
  shower(t, o, tint, n, scale, type = 1, up = 1) {
    const c = new T.Color(tint),
      w = c.clone().lerp(new T.Color(1, 0.81, 0.52), 0.75)
    n = Math.floor(n * (this.q === 0 ? 0.48 : this.q === 1 ? 0.77 : 1))
    for (let j = 0; j < n; j++) {
      const a = Math.random() * Math.PI * 2,
        s = scale * (0.28 + Math.random() * 0.79)
      this.add(
        t,
        o,
        j % 4 ? c : w,
        0.09 + 0.213 * Math.random(),
        0.23 + 0.55 * Math.random(),
        s * Math.sin(a),
        s * (up + Math.random() * 0.94),
        s * Math.cos(a),
        type,
      )
    }
    this.add(t, o, c, scale * 0.82, 0.31, 0, 0.4, 0, 3)
  }
  tick(t, stage) {
    this.u.dh.value = (0.62 * stage.driver.domElement.height) / Math.tan((stage.camera.fov * Math.PI) / 360)
    this.u.clock.value = t
    if (this.dirty) {
      for (const x of Object.values(this.g.attributes)) x.needsUpdate = true
      this.g.setDrawRange(0, Math.min(this.limit, this.index))
      this.dirty = false
    }
    this.q = stage.q
  }
}
