'use strict';

// Lokale Möbelachsen: u entlang der Breite, v zur Vorderseite. Alle Höhen
// beziehen sich auf den fertigen Fußboden. Auch gedrehte Grundflächen werden
// in genau demselben Koordinatensystem für die Kollisionen eingetragen.
function furnishFloor(k,Y,{B,D,obj},block){
  const oak=0xc39868, ash=0xe0c49c, walnut=0x684938, enamel=0xf5f4ed
  const steel=0x9ca5a6, slate=0x424e56, linen=0xe0dacf, teal=0x496a6d
  const pair=[-1,1]

  function local(x,z,yaw=0){
    const c=Math.cos(yaw),s=Math.sin(yaw)
    const X=(u,v)=>x+u*c+v*s, Z=(u,v)=>z-u*s+v*c
    return {
      box(u,b,v,w,h,d,color){
        B(X(u,v),Y+b+h/2,Z(u,v),w,h,d,color,0,yaw)
      },
      post(u,b,v,r,h,color){
        D(X(u,v),Y+b+h/2,Z(u,v),r,h,color)
      },
      disc(u,h,v,r,depth,color){
        const face=D(X(u,v),Y+h,Z(u,v),r,depth,color)
        face.rotation.set(pi/2,yaw,0,'YXZ')
      },
      bowl(u,b,v,w,h,d){
        // Offene Keramik mit umlaufendem Rand für Becken und Badewanne.
        const profile=[[0,0],[.31,0],[.45,.49],[.5,.91],[.48,1],[.423,1],[.40,.89],[.34,.43],[.24,.23],[0,.23]]
        const geometry=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),24)
        obj(geometry,X(u,v),Y+b,Z(u,v),w,h,d,enamel,0,yaw)
        this.post(u,b+.23*h,v,.023,.004,steel)
      },
      solid(w,d,u=0,v=0){
        block(X(u,v),Z(u,v),w,d,yaw)
      }
    }
  }

  function tap(f,h,v){
    f.post(0,h,v,.021,.18,steel)
    f.box(0,h+.142,v+.064,.035,.038,.153,steel)
    f.post(0,h+.12,v+.124,.017,.03,steel)
  }

  function basin(x,z,yaw=0,w=.61,d=.465){
    const f=local(x,z,yaw)
    f.box(0,0,-.045,w*.55,.66,d*.57,white)
    f.box(0,.655,-d*.4,w*.84,.187,d*.2,enamel)
    f.bowl(0,.633,.032,w,.21,d-.064)
    tap(f,.842,-d*.402)
    f.solid(w,d)
  }

  function toilet(x,z,yaw,bidet=false){
    const f=local(x,z,yaw)
    f.box(0,0,-.027,.255,.24,.348,white)
    f.bowl(0,.202,.048,.399,.207,.506)
    if(bidet){
      f.box(0,0,-.209,.276,.402,.163,enamel)
      tap(f,.402,-.248)
    }else{
      f.box(0,0,-.224,.387,.803,.155,white)
      f.box(0,.803,-.224,.404,.027,.169,enamel)
      f.post(0,.83,-.224,.032,.006,steel)
    }
    f.solid(.404,.61)
  }

  function shower(x,z,yaw){
    const f=local(x,z,yaw)
    // Offener Einstieg: Die flache Duschtasse ist betretbar.
    f.box(0,0,0,.84,.026,.84,enamel)
    for(const a of pair){
      f.box(.407*a,.026,0,.025,.02,.84,white)
      f.box(0,.026,.407*a,.791,.02,.025,white)
    }
    f.post(0,.026,-.262,.055,.005,steel)
    for(const a of pair)f.box(.102*a,1.023,-.423,.04,.04,.064,steel)
    f.box(0,1.017,-.39,.283,.053,.065,steel)
    f.post(0,1.064,-.374,.016,.998,steel)
    f.box(0,1.923,-.41,.039,.037,.09,steel)
    f.box(0,2.035,-.229,.029,.026,.31,steel)
    f.post(0,2.004,-.084,.111,.035,steel)
    f.post(0,2,-.084,.095,.005,slate)
  }

  function counter(x,z,yaw,w,d,h,n,color,top){
    const f=local(x,z,yaw)
    f.box(0,0,-.03,w-.075,.095,d-.08,walnut)
    f.box(0,.095,-.018,w-.016,h-.14,d-.036,walnut)
    f.box(0,h-.045,0,w,.045,d,top)
    for(let i=0;i<n;i++){
      const u=(i+.5)*w/n-w/2
      f.box(u,.10,d/2-.022,w/n-.011,h-.15,.032,color)
      f.box(u,Math.min(1.06,h-.148),d/2+.011,.136,.021,.038,steel)
    }
    f.solid(w,d)
    return f
  }

  function table(x,z,yaw,w,d,h){
    const f=local(x,z,yaw)
    for(const a of pair)for(const b of pair)
      f.box(a*(w/2-.059),0,b*(d/2-.059),.056,h-.054,.056,walnut)
    f.box(0,h-.054,0,w,.054,d,oak)
    f.solid(w,d)
  }

  function chair(x,z,yaw){
    const f=local(x,z,yaw)
    for(const a of pair){
      f.box(a*.166,0,.162,.04,.422,.04,walnut)
      f.box(a*.166,0,-.179,.04,.835,.04,walnut)
    }
    f.box(0,.408,0,.412,.073,.397,teal)
    f.box(0,.603,-.178,.403,.246,.05,teal)
    f.solid(.412,.403)
  }

  function bed(x,z,double,reverse,color){
    const f=local(x,z,reverse?pi:0),d=double?1.83:.94
    f.box(0,0,0,1.899,.235,d-.1,walnut)
    f.box(0,.235,0,2,.119,d,oak)
    f.box(-.981,.354,0,.038,.4,d,oak)
    f.box(.019,.354,0,1.962,.183,d-.022,white)
    for(const a of double?[-.451,.451]:[0]){
      f.box(.277,.537,a,1.374,.092,.889,color)
      f.box(-.343,.629,a,.161,.018,.886,linen)
      f.box(-.671,.537,a,.438,.117,.676,enamel)
    }
    f.solid(2,d)
  }

  function nightstand(x,z,w=.398){
    counter(x,z,0,w,.386,.468,1,ash,oak)
  }

  if(k===0){
    // UG: Sauna, Arbeiten 014 und beide Kellerräume haben im Plan keine
    // eingezeichneten Möbel. Insbesondere bleibt Keller 036 völlig frei.
    shower(.173,-1.96,pi)
    toilet(1.115,-1.83,pi)
    basin(1.923,-1.766,pi)

    // Heizung 024: Heizgerät und der im Plan angeschlossene Abzug.
    const heater=local(2.64,3.456)
    heater.box(0,0,0,.63,.079,.88,slate)
    heater.box(0,.079,0,.605,1.32,.851,0xb05b45)
    heater.box(0,1.399,0,.655,.052,.894,steel)
    heater.box(0,1.102,.432,.541,.205,.037,slate)
    heater.disc(-.156,1.199,.457,.053,.024,enamel)
    heater.disc(.152,1.199,.457,.043,.024,steel)
    heater.post(0,1.451,-.281,.104,.798,steel)
    heater.box(0,2.127,-.663,.19,.19,.826,steel)
    heater.solid(.655,.894)
    const duct=local(1.565,2.433)
    duct.box(0,0,0,.806,2.71,.48,0xb8b3a5)
    duct.box(.737,2.127,0,.74,.194,.188,steel)
    duct.solid(.806,.48)

    // HWR 019: Trockner, Waschmaschine und Ausguss in einer Reihe.
    for(const x of [1.393,2.016]){
      const f=local(x,5.975)
      f.box(0,0,0,.56,.05,.54,slate)
      f.box(0,.05,0,.598,.807,.604,enamel)
      f.box(0,.719,.304,.58,.104,.016,steel)
      f.disc(.173,.77,.319,.035,.023,slate)
      f.box(-.139,.736,.315,.207,.057,.014,white)
      f.disc(0,.415,.315,.215,.041,steel)
      f.disc(0,.415,.34,.173,.013,x<1.6?slate:0x344c5a)
      f.solid(.598,.647)
    }
    basin(2.856,5.911,0,.68,.51)
    return
  }

  // Der zweizügige Schornstein ist in Wohnraum und Kind 211 eingezeichnet.
  const flue=local(1.59,k===1?2.708:2.537)
  flue.box(0,0,0,.678,k===1?2.699:2.86,.47,0xd7cec0)
  flue.solid(.678,.47)

  if(k===1){
    // Küche 104: L-Zeile mit Herd links und Spüle unter dem Straßenfenster.
    const stove=counter(-4.422,7.208,pi/2,3.09,.6,.901,5,0xa2b4ad,linen)
    stove.box(0,.901,0,.559,.017,.522,slate)
    for(const a of pair)for(const b of pair)stove.post(.135*a,.918,.119*b,.098,.006,dark)
    const sink=counter(-3.247,8.448,pi,1.747,.601,.901,3,0xa2b4ad,linen)
    sink.box(.266,.901,0,1.15,.016,.5,steel)
    sink.box(.546,.917,.028,.473,.004,.364,slate)
    for(let j=0;j<8;j++)sink.box(.21-j*.065,.917,.017,.021,.009,.38,0xc8cdcd)
    const faucet=local(-3.792,8.448,pi)
    tap(faucet,.917,-.19)

    // Essen 105: vier seitliche und zwei Stirnplätze.
    table(-3.059,3.811,0,.866,1.427,.766)
    for(const a of pair){
      for(const b of pair)chair(-3.059+a*.699,3.811+b*.331,-a*pi/2)
      chair(-3.059,3.811+a*.979,a>0?pi:0)
    }

    // Wohnen 106: Schrankzeilen an den Außenwänden, Sitzgruppe diagonal im Erker.
    counter(-4.454,.796,pi/2,1.777,.522,.802,3,ash,oak)
    counter(4.435,1.246,-pi/2,3.341,.557,1.84,6,ash,oak)
    const sofa=local(1.566,-.586,pi/4)
    sofa.box(-1.026,0,0,2.861,.261,.815,teal)
    sofa.box(0,0,1.054,.812,.261,1.293,teal)
    sofa.box(-1.026,.261,-.34,2.861,.574,.135,teal)
    sofa.box(.337,.261,.714,.14,.574,1.972,teal)
    for(let i=0;i<4;i++)sofa.box(-.067-i*.681,.261,.068,.672,.192,.675,0x628385)
    for(let i=0;i<2;i++)sofa.box(-.068,.261,.73+i*.646,.674,.192,.635,0x628385)
    sofa.solid(2.861,.815,-1.026,0)
    sofa.solid(.812,1.293,0,1.054)
    table(1.425,1.046,pi/4,1.305,.702,.439)
    const seat=local(2.187,1.731,pi/4)
    seat.box(0,0,0,.715,.295,.755,teal)
    seat.box(0,.295,0,.715,.155,.75,0x628385)
    seat.box(0,.45,.307,.715,.366,.141,teal)
    seat.solid(.715,.755)

    // Gäste-WC 100, DU/WC 103 und Schlafen 108.
    basin(.521,7.884,-pi/2,.461,.396)
    toilet(.414,8.452,-pi/2)
    basin(3.947,3.311)
    shower(2.59,4.611,pi)
    toilet(3.624,4.739,pi,true)
    toilet(4.313,4.739,pi)
    bed(2.112,7.066,true,false,0x718980)
    for(const z of [5.901,8.226])nightstand(1.171,z,.32)
    counter(4.419,6.767,-pi/2,2.958,.593,2.219,5,ash,oak)
    return
  }

  // DG: drei Einzelbetten quer unter der Schräge, Schrankwände und Arbeitsplätze.
  bed(-3.684,-.765,false,false,0x557886)
  bed(3.676,-.765,false,true,0x9b6b57)
  bed(-1.933,8.203,false,true,0x6a8275)
  for(const [x,z] of [[-4.348,-.047],[4.347,-.047],[-1.185,7.396]])nightstand(x,z)
  counter(-3.619,3.351,pi,2.113,.59,2.032,4,ash,oak)
  counter(3.683,3.351,pi,2.014,.59,2.032,4,ash,oak)
  counter(-3.619,4.09,0,2.113,.59,2.032,4,ash,oak)
  for(const [x,z,side] of [[-.467,1.19,-1],[4.291,1.485,-1],[-4.291,6.654,1]]){
    table(x,z,0,.739,1.424,.754)
    chair(x+side*.635,z,-side*pi/2)
  }

  // Bad 202: Dusche und WC an der Trennwand, zwei Waschplätze, diagonale Wanne.
  toilet(3.351,4.102,0)
  shower(4.27,4.221,0)
  for(const z of [5.564,6.479])basin(2.405,z,pi/2,.612,.481)
  const bath=local(3.806,7.676,pi/4)
  bath.bowl(0,0,0,1.882,.571,.924)
  // Abgestufte Grundfläche statt eines sperrigen, achsparallelen Kastens.
  bath.solid(1.1,.89)
  for(const a of pair)bath.solid(.35,.545,.714*a)
}
