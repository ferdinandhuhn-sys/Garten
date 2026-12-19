'use strict';

// Alle beweglichen Türen verwenden denselben Zustand für Darstellung,
// F-Hinweis und Kollision. Offene Durchgänge werden hier nicht registriert.
function createDoorSystem(walls,levels){
  const leaves=[]
  const clearance=.204

  function distance(x,z,a,b,c,d){
    const dx=c-a,dz=d-b
    const f=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1)
    return Math.hypot(x-a-dx*f,z-b-dz*f)
  }
  function position(d){
    const s=smooth(0,1,d.t)
    if(d.slide){
      d.slide(s)
      return
    }
    const theta=d.base+d.angle*s
    d.ax=d.px+(d.side?d.offset*s:0)
    d.az=d.pz+(d.side?0:d.offset*s)
    d.bx=d.ax+Math.cos(theta)*d.span*d.sign
    d.bz=d.az-Math.sin(theta)*d.span*d.sign
    d.pivot.position.x=d.ax
    d.pivot.position.z=d.az
    d.pivot.rotation.y=theta
  }
  function add(params){
    const d={name:'Tür',t:0,open:false,blocked:false,sign:1,offset:0,base:0,...params}
    position(d)
    d.closed=[d.ax,d.az,d.bx,d.bz]
    leaves.push(d)
  }
  function update(dt,{x,z,active}){
    for(const d of leaves){
      d.blocked=d.open&&distance(x,z,...d.closed)<clearance
      if(!active||d.t===Number(d.open))continue
      d.t=clamp(d.t+dt*(d.open?1:-1)*(d.offset?2.1:3.1),0,1)
      position(d)
    }
  }
  function toggle(d,x,z){
    if(d.open&&distance(x,z,...d.closed)<clearance)return
    d.open=!d.open
  }

  // Sichtlinie in der jeweiligen Etage prüfen, damit F keine Tür im
  // Nachbarzimmer durch die Wand hindurch betätigt.
  function visible(x,z,tx,tz,level){
    const count=Math.ceil(Math.hypot(tx-x,tz-z)/.055)
    for(let i=1;i<count;i++){
      const u=mix(x,tx,i/count),v=mix(z,tz,i/count)
      for(const [a,b,w,h,c,s] of walls[level]){
        if(Math.abs((u-a)*c-(v-b)*s)<w&&Math.abs((u-a)*s+(v-b)*c)<h)return false
      }
    }
    return true
  }
  function target(x,y,z,yaw){
    const fx=-Math.sin(yaw),fz=-Math.cos(yaw)
    let best=null,score=-Infinity
    for(const d of leaves){
      if(Math.abs(d.y-y)>1.24||Math.hypot(x-d.x,z-d.z)>2.35)continue
      const level=d.y===levels[2]?2:d.y===levels[1]?1:0
      // Bei offenen Türen kann man das Blatt oder die lichte Öffnung ansehen.
      for(const [a,b] of [[d.x,d.z],[(d.ax+d.bx)/2,(d.az+d.bz)/2]]){
        const dist=Math.hypot(a-x,b-z)
        if(dist>1.92)continue
        const dot=((a-x)*fx+(b-z)*fz)/Math.max(.001,dist)
        if(dot<(dist<.62?.16:.58))continue
        const rating=dot-.26*dist
        if(rating>score&&visible(x,z,a,b,level)){best=d;score=rating}
      }
    }
    return best
  }

  function blocks(from,x,z,feet){
    for(const d of leaves){
      if(feet<d.y-1.6||feet>d.y+2.10||Math.abs(x-d.x)>2||Math.abs(z-d.z)>2)continue
      if(d.slide&&d.t>.72)continue
      const next=distance(x,z,d.ax,d.az,d.bx,d.bz)
      // Wenn sich das Blatt zum Spieler dreht, muss Zurückweichen möglich sein.
      if(next<clearance&&next<distance(from.x,from.z,d.ax,d.az,d.bx,d.bz)-1e-8)return true
    }
    return false
  }
  return {add,update,toggle,target,blocks,leaves}
}
