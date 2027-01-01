import * as T from './vendor/three.module.js';
import {celMaterial,inkEdges,boxSurfaceUV} from './cel.js?v=0.37.0';
import {ROWS,MODES,shown} from './settings.js?v=0.37.0';

// A wooden board that comes to you, in any room. Every row has a − and a + to touch or point at.
const CREDITS=['MIDNIGHT PARCEL SERVICE','','Made by fefalab','Built with the help of Claude and ChatGPT','','3D engine: three.js, MIT license','All sounds and music are made by the game itself','','Thank you for working the night shift.'];
export function createSettingsBoard({onStep,onClose}){
 const root=new T.Group();root.position.set(0,1.68,-.34);root.rotation.x=-.03;root.scale.setScalar(.94);root.visible=false;
 const W=.98,H=.96,frame=new T.BoxGeometry(W+.08,H+.08,.03);boxSurfaceUV(frame,W,H,.03);const wood=new T.Mesh(frame,celMaterial('#6b4f38','wood'));wood.position.z=-.018;root.add(wood);inkEdges(wood,.005);
 const canvas=document.createElement('canvas');canvas.width=1180;canvas.height=1156;const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8;const face=new T.Mesh(new T.PlaneGeometry(W,H),new T.MeshBasicMaterial({map:texture}));root.add(face);
 const proxy=new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false}),bounds=new T.Box3();let credits=false,open=false,values=null,saves=[],last='',hover=null;
 const px=x=>(x/1180-.5)*W,py=y=>(.5-y/1156)*H,top=150,rowH=92,targets=[];
 const add=(x,y,w,h,run,id)=>{const m=new T.Mesh(new T.BoxGeometry(w/1180*W,h/1156*H,.05),proxy);m.position.set(px(x),py(y),.012);m.userData.run=run;m.userData.id=id;root.add(m);targets.push(m);};
 ROWS.forEach((r,i)=>{const y=top+i*rowH+rowH/2;add(640,y,96,82,()=>{if(!credits)onStep(r.key,-1);},r.key+'-');add(1090,y,96,82,()=>{if(!credits)onStep(r.key,1);},r.key+'+');});
 add(330,1076,420,96,()=>{credits=!credits;draw();},'credits');add(860,1076,420,96,()=>onClose(),'done');
 function button(c,x,y,w,h,text,id){const on=hover===id;c.fillStyle=on?'#8a5a3a':'#4a2140';c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,16);c.fill();c.fillStyle='#f5e3bd';c.textAlign='center';c.font=`bold ${Math.round(h*.5)}px Georgia,serif`;c.fillText(text,x,y+3);}
 function draw(){const c=canvas.getContext('2d');c.fillStyle='#d8c69a';c.fillRect(0,0,1180,1156);c.strokeStyle='#3a2a2c';c.lineWidth=8;c.strokeRect(14,14,1152,1128);c.textBaseline='middle';c.textAlign='center';c.fillStyle='#4a2140';c.font='bold 62px Georgia,serif';c.fillText(credits?'CREDITS':'SETTINGS',590,84);
  if(credits)CREDITS.forEach((l,i)=>{c.fillStyle=i?'#3a2a2c':'#4a2140';c.font=`${i?'':'bold '}${i?40:56}px Georgia,serif`;c.fillText(l,590,210+i*84,1060);});
  else ROWS.forEach((r,i)=>{const y=top+i*rowH+rowH/2;if(i%2){c.fillStyle='#c9b587';c.fillRect(36,y-rowH/2,1108,rowH);}c.fillStyle='#3a2a2c';c.textAlign='left';c.font='bold 42px Georgia,serif';c.fillText(r.label,62,y,500);c.textAlign='center';c.font='40px Georgia,serif';c.fillStyle='#4a2140';c.fillText(shown(r,values[r.key]),865,r.key==='slot'?y-14:y,330);if(r.key==='slot'){c.font='25px Georgia,serif';c.fillText(saves[values.slot-1]||'empty',865,y+24,330);}button(c,640,y,84,70,'−',r.key+'-');button(c,1090,y,84,70,'+',r.key+'+');});
  if(!credits){c.fillStyle='#6b4a3a';c.textAlign='center';c.font='italic 30px Georgia,serif';c.fillText(MODES[values.mode].note,590,1004,1080);}
  button(c,330,1076,400,82,credits?'Settings':'Credits','credits');button(c,860,1076,400,82,'Done','done');texture.needsUpdate=true;}
 return {root,targets,get open(){return open;},
  show(settings,list){open=root.visible=true;credits=false;this.refresh(settings,list);},hide(){open=root.visible=false;last='';},
  refresh(settings,list){values=settings;saves=list;draw();},
  hovering(objects){if(!open)return;const id=objects.find(o=>o?.userData.id)?.userData.id||null;if(id!==hover){hover=id;draw();}},
  touch(point){if(!open)return null;for(const t of targets){bounds.setFromObject(t);if(bounds.distanceToPoint(point)<.006)return t;}return null;}
 };
}
// A small number in the corner of your eye, for finding slow moments.
export function createSpeedReadout(camera){
 const canvas=document.createElement('canvas');canvas.width=384;canvas.height=96;const t=new T.CanvasTexture(canvas),m=new T.Mesh(new T.PlaneGeometry(.20,.05),new T.MeshBasicMaterial({map:t,transparent:true,depthTest:false}));m.position.set(-.17,-.25,-.8);m.renderOrder=99;m.raycast=()=>{};m.visible=false;camera.add(m);let frames=0,time=0,worst=0;
 return {update(dt,on,info){m.visible=on;if(!on)return;frames++;time+=dt;worst=Math.max(worst,dt);if(time<1)return;const fps=Math.round(frames/time),c=canvas.getContext('2d');c.clearRect(0,0,384,96);c.fillStyle='#0c0f16cc';c.fillRect(0,0,384,96);c.fillStyle=fps>=70?'#a8e6ad':fps>=58?'#ffd98f':'#ff9183';c.font='bold 46px Arial';c.textBaseline='middle';c.fillText(`${fps} fps`,16,48);c.font='24px Arial';c.fillText(`worst ${Math.round(worst*1000)} ms`,186,30);c.fillText(`${info.calls} draws`,186,66);t.needsUpdate=true;frames=time=worst=0;}};
}
// The name over the counter, before the first parcel.
export function createTitle(version){
 const c=document.createElement('canvas');c.width=1600;c.height=700;const x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
 const line=(s,y,size,fill,wide=1500)=>{x.font=`bold ${size}px Georgia,serif`;x.strokeStyle='#0c0a14';x.lineWidth=size*.16;x.strokeText(s,800,y,wide);x.fillStyle=fill;x.fillText(s,800,y,wide);};
 x.fillStyle='#f0d193';x.strokeStyle='#0c0a14';x.lineWidth=14;x.beginPath();x.arc(800,98,62,.55,5.1);x.quadraticCurveTo(776,98,852,131);x.closePath();x.stroke();x.fill();line('MIDNIGHT PARCEL',270,176,'#f0d193');line('S E R V I C E',424,78,'#c79bff');line('A little horror. A little home.',536,52,'#d3e5df');line('v'+version,628,34,'#7f8f99');
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(1.55,.678),new T.MeshBasicMaterial({map:t,transparent:true}));m.position.set(-.12,1.72,-.95);m.raycast=()=>{};return m;
}
