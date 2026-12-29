// Adapted from norio/tokyo-platform (MIT), see public/TOKYO-LICENSE.
import * as T from 'three'
import { box, label, paint, rod, slab } from './parts'
import { group, rect, sheet, txt } from './stationArt'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import {roof} from './hardware'
import {cab as cabHardware,runningGear} from './cab'
import {railFinish} from './finish'
const trainLength = 80
const silver=paint(0xc1c4c1,.39,.57)
const shade=paint(0x7e8584,.42,.7)
const edge=paint(0xced3cf,.29,.76)
const rubber=paint(0x1b2122,.49,.2)
const enamel=paint(0xe3e1d4,.38,.24)
const seats=paint(0x815448,.76,0)
const orange=paint(0xdf5412,.44,.24)
const dark=paint(0x343536,.59,.54)
const warm=paint(0xfff6df,.46,.07,1.67)
const windscreen=paint(0x233238,.16,.55)
const frontGlass=new T.MeshStandardMaterial({
  color:0x183c44,roughness:.1,metalness:.2,transparent:true,opacity:.57,depthWrite:false
})
const glass=new T.MeshStandardMaterial({
  color:0x1a373b,roughness:.12,metalness:.33,transparent:true,opacity:.56,depthWrite:false
})
const count=trainLength/20

function screens() {
  const destination=label(800,140,c=>{
    rect(c,'#0b1010',0,0,800,140)
    rect(c,'#c53d0e',10,6,287,128,4)
    // One destination texture for both cabs and every side display.
    const face='"Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif'
    c.letterSpacing='9px'
    txt(c,'过去',156,55,77,'#fffdf3',800,face)
    c.letterSpacing='26px'
    txt(c,'未来',559,53,85,'#fff2c9',800,face)
    c.letterSpacing='2px'
    txt(c,'Past',154,111,34,'#fffdf3')
    txt(c,'Future',548,112,36,'#ffedcc')
    for(let j=0;j<800;j+=4)rect(c,'#0403028c',j,0,1,140)
    for(let j=0;j<140;j+=4)rect(c,'#04030277',0,j,800,1)
  },1.65)
  const notice=label(256,160,c=>{
    rect(c,'#fffaf2',0,0,256,160)
    rect(c,'#2c576d',0,0,256,60)
    txt(c,'優先席',128,33,47,'#fffaf2')
    txt(c,'Priority Seats',128,83,26)
    for (let i=0;i<4;i++){
      rect(c,'#245470',18+i*57,105,49,49,7)
      txt(c,'席',42+i*57,132,29,'white')
    }
  })
  const number=label(256,88,c=>{
    rect(c,'#111517',0,0,256,88)
    txt(c,'2126 T',128,45,62,'#fc7d32')
  },1.65)
  const routeMap=label(960,124,c=>{
    rect(c,'#151f27',0,0,960,124)
    rect(c,'#ec6e2b',3,0,9,124)
    txt(c,'P  /  2126',122,40,36,'#ffe8c4')
    txt(c,'EXPRESS',122,86,25,'#a8c4cf')
    rect(c,'#df8956',237,54,655,7)
    for(let j=0;j<7;j++){
      const u=238+109*j
      rect(c,j===6?'#fff1a8':'#d7eff6',u-10,47,21,21,10)
      txt(c,['2026','林冠','深海','珊瑚','星儀','日蝕','2126'][j],u,j%2?22:94,26,'#fff7ee')
    }
  },.19)
  const stripeLogo=label(720,112,c=>{
    rect(c,'#162934',0,0,720,112)
    rect(c,'#df4d12',0,0,93,112)
    txt(c,'P',45,55,67,'white')
    txt(c,'PARALLEL   EXPRESS',394,54,46,'#ffecca')
    rect(c,'#edb077',675,20,5,72)
    rect(c,'#edb077',689,20,5,72)
  },.22)
  const warning=label(336,112,c=>{
    rect(c,'#f7eee3',0,0,336,112,9)
    rect(c,'#e2641e',0,0,8,112)
    txt(c,'ドアにご注意',171,34,40,'#101e27')
    txt(c,'KEEP CLEAR',172,85,29,'#ac3914')
  })
  return {destination,notice,number,routeMap,stripeLogo,warning}
}

