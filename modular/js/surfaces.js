'use strict';

// Beim einmaligen Zusammenfassen der Welt gleich hohe, gleich ausgerichtete
// Quaderflächen zuschneiden. Ein Detail (z.B. eine Leiste) hat Vorrang vor
// der größeren Grundfläche. Maße, Kollisionen und Texturkoordinaten bleiben gleich.
function trimSharedFaces(objects,box){
  const planes=new Map(),changed=new Map()
  const eps=1e-6
  for(const mesh of objects){
    if(mesh.geometry!==box||mesh.quaternion.w!==1)continue
    const center=mesh.position.toArray(),size=mesh.scale.toArray()
    if(size.some(n=>n<=0))continue
    for(let side=0;side<6;side++){
      const axis=side>>1,u=(axis+1)%3,v=(axis+2)%3
      const plane=center[axis]+(side%2?-.5:.5)*size[axis]
      const key=side+':'+Math.round(plane/eps)
      const rect=[center[u]-size[u]/2,center[u]+size[u]/2,center[v]-size[v]/2,center[v]+size[v]/2]
      if(!planes.has(key))planes.set(key,[])
      planes.get(key).push({mesh,side,rect,area:size[u]*size[v]})
    }
  }

  function subtract(parts,[x0,x1,y0,y1]){
    const out=[]
    for(const rect of parts){
      const [l,r,b,t]=rect
      const a=Math.max(x0,l),c=Math.min(x1,r),d=Math.max(y0,b),e=Math.min(y1,t)
      if(c-a<=eps||e-d<=eps){out.push(rect);continue}
      if(a-l>eps)out.push([l,a,b,t])
      if(r-c>eps)out.push([c,r,b,t])
      if(d-b>eps)out.push([a,c,b,d])
      if(t-e>eps)out.push([a,c,e,t])
    }
    return out
  }

  for(const list of planes.values()){
    if(list.length<2)continue
    list.sort((a,b)=>a.area-b.area)
    for(let i=1;i<list.length;i++){
      const {mesh,side,rect}=list[i]
      let parts
      for(let j=0;j<i;j++){
        const other=list[j],r=other.rect
        if(r[1]<=rect[0]+eps||r[0]>=rect[1]-eps||r[3]<=rect[2]+eps||r[2]>=rect[3]-eps)continue
        if(other.mesh.material===mesh.material)continue
        parts=subtract(parts||[rect],r)
        if(!parts.length)break
      }
      if(!parts)continue
      if(!changed.has(mesh))changed.set(mesh,new Map())
      changed.get(mesh).set(side,parts)
    }
  }

  // Nur betroffene Quader neu triangulieren. Die normale Batch-Routine erzeugt
  // danach wie für alle anderen Objekte die UVs aus den Weltkoordinaten.
  for(const [mesh,faces] of changed){
    const center=mesh.position.toArray(),size=mesh.scale.toArray()
    const pos=[],norm=[],idx=[]
    for(let side=0;side<6;side++){
      const axis=side>>1,u=(axis+1)%3,v=(axis+2)%3,sign=side%2?-1:1
      const normal=[0,0,0],point=[0,0,0]
      normal[axis]=sign
      point[axis]=sign*.5
      function quad(a,b,c,d){
        const k=pos.length/3
        for(const [s,t] of [[a,c],[b,c],[b,d],[a,d]]){
          point[u]=s;point[v]=t
          pos.push(...point);norm.push(...normal)
        }
        if(sign>0)idx.push(k,k+1,k+2,k,k+2,k+3)
        else idx.push(k,k+2,k+1,k,k+3,k+2)
      }
      if(!faces.has(side))quad(-.5,.5,-.5,.5)
      else for(const [a,b,c,d] of faces.get(side))
        quad((a-center[u])/size[u],(b-center[u])/size[u],(c-center[v])/size[v],(d-center[v])/size[v])
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
    g.setIndex(idx)
    mesh.geometry=g
  }
}
