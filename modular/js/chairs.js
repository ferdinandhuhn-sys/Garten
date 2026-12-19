'use strict';

// Zwei Klappstühle auf dem Rasen. u = quer, v = nach vorn, h = ab Rasen.
function buildGardenChairs({B,D,obj},block){
  const ground=.545,teak=0x985547,oak=0xb97946,bronze=0x795138,bolt=0xd6c6ab
  const fabric=[0xa43821,0xdc5931,0xf5ae63,0xe96532,0xc34324]
  const bands=[.012,.067,.017,.066,.026,.067,.017,.066,.026,.067,.017,.066,.012]
  const width=.578,unit=width/bands.reduce((a,b)=>a+b,0)

  // Ein gerundetes Profil pro Polster. Die Streifen teilen ihre Kanten
  // statt als überlagerte, gegeneinander versetzte Flächen zu flimmern.
  function cushion(length,thickness){
    const r=thickness*.42,half=length/2,t=thickness/2
    const outline=new T.Shape()
    outline.moveTo(-half+r,-t).lineTo(half-r,-t).quadraticCurveTo(half,-t,half,-t+r)
    outline.lineTo(half,t-r).quadraticCurveTo(half,t,half-r,t)
    outline.lineTo(-half+r,t).quadraticCurveTo(-half,t,-half,t-r)
    outline.lineTo(-half,-t+r).quadraticCurveTo(-half,-t,-half+r,-t)
    return new T.ExtrudeGeometry(outline,{depth:1,bevelEnabled:false,curveSegments:4})
      .translate(0,0,-.5).rotateY(pi/2)
  }
  const seat=cushion(.566,.076),back=cushion(.742,.075)
  const armShape=new T.Shape()
  armShape.moveTo(-.043,-.283).lineTo(-.043,.283)
  armShape.absarc(0,.283,.043,pi,0,true).lineTo(.043,-.283)
  armShape.absarc(0,-.283,.043,0,-pi,true)
  const arm=new T.ExtrudeGeometry(armShape,{depth:.041,bevelEnabled:false,curveSegments:6})
    .rotateX(-pi/2)
  for(const [x,yaw] of [[-5.90,pi-.16],[-4.64,pi+.035]]){
    const z=-9.92,c=Math.cos(yaw),s=Math.sin(yaw)
    const X=(u,v)=>x+u*c+v*s,Z=(u,v)=>z-u*s+v*c
    function board(u,h,v,w,t,d,color,angle=0){
      const m=B(X(u,v),ground+h,Z(u,v),w,t,d,color)
      m.rotation.set(angle,yaw,0,'YXZ')
    }
    function spar(u,h1,v1,h2,v2,w,t,color){
      const dh=h2-h1,dv=v2-v1
      board(u,(h1+h2)/2,(v1+v2)/2,w,Math.hypot(dh,dv),t,color,Math.atan2(dv,dh))
    }
    function pin(u,h,v,r,length,color){
      const m=D(X(u,v),ground+h,Z(u,v),r,length,color)
      m.rotation.set(0,yaw,pi/2,'YXZ')
    }
    for(const side of [-1,1]){
      // Die Scherenbeine laufen innen und außen aneinander vorbei.
      spar(side*.305,.032,-.328,.404,.252,.043,.053,teak)
      spar(side*.352,.032,.334,.416,-.227,.043,.053,oak)
      board(side*.305,.014,-.328,.055,.028,.083,bronze)
      board(side*.352,.014,.334,.055,.028,.083,bronze)
      pin(side*.329,.248,.01,.021,.111,bronze)
      pin(side*.388,.248,.01,.014,.01,bolt)

      // Rückenholme, Sitzrahmen, Armstütze und nach vorn abgerundete Lehne.
      spar(side*.308,.374,-.198,1.197,-.397,.047,.052,teak)
      board(side*.305,.384,.025,.048,.052,.545,teak,-.062)
      spar(side*.326,.395,.196,.614,.159,.044,.047,oak)
      obj(arm,X(side*.326,0),ground+.61,Z(side*.326,0),1,1,1,oak,0,yaw)
      pin(side*.352,.612,-.255,.017,.05,bolt)
      pin(side*.352,.612,.159,.017,.05,bolt)
      pin(side*.373,.403,-.211,.019,.02,bolt)
    }
    for(const [h,v] of [[.157,-.133],[.376,-.207],[.404,.246],[1.157,-.418]])
      board(0,h,v,.623,.044,.044,teak)
    let start=-width/2
    for(let i=0;i<bands.length;i++){
      const w=bands[i]*unit,u=start+w/2
      const color=fabric[Math.min(i,bands.length-1-i)%fabric.length]
      for(const [shape,h,v,angle] of [[seat,.449,.025,-.062],[back,.827,-.282,1.334]]){
        const m=obj(shape,X(u,v),ground+h,Z(u,v),w,1,1,color)
        m.rotation.set(angle,yaw,0,'YXZ')
      }
      start+=w
    }
    block(X(0,-.034),Z(0,-.034),.786,.822,yaw)
  }
}
