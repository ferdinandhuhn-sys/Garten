'use strict';

// Kompaktes Standklavier: Rücken an der Fensterwand, Diskant zur Gartentür.
function buildPiano({B,D,obj},Y,block){
  const x=-4.712,z=1.10
  const walnut=0x39251f,edge=0x231b19,panel=0x50342b,brass=0xc99c50
  const ivory=0xf5ebd6,ebony=0x131417,felt=0x8c2826
  // u läuft vom Bass zum Diskant, v von der Wand zur Tastatur.
  function board(u,b,v,w,h,d,color){
    B(x+v,Y+b+h/2,z-u,d,h,w,color)
  }
  function spindle(u,v,b,t,r,color){
    D(x+v,Y+(b+t)/2,z-u,r,t-b,color)
  }

  // Gehäuse, untere Füllung und vorspringender Spieltisch.
  board(0,.068,.15,1.406,1.116,.30,walnut)
  board(0,.076,.317,1.304,.553,.036,panel)
  board(0,.07,.339,1.368,.095,.044,edge)
  board(0,.625,.436,1.419,.066,.30,walnut)
  board(0,.691,.442,1.436,.025,.326,edge)
  board(0,.716,.579,1.261,.013,.046,walnut)
  board(0,.716,.489,1.247,.019,.14,ebony)
  board(0,.716,.361,1.249,.14,.121,walnut)
  board(0,.762,.424,1.244,.01,.008,felt)
  board(0,.856,.346,1.352,.027,.113,edge)
  board(0,1.175,.183,1.452,.022,.371,edge)
  board(0,1.197,.186,1.466,.028,.381,walnut)
  board(0,1.173,.37,1.378,.006,.007,brass)

  // Geschwungene Konsolen und Vorderbeine auf den seitlichen Kufen.
  const cheek=new T.Shape()
  cheek.moveTo(.294,.716).lineTo(.602,.716).lineTo(.602,.755)
  cheek.quadraticCurveTo(.598,.788,.545,.791)
  cheek.bezierCurveTo(.426,.793,.444,.895,.294,.922)
  cheek.closePath()
  const profile=new T.ExtrudeGeometry(cheek,{depth:.069,bevelEnabled:false,curveSegments:7})
  for(const s of [-1,1]){
    const u=s*.677
    board(u,.039,.287,.102,.056,.564,edge)
    for(const v of [.081,.513])spindle(u,v,0,.039,.031,brass)
    board(u,.095,.316,.073,.53,.069,walnut)
    board(u,.883,.321,.071,.292,.061,panel)
    obj(profile,x,Y,z-u-.0345,1,1,1,walnut)
    board(u,.095,.51,.077,.068,.089,walnut)
    board(u,.562,.51,.087,.063,.098,walnut)
    spindle(u,.51,.163,.562,.03,edge)
    for(const y of [.163,.537])spindle(u,.51,y,y+.025,.036,brass)
  }

  // 52 weiße und 36 schwarze Tasten, A0 bis C8. Aussparungen nach H und E.
  const pitch=1.236/52
  for(let i=0;i<52;i++){
    const u=(i-25.5)*pitch
    board(u,.735,.505,pitch-.0014,.029,.155,ivory)
    if(i<51&&i%7!==1&&i%7!==4)
      board(u+pitch/2,.764,.475,.013,.017,.092,ebony)
  }

  // Zurückgesetztes oberes Paneel, Notenpult, Leiste und drei Messingpedale.
  board(0,.891,.307,1.266,.275,.018,panel)
  board(0,.901,.34,.706,.227,.029,walnut)
  board(0,.886,.375,.764,.024,.126,edge)
  board(0,.91,.432,.74,.009,.009,brass)
  board(0,.806,.423,.103,.015,.006,brass)
  board(0,.071,.366,.339,.078,.016,walnut)
  for(const u of [-.092,0,.092]){
    board(u,.083,.423,.023,.023,.125,brass)
    const toe=D(x+.512,Y+.092,z-u,.023,.021,brass)
    toe.scale.x=.052
  }
  block(x+.302,z,.61,1.466)
}
