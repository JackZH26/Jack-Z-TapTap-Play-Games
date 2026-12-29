// Mechanical details shared by the station train and the returning express.
// Forward is +Z, the cab mounting plate is at Z=0 and the floor is Y=0.
import * as T from 'three'
import {box,label,paint,rod,slab} from './parts'
import {sheet,rect,txt} from './stationArt'

const iron=paint(0x424849,.53,.53),black=paint(0x13191c,.47,.13)
const rubber=paint(0x1b2122,.49,.2),steel=paint(0x7e8584,.42,.7)
const aluminium=paint(0xced3cf,.29,.76),white=paint(0xe3e1d4,.38,.24)
const stripe=paint(0xdf5412,.44,.24),plum=paint(0x632117,.63,.25)
const teal=paint(0x54cace,.34,.16,.67),gold=paint(0xffb63b,.46,.33,.39)
const alloy=paint(0x636260,.38,.59)
const hoop=new T.TorusGeometry(.052,.008,6,18)
const stamp=label(480,112,c=>{
  rect(c,'#161e20',0,0,480,112,6)
  c.strokeStyle='#d8b575';c.lineWidth=5
  c.beginPath();c.arc(61,56,37,0,Math.PI*2);c.stroke()
  c.beginPath();c.ellipse(61,56,56,11,-.38,0,Math.PI*2);c.stroke()
  txt(c,'P',60,56,45,'#ffeec8')
  txt(c,'P A R A L L E L',278,42,41,'#fff2cf',700)
  txt(c,'E X P R E S S   /   2 1 2 6',280,83,24,'#ffca80')
},.42)
const pin=(g:T.Group,x:number,y:number,z:number,r=.013)=>rod(g,aluminium,x,y,z,x,y,z+.011,r,6)

function tube(g:T.Group,mat:T.Material,r:number,coords:number[][],steps=12){
  const path=new T.CatmullRomCurve3(coords.map(v=>new T.Vector3(v[0],v[1],v[2])))
  const mesh=new T.Mesh(new T.TubeGeometry(path,steps,r,6,false),mat)
  g.add(mesh)
}

// The worn band is rotationally symmetric. Only the inspection stripe,
// balance drillings and machining lines need the wheel's angular position.
const disc=paint(0x4b5153,.43,.51)
disc.customProgramCacheKey=()=> 'brakedisc'
disc.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec2 axle;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    float local=mod(position.z,20.)-10.;
    float distanceToTruck=local-sign(local)*6.67;
    vec2 radial=vec2(position.y+.68,distanceToTruck-sign(distanceToTruck)*.99);
    #ifdef EXPRESS
      float spin=(noseZ-driveZ*.675)/(.416*.80);
    #else
      float spin=modelMatrix[3].z/.416;
    #endif
    axle=mat2(cos(spin),-sin(spin),sin(spin),cos(spin))*radial;
    #include <begin_vertex>`)
  shader.fragmentShader='varying vec2 axle;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    float r=length(axle);
    float theta=atan(axle.y,axle.x+.00001);
    float crisp=1.-smoothstep(.009,.031,fwidth(r));
    float concentric=exp(-abs(r-.324)*66.);
    float drilling=smoothstep(.54,.91,cos(theta*11.))*exp(-abs(r-.286)*81.);
    outgoingLight+=vec3(.126,.11,.085)*(.13+concentric*.57);
    outgoingLight*=1.-drilling*crisp;
    float mark=(1.-smoothstep(.015,.024,abs(axle.x)))*step(.32,axle.y);
    outgoingLight+=vec3(.65,.50,.25)*mark*crisp;
    #include <opaque_fragment>`)
}

