varying vec3 D;
uniform highp sampler3D atlas;
uniform vec3 sunDir,lowC,midC;
uniform float cover,night,tm,travel,wet,veil,dust;
float field(vec3 p,float h){
 float m=texture(atlas,p*.157).r;
 return m+.14*(texture(atlas,p*.53).g-.5)+cover-1.004-.24*pow(abs(2.*h-1.),2.);
}
void main(){
 vec3 ray=normalize(D);
 float y=ray.y;
 if(y<.002)discard;
 vec3 origin=vec3(tm*.024,.19,-travel*.00054+tm*.007);
 float mu=max(0.,dot(ray,sunDir));
 vec3 light=mix(vec3(1.,.97,.88),vec3(.43,.5,.68),night);
 vec3 shade=mix(vec3(.435,.56,.725),vec3(.045,.062,.143),night);
 vec3 col=vec3(0.);
 float T=1.,strata=1.;
 float sum=0.;
 float j=.5+.58*(hash(floor(gl_FragCoord.xy))-.5);
 for(int i=0;i<17;i++){
  float h=(float(i)+j)/17.;
  float t=(.71+h*.54)/max(.036,y);
  vec3 p=origin+ray*t;
  p.y*=1.38;
  float v=field(p,h);
  if(v>-.069){
   v+=.179*(texture(atlas,p*1.23).r-.57)+.085*(texture(atlas,p*3.2).g-.47);
   float d=max(0.,v)*smoothstep(0.,.12,h)*(1.-smoothstep(.78,1.,h));
   if(d>0.){
    float occ=max(0.,field(p+sunDir*.121,min(1.,h+.12)))*6.4+max(.0,field(p+sunDir*.33,min(1.,h+.34)))*3.6;
    float lit=exp(-occ*1.51);
    float glow=.15+.73*lit+.478*h+.141*mu;
    float lobe=.28*pow(mu,12.)+.86*pow(mu,80.);
    vec3 local=mix(shade,light,min(1.18,glow))+(lit*lobe+.031)*light;
    local=mix(local,lowC,.59*smoothstep(3.,16.,t));
    local=mix(local,shade,wet*.53);
    float a=1.-exp(-d*2.26/(y+.22));
    col+=T*a*local;
    T*=1.-a;
    sum+=d;
    if(T<.016)break;
   }
  }
 }
 float corona=texture(atlas,ray*vec3(1.4,5.6,1.4)+tm*.002).g;
 float cirrus=smoothstep(.56,.93,corona+.18*(texture(atlas,ray*vec3(4.,25.,4.)-tm*.003).g-.5))*.38;
 col+=T*cirrus*light;T*=1.-cirrus;
 float bolt=(pow(max(0.,cos(tm*1.81)),55.)+.45*pow(max(0.,cos(tm*1.81-.36)),120.))*veil;
 float x=ray.x/max(.32,-ray.z)-.126+.28*y-.041*n(vec2(y*41.,floor(tm*2.)))-.019*n(vec2(y*149.));
 col+=bolt*vec3(.66,.55,1.)*((1.-T)*.65+exp(-abs(x)*519.)+.43*exp(-abs(x)*38.));
 float alpha=1.-T;
 gl_FragColor=vec4(col/max(alpha,.001),alpha*smoothstep(.003,.091,y));
}