'use strict';

// Grillmeister und Rauch am Grillplatz
function createChef(S,{model,group,B,O,D},{station,steel}){
  model.parent=station
  const chef=group(0,.01,-.74),tan=0xe0a47d,hairColor=0x49352c
  model.parent=chef
  for(let k of [-1,1]){
    D(k*.157,.405,0,.073,.67,tan,0,0,k*.133)
    D(k*.195,.2,0,.076,.24,white);O(k*.198,.067,.059,.105,.079,.186,white)
    B(k*.122,.771,0,.235,.355,.294,0x283842)
  }
  B(0,.926,0,.456,.082,.301,0x202935)
  D(0,1.104,0,.185,.31,tan);O(0,1.308,.028,.279,.255,.173,tan)
  D(0,1.544,.042,.087,.164,tan)
  const face=group(0,1.7,.074);model.parent=face
  O(0,0,0,.142,.189,.147,tan);O(0,.108,-.023,.166,.126,.168,hairColor)
  for(let i=0;i<6;i++)O(-.109+i*.044,.159,.055,.057,.068,.134,i%2?hairColor:0x584234,.31,.4,.32)
  for(let k of [-1,1]){D(k*.066,.017,.143,.05,.014,0x15151d,pi/2);B(k*.123,.026,.067,.009,.009,.152,dark)}
  B(0,.025,.146,.049,.008,.01,dark);O(0,-.024,.142,.021,.029,.026,tan)
  B(0,-.076,.125,.055,.006,.007,0x8c5141)
  model.parent=chef
  const joints=[]
  for(let k of [-1,1]){
    let arm=group(.245*k,1.392,.03);model.parent=arm;joints.push(arm)
    O(0,-.139,0,.083,.211,.085,tan)
    D(0,-.316,.157,.058,.343,tan,-1.49)
    O(0,-.333,.326,.065,.068,.083,tan)
    if(k===1)for(let q of [-1,1])B(q*.018,-.368,.506,.014,.017,.414,steel,.19,q*.054)
    model.parent=chef
  }
  model.parent=station
  const smoke=Array.from({length:6},()=>O(0,1,0,.06,.06,.06,new T.MeshBasicMaterial({transparent:true,opacity:.18,depthWrite:false,color:0xeee9e0})))
  model.parent=S
  return function updateChef(time){
    let u=time*2.1
    face.rotation.x=.39+.09*Math.sin(u);face.rotation.y=.17*Math.sin(u*.55)
    joints[0].rotation.x=-.19;joints[1].rotation.x=-.15+.14*Math.cos(u);joints[1].rotation.y=-.32+.17*Math.sin(u)
    smoke.forEach((v,i)=>{let f=(i/6+time*.62)%1;v.position.set(.13*Math.sin(i*4)+.17*f,1.03+f*.79,f*.13);v.scale.setScalar(.038+.099*f);v.material.opacity=.19*(1-f)})
  }
}

