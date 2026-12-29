import * as T from './vendor/three.module.js'

export function quad(uniforms, fragmentShader) {
  const mesh = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
      fragmentShader,
      depthTest: !1,
      depthWrite: !1,
    }),
  )
  mesh.frustumCulled = !1
  return mesh
}

export function filmTarget(w = 1, h = 1) {
  const rt = new T.WebGLRenderTarget(w, h)
  rt.texture.minFilter = T.LinearMipmapLinearFilter
  rt.texture.generateMipmaps = !0
  return rt
}

export const negative =
  '\n uniform float climate;\n vec3 printFilm(vec3 color,vec3 broad,vec2 uv){\n   float l=dot(color,vec3(.24,.67,.09));\n   vec3 halo=max(vec3(0.),broad-.52);\n   vec3 cool=climate==0.?vec3(.005,.03,.066):vec3(-.012,.028,.04);\n   vec3 hot=climate==1.?vec3(.005,.03,.026):vec3(.067,.023,-.01);\n   color=mix(vec3(l),color,climate==3.?.87:climate==2.?.92:.96);\n   color+=cool*(1.-smoothstep(.04,.57,l))+hot*smoothstep(.36,1.,l);\n   color+=halo*halo*(climate==0.?.33:.62);\n   color+=.36*color*(1.-color)*(2.*color-1.);\n   color=vec3(.011,.016,.022)+color*.985;\n   vec3 high=max(color-.82,0.);\n   color=color-high+high/(1.+high*3.25);\n   vec2 offset=uv-.5;\n   return color*(1.-.245*dot(offset,offset));\n }\n'

const processPlate =
  negative +
  '\n varying vec2 v;\n uniform sampler2D plate,air;\n uniform vec4 crop;\n void main(){\n   vec2 uv=crop.xy+v*crop.zw;\n   vec3 c=texture2D(plate,uv).rgb;\n   vec3 blur=texture2D(plate,uv,3.7).rgb;\n   vec3 fog=texture2D(air,uv).rgb;\n   vec3 mist=climate==0.?vec3(.568,.685,.784):climate==1.?vec3(.556,.704,.72):\n     climate==2.?vec3(.547,.667,.685):vec3(.864,.634,.441);\n   vec3 beam=climate==1.?vec3(.787,.93,.977):climate==3.?vec3(1.,.655,.274):vec3(1.,.861,.576);\n   float glow=climate==1.?.115:climate==3.?.345:.258;\n   vec3 base=mix(c,blur,min(.5,fog.y*.29+fog.z*.13));\n   base=mix(base,mist,fog.y);\n   base+=beam*glow*fog.x*(1.-base*.63);\n   base+=.085*max(blur-.42,0.)*beam;\n   gl_FragColor=vec4(printFilm(base,blur,v),1.);\n }\n'

export class Atmosphere {
  constructor(sun) {
    this.plate = filmTarget()
    this.plate.depthTexture = new T.DepthTexture(1, 1)
    this.air = new T.WebGLRenderTarget(1, 1, {
      depthBuffer: !1,
    })
    this.crop = new Float32Array([0, 0, 1, 1])
    this.climate = {
      value: 0,
    }
    const map = sun.uniforms
    this.fog = quad(
      {
        depthMap: {
          value: this.plate.depthTexture,
        },
        sunDepth: map.sunDepth,
        sunMatrix: map.sunMatrix,
        sunVector: map.sunVector,
        invVP: {
          value: new T.Matrix4(),
        },
        climate: this.climate,
      },
      '\n varying vec2 v;\n uniform sampler2D depthMap,sunDepth;\n uniform mat4 invVP,sunMatrix;\n uniform vec3 sunVector;\n uniform float climate;\n void main(){\n   float d=texture2D(depthMap,v).r;\n   vec3 point=(invVP*vec4(v*2.-1.,d*2.-1.,1.)).xyz;\n   vec3 ray=vec3(0.,.4,.916515);\n   float sky=step(.9999,d);\n   float distanceFog=1.-smoothstep(-6.,7.,point.z);\n   float ds=clamp(12.-.57*point.z,2.,15.)/14.;\n   vec3 light=(sunMatrix*vec4(point,1.)).xyz*.5+.5;\n   vec3 dir=(sunMatrix*vec4(ray*ds,0.)).xyz*.5;\n   float hash=.5+.22*(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5);\n   light+=dir*hash;\n   float sum=0.;\n   for(int i=0;i<14;i++){\n      float z=texture2D(sunDepth,light.xy).r;\n      float lit=smoothstep(-.0013,.0013,z-light.z);\n      sum+=lit*(1.-smoothstep(.46,.5,max(abs(light.x-.5),abs(light.y-.5))));\n      light+=dir;\n   }\n   float density=climate==1.?.335:climate==2.?.202:.244;\n   float mist=distanceFog*density;\n   float beam=ds*sum*.0714;\n   // Bands of haze between gaps in the canopy, parallel to the projected key light.\n   float lane=dot(point,normalize(cross(ray,sunVector)))*1.55;\n   float gaps=.53+.17*sin(lane)+.14*sin(lane*1.41)+.11*sin(lane*3.28)+.06*sin(lane*7.96);\n   beam*=.21+1.19*smoothstep(.39,.8,gaps);\n   gl_FragColor=vec4(beam*(1.-sky),mist*(1.-sky),sky,1.);\n }\n',
    )
    this.output = quad(
      {
        plate: {
          value: this.plate.texture,
        },
        air: {
          value: this.air.texture,
        },
        crop: {
          value: this.crop,
        },
        climate: this.climate,
      },
      processPlate,
    )
    this.output.renderOrder = -100
  }
  bake(renderer, camera, season) {
    this.climate.value = season
    this.fog.material.uniforms.invVP.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse)
    this.air.setSize(Math.ceil(this.plate.width / 3), Math.ceil(this.plate.height / 3))
    renderer.setRenderTarget(this.air)
    renderer.render(this.fog, camera)
    renderer.setRenderTarget(null)
  }
}
