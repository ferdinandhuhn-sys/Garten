'use strict';

// Gemeinsame Maße für die Bretterwände, den Zugang und die begehbare Bodenplatte.
const shedBounds={
  front:5.36,back:8.30,left:-15.52,right:-12.22,
  floor:.58,doorZ:-13.415,doorWidth:1.06,threshold:5.16,ceiling:2.60
}

function buildShed(S,{model,B,D,group},block){
  const {front,back,left,right,floor,doorZ,doorWidth,threshold,ceiling}=shedBounds
  const x=(front+back)/2,z=(left+right)/2,width=right-left,depth=back-front
  const a=doorZ-doorWidth/2,b=doorZ+doorWidth/2
  const lining=0x9f6242,trim=0x542a22,joist=0x754533,metal=0x373c40
  const slope=-.049,roofY=2.805

  // Geschlossener Sockel mit Dielen und bündiger Türschwelle.
  B(x,floor-.083,z,depth,.118,width,0x51483e)
  for(let i=0;i<20;i++)
    B(x,floor-.012,left+(i+.5)*width/20,depth-.008,.024,width/20-.003,i%2?0xa47653:0xa97b59)
  B((threshold+front)/2,.546,doorZ,front-threshold,.068,doorWidth+.08,0x78726a)

  // Jede Wand besteht aus einer geschlossenen Innenschale und einer äußeren
  // Stülpschalung. Die Stirnseite bleibt in der Mitte der Türöffnung frei.
  function wall(cx,cz,length,normal,alongX,top){
    function board(offset,y,h,t,span,color){
      if(alongX)B(cx,y,cz+normal*offset,span,h,t,color)
      else B(cx+normal*offset,y,cz,t,h,span,color)
    }
    board(-.011,(top+floor)/2,top-floor,.078,length,lining)
    const height=(2.65-floor)/19
    for(let i=0;i<19;i++)
      board(.039,floor+(i+.5)*height,height-.002,.022,length,i%2?0x773d31:0x814636)
    block(cx,cz,alongX?length:.10,alongX?.10:length)
  }
  wall(x,left+.05,depth,-1,true,2.65)
  wall(x,right-.05,depth,1,true,2.65)
  wall(back-.05,z,width-.2,1,false,2.68)
  wall(front+.05,(left+.10+a)/2,a-left-.10,-1,false,2.83)
  wall(front+.05,(right-.10+b)/2,right-.10-b,-1,false,2.83)
  B(front+.05,(ceiling+2.83)/2,doorZ,.10,2.83-ceiling,doorWidth,trim)
  for(const s of [-1,1]){
    B(front+.038,(floor+ceiling)/2,doorZ+s*(doorWidth/2+.028),.145,ceiling-floor,.056,trim)
    B(x,2.675,z+s*(width/2-.05),depth,.226,.108,joist,0,0,slope)
    for(const xx of [front+.137,back-.137])
      B(xx,1.596,z+s*(width/2-.136),.076,2.032,.076,joist)
  }
  B(x,roofY,z,depth+.38,.126,width+.36,dark,0,0,slope)
  B(front-.04,2.753,z,.09,.126,width+.04,trim)
  for(const dz of [-1,0,1])B(x,2.717,z+dz,depth-.18,.055,.084,joist,0,0,slope)

  // Die Brettertür öffnet an der linken Zarge nach innen.
  const span=doorWidth-.04
  const previous=model.parent
  model.parent=S
  const pivot=group(front+.028,floor+.008,doorZ-span/2)
  model.parent=pivot
  const door=group(span/2,0,0)
  door.rotation.y=pi/2
  model.parent=door
  const pitch=span/8,doorH=ceiling-floor-.02
  B(0,.485,0,.03,.97,span-.02,trim)
  B(0,(doorH+1.85)/2,0,.03,doorH-1.85,span-.02,trim)
  for(const s of [-1,1])B(0,1.41,s*2.5*pitch,.03,.88,3*pitch-.01,trim)
  for(let i=0;i<8;i++){
    const u=(i-3.5)*pitch
    if(i===3||i===4){
      B(0,.485,u,.06,.97,pitch-.001,0x985547)
      B(0,(doorH+1.85)/2,u,.06,doorH-1.85,pitch-.001,0x985547)
    }else B(0,doorH/2,u,.06,doorH,pitch-.001,i%2?0x985547:0x935043)
  }
  const glassPane=new T.MeshStandardMaterial({color:0x9bb7bc,transparent:true,opacity:.42,roughness:.22,depthWrite:false})
  B(0,1.41,0,.012,.88,pitch*2,glassPane).castShadow=false
  for(const s of [-1,1]){
    B(0,1.41,s*pitch,.077,.926,.032,trim)
    B(0,1.41+s*.44,0,.077,.034,2*pitch-.032,trim)
    B(0,doorH/2,s*(span/2-.018),.071,doorH,.038,trim)
    B(s*.052,1.003,.449,.052,.109,.045,metal)
    B(s*.083,1.018,.39,.032,.031,.164,white)
    B(.014,1+s*.69,-span/2,.092,.144,.063,metal)
  }
  model.parent=previous
  return {name:'Schuppentür',x:front,y:floor,z:doorZ,span,pivot,
    px:pivot.position.x,pz:pivot.position.z,base:-pi/2,angle:pi/2}
}
