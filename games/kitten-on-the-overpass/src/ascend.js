import * as T from 'three'
import { clamp, ease, frontAt, mix } from './route.js'
import { uniform } from './geometry.js'

// A short cut to the struck side of the car. Attach the lens to the closest
// physical axle. This also handles a swipe into the middle of a long trailer.
export function encounter(g, fleet, portrait, camera) {
  const u = g.clock,
    side = g.hit.side
  const car = g.course.traffic.find((c) => c.id === g.hit.car)
  const info = fleet.details(g.hit.type)
  const initial = frontAt(car, g.t) + info.length * 0.5
  let axle = info.axles[0]
  for (const z of info.axles) if (Math.abs(z - initial) < Math.abs(axle - initial)) axle = z
  const travel = car.v * Math.min(u, 0.228) * 0.375
  const wheelZ = axle - initial + travel
  const forward = 0.47 + info.r * 1.81 - u * 4.01
  const fall = ease(0.012, 0.241, u)
  const x0 = car.x + side * info.half
  const y = 0.168 + 0.14 * info.r - 0.166 * fall
  const x = clamp(x0 + side * mix(0.54, -0.138, fall), -4.91, 4.91)
  const gap = Math.hypot(forward, x - x0)
  camera.position.set(x, y, wheelZ + forward)
  return {
    fov: 73 + portrait * 23 + fall * 4,
    pitch: -Math.atan2(info.r * 0.83 - y, gap) * 0.79,
    yaw: side * Math.atan2((x - x0) * side + 0.115, forward),
    roll: side * (0.047 + 0.97 * fall),
  }
}

export function ascentBackground() {
  const texture = new T.WebGLRenderTarget(8, 8, {
    generateMipmaps: true,
    minFilter: T.LinearMipMapLinearFilter,
  })
  const screen = new T.Scene()
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2)
  const mat = new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: { backgroundMap: uniform(texture.texture), age: uniform(0), aspect: uniform(1) },
    vertexShader: `varying vec2 t;
      void main(){t=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `varying vec2 t;
      uniform float age,aspect;
      uniform sampler2D backgroundMap;
      void main(){
        vec2 v=(t-.5)*vec2(aspect,1.);
        vec3 scenery=textureLod(backgroundMap,t,2.25).rgb;
        vec3 blur=textureLod(backgroundMap,t,4.34).rgb;
        vec3 c=.55*mix(scenery,blur,.22)+vec3(.028,.048,.093);
        float falloff=exp(-2.45*dot(v,v));
        float drift=v.x/(1.4-t.y);
        float a=.31*sin(23.*drift+age*.74)+.27*cos(46.*drift-age);
        a+=.25*sin(13.*drift+age*.48)+.17*cos(85.*drift+age*.67);
        float shaft=(.62+.58*a)*exp(-abs(drift)*4.)*smoothstep(.0,1.22,t.y);
        vec3 moon=vec3(.97,.86,.651)*shaft+vec3(.164,.181,.22)*falloff;
        float clear=smoothstep(2.74,3.37,age);
        c+=moon*smoothstep(.178,.791,age);
        c*=.62+.38*falloff;
        gl_FragColor=vec4(c*(1.-clear*.45),1.);
      }`,
  })
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), mat)
  quad.frustumCulled = false
  screen.add(quad)
  return {
    resize(w, h) {
      texture.setSize(Math.max(8, w | 0), Math.max(8, h | 0))
    },
    draw(renderer, scene, camera, hero, time) {
      mat.uniforms.age.value = time
      mat.uniforms.aspect.value = camera.aspect
      renderer.setRenderTarget(texture)
      renderer.clear()
      renderer.render(scene, camera)
      renderer.setRenderTarget(null)
      renderer.clear()
      renderer.render(screen, cam)
      renderer.render(hero, camera)
    },
  }
}
