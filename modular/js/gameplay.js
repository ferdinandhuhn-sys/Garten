'use strict';

// Ein Spielzustand pro Partie. Andere Bereiche lesen pro Bild denselben Schnappschuss.
function createGameplay(C,canvas,env,actors,ui,audioFX){
  const {lawn,levels,driveway,curb,streetY,pavement}=env
  const {guests,kloppo,hand,ride,parcel,bobby}=actors
  const navigation=createNavigation(env,guests)
  let level=0,flight=-1,support=lawn,viewY=lawn
  let dance=false,active=false,keys={},yaw=3.04,pitch=.16,x=1.13,z=-13.63,y=lawn,vy=0,ground=true
  let time=0,beers=0,toast=null,blurLevel=0
  let started=0,beatSeconds=0
  let heldBefore=false;let talking=false,following=false,mission=false,done=false,clock=0,sceneTitle=''

  // Kloppos Route, Dialogentscheidungen und Zeitpunkte der Übergabe
  const walkPath=[[.15,-5.94],[1.68,-6.02],[4.42,-6.04],[5.53,-5.21],[6.18,-3.86],[6.18,13.4],[6.13,16.52]]
  let lengthWalk=0
  walkPath.forEach(([a,b],i)=>{if(i)lengthWalk+=Math.hypot(a-walkPath[i-1][0],b-walkPath[i-1][1]);walkPath[i].push(lengthWalk)})
  const pace=1.89,arrival=2.1+lengthWalk/pace,back=arrival+6.6,home=back+lengthWalk/pace,finish=home+2.42
  function pathAt(s){
    s=clamp(s,0,lengthWalk)
    let i=1;while(walkPath[i][2]<s)i++
    const a=walkPath[i-1],b=walkPath[i],f=(s-a[2])/(b[2]-a[2])
    return [mix(a[0],b[0],f),mix(a[1],b[1],f)]
  }
  function footLevel(z){
    if(z>=10)return pavement(6.18,z)
    if(z>=.95)return driveway(z)
    return .065+.16*(smooth(-1.88,-1.69,z)+smooth(-1.53,-1.33,z)+smooth(.22,.41,z)+smooth(.54,.74,z))
  }
  function talkKey(code){
    if(code==='KeyN'){ui.toggleNight();return true}
    if(!active)return false
    if(talking){
      if(['Digit1','Enter','KeyQ'].includes(code)){
        heldBefore=hand.visible;talking=false;mission=following=true;clock=0;keys={};ui.showChat(false)
      }else if(['Digit2','Backspace','KeyX'].includes(code)){talking=false;ui.showChat(false);keys={}}
      return true
    }
    if(mission&&code==='KeyC'){if(!following){if(toast)return true;heldBefore=hand.visible}else hand.visible=heldBefore;following=!following;keys={};return true}
    if(following)return true
    if(code==='KeyQ'&&!toast&&!mission&&!done&&canTalk()){
      talking=true;ui.showChat(true);keys={};return true
    }
    return false
  }
  function canTalk(){
    let dx=kloppo.x-x,dz=kloppo.z-z,d=Math.hypot(dx,dz)
    return y<1&&d<2.55&&Math.abs(pitch)<1.17&&-(dx*Math.sin(yaw)+dz*Math.cos(yaw))>.46*d
  }
  function angleMix(a,b,v){return a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*v}
  function errand(){
    const g=kloppo,r=g.root,t=clock-arrival,h=clock-home
    const returning=clock>=back
    const s=clamp(returning?lengthWalk-pace*(clock-back):pace*(clock-2.1),0,lengthWalk)
    const [X,Z]=pathAt(s),[ax,az]=pathAt(s-.44),[bx,bz]=pathAt(s+.44)
    const tableStep=smooth(-.33,.46,h)*(1-smooth(1.47,2.36,h))
    g.x=X-.13*tableStep;g.z=Z+.14*tableStep
    r.position.set(g.x,footLevel(Z),g.z)
    let direction=Math.atan2(bx-ax,bz-az),facePlayer=following?-2.76:Math.atan2(x-X,z-Z)
    if(talking)direction=facePlayer
    else if(clock<2.1)direction=angleMix(facePlayer,direction,smooth(1.57,2.1,clock))
    else if(returning)direction=angleMix(direction+pi,0,smooth(-.4,.32,h))
    else direction=angleMix(direction,pi,smooth(5.8,6.6,t))
    r.rotation.y=angleMix(direction,g.rot,smooth(1.75,2.42,h))
    let stride=(talking?0:smooth(0,.45,s)*smooth(0,.45,lengthWalk-s)),p=(returning?lengthWalk-s:s)*pi/.685
    let grab=smooth(1.98,3.05,t),carry=grab*(1-smooth(1.33,1.9,h)),put=smooth(.13,1.29,h)*(1-smooth(1.33,1.91,h))
    let step=.042*stride*Math.abs(Math.sin(p))
    const height=.904-step
    g.body.position.y=height;g.body.rotation.set(.062*stride+.39*put,.041*stride*Math.sin(p),0)
    g.head.rotation.set((t< -lengthWalk/pace&&clock<1.38?.14*Math.sin(clock*8):0)+.204*put+.102*carry,0,0)
    g.bottle.visible=false
    for(const {k,hip,knee,shoe} of g.legs){
      let bend=.21+stride*.78*Math.max(0,k*Math.sin(p))
      hip.position.y=height;hip.rotation.set(-bend*.53-.54*stride*k*Math.cos(p),0,.085*k)
      knee.rotation.x=bend;shoe.rotation.x=-hip.rotation.x-bend
    }
    for(const {arm,elbow,k} of g.arms){
      arm.rotation.set(mix(-.11+.49*k*stride*Math.cos(p),-.68-.40*smooth(1.9,3.1,t)*(1-smooth(3.4,4.28,t))-.40*put,carry),0,k*(.11-.21*carry))
      elbow.rotation.x=mix(-.27,-.96+.62*put+.59*grab*(1-smooth(3.4,4.28,t)),carry)
    }
    if(talking)return
    bobby(t,mission)
    if(t>3.17){
      parcel.visible=true
      const l=g.arms[0].elbow.localToWorld(vec(0,-.296,0)),q=g.arms[1].elbow.localToWorld(vec(0,-.296,0))
      const center=l.lerp(q,.5);center.y+=.075
      parcel.position.set(6.13,streetY(6.13)+1.222,16.994).lerp(center,smooth(3.17,3.66,t)).lerp(vec(.02,.98,-5.145),smooth(.14,1.28,h))
      parcel.rotation.y=angleMix(r.rotation.y,0,smooth(-.21,1.28,h))
    }
    sceneTitle=clock<2.15?'Kloppo  ·  „Alles klar, ich bin gleich wieder da!“':t<-.3?'Kloppo geht zur Straße':t<1.65?'Bobby ist da':t<4.2?'Bobby übergibt die Schatulle':h<-.26?'Zurück zum Tisch':h<1.28?'Kloppo stellt die Schatulle ab':'Kloppo  ·  „Da ist das Ding!“'
    if(clock>=finish){
      g.x=.15;g.z=-5.94;r.position.set(g.x,.07,g.z);r.rotation.y=g.rot
      done=true;if(following)hand.visible=heldBefore;following=mission=ride.visible=false;keys={}
    }
  }
  function followShot(){
    const X=kloppo.x,Z=kloppo.z,H=kloppo.root.position.y,t=clock-arrival,h=clock-home
    let eye,aim=vec(X,H+1.105,Z)
    if(clock<1.94){eye=vec(-.62,1.61,-7.68);aim.y=1.41}
    else if(h>-.98){eye=vec(1.48,1.58,-5.86);aim.set(-.04,1.19,-5.51)}
    else if(t> -3.64&&t<7.64){
      eye=vec(8.82,curb+1.72,14.61);aim.set(6.04,curb+1.13,17.05)
      const wide=1-smooth(-3.64,-.42,t)
      eye.lerp(vec(8.27,curb+2.02,13.69),wide)
      aim.lerp(vec(3.14,curb+1.07,16.18),wide)
      let close=smooth(.7,1.78,t)*(1-smooth(4.26,5.4,t))
      eye.lerp(vec(7.65,curb+1.57,16.21),close)
      aim.lerp(vec(6.13,curb+1.32,17.003),close)
    }else if(Z>11)eye=vec(8.29,curb+1.93,16.2)
    else if(Z>-.93)eye=vec(5.68,footLevel(Z-2.23)+1.76,Z-2.23)
    else if(Z> -4.42)eye=vec(4.44,1.64,-4.88)
    else eye=vec(3.11,1.6,-8.29)
    C.position.copy(eye);C.lookAt(aim)
  }

  // Start, Pause, Maus und Tastatur
  function play(){
    started=performance.now()
    audioFX.resume()
    active=true
    ui.showGame(talking)
    try{canvas.requestPointerLock()?.catch(()=>{})}catch{}
  }
  function pause(){
    if(active)beatSeconds+=(performance.now()-started)/1000
    active=false
    keys={}
    audioFX.suspend()
    ui.showMenu()
  }
  ui.onStart(play)
  document.onpointerlockchange=()=>{if(!document.pointerLockElement)pause()}
  window.onblur=()=>{if(active)pause()}
  window.onmousemove=e=>{if(active&&!following&&!talking&&performance.now()-started>220&&Math.abs(e.movementY)<150&&Math.abs(e.movementX)<150&&(document.pointerLockElement||e.buttons)){yaw-=e.movementX*.0023;pitch=Math.max(-1.42,Math.min(1.42,pitch-e.movementY*.0023))}}
  let nearTable=()=>y<1&&Math.hypot(x+1.01,z+4.89)<2.78
  window.onkeydown=e=>{if(e.repeat)return
    if(e.code==='Escape'&&active){pause();return}
    if(talkKey(e.code)||!active)return
    keys[e.code]=true

    if(!toast&&['Digit4','Digit5','Digit6'].includes(e.code)){
      level=Number(e.code.slice(-1))-4;flight=-1;x=.34;z=3.55;y=viewY=support=levels[level];yaw=0;pitch=.1;ground=true;vy=0;return
    }
    if(e.code==='KeyV'&&!toast){
      const outside=z>=10
      flight=-1;level=0;vy=0;ground=true;keys={}
      x=outside?1.13:5.18;z=outside?-13.63:20.25
      yaw=outside?3.04:.008;pitch=outside?.16:.105
      y=viewY=support=outside?lawn:pavement(x,z);return
    }
    if(e.code=='KeyR'){beers=0;blurLevel=0;canvas.style.filter='none';return}
    if(e.code=='KeyF'&&!toast){
      const target=nearDoor()
      if(target){env.doorSystem.toggle(target,x,z);return}
      let g=partner();if(g){toast={g,start:time,clinked:false,drank:false};hand.visible=true}
      return}
    if(toast&&['KeyE','Space'].includes(e.code))return
    if(e.code=='KeyT')dance=!dance

    if(e.code=='KeyE'&&(nearTable()||hand.visible))hand.visible=!hand.visible
    if(e.code=='Space'&&ground){ground=false;vy=4.4}
  }
  window.onkeyup=e=>keys[e.code]=false
  function position(){
    return {x,z,level,flight,h:support}
  }

  // Kurze Teilschritte auch beim Sprint: Die schmalen Wendelstufen dürfen
  // nicht übersprungen werden. An Wänden gleiten statt diagonal festzuhängen.
  function move(dx,dz){
    const count=Math.ceil(Math.hypot(dx,dz)/.04)
    let p=position()
    for(let i=0;i<count;i++){
      p=navigation.advance(p,p.x+dx/count,p.z,y)||p
      p=navigation.advance(p,p.x,p.z+dz/count,y)||p
    }
    if(support-p.h>.265)ground=false
    x=p.x;z=p.z;level=p.level;flight=p.flight;support=p.h
    if(ground)y=support
    return navigation.ceiling(p)
  }

  function nearDoor(){
    return active&&!following&&!talking&&!toast?env.doorSystem.target(x,y,z,yaw):null
  }
  function partner(){
    if(y>1||Math.abs(pitch)>.95)return null
    let best=null,score=.58
    for(let g of guests){
      if(g===kloppo&&mission)continue
      let dx=g.x-x,dz=g.z-z,d=Math.hypot(dx,dz)
      let alignment=-(dx*Math.sin(yaw)+dz*Math.cos(yaw))/d
      if(d<1.95&&alignment-.09*d>score){best=g;score=alignment-.09*d}
    }
    return best
  }

  function step(dt,frameDelta){
    if(active&&mission)clock+=frameDelta
    if(mission||talking)errand()
    if(!active)return
    time+=dt;let f=(+!!keys.KeyW)-!!keys.KeyS,r=(+!!keys.KeyD)-!!keys.KeyA,s=dt*(keys.ShiftLeft?4.8:2.65)/Math.max(1,Math.hypot(f,r))
    yaw+=dt*1.9*((+!!keys.ArrowLeft)-!!keys.ArrowRight);pitch=T.MathUtils.clamp(pitch+dt*((+!!keys.ArrowUp)-!!keys.ArrowDown),-1.42,1.42)
    if(toast||talking||following){f=r=0;keys={}}
    const ceiling=move(s*(r*Math.cos(yaw)-f*Math.sin(yaw)),-s*(r*Math.sin(yaw)+f*Math.cos(yaw)))
    vy-=dt*12
    y+=vy*dt
    if(y>ceiling-1.79){y=ceiling-1.79;vy=Math.min(0,vy)}
    ground=y<=support
    if(ground){y=support;vy=0}
    if(toast){
      let elapsed=time-toast.start
      if(elapsed>.49&&!toast.clinked){audioFX.clink();toast.clinked=true}
      if(elapsed>1.45&&!toast.drank){beers++;toast.drank=true;let radius=Math.min(5,Math.max(0,beers-2)**1.17*.51);canvas.style.filter=radius?'blur('+radius+'px)':'none'}
      if(elapsed>2.42){toast=null;hand.visible=false}
    }
  }

  function updateCamera(dt,{t,w,a}){
    blurLevel+=(Math.min(1,Math.max(0,beers-2)/6)-blurLevel)*Math.min(1,dt*3)
    const p=position()
    // Nur die Kamera glätten. Sprunghöhe und Kantenprüfung bleiben physikalisch.
    const target=ground?navigation.walkHeight(p):y
    if(active)viewY=mix(viewY,target,1-Math.exp(-22*dt))
    // Im DG bleibt die Augenhöhe auch unter den Schrägen konstant. Der
    // Übergang findet nur auf dem letzten Treppenlauf statt, nie am Geländer.
    const height=1.62-.17*smooth(levels[2]-1.2,levels[2],navigation.walkHeight(p))
    const eye=ground?viewY+height+a*.055*w:Math.min(viewY+height+a*.055*w,navigation.ceiling(p)-.12)
    C.position.set(x+a*.058*Math.sin(t/2),eye,z)
    C.rotation.set(pitch+a*.024*w+.014*blurLevel*Math.sin(time*1.6),yaw,a*.044*Math.sin(t/2)+blurLevel*.039*Math.sin(time*1.2),'YXZ')
    if(following)followShot()
  }

  function getState(){
    return {x,y,z,flight,level,ground,active,started,beatSeconds,dance,time,beers,toast,
      following,talking,mission,clock,arrival,home,done,sceneTitle,night:ui.night,
      door:nearDoor(),buddy:partner(),atTable:nearTable(),canSpeak:canTalk()}
  }
  return {step,updateCamera,getState}
}
