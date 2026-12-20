'use strict';

// Keller 036: Fenster an der -X-Wand, Hantelablage auf der Seite zum Bad.
// Y ist die Oberkante des Bodens. Alle Teile werden mit dem Haus gebündelt.
function buildGym({B,D,obj},Y,block){
  const steel=0x465059,shadow=0x252a30,chrome=0xb9c4c9,trim=0x77848d
  const rubber=0x1b1e22,pad=0x303742,red=0xb43e2d,sides=[-1,1]
  const rod=(x,y,z,r,length,color)=>D(x,Y+y,z,r,length,color,pi/2)
  function link(x1,y1,z1,x2,y2,z2,r,color){
    const axis=new T.Vector3(x2-x1,y2-y1,z2-z1)
    const part=D((x1+x2)/2,Y+(y1+y2)/2,(z1+z2)/2,r,axis.length(),color)
    part.quaternion.setFromUnitVectors(up,axis.normalize())
  }
  function foot(x,z,width){
    B(x,Y+.066,z,.079,.072,width,steel)
    for(const s of sides)B(x,Y+.028,z+s*(width/2-.052),.102,.056,.118,rubber)
  }
  function cushion(x,bottom,z,w,d){
    const a=w/2-.015,b=d/2-.015,r=.045
    const shape=new T.Shape()
    shape.moveTo(-a+r,-b).lineTo(a-r,-b).quadraticCurveTo(a,-b,a,-b+r)
    shape.lineTo(a,b-r).quadraticCurveTo(a,b,a-r,b)
    shape.lineTo(-a+r,b).quadraticCurveTo(-a,b,-a,b-r)
    shape.lineTo(-a,-b+r).quadraticCurveTo(-a,-b,-a+r,-b)
    const g=new T.ExtrudeGeometry(shape,{depth:.062,bevelSegments:2,bevelSize:.015,bevelThickness:.014,curveSegments:3})
    obj(g,x,Y+bottom+.014,z,1,1,1,pad,-pi/2)
  }

  // Wandhalter auf der Vorraumseite des Durchgangs zu 036.
  const wall=-1.383,gripX=wall+.301
  for(const z of [2.484,3.535]){
    B(wall+.0185,Y+2.214,z,.037,.234,.108,steel)
    B(wall+.163,Y+2.272,z,.29,.048,.052,shadow)
    link(wall+.037,2.136,z,gripX-.046,2.265,z,.017,steel)
    for(const h of [2.128,2.299])D(wall+.041,Y+h,z,.012,.014,chrome,0,0,pi/2)
  }
  rod(gripX,2.265,3.01,.018,1.14,steel)
  for(const s of sides){
    rod(gripX,2.265,3.01+s*.329,.024,.242,rubber)
    rod(gripX,2.265,3.01+s*.46,.025,.018,red)
  }

  // Zwei gestaffelte Ablagen mit zehn nach Größe sortierten Hantelpaaren.
  {
    const x=-3.30,z=-1.085
    const hex=new T.CylinderGeometry(1,1,1,6)
    const weightColors=[0x487893,0x53887e,0xd4a347,red,0x8f969b]
    for(const dx of [-1.282,0,1.282]){
      B(x+dx,Y+.036,z,.086,.072,.51,steel)
      B(x+dx,Y+.422,z-.066,.061,.814,.068,steel,-.22)
      for(const s of sides)B(x+dx,Y+.019,z+s*.216,.10,.038,.09,rubber)
    }
    for(let row=0;row<2;row++){
      const h=row?.827:.416,center=z+(row?-.073:.071)
      for(const s of sides){
        const railZ=center+s*.114
        B(x,Y+h-.045,railZ,2.67,.074,.076,shadow)
        B(x,Y+h-.005,railZ,2.68,.01,.093,trim)
        for(const dx of [-1.282,0,1.282])B(x+dx,Y+h-.092,center,.068,.041,.356,steel)
      }
      for(let j=0;j<10;j++){
        const size=Math.floor(j/2)+(row?0:5)
        const r=.068+size*.0055,dx=x+(j-4.5)*.258,y=h+r*Math.cos(pi/6)
        rod(dx,y,center,.016,.205,chrome)
        rod(dx,y,center,.018,.112,trim)
        for(const s of sides){
          const end=center+s*.115
          obj(hex,dx,Y+y,end,r,.082,r,rubber,pi/2,pi/6)
          rod(dx,y,end+s*.043,r*.58,.009,steel)
          rod(dx,y,end+s*.049,r*.39,.006,weightColors[size%5])
          rod(dx,y,end+s*.054,r*.21,.006,shadow)
        }
      }
    }
    block(x,z,2.68,.53)
  }

  // Flachbank quer zur Fensterwand mit höhenverstellbaren Haken und Scheiben.
  {
    const x=-4.10,z=.65
    foot(x,z,1.19)
    foot(-3.13,z,.54)
    B(-3.615,Y+.089,z,1.02,.079,.087,steel)
    for(const X of [x,-3.13])B(X,Y+.236,z,.08,.324,.08,steel)
    B(-3.733,Y+.37,z,1.409,.052,.23,shadow)
    cushion(-3.94,.396,z,1.015,.305)
    cushion(-3.185,.396,z,.454,.326)
    for(const s of sides){
      const post=z+s*.527
      B(x,Y+.455,post,.074,.748,.073,steel)
      B(x,Y+.815,post,.081,.043,.082,red)
      B(x,Y+1.016,post,.05,.402,.051,trim)
      for(let i=0;i<5;i++)D(x+.026,Y+.879+i*.061,post,.011,.006,shadow,0,0,pi/2)
      B(x+.04,Y+1.113,post,.117,.034,.069,shadow)
      B(x+.091,Y+1.141,post,.019,.058,.068,steel)
      link(x,.34,post,x,.09,z+s*.307,.022,trim)
    }
    const bar=x+.055,h=1.148
    rod(bar,h,z,.018,2,chrome)
    for(const s of sides){
      rod(bar,h,z+s*.343,.019,.175,trim)
      rod(bar,h,z+s*.81,.029,.394,chrome)
      rod(bar,h,z+s*.634,.06,.044,steel)
      for(const [offset,r,color] of [[.692,.207,shadow],[.76,.18,rubber],[.822,.122,red]]){
        rod(bar,h,z+s*offset,r,.063,color)
        rod(bar,h,z+s*(offset+.032),r*.82,.006,steel)
        rod(bar,h,z+s*(offset+.037),r*.68,.008,color)
      }
      rod(bar,h,z+s*.885,.046,.048,chrome)
      rod(bar,h,z+s*.91,.038,.017,shadow)
    }
    block(x+.027,z,.184,2.02)
    block(-3.731,z,1.444,.328)
    block(-3.13,z,.102,.557)
  }

  // Sitzender Latzug: Gewichtsstapel, zwei Umlenkrollen, Zugseil und breite Griffstange.
  {
    const x=-4.395,z=2.816,front=-3.516
    foot(x,z,.921)
    foot(-3.159,z,.71)
    B(-3.769,Y+.091,z,1.335,.084,.085,steel)
    B(x,Y+.138,z,.37,.09,.656,shadow)
    for(const s of sides){
      B(x,Y+1.174,z+s*.342,.094,2.164,.073,steel)
      B(x,Y+2.238,z+s*.342,.104,.051,.081,red)
      D(x,Y+1.168,z+s*.153,.017,2.075,chrome)
      link(x,.838,z+s*.342,x-.201,.123,z+s*.342,.025,trim)
      B(x-.102,Y+.087,z+s*.342,.241,.065,.064,steel)
    }
    for(let i=0;i<15;i++){
      const y=.212+i*.042
      B(x,Y+y,z,.251,.038,.493,i%2?shadow:rubber)
      D(x+.126,Y+y,z,.009,.006,trim,0,0,pi/2)
    }
    D(x+.158,Y+.422,z,.016,.074,red,0,0,pi/2)
    B(x,Y+2.19,z,.114,.091,.77,steel)
    for(const s of sides)B((x+front)/2,Y+2.23,z+s*.053,1.087,.129,.027,steel)
    for(const X of [x,front]){
      rod(X,2.239,z,.08,.065,rubber)
      rod(X,2.239,z,.027,.154,chrome)
    }
    const cable=0x252528
    link(x,.809,z,x-.08,2.239,z,.008,cable)
    link(x,2.319,z,front,2.319,z,.008,cable)
    link(front+.08,2.239,z,front+.08,1.913,z,.008,cable)
    D(front+.08,Y+1.961,z,.035,.043,shadow)
    const grip=front+.08
    rod(grip,1.913,z,.019,.654,chrome)
    for(const s of sides){
      link(grip,1.913,z+s*.325,grip,1.781,z+s*.617,.019,chrome)
      link(grip,1.885,z+s*.39,grip,1.781,z+s*.617,.027,rubber)
      link(grip,1.889,z+s*.378,grip,1.88,z+s*.399,.029,red)
    }
    B(-3.272,Y+.258,z,.085,.335,.072,steel)
    B(-3.298,Y+.413,z,.457,.038,.294,shadow)
    cushion(-3.29,.432,z,.463,.375)
    B(front-.064,Y+.398,z,.067,.577,.069,steel)
    rod(front-.064,.664,z,.021,.681,chrome)
    for(const s of sides){
      rod(front-.064,.664,z+s*.177,.087,.266,pad)
      rod(front-.064,.664,z+s*.318,.068,.018,red)
    }
    block(x-.046,z,.389,.94)
    block(-3.729,z,1.39,.123)
    block(-3.33,z,.591,.712)
    block(grip,z,.065,1.27)
  }
}
