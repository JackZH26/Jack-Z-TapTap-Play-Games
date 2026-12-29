import { cuts } from './crew.js'

import * as T from './vendor/three.module.js'

import { garment, silhouette, fabric } from './tailor.js'

import { pose } from './motion.js'

export const dyes = [
  '#e81028',
  '#fffdf3',
  '#398b42',
  '#1879bb',
  '#ffc130',
  '#8f50b5',
  '#905634',
  '#ff7621',
  '#ff93b2',
  '#202532',
  '#00aaa7',
  '#b5b7c4',
  '#c23a3f',
  '#467789',
  '#767eb1',
  '#385463',
]

export const wardrobe = [
  [0xe3d7d1, 0x153852, 0xffad0a, 0xfffaf0],
  [0x333849, 0xeeeae0, 0x5ac2ff, 0xfff7e5],
  [0xd39b71, 0x287449, 0xcadb54, 0x8bcb76],
  [0x1d253b, 0x175188, 0xffb922, 0x51b7e9],
  [0x47342e, 0xffb221, 0x171e38, 0xffdf75],
  [0xded3ee, 0x6d39a6, 0xffbd27, 0xb473ee],
  [0xffddb2, 0x804029, 0xfd8137, 0xc9966b],
  [0x311e27, 0xf76212, 0xfee06a, 0xffae35],
  [0x633745, 0xfd91b7, 0xd1284f, 0xffcdd6],
  [0x878897, 0x151c2c, 0xffc524, 0x213446],
  [0x233943, 0x009591, 0xf6d973, 0x6fe4c2],
  [0x605053, 0x8492a7, 0xeae6dc, 0xc3cbd2],
  [0xe9d9ce, 0xe64339, 0xff4029, 0xfffaf2],
  [0x493437, 0x24485d, 0xda912b, 0x8aa3a4],
  [0xffcf91, 0x5d658b, 0xff9476, 0xf1eee2],
  [0x22303c, 0x394953, 0xe47d42, 0x7a9588],
]

const body =
  '\n  attribute vec4 joints, weights, style, cut;\n  varying vec4 suit;\n  uniform highp sampler2D palette;\n  uniform vec3 sunVector;\n  varying vec3 P,N,rest;\n  varying vec4 outfit;\n  #ifdef DETAIL\n    varying vec2 st;\n  #else\n    attribute vec3 pigment;\n    varying vec3 tint;\n  #endif\n  mat4 joint(float j){\n    int k=gl_InstanceID*15+int(j);\n    return mat4(texelFetch(palette,ivec2(0,k),0),texelFetch(palette,ivec2(1,k),0),\n                texelFetch(palette,ivec2(2,k),0),texelFetch(palette,ivec2(3,k),0));\n  }\n  void main(){\n    vec4 w=weights/dot(weights,vec4(1.));\n    mat4 skin=joint(joints.x)*w.x;\n    if(w.y>0.)skin+=joint(joints.y)*w.y;\n    if(w.z>0.)skin+=joint(joints.z)*w.z;\n    if(w.w>0.)skin+=joint(joints.w)*w.w;\n    rest=position;\n    float face=smoothstep(.826,.873,rest.y);\n    float profile=sin(style.w*3.74);\n    vec3 p=position;\n    p.x*=1.+profile*mix(.078,.115,face);\n    p.z*=1.+.085*cos(style.w*1.3);\n    p.y+=face*profile*(p.y-.89)*.078;\n    p.z+=face*smoothstep(.018,.055,p.z)*.003*sin(style.w*2.4);\n    float fingers=smoothstep(.145,.168,abs(rest.x))*(1.-smoothstep(.411,.472,rest.y));\n    p.z+=.028*fingers*fingers;\n    p.x-=sign(p.x)*.010*fingers;\n    p.y+=.016*fingers*fingers;\n    suit=cut;\n    if(cut.x>0.){\n      float b=cut.x-.1;\n      float head=smoothstep(.818,.87,rest.y);\n      float jaw=(1.-smoothstep(.88,.919,rest.y))*head;\n      float body=smoothstep(.41,.71,rest.y)*(1.-head);\n      // Build broad shoulders without shifting the glove anchors.\n      p.x=position.x*(1.+(.137*b+.036)*body+.124*b*head+.22*b*jaw+\n          .116*b*(1.-smoothstep(.39,.54,rest.y))*(1.-fingers))-.01*sign(p.x)*fingers;\n      p.z=mix(p.z,position.z,head)+.011*b*jaw;\n      p.y-=.005*b*jaw;\n      p.z+=.011*b*body*smoothstep(.0,.045,p.z);\n      p.z+=.02*head*(1.-smoothstep(-.098,-.054,rest.z));\n      float brow=smoothstep(.92,.93,rest.y)*(1.-smoothstep(.93,.942,rest.y));\n      p.y+=b*brow*(abs(p.x)-.032)*.21*step(.026,rest.z);\n    }\n    mat4 world=instanceMatrix*skin;\n    vec4 wp=world*vec4(p,1.);\n    #ifdef SHADE\n      wp.xz+=max(0.,wp.y-instanceMatrix[3].y)*(-sunVector.xz);\n      wp.y=instanceMatrix[3].y;\n    #endif\n    P=wp.xyz;\n    N=mat3(world)*normal;\n    outfit=style;\n    #ifdef DETAIL\n      st=uv;\n    #else\n      tint=pigment;\n    #endif\n    gl_Position=projectionMatrix*viewMatrix*wp;\n  }\n'

