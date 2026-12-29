import * as T from 'three'
import {box,rod,slab,paint} from './parts'
import {roofGeometry} from './finish'

const shell=roofGeometry()
const bead=new T.TorusGeometry(.39,.017,5,40)
const dark=paint(0x343536,.59,.54),rubber=paint(0x1b2122,.49,.2)
const alloy=paint(0x7e8584,.42,.7),edge=paint(0xced3cf,.29,.76)
const silver=paint(0xc1c4c1,.39,.57),enamel=paint(0xe3e1d4,.38,.24)

function blower(g:T.Group,z:number){
  rod(g,rubber,0,2.916,z,0,2.933,z,.415,32)
  const rim=new T.Mesh(bead,edge)
  rim.position.set(0,2.952,z);rim.rotation.x=-Math.PI/2;g.add(rim)
  for(let j=0;j<11;j++){
    const a=j*Math.PI*2/11
    box(g,alloy,.213*Math.sin(a),2.942,z+.213*Math.cos(a),.076,.023,.286,0,a+.32,.15)
  }
  for(let j=-4;j<=4;j++){
    const x=j*.08
    box(g,edge,x,2.974,z,.014,.017,2*Math.sqrt(.155-x*x))
  }
  rod(g,edge,0,2.937,z,0,2.98,z,.086,16)
}
export function roof(g:T.Group,power:boolean,cabEnd:number){
  const m=new T.Mesh(shell,silver)
  m.position.y=2.496;g.add(m)
  for(const s of [-1,1]){
    for(let j=0;j<2;j++){
      const x=s*(1.025+.132*j)
      for(let q=-9;q<9;q+=3)box(g,j?edge:alloy,x,2.736,q+1.5,.046,.031,3)
    }
    for(let j=-4;j<=4;j++){
      box(g,alloy,s*.604,2.727,2.06*j,1.209,.012,.031)
      box(g,edge,s*.983,2.752,2.06*j,.192,.025,.08)
    }
    // Cable junctions, rubberised inspection hatches and gangway jumpers.
    const hatch=s*4.47
    box(g,rubber,0,2.732,hatch,.626,.022,1.354)
    box(g,alloy,0,2.765,hatch,.574,.057,1.283)
    box(g,silver,0,2.796,hatch,.48,.009,1.199)
    box(g,rubber,0,2.802,hatch+s*.335,.23,.012,.112)
    for(const x of [-.245,.245]){
      box(g,edge,x,2.793,hatch-s*.47,.136,.045,.176)
      rod(g,dark,x,2.824,hatch-s*.558,x,2.824,hatch-s*.382,.019,6)
      for(const k of [-1,1])rod(g,dark,x,2.797,hatch+k*.59,x,2.815,hatch+k*.59,.022,6)
    }
    for(const side of [-1,1]){
      const x=.632*side
      if(s!==cabEnd){
        box(g,dark,x,2.777,s*9.20,.37,.118,.36)
        box(g,edge,x,2.842,s*9.20,.304,.025,.295)
        for(const k of [-1,1]){
          const pole=x+.094*k
          rod(g,rubber,pole,2.851,s*9.32,pole,2.918,s*9.735,.038,7)
          rod(g,rubber,pole,2.918,s*9.735,pole,2.727,s*9.914,.038,7)
        }
      }
      rod(g,dark,x,2.764,s*6.94,x,2.764,s*3.27,.039,8)
      rod(g,alloy,x,2.764,s*3.27,side*.382,2.764,s*2.97,.032,8)
      for(let k=0;k<4;k++){
        const z=s*(3.68+.96*k)
        box(g,edge,x,2.801,z,.177,.035,.073)
        for(const j of [-1,1]){
          box(g,alloy,x+j*.071,2.766,z,.034,.062,.071)
          rod(g,dark,x+j*.069,2.817,z,x+j*.069,2.827,z,.012,6)
        }
      }
    }
    const z=s*7.93
    slab(g,alloy,0,2.765,z,1.38,.106,.95,.046)
    box(g,rubber,0,2.823,z,1.191,.019,.756)
    for(let k=-4;k<=4;k++)box(g,silver,0,2.836,z+.078*k,1.21,.018,.043)
    // The housings have recessed screws held over a black weather gasket.
    box(g,rubber,0,2.735,z,1.431,.031,1.001)
    for(const x of [-.64,.64])for(const d of [-1,1])rod(g,dark,x,2.815,z+d*.4,x,2.832,z+d*.4,.019,6)
    blower(g,s*1.397)
    box(g,dark,0,2.923,.327*s,1.56,.025,.512)
    for(let k=-7;k<=7;k++)box(g,alloy,k*.1,2.949,.327*s,.05,.036,.512)
    for(const side of [-1,1]){
      box(g,edge,.69*side,2.942,s*1.421,.047,.023,1.466)
      for(let k=0;k<7;k++)box(g,dark,.657*side,2.932,s*(.73+k*.225),.082,.017,.034)
      const x=.37*side
      for(let k=0;k<3;k++)box(g,alloy,x,2.75,s*(3.12+k*1.45),.027,.056,1.45)
      for(let k=0;k<4;k++)box(g,edge,x,2.78,s*(2.98+k*.95),.167,.017,.077)
    }
  }
  if(power){
    for(const x of [-.55,.55])for(const z of [5.11,6.24]){
      rod(g,enamel,x,2.785,z,x,3.06,z,.06,8)
      for(let j=0;j<3;j++)rod(g,alloy,x,2.805+.083*j,z,x,2.848+.083*j,z,.101,8)
    }
  }
}

