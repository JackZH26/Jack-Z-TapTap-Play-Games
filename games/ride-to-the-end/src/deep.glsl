varying vec3 D;
uniform highp sampler3D atlas;
uniform float tm,az,night,wet,moonRadius,lunarWeight;
uniform vec3 moonDir;
uniform mat3 starRotation;
uniform vec3 highC,midC,lowC,slot,weights,sunDir;
const float pi=3.14159265359;
float arc(float d,float w){return exp(-abs(d)/max(.00001,w));}
float space(vec3 p){return texture(atlas,p).g;}
float stars(vec2 p,float r){
 vec2 ij=floor(p*r);float seed=hash(ij);
 vec2 off=vec2(hash(ij+22.81),hash(ij-7.17))*.62+.19;
 vec2 xy=fract(p*r)-off;
 float d=length(xy),sz=.023+.052*pow(seed,13.);
 return step(.76,seed)*(.76+.21*sin(tm*(.43+seed)+seed*427.))*(exp(-d*d/(sz*sz))+.19*exp(-d*13.));
}
vec3 sidereal(vec3 dir,float strength){
 vec2 p=vec2(atan(dir.x,-dir.z),asin(dir.y));p.x+=.00072*tm;
 vec3 a=dir*1.066+vec3(11.1,1.,.8);
 float s=space(a),z=space(a*2.2+s*.1),r=space(a*7.1+.12*z),f=space(a*18.+.05*r);
 float dust=(s*.35+z*.31+r*.22+f*.12);
 float band=p.y-.225-.26*sin(2.6*p.x)+.09*(z-.5);
 float neb=exp(-8.7*abs(band))*pow(dust,2.7)*strength;
 vec3 h=mix(vec3(.24,.27,.68),vec3(1.,.64,.52),smoothstep(.34,.69,s));
 vec3 c=neb*h*(1.5+1.7*f)*(.33+.67*smoothstep(.0,.044,abs(band+.064*(r-.5))));
 float points=stars(p,87.)+.82*stars(p,168.)+.51*stars(p,300.);
 return c+points*(.72+neb)*mix(vec3(.73,.83,1.),vec3(1.,.78,.58),z);
}
vec3 accretion(vec3 p,float k){
 float r=length(p.xz),a=atan(p.z,p.x)+tm*.32/(.17+r);
 vec3 u=vec3(cos(a),sin(a),r*6.);
 float f=space(u*.86)+.44*space(u*vec3(2.,2.,5.));
 float heat=exp(-max(0.,r-.19)*6.6)*(1.-smoothstep(.54,.84,r));
 float beam=.98-.49*p.x/(r+.12);
 return mix(vec3(1.,.262,.037),vec3(1.28,.94,.63),heat*beam)*beam*(.17+f)*heat*2.9*k;
}
vec3 singularity(vec2 q,vec3 ray,vec3 background){
 q=mat2(.993,.119,-.119,.993)*q;
 float r=length(q),b=.096;
 vec2 e=q/max(r,.0003);
 float halo=arc(r-b,.009);
 vec3 bent=normalize(ray+vec3(-e.x,-e.y,0.)*.012/max(.012,r-b+.017));
 vec3 c=background;
 if(r<.37)c=mix(c,sidereal(bent,.83)+vec3(.012,.015,.037),1.-smoothstep(.2,.37,r));
 c*=smoothstep(b-.001,b+.001,r);
 // Integrate emissivity along a bent 3D path through a tilted, flared disk.
 vec3 disk=vec3(0.);
 for(int j=0;j<32;j++){
  float z=.57-float(j)*.035;
  float lens=1.-.018*(.53-z)/max(.006,r*r+.09*z*z);
  vec3 p=vec3(q*max(.0,lens),z);
  float R=length(p.xz);
  float h=p.y+.105*z+.003*sin(R*36.+tm);
  float density=exp(-abs(h)/(.003+.021*R))*smoothstep(.122,.155,R);
  if(z<0.)density*=smoothstep(b,b+.008,r);
  if(density>.004)disk+=accretion(p,density*.32);
 }
 // Indirect view of the far side in the first lensed image.
 float f=atan(q.y,q.x);
 float l=abs(r-(.098+.036*abs(e.y)));
 float inner=arc(l,.008+.009*abs(e.y))*(.33+.84*space(vec3(cos(f),sin(f),r*48.+.13*tm)));
 disk+=vec3(1.35,.58,.23)*inner*(.76+.42*e.y)*(1.-.37*e.x);
 disk+=vec3(1.,.61,.32)*(.32*halo+.82*arc(r-b,.0017));
 disk+=vec3(.54,.2,.067)*arc(q.y,.052)*exp(-abs(q.x)*3.);
 return c+1.-exp(-disk*(.055+.945*smoothstep(b-.004,b+.008,r)));
}
vec3 eventSky(int k,vec3 c,vec3 dir,vec2 p){
 float x=p.x,y=p.y;
 vec3 ice=vec3(.67,.91,1.),cream=vec3(1.,.825,.49);
 if(k==1||k==23){
  float d=length(p-vec2(.066,k==23?.102:.124));
  c+=cream*(.23*arc(d,.22)+.11*arc(d,.11));
  if(k==1)c+=.21*cream*arc(length(p-vec2(-.132,.193)),.045);
 }
 if(k==4||k==5)c+=vec3(.22,.26,.39)*arc(acos(clamp(dot(moonDir,dir),-1.,1.))-moonRadius,.078);
 if(k==9)c=singularity(p-vec2(-.036,.21),dir,c);
 if(k==6||k==22||k==17){
  if(k==22){
   float a=space(dir*1.4+2.),b=space(dir*4.+.18*a);
   c+=mix(vec3(.39,.089,.43),vec3(.14,.5,.66),b)*smoothstep(.25,.78,a*.47+b*.39+space(dir*13.)*.14)*.84;
  }
  if(k==17)for(int i=0;i<11;i++){
   float j=float(i),s=fract(tm*(.24+.006*j)+j*.623);
   vec2 t=p-vec2(.84*hash(vec2(j))-.26-.48*s,.53-.54*s);
   c+=ice*arc(t.x-.9*t.y,.001)*smoothstep(-.002,.001,t.y)*exp(-17.*max(t.y,0.));
  }
 }
 if(k==7||k==21){
  vec3 veil=vec3(0.);
  for(int j=0;j<12;j++){
   float z=float(j)*.037;
   vec2 t=vec2(x*(1.6-z)+.037*tm,z+.011*tm);
   float base=.094+.17*z+.109*(n(t*4.)-.39)+.031*sin(11.*x+tm*.34+z*11.);
   float fold=sin((x+z*.13)*8.2+3.2*n(t*3.));
   float d=y-base-.064*fold;
   float rays=.45+.42*n(t*vec2(112.,3.))+.14*n(t*vec2(580.,1.));
   vec3 tint=mix(vec3(.03,.91,.58),vec3(.44,.14,.98),smoothstep(.034,.245,d));
   veil+=tint*(k==21?smoothstep(.68,.94,rays)*.361:.123*rays)*smoothstep(-.027,.003,d)*exp(-max(d,0.)*10.);
  }
  c+=veil;
 }
 if(k==12){
  vec2 t=p-vec2(.04,.196);
  float l=length(t),g=l-.117;
  c=(c+cream*(.18*arc(g,.064)+.84*arc(g,.003)+.41*space(vec3(t/max(.00001,l),tm*.04))*arc(g,.084)));
 }
 if(k==10||k==11||k==18||k==19){
  float r=length(p-vec2(.0,k==11?.195:-.097));
  float phase=mod(r+.002*tm,.083);
  vec3 hue=.54+.46*cos(phase*91.+vec3(.0,2.,4.));
  if(k==10)c+=hue*.395*arc(phase-.038,.019)*smoothstep(.14,.21,r)*(1.-smoothstep(.34,.45,r));
  if(k==11)c+=cream*(.39*arc(r-.13,.005)+.17*arc(r-.145,.003)+1.12*arc(r,.052));
  if(k==18)c+=ice*(arc(r-.313,.004)+.64*arc(r-.332,.001)+.25*arc(r-.3,.03))*(.52+.25*space(dir*14.));
  if(k==19)c+=cream*arc(phase-.04,.009)*.52*space(dir*3.);
 }
 if(k==15)c+=.35*vec3(1.,.48,.66)*arc(y-.184-.06*sin(x*8.+tm*.7),.027)*space(dir*7.);
 return c;
}
void main(){
 vec3 u=normalize(D);
 float y=asin(u.y),x=atan(u.x,-u.z)-az;
 vec3 c=mix(lowC,midC,smoothstep(-.066,.196,y));
 c=mix(c,highC,smoothstep(.08,.61,y));
 float mu=max(0.,dot(u,sunDir));
 c+=vec3(1.,.799,.48)*(.13*pow(mu,7.)+.46*pow(mu,73.))*(1.-night);
 if(night>.05){
  vec3 stars=vec3(0.);
  if(lunarWeight<.9999)stars=sidereal(u,.76)*(1.-lunarWeight);
  if(lunarWeight>.0001)stars+=sidereal(normalize(starRotation*u+vec3(0.,-.115,0.)),.76)*lunarWeight;
  c+=stars*smoothstep(.05,.87,night)*night*night*(1.-wet*.96)*smoothstep(.035,.23,y);
 }
 vec3 color=vec3(.0);
 for(int j=0;j<3;j++)if(weights[j]>.00001)color+=eventSky(int(slot[j]+.5),c,u,vec2(x,y))*weights[j];
 gl_FragColor=vec4(mix(lowC,color,smoothstep(-.02,.085,y))+.004*(hash(gl_FragCoord.xy)-.5),1.);
}