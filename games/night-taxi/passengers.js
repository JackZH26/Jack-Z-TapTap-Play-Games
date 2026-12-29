'use strict'

const faces = [
  [],
  [[1042, 89, 1079, 108, 1054, 159, 959, 224, 1, 0.52]],
  [[906, 105, 974, 103, 942, 179, 932, 227, 1, 1]],
  [
    [369, 106, 437, 104, 405, 181, 406, 229, 1, 1],
    [850, 105, 918, 104, 886, 181, 886, 229, 1, 1],
  ],
  [[325, 127, 400, 119, 372, 201, 359, 201, 0, 0]],
  [[342, 76, 414, 74, 378, 161, 374, 222, 1.16, 1.17]],
  [
    [342, 73, 414, 71, 378, 160, 374, 222, 1.16, 1.17],
    [825, 94, 896, 92, 866, 173, 868, 239, 1.06, 1.06],
  ],
  [],
]

for (let [x, y, mouthY] of [
  [460, 52, 90],
  [142, 58, 96],
  [471, 53, 93],
  [151, 44, 84],
  [484, 41, 77],
  [166, 41, 77],
  [497, 54, 88],
]) {
  const k = 1.959375
  faces.push([[(x - 17) * k, y * k, (x + 17) * k, y * k, x * k, mouthY * k, x * k, 218, 0.98, 0.98]])
}

faces.push([])

function seatRow(s) {
  return s.n < 2
    ? s.face + (s.second && s.boarded ? 4 : 0)
    : !s.boarded || s.departed
      ? 0
      : 8 === s.n && 'ride' === s.phase && trip(s) > 152 && trip(s) < 244 && s.focus > 0
        ? 6
        : 9 === s.n && 'ride' === s.phase && trip(s) > 319 && trip(s) < 384
          ? 1
          : 6 + s.n
}

function mirrorBounds(s) {
  if (wide) {
    const w = min(470, 0.42 * W) * (1 + 0.38 * s.zoom),
      h = 0.256 * w
    return [0.5 * (W - w), 25 + 66 * s.zoom + 0.24 * s.bob, w, h]
  }
  const k = s.zoom,
    w = 428 + 198 * k,
    h = 110 + 51 * k
  return [(648 - w) / 2, 67 + 93 * k + 0.24 * s.bob, w, h]
}

const unit = (x) => clamp(x, 0, 1),
  bellCurve = (x) => exp(-x * x)

function envelope(t, attack, hold, decay) {
  const x = unit(min(t / attack, 1 - (t - attack - hold) / decay))
  return x * x * (3 - 2 * x)
}

const chooseSite = (a) => a[Math.floor(Math.random() * a.length)]

const whiteDress = chooseSite([0, 4, -1]),
  schoolChild = chooseSite(0 === whiteDress ? [6, -1] : [1, 6, -1])

function passengerState(n) {
  const apparition = n === whiteDress ? 0 : n === schoolChild ? 1 : -1
  const site = [335, 780, 0, 0, orders[4].at + 338, 0, orders[6].at + 194][n]
  return {
    inhale: -100,
    cough: -100,
    fog: -100,
    startle: -100,
    smirk: -100,
    turn: -100,
    lastRow: 0,
    haunt: -100,
    hauntZ: site,
    apparition,
    coughAt: 1 === n && Math.random() < 0.64 ? 722 : 0,
  }
}

function vocal(s, type, volume = 1) {
  const r = s.rear
  r.inhale = s.time
  'cough' === type && (r.cough = s.time)
  sound.voice(type, volume)
}

function chill(s) {
  s.rear.fog = s.time
}

function startle(s, delay = 0.42) {
  s.rear.startle = s.time + delay
}