// A narrow rim over each rail, a flange on the gauge side and a recessed
// centre disc. Rail height is derived from the same wheel radius in way.js.
export function runningGear(g:T.Group){
  for(const centre of [-6.67,6.67]){
    box(g,iron,0,-.422,centre,1.256,.27,2.83)
    for(const z of [centre-.99,centre+.99]){
      rod(g,black,-.96,-.68,z,.96,-.68,z,.101,10)
      for(const s of [-1,1]){
        const disk=(a:number,b:number,r:number,m:T.Material,steps=16)=>
          rod(g,m,s*a,-.68,z,s*b,-.68,z,r,steps)
        disk(.569,.60,.451,iron,24)
        disk(.6,.749,.416,steel,24)
        disk(.748,.76,.375,disc,24)
        disk(.76,.779,.237,iron)
        disk(.779,.841,.163,alloy)
        box(g,iron,s*.933,-.64,z,.236,.294,.358)
        disk(1.047,1.083,.134,rubber)
        disk(1.083,1.094,.089,steel,8)
        disk(1.095,1.105,.056,iron,12)
        for(let j=0;j<4;j++){
          const y=-.68+.107*Math.sin(j*Math.PI/2), dz=z+.107*Math.cos(j*Math.PI/2)
          rod(g,steel,1.076*s,y,dz,1.098*s,y,dz,.016,6)
        }
      }
    }
    for(const s of [-1,1]){
      const x=s*.962
      box(g,black,x,-.461,centre,.222,.192,2.98)
      box(g,iron,x,-.519,centre,.26,.067,3.08)
      box(g,iron,x,-.689,centre,.191,.139,1.424)
      for(const d of [-1,1]){
        const z=centre+d*.502
        rod(g,rubber,x,-.661,z,x,-.315,z,.145,10)
        for(let j=0;j<3;j++)rod(g,alloy,x,-.632+.088*j,z,x,-.595+.088*j,z,.153,10)
        rod(g,steel,x*1.17,-.695,z,x*1.17,-.367,z+d*.37,.034)
        rod(g,rubber,x*1.17,-.698,z,x*1.17,-.532,z+d*.19,.052)
      }
      for(const d of [-1,1]){
        const z=centre+d*.241
        const coils=Array.from({length:37},(_,i)=>[s*(1.114+.065*Math.cos(i*.698)), -.664+i*.0087,z+.065*Math.sin(i*.698)])
        tube(g,alloy,.015,coils,34)
        for(const y of [-.675,-.344])rod(g,iron,s*1.112,y,z,s*1.112,y+.027,z,.087,8)
        for(const j of [0,1]){
          const dz=centre+d*(.502+.37*j), y=j===0?-.695:-.367
          rod(g,iron,x*1.05,y,dz,x*1.215,y,dz,.061)
          rod(g,steel,x*1.21,y,dz,x*1.228,y,dz,.036,6)
        }
      }
      box(g,iron,x*1.157,-.53,centre,.083,.13,.297)
      box(g,steel,x*1.206,-.529,centre,.017,.106,.251)
      box(g,rubber,x*1.216,-.535,centre,.012,.067,.213)
      for(let j=0;j<3;j++)box(g,aluminium,x*1.226,-.511-j*.019,centre,.008,.006,.171)
    }
  }
  for(const s of [-1,1]){
    for(const z of [-2.94,-1.28,.38,2.04,3.61]){
      box(g,iron,s*1.004,-.412,z,.434,.452,1.429)
      box(g,alloy,s*1.225,-.414,z,.021,.361,1.313)
      for(let j=0;j<4;j++)box(g,rubber,s*1.246,-.322-j*.057,z,.026,.03,1.03)
    }
    rod(g,rubber,s*1.021,-.711,-3.93,s*1.021,-.711,3.4,.043)
  }
}

