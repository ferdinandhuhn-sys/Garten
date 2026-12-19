'use strict';

// Grundbeleuchtung und prozeduraler Himmel vor dem Bau der Welt.
function createSky(S){
  S.fog=new T.FogExp2(0xd6e7ea,.009)
  const hemi=new T.HemisphereLight(0xfffaff,0xb6b9a2,1.03);S.add(hemi)
  let sun=new T.DirectionalLight(0xffebc3,1.28);sun.position.set(-11,17,-14);S.add(sun,sun.target);sun.target.position.z=-6;Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:.1,far:55});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.018;sun.castShadow=true
  const dusk={value:0}
  const sky=new T.Mesh(new T.SphereGeometry(185,48,32),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:{dusk},
    vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`
    uniform float dusk;varying vec3 v;
    float hash(vec2 p){return fract(sin(dot(p,vec2(133.31,73.57)))*14832.427);}
    void main(){
      vec3 d=normalize(v);float h=max(d.y,0.);
      vec3 day=mix(vec3(.99,.953,.86),vec3(.18,.545,.92),pow(h,.43));
      vec3 night=mix(vec3(.124,.192,.317),vec3(.012,.026,.097),pow(h,.46));
      vec2 pos=d.xz/(.12+h)*97.;
      float star=smoothstep(.991,1.,hash(floor(pos)))*(1.-smoothstep(.01,.146,length(fract(pos)-.5)))*smoothstep(.0,.3,h);
      float a=length(d-normalize(vec3(-14.,21.,-9.)));
      float b=length(d-normalize(vec3(.61,.46,.91)));
      day+=vec3(1.,.815,.45)*(.23*exp(-a*3.)+.66*exp(-a*21.)+1.-smoothstep(.032,.036,a));
      night+=star*.75+vec3(.72,.86,1.)*(.105*exp(-b*9.)+1.-smoothstep(.033,.035,b));
      gl_FragColor=vec4(mix(day,night,dusk),1.);
    }`
  }));S.add(sky)
  return {hemi,sun,dusk,sky}
}

