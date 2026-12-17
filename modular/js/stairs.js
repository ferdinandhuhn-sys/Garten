'use strict';

// Grundrisskoordinaten in Metern. Ein gemeinsames Profil für Stufen, Deckenöffnungen
// und Fußhöhe verhindert, dass die beiden übereinanderliegenden Läufe verwechselt werden.
const stairs = {
  left: -.16, right: .84, top: 4.24, bottom: 7.52, turn: 6.52, entry: -.80,
  risers: 15, landingStart: 6.62, landingDrop: .51,

  stepAt(flight,x,z){
    const {left,top,bottom,turn,entry}=this
    if(flight===0)return 1+Math.floor((bottom-z)*14/(bottom-top))
    if(z<turn)return 6+Math.floor((turn-z)*9/(turn-top))
    if(x<left)return x<(entry+left)/2?1:2
    // Drei verzogene Stufen im Viertelkreis zwischen Diele und geradem Lauf.
    return 3+Math.min(2,Math.floor(Math.atan2(x-left,z-turn)*6/pi))
  },
  height(levels,flight,x,z){
    return mix(levels[flight],levels[flight+1],clamp(this.stepAt(flight,x,z),1,14)/this.risers)
  },
  landing(z){
    return clamp(Math.floor((z-this.landingStart)/.30)+1,0,3)*this.landingDrop/3
  }
}

function buildStairs({B,D,obj},levels){
  const {left,right,entry,top,bottom,turn,risers}=stairs
  const oak=0xb78456,tread=0x875839,metal=0x393e40
  const mid=(left+right)/2
  function guard(x,z,y,x2,z2,y2,n){
    const dx=x2-x,dz=z2-z,dy=y2-y
    const bar=B((x+x2)/2,(y+y2)/2+.94,(z+z2)/2,.057,.063,Math.hypot(dx,dy,dz)+.044,tread)
    bar.rotation.set(-Math.atan2(dy,Math.hypot(dx,dz)),Math.atan2(dx,dz),0,'YXZ')
    for(let i=0;i<=n;i++){
      const f=i/n
      D(mix(x,x2,f),mix(y,y2,f)+.415,mix(z,z2,f),.017,1.05,metal)
    }
  }
  for(let k=0;k<2;k++){
    const base=levels[k],h=(levels[k+1]-base)/risers
    const count=k?9:14,end=k?turn:bottom,run=(end-top)/count
    for(let i=0;i<count;i++){
      const y=base+(i+(k?6:1))*h,z=end-(i+.5)*run
      // Nur die untere Treppe ist massiv. Der obere Lauf lässt Kopffreiheit darunter.
      const thickness=k?h+.045:y-base
      B(mid,y-thickness/2,z,right-left,thickness,run+.001,oak)
      B(mid,y-.018,z,right-left,.038,run+.001,tread)
    }
    guard(left,end,base+(k?5:0)*h,left,top,levels[k+1]-.5*h,count*2)
    if(!k)continue
    for(let i=0;i<2;i++){
      const runX=(left-entry)/2,x=entry+(i+.5)*runX,y=base+(i+1)*h
      B(x,y-(h+.045)/2,(turn+bottom)/2,runX+.001,h+.045,1,oak)
      B(x,y-.018,(turn+bottom)/2,runX+.001,.038,1,tread)
    }
    const a=1/Math.sqrt(3)
    const fans=[[[0,0],[0,1],[a,1]],[[0,0],[a,1],[1,1],[1,a]],[[0,0],[1,a],[1,0]]]
    fans.forEach((points,i)=>{
      const outline=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))
      const y=base+(3+i)*h
      for(const [d,color] of [[h+.045,oak],[.038,tread]]){
        const g=new T.ExtrudeGeometry(outline,{depth:d,bevelEnabled:false})
        obj(g,left,y-d+(color===tread?.001:0),turn,1,1,1,color,-pi/2)
      }
    })
    guard(entry,turn,base,left,turn,base+5*h,5)
  }
  // Geländer an den offenen Seiten der Deckenöffnungen und des Luftraums.
  guard(left,top,levels[1],left,turn,levels[1],14)
  guard(left,top,levels[2],left,4.57,levels[2],2)
  guard(entry,4.57,levels[2],left,4.57,levels[2],4)
  guard(right,top,levels[2],right,stairs.landingStart,levels[2],14)
  guard(right,stairs.landingStart,levels[2],right,bottom,levels[2]-.51,6)
  guard(entry,bottom,levels[2]-.51,right,bottom,levels[2]-.51,10)
}
