import * as T from './vendor/three.module.js';
import {celMaterial,inkEdges} from './cel.js?v=0.37.0';
import {openLetters} from './story.js?v=0.37.0';
// An envelope by the candle when there is something to read, and the sheet it opens into.
export function createLetters({onOpen,onRead,onClose}){
 const root=new T.Group(),envelope=new T.Group();envelope.position.set(.53,1.00,-.60);envelope.rotation.set(-.18,-.1,.06);root.add(envelope);
 const body=new T.Mesh(new T.BoxGeometry(.22,.145,.008),celMaterial('#e2d3aa'));envelope.add(body);inkEdges(body,.0025);const flap=new T.Mesh(new T.ShapeGeometry(new T.Shape([new T.Vector2(-.108,.070),new T.Vector2(.108,.070),new T.Vector2(0,-.018)])),celMaterial('#cdb98a'));flap.position.z=.0055;envelope.add(flap);
 const seal=new T.Mesh(new T.CylinderGeometry(.020,.020,.007,16),new T.MeshBasicMaterial({color:'#8c2f2b'}));seal.rotation.x=Math.PI/2;seal.position.set(0,-.008,.008);envelope.add(seal);
 const proxy=new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false}),hit=new T.Mesh(new T.BoxGeometry(.25,.19,.12),proxy);hit.userData.run=()=>onOpen();envelope.add(hit);
 const sheet=new T.Group();sheet.position.set(0,1.60,-.34);sheet.visible=false;const canvas=document.createElement('canvas');canvas.width=1100;canvas.height=1180;const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8;const face=new T.Mesh(new T.PlaneGeometry(.82,.88),new T.MeshBasicMaterial({map:texture}));sheet.add(face);
 const targets=[],bounds=new T.Box3(),button=(x,w,run)=>{const m=new T.Mesh(new T.BoxGeometry(w,.085,.05),proxy);m.position.set(x,-.375,.012);m.userData.run=run;sheet.add(m);targets.push(m);};button(-.28,.22,()=>turn(-1));button(0,.26,()=>onClose());button(.28,.22,()=>turn(1));
 let list=[],index=0,open=false;
 function wrap(c,text,x,y,w,h){let line='';for(const word of text.split(' ')){if(c.measureText(line+word).width>w&&line){c.fillText(line,x,y);y+=h;line='';}line+=word+' ';}c.fillText(line,x,y);return y+h;}
 function draw(){const l=list[index],c=canvas.getContext('2d');c.fillStyle='#e2d3aa';c.fillRect(0,0,1100,1180);c.globalAlpha=.08;c.fillStyle='#6b4f3a';for(let i=0;i<140;i++)c.fillRect((i*197)%1100,(i*89)%1180,30+(i*31)%90,2);c.globalAlpha=1;c.strokeStyle='#3a2a2c';c.lineWidth=8;c.strokeRect(5,5,1090,1170);c.textBaseline='alphabetic';c.textAlign='left';c.fillStyle='#4a2140';c.font='bold italic 62px Georgia,serif';c.fillText(l.title,80,130,940);c.fillRect(80,160,940,4);c.fillStyle='#2f2428';c.font='italic 48px Georgia,serif';wrap(c,l.text,80,238,940,67);if(!/Mara$/.test(l.text)){c.textAlign='right';c.fillText('— M.',1010,975);}
  const b=(x,w,t,on)=>{c.fillStyle=on?'#4a2140':'#b9a77c';c.beginPath();c.roundRect(x-w/2,1040,w,100,18);c.fill();c.fillStyle='#f5e3bd';c.textAlign='center';c.font='bold 46px Georgia,serif';c.fillText(t,x,1106);};b(174,280,'‹ Before',index>0);b(550,330,'Put away',true);b(926,280,'Next ›',index<list.length-1);texture.needsUpdate=true;}
 function turn(d){const n=Math.max(0,Math.min(list.length-1,index+d));if(n===index)return;index=n;onRead(index+1);draw();}
 return {root,sheet,targets,envelope:hit,get open(){return open;},unread:save=>Math.max(0,openLetters(save).length-(save.letters||0)),
  show(save){list=openLetters(save);if(!list.length)return false;index=Math.min(list.length-1,save.letters||0);open=sheet.visible=true;onRead(index+1);draw();return true;},hide(){open=sheet.visible=false;},
  touch(point){for(const t of open?targets:envelope.visible?[hit]:[]){bounds.setFromObject(t);if(bounds.distanceToPoint(point)<.008)return t;}return null;},
  update(t,save){const fresh=this.unread(save)>0;envelope.visible=openLetters(save).length>0;envelope.position.y=1.0+(fresh?.022+.012*Math.sin(t*2.4):0);envelope.rotation.z=.06+(fresh?.05*Math.sin(t*1.9):0);seal.material.color.set(fresh?(Math.sin(t*3)>0?'#e0574c':'#b23a33'):'#6b3230');}
 };
}
// What a customer is saying, over their head.
export function createSpeech(){
 const canvas=document.createElement('canvas');canvas.width=900;canvas.height=230;const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(1.10,.281),new T.MeshBasicMaterial({map:t,transparent:true,fog:false}));m.visible=false;m.raycast=()=>{};let left=0,who=null,height=2;
 return {root:m,say(text,model,seconds=2.8){if(!text)return;who=model;height=Math.max(2.14,(model.height||1)*1.80+.30);left=seconds;const c=canvas.getContext('2d');c.clearRect(0,0,900,230);c.font='italic bold 46px Georgia,serif';const clean=text.replace(/[“”]/g,''),words=clean.split(' '),lines=[''];for(const w of words){const i=lines.length-1;if(c.measureText(lines[i]+w).width>800&&lines[i])lines.push(w+' ');else lines[i]+=w+' ';}const w=Math.min(880,Math.max(...lines.map(l=>c.measureText(l).width))+64),h=lines.length*56+34,x=450-w/2,y=190-h;c.fillStyle='#f3e6c6';c.strokeStyle='#15101c';c.lineWidth=8;c.beginPath();c.roundRect(x,y,w,h,26);c.fill();c.stroke();c.beginPath();c.moveTo(425,y+h-5);c.lineTo(450,y+h+28);c.lineTo(478,y+h-5);c.fill();c.beginPath();c.moveTo(423,y+h);c.lineTo(450,y+h+28);c.lineTo(480,y+h);c.stroke();c.fillStyle='#2f2428';c.textAlign='center';c.textBaseline='middle';lines.forEach((l,i)=>c.fillText(l.trim(),450,y+45+i*56,840));t.needsUpdate=true;},
  clear(){left=0;},update(dt,eye){left-=dt;m.visible=left>0&&!!who?.root.visible;if(!m.visible)return;m.position.set(who.root.position.x,height,who.root.position.z+.25);m.material.opacity=Math.min(1,left*3);m.lookAt(eye);}};
}