function chassis(g:T.Group,power:boolean,cabEnd:number) {
  box(g,dark,0,-.126,0,2.69,.284,19.57)
  box(g,shade,0,-.352,.42,2.34,.448,7.13)
  runningGear(g)
  roof(g,power,cabEnd)
  box(g,shade,0,2.785,0,1.84,.204,4.9)
  box(g,silver,0,2.897,0,1.789,.042,4.64)
  for(let i=-12;i<=12;i++)box(g,dark,0,2.801,i*.176,1.848,.107,.081)
  if(power) {
    box(g,dark,0,2.744,5.72,1.629,.144,1.994)
    for(const s of [-1,1]){
      const x=s*.24
      rod(g,dark,x,2.785,5.34,x,3.43,6.71,.046)
      rod(g,dark,x,3.43,6.71,x,3.935,5.47,.032)
      rod(g,shade,x,3.43,6.71,x,3.924,5.71,.021)
    }
    for(const k of [-1,1])rod(g,dark,-.786,3.97,5.6+k*.129,.786,3.97,5.6+k*.129,.025)
  }
}

// Geometry inside the cars continues behind the tinted sliding windows.
function carriage(g:T.Group,i:number,art:ReturnType<typeof screens>) {
  chassis(g,i%3===2,i===0?1:i===count-1?-1:0)
  const cab=i===0||i===count-1
  for(const s of [-1,1]) {
    const side=group(g,s*1.426,0,0,s*Math.PI/2)
    box(side,silver,0,.332,0,19.511,.802,.044)
    box(side,silver,0,2.141,0,19.501,.531,.054)
    box(side,orange,0,.462,.025,19.52,.216,.011)
    box(side,orange,0,2.348,.031,19.52,.044,.008)
    // Pressed belt rails, window sills and roof gutter.
    box(side,edge,0,2.389,.035,19.496,.019,.024)
    box(side,shade,0,2.288,.03,19.491,.011,.014)
    box(side,rubber,0,.334,.027,19.497,.013,.008)
    for(const y of [.134,.176,.218])box(side,shade,0,y,.031,19.48,.012,.012)
    box(side,edge,0,.032,.047,19.53,.049,.054)
    rod(side,warm,-9.653,2.196,-.754,9.653,2.196,-.754,.037)
    for(const t of [-1,1])box(side,silver,9.132*t,1.288,0,1.244,1.31,.057)
    for(const x of [-7.5,-2.5,2.5,7.5]) {
      box(side,silver,x,1.323,0,2.061,1.22,.058)
      box(side,rubber,x,1.065,.036,1.397,2.075,.038)
      for(const d of [-1,1]) {
        const px=x+.34*d
        box(side,shade,px,1.067,.063,.656,2.034,.029)
        box(side,edge,px,1.062,.08,.638,1.997,.01)
        slab(side,rubber,px,1.362,.095,.463,1.058,.039,.019)
        box(side,windscreen,px,1.36,.119,.402,.976,.015)
        box(side,enamel,px,1.255,.129,.391,.093,.004)
        box(side,orange,px,1.257,.132,.381,.026,.003)
        box(side,shade,px+d*.307,1.057,.087,.024,2,.025)
        box(side,rubber,px+d*.374,.89,.079,.026,.26,.012)
      }
      // Recessed sensor, door guide, vertical seals and open/close lamp.
      box(side,dark,x,2.102,.061,1.43,.042,.069)
      box(side,edge,x,2.138,.084,1.487,.019,.077)
      box(side,rubber,x,2.204,.041,.238,.076,.046)
      box(side,paint(0xff8024,.24,.24,.83),x,2.203,.073,.174,.032,.019)
      box(side,rubber,x,1.047,.102,.018,1.989,.014)
      for(const dir of [-1,1]){
        const edgeX=x+dir*.72
        box(side,edge,edgeX,1.074,.058,.031,2.074,.032)
        box(side,shade,edgeX+dir*.039,1.075,.041,.015,2.081,.019)
        box(side,edge,x+.339*dir,1.941,.094,.552,.016,.012)
        box(side,orange,x+.339*dir,.466,.096,.642,.203,.009)
        for(const y of [.348,1.944])box(side,dark,edgeX+dir*.026,y,.066,.032,.026,.019)
      }
      sheet(side,art.warning,x+.34,1.663,.133,.274,.091)
    }
    for(const x of [-5,0,5]) {
      box(side,seats,x,.445,-2.383,3.289,.173,.516)
      box(side,seats,x,.729,-2.574,3.292,.526,.126)
      for(const y of [.749,1.858])box(side,rubber,x,y,.019,3.005,.066,.053)
      for(const d of [-1,1]){
        box(side,glass,x+d*.741,1.306,.032,1.47,1.08,.012)
        box(side,shade,x+d*1.464,1.306,.035,.039,1.124,.051)
        rod(side,edge,x+d*1.487,.343,-.457,x+d*1.487,2.201,-.457,.021)
      }
      // The line map and strap rail sit behind the glazing, with a visible
      // change in parallax as the camera looks along the platform.
      box(side,warm,x,1.815,-.216,2.902,.026,.038)
      box(side,edge,x,1.847,-.223,2.954,.024,.085)
      box(side,shade,x,1.579,.045,2.943,.016,.014)
      box(side,rubber,x,1.793,-1.27,1.72,.194,.093)
      sheet(side,art.routeMap,x,1.794,-1.217,1.612,.169)
      for(const j of [-1,1]){
        box(side,edge,x+j*1.497,1.302,.041,.012,1.107,.026)
        box(side,rubber,x+j*1.411,1.656,.059,.081,.046,.034)
        box(side,edge,x+j*1.411,1.662,.081,.065,.011,.008)
      }
      box(side,shade,x,1.897,.033,3.015,.041,.066)
      box(side,edge,x,1.913,.067,3.024,.012,.046)
      rod(side,edge,x-1.415,1.772,-.702,x+1.415,1.772,-.702,.013)
      box(side,shade,x,.752,.047,3.01,.021,.05)
      box(side,shade,x,1.873,.063,2.983,.018,.011)
      box(side,rubber,x,1.298,.048,.051,1.092,.041)
      box(side,edge,x+.004,1.29,.069,.023,1.094,.015)
      box(side,shade,x,1.004,.039,2.93,.024,.022)
      for(let j=-3;j<=3;j++) {
        const dx=x+.386*j
        box(side,enamel,dx,1.892,-.726,.028,.259,.025)
        rod(side,enamel,dx,1.765,-.726,dx-.062,1.663,-.726,.014,5)
        rod(side,enamel,dx,1.765,-.726,dx+.062,1.663,-.726,.014,5)
        box(side,enamel,dx,1.663,-.726,.125,.022,.023)
      }
    }
    sheet(side,art.stripeLogo,-.629,2.112,.042,1.108,.176)
    sheet(side,art.destination,4.383,2.122,.06,1.39,.244)
    sheet(side,art.notice,-5.963,1.236,.058,.46,.287)
    const plate=label(128,128,c=>{
      rect(c,'#383f42',0,0,128,128)
      txt(c,String(i+1),64,66,95,'#fffff8')
    })
    sheet(side,plate,8.435,1.809,.056,.228,.228)
    if(cab) {
      const end=(i===0?-1:1)*s
      box(side,rubber,end*9.082,1.406,.04,.692,1.268,.042)
      box(side,windscreen,end*9.082,1.418,.067,.642,1.184,.025)
      box(side,edge,end*9.082,1.527,.086,.666,.022,.018)
      for(const dir of [-1,1])box(side,shade,end*9.082+dir*.421,1.185,.044,.017,1.992,.026)
      box(side,edge,end*9.49,1.236,.068,.047,.696,.044)
      box(side,shade,end*9.082,2.093,.056,.915,.052,.063)
      box(side,edge,end*9.082,2.123,.085,.951,.011,.049)
    }
  }
  for(const d of [-1,1]) {
    if((i===0 && d===1)||(i===count-1 && d===-1))continue
    box(g,shade,0,1.203,d*9.702,2.815,2.435,.079)
    box(g,rubber,0,1.028,d*9.862,1.876,2.269,.274)
    for(let j=0;j<3;j++)box(g,dark,0,1.056,d*(9.775+j*.092),1.972,2.367,.045)
  }
  if(cab) noseEnd(g,i===0,art)
}

