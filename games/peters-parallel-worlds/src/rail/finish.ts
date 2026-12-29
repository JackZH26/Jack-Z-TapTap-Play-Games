// The moving cabin samples the same station exposures that the player sees.
// The return trip shares this surface, lit by the cooler sky of the viaduct.
import * as T from 'three'

export function railFinish(mat:T.Material, kind:number, day:T.Texture, eclipse:T.Texture, phase:T.IUniform) {
  mat.customProgramCacheKey=()=> 'commuter-'+kind
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{railDay:{value:day},railDusk:{value:eclipse},railPhase:phase})
    shader.vertexShader='varying vec3 coach; varying float platformZ;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      coach=position;platformZ=position.z+modelMatrix[3].z;
      #include <begin_vertex>`)
    shader.fragmentShader=`
      varying vec3 coach;
      varying float platformZ;
      uniform sampler2D railDay,railDusk;
      uniform float railPhase;
      const int cabin=`+kind+`;
    `+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 ref=reflect(-normalize(vViewPosition),normal);
      bool front=cabin==3 || abs(coach.z+40.)>39.9;
      float horizontal=front?coach.x:coach.z;
      vec2 uvMirror=vec2(.51+.32*ref.x-.164*horizontal+.027*platformZ,
                        .54+.28*ref.y+.183*(coach.y-1.5));
      uvMirror.x=1.-abs(mod(uvMirror.x,2.)-1.);
      uvMirror.y=clamp(uvMirror.y,.02,.98);
      vec3 env=mix(texture2D(railDay,uvMirror,1.15).rgb,
                   texture2D(railDusk,uvMirror,1.15).rgb,railPhase);
      env*=env;
      float fres=pow(max(0.,1.-abs(dot(normalize(vViewPosition),normal))),3.);
      #ifdef EXPRESS
        vec3 nightRail=mix(vec3(.011,.03,.055),vec3(.25,.42,.63),smoothstep(-.12,.76,ref.y));
        vec3 ember=vec3(.89,.337,.084)*exp(-abs(ref.y+.38*ref.x+.014*coach.z-.31)*6.);
        env=mix(env*vec3(.18,.31,.47),nightRail+ember,.77);
      #endif
      if(cabin==4){
        outgoingLight=outgoingLight*.77+env*.046+vec3(.068,.016,.004);
      }else if(cabin>0){
        float stripe=coach.y+.16*horizontal;
        float gloss=exp(-abs(stripe-1.81)*7.)+.14*exp(-abs(stripe-1.59)*56.);
        float lit=1.-smoothstep(1.77,1.85,coach.y);
        vec3 inside=vec3(.006,.018,.027)+vec3(.071,.036,.018)*lit*.38;
        float lamp=1.-smoothstep(.006,.024,abs(coach.y-(1.984-abs(coach.x)*.084)));
        if(front){
          lamp*=1.-smoothstep(.36,.51,abs(abs(coach.x)-.63));
          float visor=smoothstep(1.84,1.87,coach.y);
          inside*=1.-visor*.69;
          inside+=vec3(.058,.135,.15)*exp(-abs(coach.y-1.01)*34.);
        }
        outgoingLight=inside+env*(.33+.46*fres)+gloss*vec3(.035,.056,.069)
                  +vec3(.62,.41,.24)*lamp*.45;
        if(cabin==3){
          // The glass is a bowed surface in front of the controls and seats.
          float border=max(abs(coach.x)/1.28,abs(coach.y-1.514)/.669);
          float rim=smoothstep(.87,.986,border);
          float skyLine=coach.y+.092*coach.x+.38*ref.y;
          float sweep=exp(-abs(skyLine-1.96)*7.)+.23*exp(-abs(skyLine-1.73)*54.);
          float dots=.5+.5*sin(330.*coach.x)*sin(312.*coach.y);
          outgoingLight=vec3(.005,.018,.028)+env*vec3(.44,.6,.71)*(.71+.39*fres)
                    +sweep*vec3(.063,.106,.151)+vec3(.63,.47,.26)*lamp*.28;
          outgoingLight*=1.-rim*(.34+.36*dots);
          diffuseColor.a=.62+.28*rim+.08*fres;
        }
      }else{
        float seam=abs(fract((coach.z+.97)/1.98)-.5);
        float ribs=1.-smoothstep(.001,.001+max(fwidth(coach.x),.003),abs(mod(coach.x+.075,.15)-.075));
        float roof=smoothstep(2.64,2.73,coach.y);
        float panel=1.-smoothstep(.002,.009+fwidth(seam),seam);
        float high=exp(-abs(ref.y-.2)*19.);
        outgoingLight=outgoingLight*(.67-.09*ribs*roof-.16*panel)+env*(.13+.26*fres);
        outgoingLight+=vec3(.056,.081,.108)*(.32+.64*roof+high);
        outgoingLight+=vec3(.15,.089,.054)*exp(-abs(ref.x+.72)*12.);
        if(abs(coach.x)>1.37 && coach.y<2.52){
          // Rolled stainless steel, dark weather seals and the tiny rim
          // of grime trapped below each rain strip. Filter out distant grain.
          float y=coach.y, z=mod(coach.z+2.5,5.)-2.5;
          float lens=max(abs(z)-1.48,abs(y-1.302)-.553);
          float doors=max(abs(abs(z)-2.5)-.706,abs(y-1.068)-1.037);
          float seamEdge=min(abs(lens),abs(doors));
          float sill=exp(-abs(y-1.88)*42.)*step(abs(z),1.54);
          float wet=.51+.49*sin(floor(122.*coach.z)*71.13);
          float scratch=sin(423.*y+2.*sin(coach.z*1.2))*(1.-smoothstep(.001,.008,fwidth(y)));
          outgoingLight*=1.-.47*exp(-seamEdge*26.)-.21*sill-.14*wet*exp(-abs(y-2.37)*12.)+.031*scratch;
          outgoingLight+=vec3(.037,.046,.058)*pow(.5+.5*sin(9.*y+ref.x*4.),4.);
        }
        if(roof>0.){
          // Contact falloff from the actual per-car positions in hardware.ts.
          // Use undeformed coordinates so shadows stay on the curved train.
          vec2 deck=abs(vec2(coach.x,mod(coach.z,20.)-10.));
          vec2 service=abs(deck-vec2(0.,4.47))-vec2(.313,.677);
          vec2 vent=abs(deck-vec2(0.,7.93))-vec2(.69,.475);
          vec2 fan=deck-vec2(.85,2.43);
          vec2 line=abs(deck-vec2(.632,5.105))-vec2(.028,1.84);
          vec2 box=abs(deck-vec2(.632,9.2))-vec2(.185,.18);
          float ao=min(length(max(service,vec2(0.))),length(max(vent,vec2(0.))));
          ao=min(ao,min(length(max(fan,vec2(0.))),length(max(box,vec2(0.)))));
          float grout=exp(-ao*15.)+.84*exp(-length(max(line,vec2(0.)))*27.);
          grout+=.42*exp(-abs(deck.x-1.025)*31.)+.33*exp(-abs(deck.x-1.157)*32.);
          float deckMask=1.-smoothstep(2.731,2.755,coach.y);
          float dirt=exp(-abs(mod(deck.y+1.03,2.06)-1.03)*16.);
          float grain=sin(coach.x*379.+.9*sin(11.*coach.z))*(1.-smoothstep(.35,1.6,fwidth(coach.x)*379.));
          float polish=.5+.5*cos(floor(deck.x*6.66)*23.+floor(deck.y/2.06)*12.4);
          float sheen=pow(max(0.,1.-abs(ref.x-.29)),8.);
          outgoingLight*=1.+roof*(.058*grain-.108*polish-.144*dirt);
          outgoingLight+=vec3(.10,.14,.19)*sheen*roof*polish;
          outgoingLight*=1.-roof*deckMask*.59*clamp(grout,0.,1.);
        }
      }
      #include <opaque_fragment>`)
  }
}

// Give the roof longitudinal vertices so the long highlights follow a bend.
export function roofGeometry(){
  const half=new T.Vector3(1.4245,.23,9.775),r=.213
  const inner=half.clone().addScalar(-r),lo=inner.clone().negate()
  const g=new T.BoxGeometry(2*half.x,2*half.y,2*half.z,12,6,26)
  const axis=new T.Vector3(),p=new T.Vector3(),N=new T.Vector3()
  for(let i=0;i<g.attributes.position.count;i++){
    p.fromBufferAttribute(g.attributes.position,i)
    axis.copy(p).clamp(lo,inner)
    N.subVectors(p,axis).normalize()
    p.copy(axis).addScaledVector(N,r)
    g.attributes.position.setXYZ(i,p.x,p.y,p.z)
    g.attributes.normal.setXYZ(i,N.x,N.y,N.z)
  }
  return g
}