function rearStep(s, old) {
  let r = s.rear,
    t = s.time,
    row = seatRow(s)
  if (row !== r.lastRow) {
    r.turn = t
    r.lastRow = row
    'board' === s.phase && s.n < 2 && vocal(s, s.second ? 'groan' : 'sigh', 0.76)
    if ('reveal' === s.phase && 0 === s.ending) {
      r.smirk = t + 0.92
      vocal(s, 'gasp')
    }
  }
  if ('ride' !== s.phase) {
    return
  }
  let crossed = (z) => old < z && s.z >= z
  if (!gentle && r.apparition >= 0 && crossed(r.hauntZ)) {
    r.haunt = t
    sound.sting()
  }
  if (s.n >= 2) {
    const passed = (d) => crossed(s.job.at + d)
    2 === s.n && passed(265) && vocal(s, 'wheeze', 0.6)
    3 === s.n && s.chosen && passed(267) && vocal(s, 'sigh', 0.55)
    if (4 === s.n && s.chosen && passed(253)) {
      chill(s)
      vocal(s, 'sigh', 0.68)
    }
    5 === s.n && passed(379) && !s.chosen && vocal(s, 'cough', gentle ? 0.42 : 0.72)
    7 === s.n && passed(305) && vocal(s, 'groan', 0.62)
    8 === s.n && s.chosen && passed(263) && (r.smirk = t + 0.38)
    9 === s.n && passed(301) && chill(s)
    return
  }
  if (s.second) {
    crossed(r.coughAt) && vocal(s, 'cough', gentle ? 0.45 : 0.88)
    if (crossed(809)) {
      chill(s)
      vocal(s, 'wheeze', 0.78)
    }
    crossed(966) && !s.shot && startle(s, 0.1)
  } else {
    if (crossed(164)) {
      vocal(s, 'sigh')
      chill(s)
    }
    if (crossed(244) && !s.glimpse) {
      vocal(s, 'gasp', 0.77)
      startle(s, 0.94)
    }
    crossed(358) && (r.smirk = t + 0.7)
    if (crossed(462)) {
      vocal(s, 'sigh')
      chill(s)
    }
    crossed(529) && chill(s)
    crossed(553) && vocal(s, 'gasp', 0.68)
  }
}

function phantom(s) {
  const r = s.rear,
    age = s.time - r.haunt,
    d = r.hauntZ + 11 - s.z
  const cutoff = 1 === r.apparition ? 2.45 : 3.36
  return gentle || r.apparition < 0 || age < 0 || age > 0.86 || d < cutoff || d > 11.1
    ? null
    : {
        id: r.apparition,
        z: r.hauntZ + 11,
        alpha: envelope(age, 0.065, 0.58, 0.215) * unit((d - cutoff) / 1.05),
      }
}

function movement(s, i) {
  let r = s.rear,
    t = s.time,
    local = t + 1.79 * i + (s.second ? 0.87 : 0)
  let breathing = sin(1.86 * local + 0.38 * sin(0.57 * local))
  let gasp = t - r.inhale,
    tc = t - r.cough
  let jolt = bellCurve((tc - 0.109) / 0.075) + 0.86 * bellCurve((tc - 0.392) / 0.086)
  let pulse = envelope(gasp, 0.29, 0.07, 0.86)
  let cycle = (local + 0.14 * sin(0.81 * local)) % 4.03
  let blink = max(
    envelope(cycle - 1.52, 0.075, 0.044, 0.119),
    sin(0.45 * local) > 0.54 ? envelope(cycle - 1.87, 0.064, 0.035, 0.13) : 0,
  )
  let white = gentle ? 0 : envelope(t - r.startle - 0.08 * i, 0.044, 0.107, 0.077)
  let grin = gentle ? 0 : envelope(t - r.smirk - 0.14 * i, 0.087, 0.113, 0.108)
  let headY = -4 * breathing - 6 * pulse + 16 * jolt + 1.25 * sin(3.3 * local)
  let shoulderY = -8 * breathing - 11 * pulse - 9 * jolt
  let dx = 4.3 * sin(1.06 * local) + 2.1 * sin(2.23 * local) + 470 * s.roll + 4 * jolt
  let tilt = 0.022 * sin(1.04 * local) + 0.012 * cos(0.82 * local) + 0.03 * jolt - 0.054 * grin
  return [dx, headY, shoulderY, tilt, max(blink, jolt) * (1 - white), white, grin, pulse]
}

