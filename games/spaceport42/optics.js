import * as T from './three.js'

export function lensPass(renderer) {
  const canHDR = renderer.extensions.has('EXT_color_buffer_float')
  if (!canHDR) {
    return (scene, camera) => renderer.render(scene, camera)
  }
  const rt = new T.WebGLRenderTarget(2, 2, {
    type: T.HalfFloatType,
    depthBuffer: !0,
    samples: Math.min(renderer.capabilities.maxSamples, innerWidth < 620 ? 2 : 4),
  })
  rt.depthTexture = new T.DepthTexture(2, 2, T.UnsignedIntType)
  const field = new Uint8Array(64 ** 3)
  let seed = 75093
  for (let i = 0; i < field.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    field[i] = seed >>> 24
  }
  const weather = new T.Data3DTexture(field, 64, 64, 64)
  weather.format = T.RedFormat
  weather.minFilter = weather.magFilter = T.LinearFilter
  weather.wrapS = weather.wrapT = weather.wrapR = T.RepeatWrapping
  weather.needsUpdate = !0
  const u = {
    field: {
      value: weather,
    },
    pose: {
      value: new T.Matrix3(),
    },
    progress: {
      value: 0,
    },
    focusDistance: {
      value: 30,
    },
    surface: {
      value: rt.texture,
    },
    zmap: {
      value: rt.depthTexture,
    },
    inv: {
      value: new T.Matrix4(),
    },
    px: {
      value: new T.Vector2(),
    },
    sunPos: {
      value: new T.Vector2(),
    },
    sky: {
      value: 0,
    },
  }
  const mat = new T.ShaderMaterial({
    depthTest: !1,
    depthWrite: !1,
    toneMapped: !0,
    uniforms: u,
    vertexShader: '\n varying vec2 st;\n void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}\n ',
    fragmentShader:
      '\n uniform sampler2D surface,zmap;\n uniform vec2 px,sunPos;\n uniform float sky,progress,focusDistance;\n uniform mat3 pose;\n uniform highp sampler3D field;\n float density(vec3 v){\n  vec3 q=v*vec3(.00068,.0013,.00068)+vec3(.33,.516,.83);\n  return texture(field,q).r*.54+texture(field,q*2.11).r*.25+texture(field,q*4.7).r*.125+texture(field,q*9.96).r*.059+texture(field,q*21.6).r*.026;\n }\n vec3 vapor(vec3 col,vec3 v,float random){\n  vec3 direction=pose*normalize(v);\n  vec3 eye=vec3(0.,(progress-.212)*730.,0.);\n  float stopAt=min(112.,length(v));\n  float stepSize=stopAt/16.;\n  float trans=1.;\n  vec3 scatter=vec3(0.);\n  for(int i=0;i<16;i++){\n   float t=(float(i)+random)*stepSize;\n   vec3 loc=eye+direction*t;\n   float band=1.-smoothstep(18.,53.,abs(loc.y));\n   float d=band*smoothstep(.29,.682,density(loc));\n   float light=smoothstep(-49.,41.,loc.y)*.62+.38*clamp(1.-density(loc+vec3(-4.,4.,1.)),.0,1.);\n   vec3 tint=mix(vec3(.097,.14,.207),vec3(1.36,1.22,.942),light*light);\n   float extinction=mix(.0038,.088,smoothstep(focusDistance+3.,focusDistance+13.,t));\n   float attenuation=exp(-d*stepSize*extinction);\n   scatter+=trans*(1.-attenuation)*tint;\n   trans*=attenuation;\n   if(trans<.02)break;\n  }\n  return mix(col,scatter+trans*col,smoothstep(.081,.137,progress)*(1.-smoothstep(.32,.426,progress)));\n }\n uniform mat4 inv;\n varying vec2 st;\n vec3 positionAt(vec2 uv){\n  vec4 p=inv*vec4(uv*2.-1.,texture2D(zmap,uv).r*2.-1.,1.);\n  return p.xyz/p.w;\n }\n float noise(vec2 uv){return fract(52.982*fract(dot(floor(uv),vec2(.06711056,.00583715))));}\n float occlusion(vec3 p,float random){\n  vec3 ex=positionAt(st+vec2(px.x,0.))-p,wx=p-positionAt(st-vec2(px.x,0.));\n  vec3 ey=positionAt(st+vec2(0.,px.y))-p,wy=p-positionAt(st-vec2(0.,px.y));\n  vec3 n=cross(abs(ex.z)<abs(wx.z)?ex:wx,abs(ey.z)<abs(wy.z)?ey:wy);\n  n/=max(1.e-9,length(n));\n  float dist=max(.001,-p.z*inv[1][1]*2.*px.y);\n  float bias=max(.006,.42*dist);\n  float radius=clamp(.64/dist,5.,50.);\n  float phi=random*6.283;\n  vec2 ray=vec2(cos(phi),sin(phi));\n  float sum=0.;\n  for(int i=0;i<16;i++){\n   float f=(float(i)+.65)/16.;\n   vec2 delta=px*round(ray*(1.5+radius*f*f));\n   vec3 v=positionAt(st+delta)-p;\n   float dis2=dot(v,v);\n   float fac=max(0.,dot(v,n)-bias)*inversesqrt(dis2+.0001);\n   sum+=fac*(1.-smoothstep(.08,.9,dis2));\n   ray=mat2(-.73737,-.67549,.67549,-.73737)*ray;\n  }\n  return clamp(sum*.139,0.,.71);\n }\n void main(){\n  vec3 p=positionAt(st);\n  float random=noise(gl_FragCoord.xy);\n  vec3 c=max(texture2D(surface,st).rgb,vec3(0.));\n  if(-p.z<62.){\n   c*=1.-occlusion(p,random)*vec3(.98,.95,.89);\n  }\n  vec2 ray=vec2(.7071,.7071);\n  vec3 glow=vec3(0.);\n  for(int i=0;i<10;i++){\n   vec3 h=texture2D(surface,st+ray*px*(float(i)*.97+1.)).rgb;\n   glow+=max(h-1.2,vec3(0.))*(.036-float(i)*.00325);\n   ray=mat2(-.73737,-.67549,.67549,-.73737)*ray;\n  }\n  c+=min(glow,vec3(.31));\n  // Keep ambient sky at the horizon dark, retain the lit Earth as a broad cold bounce.\n  if(progress>.081&&progress<.426)c=vapor(c,p,random);\n  float luminance=dot(c,vec3(.2126,.7152,.0722));\n  c=mix(vec3(luminance),c,.867);\n  c*=mix(vec3(.946,1.015,1.063),vec3(1.018,.988,.941),smoothstep(.016,.68,luminance));\n  gl_FragColor=vec4(c,1.);\n  #include <tonemapping_fragment>\n  #include <colorspace_fragment>\n  gl_FragColor.rgb=clamp(gl_FragColor.rgb*1.025-vec3(.008,.006,.002)+(random-.5)*.012,0.,1.);\n }',
  })
  const screen = new T.Scene(),
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  screen.add(new T.Mesh(new T.PlaneGeometry(2, 2), mat))
  const size = new T.Vector2()
  return (scene, camera, progress = 0) => {
    renderer.getDrawingBufferSize(size)
    u.focusDistance.value = camera.position.length()
    u.pose.value.setFromMatrix4(camera.matrixWorld)
    u.progress.value = progress
    rt.setSize(size.x, size.y)
    u.px.value.set(1 / size.x, 1 / size.y)
    u.inv.value.copy(camera.projectionMatrixInverse)
    renderer.setRenderTarget(rt)
    renderer.render(scene, camera)
    let info = {
      draw: renderer.info.render.calls,
      tri: renderer.info.render.triangles,
    }
    renderer.setRenderTarget(null)
    renderer.render(screen, cam)
    return info
  }
}
