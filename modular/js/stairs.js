'use strict';

// Grundrisskoordinaten in Metern. Ein gemeinsames Profil für Stufen, Deckenöffnungen
// und Fußhöhe verhindert, dass die beiden übereinanderliegenden Läufe verwechselt werden.
const stairs = {
  left: -.16, right: .84, top: 4.24, bottom: 7.52, turn: 6.52, entry: -.80,
  risers: 15,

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
  // Für den Blick die Steigung durchgehend abfahren, auch über die drei
  // Wendelstufen. Die Füße stehen weiterhin auf den wirklichen Trittflächen.
  walkHeight(levels,flight,x,z){
    const {left,top,bottom,turn,entry,risers}=this
    if(flight===0)return mix(levels[0],levels[1],(bottom-z)/(bottom-top))
    let progress
    if(z<turn)progress=5.5+(risers-5.5)*(turn-z)/(turn-top)
    else if(x<left)progress=2.5*(x-entry)/(left-entry)
    else progress=2.5+Math.atan2(x-left,z-turn)*6/pi
    return mix(levels[1],levels[2],progress/risers)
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
    // Die letzte Steigung ist etwas höher als die 18 cm starke Decke.
    const gap=h-.18
    if(gap>0)B(mid,levels[k+1]-.18-gap/2,top-.04,right-left,gap,.08,0xe6ded0)
    for(let i=0;i<count;i++){
      const y=base+(i+(k?6:1))*h,z=end-(i+.5)*run
      // Nur die untere Treppe ist massiv. Der obere Lauf lässt Kopffreiheit darunter.
      const thickness=k?h+.045:y-base
      B(mid,y-(thickness+.038)/2,z,right-left,thickness-.038,run,oak)
      B(mid,y-.019,z,right-left,.038,run,tread)
      // Die Trennwand der Diele schließt seitlich an jede Stufe des oberen
      // Laufs an. Über der Stufenkante bleibt nur das schräge Geländer.
      if(k===1)B(left-.055,(base+y)/2,z,.11,y-base,run+.001,0xe6ded0)
    }
    guard(left,end,base+(k?5:0)*h,left,top,levels[k+1]-.5*h,count*2)
    if(!k)continue
    for(let i=0;i<2;i++){
      const runX=(left-entry)/2,x=entry+(i+.5)*runX,y=base+(i+1)*h
      // Der seitliche Antritt sitzt ohne offenen Spalt auf der EG-Decke.
      B(x,(base+y-.038)/2,(turn+bottom)/2,runX,y-base-.038,1,oak)
      B(x,y-.019,(turn+bottom)/2,runX,.038,1,tread)
    }
    const a=1/Math.sqrt(3)
    const fans=[[[0,0],[0,1],[a,1]],[[0,0],[a,1],[1,1],[1,a]],[[0,0],[1,a],[1,0]]]
    fans.forEach((points,i)=>{
      const outline=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))
      const y=base+(3+i)*h
      for(const [d,color,offset] of [[h+.007,oak,.038],[.038,tread,0]]){
        const g=new T.ExtrudeGeometry(outline,{depth:d,bevelEnabled:false})
        obj(g,left,y-d-offset,turn,1,1,1,color,-pi/2)
      }
    })
    guard(entry,turn,base,left,turn,base+5*h,5)
  }
  // Geländer an den offenen Seiten der Deckenöffnungen und des Luftraums.
  guard(left,top,levels[2],left,4.57,levels[2],2)
  guard(entry,4.57,levels[2],left,4.57,levels[2],4)
  guard(right,top,levels[2],right,bottom,levels[2],20)
  guard(entry,bottom,levels[2],right,bottom,levels[2],10)
}
