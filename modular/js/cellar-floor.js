'use strict';

// Beide Beläge liegen auf derselben Höhe. Das Muster läuft ohne Stoß durch
// den kurzen Schenkel des L bis zum zweiten Zugang am Latzug.
function cellarFloor(S,Y,{left,right,start,split,corner,turn,end}){
  const size=1024
  let seed=3187
  function random(){seed=seed*16807%2147483647;return seed/2147483647}
  function finish(points,draw,grain){
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=size
    const ctx=canvas.getContext('2d')
    const x0=points[0][0],z0=points[0][1]
    const w=points[1][0]-x0,d=points.at(-1)[1]-z0
    const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))
    const geometry=new T.ShapeGeometry(shape)
    const {position,uv}=geometry.attributes
    for(let i=0;i<position.count;i++)
      uv.setXY(i,(position.getX(i)-x0)/w,1+(position.getY(i)+z0)/d)
    ctx.scale(size/w,size/d)
    draw(ctx,w,d)
    const pixels=ctx.getImageData(0,0,size,size)
    for(let i=0;i<pixels.data.length;i+=4){
      const shade=(random()+random()-1)*grain
      for(let j=0;j<3;j++)pixels.data[i+j]+=shade
    }
    ctx.putImageData(pixels,0,0)
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=8
    const floor=new T.Mesh(geometry,new T.MeshStandardMaterial({map,roughness:.94}))
    floor.rotation.x=-pi/2
    floor.position.y=Y
    floor.receiveShadow=true
    S.add(floor)
  }

  // Helle, leicht unterschiedlich gefärbte 60-cm-Platten mit schmaler Fuge.
  finish([[split,start],[right,start],[right,turn],[split,turn]],(ctx,w,d)=>{
    ctx.fillStyle='#9e917f'
    ctx.fillRect(0,0,w,d)
    const tones=['#d9cdb5','#d7cbb2','#dbcfb8','#d6c9b0']
    for(let z=0;z<d;z+=.6)for(let x=0;x<w;x+=.6){
      ctx.fillStyle=tones[Math.floor(random()*tones.length)]
      ctx.fillRect(x+.003,z+.003,.594,.594)
      ctx.strokeStyle='#eee2ca'
      ctx.lineWidth=.004
      ctx.strokeRect(x+.006,z+.006,.588,.588)
    }
  },11)

  // Rostroter, verwaschener Flor mit Rauten, Rosetten und umlaufender Bordüre.
  finish([[left,start],[split,start],[split,turn],[corner,turn],[corner,end],[left,end]],(ctx,w,d)=>{
    ctx.fillStyle='#75443a'
    ctx.fillRect(0,0,w,d)
    for(let j=0;j<10;j++)for(let i=0;i<10;i++){
      ctx.save()
      ctx.translate(.28+i*.54,.28+j*.54)
      ctx.rotate(Math.PI/4)
      ctx.fillStyle=(i+j)%2?'#563d37':'#494342'
      ctx.fillRect(-.17,-.17,.34,.34)
      ctx.lineWidth=.011
      ctx.strokeStyle='#b6926a'
      ctx.strokeRect(-.146,-.146,.292,.292)
      for(let a=0;a<8;a++){
        ctx.rotate(Math.PI/4)
        ctx.fillStyle=a%2?'#ae6245':'#c3a073'
        ctx.beginPath();ctx.ellipse(0,.075,.023,.052,0,0,2*pi);ctx.fill()
      }
      ctx.restore()
    }
    const u=corner-left,v=turn-start
    for(const [inset,width,color] of [[.06,.25,'#613a31'],[.11,.092,'#3f4240'],[.046,.014,'#c7a676'],[.17,.012,'#c7a676']]){
      ctx.strokeStyle=color;ctx.lineWidth=width
      ctx.beginPath();ctx.moveTo(inset,inset);ctx.lineTo(w-inset,inset)
      ctx.lineTo(w-inset,v-inset);ctx.lineTo(u-inset,v-inset)
      ctx.lineTo(u-inset,d-inset);ctx.lineTo(inset,d-inset)
      ctx.closePath();ctx.stroke()
    }
    ctx.fillStyle='rgba(40,20,10,.12)'
    for(let j=0;j<size;j+=2)ctx.fillRect(0,j*d/size,w,d/size)
  },40)
}
