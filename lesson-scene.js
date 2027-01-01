import * as T from './vendor/three.module.js';
import {createGlove,POSES,GLOVES,gloveOwned} from './gloves.js?v=0.37.0';
import {celMaterial,inkEdges} from './cel.js?v=0.37.0';
import {mergeStatic} from './static-merge.js?v=0.37.0';

// The custodian's note: it waits on the desk, comes with your hand, then hangs beside the parcel.
export function createNote({onRead}){
 const root=new T.Group(),canvas=document.createElement('canvas');canvas.width=900;canvas.height=660;const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8;
 const sheet=new T.Mesh(new T.PlaneGeometry(.46,.337,12,1),new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}));{const p=sheet.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.018*Math.cos(p.getX(i)*9)-.012);}root.add(sheet);
 const hit=new T.Mesh(new T.BoxGeometry(.48,.36,.08),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false}));hit.userData.run=()=>take(null);root.add(hit);
 const DESK=new T.Vector3(-.12,1.10,-.34),WALL=new T.Vector3(-.84,1.39,-.50),SONG=new T.Vector3(-.98,1.43,-.42),want=new T.Vector3(),turn=new T.Quaternion(),q=new T.Quaternion(),e=new T.Euler(),s=new T.Vector3();let shown='',singing=false,taken=false,holder=null,glow=0,sway=0;root.visible=false;
 function wrap(c,text,x,y,w,h){let line='';for(const word of text.split(' ')){if(c.measureText(line+word).width>w&&line){c.fillText(line,x,y);y+=h;line='';}line+=word+' ';}c.fillText(line,x,y);return y+h;}
 function draw(say,act,step){const c=canvas.getContext('2d');c.fillStyle='#e2d3aa';c.fillRect(0,0,900,660);c.globalAlpha=.10;c.fillStyle='#6b4f3a';for(let i=0;i<90;i++)c.fillRect((i*197)%900,(i*89)%660,30+(i*31)%80,2);c.globalAlpha=1;c.strokeStyle='#9c8660';c.lineWidth=2;c.beginPath();c.moveTo(0,330);c.lineTo(900,336);c.stroke();c.strokeStyle='#3a2a2c';c.lineWidth=10;c.strokeRect(5,5,890,650);
  if(!say){c.textAlign='center';c.fillStyle='#4a2140';c.font='italic bold 76px Georgia,serif';c.fillText('To whoever is next',450,290,800);c.fillStyle='#8c2f2b';c.font='bold 54px Georgia,serif';c.fillText(act,450,440);}
  else{c.textAlign='left';c.fillStyle='#3a2a2c';c.font='italic 50px Georgia,serif';wrap(c,say,54,96,800,62);if(step<9){c.textAlign='right';c.font='italic 44px Georgia,serif';c.fillText('— M.',846,338);}c.textAlign='left';c.fillStyle='#4a2140';c.fillRect(54,376,792,4);c.font='bold 49px Georgia,serif';wrap(c,act,54,452,800,60);}
  if(step)for(let i=1;i<9;i++){c.beginPath();c.arc(54+i*26-10,622,7,0,7);c.fillStyle=i<step?'#4a2140':i===step?'#c98a2e':'#b7a578';c.fill();}texture.needsUpdate=true;}
 function take(c){if(taken){holder=c;return;}taken=true;holder=c;onRead();}
 return {root,targets:[hit],get waiting(){return root.visible&&!taken;},
  near(point){return root.visible&&root.getWorldPosition(s).distanceTo(point)<.24;},grab(grip){take(grip);},release(grip){if(holder===grip)holder=null;},
  sync(game,vr){const note=game.note,was=root.visible;root.visible=!!note;if(!note){taken=false;holder=null;shown='';return;}if(!was){taken=game.lesson.step>0;root.position.copy(DESK);root.rotation.set(-1.25,0,.06);}singing=game.puzzle?.type==='chibi';const act=vr?note.vr:note.pc,key=note.say+act+game.lesson.step;if(key!==shown){shown=key;sway=1;draw(note.say,act,game.lesson.step);}},
  update(dt,t){if(!root.visible)return;sway=Math.max(0,sway-dt*1.5);const k=1-Math.exp(-dt*5);if(holder){holder.getWorldPosition(want);want.y+=.13;want.z-=.05;turn.setFromEuler(e.set(-.35,.12,0));root.position.lerp(want,1-Math.exp(-dt*16));root.quaternion.slerp(turn,k);}else{const at=taken?(singing?SONG:WALL):DESK;root.position.lerp(want.copy(at),k);if(taken)root.position.y+=Math.sin(t*1.3)*.0005;turn.setFromEuler(taken?e.set(-.16,.58,Math.sin(t*.9)*.012+sway*Math.sin(sway*14)*.05):e.set(-1.25,0,.06));root.quaternion.slerp(turn,k);}glow=taken?0:.5+.5*Math.sin(t*3);sheet.material.color.setScalar(taken?1:.72+.28*glow);root.scale.setScalar(taken?holder?1:1.32:1+.02*glow);}
 };
}
// A see-through glove that shows one movement, then waits. It comes back only if you are stuck.
export function createGhostHand(){
 const glove=createGlove(false,'cream',true),root=glove.root;root.visible=false;root.scale.setScalar(1.3);const a=new T.Vector3(),b=new T.Vector3(),e=new T.Euler(0,0,0,'YXZ'),q=new T.Quaternion();let path=null,time=0,idle=0,mine='';
 return {root,get showing(){return !!path;},stop(){path=null;root.visible=false;idle=0;},
  // path: [{at:Vector3, pose:'grip'|'point'…, t:seconds to get there, turn:[pitch,yaw,roll]}]
  play(next){if(!next?.length)return;path=next;time=0;idle=0;},
  // `key` changes with each step. Returns true when a demonstration should start.
  wants(key,dt,busy){if(key!==mine){mine=key;idle=5.4;}if(busy){idle=0;if(path)this.stop();return false;}if(path)return false;idle+=dt;return idle>7;},
  update(dt){if(!path)return;time+=dt;let t=time,i=1;while(i<path.length&&t>path[i].t){t-=path[i].t;i++;}if(i>=path.length){if(t>.45){this.stop();return;}i=path.length-1;t=path[i].t;}
   const A=path[i-1],B=path[i],k=T.MathUtils.smoothstep(t/B.t,0,1);root.visible=true;a.copy(A.at);b.copy(B.at);root.position.lerpVectors(a,b,k);if(B.arc)root.position.y+=Math.sin(k*Math.PI)*B.arc;const ta=A.turn||[-.15,0,0],tb=B.turn||[-.15,0,0];e.set(...[0,1,2].map(n=>ta[n]+(tb[n]-ta[n])*k));root.quaternion.slerp(q.setFromEuler(e),1-Math.exp(-dt*14));glove.pose(POSES[B.pose||'rest'],dt,9);}
 };
}
// Gloves pegged on a line above the bed. Touch a pair to wear it.
export function createGloveLine({onPick,onLesson}){
 const root=new T.Group(),targets=[],items=[],bounds=new T.Box3(),from=new T.Vector3(.84,1.86,-1.02),to=new T.Vector3(2.30,1.86,-.20),along=to.clone().sub(from),yaw=-Math.atan2(along.z,along.x);const at=f=>from.clone().addScaledVector(along,f).add(new T.Vector3(0,-.10*Math.sin(f*Math.PI),0));
 const cord=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([0,.25,.5,.75,1].map(at)),20,.004,5),celMaterial('#b7a578'));root.add(cord);for(const p of [from,to]){const pole=new T.Mesh(new T.CylinderGeometry(.018,.022,1.90,8),celMaterial('#54412f'));pole.position.set(p.x,.95,p.z);root.add(pole);inkEdges(pole,.003,35);}
 const proxy=new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false}),still=[];
 Object.keys(GLOVES).forEach((key,i)=>{const g=new T.Group();g.position.copy(at((i+.7)/6.4));g.rotation.y=yaw;root.add(g);const peg=new T.Mesh(new T.BoxGeometry(.014,.05,.014),celMaterial('#c9a45f'));peg.position.y=.005;g.add(peg);
  const real=createGlove(false,key),shade=createGlove(false,key,true);for(const h of [real,shade]){h.root.position.set(0,-.125,.01);h.root.rotation.set(Math.PI/2,Math.PI,0);h.root.scale.setScalar(1.12);h.pose(POSES.flat,9);g.add(h.root);}
  const c=document.createElement('canvas');c.width=320;c.height=128;const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const tag=new T.Mesh(new T.PlaneGeometry(.21,.084),new T.MeshBasicMaterial({map:tex}));tag.position.set(0,-.30,.03);g.add(tag);
  const hit=new T.Mesh(new T.BoxGeometry(.20,.36,.14),proxy);hit.position.y=-.16;hit.userData.run=()=>onPick(key);g.add(hit);targets.push(hit);items.push({key,g,real,shade,c,tex,text:'',swing:0});still.push(g);});
 // The old note, pinned up, replays the first night.
 const letter=new T.Group();letter.position.set(-1.27,1.56,-.08);letter.rotation.set(0,1.18,.04);root.add(letter);{const post=new T.Mesh(new T.CylinderGeometry(.012,.016,1.60,8),celMaterial('#54412f'));post.position.set(-1.29,.80,-.09);root.add(post);}const lc=document.createElement('canvas');lc.width=360;lc.height=260;{const x=lc.getContext('2d');x.fillStyle='#e2d3aa';x.fillRect(0,0,360,260);x.strokeStyle='#3a2a2c';x.lineWidth=6;x.strokeRect(3,3,354,254);x.textAlign='center';x.fillStyle='#4a2140';x.font='italic bold 38px Georgia';x.fillText('To whoever is next',180,92,330);x.fillStyle='#8c2f2b';x.font='bold 28px Georgia';x.fillText('THE FIRST NIGHT, AGAIN',180,178,330);}const lt=new T.CanvasTexture(lc);lt.colorSpace=T.SRGBColorSpace;const lm=new T.Mesh(new T.PlaneGeometry(.25,.18),new T.MeshBasicMaterial({map:lt,side:T.DoubleSide}));lm.userData.run=onLesson;letter.add(lm);targets.push(lm);
 mergeStatic(root,{skip:[...still,lm]});
 return {root,targets,touch(point){for(const t of targets){bounds.setFromObject(t);if(bounds.distanceToPoint(point)<.012)return t;}return null;},
  swing(key){const i=items.find(q=>q.key===key);if(i)i.swing=1;},
  update(dt,t,save,armed){for(const i of items){const own=gloveOwned(save,i.key),G=GLOVES[i.key],worn=save.glove===i.key,line=worn?'WEARING':own?'Touch to wear':armed===i.key?'Touch again to buy':G.how;i.real.root.visible=own||!!G.price;i.shade.root.visible=!i.real.root.visible;i.swing=Math.max(0,i.swing-dt);i.g.rotation.z=Math.sin(t*.8+i.g.position.x*5)*.018+Math.sin(t*9)*.12*i.swing;const text=G.name+line;if(text===i.text)continue;i.text=text;const c=i.c.getContext('2d');c.fillStyle=worn?'#4a2140':'#c9b588';c.fillRect(0,0,320,128);c.strokeStyle='#2b2029';c.lineWidth=6;c.strokeRect(3,3,314,122);c.textAlign='center';c.fillStyle=worn?'#f3d489':'#2b2029';c.font='bold 34px Georgia';c.fillText(G.name,160,52,296);c.font='25px Georgia';c.fillText(line,160,94,296);i.tex.needsUpdate=true;}}
 };
}