function createCharacters(S,C,{world,model,group,B,O,D,beer},{car,streetY,drivingLine,gradeAt}){
  // Gäste und ihre Gelenke
  let guests=[]
  function guest(x,z,rot,shirt,pants,hair){
    model.parent=S;let root=group(x,.07,z);root.rotation.y=rot;model.parent=root
    let skin=0xd99369,arms=[],legs=[],body=group(0,.91,0);model.parent=body
    D(0,.259,0,.235,.59,shirt).scale.z=.155
    D(0,.57,0,.085,.16,skin)
    let head=group(0,.62,0);model.parent=head
    O(0,.115,0,.154,.195,.16,skin);O(0,.24,-.022,.172,.12,.17,hair)
    for(let k of [-1,1]){
      B(k*.077,.122,.147,.129,.072,.036,0x15191f,0,k*.137)
      B(k*.138,.129,.077,.018,.021,.141,0x212329)
      B(k*.076,.141,.167,.064,.006,.003,0x555966,0,k*.137)
      O(k*.151,.092,0,.026,.043,.027,skin)
    }
    B(0,.126,.159,.044,.018,.018,0x252327)
    O(0,.084,.151,.025,.039,.026,skin)
    if(guests.length===2){
      O(0,.016,.079,.113,.082,.086,0x965c3e)
      O(.024,.298,.05,.154,.079,.114,0x916337,0,0,.12)
    }
    B(0,.05,.148,.064,.009,.009,0x753f31)
    let bottle
    for(let k of [-1,1]){
      model.parent=body;let arm=group(.246*k,.47,0);model.parent=arm
      D(0,-.106,0,.086,.238,shirt);D(0,-.25,0,.066,.136,skin)
      let elbow=group(0,-.31,0);model.parent=elbow
      D(0,-.133,0,.062,.28,skin);O(0,-.304,0,.073,.087,.073,skin)
      if(k===1){bottle=group(-.052,-.312,0);model.parent=bottle;beer(0,-.09,0,0x174828);bottle.visible=false}
      arms.push({arm,elbow,k})
      model.parent=root;let hip=group(.118*k,.91,0);model.parent=hip
      D(0,-.20,0,.099,.43,pants)
      let knee=group(0,-.404,0);model.parent=knee
      D(0,-.197,0,.089,.42,pants)
      let shoe=group(0,-.405,0);model.parent=shoe
      B(0,-.03,.049,.18,.13,.30,white);B(0,-.083,.049,.19,.033,.31,0xd7d6cf)
      legs.push({hip,knee,shoe,k})
    }
    guests.push({root,body,head,bottle,rot,arms,legs,x,z})
  }
  guest(-2.31,-5.99,1.38,dark,0x6485a6,0x573822);guest(-1.08,-6.14,-.35,0xdddcca,0x222433,0x432819);guest(.15,-5.94,-1.85,white,0x819bb1,0x916337)
  model.parent=world;
  const [janni,dodo,kloppo]=guests
  guests.forEach((g,i)=>g.name=['Janni','Dodo','Kloppo'][i])

  // Schatulle, Fahrzeug und Bobby
  model.parent=S
  const parcel=group(0,0,0);model.parent=parcel;parcel.visible=false
  const brass=new T.MeshStandardMaterial({color:0xf9bd57,metalness:.25,roughness:.31})
  B(0,0,0,.359,.132,.227,0x79391f);B(0,.068,0,.369,.052,.235,0xb5622e)
  B(0,.04,0,.374,.013,.239,brass)
  for(let k of [-1,1]){
    B(.128*k,.095,0,.019,.008,.236,brass)
    for(let j of [-1,1])B(.128*k,.012,.116*j,.019,.165,.009,brass)
    B(0,.026,.121*k,.05,.056,.013,brass)
  }
  B(0,.099,0,.105,.009,.05,brass)
  model.parent=world
  const ride=car(0,0,0x124b50,0,false,true)
  ride.visible=false
  model.parent=ride
  const paneMat=new T.MeshStandardMaterial({color:0x769db4,roughness:.16,transparent:true,opacity:.67,side:T.DoubleSide,depthWrite:false})
  const panes=[]
  for(let k of [-1,1]){
    B(.45*k,1.065,-.19,.47,.77,.17,0x20232b)
    B(.45*k,1.4,-.17,.32,.24,.14,0x24252a)
    B(k*.792,1.286,-.844,.058,.638,1.06,0x263646,0,0,k*.135)
    panes.push(B(.804*k,1.274,.495,.026,.651,1.33,paneMat,0,0,.14*k))
    B(.813*k,1.275,1.159,.086,.81,.083,0x164046,-.49,0,k*.154)
    B(.801*k,1.275,-1.39,.113,.84,.13,0x164046,.49,0,k*.15)
  }
  B(0,1.273,1.16,1.62,.769,.031,paneMat,-.49)
  B(0,1.268,-1.384,1.59,.77,.03,0x243546,.49)
  B(0,.958,1.45,1.73,.123,.938,0x124b50)
  B(0,.972,.96,1.61,.111,.363,0x1b2532)
  D(.394,1.108,.799,.167,.063,0x121922,1.1)
  const driver=group(.406,.962,.326);model.parent=driver
  D(0,.112,0,.199,.35,0x202133).scale.z=.155
  D(0,.3,0,.076,.124,0xb87149)
  const driverFace=group(0,.414,0);model.parent=driverFace
  O(0,.008,0,.137,.171,.143,0xd78e58)
  O(0,.111,-.02,.16,.105,.159,0x241d19)
  B(0,.031,.133,.255,.05,.034,0x151218)
  B(0,-.045,.136,.064,.012,.01,0x773628)
  model.parent=driver;D(-.149,.152,.236,.065,.445,0xbd7655,1.65)
  model.parent=ride
  const upperArm=D(0,0,0,.073,1,0x212336),forearm=D(0,0,0,.056,1,0xc57d50),palm=O(0,0,0,.069,.046,.078,0xd68857)
  function limb(o,a,b){
    o.position.lerpVectors(a,b,.5);o.scale.y=a.distanceTo(b);o.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize())
  }
  const headlights=new T.MeshBasicMaterial({color:0xffe6aa})
  for(let k of [-1,1])B(k*.61,.751,2.156,.453,.055,.012,headlights)
  model.parent=S
  function bobby(t,mission){
    ride.visible=mission&&t>-7&&t<12
    if(!ride.visible)return
    let u=clamp((t+7)/7,0,1),v=clamp((t-5.3)/6.7,0,1)
    let X=5.81-38*(1-u)**1.68+38*v**1.72
    ride.position.set(X,streetY(X)+.015,drivingLine(X))
    ride.rotation.set(0,pi/2-Math.atan((drivingLine(X+.02)-drivingLine(X-.02))/.04),0,'YXZ')
    ride.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),gradeAt(X)))
    const open=smooth(.3,1.62,t)*(1-smooth(4.32,5.49,t))
    for(let a of panes){a.position.y=1.274-.68*open;a.visible=open<.99}
    driverFace.rotation.y=1.37*smooth(-.32,.93,t)*(1-smooth(4.31,5.64,t))
    let reach=smooth(1.63,3.06,t)*(1-smooth(3.43,4.35,t))
    const a=vec(.56,1.2,.35),b=vec(.68+.149*reach,1.053+.091*reach,.632-.213*reach),c=vec(.479+.547*reach,1.065+.057*reach,.447-.127*reach)
    limb(upperArm,a,b);limb(forearm,b,c);palm.position.copy(c)
    if(t>1.55&&t<=3.17){
      parcel.visible=true;parcel.position.copy(ride.localToWorld(c.clone().add(vec(0,.1,0))));parcel.rotation.y=0
    }
  }

  // Hände des Spielers
  model.parent=C;let hand=group(.28,-.35,-.52);model.parent=hand;D(0,-.16,0,.065,.37,0xd19370,.45);beer(0,0,0,0x25512a);hand.visible=false
  model.parent=C;let fists=[]
  for(let s of [-1,1]){model.parent=C;let a=group(s*.36,-.4,-.54);model.parent=a;D(0,-.2,0,.061,.41,0xd19370);O(0,0,0,.079,.095,.086,0xd19370);fists.push(a);a.visible=false}

  function choreography(g,i,t,power,{toast,time,x,z}){
    const {root,body,head,arms,legs,bottle}=g
    let own=toast?.g===g,age=own?time-toast.start:0
    let greet=own?smooth(0,.32,age)*(1-smooth(1.95,2.38,age)):0
    let sip=smooth(.79,1.22,age)*(1-smooth(1.63,1.97,age))
    let p=power*(1-greet),hit=(1+Math.cos(t))*.5,side=Math.sin(t*.5),alt=Math.cos(t*.5),pump=Math.sin(t-.5)
    let bend=.11+p*(.13+hit*[.29,.34,.43][i])
    let hop=i===2?p*.14*(1-hit)**2:0
    let height=.103+.809*Math.cos(bend)+hop
    body.position.y=height
    root.position.x=g.x+p*side*[.088,.043,.072][i]
    let turn=Math.atan2(x-g.x,z-g.z)-g.rot
    root.rotation.y=g.rot+greet*Math.atan2(Math.sin(turn),Math.cos(turn))+p*side*[.21,.09,.38][i]
    body.rotation.set(p*(.09+hit*[.17,.08,.28][i]),p*.11*side,p*side*[.066,.04,.17][i])
    head.rotation.x=p*(hit*.28-.08)-sip*.36;head.rotation.y=.14*p*alt
    for(let {hip,knee,shoe,k} of legs){
      let lift=Math.max(0,side*k)**2*p
      let kick=i===1?lift:0
      hip.position.y=height
      hip.rotation.x=-bend-lift*[.14,.91,.35][i]
      hip.rotation.z=k*(.07+p*(i===1?.14*lift:.028))
      knee.rotation.x=bend*2+kick*(.57+.54*alt*k)
      shoe.rotation.x=-hip.rotation.x-knee.rotation.x-kick*.32
    }
    for(let {arm,elbow,k} of arms){
      let reach=k===1?greet:0
      arm.rotation.z=k*(.12+p*[.15+.09*side*k,.27,.68+.23*side*k][i])*(1-reach)
      arm.rotation.x=-.13-p*[.32+.25*k*alt,.43+.68*side*k,1.69+.67*k*alt+.35*pump][i]-reach*(1.31-.59*sip)
      elbow.rotation.x=-.23-p*[.86+.25*pump,.75+.34*k*alt,.48+.41*hit][i]-reach*(.32+1.79*sip)
      if(k===1){bottle.visible=greet>.12;bottle.rotation.x=-arm.rotation.x-elbow.rotation.x-1.04*sip;bottle.rotation.z=-arm.rotation.z}
    }
  }

  function animate(state,{t,w,power,a}){
    const {dance,toast,time,mission,talking,following,active}=state
    fists.forEach((v,i)=>{v.visible=dance&&(!hand.visible||!i);v.position.y=-.22+.13*Math.sin(t+i*pi);v.rotation.z=.3*Math.cos(t+i*pi)})
    let elapsed=toast?time-toast.start:0
    let cheers=smooth(0,.46,elapsed)*(1-smooth(1.86,2.36,elapsed))
    let sip=smooth(.75,1.27,elapsed)*(1-smooth(1.57,1.98,elapsed))
    hand.position.set(.28-.14*cheers-.08*sip,-.35+cheers*.19+.065*sip+a*w*.105*(1-cheers),-.52-.12*cheers+.37*sip)
    hand.rotation.x=1.12*sip
    guests.forEach((g,i)=>{
      if(g!==kloppo||!(mission||talking))choreography(g,i,t,power,state)
    })
    if(active&&following){fists.forEach(f=>f.visible=false);hand.visible=false}
  }
  return {guests,kloppo,hand,fists,ride,parcel,bobby,animate}
}
