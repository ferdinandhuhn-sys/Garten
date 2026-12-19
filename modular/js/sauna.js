'use strict';

// Keller: Die Sauna und die Fensterwand im Vorraum haben dieselbe Nut-und-Feder-Schalung.
function buildSauna({B},Y,height,block,doorZ,doorWidth){
  const honey=[0xb97946,0xb27443,0xbb7f4e,0xb67948,0xb17444]
  const lime=[0xe1b57f,0xe8c08f,0xe4b985,0xdeb27b]
  const frame=0x905731
  const back=-4.692,front=-2.844,center=doorZ
  const windowLeft=-2.005,windowRight=-.835
  const jamb=doorWidth/2

  // Geteilte Bretter um Fenster und Durchgänge, kein Holz vor dem Glas.
  function boards(x1,x2,z1,z2,lo=0,hi=height){
    const pitch=height/22
    // Zurückgesetzte Feder: durch die Brettfugen darf kein heller Putz blitzen.
    const across=x2-x1>z2-z1
    B((x1+x2)/2,Y+(lo+hi)/2,(z1+z2)/2,across?x2-x1:.008,hi-lo,across?.008:z2-z1,frame)
    for(let i=0;i<22;i++){
      const a=Math.max(i*pitch+.002,lo),b=Math.min((i+1)*pitch-.002,hi)
      if(b>a)B((x1+x2)/2,Y+(a+b)/2,(z1+z2)/2,x2-x1,b-a,z2-z1,honey[i%5])
    }
  }
  boards(-4.7175,back,-3.52,-1.52)
  boards(back,-2.82,-3.52,-3.495)
  boards(back,-2.82,-1.545,-1.52)
  for(const x of [front,-2.72]){
    boards(x,x+.024,-3.52,doorZ-jamb)
    boards(x,x+.024,doorZ+jamb,-1.52)
    boards(x,x+.024,doorZ-jamb,doorZ+jamb,2.16)
  }
  boards(-2.72,windowLeft,-3.52,-3.495)
  boards(windowRight,-.365,-3.52,-3.495)
  boards(windowLeft,windowRight,-3.52,-3.495,0,1.32)
  boards(windowLeft,windowRight,-3.52,-3.495,2.03)
  boards(-.39,-.365,-3.495,-3.42)
  boards(-.39,-.365,-2.55,-1.52)
  boards(-.39,-.365,-3.42,-2.55,2.16)
  // Dieselbe Schalung läuft hinter dem Durchgang bis in die Dusche weiter.
  boards(-.265,2.41,-3.52,-3.495)
  B(-1.42,Y+1.316,-3.408,1.253,.048,.212,0xc38953)
  B(-1.42,Y+1.281,-3.322,1.248,.028,.039,frame)

  // U-förmige Bänke: Die untere Ebene springt zur Mitte vor. Die kurzen
  // Schenkel stoßen jeweils nur bis zur Vorderkante der Querbank.
  const low=.45,high=.91,half=.975
  for(const upper of [false,true]){
    const h=upper?high:low,depth=upper?.454:.312
    const x0=back+(upper?0:.454),end=x0+depth
    const n=upper?6:4,sideDepth=upper?.316:.236
    const outer=half-(upper?0:.316)
    for(let i=0;i<n;i++)
      B(x0+(i+.5)*depth/n,Y+h-.022,center,depth/n-.008,.044,2*outer,lime[i%4])
    B(end-.027,Y+h-.094,center,.049,.10,2*outer,frame)
    for(const s of [-1,1]){
      const length=front-end-.026,mid=end+.014+length/2
      const count=upper?4:3
      for(let j=0;j<count;j++){
        const z=center+s*(outer-(j+.5)*sideDepth/count)
        B(mid,Y+h-.022,z,length,.044,sideDepth/count-.008,lime[(j+1)%4])
      }
      const edge=center+s*(outer-sideDepth+.027)
      B(mid,Y+h-.094,edge,length,.10,.049,frame)
      for(const x of [end+.053,front-.081]){
        B(x,Y+(h-.144)/2,edge,.065,h-.144,.052,frame)
        B(x,Y+h-.073,center+s*(outer-sideDepth/2+.015),.064,.058,sideDepth-.04,frame)
      }
      B(end-.032,Y+(h-.144)/2,center+s*(outer-.119),.061,h-.144,.061,frame)
    }
    B(end-.032,Y+(h-.144)/2,center,.061,h-.144,.061,frame)
  }
  for(const h of [1.124,1.254,1.384]){
    B(back+.021,Y+h,center,.048,.095,1.936,0xd5a471)
    for(const s of [-1,1])B(-3.747,Y+h,center+s*.955,1.786,.095,.044,0xd5a471)
  }
  block(back+.383,center,.766,2*half)
  for(const s of [-1,1])block((back+front+.766)/2,center+s*(half-.276),front-back-.766,.552)
}