// Laternen, Lichterkette und rhythmische Partybeleuchtung
function createLighting(S,C,{model,B,D,O},{south,north,streetY},{hemi,sun,dusk,sky},light,ride){
  const tint=hex=>new T.Color(hex)
  const glowMap=(()=>{
    let c=document.createElement('canvas');c.width=c.height=128
    let ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
    for(const [a,b] of [[0,1],[.1,.65],[.28,.25],[.65,.048],[1,0]])g.addColorStop(a,'rgba(255,255,255,'+b+')')
    ctx.fillStyle=g;ctx.fillRect(0,0,128,128);return new T.CanvasTexture(c)
  })()
  function halo(v,size,mat){
    const sprite=new T.Sprite(mat);sprite.position.copy(v);sprite.scale.set(size,size,1);S.add(sprite);return sprite
  }
  const aura=c=>new T.SpriteMaterial({map:glowMap,color:c,depthWrite:false,transparent:true,blending:T.AdditiveBlending})
  function pool(c,x,y,z,d){
    const l=new T.PointLight(c,0,d,1.8);l.position.set(x,y,z);S.add(l);return l
  }
  const porchLight=pool(0xffbd78,-1.34,2.32,-5.24,5.5),blue=pool(0x4e5bff,.43,.86,-4.75,4.2),pink=pool(0xff3593,-2.36,1.12,-6.19,3.98)
  const lamps=[],streetPools=[pool(0xffce88,0,0,0,10),pool(0xffce88,0,0,0,10)]
  const lantern=new T.MeshBasicMaterial({color:0xffe6aa}),glow=aura(0xffbf67)
  model.parent=S
  for(let X of [-42,-10,11,26,43,-16,21,39]){
    const Z=[-16,21,39].includes(X)?south(X)-.76:north(X)+.77
    let v=vec(X,streetY(X)+5.73,Z)
    lamps.push(v);halo(v,2.57,glow);B(X,v.y,Z,.31,.053,.54,lantern)
  }
  for(let j=0;j<4;j++){
    const v=vec(-4+j*1.38,2.599,-5.22)
    D(v.x,v.y,v.z,.064,.019,lantern);halo(v,.81,glow)
  }
  for(let j=0;j<15;j++){
    let X=-4.525+j*.389,Y=2.46-.18*Math.abs(Math.sin(j*pi/7))
    if(j>0){
      let lastY=2.46-.18*Math.abs(Math.sin((j-1)*pi/7))
      B(X-.1945,(Y+lastY)*.5,-6.892,.399,.012,.013,0x3f3730,0,0,Math.atan2(Y-lastY,.389))
    }
    D(X,Y-.031,-6.892,.02,.066,0x3d3630)
    O(X,Y-.088,-6.892,.042,.054,.042,lantern)
    halo(vec(X,Y-.09,-6.918),.52,glow)
  }
  const pixels=aura(0x27eaff)
  for(let k of [-1,1])halo(vec(.749,.427+.153*k,-4.351),.78,pixels)
  const beams=[]
  for(let j=0;j<5;j++){
    const material=new T.ShaderMaterial({
      uniforms:{col:{value:tint(0xffffff)},alpha:{value:0}},transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,
      vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`uniform vec3 col;uniform float alpha;varying vec2 st;void main(){gl_FragColor=vec4(col,alpha*pow(st.y,1.13));}`})
    let b=new T.Mesh(new T.CylinderGeometry(.009,.289,1,16,1,true),material)
    b.renderOrder=2;S.add(b);beams.push(b)
  }
  const origin=vec(.748,.445,-4.346)
  const puddles=Array.from({length:5},()=>{
    const a=new T.Mesh(new T.PlaneGeometry(1.46,1.46),new T.MeshBasicMaterial({map:glowMap,blending:T.AdditiveBlending,depthWrite:false,transparent:true}))
    a.rotation.x=-pi/2;S.add(a);return a
  })
  const daySun=tint(0xffebcd),moon=tint(0x93baff),dayH=tint(0xfffaff),nightH=tint(0x8cabe9),dayG=tint(0xc0c1a8),nightG=tint(0x6a5192),dayFog=tint(0xe4f0ff),nightFog=tint(0x0d1832)
  const cold=tint(0x474454),hot=tint(0xffdc92)
  // Das Schattenraster im Lichtkoordinatensystem auf ganze Texel ausrichten.
  // So bleiben die Kanten auch bei Verschiebungen des Schattenausschnitts stabil.
  const sunOffset=vec(-14,21,-9)
  const axisX=vec(0,1,0).cross(sunOffset).normalize()
  const axisY=sunOffset.clone().cross(axisX).normalize()
  const shadowTexel=(sun.shadow.camera.right-sun.shadow.camera.left)/sun.shadow.mapSize.x
  return function lighting(dt,{t,power},{night,active}){
    dusk.value=clamp(dusk.value+(night?1:-1)*dt*.98,0,1)
    const n=smooth(0,1,dusk.value),hit=(.5+.5*Math.cos(t))**3,beat=power*(.54+.46*hit),cycle=.54+.095*Math.sin(t*.0625)
    sky.position.copy(C.position)
    sun.color.copy(daySun).lerp(moon,n);sun.intensity=mix(1.51,.32,n)
    hemi.color.copy(dayH).lerp(nightH,n);hemi.groundColor.copy(dayG).lerp(nightG,n);hemi.intensity=mix(.936,.34,n)
    S.fog.color.copy(dayFog).lerp(nightFog,n);S.fog.density=.0081+n*.006
    const focus=sun.target.position.set(C.position.x,0,Math.max(-6,C.position.z))
    for(const axis of [axisX,axisY]){
      const d=focus.dot(axis)
      focus.addScaledVector(axis,Math.round(d/shadowTexel)*shadowTexel-d)
    }
    sun.position.copy(focus).add(sunOffset)
    porchLight.intensity=.126+n*1.06
    lamps.sort((a,b)=>a.distanceToSquared(C.position)-b.distanceToSquared(C.position))
    streetPools.forEach((v,i)=>{v.position.copy(lamps[i]);v.intensity=n*2.83})
    if(ride.visible&&C.position.z>11){
      streetPools[1].position.copy(ride.position).add(vec(.61,2.14,-1.16))
      streetPools[1].distance=4.4;streetPools[1].color.setHex(0xffcc98);streetPools[1].intensity=n*1.78
    }else streetPools[1].distance=10
    lantern.color.copy(cold).lerp(hot,n);glow.opacity=n*.87
    light.color.setHSL(cycle,1,active?.44+.2*beat:.05)
    pixels.color.copy(light.color);pixels.opacity=n*beat*.9
    blue.color.setHSL(cycle,1,.54);pink.color.setHSL(cycle+.31,1,.54)
    blue.intensity=n*beat*3.2;pink.intensity=n*power*(1.68+.98*(1-hit))
    beams.forEach((b,j)=>{
      let floor=j%2===0,offset=(j-2)*.34,angle=-.37+offset+.35*Math.sin(t*.083+j*.32)
      let distance=floor?2.54+.64*Math.cos(t*.124+j):2.32+.41*Math.sin(t*.083+j)
      let end=vec(origin.x+Math.sin(angle)*distance,floor?.078:2.576,origin.z-Math.cos(angle)*distance)
      let f=puddles[j];f.visible=b.visible=n*beat>.001
      if(!b.visible)return
      b.position.lerpVectors(origin,end,.5);b.scale.y=origin.distanceTo(end)
      b.quaternion.setFromUnitVectors(up,origin.clone().sub(end).normalize())
      let col=b.material.uniforms.col.value;col.setHSL(cycle+.315*(j%2)+.061*Math.cos(t*.125+j),1,.548)
      b.material.uniforms.alpha.value=n*beat*.366
      f.position.copy(end);f.rotation.x=floor?-pi/2:pi/2;f.material.color.copy(col);f.material.opacity=n*beat*.65
    })
  }
}