function pilot(n:T.Group){
  slab(n,iron,0,-.245,-.096,2.694,.403,.388,.078)
  box(n,black,0,-.421,-.115,2.264,.206,.244)
  slab(n,rubber,0,-.258,.124,.89,.414,.1,.047)
  for(const s of [-1,1]){
    // Folded plough with a dark replaceable wear edge and stepped louvers.
    const x=.871*s
    slab(n,alloy,x,-.455,.111,.819,.5,.254,.065,.25,-s*.117)
    slab(n,steel,x,-.573,.206,.809,.247,.068,.032,.29,-s*.117)
    box(n,iron,x,-.692,.187,.814,.052,.071,.29,-s*.117)
    box(n,black,x,-.219,.253,.728,.211,.039)
    for(let j=0;j<4;j++)box(n,steel,x,-.291+.047*j,.279,.697,.012,.037,.36)
    for(const dx of [-.275,0,.275])pin(n,x+s*dx,-.582,.254+.116*dx,.017)
    box(n,iron,s*1.336,-.197,-.255,.079,.347,.767)
    for(const y of [-.36,-.115])box(n,steel,s*1.332,y,-.362,.146,.029,.493)
    // Brake hose to the shut-off cock beside the automatic coupler.
    tube(n,rubber,.031,[[s*.415,-.151,.217],[s*.363,-.25,.37],[s*.31,-.501,.355],[s*.218,-.596,.338],[s*.142,-.473,.32]])
    rod(n,steel,s*.415,-.154,.186,s*.407,-.19,.3,.048,8)
    box(n,s>0?stripe:teal,s*.414,-.18,.292,.108,.035,.057)
  }
  rod(n,iron,0,-.278,.098,0,-.278,.417,.161,12)
  slab(n,alloy,0,-.268,.401,.476,.372,.216,.049)
  slab(n,black,0,-.234,.496,.438,.246,.048,.02)
  for(const s of [-1,1]){
    box(n,steel,.159*s,-.218,.541,.061,.172,.093)
    pin(n,s*.16,-.326,.525,.017)
    pin(n,s*.155,-.143,.574,.012)
    box(n,steel,s*.072,-.413,.507,.094,.049,.069)
  }
  rod(n,iron,-.026,-.221,.499,.044,-.241,.628,.089,8)
  rod(n,steel,.026,-.227,.611,.054,-.242,.644,.069,8)
  box(n,black,0,-.419,.463,.295,.071,.091)
}

function interior(n:T.Group){
  box(n,rubber,0,1.45,-1.055,2.769,1.927,.111)
  box(n,iron,.173,1.474,-.963,.795,1.727,.054)
  box(n,black,.173,1.534,-.92,.622,.932,.027)
  box(n,steel,.173,1.056,-.892,.648,.027,.022)
  box(n,rubber,0,.854,-.031,2.577,.222,.452)
  box(n,iron,0,.965,-.043,2.49,.035,.423)
  for(const s of [-1,1]){
    const x=s*.805
    slab(n,black,x,1.29,-.648,.458,.752,.27,.092)
    slab(n,rubber,x,1.552,-.649,.377,.283,.294,.078)
    box(n,iron,x,1.027,-.086,.621,.159,.331,.106)
    box(n,rubber,x,1.111,-.078,.669,.027,.359,.106)
    for(let j=-2;j<=2;j++)box(n,j===1?gold:teal,x+j*.095,1.034,.087,.053,.016,.012)
    rod(n,steel,s*1.171,.864,-.516,s*1.171,2.213,-.516,.02)
    rod(n,iron,s*.327,.97,-.06,s*.327,1.165,-.113,.018)
    rod(n,black,s*.265,1.165,-.113,s*.389,1.165,-.113,.033)
    box(n,iron,x,2.091,-.083,1.083,.162,.044)
    box(n,black,x,2.021,-.054,1.13,.028,.053)
    box(n,steel,s*.562,1.632,-.927,.019,1.01,.018)
  }
  box(n,black,0,2.213,-.333,2.793,.089,.941)
}

// Taper the glass towards the A pillars. The very slight crown varies the
// reflection from overhead wires and keeps each piece inside its rubber bead.
function windshield(n:T.Group,window:T.Material){
  const pane=new T.PlaneGeometry(2.558,1.338,36,5)
  const p=pane.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i)
    p.setZ(i,.318-.044*(x*x/1.64)-.024*y)
  }
  pane.computeVertexNormals()
  const glass=new T.Mesh(pane,window)
  n.add(glass);glass.position.y=1.514
  box(n,rubber,0,1.513,.32,.05,1.357,.044,-.024)
  box(n,steel,0,1.513,.342,.013,1.347,.008,-.024)
  for(const s of [-1,1]){
    const x=s*.634
    box(n,black,s*1.272,1.534,.258,.053,1.342,.061,-.024)
    box(n,alloy,s*1.299,1.54,.26,.014,1.29,.031,-.024)
    for(const y of [.862,2.164]){
      const z=y<1?.326:.3
      box(n,rubber,x,y,z,1.248,.046,.052,0,s*.035)
      box(n,alloy,x,y-.019,z+.025,1.219,.007,.014,0,s*.035)
    }
    // Wiper motor, parallelogram links, joint and articulated blade.
    const ax=s*.795
    rod(n,steel,ax,.843,.306,ax,.843,.37,.047,12)
    rod(n,black,ax,.843,.369,ax,.843,.384,.033,12)
    rod(n,rubber,ax,.843,.375,s*.469,1.196,.38,.015)
    rod(n,iron,ax-s*.041,.874,.375,s*.427,1.201,.38,.009)
    rod(n,steel,s*.474,1.196,.361,s*.474,1.196,.388,.024)
    box(n,black,s*.523,1.195,.355,.861,.027,.018,0,0,s*.178)
    box(n,iron,s*.523,1.211,.36,.554,.014,.018,0,0,s*.178)
    pin(n,ax,.843,.384,.011)
  }
}

