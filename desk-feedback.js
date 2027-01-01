import * as T from './vendor/three.module.js';
import {celMaterial,inkEdges} from './cel.js?v=0.37.0';

// Everything the front desk does to make a mistake feel tense and a clean parcel feel good.
// The player's view never moves: only the parcel, the candles and the lamp react.
export const LAMP=5;
export function createDeskFeedback({parcel,lamp,scene}){
 const root=new T.Group(),candles=[];let time=0,shake=0,flicker=0,calm=3,twitch=2,beat=0,popupAge=9,drop=9,supply=1,rattle=0;const leaving=[];
 for(let i=0;i<4;i++){
  const g=new T.Group(),wax=new T.Mesh(new T.CylinderGeometry(.017,.021,.075,8),celMaterial('#d9c9a0')),dish=new T.Mesh(new T.CylinderGeometry(.036,.028,.012,10),celMaterial('#8a6c40'));
  dish.position.y=.006;wax.position.y=.049;g.add(dish,wax);inkEdges(wax,.0018,35);inkEdges(dish,.0016,35);
  const flame=new T.Mesh(new T.SphereGeometry(.011,8,6),new T.MeshBasicMaterial({color:'#ffcf7a'}));flame.position.y=.108;flame.scale.set(.8,1.9,.8);
  const smoke=new T.Mesh(new T.SphereGeometry(.012,6,5),new T.MeshBasicMaterial({color:'#8d8a99',transparent:true,opacity:0,depthWrite:false}));
  g.add(flame,smoke);g.userData={flame,smoke,out:0,lit:true};root.add(g);candles.push(g);
 }
 const N=72,scraps=new T.InstancedMesh(new T.PlaneGeometry(.05,.036),new T.MeshBasicMaterial({side:T.DoubleSide}),N),bits=Array.from({length:N},()=>({p:new T.Vector3(),v:new T.Vector3(),r:new T.Euler(),w:new T.Vector3(),s:1}));
 scraps.frustumCulled=false;scraps.visible=false;scraps.raycast=()=>{};const paper=['#b58a5c','#d3c19a','#8a6343','#221a2b','#3a2c4d'].map(c=>new T.Color(c));for(let i=0;i<N;i++)scraps.setColorAt(i,paper[i%paper.length]);root.add(scraps);let burstAge=9;
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=192;const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 const popup=new T.Mesh(new T.PlaneGeometry(.56,.21),new T.MeshBasicMaterial({map:texture,transparent:true,depthTest:false,depthWrite:false}));popup.renderOrder=20;popup.visible=false;popup.raycast=()=>{};root.add(popup);
 const from=new T.Vector3(),m=new T.Matrix4(),q=new T.Quaternion(),scale=new T.Vector3();
 function say(coins,streak,good,text=null){const c=canvas.getContext('2d');c.clearRect(0,0,512,192);c.textAlign='center';c.lineJoin='round';c.strokeStyle='#14101c';const line=(text,y,size,color)=>{c.font=`bold ${size}px Georgia,serif`;c.lineWidth=size*.2;c.strokeText(text,256,y,490);c.fillStyle=color;c.fillText(text,256,y,490);};
  line(text||`${coins>=0?'+':'−'}${Math.abs(coins)}`,streak>1?92:120,streak>1?92:108,good?'#f3d489':'#ff9183');if(streak>1)line(`CLEAN STREAK ×${streak}`,158,38,'#a8e6ad');texture.needsUpdate=true;
  parcel.getWorldPosition(from);popup.position.copy(from).add(new T.Vector3(0,.30,.22));popupAge=0;popup.visible=true;popup.userData.y=popup.position.y;}
 const write=(text,color,size=84)=>{const c=canvas.getContext('2d');c.clearRect(0,0,512,192);c.textAlign='center';c.lineJoin='round';c.strokeStyle='#14101c';c.font=`bold ${size}px Georgia,serif`;c.lineWidth=size*.2;c.strokeText(text,256,118,490);c.fillStyle=color;c.fillText(text,256,118,490);texture.needsUpdate=true;parcel.getWorldPosition(from);popup.position.copy(from).add(new T.Vector3(0,.30,.22));popupAge=0;popup.visible=true;popup.userData.y=popup.position.y;};
 return {root,announce:write,
  // A parcel lands on the desk instead of blinking into place.
  arrive(){drop=0;},
  // A finished parcel slides off towards the door while the next one lands.
  depart(dispose){const body=parcel.userData.visual;if(!body||parcel.scale.x<.5)return false;scene.attach(body);parcel.userData.visual=null;leaving.push({body,age:0,dispose,from:body.position.clone(),size:body.scale.x});return true;},
  // Lit candles = calm left in the parcel.
  setCalm(value,max,visible){calm=value;candles.forEach((g,i)=>{g.visible=visible&&i<max;g.position.set((i-(max-1)/2)*.095,1.075,-.17);const lit=i<value;if(g.userData.lit&&!lit)g.userData.out=.001;if(lit)g.userData.out=0;g.userData.lit=lit;});},
  upset(){shake=.65;flicker=.9;},
  // A steady shaking from inside, 0 to 1. Only the box moves.
  setRattle(value){rattle=value;},dip(seconds){flicker=Math.max(flicker,seconds);},
  paid:say,
  burst(coins,text){this.scatter();say(coins,0,false,text);},
  scatter(){flicker=1.6;burstAge=0;scraps.visible=true;parcel.getWorldPosition(from);bits.forEach(b=>{const a=Math.random()*Math.PI*2,up=Math.random();b.p.copy(from).add(new T.Vector3((Math.random()-.5)*.3,(Math.random()-.5)*.3,(Math.random()-.5)*.2));b.v.set(Math.cos(a)*(.5+Math.random()*1.3),.6+up*1.9,Math.sin(a)*(.4+Math.random()*.9));b.r.set(Math.random()*6,Math.random()*6,Math.random()*6);b.w.set(Math.random()*9-4,Math.random()*9-4,Math.random()*9-4);b.s=.6+Math.random()*1.1;});},
  // Returns true on each heartbeat while a parcel is one mistake from bursting.
  update(dt,{active,paused,power=1}){
   if(paused)return false;time+=dt;shake=Math.max(0,shake-dt);flicker=Math.max(0,flicker-dt);const last=active&&calm===1;let thump=false;
   if(last){twitch-=dt;if(twitch<=0){twitch=2.2+Math.random()*2;shake=Math.max(shake,.22);}beat-=dt;if(beat<=0){beat=1.15;thump=true;}}else{beat=.3;twitch=2;}
   const body=parcel.userData.visual;if(body){const s=Math.max(shake>0?Math.min(1,shake*2.4):0,rattle*rattle*.55);drop+=dt;const t=Math.min(1,drop/.42),land=t<1?(t<.55?.34*(1-(t/.55)**2):.035*Math.sin((t-.55)/.45*Math.PI)):0;body.position.set(Math.sin(time*61)*.010*s,Math.sin(time*47)*.006*s+land,0);body.rotation.z=Math.sin(time*53)*.035*s;}
   // Slow dips, never a strobe.
   const dip=flicker>0?.45*Math.min(1,flicker*1.5)*(.5+.5*Math.sin(time*13)):0;supply+=(power-supply)*Math.min(1,dt*(power?1.6:3.2));lamp.intensity=LAMP*(.10+.90*supply)*(1-dip-(last?.10+.05*Math.sin(time*2.7):0));
   for(const [i,g] of candles.entries()){const {flame,smoke,lit}=g.userData;flame.visible=lit;if(lit){flame.scale.set(.8,1.75+Math.sin(time*7+i*2)*.22,.8);flame.position.x=Math.sin(time*3.1+i)*.0015;}
    if(g.userData.out>0){g.userData.out+=dt;const t=g.userData.out/1.3;smoke.position.set(Math.sin(t*5)*.012,.11+t*.13,0);smoke.scale.setScalar(1+t*2.4);smoke.material.opacity=Math.max(0,.6*(1-t));if(t>=1)g.userData.out=0;}else smoke.material.opacity=0;smoke.visible=smoke.material.opacity>0;}
   for(let i=leaving.length-1;i>=0;i--){const q=leaving[i];q.age+=dt;const t=Math.min(1,q.age/.55),e=t*t;q.body.position.set(q.from.x-.25*e,q.from.y+.20*Math.sin(t*Math.PI)-.25*e,q.from.z-2.4*e);q.body.rotation.y+=dt*2.2;q.body.scale.setScalar(Math.max(.001,q.size*(1-t*.85)));if(t>=1){leaving.splice(i,1);q.dispose(q.body);}}
   if(burstAge<1.7){burstAge+=dt;const fade=Math.max(.001,Math.min(1,(1.7-burstAge)*2.5));bits.forEach((b,i)=>{b.v.y-=3.4*dt;b.v.multiplyScalar(Math.exp(-dt*1.1));b.p.addScaledVector(b.v,dt);if(b.p.y<1.085&&Math.abs(b.p.x)<1.8&&b.p.z<.1&&b.p.z>-1.5){b.p.y=1.085;b.v.set(0,0,0);b.w.set(0,0,0);}b.r.x+=b.w.x*dt;b.r.y+=b.w.y*dt;b.r.z+=b.w.z*dt;m.compose(b.p,q.setFromEuler(b.r),scale.setScalar(b.s*fade));scraps.setMatrixAt(i,m);});scraps.instanceMatrix.needsUpdate=true;}else scraps.visible=false;
   if(popup.visible){popupAge+=dt;const t=popupAge/1.7;popup.position.y=popup.userData.y+.16*(1-(1-Math.min(1,t))**3);popup.scale.setScalar(.7+.3*Math.min(1,t*6));popup.material.opacity=Math.min(1,(1-t)*3);if(t>=1)popup.visible=false;}
   return thump;
  },
  get supply(){return supply;},
  clear(){for(const q of leaving.splice(0))q.dispose(q.body);supply=1;popup.visible=scraps.visible=false;burstAge=popupAge=9;shake=flicker=0;}
 };
}
// The night's ledger, standing in the back room after a shift.
export function createLedger(){
 const root=new T.Group();root.position.set(-.80,1.42,-.70);root.rotation.y=.72;
 const box=(x,y,z,w,h,d,color)=>{const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),celMaterial(color,'wood'));mesh.position.set(x,y,z);root.add(mesh);inkEdges(mesh,.004);};
 box(0,0,-.03,.92,.76,.04,'#6b4f38');for(const x of [-.36,.36])box(x,-.89,-.05,.05,1.06,.05,'#54412f');
 const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=800;const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
 const page=new T.Mesh(new T.PlaneGeometry(.85,.68),new T.MeshBasicMaterial({map:texture}));page.position.z=-.004;root.add(page);root.visible=false;
 return {root,show(r){root.visible=!!r;if(!r)return;const c=canvas.getContext('2d');c.fillStyle='#cdba8e';c.fillRect(0,0,1000,800);c.strokeStyle='#3a2a2c';c.lineWidth=9;c.strokeRect(16,16,968,768);c.lineWidth=2;c.strokeRect(32,32,936,736);
  c.textAlign='center';c.fillStyle='#6b4a3a';c.font='bold 30px Georgia,serif';c.fillText(r.daily?'TONIGHT’S CHALLENGE':r.endless?'ENDLESS NIGHT':`NIGHT LEDGER  ·  SHIFT ${r.shift}${r.night?'  ·  '+r.night.toUpperCase():''}`,500,88);c.fillStyle='#4a2140';c.font='bold 66px Georgia,serif';c.fillText(r.title,500,166,900);
  const rows=r.daily?[['Points tonight',`${r.score}${r.record?'  best ever!':''}`],['Your best today',`${r.best}`],['Parcels',`${r.correct}`],['Clean, no mistakes',`${r.clean}`],['Lost',`${r.wrong}`],['Best clean streak',`×${r.bestStreak}`]]:r.endless?[['Parcels before dawn',`${r.correct}`],['Your longest night',`${r.best}${r.record?'  new record!':''}`],['Clean, no mistakes',`${r.clean}`],['Lost',`${r.wrong}`],['Best clean streak',`×${r.bestStreak}`]]:[['Parcels handled',`${r.correct}`],['Clean, no mistakes',`${r.clean}`],['Lost',r.bursts?`${r.wrong}  (${r.bursts} burst)`:`${r.wrong}`],['Best clean streak',`×${r.bestStreak}${r.record?'  new record!':''}`],['Streak bonus',`+${r.bonus}`],[`Sigil fragments for ${r.pet}`,`+${r.fragments}`],...(r.goal?[[r.goal,r.goalDone?'done  +15':'another night']]:[]),...(r.boss?[[r.bossName,r.boss==='won'?'beaten':'escaped']]:[])],gap=rows.length>7?50:56;
  c.font='33px Georgia,serif';rows.forEach(([k,v],i)=>{const y=(rows.length>7?228:238)+i*gap;c.fillStyle='#3a2a2c';c.textAlign='left';c.fillText(k,84,y,560);c.textAlign='right';c.fillStyle=k==='Lost'&&r.wrong?'#8c2f2b':'#3a2a2c';c.fillText(v,916,y,360);c.fillStyle='#3a2a2c33';c.fillRect(84,y+17,832,2);});
  c.textAlign='left';c.font='bold 48px Georgia,serif';c.fillStyle='#4a2140';c.fillText('Tonight',84,668);c.textAlign='right';c.fillStyle=r.earned<0?'#8c2f2b':'#2f5a3c';c.fillText(`${r.earned<0?'−':'+'}${Math.abs(r.earned)} coins`,916,668);c.textAlign='center';c.fillStyle='#3a2a2c';c.font='30px Georgia,serif';c.fillText(r.unlocked?'A new sigil waits in the sanctuary: Mawhound.':r.pages?.length?`${r.money} coins saved  ·  a page of the book is finished!`:r.bossNext?`${r.money} coins saved  ·  something heavy comes tomorrow`:`${r.money} coins saved`,500,736,880);texture.needsUpdate=true;}};
}