function noseEnd(g:T.Group,lead:boolean,art:ReturnType<typeof screens>) {
  const n=group(g,0,0,lead?9.75:-9.75,lead?0:Math.PI)
  cabHardware(n,lead,frontGlass,art)
}

/** Merge the rigid train once. The station stores real depth for the platform gates. */
export function commuter(day:T.Texture,eclipse:T.Texture,phase:T.IUniform) {
  for(const mat of [frontGlass,windscreen,glass,silver,shade,edge,enamel,orange]){
    railFinish(mat,mat===orange?4:mat===frontGlass?3:mat===glass?2:mat===windscreen?1:0,day,eclipse,phase)
  }
  const root = new T.Group(), art = screens()
  for (let i = 0; i < count; ++i) carriage(group(root,0,0,-10-i*20), i, art)
  root.updateMatrixWorld()
  const byMaterial = new Map<T.Material,T.BufferGeometry[]>()
  root.traverse(obj => {
    if (!(obj instanceof T.Mesh)) return
    const geo = obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry.clone()
    geo.applyMatrix4(obj.matrixWorld)
    if (!byMaterial.has(obj.material)) byMaterial.set(obj.material,[])
    byMaterial.get(obj.material)!.push(geo)
  })
  const cars = new T.Group()
  for (const [mat, parts] of byMaterial){
    cars.add(new T.Mesh(mergeGeometries(parts), mat))
    for (const part of parts) part.dispose()
  }
  cars.position.x=5.99
  return cars
}