export function cab(n:T.Group,lead:boolean,window:T.Material,art:{destination:T.Material,number:T.Material}){
  const light=lead?paint(0xfff0c6,.21,.1,2.27):paint(0xca230e,.32,.15,1.46)
  slab(n,white,0,.35,.005,2.878,.917,.454,.131)
  slab(n,white,0,2.377,.002,2.868,.568,.442,.162)
  slab(n,rubber,0,2.348,.176,2.704,.456,.213,.1)
  slab(n,rubber,0,.73,.178,2.696,.337,.199,.069)
  slab(n,stripe,0,.411,.212,2.781,.321,.069,.03)
  box(n,plum,0,.227,.225,2.696,.027,.026)
  box(n,white,0,.294,.249,2.733,.012,.009)
  slab(n,iron,0,2.373,.291,1.516,.315,.043,.02)
  sheet(n,art.destination,0,2.372,.318,1.476,.264)
  sheet(n,art.number,-.906,.716,.29,.539,.156)
  sheet(n,stamp,.789,.712,.294,.713,.166)
  for(const s of [-1,1]){
    slab(n,white,s*1.356,1.445,0,.159,2.051,.412,.079)
    box(n,rubber,s*1.305,1.51,.171,.105,1.369,.168)
    for(let i=0;i<3;i++)pin(n,s*1.335,.972+i*.512,.25,.013)
    const x=s*1.026
    slab(n,alloy,x,2.37,.276,.461,.23,.063,.03)
    slab(n,black,x,2.37,.31,.435,.203,.047,.023)
    for(let j=-1;j<=1;j++){
      const u=x+j*.131
      const bevel=new T.Mesh(hoop,aluminium)
      bevel.position.set(u,2.37,.35);n.add(bevel)
      rod(n,steel,u,2.37,.329,u,2.37,.349,.053,16)
      rod(n,light,u,2.37,.349,u,2.37,.359,.038,16)
    }
    for(const a of [-1,1])pin(n,x+.194*a,2.446,.333,.009)
    box(n,iron,x,.425,.248,.308,.108,.022)
    box(n,aluminium,x,.427,.266,.281,.086,.023)
    box(n,rubber,x,.428,.28,.253,.061,.016)
    for(let i=-2;i<=2;i++)box(n,light,x+i*.046,.427,.292,.036,.027,.014)
    box(n,steel,s*.997,.114,.219,.478,.024,.014)
    pin(n,s*.982,.163,.226)
    pin(n,s*1.17,.163,.226)
    rod(n,alloy,s*1.424,.231,-.187,s*1.424,.653,-.187,.014)
    // Only interior gangways need jumper cables. A cab has a low-profile
    // aerial and the two flared bases of the wind deflector instead.
    roofAerial(n,s)
  }
  pilot(n)
  interior(n)
  windshield(n,window)
}
function roofAerial(n:T.Group,s:number){
  slab(n,steel,s*.656,2.738,-.651,.326,.058,.467,.028)
  slab(n,white,s*.656,2.795,-.689,.232,.088,.334,.043)
  if(s===1){
    slab(n,iron,0,2.736,-1.106,.278,.058,.432,.026)
    slab(n,white,0,2.818,-1.106,.153,.156,.323,.056)
  }
}