const world = new T.Matrix4(),
  rgb = new T.Color()

export class Cast {
  constructor(scene) {
    this.poseData = new Float32Array(7680)
    const tex = new T.DataTexture(this.poseData, 4, 480, T.RGBAFormat, T.FloatType)
    this.cuts = new T.InstancedBufferAttribute(new Float32Array(128), 4)
    this.styles = new T.InstancedBufferAttribute(new Float32Array(128), 4)
    this.uniforms = {
      palette: {
        value: tex,
      },
      sunVector: {
        value: new T.Vector3(-0.81, 1, 0.42),
      },
      daylightMap: {
        value: null,
      },
      daylightMatrix: {
        value: new T.Matrix4(),
      },
      occlusion: {
        value: 0,
      },
      lightColor: {
        value: new T.Vector3(1.12, 1.02, 0.89),
      },
      sky: {
        value: new T.Vector3(0.91, 0.99, 1.09),
      },
    }
    this.coat = new T.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: body,
      fragmentShader:
        '\n varying vec3 P,N,rest;\n varying vec4 outfit;\n varying vec4 suit;\n uniform vec3 lightColor,sky,sunVector;\n uniform sampler2D daylightMap;\n uniform mat4 daylightMatrix;\n uniform float occlusion;\n #ifdef DETAIL\n   varying vec2 st;\n   uniform sampler2D fabric,relief,finish;\n #else\n   varying vec3 tint;\n #endif\n void main(){\n   vec3 n=normalize(N);\n   float rough=.66;\n   #ifdef DETAIL\n     vec3 a=texture2D(fabric,st).rgb;\n     vec3 x=cross(dFdy(P),n),y=cross(n,dFdx(P));\n     vec2 u=dFdx(st),v=dFdy(st);\n     vec3 t=x*u.x+y*v.x, b=x*u.y+y*v.y;\n     vec3 bump=texture2D(relief,st).rgb*2.-1.;\n     float k=inversesqrt(max(max(dot(t,t),dot(b,b)),1.e-16));\n     n=normalize(n*max(.56,bump.z)+k*(t*bump.x+b*bump.y)*.82);\n     rough=clamp(texture2D(finish,st).g,.32,.93);\n   #else\n     vec3 a=tint;\n   #endif\n   float l=dot(a,vec3(.27,.6,.13));\n   float h=rest.y;\n   float coat=(1.-smoothstep(.80,.836,h))*smoothstep(.078,.148,h)*(1.-smoothstep(.018,.125,a.r-a.b));\n   float shell=smoothstep(.452,.476,h);\n   float band=abs(abs(rest.x)-.066);\n   float placket=(1.-smoothstep(.002,.008,abs(rest.x)))*smoothstep(.04,.064,rest.z)*shell;\n   float harness=(1.-smoothstep(.009,.014,band))*smoothstep(.49,.6,h)*step(.022,rest.z);\n   float hem=smoothstep(.445,.453,h)*(1.-smoothstep(.456,.464,h));\n   vec3 dye=mix(vec3(.16,.205,.254)+.032*cos(outfit.w),outfit.rgb,shell);\n   float thread=sin(1450.*rest.y+84.*rest.z)*cos(1320.*rest.x);\n   float fine=1.-smoothstep(.002,.006,length(fwidth(rest)));\n   vec3 fabricColor=dye*(l*2.04+.28)*(1.+fine*.034*thread);\n   fabricColor=mix(fabricColor,vec3(.08,.095,.11)+l*.21,max(placket,harness)*.9);\n   fabricColor+=vec3(.36,.355,.31)*(1.-smoothstep(.0003,.0019,abs(rest.x)))*placket;\n   fabricColor*=1.-hem*.42;\n   vec3 albedo=mix(a,fabricColor,coat);\n   float flesh=smoothstep(.045,.155,a.r-a.b)*smoothstep(.12,.34,a.r);\n   albedo*=1.+flesh*(.08+.205*cos(outfit.w*.91));\n   float hair=smoothstep(.835,.87,h)*(1.-smoothstep(.113,.247,l))*(1.-flesh);\n   albedo+=hair*vec3(.31,.225,.142)*(.5+.5*sin(outfit.w*2.34));\n   float cuffs=smoothstep(.108,.142,abs(rest.x))*(1.-smoothstep(.494,.503,h));\n   albedo=mix(albedo,vec3(.09,.115,.148)+l*.13,cuffs);\n   float stripe=smoothstep(.122,.14,abs(rest.x))*(1.-smoothstep(.005,.008,abs(h-.572)));\n   albedo+=vec3(.27,.275,.245)*stripe*coat;\n   if(suit.x>0.){\n     float x=abs(rest.x);\n     float front=step(.014,rest.z);\n     float stripe=1.-smoothstep(.02,.099,abs(fract((rest.x+.06*rest.z)*69.)-.5));\n     vec3 wool=mix(vec3(.112,.128,.16),outfit.rgb,shell);\n     wool*=.52+l*1.73;\n     wool+=vec3(.071,.073,.069)*stripe*fine;\n     wool*=.92+fine*.0475*thread;\n     // Crisp shirt triangle and silk tie between the lapels.\n     float torso=front*step(.56,h)*step(h,.818);\n     float shirt=torso*step(x,.010+.22*(h-.56));\n     wool=mix(wool,vec3(.78,.745,.641)*(.62+.58*l),shirt);\n     wool=mix(wool,vec3(.19,.045,.075)+l*.085,shirt*step(x,.016-.032*(h-.56)));\n     albedo=mix(albedo,wool,coat);\n     albedo=mix(albedo,vec3(.096,.093,.105)+.12*l,max(cuffs,1.-smoothstep(.068,.092,h)));\n     float faceMask=smoothstep(.842,.87,h)*front;\n     float grain=fract(sin(dot(floor(rest.xy*1220.),vec2(91.7,36.2)))*318.83);\n     float beardLine=.876+.014*smoothstep(.014,.037,x)+.011*smoothstep(.034,.048,x);\n     float beardMask=1.-smoothstep(beardLine-.005,beardLine+.006,h);\n     float lip=1.-smoothstep(.003,.009,abs(h-.883));\n     float moustache=(1.-smoothstep(.001,.0045,abs(h-.8905+.255*x)))*(1.-smoothstep(.015,.024,x));\n     vec3 hairTone=mix(vec3(.093,.06,.05),vec3(.39,.356,.32),suit.z)+.09*grain;\n     albedo=mix(albedo,hairTone,hair*.87);\n     albedo=mix(albedo,hairTone,faceMask*suit.y*max(.81*moustache,beardMask*(1.-lip*(1.-step(.013,x))))*(.73+.26*grain));\n     albedo=mix(albedo,vec3(.12,.087,.068),.33*suit.y*faceMask*lip*(1.-step(.016,x)));\n     albedo=mix(albedo,vec3(.12,.123,.14),step(.806,h)*(1.-step(.842,h))*(1.-flesh));\n     albedo*=1.-.18*suit.y*faceMask*smoothstep(.89,.916,h);\n     float shade=smoothstep(.885,.952,h);\n     albedo*=1.-.41*suit.w*shade;\n     float scar=abs(rest.x+.024-.31*(h-.895));\n     albedo+=vec3(.102,-.035,-.027)*(1.-smoothstep(.0004,.0018,scar))*step(.876,h)*step(h,.924)*front*suit.y;\n     rough=mix(rough,.48,coat);\n   }\n   vec3 key=normalize(sunVector), V=normalize(cameraPosition-P);\n   float ndl=dot(n,key), edge=pow(max(0.,1.-abs(dot(n,V))),3.);\n   float ambient=.725+.15*n.y;\n   float diffuse=clamp((ndl+.14)/1.14,0.,1.);\n   float spec=pow(max(0.,dot(n,normalize(key+V))),mix(74.,9.,rough));\n   vec3 sunCoord=(daylightMatrix*vec4(P,1.)).xyz*.5+.5;\n   float keyShade=smoothstep(-.001,.001,sunCoord.z-.001-texture2D(daylightMap,sunCoord.xy).r);\n   keyShade*=occlusion*(1.-smoothstep(.44,.49,max(abs(sunCoord.x-.5),abs(sunCoord.y-.5))));\n   diffuse*=1.-keyShade*.76;\n   spec*=1.-keyShade*.9;\n   vec3 c=albedo*(sky*ambient+lightColor*(.61*diffuse));\n   c+=lightColor*spec*(.045+.113*(1.-rough))+.086*edge*sky;\n   float rim=pow(max(0.,1.-abs(dot(n,V))),2.)*smoothstep(-.1,.86,ndl);\n   c+=lightColor*(.45*rim+.11*edge*diffuse)*(1.-.81*keyShade);\n   c+=vec3(.093,.088,.077)*flesh*(.56+.44*max(0.,n.z));\n   c+=vec3(.088,.031,.011)*flesh*clamp(.68-ndl,0.,1.);\n   c*=.64+.36*smoothstep(0.,.11,h);\n   c*=mix(vec3(1.),vec3(.83,.9,.96),keyShade);\n   gl_FragColor=vec4(c,1.);\n }\n',
    })
    const shade = new T.ShaderMaterial({
      uniforms: this.uniforms,
      defines: {
        SHADE: 1,
      },
      side: T.DoubleSide,
      transparent: !0,
      depthWrite: !1,
      stencilWrite: !0,
      stencilRef: 1,
      stencilFunc: T.NotEqualStencilFunc,
      stencilZPass: T.ReplaceStencilOp,
      depthFunc: T.LessDepth,
      vertexShader: body,
      fragmentShader: 'void main(){gl_FragColor=vec4(.018,.054,.121,.41);}',
    })
    const g = silhouette()
    g.setAttribute('cut', this.cuts)
    g.setAttribute('style', this.styles)
    this.mesh = new T.InstancedMesh(g, this.coat, 32)
    this.shadow = new T.InstancedMesh(g, shade, 32)
    this.shadow.instanceMatrix = this.mesh.instanceMatrix
    this.shadow.renderOrder = -5
    for (const obj of [this.mesh, this.shadow]) {
      obj.frustumCulled = !1
      obj.count = 0
      scene.add(obj)
    }
  }
  load() {
    return garment(!1)
      .then((g) => {
        this.detailed ? g.dispose() : this.swap(g)
      })
      .catch(() => {})
  }
  async loadDetail() {
    this.detailPromise && (await this.detailPromise)
    if (this.detailed || this.detailPromise || document.hidden) {
      return !1
    }
    this.detailPromise = Promise.allSettled([garment(!0), fabric('color'), fabric('normal'), fabric('finish')])
      .then((results) => {
        if (results.some((result) => 'rejected' === result.status)) {
          for (const result of results) {
            'fulfilled' === result.status && result.value.dispose()
          }
          return !1
        }
        const [geo, f, r, m] = results.map((result) => result.value)
        Object.assign(this.uniforms, {
          fabric: {
            value: f,
          },
          relief: {
            value: r,
          },
          finish: {
            value: m,
          },
        })
        this.coat.defines.DETAIL = 1
        this.coat.needsUpdate = !0
        this.swap(geo)
        this.detailed = !0
        return !0
      })
      .catch(() => {})
      .finally(() => {
        this.detailPromise = null
      })
    return this.detailPromise
  }
  swap(g) {
    this.mesh.geometry.dispose()
    g.setAttribute('cut', this.cuts)
    g.setAttribute('style', this.styles)
    this.shadow.geometry = this.mesh.geometry = g
  }
  clear() {
    this.mesh.count = 0
    this.shadow.count = 0
  }
  add(a, x, z, h, t) {
    const { bones, yaw, flow, cup } = pose(a, x, z, h, t)
    const index = this.mesh.count++
    a.studio || this.shadow.count++
    world.makeRotationY(yaw).multiplyScalar(h)
    world.elements[15] = 1
    world.setPosition(x, 0.068, z)
    this.mesh.setMatrixAt(index, world)
    if (a.crew) {
      const [build, beard, grey, hat, , coat] = cuts[a.kind]
      this.cuts.setXYZW(index, build + 0.1, beard, grey, 'slick' === hat || 'bob' === hat ? 0 : 1)
      rgb.set(a.mask || coat).convertLinearToSRGB()
    } else {
      this.cuts.setXYZW(index, 0, 0, 0, 0)
      rgb.setHex(wardrobe[a.kind][1]).convertLinearToSRGB()
    }
    this.styles.setXYZW(index, rgb.r, rgb.g, rgb.b, a.kind + (a.idx % 5) * 0.17)
    for (let i = 0; i < 15; i++) {
      bones[i].toArray(this.poseData, 16 * (15 * index + i))
    }
    return {
      bones,
      world,
      flow,
      cup,
    }
  }
  flush() {
    this.mesh.instanceMatrix.needsUpdate = !0
    this.cuts.needsUpdate = !0
    this.styles.needsUpdate = !0
    this.uniforms.palette.value.needsUpdate = !0
  }
}
