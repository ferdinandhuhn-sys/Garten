'use strict';

// Einstiegspunkt: zuerst Szene und Modelle, danach Eingaben und Spielschleife.
const S=new T.Scene(),C=new T.PerspectiveCamera(72,1,.035,250)
const R=new T.WebGLRenderer({antialias:true}),canvas=R.domElement
document.body.append(canvas);S.add(C);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
function resize(){
  R.setPixelRatio(Math.min(devicePixelRatio,1.55))
  R.setSize(innerWidth,innerHeight)
  C.aspect=innerWidth/innerHeight
  C.updateProjectionMatrix()
}
window.addEventListener('resize',resize)
resize()

const skyLights=createSky(S)
const tools=createModelTools()
const env=createWorld(S,tools,skyLights)
const updateChef=createChef(S,tools,env)
const partyLight=env.createPartyLight()
const actors=createCharacters(S,C,tools,env)
const ui=createUI(C,actors)
const audioFX=createEffects(C,actors)
const game=createGameplay(C,canvas,env,actors,ui,audioFX)
const lighting=createLighting(S,C,tools,env,skyLights,partyLight,actors.ride)

// Eine gemeinsame, pausierbare Zeitbasis für Tänze, Kamera und Licht.
function rhythm(ms,{beatSeconds,active,started,dance}){
  const sec=beatSeconds+(active?Math.max(0,ms-started)/1000:0) // 160 BPM, unabhängig von der Bildrate
  const offset=.012+.041*smooth(12,33,sec)+.024*smooth(60,68,sec)-.023*smooth(112,124,sec)
  let t=(sec-offset)*2*pi/.375,w=-Math.cos(t)
  let power=active?1:0
  for(let [lo,hi] of [[13,34],[54,67],[81,83],[118,124],[136,160],[195,202],[257,263]])power*=1-.69*smooth(lo-.3,lo+.35,sec)*(1-smooth(hi-.7,hi,sec))
  let a=dance?(power||.28):0
  return {t,w,power,a}
}

let last=0
function frame(ms){
  requestAnimationFrame(frame)
  const frameDelta=Math.min(.16,Math.max(0,(ms-last)/1000))
  const dt=Math.min(.04,frameDelta)
  last=ms

  game.step(dt,frameDelta)
  const state=game.getState()
  env.updateDoors(dt,state)
  const beat=rhythm(ms,state)
  game.updateCamera(dt,beat)
  audioFX.soundScene(state)
  actors.animate(state,beat)
  ui.update(state)
  updateChef(state.time)
  lighting(frameDelta,beat,state)
  R.render(S,C)
}
frame(0)
