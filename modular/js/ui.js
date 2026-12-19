'use strict';

// DOM-Elemente und Darstellung. Spielentscheidungen bleiben in gameplay.js.
function createUI(C,{guests,kloppo,hand}){
  const byId=id=>document.getElementById(id)
  const chat=byId('chat'),statusLine=byId('statusLine'),nameTag=byId('nameTag'),phaseBtn=byId('phase')
  const menu=document.querySelector('main'),btn=byId('start'),hud=document.querySelector('aside'),hint=document.querySelector('footer'),dot=byId('dot')
  const options=byId('options'),fps=byId('fpsLimit'),storageKey='gartenfrequenz.fpsLimit'
  try{
    const saved=localStorage.getItem(storageKey)
    if(Array.from(fps.options).some(option=>option.value===saved))fps.value=saved
  }catch{/* Ohne Browserspeicher gilt die Auswahl für diese Sitzung. */}
  let fpsLimit=Number(fps.value)
  fps.onchange=()=>{
    fpsLimit=Number(fps.value)
    try{localStorage.setItem(storageKey,fps.value)}catch{/* Speicherung ist optional. */}
  }
  byId('optionsButton').onclick=()=>options.showModal()
  options.onkeydown=e=>e.stopPropagation()
  const styles=['Groove','Hakken','Eskalation']
  let night=false
  function toggleNight(){
    night=!night
    phaseBtn.setAttribute('aria-pressed',String(night))
    phaseBtn.children[0].classList.toggle('on',!night)
    phaseBtn.children[1].classList.toggle('on',night)
    byId('watch').textContent=night?'23.30 UHR':'15.30 UHR'
  }
  phaseBtn.onclick=e=>{const side=e.target.closest('span');if(!side||side!==phaseBtn.children[+night])toggleNight();phaseBtn.blur()}

  function showGame(talking){
    chat.hidden=!talking
    menu.hidden=true
    hud.hidden=hint.hidden=dot.hidden=false
  }
  function showMenu(){
    chat.hidden=nameTag.hidden=statusLine.hidden=true
    menu.hidden=false
    btn.textContent='Weiterfeiern　↗'
    hud.hidden=hint.hidden=dot.hidden=true
  }
  function roomName({flight,level,x,z}){
    if(flight>=0)return flight===2?'Außentreppe':'Treppenhaus'
    if(level===0){
      const room=z< -1.45?(x< -2.77?'Sauna 035':x<-.315?'Flur 016':'Dusche / WC 003'):
        z<2.12?(x<-.265?'Fitnessraum 036':'Arbeiten 014'):
        x< -1.433?(z<3.62?'Fitnessraum 036':'Keller 037'):
        x>.9675?(z<5.575?'Heizung 024':'Hauswirtschaft 019'):'Vorraum 033'
      return 'Keller　 /　 '+room
    }
    if(level===1){
      const room=z< -1.4?'Terrasse':x< -2.247&&z>5.45?'Küche 104':
        x<-.53&&z>=1.98&&z<5.45?'Essen 105':z<3.01?'Wohnen 106':
        x>2.067&&z<5.13?'Dusche / WC 103':x>.91&&z>5.13?'Schlafen 108':
        z>7.53&&x>-.81?'WC 100':x>-.53&&z<5.13?'Flur 116':'Diele 115'
      return 'EG　 /　 '+room
    }
    const room=z<-.54&&Math.abs(x)<1.93?'Loggia':
      z<2.86||z<3.72&&Math.abs(x)>2.08?(x<0?'Kind 210':'Kind 211'):
      x< -2.085||x<-.8&&z>4.57?'Kind 212':x>2.09?'Bad 202':z>7.52?'Podest':'Galerie 228'
    return 'DG　 /　 '+room
  }

  function update(state){
    const {active,dance,beers,x,y,z,toast,following,talking,mission,sceneTitle,done,buddy,atTable,canSpeak}=state
    if(!active)return
    hud.innerHTML='<b>Gartenfrequenz</b>'+(dance?'　 •　 Tanzmodus':'')+(beers?'　 ·　 '+beers+' Bier':'')
    const cheers=['Prost!','Auf die Fritten!','Alle kauen, keiner isst!']
    if(z>=10)hint.textContent='V　Zum Garten　 ·　 Shift　Sprint　 ·　 Esc　Pause'
    else if(state.flight>=0||state.level>0||Math.abs(x)<4.92&&z<9&&(z> -1.52||x<2.61&&z> -3.72))hint.textContent=roomName(state)+'　 ·　 4–6　Etage wechseln　 ·　 V　Straße / Garten'
    else if(atTable||hand.visible)hint.textContent='E　'+(hand.visible?'Getränk weglegen':'Getränk nehmen')+'　 ·　 T　Tanzen'
    else hint.textContent='T　Tanzen　 ·　 Esc　Pause'

    dot.hidden=following||talking
    hint.hidden=talking
    statusLine.hidden=!mission
    if(mission)statusLine.textContent=sceneTitle
    if(following){
      hint.textContent='C　Selbst laufen　 ·　 N　Tag / Nacht'
    }else if(mission)hint.textContent='C　Kloppo folgen　 ·　 N　Tag / Nacht'
    else if(!done&&canSpeak)hint.textContent='Q　Mit Kloppo sprechen'+(buddy?'　 ·　 F　Anstoßen mit '+buddy.name:'')
    else if(buddy)hint.textContent='F　Mit '+buddy.name+' anstoßen　 ·　 '+styles[guests.indexOf(buddy)]
    else if(!done&&!toast&&state.level===0&&z< -6.9&&Math.hypot(x-kloppo.x,z-kloppo.z)>2.55)hint.textContent='Geh zu Kloppo　 ·　 Weißes Shirt, hellblaue Jeans　 ·　 Q　Sprechen'
    if(state.door){
      const d=state.door
      hint.textContent=d.blocked?'Zum Schließen einen Schritt zurückgehen':'F　'+d.name+(d.open?' schließen':' öffnen')
    }
    if(toast)hint.textContent=cheers[guests.indexOf(toast.g)]

    // Namensschild erst nach der Kameraaktualisierung in Bildschirmkoordinaten umrechnen.
    let target=buddy||(!mission&&!done&&canSpeak?kloppo:null)
    if(!target&&!mission&&!done&&Math.hypot(x-kloppo.x,z-kloppo.z)<8.6&&y<1&&z< -5.2)target=kloppo
    nameTag.hidden=true
    if(target&&!following&&!toast&&!talking){
      C.updateMatrixWorld()
      const q=target.root.position.clone();q.y+=2.08;q.project(C)
      if(q.z>0&&q.z<1&&Math.abs(q.x)<.96&&q.y<.89&&q.y>-.7){
        nameTag.textContent=target.name;nameTag.hidden=false
        nameTag.style.left=(q.x+1)*50+'%';nameTag.style.top=(1-q.y)*50+'%'
      }
    }
  }
  return {showGame,showMenu,update,toggleNight,get night(){return night},get fpsLimit(){return fpsLimit},
    onStart(play){btn.onclick=play},showChat(visible){chat.hidden=!visible}}
}