let rearProgram,
  seatTex,
  seatUniforms = {}

function initRear() {
  let p = (rearProgram = gl.createProgram())
  gl.attachShader(
    p,
    shader(
      gl.VERTEX_SHADER,
      '\n layout(location=0) in vec3 pos;out vec2 uv;\n void main(){gl_Position=vec4(pos.xy,0.,1.);uv=vec2(.5+.5*pos.x,.5-.5*pos.y);}',
    ),
  )
  gl.attachShader(
    p,
    shader(
      gl.FRAGMENT_SHADER,
      '\n in vec2 uv;out vec4 color;\n uniform sampler2D seat,grain;\n uniform vec4 eyes[2],body[2],sizes[2],motion[2],expression[2];\n uniform vec4 fx,scene;\n float field(vec2 p){return textureLod(grain,p,0.).r-.5;}\n float blob(vec2 v){return exp(-dot(v,v));}\n vec3 photo(vec2 p,float lod){\n  p.y=clamp(p.y,5.+lod*2.,308.-lod*2.);\n  return textureLod(seat,vec2(p.x,p.y+fx.x*313.5)/1254.,lod).rgb;\n }\n vec3 eyeDetail(vec3 col,vec2 p,vec2 e,float size,vec4 act,float level){\n  if(size<.1)return col;\n  vec2 a=(p-e)/vec2(18.*size,7.8*size);\n  if(abs(a.x)>1.26||abs(a.y)>1.9)return col;\n  float lid=act.x;\n  float dist=a.y-.31+.31*a.x*a.x;\n  float mask=1.-smoothstep(.87,1.22,length(vec2(a.x,a.y*.71)));\n  vec3 skin=photo(vec2(p.x,e.y-10.*size),level);\n  vec3 shut=skin*(.87+.12*a.y)*(1.-.73*exp(-dist*dist*10.));\n  col=mix(col,shut,lid*mask);\n  float arc=1.-a.x*a.x;\n  float lens=smoothstep(-.21,.27,arc-abs(a.y+.04)*1.23);\n  vec3 film=vec3(.78,.84,.77)*(.84-.39*length(a)-.13*abs(a.y))+.13*col;\n  film-=vec3(.125)*blob((a-vec2(.0,-.51))/vec2(.38,.53));\n  col=mix(col,film,act.y*lens);\n  return col;\n }\n void main(){\n  vec2 p=vec2(uv.x*1254.,9.4+uv.y*294.7);\n  int j=(scene.x>1.5&&p.x>636.)?1:0;\n  vec4 b=body[j],e=eyes[j],m=motion[j],act=expression[j];\n  bool live=scene.x>.5;\n  vec2 q=p;\n  if(live){\n   vec2 h=(e.xy+e.zw)*.5;\n   float head=1.-smoothstep(.78,1.26,length((p-h)/vec2(161.,177.)));\n   float chest=(1.-smoothstep(.66,1.17,abs(p.x-b.z)/280.))*smoothstep(b.w-92.,b.w,p.y);\n   float upper=head*(1.-smoothstep(b.w-61.,b.w+40.,p.y));\n   q-=vec2(m.x,m.y)*upper+vec2(m.x*.48,m.z)*chest*(1.-upper);\n   q+=vec2(p.y-b.w,h.x-p.x)*(m.w*upper);\n   vec2 lip=q-b.xy;\n   float bend=blob(vec2((abs(lip.x)-28.)/19.,lip.y/16.));\n   q.y+=act.z*bend*12.;\n   q.x-=act.z*bend*sign(lip.x)*6.;\n   q.y-=act.w*blob(lip/vec2(34.,24.))*2.5;\n  }\n  float level=scene.y;\n  vec3 col=photo(q,level);\n  if(live){\n   col=eyeDetail(col,q,e.xy,sizes[j].x,act,level);\n   col=eyeDetail(col,q,e.zw,sizes[j].y,act,level);\n   col*=1.-.44*act.z*blob((q-b.xy)/vec2(50.,11.));\n   col*=1.-.27*act.y*blob((q-(e.xy+e.zw)*.5)/vec2(86.,21.));\n  }\n  // Vapor blooms locally, leaving sharp patches in the glass as it evaporates.\n  if(fx.y>.001){\n   float mist=fx.y;\n   vec2 n=p/512.;\n   float wisps=field(n*.021)+.46*field(n*.092)+.16*field(n*.55);\n   vec2 center=vec2(fx.z,1.07-.36*mist);\n   float vapor=blob((uv-center)/vec2(.25+.33*mist,.60+.43*mist));\n   float wet=clamp(mist*(.23+vapor+.38*wisps),0.,1.);\n   vec3 blur=photo(q,level+3.45*wet);\n   float fleck=field(n);\n   col=mix(col,blur,smoothstep(.04,.85,wet));\n   col=mix(col,vec3(.49,.61,.64)+.15*wisps+.069*fleck,wet*.57);\n  }\n  col*=scene.z;\n  col+=vec3(.16,.107,.047)*fx.w*blob(vec2((uv.x-scene.w)*4.,uv.y-.37));\n  color=vec4(col,1.);\n }',
    ),
  )
  gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    throw Error(gl.getProgramInfoLog(p))
  }
  gl.useProgram(p)
  gl.activeTexture(gl.TEXTURE9)
  seatTex = [pics.mirror, pics.return, pics.ridesA, pics.ridesB].map((pic) => texture(pic))
  gl.uniform1i(gl.getUniformLocation(p, 'seat'), 9)
  gl.uniform1i(gl.getUniformLocation(p, 'grain'), 1)
  for (let key of ['eyes', 'body', 'sizes', 'motion', 'expression', 'scene', 'fx']) {
    seatUniforms[key] = gl.getUniformLocation(p, key)
  }
  gl.useProgram(program)
}

