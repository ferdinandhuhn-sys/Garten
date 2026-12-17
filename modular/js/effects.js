'use strict';

// Ausschließlich synthetische Spielgeräusche. Erst bei Spielstart initialisieren.
function createEffects(C,{ride,parcel}){
  let audio,out
  function resume(){
    if(!audio){audio=new AudioContext();out=audio.createGain();out.gain.value=.5;out.connect(audio.destination)}
    audio.resume()
  }
  // Motor, electric window and the small wooden knock at the end.
  let effects,knocked=false
  function soundScene({active,mission,clock,arrival,home,done}){
    if(!audio||!active)return
    if(mission&&!effects){
      function tone(hz,type){
        const node=audio.createOscillator(),level=audio.createGain()
        node.type=type;node.frequency.value=hz;level.gain.value=0;node.connect(level).connect(out);node.start()
        return {node,level}
      }
      effects=[tone(65,'triangle'),tone(130,'sine'),tone(431,'sine')]
    }
    if(!effects)return
    let now=audio.currentTime,t=clock-arrival,d=ride.position.distanceTo(C.position)
    let drive=smooth(.08,3.8,Math.abs(t-clamp(t,0,5.27))),amp=ride.visible?.107/(1+.071*d*d):0
    let motor=52+58*drive+1.6*Math.sin(clock*10)
    let win=smooth(.26,.41,t)*(1-smooth(1.38,1.63,t))-smooth(4.29,4.52,t)*(1-smooth(5.35,5.56,t))
    effects.forEach(({node,level},i)=>{
      node.frequency.setTargetAtTime(i===2?415+win*36:motor*(i+1),now,.041)
      level.gain.setTargetAtTime(amp*[1,.41,Math.abs(win)*.105][i],now,.069)
    })
    if(clock>home+1.24&&!knocked){
      knocked=true
      for(let hz of [214,486]){
        const o=audio.createOscillator(),gain=audio.createGain()
        o.frequency.value=hz;gain.gain.setValueAtTime(.14/(1+C.position.distanceTo(parcel.position)),now);gain.gain.exponentialRampToValueAtTime(.0001,now+.137)
        o.connect(gain).connect(out);o.start();o.stop(now+.15)
      }
    }
    if(done){effects.forEach(({node})=>node.stop(now+.3));effects=null}
  }
  function clink(){
    for(let hz of [1280,1930,2870,3910]){
      let o=audio.createOscillator(),v=audio.createGain(),now=audio.currentTime
      o.frequency.value=hz;v.gain.setValueAtTime(.043,now);v.gain.exponentialRampToValueAtTime(.0001,now+.41)
      o.connect(v).connect(audio.destination);o.start();o.stop(now+.43)
    }
  }
  return {resume,suspend:()=>audio?.suspend(),soundScene,clink}
}
