'use strict';

// Die Etage ist ein Zustand, keine Schätzung aus der Augenhöhe. Nur an den
// offenen Laufenden wechselt die Ebene. Auch der Rückweg benutzt dieselben Kanten.
function createNavigation(env,guests){
  const {levels,walls,lawn,run,rise,edge,extraDepth,driveway,pavement,north,south,barriers}=env
  const {left,right,entry,top,bottom,turn}=stairs
  const lintels=[...env.doors,...env.passages]
  const radius=.17,foot=edge+12*run
  const onSteps=z=>z>=-5.235&&z<=-4.005
  const onDeck=(x,z)=>z>=-3.72
    ? x>=-4.9675&&x<=2.61
    : z>=-6.9&&x>=-4.74&&x<edge
  const stairTop=x=>levels[1]-(1+Math.floor((x-edge)/run))*rise
  const inShed=(x,z)=>x>=shedBounds.front&&x<=shedBounds.back&&z>=shedBounds.left&&z<=shedBounds.right
  const threshold=(x,z)=>x>=shedBounds.threshold&&x<shedBounds.front&&Math.abs(z-shedBounds.doorZ)<=shedBounds.doorWidth/2

  function blocked(k,x,z){
    for(const [a,b,w,d,c,s] of walls[k]){
      // Kreis gegen gedrehtes Rechteck: gerundete Ecken statt unsichtbarer
      // Rechtecke um die schräge Sitzgruppe, Wanne und die Erkerfenster.
      const dx=x-a,dz=z-b
      const u=Math.max(0,Math.abs(c*dx-s*dz)-w)
      const v=Math.max(0,Math.abs(s*dx+c*dz)-d)
      if(u*u+v*v<radius*radius)return true
    }
    return false
  }

  function gardenHeight(x,z){
    if(inShed(x,z)||threshold(x,z))return shedBounds.floor
    if(z>=10)return pavement(x,z)
    if(x>=4.99&&z>=-1.45){
      if(z>=.95)return driveway(z)
      if(z>=.31)return z>=.63?.705:.545
      return x<5.31?.225:.385
    }
    if(x>=5.42&&x<=6.94&&z>=-1.79)return .225
    const front=z+2.5+extraDepth(x)
    if(front<=-5){
      if(x>=3.75&&x<=(z> -10.5?4.75:5.75)&&z>=-15.5)return .555
      return lawn
    }
    // Abdeckung der niedrigen Stützmauer und die zwei eingelassenen Tritte.
    if(x>=3.65&&x<=4.85){
      if(front<=-4.36)return front<=-4.68?.385:.225
    }else if(front<=-4.71)return lawn
    return levels[0]
  }

  function outsideBlocked(x,z){
    if(z>=10){
      if(Math.abs(x)>40||z>north(x)+1.78||z<south(x)-2.1&&(x< -5.1||x>7.72))return true
      if(Math.abs(x+.545)<.21&&Math.abs(z-10.365)<.21)return true
      return barriers.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)
    }
    if(x< -8.34||x>8.3||(z< -15.02&&!inShed(x,z)))return true
    if(x< -4.92&&z>-.37&&(x< -6.62||z>3.64))return true
    if(x>=4.91&&z>=-1.45){
      if(z>=.95){
        if(x>7.77)return true
        for(const binZ of [1.02,1.8,2.58])if(Math.abs(x-7.42)<.47&&Math.abs(z-binZ)<.48)return true
      }else if(z>-.12){
        if(x<5.69||x>6.63)return true
      }else if(x>6.86)return true
    }
    if(x>6.83&&z< -1.45&&z> -9.03)return true
    if(x>8.11&&z< -11.73)return true
    if(Math.hypot(x-6.53,z+9.16)<.39||Math.hypot(x-7.58,z+10.60)<.44)return true
    if(Math.abs(z+11.06)<.59&&x>2.58&&x<4.19)return true
    if(Math.hypot(x+7.25,z+9.3)<.68||Math.hypot(x+6.01,z+12.69)<.52||Math.hypot(x+3,z+8.5)<.7)return true
    if(Math.hypot(Math.max(0,Math.abs(x+1.01)-.88),z+4.89)<.73)return true
    if(Math.hypot(x-.79,z+4.12)<.49)return true
    for(const seat of [-3.04,-4.13]){
      const dx=x-seat,dz=z+4.5
      if(Math.abs(dx*.946+dz*.326)<.525&&Math.abs(dz*.946-dx*.326-.03)<.554)return true
    }
    if(Math.hypot(x+4.59,z+6.72)<.275||Math.hypot(x-1.04,z+6.72)<.275)return true
    // Seitlicher Zugang unter dem hohen Teil der Außentreppe bleibt frei.
    if(x>1.79&&x<foot&&onSteps(z))return true
    return false
  }

  function advance(from,x,z,feet=from.h){
    if(env.doorSystem.blocks(from,x,z,feet))return null
    let {level:k,flight:f}=from
    const straight=x>=left+radius&&x<=right-radius
    const aperture=z>=top&&z<bottom
    const inside=x>=left&&x<=right&&aperture
    if(f<0){
      if(k===0&&from.z>=bottom&&inside&&straight)f=0
      else if(k>0&&from.z<top&&inside&&straight)f=k-1
      else if(k===1&&from.x<entry&&x>=entry&&z>=turn+radius&&z<bottom-radius)f=1
      else if(k===1&&from.x<edge&&x>=edge&&onSteps(z))f=2
      else if(k===0&&x>=edge&&x<foot&&onSteps(z)&&
              (from.x>=foot||!onSteps(from.z))&&stairTop(x)<=Math.max(feet,from.h+.24))f=2
    }
    if(f===0||f===1){
      if(z<top&&straight){k=f+1;f=-1}
      else if(f===0&&z>=bottom&&straight){k=0;f=-1}
      else if(f===1&&x<entry&&z>turn){k=1;f=-1}
      else{
        if(!aperture||x>right-radius)return null
        if(f===0&&!straight)return null
        if(f===1){
          if(z>bottom-radius)return null
          if(Math.hypot(Math.max(0,x-left),Math.max(0,z-turn))<radius+.026)return null
        }
        return {x,z,level:k,flight:f,h:stairs.height(levels,f,x,z)}
      }
    }
    // Offene Kanten am Gartendeck und an den Stufen: beim Verlassen auf
    // den Boden darunter fallen, statt gegen das frühere Geländer zu laufen.
    let drop=false
    if(f===2){
      if(!onSteps(z)){k=0;f=-1;drop=true}
      else if(x<edge){k=1;f=-1}
      else if(x>=foot){k=0;f=-1}
      else return {x,z,level:k,flight:f,h:stairTop(x)}
    }
    if(k===1&&z< -1.52&&!onDeck(x,z)){
      k=0
      drop=true
    }
    // Die vier Eingangsstufen überbrücken den Niveauunterschied zum Vorplatz.
    const porch=x>=-2.48&&x<=-.56&&z>=8.99&&z<10.165
    if(porch&&x< -2.14&&z<9.36)return null
    if(porch)k=1
    else if(z>=10.165)k=0
    if(blocked(k,x,z))return null
    if(inside)return null
    if(k===0){
      if(x>left-radius&&x<right+radius&&z>top-radius&&z<bottom&&!straight)return null
      if(z<top&&z>top-radius&&x>left-radius&&x<right+radius)return null
      if(x> -4.92&&x<4.92&&z>8.99&&z<10)return null
      if(outsideBlocked(x,z))return null
      for(const g of guests){
        const d=Math.hypot(x-g.x,z-g.z)
        if(d<.47&&Math.abs(g.root.position.y-from.h)<1.9&&d<Math.hypot(from.x-g.x,from.z-g.z))return null
      }
    }else if(k===1){
      if(z>=8.99&&!porch)return null
      if(z>turn-radius&&z<bottom&&x>entry-radius&&x<=right&&!((z>=turn+radius&&z<bottom-radius)&&x<entry))return null
      if(z>=top&&z<turn&&x>=left-radius&&x<left)return null
    }else{
      if(z< -1.52||z>=9||Math.abs(x)>4.968)return null
      if(z>=4.57-radius&&z<bottom+radius&&x>entry-radius&&x<right+radius)return null
      if(z>=top&&z<4.57&&x>left-radius&&x<right+radius)return null
    }
    let h=k===0?gardenHeight(x,z):levels[k]
    if(porch)h=driveway(10)+clamp(4-Math.floor((z-9.006)/.29),1,4)*(levels[1]-driveway(10))/4
    // Vom Rasen darf man auf die Terrasse hinuntergehen. In Gegenrichtung
    // sind die Stufen oder ein Sprung über die tatsächliche Mauerkante nötig.
    if(k===0&&z< -7){
      if(h-from.h>.265&&feet<h)return null
    }else if(!drop&&Math.abs(h-from.h)>.265)return null
    return {x,z,level:k,flight:f,h}
  }

  // Freie Höhe über der Standfläche, nicht über einer geschätzten Etage.
  function ceiling({x,z,level,flight,h}){
    if(flight===0&&z<top+.18)return levels[1]+2.09
    if(flight>=0)return h+2.49
    if(lintels.some(d=>Math.abs(h-d.y)<.26&&Math.abs(x-d.x)<(d.side?.22:d.w/2)&&Math.abs(z-d.z)<(d.side?d.w/2:.22)))return h+2.10
    if(level===2){
      // Über der Loggia liegt der Quergiebel, nicht die tiefe Hauptdachschräge.
      if(Math.abs(x)<1.855&&z<.85)return Math.min(8.69,10.54-Math.abs(x))
      return Math.min(8.69,10.715-Math.abs(z-3.74)*.70021)
    }
    if(level===1){
      if(z>8.57)return 5.05
      if(z>1.78&&z<2.8&&x<-.53||z>5.28&&z<5.64&&x< -2.247)return levels[2]-.38
      if(z< -1.85)return Infinity
      return levels[2]-.18
    }
    if(inShed(x,z)||threshold(x,z))return shedBounds.ceiling
    if(x> -1.39&&x< -.96&&Math.abs(z-3.01)<.64)return levels[0]+2.21
    if(x>1.78&&x<2.92&&z>2.16&&z<3.12)return 2.185
    if(x>4.98&&z>2.8&&z<9.5)return 4.49
    if(z< -3.72&&onDeck(x,z))return 2.56
    if(x>=edge&&x<1.92&&onSteps(z))return levels[1]-Math.ceil((x-edge)/run)*rise-.17
    if(Math.abs(x)<4.92&&z<9&&(z>=-1.52||x<2.61&&z>=-3.72))return levels[1]-.18
    return Infinity
  }
  function walkHeight({x,z,level,flight,h}){
    if(flight===0||flight===1)return stairs.walkHeight(levels,flight,x,z)
    if(flight===2)return mix(levels[1],levels[0],(x-edge)/(foot-edge))
    if(level===1&&z>=8.99)return mix(levels[1],driveway(10),clamp((z-9.14)/1.025,0,1))
    return h
  }
  return {advance,ceiling,gardenHeight,walkHeight}
}
