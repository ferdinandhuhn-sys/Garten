'use strict';

// Geometrie und zugehörige Kollisionsdaten werden in derselben Reihenfolge aufgebaut.
// Die Pflanzen und Oberflächen teilen sich den deterministischen Zufallsgenerator.
function createWorld(S,tools,{dusk}){
  const {world,model,box,obj,B,O,D,group,beer}=tools
  let seed=89,rand=()=> (seed=seed*16807%2147483647)/2147483647

  // Gelände, Nachbarschaft und Fahrzeuge
  function house(x,y,z,w,h,d,c){
    const home=x===0&&z===4.5
    if(home){
      B(0,4.39,4.5,10,3.512,9,c);B(0,1.32,8.85,10,2.64,.3,c)
      // Cut back the upper storey on the street side to fit the pitched roof.
      let g=box.clone(),pos=g.attributes.position
      for(let n=0;n<pos.count;n++)if(pos.getZ(n)>0&&pos.getY(n)>0)pos.setZ(n,.5-2.37/9)
      B(0,7.333,4.5,10,2.374,9,c).geometry=g
    }else B(x,y+h/2,z,w,h,d,c)
    for(let s of [-1,1]){if(home&&s>0)continue;B(x,y+h+.13*d,z+s*d*.26,w+.6,.18,d*.61,dark,s*.48)
      for(let k=0;k<2;k++)for(let i=-1;i<=1;i++){if(x===0&&z===4.5&&s===1)continue;if(x===0&&z===4.5&&k===0&&s===-1)continue;let X=x+w*i*.31,Y=y+1.5+k*2.7,Z=z+s*(d/2+.03);B(X,Y,Z,1.5,1.42,.12,white);B(X,Y,Z+s*.07,1.33,1.26,.04,glass);B(X,Y,Z+s*.1,.06,1.3,.04,white)}}
    if(home){
      let g=new T.BufferGeometry(),pts=[]
      for(let k of [-5,5]){let a=[k,8.52,0],b=[k,8.52,6.63],c=[k,10.828,4.5];pts.push(...(k>0?[a,b,c]:[a,c,b]).flat())}
      g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.computeVertexNormals();obj(g,0,0,0,1,1,1,c)
    }else for(let i=0;i<10;i++)B(x,y+h+d*.024*i,z,w,.03*d,d*(1-i*.1),c)
  }

  B(0,.027,-2.5,17,.058,5,0x676863);const incline=.135, apron=.095
  function driveway(z){
    const t=Math.max(0,Math.min(1,(z-.95)/9.05))
    return .705+(incline*9.05+apron)*t
  }
  function solidSlope(x0,x1,z0,z1,h0,h1,c,base=-.32){
    const g=box.clone(),p=g.attributes.position
    for(let j=0;j<p.count;j++){
      const h=p.getZ(j)>0?h1:h0
      p.setY(j,p.getY(j)>0?h:base)
    }
    g.computeVertexNormals()
    B((x0+x1)/2,0,(z0+z1)/2,x1-x0,1,z1-z0,c).geometry=g
  }
  // Short side flight, turning landing and second flight
  function stoneStep(X,Z,W,L,H){
    // Der Kern endet an der Unterseite der Trittplatte, nicht an deren Oberseite.
    B(X,(H-.046)/2,Z,W,H-.046,L,0x535150)
    B(X,H-.023,Z,W+.012,.046,L+.012,0x827f77)
  }
  stoneStep(6.18,-1.62,1.52,.34,.225)
  stoneStep(5.15,-.73,.32,1.44,.225)
  stoneStep(5.47,-.73,.32,1.44,.385)
  B(6.3,.19,-.56,1.42,.38,1.78,0x595757)
  for(let j=0;j<9;j++)for(let i=0;i<7;i++)B(5.73+i*.198,.371,-1.35+.198*j,.19,.028,.19,[0x656361,0x585856,0x706b67][(j+i*2)%3])
  stoneStep(6.19,.47,1.16,.32,.545)
  stoneStep(6.19,.79,1.16,.32,.705)
  // Deckel und alle vier Seiten aus durchgehendem Schweißgitter. Die Scherung
  // entlang X lässt auch die schrägen Körbe mit senkrechten Stirnseiten enden.
  function stoneBasket(X,Z,W,L,H,base=.055,grade=0,stones=[]){
    const height=H-base,angle=Math.atan(grade),stretch=Math.hypot(1,grade)
    const nx=Math.max(2,Math.round(W*stretch/.12)),nz=Math.max(2,Math.round(L/.12))
    const ny=Math.round(height/.12),wire=.009,colors=[0xa8a399,0x797977,0x999590,0xbab5af]
    B(X,(base+H-.053)/2,Z,(W-.104)*stretch,height-.053,L-.104,0x666462,0,angle)
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)for(let k=0;k<ny;k++){
      if(i&&j&&i<nx-1&&j<nz-1&&k<ny-1)continue
      const u=((i+.5)/nx-.5)*(W-.027),v=((j+.5)/nz-.5)*(L-.027)
      const y=base+.012+(k+.5)*(height-.024)/ny
      const [color,rx,ry]=stones.length?stones[(i*ny+k)%stones.length]:[colors[(i*5+j*3+k)%4],i+j,k]
      O(X+u,y,Z+v-grade*u,.075,.069,.074,color,rx+j*.71,ry)
    }
    for(let i=0;i<=nx;i++){
      const u=W*(i/nx-.5),x=X+u,z=Z-grade*u
      B(x,H+.008,z,wire,wire,L+wire,dark)
      for(const s of [-1,1])B(x,(base+H)/2,z+s*L/2,wire,height+.016,wire,dark)
    }
    for(let j=0;j<=nz;j++){
      const z=Z+L*(j/nz-.5)
      B(X,H+.003,z,W*stretch+wire,wire,wire,dark,0,angle)
      if(j>0&&j<nz)for(const s of [-1,1])
        B(X+s*W/2,(base+H)/2,z-s*grade*W/2,wire,height+.016,wire,dark)
    }
    for(let k=0;k<ny;k++){
      const y=base+.005+k*height/ny
      for(const s of [-1,1]){
        B(X,y,Z+s*L/2,W*stretch+wire,wire,wire,dark,0,angle)
        B(X+s*W/2,y,Z-s*grade*W/2,wire,wire,L+wire,dark)
      }
    }
  }
  stoneBasket(5.28,.49,.52,.9,.81,0)
  stoneBasket(6.93,.48,.26,.88,.69,0)
  // Das Mülltonnenpodest endet genau an der Rampe. Der alte zweite
  // Sockel und die überlappenden Stirnseiten flimmerten beim Hinsehen.
  B(7.48,.3525,.4425,.92,.705,1.015,0x555351)
  solidSlope(4.962,7.94,.95,10,driveway(.95),driveway(10),0x595959)
  B(6.62,.308,.63,2.15,.42,.62,0x515354)
  B(6.07,.119,-.31,2.18,.19,2.27,0x515354)

  solidSlope(8.107,9.98,.91,10,driveway(.95)+.14,driveway(10),0x676863)
  solidSlope(7.94,8.107,.91,10,driveway(.95)+.35,driveway(10)+.116,0x9b9794)
  solidSlope(7.96,8.065,10,14.54,driveway(10)+.116,driveway(10)+.032,0xd4cdc0)
  // The top of the ramp meets the pavers flush.
  const curb=driveway(10)-apron
  const streetY=X=>curb+.033*Math.max(0,X-8)+.031*Math.max(0,-X-5.25)+.017*Math.max(0,-X-15)
  const gradeAt=X=>Math.atan((streetY(X+.2)-streetY(X-.2))/.4)
  // Facing the house, the loop opens to the left. Both branches share the bend.
  const arcLength=X=>Math.max(0,-X-7.5)
  const arcShift=X=>{let u=arcLength(X);return .022*(Math.min(21,u)**2+42*Math.max(0,u-21))}
  const roadZ=X=>20+.008*Math.max(0,X-10)**2+arcShift(X)
  const tangent=X=>-.044*Math.min(21,arcLength(X))+.016*Math.max(0,X-10)
  const crossWidth=X=>Math.hypot(1,Math.min(0,tangent(X)))
  const islandWidth=X=>1.83*crossWidth(X)*Math.sqrt(Math.max(0,1-((X+20.75)/11)**2))
  const widen=X=>4.64*crossWidth(X)*T.MathUtils.smoothstep(9.25,18.75,-X)*(1-T.MathUtils.smoothstep(27,39,-X))
  const north=X=>roadZ(X)+3.6*crossWidth(X)+widen(X),south=X=>roadZ(X)-3.6*crossWidth(X)
  const median=X=>roadZ(X)+widen(X)*.5
  const drivingLine=X=>roadZ(X)-1.98*crossWidth(X)+2.18*T.MathUtils.smoothstep(10,17,X)-2.13*T.MathUtils.smoothstep(24,33,X)

  const barriers=[]
  function obstacle(X,Z,w,d){barriers.push([X,Z,w/2+.24,d/2+.24])}
  function island(X,Z){return Math.abs(Z-median(X))<islandWidth(X)}
  function pavement(X,Z){return streetY(X)+(island(X,Z)?.124:Z<south(X)||Z>north(X)?apron:0)}
  // Physical road and sidewalk ribbons, with a second lane around the planted island
  function streetSurface(base,pattern){
    const c=document.createElement('canvas');c.width=c.height=512
    const ctx=c.getContext('2d');ctx.fillStyle=base;ctx.fillRect(0,0,512,512)
    if(pattern){
      for(let j=0;j<32;j++)for(let i=-1;i<16;i++){
        ctx.fillStyle='rgba(20,14,9,'+(.03+rand()*.1)+')'
        ctx.fillRect(i*32+(j%2)*16,j*16,31,15)
      }
    }
    const data=ctx.getImageData(0,0,512,512)
    for(let i=0;i<data.data.length;i+=4){let noise=rand()*21-10;for(let j=0;j<3;j++)data.data[i+j]+=noise}
    ctx.putImageData(data,0,0)
    let tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
    return new T.MeshStandardMaterial({map:tex,roughness:1,side:T.DoubleSide})
  }
  const asphalt=streetSurface('#76787c',false),pavers=streetSurface('#a89e91',true),forecourt=streetSurface('#89827c',true),sod=streetSurface('#85a350',false)
  function ribbon(lo,hi,first,last,mat){
    const p=[],uv=[],indices=[]
    for(let i=0;i<=Math.ceil((hi-lo)*4);i++){
      let X=Math.min(hi,lo+i*.25)
      for(let fn of [first,last]){let [Z,y]=fn(X);p.push(X,streetY(X)+y,Z);uv.push(X/4,Z/4)}
      let a=i*2;if(i)indices.push(a-2,a-1,a,a,a-1,a+1)
    }
    let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals()
    let m=new T.Mesh(g,mat);m.receiveShadow=true;S.add(m)
  }
  const concrete=new T.MeshStandardMaterial({color:0xb0a697,side:T.DoubleSide})
  ribbon(-58,58,X=>[south(X),0],X=>[north(X),0],asphalt)
  for(let k of [-1,1]){
    let edge=k<0?south:north
    ribbon(-58,58,X=>[edge(X),0],X=>[edge(X),.1],concrete)
    ribbon(-58,58,X=>[edge(X),.1],X=>[edge(X)+k*.15,.1],concrete)
    ribbon(-58,58,X=>[edge(X)+k*.15,.095],X=>[edge(X)+k*1.86,.095],pavers)
    let border=X=>median(X)+k*islandWidth(X)
    ribbon(-31.75,-9.75,X=>[border(X),0],X=>[border(X),.125],concrete)
    ribbon(-31.75,-9.75,X=>[border(X),.125],X=>[border(X)-k*Math.min(.085,islandWidth(X)),.126],concrete)
  }
  ribbon(-31.75,-9.75,X=>[median(X)-islandWidth(X),.124],X=>[median(X)+islandWidth(X),.124],sod)
  ribbon(-58,58,X=>[north(X)+1.86,apron],X=>[north(X)+42,apron],sod)
  ribbon(-58,58,X=>[10,apron],X=>[south(X)-1.86,apron],forecourt)
  // Unter der Außentreppe führt die Rampe bis Z=10. Das waagerechte
  // Pflaster darf dort nicht über der abfallenden Fläche weiterlaufen.
  for(let [lo,hi] of [[-58,-4.97],[8.995,58]])ribbon(lo,hi,X=>[X< -16?3:8,apron],X=>[10,apron],forecourt)
  // Back faces seal the entire forecourt edge even at grazing camera angles.
  ribbon(-58,58,X=>[10,-.44],X=>[10,apron-.002],concrete)
  ribbon(-58,58,X=>[south(X)-1.86,-.25],X=>[north(X)+1.86,-.25],concrete)

  for(let X of [-41,-8,8,28]){
    let Z=roadZ(X)+.62;D(X,streetY(X)+.003,Z,.343,.009,0x474341)
    for(let a=0;a<12;a++)D(X+.26*Math.cos(a*pi/6),streetY(X)+.011,Z+.26*Math.sin(a*pi/6),.028,.01,0x22262a)
  }
  function plant(X,Y,Z,h=1,c=0x618539){
    O(X,Y+h*.47,Z,h*.55,h*.53,h*.49,c,.17,.3)
    for(let i=0;i<6;i++)O(X+h*.3*Math.sin(i),Y+h*(.54+rand()*.18),Z+h*.28*Math.cos(i),h*.29,h*.31,h*.29,i%2?c:0x769541,rand(),rand())
  }
  function hedge(x1,z1,x2,z2,h,c=0x627d32,n=Math.ceil(Math.hypot(x1-x2,z1-z2)/(.32*h))){
    for(let i=0;i<=n;i++){let X=x1+(x2-x1)*i/n,Z=z1+(z2-z1)*i/n;O(X,streetY(X)+.11+.45*h,Z,h*.48,h*(.5+.09*rand()),h*.46,i%3?c:0x739336,rand()*.2,rand())}
  }
  function avenue(X,Z,h=5.5){
    let Y=pavement(X,Z),lift=h>6?1.26:0
    D(X,Y+(h*.62+lift)/2,Z,.102,h*.62+lift,0x57432e)
    Y+=lift
    for(let i=0;i<4;i++)D(X+Math.sin(i*1.57)*.37,Y+h*.51,Z+Math.cos(i*1.57)*.37,.063,1.67,0x61492e,Math.cos(i*1.57)*.56,0,-Math.sin(i*1.57)*.56)
    O(X,Y+h*.76,Z,h*.304,h*.344,h*.3,0x476d2b)
    for(let i=0;i<30;i++){
      let a=i*2.4,v=i/15-1,d=h*.255*Math.sqrt(1-v*v)
      O(X+Math.cos(a)*d,Y+h*(.76+v*.296),Z+Math.sin(a)*d,h*.143,h*.163,h*.136,[0x54812c,0x659239,0x486925,0x759937][i%4],rand(),rand())}
    obstacle(X,Z,.33,.33)
  }
  for(let X of [-26.5,-20.4,-14.5])avenue(X,median(X),4.63)
  for(let X of [-29.25,-23.6,-17.5,-12.1]){
    let Z=median(X)
    for(let j=0;j<35;j++)D(X+rand()*.88-.44,streetY(X)+.36,Z+rand()*.61-.3,.026,.55+rand()*.32,j%3?0x858e43:0xbbad72,rand()-.5,0,rand()-.5)
    O(X+.75,streetY(X)+.24,Z,.34,.24,.31,0x837562)
  }
  function lamp(X,Z,sign){
    let Y=streetY(X)
    D(X,Y+2.92,Z,.057,5.84,0x67696b);D(X,Y+.43,Z,.078,.86,0x55575c)
    B(X,Y+5.84,Z+sign*.36,.12,.099,.81,0x585965)
    B(X,Y+5.86,Z+sign*.79,.35,.112,.69,0x393e43)
    B(X,Y+5.793,Z+sign*.79,.31,.033,.60,0xeae7d5);obstacle(X,Z,.16,.16)
  }
  for(let X of [-42,-10,11,26,43])lamp(X,north(X)+1.56,-1)
  for(let X of [-16,21,39])lamp(X,south(X)-1.55,1)
  for(let X of [-2.33,14.4,25.8,37]){
    let Z=south(X)-.66
    let radius=X<1?2.36:1.6
    avenue(X,Z,X<1?6.26:4.35)
    if(X<1){
      const keep=seed
      hedge(-3.87,Z,3.54,Z,.72,0x597733)
      hedge(-3.87,Z+.28,3.54,Z+.28,.62,0x668632)
      obstacle(-.165,Z+.138,7.92,.88)
      seed=keep
    }else{hedge(X-radius,Z,X+radius,Z,.61);obstacle(X,Z,2*radius+.35,.59)}
  }
  // Die Hecke und Stellplätze folgen der nach Westen versetzten Häuserzeile.
  const westShift=2.95
  for(let oldX=-13.6;oldX< -8.24;oldX+=.44){
    const X=oldX-westShift,Z=south(X)-.32
    // Gleiche Pflanzenzahl wie zuvor, damit der Zufallsstrom für den Garten gleich bleibt.
    const count=Math.ceil(Math.hypot(.4,south(oldX+.4)-south(oldX))/(.32*.42))
    hedge(X,Z,X+.4,south(X+.4)-.32,.42,0x627d32,count);obstacle(X,Z,.46,.39)
  }
  function trimRoof(X,Y,Z,w,d,r,clr=dark){
    let angle=Math.atan2(r,d/2),half=Math.hypot(r,d/2)
    for(let k of [-1,1]){
      B(X,Y+r/2,Z+k*d/4,w+.5,.14,half+.56,clr,k*angle)
      B(X,Y-.15,Z+k*(d/2+.24),w+.55,.146,.11,0x303437)
      for(let j of [-1,1])B(X+j*(w/2+.2),Y+r/2-.08,Z+k*d/4,.135,.17,half+.48,white,k*angle)
    }
    B(X,Y+r+.077,Z,w+.53,.135,.17,0x393d41)
  }
  function gable(X,Y,Z,W,r,depth,color){
    let g=new T.BufferGeometry()
    const a=W/2,b=depth/2
    g.setAttribute('position',new T.Float32BufferAttribute([-a,0,b,a,0,b,0,r,b,-a,0,-b,0,r,-b,a,0,-b,-a,0,b,0,r,b,-a,0,-b,-a,0,-b,0,r,b,0,r,-b,a,0,b,a,0,-b,0,r,b,0,r,b,a,0,-b,0,r,-b],3));g.computeVertexNormals()
    obj(g,X,Y,Z,1,1,1,color)
  }
  function porchGable(X,Y,Z,w,r,d,clr){
    gable(X,Y,Z,w,r,d,clr)
    for(let k of [-1,1]){
      let a=-k*Math.atan2(r,w/2),length=Math.hypot(w/2,r)+.33
      B(X+k*w*.25,Y+r/2+.06,Z,length,.143,d+.36,dark,0,0,a)
      B(X+k*w*.25,Y+r/2,Z+d/2+.176,length,.162,.09,white,0,0,a)}
  }
  function reverseWindow(X,Y,Z,W,H,frame=0x544235){
    B(X,Y,Z,W+.13,H+.14,.105,frame);B(X,Y,Z-.072,W,H,.06,0x485a64)
    B(X,Y,Z-.109,.063,H,.04,frame);B(X,Y-H/2-.093,Z-.05,W+.24,.081,.235,0xb5b0a7)
    for(let j=-4;j<=4;j++)B(X+j*(W+.21)/9,Y+H/2+.162-.004*j*j,Z-.032,(W+.18)/9-.006,.188,.09,0xd7d1bf,0,0,-j*.033)
  }
  function courses(X,Y,Z,w,h,c){
    for(let j=1;j<h/.108;j++)B(X,Y+j*.108,Z,w,.008,.009,c)
  }
  function flowerpot(X,Y,Z){
    D(X,Y+.135,Z,.18,.27,0xa35b39);D(X,Y+.25,Z,.216,.088,0xb86a41)
    for(let i=0;i<8;i++){let dx=.16*Math.cos(i*2.4),dz=.16*Math.sin(i*2.4)
      O(X+dx,Y+.327,Z+dz,.115,.1,.095,0x436a31)
      O(X+dx,Y+.412+rand()*.067,Z+dz,.058,.056,.055,[0xe57940,0xffe6cb,0xaa3562,0xdf3439][i%4])}
  }
  function frontWindow(X,Y,Z,W,H){
    B(X,Y,Z,W,H,.1,white);B(X,Y,Z+.065,W-.16,H-.16,.044,glass)
    B(X,Y,Z+.11,.059,H,.05,white);B(X,Y-H/2,Z+.08,W+.12,.06,.24,0xb2b0a7)
  }

  B(4.98,curb+.162,12.21,.101,.148,4.01,0x777777)

  obstacle(3.58,12.21,2.94,4)
  for(let j=0;j<135;j++)O(2.22+rand()*2.68,curb+.21,10.35+rand()*3.7,.153,.108,.13,0x797977,rand())
  for(let j=0;j<7;j++){
    let a=2.49+(j%3)*1.027,b=10.63+Math.floor(j/3)*1.438
    O(a,curb+.49,b,.414,.448,.415,0x54762a)
    for(let k=0;k<11;k++)O(a+.29*Math.cos(k*2.4),curb+.423+.016*k,b+.29*Math.sin(k*2.4),.15,.209,.149,k%3?0x567b28:0x669633)
  }
  // House with the clear driveway. A continuous tiled roof runs down to the road-facing eaves.

  B(-1.58,curb+.102,13.835,6.99,.018,1.64,0x5c5752)
  B(-5.17,curb+.19,13.42,.155,.225,2.38,0xd1cabc)
  for(let j=0;j<4;j++)B(-4.81+j*1.72,curb+.122,13.88,.043,.012,1.55,0xb7ae9b)
  // Vorder- und Gartenflügel des Klinkerhauses stoßen in derselben Ebene
  // zusammen. Straßenflucht und westliche Außenkante bleiben dabei fest.
  const plotX=.11,plotZ=.68,garageLeft=-8.2
  const brickLeft=-17.53,brickFront=13.99,brickBack=plotZ+.55+8.3/2
  const brickWidth=garageLeft-brickLeft,brickDepth=brickFront-brickBack
  const brickX=(brickLeft+garageLeft)/2,brickZ=(brickFront+brickBack)/2
  const brickLevel=streetY(brickX),entryX=brickX-.52,terracotta=0xa3583f
  B(brickX,(brickLevel-.32)/2,brickZ,brickWidth,brickLevel+.32,brickDepth,0x80584a)
  B(brickX,brickLevel+1.765,brickZ,brickWidth,3.53,brickDepth,terracotta)
  courses(brickX,brickLevel,brickFront+.007,brickWidth,3.53,0xbd856d)
  const brickEaves=brickLevel+3.53,brickRise=3.32
  gable(brickX,brickEaves,brickZ,brickDepth,brickRise,brickWidth,terracotta)
  world.children.at(-1).rotation.y=pi/2
  trimRoof(brickX,brickEaves,brickZ,brickWidth,brickDepth,brickRise)
  const pitch=Math.atan2(brickRise,brickDepth/2),slopeLength=Math.hypot(brickDepth/2,brickRise)
  const rolls=Math.ceil((brickWidth+.22)/.176)
  for(let j=0;j<=rolls;j++){
    const x=brickLeft-.11+j*(brickWidth+.22)/rolls
    D(x,brickEaves+brickRise/2+.094,brickZ+brickDepth/4+.067,.048,slopeLength+.49,0x353b44,pi/2+pitch)
  }
  B(entryX,brickLevel+2.146,brickFront+.03,3.2,4.29,1.04,white)
  obstacle(entryX,brickFront+.03,3.2,1.04)
  porchGable(entryX,brickLevel+4.29,brickFront+.02,3.2,1.18,1.15,white)
  frontWindow(entryX,brickLevel+3.824,brickFront+.57,1.96,1.38)
  B(entryX,brickLevel+3.6,brickFront+.73,1.89,.074,.08,white)
  for(let k of [-1,1]){
    let X=entryX+.511*k
    B(X,brickLevel+1.26,brickFront+.598,1,2.26,.084,0xd7d5c9)
    for(let j=0;j<3;j++)for(let q of [-1,1])B(X+q*.206,brickLevel+1.195+j*.423,brickFront+.655,.35,.358,.055,0x32424a)
    B(X-k*.329,brickLevel+1.104,brickFront+.721,.047,.31,.069,dark)
    flowerpot(entryX+k*1.39,streetY(entryX+k*1.39)+.094,brickFront+.954)
    obstacle(entryX+k*1.39,brickFront+.954,.43,.43)
    X=entryX+k*2.83
    frontWindow(X,brickLevel+1.62,brickFront+.074,k>0?.76:1.19,1.25)
    for(let j=0;j<(k>0?5:15);j++)B(X,brickLevel+2.178-j*.078,brickFront+.209,k>0?.65:1.077,.074,.041,0xe2ddd1)
  }
  // Straßenfront: +Z zur Straße, +X zur offenen Durchfahrt. Die Maße folgen
  // den Gebäudekanten und der Zufahrt, nicht den Fluchtlinien des Weitwinkelfotos.
  const plaster=0xeeeef0, zinc=0x646e77, tile=0x222b37, roll=0x354151
  let frontDoor
  function leanRoof(left,right,back,front,high,low){
    const w=right-left,x=(left+right)/2,z=(front+back)/2,y=(high+low)/2
    const slope=Math.atan2(high-low,front-back),length=Math.hypot(front-back,high-low)
    B(x,y,z,w,.105,length,tile,slope)
    const count=Math.ceil(w/.235)
    for(let i=0;i<count;i++)D(left+(i+.5)*w/count,y+.057,z,.043,length,roll,pi/2+slope)
    for(let side of [left,right])B(side,y-.047,z,.086,.165,length,plaster,slope)
    B(x,low-.078,front,w+.09,.145,.09,plaster)
    D(x,low-.025,front+.065,.068,w+.18,zinc,0,0,pi/2)
  }

  // Vorgezogene Garage mit zurückgesetztem Sektionaltor und Nebeneingang.
  {
    const floor=driveway(10),left=garageLeft,right=-5.04,front=13.01
    const x=(left+right)/2,w=right-left,doorWidth=2.48,doorHeight=2.23
    const pier=(w-doorWidth)/2,top=floor+2.67
    B(x,floor-.067,10.55,w,.15,4.92,0x64676a)
    for(const side of [left+pier/2,right-pier/2]){
      B(side,floor+1.32,10.55,pier,2.7,4.92,plaster)
    }
    B(x,top-.22,12.81,w,.44,.394,plaster)
    B(x,floor+doorHeight/2,front-.157,doorWidth,doorHeight,.058,0x50565c)
    for(let i=0;i<5;i++){
      const step=doorHeight/5,y=floor+(i+.5)*step
      B(x,y,front-.109,doorWidth-.07,step-.015,.044,0xdadfe2)
      for(let j=-1;j<=1;j++)B(x,y+j*step/4,front-.085,doorWidth-.075,.009,.006,0xbfc6ca)
    }
    B(x,floor+.043,front-.075,doorWidth-.04,.048,.045,0x383c41)
    B(right+.012,floor+1.05,10.35,.034,2.10,1.04,0xa0a6a8)
    B(right+.036,floor+1.025,10.35,.038,2.05,.94,0xd7dbe0)
    B(right+.08,floor+1.04,10.72,.083,.045,.155,zinc)
    // Keil unter der geneigten Dachhaut, bündig mit der Seitenwand.
    solidSlope(left,right,8.09,front,5.58,top,plaster,top-.1)
    leanRoof(left-.14,right+.15,8.02,13.22,5.68,top+.036)
    D(right+.065,3.24,12.82,.058,2.52,zinc)
    D(right+.065,4.575,13.045,.058,.50,zinc,1.23)
    D(right+.065,4.655,13.273,.058,.13,zinc)
  }
  // Across the street
  const ivory=0xdedacc,clay=0x9f5646
  {
    let X=-8.55,Y=streetY(X),Z=32.76
    B(X,Y-.148,Z,9.43,.31,8.45,0xa1988b)
    B(X,Y+3.335,Z,9.43,6.67,8.45,ivory)
    courses(X,Y,Z-4.232,9.43,6.67,0xb9b5a7)
    for(let j=0;j<36;j++)B(X,Y+6.67+j*.068,Z,9.43,.071,8.45*(1-j/36),ivory)
    trimRoof(X,Y+6.67,Z,9.43,8.45,2.47)
    for(let j of [.347,3.075,6.29])B(X,Y+j,Z-4.241,9.49,.129,.125,0xc8c0af)
    for(let k of [-1,1]){
      for(let j=0;j<2;j++)reverseWindow(X+3.11*k,Y+1.61+j*2.99,Z-4.238,k===1?1.63:1.27,1.46)
      for(let j=0;j<2;j++){B(X+k*4.74,Y+4.57,Z+1.73*(j?1:-1),.093,1.57,1.42,0x5c5145);B(X+k*4.79,Y+4.57,Z+1.73*(j?1:-1),.054,1.35,1.24,glass)}
    }
    reverseWindow(X,Y+4.6,Z-4.238,1,1.43)
    B(X,Y+1.285,Z-4.281,1.33,2.47,.159,0x393730)
    B(X,Y+1.52,Z-4.376,.92,1.534,.071,0x272d2f)
    for(let k of [-1,1])B(X+k*.282,Y+1.5,Z-4.437,.032,1.33,.038,0xc3b89e)
    for(let h of [1.01,1.82])obj(new T.TorusGeometry(.24,.02,6,20),X,Y+h,Z-4.44,1,1,1,0xc7c0a9)
    B(X,Y+.119,27.38,1.49,.076,2.23,0x938776);plant(X+1.36,Y+.082,26.433,1.07)
    for(let j=0;j<6;j++)flowerpot(X+4.896,streetY(X+4.896)+.095,28.28+j*.692)
    flowerpot(X-1.42,streetY(X-1.42)+.095,27.95)
    B(-14.56,Y+1.408,33.96,2.52,2.816,7.18,ivory)
    for(let j=0;j<7;j++)B(-16.75,Y+.157+j*.148,32.63+j*.33,1.85,.218,.36,0xa69e93)
    for(let j=0;j<6;j++)B(-15.53,Y+.43+j*.287,35.22,6,.25,.105,0x7d5539)
  }
  {
    let X=5.5,Y=curb,Z=31.74
    B(X,Y+2.98,Z,8.84,5.96,7.9,clay)
    courses(X,Y,Z-3.956,8.84,5.94,0xc58876)
    trimRoof(X,Y+5.96,Z,8.84,7.9,2.33)
    for(let k of [-1,1]){
      gable(0,0,0,7.9,2.33,.09,clay)
      let panel=world.children.at(-1);panel.position.set(X+4.42*k,Y+5.96,Z);panel.rotation.y=pi/2
      for(let j of [-1,1]){
        let z=Z+j*1.26
        for(let h of [4.39,6.64]){B(X+4.46*k,Y+h,z,.105,h>6?.87:1.47,.92,white);B(X+4.53*k,Y+h,z,.068,h>6?.71:1.28,.77,glass)}
      }
      for(let h of [1.61,4.404])reverseWindow(X+k*2.72,Y+h,Z-3.98,1.52,1.32,white)
    }
    B(X,Y+1.334,Z-4.013,1.19,2.46,.18,0x513928)
    B(X,Y+2.88,Z-4.47,4.4,.15,1.52,dark,-.24)
    B(-.941,Y+1.51,30.98,4.11,2.98,6.35,clay);courses(-.941,Y,27.796,4.08,2.95,0xc37a65)
    B(-.941,Y+3.072,30.98,4.33,.139,6.7,dark,0,0,.063)
    B(-.93,Y+1.306,27.724,2.994,2.44,.151,white)
    for(let j=0;j<4;j++)B(-1.925+j*.661,Y+2.214,27.635,.39,.204,.037,glass)
    B(-.91,Y+.104,26.664,3.71,.067,2.76,0x8c8172)
    hedge(-3.3,25.63,-3.3,30.26,1.21);hedge(2.94,26.12,10.36,26.12,1.55)
    for(let j=0;j<3;j++){
      B(1.15+j*.566,Y+.582,25.915,.521,1,.59,[0x654b36,0x303334,0x3e633f][j])
      B(1.15+j*.566,Y+1.118,25.915,.577,.069,.657,dark)
    }
    for(let k of [.714,2.708])B(k,Y+.623,26,.149,1.144,1.12,clay)
  }
  for(let j=0;j<12;j++){let X=-22+j*3.48;tree(X,curb,Math.max(38,north(X)+14)+rand()*2.9,6.5+rand()*4)}
  function rotatePlot(from,x,z,ang){
    const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),ang)
    const pivot=new T.Vector3(x,0,z)
    for(let m of world.children.slice(from)){m.position.sub(pivot).applyQuaternion(q).add(pivot);m.quaternion.premultiply(q)}
  }
  // Die nächsten Grundstücke folgen der Kurve. Die gegenüberliegende Reihe
  // bleibt an ihren ursprünglichen Positionen.
  for(const [X,opposite=X] of [[-49.25,-49],[-41.6,-39],[-33.95,-31],[-25.05,-20.71],[13.55],[24],[35.6],[46],[57]]){
    let Z=south(X)-(X<0?8.8:8.25)*crossWidth(X),Y=streetY(X),standard=X>0
    const startLot=world.children.length
    let W=opposite===-20.71?9.8:9.11,H=standard?5.44:3.26
    // Neben dem Carport fällt das Gelände zur Gartenseite ab. Den Baukörper
    // bis unter die Rampe ziehen, ohne Traufe, Fenster oder Treppe zu versetzen.
    const base=X===13.55?-.32:Y
    B(X,(base+Y+H)/2,Z,W,Y+H-base,7.6,standard?white:X< -27?0xd4c59c:0xe9e5db)
    for(let j=0;j<30;j++)B(X,Y+H+j*.107,Z,W,.113,7.6*(1-j/30),white)
    trimRoof(X,Y+H,Z,W,7.6,3.21)
    for(let k of [-1,1]){
      frontWindow(X+k*2.75,Y+1.57,Z+3.837,1.58,1.32)
      if(standard)frontWindow(X+k*2.75,Y+4.07,Z+3.84,1.54,1.41)
      else B(X+k*1.76,Y+4.81,Z+2.08,1.22,.13,1.44,glass,.705)
    }
    B(X,Y+1.23,Z+3.86,1.137,2.29,.135,0x707575)
    if(standard&&X!==13.55){
      B(X,Y+3.12,Z+4.278,3.6,.19,1.49,white)
      for(let i=0;i<14;i++)B(X-1.646+i*.25,Y+3.652,Z+5,.031,.88,.031,dark)
      B(X,Y+4.102,Z+5,3.57,.048,.045,dark)
    }
    if(X< -16){
      B(X,Y-.41,Z,9.15,1,7.69,0xb4afa3)
      rotatePlot(startLot,X,Z,-Math.atan(tangent(X)))
    }
    if(opposite< -17||opposite>11){
      const X=opposite,Y=streetY(X)
      const first=world.children.length,z=north(X)+9.22*crossWidth(X)
      house(X,streetY(X),z,9.4,X<0?4.7:5.68,8.5,X===-31?0x908b89:white)
      if(X<0){
        B(X,Y-.412,z,9.42,.96,8.51,0xb4afa3)
        rotatePlot(first,X,z,-Math.atan((north(X+.2)-north(X-.2))/.4))
      }
    }
  }
  for(let X of [-51,-36,-27,-17,13,22,32,41,50]){
    tree(X,streetY(X),north(X)+4.22,4+rand()*2)
    if(X<0){for(let j=-3;j<3;j++)hedge(X+j,north(X+j)+2.68,X+j+1,north(X+j+1)+2.68,.94)}
    else hedge(X-3.76,north(X)+2.52,X+3.52,north(X)+2.52,1)
  }
  for(let k of [-1,1])for(let i=0;i<11;i++)tree(k*(49+rand()*8),curb,10+rand()*28,6+rand()*5)
  // Trees and planting beyond the bend close off the distant end of the lane.
  {
    const oldSeed=seed
    for(let i=0;i<14;i++){
      let X=-54.3+rand()*2.2,Z=37+i*2.35
      tree(X,streetY(X),Z,6.6+rand()*4.1)
      plant(X+1,streetY(X),Z,2.9+rand())
    }
    for(let X=-46;X< -25;X+=2.2){
      const Z=south(X)-2.89
      plant(X,streetY(X),Z,1.49+rand()*.63,0x53763b)
      if(X<-36)tree(X,streetY(X),Z-1.6,4+rand()*3)
    }
    seed=oldSeed
  }
  // Außenaufgang neben der Durchfahrt und Gerüst am Nachbarhaus
  {
    const Y=streetY(10),metal=0x5d6164
    for(let j=0;j<15;j++){
      let z=10.4-j*.269
      B(8.539,Y+.18+j*.196,z,1.04,.126,.284,0x848582)
      B(8.99,Y+.625+j*.196,z,.036,.969,.036,metal)
    }
    B(8.99,Y+2.49,8.52,.063,.071,4.99,metal,.63)
    B(8.48,Y+3.033,5.768,1.24,.149,1.68,0x827d72)
    B(8.954,Y+4.177,5.764,.122,2.24,1.09,glass)
    B(8.54,Y+5.52,5.735,1.96,.14,2.05,dark,0,0,.19)
    for(let j=0;j<=4;j++){
      let X=9.556+j*2
      D(X,Y+2.836,12.85,.039,5.76,metal)
      if(j<4)B(X+1,Y+1.654,12.845,.045,3.54,.045,metal,0,0,j%2?.606:-.606)
    }
    for(let h of [2.91,3.47,3.94,5.71])B(13.55,Y+h,12.85,8.1,.053,.064,0x9b6551)
    B(13.55,Y+2.87,12.47,8.1,.092,.89,0x787777)
  }
  {
    let X=-36.3,Y=streetY(X),Z=south(X)-.51
    D(X,Y+1.41,Z,.043,2.82,0x777777)
    B(X,Y+2.59,Z,.064,.78,.78,white)
    B(X+.043,Y+2.59,Z,.021,.733,.733,0x165ca2)
    B(X+.06,Y+2.51,Z,.019,.456,.113,white)
    B(X+.061,Y+2.765,Z,.019,.123,.451,0xcf483d)
    obstacle(X,Z,.104,.104)
  }
  function car(X,Z,col,heading,compact=false,moving=false){
    const first=world.children.length
    const L=compact?1.81:2.12,H=moving?1.61:compact?1.46:1.55
    function bevel(y,z,w,h,d,f,t,c){
      let g=box.clone(),p=g.attributes.position
      for(let i=0;i<p.count;i++)if(p.getY(i)>0){p.setX(i,p.getX(i)*f);p.setZ(i,p.getZ(i)*t)}
      g.computeVertexNormals();B(0,y,z,w,h,d,c).geometry=g
    }
    bevel(.56,0,1.81,.575,2*L,1.01,.964,col)
    bevel(.868,0,1.83,.169,1.94*L,.973,.925,col)
    if(!moving)bevel((H+.9)*.5,-.182,1.754,H-.9,L*1.436,.85,.715,0x263645)
    bevel(H,-.182,1.504,.086,L*1.06,.886,.85,col)
    for(let k of [-1,1]){
      B(k*.913,.49,-.034,.027,.077,L*1.28,0x293039)
      B(k*.916,.879,-.054,.024,.024,L*1.471,0x979b9e)
      B(k*.925,.645,-.244,.018,.387,.022,0x22262a)
      B(k*.61,.765,-L*.997,.329,.038,.057,0xff7153)
      B(k*.868,.98,-.25,.042,.8,.108,0x1c2429,0,0,k*.213)
      B(k*.943,1.02,.827,.217,.092,.155,col)
      B(k*.612,.734,L*.992,.486,.166,.064,0xf5ebca)
      B(k*.673,.737,-L*.99,.426,.183,.076,0xb42919)
      for(let j of [-1,1]){
        let z=j*L*.653
        D(k*.868,.335,z,.349,.186,0x191d21,0,0,pi/2)
        D(k*.966,.335,z,.233,.025,0x73787b,0,0,pi/2)
        D(k*.985,.335,z,.099,.02,0xd1d2cb,0,0,pi/2)
        for(let n=0;n<4;n++)B(.985*k,.335,z,.021,.411,.036,0xe3e4de,n*pi/4)
        B(k*.921,.798,.044+j*.618,.03,.044,.232,0xd1d2cf)
      }
    }
    for(let k of [-1,1]){B(0,.387,L*k,1.65,.113,.035,0x24272b);B(0,.56,(L+.022)*k,.477,.121,.023,0xd7d8d2)}
    B(0,.733,L+.005,.686,.181,.045,0x24272b)
    if(moving){
      model.parent=S;const vehicle=group(0,0,0)
      for(let part of world.children.slice(first))vehicle.add(part)
      return vehicle
    }
    let grade=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),gradeAt(X))
    grade.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),heading))
    for(let m of world.children.slice(first)){m.position.applyQuaternion(grade).add(new T.Vector3(X,pavement(X,Z),Z));m.quaternion.premultiply(grade)}
    let along=Math.abs(Math.sin(heading))>.7
    obstacle(X,Z,along?2*L:1.87,along?1.87:2*L)
  }
  car(-6.57,14.965,0x482f2b,pi+.078,true)
  for(const [x,depth,color,compact] of [[-18.44-westShift,2.95,0x22262b,true],[-21.41-westShift,2.82,0xe2e4de,false]]){
    car(x,south(x)-depth,color,pi-Math.atan(tangent(x)),compact)
  }
  car(10.24,13.89,0x484c4e,pi+.16)
  car(12.66,13.87,0x292c33,pi+.16,true)
  car(16,roadZ(16)+2.403,0x223e75,1.479,true)
  car(20.64,roadZ(20.64)-2.209,0xc3e6e2,1.395,true)
  car(31,roadZ(31)+2.24,0xb32e20,1.248,true)
  car(-39,north(-39)-1.72,0x929eab,-pi/2-Math.atan(tangent(-39)),true)
  house(15,.3,3,10,5.6,9,0xddd8cc)

  B(8.65,1.18,-6.25,.22,2.4,16.5,0xcacccd)
  B(8.65,2.41,-6.25,.32,.1,16.5,dark)
  B(7.895,.27,-4.5325,1.29,.55,8.935,0x74974d)
  B(8.24,.27,.4225,.6,.55,.975,0x74974d)
  // Ein einziger durchgehender Korb statt der Lücke zwischen drei Teilstücken.
  stoneBasket(7.105,-4.3875,.29,8.645,.545)
  for(let i=0;i<3;i++){B(7.42,1.16+incline*i*.78,1.02+i*.78,.55,.91,.59,[0x764d32,0x343b3c,0x24583e][i]);B(7.42,1.64+incline*i*.78,1.02+i*.78,.61,.07,.63,dark)}
  B(-1.83,2.755,-6.9,5.96,.044,.2,0x67696b);B(-1.83,2.83,-6.89,5.97,.115,.2,0x624b40)

  // Die hintere Sichtschutzwand reicht vom Haus bis in die Palisaden.
  // Das linke Ortbrett liegt direkt an deren Vorderkante (X = −8,63 m).
  B(-6.95,.015,2.25,4,.1,4.5,0x797875)
  B(-6.9,1.36,4,4.1,2.72,.18,wood)
  B(-6.9,2.754,4,4.12,.068,.23,0x593721)
  B(-7.67,2.24,2.12,2,.15,3.94,dark,0,0,.13)
  B(-8.63,1.065,2.08,.105,2.00,3.67,0x64402b)
  for(let z of [.3,3.83])for(let x of [-8.42,-6.87]){
    const top=2.24+(x+7.67)*Math.tan(.13)
    B(x,(top+.065)/2,z,.13,top-.065,.13,wood)
  }
  for(let i=0;i<8;i++)for(let j=0;j<7;j++){let x=-8.30+j*.208+(i%2)*.07,y=.18+i*.193,z=.43+rand()*.1;D(x,y,z+.59,.111,1.2,0x593721,pi/2);D(x,y,z-.02,.088,.05,i%3?0xc08651:0xe6b885,pi/2)}

  B(0,.0,-2.5,13,.08,5,0x555451)
  // Pflaster und Fugen an der Außenkante des Kellers abschneiden, nicht
  // koplanar durch den Fußboden von 036, Arbeiten und dem Anbau weiterführen.
  function pavingStrip(x,y,z,w,h,d,c){
    const part=(x1,x2,z1,z2)=>{
      const lo=Math.max(x-w/2,x1),hi=Math.min(x+w/2,x2)
      const a=Math.max(z-d/2,z1),b=Math.min(z+d/2,z2)
      if(lo<hi&&a<b)B((lo+hi)/2,y,(a+b)/2,hi-lo,h,b-a,c)
    }
    part(-8,-4.88,-5.1,.1)
    part(-4.88,2.59,-5.1,-3.68)
    part(2.59,4.88,-5.1,-1.44)
    part(4.88,8,-5.1,.1)
  }
  for(let i=-13;i<13;i++)for(let j=0;j<10;j++)
    pavingStrip(i*.5+.25,.04,-.25-j*.5,.493,.05,.493,[0x555458,0x575659,0x565459][Math.floor(rand()*3)])
  for(let i=-6;i<=7;i++)pavingStrip(i,.064,-2.5,.072,.005,5,0xa39e97)
  for(let j=0;j<=5;j++)pavingStrip(.5,.0645,-j,13,.005,.071,0xa39e97)
  for(let x of [-4.59,1.04]){
    B(x,2.64,-5.3,.17,.23,3.16,beam)
    B(x,1.45,-6.72,.19,2.51,.19,beam)
    D(x,.14,-6.72,.041,.19,0x777777)
    B(x,.067,-6.72,.32,.018,.32,0xcac9c1)
    for(let k of [-1,1])if(x+k*.72<1.1&&x+k*.72> -4.7)B(x+k*.36,2.172,-6.72,.135,1.05,.15,beam,0,0,-k*.79)
    B(x,2.172,-6.36,.15,1.05,.135,beam,.79)
  }
  B(-1.82,2.78125,-5.31,5.89,.3075,3.18,0xbfbeb6)
  B(-1.80,2.939,-5.31,5.88,.008,3.18,0x53463c)

  // Haus, Etagen und Innenräume
  const lawn=.545,run=.235,rise=(2.955-.065)/13,edge=1.14
  const levels=[.065,2.955,5.834],walls=[[],[],[]],doors=[],passages=[]
  const doorSystem=createDoorSystem(walls,levels)
  const doorAt=(m,w,into,reverse=false,glazed=false,flat=false)=>[m,w,undefined,undefined,into,reverse,glazed,flat]
  const passageAt=(m,w)=>doorAt(m,w,0)
  {
    const oak=0xc28b54,iron=0x343e43,walnut=0x593926
    let L=0,Y=levels[0],H=2.71
    const pane=new T.MeshStandardMaterial({color:0x84b0bb,transparent:true,opacity:.23,roughness:.13,depthWrite:false})
    function block(x,z,w,d,yaw=0){
      walls[L].push([x,z,w/2,d/2,Math.cos(yaw),Math.sin(yaw)])
    }
    function wall(side,p,a,b,holes=[],t=.12,c=0xe6ded0){
      let q=a
      function span(u,v,h=H,base=0,color=c,solid=true,th=t){
        if(v<=u)return
        // Senkrechte Trennwände des DG an die reale Dachunterseite anschließen.
        if(L===2&&side&&v>6.63&&h+base>2.7){
          if(u<6.63)span(u,6.63,h,base,color,solid,th)
          const start=Math.max(u,6.63),g=box.clone(),points=g.attributes.position
          for(let i=0;i<points.count;i++){
            const z=points.getZ(i)>0?v:start
            if(points.getY(i)>0)points.setY(i,Math.min(h,10.85-(z-3.74)*.70021-Y-base))
            else points.setY(i,0)
          }
          g.computeVertexNormals()
          B(p,Y+base,(start+v)/2,th,1,v-start,color).geometry=g
          if(solid)block(p,(start+v)/2,th,v-start)
          return
        }
        let m=(u+v)/2,x=side?p:m,z=side?m:p,w=side?th:v-u,d=side?v-u:th
        B(x,Y+base+h/2,z,w,h,d,color)
        if(solid)block(x,z,w,d)
      }
      for(let [m,w,s,ht,into,reverse,glazed,flat] of holes){
        if(into)doors.push({x:side?p:m,z:side?m:p,y:Y,w,side,into,reverse,glazed,flat})
        let u=m-w/2,v=m+w/2
        span(q,u)
        let top=s===undefined?2.16:s+ht
        if(top<H)span(u,v,H-top,top,c,false)
        // Offener Durchgang: nur den Sturz behalten, keine Zarge oder Türmechanik.
        if(into===0){
          passages.push({x:side?p:m,z:side?m:p,y:Y,w,side})
          q=v
          continue
        }
        const outerDoor=!side&&(glazed||p===8.88)
        const jamb=s!==undefined||outerDoor?white:walnut
        if(outerDoor&&s===undefined){
          // Schwelle von Laibung zu Laibung, unter dem geöffneten und dem
          // geschlossenen Türblatt. Die Dielenfugen enden darunter.
          span(u,v,.007,0,white,false,t+.012)
        }
        if(into)span(u,v,.056,top-.028,glazed?white:jamb,false,t+.034)
        if(s!==undefined){
          span(u,v,s,0,c,true)
          model.parent=S;span(u,v,ht,s,pane,true,.022);model.parent=world
          for(let r of [s,top])span(u,v,.058,r-.029,white,false,t+.045)
          span(m-.028,m+.028,ht,s,white,false,.085)
        }
        for(let r of [u,v])span(r-.025,r+.025,top,0,jamb,false,t+.034)
        q=v
      }
      span(q,b)
    }
    let A=(...args)=>wall(false,...args),V=(...args)=>wall(true,...args)
    function slab(a,b,c,d,y,col,h=.18){return B((a+b)/2,y-h/2,(c+d)/2,b-a,h,d-c,col)}
    function rail(a,b,z){
      B((a+b)/2,Y+.95,z,b-a,.055,.05,dark)
      for(let i=0;i<=Math.ceil((b-a)*2);i++)B(a+(b-a)*i/Math.ceil((b-a)*2),Y+.48,z,.04,.96,.04,dark)
      block((a+b)/2,z,b-a,.04)
    }
    // Die Platten, die Treppen und die Navigation benutzen dieselben Ausschnitte.
    function floorPlate(k){
      L=k;Y=levels[k];H=k===2?1.54:levels[k+1]-Y-.18
      const w=k?4.9675:4.9175,c=k?0xb99168:0xbba389
      const {top,bottom,left,right,entry}=stairs
      function section(a,b,z0,z1){
        // Die äußeren 8 cm gehören zur Putzfassade. Nur die tatsächlichen
        // Außenkanten einfassen, nicht die Anschlüsse am Treppenauge.
        const rim=.08
        const x0=a===-w?a+rim:a,x1=b===w?b-rim:b
        const start=z0===-1.52?z0+rim:z0,end=z1===9?z1-rim:z1
        if(a<x0)slab(a,x0,z0,z1,Y,white)
        if(b>x1)slab(x1,b,z0,z1,Y,white)
        if(z0<start&&k===1){
          // Unter dem Erker laufen die Dielen des Wohnzimmers über den Rand.
          slab(x0,-2.66,z0,start,Y,white)
          slab(-2.66,2.66,z0,start,Y-.012,white,.168)
          slab(2.66,x1,z0,start,Y,white)
        }else if(z0<start)slab(x0,x1,z0,start,Y,white)
        if(z1>end)slab(x0,x1,end,z1,Y,white)
        const cellar={left:x0,right:x1,start,split:-.0955,corner:-1.433,turn:2.12,end:3.62}
        if(k===0){
          // Die Beläge ersetzen die obere Schicht, statt auf den Dielen zu flimmern.
          slab(x0,x1,start,end,Y-.012,c,.168)
          slab(x0,cellar.corner,cellar.end,end,Y,c,.012)
          slab(cellar.corner,x1,cellar.turn,end,Y,c,.012)
          cellarFloor(S,Y,cellar)
        }else{
          // Die Stirnflächen der Decke im Treppenauge sind verputzt.
          slab(x0,x1,start,end,Y,c).userData.plasterEdges=true
        }
        for(let i=0;i<42;i++){
          const z=-1.42+i*.25
          if(z<=start||z>=end||(!k&&z<cellar.turn))continue
          const from=!k&&z<cellar.end?cellar.corner:x0
          B((from+x1)/2,Y+.0006,z,x1-from-.004,.0012,.005,0x92755b)
        }
      }
      if(!k)section(-w,w,-1.52,9)
      else if(k===1){
        section(-w,w,-1.52,top)
        section(-w,left,top,bottom)
        section(right,w,top,bottom)
        section(-w,w,bottom,9)
      }else{
        section(-w,w,-1.52,top)
        section(-w,left,top,4.57)
        section(-w,entry,4.57,bottom)
        section(right,w,top,bottom)
        // Durchgehendes Deckenniveau über Schlafzimmer und Gäste-WC.
        section(-w,w,bottom,9)
      }
    }

    // KG: Grundkörper 9,835 m, südlicher Vorbau 7,53 x 2,20 m.
    floorPlate(0)
    slab(-4.9175,2.61,-3.72,-1.52,Y,0xcac1ae)
    A(-3.62,-4.9175,2.61,[[-1.42,1.17,1.32,.71]],.2,white)
    V(-4.8175,-3.72,9,[[.5,1.17,1.45,.71]],.2,white)
    V(2.51,-3.72,-1.52,[[-2.63,1.15,1.24,.91]],.2,white)
    V(4.8175,-1.52,9,[[.22,1.17,1,1.1],[3.77,.75,1.69,.625]],.2,white)
    A(-1.45,-4.85,-.27,[doorAt(-1.28,.92,-1,true)],.14)
    A(-1.45,-.27,4.92,[doorAt(3.72,1.13,-1,false,true)],.14,white)
    const saunaCenter=(-3.52-1.52)/2,saunaWidth=.86
    V(-2.77,-3.6,-1.45,[doorAt(saunaCenter,saunaWidth,1,true,true)],.1,oak)
    V(-.315,-3.6,-1.45,[passageAt(-2.985,.87)],.1)
    buildSauna(tools,Y,H,block,saunaCenter,saunaWidth)
    // Arbeiten 014 und Keller 036 teilen eine offene Fläche mit zwei Zugängen.
    A(2.12,-1.43,4.82,[passageAt(.367,.925)],.14)
    V(-1.433,2.12,8.9,[passageAt(3.01,.92),doorAt(4.76,.92,-1)],.1)
    A(3.62,-4.82,-1.433)
    V(.9675,2.12,8.9,[doorAt(3.16,.90,1,true,false,true),doorAt(8.15,.88,1,true)],.2)
    // Der Keller hat hier eine andere Wandstärke als das EG. Den Versatz
    // bis zur Treppenkante schließen, auch unterhalb der Deckenstirn.
    const stairLining=.9675-.1-stairs.right
    B(stairs.right+stairLining/2,Y+H/2,(stairs.top+stairs.bottom)/2,
      stairLining,H,stairs.bottom-stairs.top,0xe6ded0)
    A(5.575,.9675,4.82,[],.15)
    A(8.9,-4.9175,4.9175,[[-3.175,.75,2,.625],[2.935,.75,2,.625]],.2,white)
    doorSystem.add(furnishFloor(L,Y,tools,block,S))
    buildGym(tools,Y,block)

    // EG: Gartenterrasse auf dem Keller, mit flach polygonalem Glaserker.
    floorPlate(1)
    slab(-4.9675,2.61,-3.72,-1.52,Y-.012,0x716359,.168)
    A(-1.4,-4.9675,-2.66,[doorAt(-3.49,1.17,1,false,true)],.24,white)
    A(-1.4,2.66,4.9675,[[3.48,1.17,.9,1.28]],.24,white)
    const bay=[[-2.66,-1.44],[-1.34,-1.74],[0,-1.85],[1.34,-1.74],[2.66,-1.44]]
    // Ein Dielenraster über beide Teile der Empore. Die Schnittlinie liegt
    // im Fensterprofil, auch dort, wo der Erker schräg verläuft.
    function deckEnd(x){
      for(let j=1;j<bay.length;j++){
        const [a,z0]=bay[j-1],[b,z1]=bay[j]
        if(x>=a&&x<=b)return Math.min(-1.52,mix(z0,z1,(x-a)/(b-a)))
      }
      return -1.52
    }
    const deckColors=[0x79695d,0x716359,0x82736a]
    for(let i=-2;i<=52;i++){
      const axis=-4.67+i*.14,outer=i>=0&&i<42
      const a=Math.max(-4.9675,axis-.068),b=Math.min(2.61,axis+.068)
      const x=(a+b)/2
      const g=box.clone(),p=g.attributes.position
      for(let j=0;j<p.count;j++){
        const edgeX=x+p.getX(j)*(b-a)
        p.setZ(j,p.getZ(j)>0?deckEnd(edgeX):outer?-6.9:-3.72)
      }
      g.computeVertexNormals()
      B(x,Y-.006,0,b-a,.012,1,deckColors[(i+3)%3]).geometry=g
    }
    for(let i=1;i<bay.length;i++){
      const [x0,z0]=bay[i-1],[x1,z1]=bay[i]
      const w=Math.hypot(x1-x0,z1-z0),a=Math.atan2(z0-z1,x1-x0),x=(x0+x1)/2,z=(z0+z1)/2
      // Gleiche Schnittkanten an den Knicken. Rahmen, Putz und Deckenstirn
      // haben getrennte Höhenbereiche und teilen sich keine Sichtfläche.
      function band(lo,hi,front,rear,color,backZ=-1.52){
        const g=box.clone(),p=g.attributes.position
        for(let j=0;j<p.count;j++){
          const face=p.getX(j)<0?z0:z1
          p.setZ(j,p.getZ(j)<0?face-front:rear===null?backZ:face+rear)
        }
        g.computeVertexNormals()
        B(x,Y+(lo+hi)/2,0,x1-x0,hi-lo,1,color).geometry=g
      }
      band(-.012,0,0,null,0xb99168,-1.44)
      band(0,.11,.08,.08,0x696b68)
      band(2.4275,2.5125,.08,.08,0x696b68)
      band(2.5125,H,.086,.08,white)
      band(H,levels[2]-Y,.086,null,white)
      B(x0,Y+1.269,z0,.078,2.318,.145,0x696b68,0,a)
      model.parent=S
      B(x,Y+1.269,z,w,2.318,.023,pane,0,a).castShadow=false
      model.parent=world
      block(x,z,w,.16,a)
    }
    B(0,Y+.0006,-1.67,3.18,.0012,.005,0x92755b)
    B(2.66,Y+1.269,-1.44,.08,2.318,.145,0x696b68)
    V(-4.8475,-1.52,9,[[3.78,1.17,.95,1.2]],.24,white)
    V(4.8475,-1.52,9,[[3.88,1.17,1.16,.96]],.24,white)
    const openings=[[-3.48,1.17,1,1.08],[-1.52,1.16],[-.22,.545,1,1.08],[2.67,1.17,.9,1.28]]
    A(8.88,-4.9675,4.9675,openings,.24,white)
    // Vom Essplatz aus links ein freier Durchgang, rechts eine unverglaste
    // Durchreiche mit Ablage auf derselben Höhe wie die Arbeitsplatte.
    V(-2.247,5.45,8.88,[],.24)
    {
      const left=-4.7275,right=-2.367,opening=-3.405,depth=.145
      const width=opening-left,center=(left+opening)/2
      const counter=.901,lintel=2.19
      B(center,Y+(counter-.046)/2,5.45,width,counter-.046,depth,white)
      B(center,Y+counter-.023,5.45,width,.046,.428,0xe0dacf)
      // Schmaler Pfeiler zwischen Durchreiche und bodentiefem Durchgang.
      B(opening-.06,Y+(counter+lintel)/2,5.45,.12,lintel-counter,depth,white)
      B((left+right)/2,Y+(H+lintel)/2,5.45,right-left,H-lintel,depth,white)
      block(center,5.45,width,.428)
      passages.push({x:(opening+right)/2,z:5.45,y:Y,w:right-opening,side:false})
    }
    B(-3.32,Y+H-.093,1.98,2.82,.186,.17,white)
    B(-1.21,Y+H-.093,2.495,1.77,.186,.17,white,0,-.63)
    A(3.01,-.53,4.85)
    V(2.067,3.01,5.13,[doorAt(3.60,.91,1)])
    A(5.13,.91,4.85,[doorAt(1.55,.91,1,true,false,true)],.16)
    V(.91,4.24,7.52,[],.14)
    V(.86,7.52,8.88,[],.26)
    A(7.53,-.81,.91,[],.14)
    V(-.81,7.53,8.88,[doorAt(8.18,.83,1,true)])
    // Tür zum Kellerabgang am Flur, freier Zugang zur gewendelten DG-Treppe.
    A(4.24,-.80,.91,[doorAt(.34,.95,-1,false,false,true)])
    block(stairs.left-.055,(stairs.top+stairs.turn)/2,.11,stairs.turn-stairs.top)
    furnishFloor(L,Y,tools,block,S)

    floorPlate(2)
    A(-1.4,-4.9675,-1.93,[],.24,white);A(-1.4,1.93,4.9675,[],.24,white)
    // Die Wand endet unter den Ziegeln. Nur den überstehenden oberen Rand
    // beschneiden, nicht die Grundfläche oder den Kollisionskörper.
    function fitEaves(part){
      const side=part.scale.z>.3
      const cut=new T.BoxGeometry(1,1,1,1,1,side?2:1),corners=cut.attributes.position
      for(let i=0;i<corners.count;i++){
        if(side&&corners.getZ(i)===0)corners.setZ(i,.5-.38/part.scale.z)
        if(corners.getZ(i)===.5&&corners.getY(i)>0)corners.setY(i,.5-.26/part.scale.y)
      }
      cut.computeVertexNormals()
      part.geometry=cut
    }
    for(let k of [-1,1]){
      V(k*4.8475,-1.52,9,[[1.27,1.17,.89,1.24],[5.87,1.17,.89,1.24]],.24,white)
      fitEaves(world.children.at(-1))
    }
    A(8.88,-4.9675,4.9675,[],.24,white)
    fitEaves(world.children.at(-1))
    // Zur Loggia reicht die Trennwand bis zum Quergiebel, nicht nur bis
    // zum Kniestock. Die anschließende Gaubenwange beginnt an der Türwand.
    const cheekTop=8.73,loggiaEnd=-.54
    H=cheekTop-Y
    for(const k of [-1,1])V(k*1.93,-1.52,loggiaEnd,[],.15,white)
    H=2.856
    A(-.54,-1.93,1.93,[doorAt(-.74,1.17,1,false,true),doorAt(.74,1.17,1,true,true)],.17)
    rail(-1.93,1.93,-1.49)
    V(0,-.54,2.86)
    A(2.86,-2.085,2.09,[doorAt(-.62,.92,-1,true),doorAt(.62,.92,-1)])
    A(3.72,-4.84,-2.085);A(3.72,2.09,4.84)
    V(-2.085,2.8,4.63)
    A(4.57,-2.085,-.80,[doorAt(-1.43,.93,1,true)])
    V(-.80,4.57,8.89)
    block(-.49,4.57,.64,.04)
    block(.84,5.88,.04,3.28)
    block(.02,7.52,1.64,.04)
    V(2.09,2.8,8.89,[doorAt(4.34,.9,1)])
    furnishFloor(L,Y,tools,block)
    buildStairs(tools,levels)
    // Giebel, Dachschrägen und Loggia
    let r=10.884,mid=3.74,angle=35*pi/180,grade=Math.tan(angle)
    // Die Innenbekleidung folgt auf beiden Seiten exakt dem Dach. Ein
    // Millimeter Versatz verhindert flimmernde Überlagerungen an der Unterseite.
    const liningDepth=.03
    const liningY=r-3.99*grade-(.15-liningDepth)/2/Math.cos(angle)-.001
    function wedge(x,y,z,w,h,d,c,rot=0){
      let g=box.clone(),p=g.attributes.position
      for(let i=0;i<p.count;i++)if(p.getY(i)>0)p.setZ(i,0)
      g.computeVertexNormals();B(x,y+h/2,z,w,h,d,c,0,rot).geometry=g
    }
    for(let k of [-1,1]){
      let a=k*3.1
      if(k<0){
        for(let side of [-1,1])B(side*3.924,r-3.1*grade,mid+a,3.988,.15,6.22/Math.cos(angle),dark,k*angle)
        B(0,r-1.42*grade,mid-1.42,3.86,.15,2.85/Math.cos(angle),dark,-angle)
        for(let i=0;i<77;i++)if(Math.abs(-5.84+i*.153)>1.93)D(-5.84+i*.153,r-3.1*grade+.081,mid+a,.044,6.22/Math.cos(angle),0x38414b,pi/2+k*angle)
      }else{
        const depth=6.22/Math.cos(angle),y=r-3.1*grade,z=mid+a
        B(0,y,z,11.835,.15,depth,tile,angle)
        // Gewölbte Pfannen und überlappende Reihen auf der Straßenseite.
        for(let i=0;i<50;i++)D((i-24.5)*.236,y+.091,z,.055,depth,roll,pi/2+angle)
        for(let j=1;j<21;j++){
          const dz=(j/21-.5)*6.22
          B(0,y-dz*grade+.107,z+dz,11.83,.038,.057,0x293443,angle)
        }
        B(0,6.47,9.87,11.79,.16,.135,0x313941)
        D(0,6.49,10.015,.082,11.91,zinc,0,0,pi/2)
        for(const x of [-4.78,4.78]){
          D(x,4.23,9.105,.056,4.42,zinc)
          D(x,6.405,9.55,.057,.92,zinc,1.44)
          for(let h of [2.41,4.85,6.14])D(x,h,9.105,.069,.042,0x444c51)
        }
      }
      for(let j=0;j<100;j++){
        let z=mid+(j-49.5)*.1052,h=r-Math.abs(z-mid)*grade-7.374
        let lo=[1.27,5.87].some(b=>Math.abs(z-b)<.585)?7.964:7.374
        if(h>lo-7.374)B(k*4.8475,(7.374+h+lo)/2,z,.24,h+7.374-lo,.1053,white)
      }
      // Die Gaube nur bis zur Schnittlinie mit dem Hauptdach führen.
      const dormer=new T.BoxGeometry(1,1,1,12,1,1),dp=dormer.attributes.position
      for(let i=0;i<dp.count;i++)if(dp.getZ(i)>0){
        const y=9.602+(dp.getY(i)*.14-k*dp.getX(i)*2.96)/Math.SQRT2
        dp.setZ(i,Math.min(.5,(mid+(y-r)/grade+.30)/4.26))
      }
      dormer.computeVertexNormals()
      B(k*1.042,9.602,-.22,2.96,.14,4.26,dark,0,0,-k*pi/4).geometry=dormer
      // Gaubenwange nur oberhalb der Dachschräge, kein freihängender Wandrest.
      const cheek=box.clone(),p=cheek.attributes.position,join=.82
      for(let j=0;j<p.count;j++){
        const z=p.getZ(j)<0?loggiaEnd:join
        p.setY(j,p.getY(j)<0?Math.min(cheekTop,r-(mid-z)*grade-.19):cheekTop)
      }
      cheek.computeVertexNormals()
      B(k*1.93,0,(loggiaEnd+join)/2,.15,1,join-loggiaEnd,white).geometry=cheek
      B(k*3.34,liningY,-.25,2.84,liningDepth,2.90,0xeee9df,-angle)
      B(k*.961,8.245,-.642,1.84,.54,.045,glass)
    }
    wedge(0,8.59,-.64,.14,1.94,3.88,glass,pi/2)
    B(0,9.43,-.74,.095,2.06,.1,white)
    B(0,8.58,-.74,3.93,.11,.11,white)
    B(1.68,10.66,3.98,.59,1.14,.55,0x777e84)
    B(1.68,11.26,3.98,.68,.069,.64,tile)
    for(let x of [1.55,1.82])D(x,11.414,3.98,.046,.265,zinc)
    // Dachflächenfenster mit Eindeckrahmen, auf der vorhandenen Dachneigung.
    const roofZ=7.39,roofY=r-(roofZ-mid)*grade
    B(.18,roofY+.205,roofZ,1.13,.12,1.36,0x171e25,angle)
    B(.18,roofY+.272,roofZ+.047,1.014,.055,1.23,zinc,angle)
    B(.18,roofY+.297,roofZ+.065,.923,.035,1.112,0x647e91,angle)
    // Innenbekleidung folgt 35°; das Dach selbst und die Straßenseite bleiben bestehen.
    slab(-4.84,4.84,.85,6.63,8.87,0xede4d7)
    slab(-1.94,1.94,-.55,.85,8.87,0xede4d7)
    for(const z of [.77,6.71])slab(-4.84,4.84,z-.08,z+.08,8.746,0xede4d7,.056)
    B(0,liningY,7.73,9.54,liningDepth,2.90,0xeee9df,angle)
    B(.18,roofY-.179,roofZ,1.13,.052,1.36,white,angle)
    B(.18,roofY-.21,roofZ-.022,.979,.034,1.21,0x7593a1,angle)
    for(let a of [-1,1])for(let i=0;i<4;i++)B(a*(.45+i*.41),Y+.477,-1.49,.018,.92,.02,iron)
    for(let i=0;i<5;i++)B(-4.3+i*1.34,2.75,-3.69,.13,.16,.13,beam)

    // Durchfahrbarer Carport: Wandpfette am Haus, freie Stützen auf dem Randstein.
    {
      const start=2.84,end=9.36,width=3.19,drop=.91
      const center=4.94+width/2,z=(start+end)/2,length=end-start
      const slope=-Math.atan2(drop,width),span=Math.hypot(width,drop)
      B(center,5.25,z,span,.128,length,tile,0,0,slope)
      for(let j=0;j<29;j++)D(center,5.329,start+.109+j*.225,.04,span,roll,0,0,pi/2+slope)
      B(5.045,5.51,z,.155,.245,length-.06,plaster)
      B(7.965,4.657,z,.17,.237,length-.12,plaster)
      for(let i=0;i<=8;i++)B(center,5.117,start+.09+i*(length-.18)/8,span,.173,.11,plaster,0,0,slope)
      for(const postZ of [3.09,5.96,9.03]){
        const base=driveway(postZ)+.35-(postZ-.91)*.234/9.09
        B(7.99,(base+4.57)/2,postZ,.139,4.57-base,.139,plaster)
        B(7.99,base+.075,postZ,.155,.153,.155,zinc)
        for(const sign of [-1,1])if(postZ+sign*.69>start&&postZ+sign*.69<end)
          B(7.99,4.29,postZ+sign*.29,.095,.815,.103,plaster,sign*pi/4)
      }
      // Stirnblende schließt nur das Dreieck unter dem Pultdach.
      const fascia=box.clone(),p=fascia.attributes.position
      for(let j=0;j<p.count;j++)if(p.getY(j)>0)p.setY(j,.5-(p.getX(j)+.5)*drop/1.055)
      fascia.computeVertexNormals()
      B(center,5.071,end-.099,width,1.055,.128,plaster).geometry=fascia
      D(8.149,4.742,z,.065,length+.09,zinc,pi/2)
      D(8.088,3.404,9.032,.048,2.68,zinc)
    }

    // Außenputz vor den sichtbaren Deckenkanten, Sockel und Eingangsvordach.
    // Dünne Putzschale vor den Deckenstirnen. Die vier Aussparungen bleiben
    // deckungsgleich mit den vorhandenen Fenster- und Türöffnungen im EG.
    function renderPanel(a,b,low,high){
      B((a+b)/2,(low+high)/2,9.02,b-a,high-low,.039,plaster)
    }
    let startX=-4.9675
    for(const [x,w,sill=0,h=2.16] of openings){
      renderPanel(startX,x-w/2,2.20,5.75)
      renderPanel(x-w/2,x+w/2,2.20,levels[1]+sill)
      renderPanel(x-w/2,x+w/2,levels[1]+sill+h,5.75)
      startX=x+w/2
    }
    renderPanel(startX,4.9675,2.20,5.75)
    renderPanel(-4.9675,4.9675,5.758,7.074)
    B(0,2.115,9.032,9.92,.201,.068,0xa6a7a5)
    leanRoof(-5.1,-.46,8.99,10.38,5.975,5.516)
    B(-2.78,5.41,10.225,4.56,.14,.12,plaster)
    for(const x of [-4.77,-.58])B(x,5.578,9.659,.113,.139,1.37,plaster,.319)
    D(-.545,3.744,10.365,.054,3.463,zinc)
    B(-.545,2.117,10.365,.142,.205,.142,0x535b60)
    B(-2.49,4.052,9.092,.378,.359,.163,0x545e68)
    B(-2.49,4.155,9.185,.343,.043,.039,0x333b43)
    B(-2.49,4.061,9.178,.12,.034,.014,0xbcc4c6)
    // Die vorhandenen Öffnungen erhalten außen Laibungen, Sohlbänke und Glas.
    for(const [x,w,sill,h] of openings){
      if(!sill)continue
      const y=levels[1]+sill+h/2
      for(const k of [-1,1]){
        B(x+k*(w/2-.021),y,9.016,.076,h+.096,.104,plaster)
        B(x,y+k*(h/2-.022),9.018,w,.073,.105,plaster)
        B(x+k*(w/2-.066),y,8.985,.022,h-.09,.038,zinc)
      }
      B(x,y-h/2-.054,9.091,w+.183,.063,.272,0x959b9e,.094)
      B(x,y+h/2+.073,9.067,w+.126,.091,.157,0xd5d9dc)
      // Nur von außen sichtbare Spiegelung; der Blick aus dem Zimmer bleibt frei.
      model.parent=S
      const coat=new T.MeshStandardMaterial({color:x<0?0x233541:0x51616a,roughness:.24,transparent:true,opacity:.8,depthWrite:false})
      const reflection=obj(new T.PlaneGeometry(w-.104,h-.108),x,y,8.963,1,1,1,coat)
      reflection.castShadow=false
      model.parent=world
    }
    for(let i=0;i<4;i++)stoneStep(-1.52,10.01-.29*i,1.92,.31,driveway(10)+(i+1)*(levels[1]-driveway(10))/4)
    {
      const x=-1.52,z=8.89,h=2.955
      let door=group(x-.565,h,z);world.remove(door);S.add(door);model.parent=door
      frontDoor=door
      B(.556,1.08,0,1.11,2.16,.054,plaster)
      const fan=box.clone(),points=fan.attributes.position
      for(let i=0;i<points.count;i++)if(points.getY(i)<0)points.setX(i,points.getX(i)*.18)
      fan.computeVertexNormals()
      for(const face of [-1,1]){
        B(.56,1.09,face*.034,.084,1.32,.014,0x2d3e48)
        B(.56,1.844,face*.034,.465,.19,.014,0x2d3e48).geometry=fan
        B(.991,1.097,face*.04,.052,.291,.037,0x454947)
        B(.56,.065,face*.037,1.04,.086,.016,iron)
        B(.955,1.08,face*.06,.15,.035,.065,iron)
      }
      for(let a of [.035,1.08])B(a,1.08,0,.065,2.16,.065,white)
      for(let a of [.04,2.12])B(.56,a,0,1.12,.08,.065,white)
      model.parent=world
    }
    B(0,1.005,9.49,9.94,2.02,1.02,0x918c84)
    for(let x of [-2.108,-.932])B(x,4.035,9.014,.078,2.174,.092,plaster)
    B(-1.52,5.148,9.018,1.282,.096,.105,plaster)
    // Grenzverlauf vom Garten zur Straße
    for(let k of [-1,1]){
      let a=k*8.875,b=k*8.45,c=k*8.025
      for(let [x1,z1,x2,z2] of [[a,-16,b,-1.52],[b,-1.52,c,16.35]]){
        let len=Math.hypot(x2-x1,z2-z1)
        for(let i=0;i<len;i++){
          let f=(i+.5)/len,z=z1+(z2-z1)*f,x=x1+(x2-x1)*f
          // Nur die Einfahrt einfassen. Der Rasen endet direkt am Steinkorb.
          if(z>4.5)B(x,driveway(z),z,.095,.075,1,0x898982,0,Math.atan2(x2-x1,z2-z1))
        }
      }
    }
    for(const k of [1,2])for(const [x,z] of [[-3,1],[2.62,1.4],[.23,3.67],[-3.4,6.44],[2.5,6.3]]){
      const h=levels[k],ceiling=k===1?levels[2]-.18:8.69
      const light=new T.PointLight(0xffe6c6,1.78,4.95,1.45)
      light.position.set(x,h+2.06,z);S.add(light)
      D(x,ceiling-.029,z,.19,.059,white)
    }
  }

  for(let i=0;i<12;i++){
    const X=edge+(i+.5)*run,H=levels[1]-(i+1)*rise
    B(X,H-.047,-4.62,run+.009,.094,1.23,0xcac4b7)
    for(const Z of [-5.19,-4.05]){
      B(X,H-.108,Z,.145,.05,.106,dark)
    }
  }
  for(const Z of [-5.19,-4.05]){
    const slope=-Math.atan2(rise,run),length=Math.hypot(run*12,rise*12)
    B(edge+6*run,1.31,Z,length,.19,.115,beam,0,0,slope)
    B(3.86,.14,Z,.28,.15,.23,0x656361)
    B(1.115,2.609,Z,.09,.28,.17,dark)
  }

  // Garten und Terrassen
  // Durchgehendes Unterbett bis zur schräg verlaufenden Gartenmauer.
  B(-.75,-.055,-7,15.5,.23,4,0x676863)
  function shiftGarden(begin){for(let o of world.children.slice(begin))o.position.z-=2.5}
  for(let j=0;j<5;j++)for(let i=-13;i<14;i++)B(i*.5+.25,.04,-5.25-j*.5,.493,.05,.493,0x575659)
  for(let i=-6;i<=7;i++)B(i,.064,-6.25,.072,.005,2.5,0xa39e97)
  for(let j=1;j<=2;j++)B(.5,.0645,-5-j,13,.005,.071,0xa39e97)
  let gardenBegin=world.children.length
  function extraDepth(X){return Math.max(0,Math.min(1.5,(X+2.35)*.25))}
  for(let [a,b] of [[-8.7,-2.35],[-2.35,3.65],[3.65,8.7]]){
    let g=box.clone(),p=g.attributes.position
    for(let i=0;i<p.count;i++)if(p.getZ(i)>0)p.setZ(i,.5-extraDepth(p.getX(i)>0?b:a)/12)
    B((a+b)/2,.205,-11,b-a,.68,12,0x80a955).geometry=g
  }
  for(let i=-5;i<14;i++)for(let j=0;j<3;j++)B(.25+i*.5,.04,-5.25-j*.5,.493,.05,.493,0x565459)
  for(let i=-2;i<=7;i++)B(i,.064,-5.75,.072,.005,1.5,0xa39e97)
  for(let i=-6;i<=-5;i++)B(2.5,.0645,i,9,.005,.071,0xa39e97)
  B(0,-.5,-12,85,.86,39,0x749752)
  // Gelände unter der gebogenen Stützmauer bis an das Pflaster führen.
  B(-13.95,.205,-11.25,10.5,.68,12.5,0x80a955)
  B(-9.85,.002,-1.25,2.7,.106,7.5,0x676863)
  B(7.75,.04,-2.5,1.5,.05,5,0x797977)
  function paving(x,z,n,m){
    for(let i=0;i<n;i++)for(let j=0;j<m;j++)B(x+.25+i*.5,.544,z-.25-j*.5,.492,.022,.492,[0xa29e96,0x99978f,0xaaa79f][(i+j*2)%3])
  }
  paving(3.75,-6.5,2,3);paving(3.75,-8,4,10)
  for(let [X,W] of [[4.25,1.2]])for(let i=1;i<=2;i++){
    let H=.065+i*.16
    if(i===2)B(X,.455,-6.495,W,.18,.018,0x777470)
    B(X,(H-.046)/2,-5.7-i*.32,W,H-.046,.32,0x736f6a)
    B(X,H-.023,-5.68-i*.32,W,.046,.36,0xbab5a9)
  }
  for(const [a,b] of [[-8.7,-2.35],[-2.35,3.65],[4.85,7.25]]){
    const mid=(a+b)/2,stones=[]
    // Die bisherige Steinverteilung liefert auch das Muster für die Rückseite.
    // Die Anzahl der Zufallswerte bleibt für die Bepflanzung dahinter gleich.
    for(let i=a+.06;i<Math.min(b,7.15);i+=.12)for(let j=0;j<4;j++)
      stones.push([[0x868179,0xb3ada1,0x777779,0x96948e][Math.floor(rand()*4)],rand(),rand()])
    const slope=(extraDepth(b)-extraDepth(a))/(b-a)
    stoneBasket(mid,-4.855-extraDepth(mid),b-a,.29,.545,.055,slope,stones)
  }
  // Gabionen bis in die Rundung ziehen, statt den Rasen seitlich auskragen zu lassen.
  stoneBasket(-9.93,-4.855,2.46,.29,.545)
  for(let i=0;i<5200;i++){
    const x=rand()*17-8.5,z=-5-rand()*11.8
    if(z> -5-extraDepth(x)||x>3.75&&x<4.75&&z>-10||x>3.75&&x<5.75&&z< -8&&z>-16)continue
    const height=.025+rand()*.05,color=rand()<.5?0x648f43:0xa1ba66,rx=rand()
    if(x>=shedBounds.front&&x<=shedBounds.back&&z-2.5>=shedBounds.left&&z-2.5<=shedBounds.right)continue
    B(x,.546,z,.014,height,.013,color,rx)
  }
  let startGarden=world.children.length
  function tree(x,y,z,h,clearance=0){
    D(x,y+h*.32+clearance/2,z,h*.045,h*.65+clearance,0x604535)
    for(let i=0;i<9;i++)O(x+(rand()-.5)*h*.48,y+h*(.6+rand()*.38)+clearance,z+(rand()-.5)*h*.45,h*.25,h*.28,h*.25,[0x436e39,0x577f37,0x335d38,0x73954a][i%4],rand(),rand())
  }
  B(0,.77,-13.5,17.75,1.1,.12,0x364941)
  for(let i=0;i<270;i++){let x=rand()*17-8.5;O(x,.53+rand()*(.65+.25*Math.sin(x)), (x>4.9?-13.86:-13.35)+rand()*.42,.23+rand()*.29,.44,.38,[0x386436,0x558536,0x658e42][i%3],rand())}
  for(let i=0;i<32;i++)tree(rand()*49-24,-1,-18-rand()*11,3+rand()*4)
  for(let i=0;i<6;i++)if(i<2)tree(7.58,.3,-5.25-i*2.85,2.3+rand()*1.25,1.16)
  tree(-12,.3,-13,5)

  for(let i=0;i<160;i++){let x=rand()*155-77,z=-38-rand()*65,y=(-z-38)*.17+Math.sin(x*.11)*2;B(x,y-6,z,5,13+rand()*3,4,i%3?white:0xd9be91);B(x,y+3,z,5.5,1.15,4.5,dark);for(let j=-1;j<2;j++)B(x+j*1.4,y+1,z+2.03,.68,.95,.1,glass)}
  for(let i=0;i<14;i++)O(i*16-105,-10,-113,36,23+rand()*5,24,0x567853)
  for(let i=0;i<40;i++)O(rand()*180-90,26+rand()*14,-88+rand()*30,5+rand()*9,2+rand()*3,6,0xfafafa)
  tree(7.86,.3,-2.51,2.88);tree(6.53,.3,-6.66,3.6,.88)
  world.children.slice(startGarden).forEach(o=>o.position.y+=.25)
  shiftGarden(gardenBegin)
  function gardenBlock(x,z,w,d,yaw=0){
    walls[0].push([x,z,w/2,d/2,Math.cos(yaw),Math.sin(yaw)])
  }
  doorSystem.add(buildShed(S,tools,gardenBlock))
  for(let X of [-3.04,-4.13]){
    let chair=group(X,0,-4.5);chair.rotation.y=X>0?-2.86:2.81;model.parent=chair
    for(let k of [-1,1]){
      B(.33*k,.73,0,.066,.059,.76,wood)
      for(let j of [-1,1])B(.33*k,.39,.2*j,.059,.74,.065,wood,j*.24)}
    B(0,.53,0,.64,.12,.65,0x9b4433)
    B(0,1.02,-.35,.65,1.08,.12,0x983f30,-.18)
    for(let i=-2;i<=2;i++)B(i*.127,1.032,-.288,.012,1.08,.006,0xd9946b,-.18)
    for(let i=-3;i<=3;i++)B(0,1.032+i*.15,-.282-i*.0273,.65,.012,.008,0xde9267,-.18)
    model.parent=world;chair.updateMatrixWorld();for(let part of [...chair.children])world.attach(part);world.remove(chair)
  }
  let tableBegin=world.children.length
  B(0,.84,-1.23,1.77,.11,1.1,wood);for(let k of [-1,1])D(.88*k,.84,-1.23,.55,.11,wood)
  for(let i=0;i<12;i++)B(0,.9,-.73-i*.09,1.76+2*Math.sqrt(.31-(.5-i*.09)**2),.025,.085,0xac693b)
  for(let x of [-.84,.84])for(let z of [-1.62,-.83])B(x,.45,z,.1,.8,.1,wood)
  for(let i=0;i<11;i++){
    const a=rand()*2.2-1.1,b=-.9-rand()*.72
    if(a<.68||b> -1.25)beer(a,.92,b,i%2?0x175031:0x52200f)
  }
  for(let i=0;i<4;i++)D(-1+i*.54,1.01,-1.67,.065,.18,0xed5235)
  for(let i=0;i<9;i++)beer(-1.15+.28*i,.92,-.765,i%3?0x17402b:0x462319)
  world.children.slice(tableBegin).forEach(o=>{o.position.z-=3.66;o.position.x-=1.01})
  B(-3,.875,-8.5,.74,.66,.49,0x1e6442);for(let i=0;i<6;i++)beer(-3.23+i%3*.22,1.09,-8.5+Math.floor(i/3)*.2,0x582512)

  // Gelände, Palisaden, Gartenflügel und Terrasse teilen den Versatz des Anbaus.
  const neighborStart=world.children.length
  const cornerX=-11.24,cornerZ=-5.6,radius=2.24
  const bank=new T.Shape()
  bank.moveTo(-19,-5.27)
  bank.lineTo(-9,-5.27)
  bank.lineTo(-9,-cornerZ)
  bank.absarc(cornerX,-cornerZ,radius,0,pi/2,false)
  bank.lineTo(-19,-cornerZ+radius)
  bank.closePath()
  const soil=new T.ExtrudeGeometry(bank,{depth:2.61,bevelEnabled:false,curveSegments:18})
  obj(soil,0,-.25,0,1,1,1,0x69934b,-pi/2)
  for(let n=0;n<6;n++)tree(-18,.54,-9-n*1.6,4+n%3)

  // Die Steine folgen derselben Viertelkreislinie wie der Erdkörper und
  // reichen vom Fundament bis unter die Abdeckung – auch vor dem tieferen Hof.
  const frontZ=cornerZ-radius
  const stones=[0x636769,0x575e61,0x707476,0x60676a]
  function column(x,z,i){
    for(let j=0;j<9;j++){
      const y=2.36-(j+.5)*.266
      D(x,y,z,.26,.267,stones[(i*3+j*5)%4])
    }
    D(x,2.38,z,.263,.049,0x7d8181)
  }
  for(let i=0;i<22;i++)column(-9,cornerZ+i*.50,i)
  for(let i=1;i<=8;i++){
    const a=pi*i/16
    column(cornerX+radius*Math.cos(a),cornerZ-radius*Math.sin(a),22+i)
  }
  for(let i=1;i<=16;i++)column(cornerX-i*.48,frontZ,30+i)
  for(let i=0;i<24;i++){
    const a=Math.max(i-16,0)*pi/14
    const x=cornerX+radius*Math.cos(a),z=2-Math.min(i,16)*.475-radius*Math.sin(a)
    for(let k=0;k<5;k++)O(x+rand()*.42-.16,2.4+rand()*.2,z+rand()*.38-.2,.26,.18,.25,k===0&&i>12&&i<21?0xffcd28:0x52722b,rand())
  }
  B(-14,4.56,.55,8,4.4,8.3,0xa3583f)
  for(let j=0;j<44;j++)B(-9.988,2.42+j*.1,.55,.03,.008,8.3,0xcb9276)
  for(let j=0;j<25;j++)B(-14,6.76+j*.122,.55,8,.13,8.3-j*.33,0xac634d)
  for(let k of [-1,1]){
    B(-14,8.26,.55+k*2.18,8.9,.21,5.48,dark,k*.612)
    B(-9.92,8.21,.55+k*2.18,.16,.19,5.5,white,k*.612)
    B(-13+k*1.43,6.65,-4.41,.2,2.64,.2,white)
    B(-13+k*.93,7.53,-3.93,2.45,.17,2.5,dark,0,0,-k*.68)
    B(-13+k*.93,7.48,-5.17,2.45,.16,.15,white,0,0,-k*.68)
  }
  B(-9.94,7.42,.55,.1,1.56,1.78,white);B(-9.87,7.42,.55,.05,1.38,1.57,0xd1cdc3)
  B(-13,4.39,-3.94,3.54,4.1,.81,white)
  for(let j=0;j<4;j++)B(-14.18+j*.79,3.7,-4.38,.63,2.28,.08,glass)
  B(-13,5.08,-4.36,3.62,.35,1.49,white)
  B(-13,5.67,-5.05,3.38,.9,.08,0xcbdbdb)
  B(-13,6.13,-5.05,3.5,.05,.1,dark)
  for(let j=0;j<15;j++)B(-13,6.31+j*.13,-3.98,3.44-j*.225,.135,.82,white)
  for(let j=0;j<4;j++)tree(-9.7,2.35,-1-j,1.25)
  // Curving upper patio and planting on the raised plot
  for(let n=0;n<16;n++){
    let Z=-4.5-n*.19,W=3.35+Math.sqrt(9.2-(n*.19)**2)
    for(let m=0;m<10;m++)B(-13.47+W*((m+.5)/10-.5),2.382,Z,W*.099,.044,.186,(n+m)%3?0xc7b8a4:0xd9cebd)
  }
  for(let n=0;n<2;n++){
    let X=-14.45+n*1.85
    B(X,2.77,-5.92,.76,.14,1.48,0xb7b6ac)
    B(X,3.04,-5.25,.78,.12,.97,0xe1dfd0,-.8)
    for(let k of [-1,1])B(X+k*.317,2.582,-5.95,.05,.38,1.18,dark)
  }
  for(let n=0;n<24;n++)O(-15.8+n*.26,2.48,-7.38+.17*Math.sin(n*.3),.31,.24,.31,n%3?0x58712e:0x7f913b)
  for(let obj of world.children.slice(neighborStart)){obj.position.x+=plotX;obj.position.z+=plotZ}
  for(let j=0;j<12;j++)for(let k=0;k<7;k++)B(8.42, .69+k*.322,-12.1-j*.405,.25,.317,.399,(k+j)%2?0xaaaba7:0xb4b5b1)
  B(8.42,1.54,-14.5,.18,2.44,5.16,0x727978);B(8.42,2.8,-14.5,.33,.09,5.16,dark)
  let gardenSeats=world.children.length
  D(-6.01,4,-10.19,.23,7,0x544235)
  for(let i=0;i<14;i++){
    let r=2.15-i*.135
    for(let j=0;j<10;j++){let a=j*.628+i;O(-6.01+Math.cos(a)*r*.58,3.07+i*.43,-10.19+Math.sin(a)*r*.58,r*.61,.64,r*.54,[0x24432e,0x345634,0x284932][(i+j)%3],.22,a)}
  }
  B(-7.25,.564,-6.8,.74,.042,.65,dark)
  for(let j=0;j<8;j++)B(-7.25,.62+j*.088,-6.8,.78-j*.018,.073,.68,0x454947)
  B(-7.25,1.32,-6.8,.78,.08,.72,dark)
  shiftGarden(gardenSeats)
  buildGardenChairs(tools,gardenBlock)

  // Statische Geometrie zusammenfassen, danach bewegliche Türen und Details ergänzen.
  // Batch the static garden into spatially grouped vertex buffers
  // Tileable multiscale noise for plaster, grain, stone, grass and foliage.
  const grain=(()=>{
    const size=512,data=new Uint8Array(size*size*4)
    for(let channel=0;channel<4;channel++){
      let vals=new Float32Array(size*size)
      for(let f of [4,16,64,256,512]){
        let samples=Float32Array.from({length:f*f},()=>rand()-.5)
        let weight=(channel===0?[.14,.22,.33,.32,.61]:channel===1?[.38,.43,.42,.31,.4]:channel===2?[.05,.14,.2,.29,.95]:[.6,.41,.26,.23,.18])[Math.log2(f)/2-1|0]
        if(f===512)weight=channel===2?1:.53
        for(let z=0;z<size;z++)for(let x=0;x<size;x++){
          let u=x*f/size,v=z*f/size,i=u|0,j=v|0,a=u-i,b=v-j,n=(i+1)%f,m=(j+1)%f
          vals[z*size+x]+=weight*((samples[j*f+i]*(1-a)+samples[j*f+n]*a)*(1-b)+(samples[m*f+i]*(1-a)+samples[m*f+n]*a)*b)
        }
      }
      for(let i=0;i<vals.length;i++)data[4*i+channel]=Math.min(255,Math.max(0,128+221*vals[i]))
    }
    let map=new T.DataTexture(data,size,size);map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true
    map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipMapLinearFilter;map.anisotropy=4;map.needsUpdate=true
    return map
  })()
  function surfaceType(a){
    const c=a.material.color.getHex()
    if([0x80a955,0x74974d,0x69934b,0x749752].includes(c))return 1
    if([0x575659,0x565459,0x676863,0x595959,0xa29e96,0x99978f,0xaaa79f].includes(c))return 2
    if([wood,0xac693b,0x773d31,0x814636,0x985547,0x79695d,0x716359,0x82736a,beam,
      0xb97946,0xb27443,0xbb7f4e,0xb67948,0xb17444,0xe1b57f,0xe8c08f,0xe4b985,0xdeb27b,0x905731,0xd5a471].includes(c))return 3
    if([glass,0x485a64,0x263e48,0x38525d,0x354854].includes(c))return c===0x263e48||c===0x38525d?4:Math.sin(a.position.x*24+a.position.y*6)<-.17?5:4
    if([0x9b523d,0x9f5646,0xa3583f,0xac634d,0xdedacc].includes(c))return 6
    if(c===0x263645)return 7
    if(a.material.color.g>a.material.color.r*1.14&&a.material.color.g>a.material.color.b*1.19)return 8
    if([0x5c3025,0x482f2b,0x22262b,0xe2e4de,0x484c4e,0x292c33,0x223e75,0xc3e6e2,0xb32e20,0x929eab].includes(c))return 9
    return 0
  }
  const surface=new T.MeshStandardMaterial({vertexColors:true,roughness:.88})
  surface.onBeforeCompile=s=>{
    s.uniforms.grainMap={value:grain};s.uniforms.afterDark=dusk
    s.vertexShader='attribute float kind;varying float typeId;varying vec2 tileUV;varying vec3 site;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n typeId=kind;tileUV=uv;site=position;')
    s.fragmentShader=`varying float typeId;varying vec2 tileUV;varying vec3 site;uniform sampler2D grainMap;uniform float afterDark;
    `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float K=typeId;vec2 p=tileUV;
    vec4 detail=texture2D(grainMap,p*.61)-.5;
    vec4 large=texture2D(grainMap,p*.115)-.5;
    float value=1.+detail.b*.116+large.r*.046;
    if(K>.5&&K<1.5){
      value=.91+detail.g*.42+large.g*.35+detail.b*.49+.024*sin(p.x*3.1);
      diffuseColor.rgb*=vec3(1.+.21*large.a,1.,.87);
    }else if(K>1.5&&K<2.5){
      value=.96+detail.b*.54+large.r*.28+.32*smoothstep(.33,.48,detail.b);
      value*=.94+.08*fract(sin(dot(floor(p*2.),vec2(4.09,2.7)))*2089.3);
    }else if(K>2.5&&K<3.5){
      vec2 woodUV=abs(site.y-2.8)<.1?p.yx:p;
      float knot=texture2D(grainMap,woodUV*vec2(.31,3.)+large.a*.083).g;
      float grainPhase=woodUV.y*384.+knot*23.;
      float visibleGrain=1.-smoothstep(1.3,3.14,fwidth(grainPhase));
      value=.95+.41*(knot-.5)+.055*visibleGrain*sin(grainPhase)+detail.b*.15;
    }else if(K>3.5&&K<5.5){
      value=.83+.17*sin(p.x*3.+.15)+.09*large.a;
      diffuseColor.rgb+=vec3(.035,.058,.078)*(1.-afterDark);
    }else if(K>5.5&&K<6.5){
      vec2 bricks=p*vec2(4.,9.26);bricks.x+=.5*mod(floor(bricks.y),2.);
      vec2 joints=abs(fract(bricks)-.5);vec2 aa=min(vec2(.26),fwidth(bricks)*.55);
      vec2 seam=smoothstep(vec2(.483,.462)-aa,vec2(.484,.463)+aa,joints);
      value=.87+.25*fract(sin(dot(floor(bricks),vec2(7.11,18.43)))*467.3)+detail.r*.29;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.36,.33),max(seam.x,seam.y)*.5);
    }else if(K>7.5&&K<8.5)value=.99+detail.g*.44+large.r*.22;
    diffuseColor.rgb*=value;
    if(site.z<-.5&&site.z> -9.&&site.y<.3)diffuseColor.rgb*=.79+.21*smoothstep(0.,.56,abs(site.z+3.74));
    `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    if((K>3.5&&K<5.5)||K>8.5||(K>6.5&&K<7.5))roughnessFactor=.28;
    `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    if(K>3.5&&K<4.5)totalEmissiveRadiance+=vec3(.67,.338,.095)*afterDark*(.75+.17*cos(p.x*18.));
    if((K>3.5&&K<5.5)||(K>6.5&&K<7.5)){
      vec3 refl=reflect(-normalize(vViewPosition),normal);
      totalEmissiveRadiance+=(.04+.14*max(0.,refl.y))*vec3(.52,.75,.93)*(1.-.86*afterDark);
    }
    `)
  }

  trimSharedFaces(world.children,box)
  const plasterEdge=new T.Color(0xe6ded0)
  let batches={}
  world.children.forEach(a=>{let key=Math.floor(a.position.z/20)+'_'+Math.floor(a.position.x/20);(batches[key]??=[]).push(a)})
  for(let list of Object.values(batches)){
    let pos=[],norm=[],col=[],idx=[],UV=[],types=[],v=new T.Vector3()
    for(let a of list){a.updateMatrix();let g=a.geometry,A=g.attributes,k=pos.length/3,m=new T.Matrix3().getNormalMatrix(a.matrix)
      const type=surfaceType(a)
      for(let i=0;i<A.position.count;i++){
        pos.push(...v.fromBufferAttribute(A.position,i).applyMatrix4(a.matrix).toArray())
        norm.push(...v.fromBufferAttribute(A.normal,i).applyNormalMatrix(m).toArray())
        const color=a.userData.plasterEdges&&Math.abs(v.y)<.5?plasterEdge:a.material.color
        col.push(color.r,color.g,color.b);types.push(type)
        const j=pos.length-3,dx=Math.abs(norm[j]),dy=Math.abs(norm[j+1]),dz=Math.abs(norm[j+2])
        UV.push(dx>dy&&dx>dz?pos[j+2]:pos[j],dy>=dx&&dy>=dz?pos[j+2]:pos[j+1])
        if(!g.index)idx.push(k+i)}
      if(g.index)for(let i of g.index.array)idx.push(k+i)}
    let g=new T.BufferGeometry();for(let [n,b] of Object.entries({position:pos,normal:norm,color:col}))g.setAttribute(n,new T.Float32BufferAttribute(b,3));g.setIndex(idx);g.setAttribute('uv',new T.Float32BufferAttribute(UV,2));g.setAttribute('kind',new T.Float32BufferAttribute(types,1));let mesh=new T.Mesh(g,surface);mesh.castShadow=mesh.receiveShadow=true;S.add(mesh)
  }
  world.clear();model.parent=S
  const clearPane=new T.MeshStandardMaterial({color:0x9ecacb,transparent:true,opacity:.32,roughness:.13,depthWrite:false})
  doorSystem.add({name:'Haustür',x:-1.52,y:levels[1],z:8.89,span:1.115,pivot:frontDoor,
    px:frontDoor.position.x,pz:frontDoor.position.z,angle:1.48})
  for(const {x,z,w,side,into,reverse,glazed,flat,y} of doors){
    const sign=reverse?-1:1,span=w-.046
    const base=side?-pi/2:0
    const pivot=group(x-(side?0:sign*span/2),y,z-(side?sign*span/2:0))
    model.parent=pivot
    const mid=sign*span/2,trim=glazed?white:0x916341
    const gardenDoor=y===levels[0]&&x===3.72
    if(gardenDoor){
      // Weißes Blatt mit echtem quadratischen Lichtausschnitt.
      const size=.62,center=1.576,lo=center-size/2,hi=center+size/2
      B(mid,(lo+.008)/2,0,span,lo-.008,.048,white)
      B(mid,(hi+2.148)/2,0,span,2.148-hi,.048,white)
      for(const s of [-1,1]){
        B(mid+s*(span+size)/4,center,0,(span-size)/2,size,.048,white)
        B(mid+s*size/2,center,0,.033,size+.034,.064,0xd1d4d1)
        B(mid,center+s*size/2,0,size-.033,.033,.064,0xd1d4d1)
      }
      B(mid,center,0,size-.03,size-.03,.016,clearPane).castShadow=false
    }else B(mid,1.078,0,span,2.14,.043,glazed?clearPane:0xb78a60).castShadow=!glazed
    for(const dx of [.035,span-.035])B(sign*dx,1.078,0,.068,2.14,.055,trim)
    for(const h of [.075,2.102])B(mid,h,0,span,.097,.055,trim)
    for(const face of [-1,1]){
      B(sign*(span-.089),1.031,face*.039,.043,.15,.046,0x44484a)
      B(sign*(span-.142),1.06,face*.079,.161,.026,.034,0xb4b6b7)
    }
    model.parent=S
    pivot.rotation.y=base
    // An engen Stellen öffnet das Blatt ganz bis zur Wand. Für den Anschlag
    // und seine Kollision gilt dieselbe Transformationsmatrix.
    const angle=(side?1:-1)*sign*into*(flat?pi:pi/2)
    const offset=flat?into*.167:0
    const px=pivot.position.x,pz=pivot.position.z
    doorSystem.add({x,y,z,pivot,base,px,pz,side,offset,flat,span,angle,sign,
      name:gardenDoor?'Kellertür':y===levels[0]&&x===-2.77?'Saunatür':'Tür'})
  }
  const updateDoors=doorSystem.update
  {
    let bulb=new T.MeshBasicMaterial({color:0xffe6b7})
    for(let [a,b,c] of [[2,-1.92,0xffddb5],[-1.78,-1.97,0xffdbac],[-3.83,-1.72,0xffaa55],[2.86,1.71,0xffce91],[-2.49,2.14,0xffce91],[-1.2,6.42,0xffd5a5],[2.85,6.22,0xffdcaa],[-3.83,5.51,0xffc887]]){
      const l=new T.PointLight(c,b<0?1.03:1.55,3.53,1.45);l.position.set(a,2.14,b);S.add(l)
      for(const k of [-1,1]){
        D(a+k*.55,levels[1]-.207,b,.091,.054,0x694e37)
        D(a+k*.55,levels[1]-.24,b,.068,.018,bulb)
      }
    }
  }

  // Grillplatz
  const station=group(3.04,lawn,-11.06);station.rotation.y=-pi/2
  model.parent=station
  const steel=new T.MeshStandardMaterial({color:0xb3ada2,metalness:.34,roughness:.43})
  D(0,.034,0,.305,.068,steel);D(0,.086,0,.218,.048,steel)
  B(0,.46,0,.19,.76,.17,0x535756)
  B(0,.814,0,.64,.135,.43,0x252328)
  B(0,.89,0,.69,.038,.47,steel)
  B(0,.92,0,.65,.035,.43,0x352926)
  for(let i=0;i<28;i++)O(rand()*.57-.28,.939,rand()*.36-.18,.043,.027,.039,i%4?0x44332f:0xe75d18)
  for(let i=-9;i<=9;i++)D(i*.034,.973,0,.005,.435,steel,pi/2)
  for(let i=-1;i<2;i++)D(i*.136,1.005,0,.032,.24,0xad5729,pi/2)
  B(0,1.086,.237,.7,.353,.028,steel,.14)
  for(let k of [-1,1]){B(k*.34,1.067,.19,.028,.32,.115,steel,.14);B(k*.122,1.304,.263,.035,.117,.03,steel)}
  B(0,1.36,.263,.275,.032,.033,steel)

  // Wird nach dem Grillmeister aufgebaut, damit die Szenenreihenfolge erhalten bleibt.
  function createPartyLight(){
    model.parent=group(.79,.07,-4.12);model.parent.rotation.y=.17
    const light=new T.MeshBasicMaterial({color:0x00ddff})
    function rounded(w,h,d,r,c,z){
      let shape=new T.Shape(),x=w/2,y=h/2
      shape.moveTo(-x+r,-y);shape.lineTo(x-r,-y);shape.quadraticCurveTo(x,-y,x,-y+r);shape.lineTo(x,y-r);shape.quadraticCurveTo(x,y,x-r,y);shape.lineTo(-x+r,y);shape.quadraticCurveTo(-x,y,-x,y-r);shape.lineTo(-x,-y+r);shape.quadraticCurveTo(-x,-y,-x+r,-y)
      obj(new T.ExtrudeGeometry(shape,{depth:d,bevelThickness:.008,bevelSize:.008,bevelSegments:3}),0,.36,z,1,1,1,c)
    }
    rounded(.314,.686,.33,.062,0x15161a,-.163);rounded(.292,.652,.008,.057,0x27282b,-.177)
    for(let sign of [-1,1]){
      let y=.36+sign*.153
      D(0,y,-.19,.133,.012,0x0d0e11,pi/2)
      for(let r of [.068,.104,.121])obj(new T.TorusGeometry(r,.006,8,56),0,y,-.199,1,1,1,r===.121?light:0x333438)
      B(sign*.086,.857,.125,.019,.34,.022,0x37383b)
      D(sign*.125,.039,.127,.039,.047,0x111113,0,0,pi/2)
      D(sign*.087,.719,-.05,.026,.023,0x38393a)
    }
    B(0,1.023,.125,.193,.036,.035,0x171719);B(0,.72,.027,.161,.015,.029,0xe85216)
    for(let i=-2;i<=2;i++)D(i*.023,.723,-.05,.008,.012,i?0x797979:light)
    let tex=document.createElement('canvas');tex.width=320;tex.height=680
    let ctx=tex.getContext('2d');ctx.fillStyle='#111216';ctx.fillRect(0,0,320,680)
    ctx.globalCompositeOperation='destination-out'
    for(let j=0;j<125;j++)for(let i=0;i<50;i++){ctx.beginPath();ctx.arc(i*6.4+j%2*3.2,j*5.5,2.52,0,7);ctx.fill()}
    ctx.globalCompositeOperation='source-over';ctx.fillStyle='#fa4811';ctx.fillRect(132,319,56,42);ctx.fillStyle='white';ctx.font='900 25px Arial';ctx.textAlign='center';ctx.fillText('JBL',160,349)
    let map=new T.CanvasTexture(tex);map.colorSpace=T.SRGBColorSpace
    obj(new T.PlaneGeometry(.276,.594),0,.36,-.208,1,1,1,new T.MeshBasicMaterial({map,transparent:true,opacity:.87}),0,pi)
    model.parent=S
    return light
  }
  return {lawn,run,rise,edge,levels,walls,doors,passages,doorSystem,extraDepth,driveway,curb,streetY,gradeAt,
    north,south,drivingLine,barriers,pavement,car,updateDoors,createPartyLight,station,steel}
}
