'use strict';

// Gemeinsame Mathematik, Farben und Modellierung mit einem Material-Cache.
const T=THREE, pi=Math.PI
const white=0xeeeae0,wood=0x915332,dark=0x252d36,beam=0xdedbd4,glass=0x496579
const mix=T.MathUtils.lerp,clamp=T.MathUtils.clamp
const vec=(...a)=>new T.Vector3(...a),up=vec(0,1,0)
const smooth=(a,b,t)=>T.MathUtils.smoothstep(t,a,b)

// parent ist die aktuelle Baugruppe, nicht zwingend die sichtbare Szene.
function createModelTools(){
  const world=new T.Group(),model={parent:world}
  const box=new T.BoxGeometry(),ball=new T.DodecahedronGeometry(1,0),tube=new T.CylinderGeometry(1,1,1,12),mats={}
  function obj(g,x,y,z,w,h,d,c,rx=0,ry=0,rz=0){let a=new T.Mesh(g,c.isMaterial?c:(mats[c]??=new T.MeshStandardMaterial({color:c})));a.scale.set(w,h,d);a.position.set(x,y,z);a.rotation.set(rx,ry,rz);a.castShadow=a.receiveShadow=true;model.parent.add(a);return a}
  let B=(...a)=>obj(box,...a),O=(...a)=>obj(ball,...a),D=(x,y,z,r,h,c,...a)=>obj(tube,x,y,z,r,h,r,c,...a)
  function group(x,y,z){let a=new T.Group();a.position.set(x,y,z);model.parent.add(a);return a}
  function beer(x,y,z,c){D(x,y+.105,z,.048,.21,c);D(x,y+.235,z,.023,.12,c);D(x,y+.11,z,.05,.09,0xffe6b1);D(x,y+.29,z,.026,.018,0xec6636)}
  return {world,model,box,obj,B,O,D,group,beer}
}