function renderRear(s) {
  const [x, y, w, h] = mirrorBounds(s),
    r = s.rear,
    row = seatRow(s),
    actors = faces[row]
  gl.viewport(
    Math.round((stage.left + x) * res) - 1,
    view.height - Math.round((stage.top + y + h) * res) - 1,
    Math.round(w * res) + 2,
    Math.round(h * res) + 2,
  )
  gl.useProgram(rearProgram)
  gl.activeTexture(gl.TEXTURE9)
  gl.bindTexture(gl.TEXTURE_2D, seatTex[floor(row / 4)])
  let data = [],
    pose = []
  for (let i = 0; i < 2; i++) {
    let a = actors[i] || actors[0] || Array(10).fill(0)
    data.push([...a, 0, 0])
    pose.push(movement(s, i))
  }
  const u = seatUniforms
  for (let [key, arr, offset] of [
    ['eyes', data, 0],
    ['body', data, 4],
    ['sizes', data, 8],
    ['motion', pose, 0],
    ['expression', pose, 4],
  ]) {
    gl.uniform4fv(u[key], arr[0].slice(offset, offset + 4).concat(arr[1].slice(offset, offset + 4)))
  }
  const fog = envelope(s.time - r.fog, 0.83, 0.52, 1.85) * (1 - 0.53 * s.zoom)
  let pool = ((s.z + 12) % 48) / 48
  gl.uniform4f(u.fx, row % 4, fog, (s.n > 1 ? s.n % 2 : s.second) ? 0.28 : 0.74, sin(pool * PI) ** 4)
  gl.uniform4f(
    u.scene,
    actors.length,
    max(0.06, Math.log2(1254 / (w * res))),
    (7 === s.n && s.chosen ? 2.2 : 1.08) - 0.43 * envelope(s.time - r.turn, 0.03, 0.018, 0.33),
    1.55 * pool - 0.28,
  )
  draw(backdrop)
  gl.useProgram(program)
  gl.viewport(0, 0, view.width, view.height)
}
