import * as THREE from './vendor/three.module.js';
import {celMaterial,inkEdges,inkSilhouette,boxSurfaceUV} from './cel.js?v=0.37.0';
import {mergeStatic} from './static-merge.js?v=0.37.0';

// VR: grip a tool and press it to the parcel. Brushing past one does nothing.
// Pointing with the trigger, and mouse clicks, still work as an easy alternative.
const HANDHELD=new Set(['curse','monster','demon','chibi','stamp','lantern']);
export function createCounterTools({onActivate,canActivate,isPaused,stampTarget,pressDistance=()=>Infinity,soundOn=()=>false,hasLantern=()=>false,labelScale=()=>1,hasHelper=()=>false,helperLeft=()=>0,hasGlobe=()=>false,hasTea=()=>false,teaReady=()=>false,helperNote=()=>null,wideLantern=()=>false,aimPoint=()=>null}){
 const root=new THREE.Group(),targets=[],items=new Map();let time=0,stampJob=null;
 const proxyMaterial=new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false});
 function block(parent,x,y,z,w,h,d,color,wood=false){const g=new THREE.BoxGeometry(w,h,d);if(wood)boxSurfaceUV(g,w,h,d);const m=new THREE.Mesh(g,celMaterial(color,wood?'wood':'plain'));m.position.set(x,y,z);parent.add(m);inkEdges(m,.003);return m;}
 function cylinder(parent,x,y,z,top,bottom,h,color){const m=new THREE.Mesh(new THREE.CylinderGeometry(top,bottom,h,12),celMaterial(color));m.position.set(x,y,z);parent.add(m);inkEdges(m,.0025,35);return m;}
 function orb(parent,x,y,z,r,color,sx=1,sy=1,sz=1){const m=new THREE.Mesh(new THREE.SphereGeometry(r,12,8),celMaterial(color));m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);inkSilhouette(m,.025);return m;}
 function text(parent,w,h,x,y,z,lines){const c=document.createElement('canvas');c.width=768;c.height=Math.round(768*h/w);const ctx=c.getContext('2d');ctx.fillStyle='#251f24';ctx.fillRect(0,0,c.width,c.height);ctx.strokeStyle='#aa8b57';ctx.lineWidth=10;ctx.strokeRect(5,5,c.width-10,c.height-10);ctx.fillStyle='#f0ddae';ctx.textAlign='center';ctx.textBaseline='middle';lines.forEach((line,i)=>{ctx.font=`bold ${c.height/(lines.length+1)*.65}px Georgia`;ctx.fillText(line,c.width/2,c.height*(i+1)/(lines.length+1),c.width*.91);});const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}));m.position.set(x,y,z);parent.add(m);return m;}
 function item(key,title,description,x,z,w=.27,h=.45,y=1.07){
  const anchor=new THREE.Group();anchor.position.set(x,y,z);root.add(anchor);const visual=new THREE.Group();anchor.add(visual);
  const hit=new THREE.Mesh(new THREE.BoxGeometry(w,h,.28),proxyMaterial);hit.position.y=h*.5;anchor.add(hit);hit.userData.toolKey=key;hit.userData.run=()=>activate(key);targets.push(hit);
  const label=text(anchor,.98,.24,0,h+.21,.12,[title,description]);label.position.x=THREE.MathUtils.clamp(x,-1.25,1.25)-x;label.visible=false;
  const state={key,anchor,visual,hit,label,hover:false,lift:0,selected:-100,home:anchor.position.clone(),reach:h*.42,owner:null,grip:null,armed:false};items.set(key,state);return state;
 }
 const powder=item('curse','CURSE POWDER','Real mark: one unbroken spiral.',.54,-.42);
 orb(powder.visual,0,.12,0,.13,'#716379',1,1.05,.8);cylinder(powder.visual,0,.25,0,.06,.08,.07,'#a99268');
 for(let i=0;i<6;i++){const pleat=block(powder.visual,Math.sin(i)*.07,.20,Math.cos(i)*.055,.016,.12,.016,'#413944');pleat.rotation.z=Math.sin(i)*.2;}
 const tie=new THREE.Mesh(new THREE.TorusGeometry(.063,.009,5,16),celMaterial('#dbc391'));tie.rotation.x=Math.PI/2;tie.position.y=.235;powder.visual.add(tie);
 const bait=item('monster','MONSTER BAIT','Real mark: exactly three tears.',.56,-.08,.36,.15);
 const rag=block(bait.visual,0,.02,0,.33,.03,.23,'#665455',true);
 for(let i=0;i<5;i++){const strip=block(bait.visual,-.12+i*.055,.05+i%2*.014,0,.025,.022,.21,'#9a7161');strip.rotation.y=Math.sin(i)*.25;}
 orb(bait.visual,0,.095,0,.07,'#b99573',1.3,.55,.65);
 const ward=item('demon','DEMON WARD','Real mark: an eye with a pupil.',.80,-.46,.3,.48);
 const shape=new THREE.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.075:.16;const x=Math.cos(a)*r,y=Math.sin(a)*r;i?shape.lineTo(x,y):shape.moveTo(x,y);}shape.closePath();
 const talisman=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.035,bevelEnabled:false}),celMaterial('#bca274'));talisman.position.set(0,.24,0);ward.visual.add(talisman);inkEdges(talisman,.004);cylinder(ward.visual,0,.035,0,.09,.10,.04,'#69543c');
 const engraving=new THREE.Mesh(new THREE.TorusGeometry(.071,.004,4,24),celMaterial('#51414e'));engraving.position.set(0,.24,.04);ward.visual.add(engraving);
 const bell=item('chibi','SIGIL BELL','Real mark: a paw with four toes.',.97,-.12,.26,.44);
 cylinder(bell.visual,0,.10,0,.045,.125,.18,'#bca06b');cylinder(bell.visual,0,.02,0,.13,.13,.025,'#e1c38b');cylinder(bell.visual,0,.24,0,.025,.027,.14,'#795137');orb(bell.visual,0,.32,0,.039,'#795137',.8,1.3,.8);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.14,.008,5,32),new THREE.MeshBasicMaterial({color:'#f0cf89',transparent:true,opacity:0}));ring.rotation.x=-Math.PI/2;ring.position.y=.11;bell.visual.add(ring);
 const stamp=item('stamp','APPROVE & SHIP','No real mark? Send it.',-.50,-.06,.24,.37);
 block(stamp.visual,0,.027,0,.20,.05,.14,'#b59460');cylinder(stamp.visual,0,.13,0,.03,.05,.17,'#624132');orb(stamp.visual,0,.23,0,.057,'#82573e',1.2,.6,.9);
 const stampMark=text(root,.25,.10,0,0,0,['APPROVED']);stampMark.rotation.x=-Math.PI/2;stampMark.visible=false;
 // The lantern is never spent. Hold it, or leave it floating and aim with the mouse or a pointer.
 const lantern=item('lantern','UV LANTERN','Shows marks in hidden ink.',-.76,-.02,.20,.26);
 cylinder(lantern.visual,0,.025,0,.060,.070,.05,'#3b3348');cylinder(lantern.visual,0,.145,0,.060,.050,.04,'#3b3348');cylinder(lantern.visual,0,.178,0,.018,.040,.03,'#8f7648');for(let i=0;i<4;i++){const a=i*Math.PI/2+.78;cylinder(lantern.visual,Math.cos(a)*.049,.085,Math.sin(a)*.049,.005,.005,.09,'#8f7648');}
 const loop=new THREE.Mesh(new THREE.TorusGeometry(.034,.005,5,14),celMaterial('#8f7648'));loop.position.y=.222;lantern.visual.add(loop);const bulb=new THREE.Mesh(new THREE.SphereGeometry(.033,10,8),new THREE.MeshBasicMaterial({color:'#4d3a78'}));bulb.position.y=.085;lantern.visual.add(bulb);
 const coneGeometry=new THREE.ConeGeometry(.17,.55,20,1,true);coneGeometry.translate(0,-.275,0);coneGeometry.rotateX(Math.PI/2);const beam=new THREE.Mesh(coneGeometry,new THREE.MeshBasicMaterial({color:'#8d5cff',transparent:true,opacity:.07,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));beam.visible=false;beam.raycast=()=>{};root.add(beam);
 let floating=false;const beamState={on:false,position:new THREE.Vector3(),direction:new THREE.Vector3(0,0,-1)},FLOAT=new THREE.Vector3(.34,1.72,.02),wanted=new THREE.Vector3();
 // Companion's treat jar: give it a shake and your pet comes to sniff the parcel.
 const jar=item('helper','CALL YOUR COMPANION','A sniff tells you if something is wrong.',1.27,-.10,.20,.28);
 cylinder(jar.visual,0,.085,0,.070,.075,.15,'#a9bdb4');cylinder(jar.visual,0,.175,0,.076,.076,.03,'#8a5d43');orb(jar.visual,0,.205,0,.022,'#8a5d43');block(jar.visual,0,.085,.072,.075,.06,.006,'#d9c79c');const jarLight=new THREE.Mesh(new THREE.SphereGeometry(.011,8,6),new THREE.MeshBasicMaterial({color:'#a8e6ad'}));jarLight.position.set(0,.085,.079);jar.visual.add(jarLight);
 // The kettle stops the clock once a shift.
 const kettle=item('tea','TEA KETTLE','Once a shift, the clock waits 20 seconds.',-.60,-.72,.22,.26);
 cylinder(kettle.visual,0,.075,0,.062,.092,.13,'#8c4a42');cylinder(kettle.visual,0,.147,0,.050,.062,.016,'#a55a4d');orb(kettle.visual,0,.168,0,.014,'#e0c58d');const spout=cylinder(kettle.visual,-.105,.095,0,.012,.022,.10,'#8c4a42');spout.rotation.z=.85;const handle=new THREE.Mesh(new THREE.TorusGeometry(.066,.007,5,16,Math.PI),celMaterial('#3a2529'));handle.position.y=.145;kettle.visual.add(handle);
 const steam=new THREE.Mesh(new THREE.SphereGeometry(.014,8,6),new THREE.MeshBasicMaterial({color:'#dfe6ea',transparent:true,opacity:.35,depthWrite:false}));steam.raycast=()=>{};kettle.visual.add(steam);
 // Optional desk ornament from the sanctuary shop.
 const globe=new THREE.Group();globe.position.set(1.60,1.075,-.26);root.add(globe);cylinder(globe,0,.022,0,.065,.08,.045,'#5b4030');const dome=new THREE.Mesh(new THREE.SphereGeometry(.078,16,12),new THREE.MeshBasicMaterial({color:'#9fc6d8',transparent:true,opacity:.28,depthWrite:false}));dome.position.y=.105;globe.add(dome);cylinder(globe,0,.085,0,0,.035,.07,'#4f7350');cylinder(globe,0,.11,0,0,.026,.05,'#4f7350');const snow=new Float32Array(16*3),snowGeometry=new THREE.BufferGeometry();snowGeometry.setAttribute('position',new THREE.BufferAttribute(snow,3));const flakes=new THREE.Points(snowGeometry,new THREE.PointsMaterial({color:'#f4f7ff',size:.007}));flakes.frustumCulled=false;flakes.raycast=()=>{};globe.add(flakes);mergeStatic(globe,{skip:[dome,flakes]});
 // A little wireless set doubles as the sound switch, so nobody has to leave VR for it.
 const radio=item('sound','WIRELESS','Turn the shop sound on or off.',1.30,-.55,.34,.32);
 block(radio.visual,0,.11,0,.30,.20,.13,'#6b4a35',true);block(radio.visual,-.05,.12,.068,.15,.13,.006,'#c9b07a');for(let i=0;i<4;i++)block(radio.visual,-.05,.075+i*.03,.073,.13,.006,.004,'#5a4030');
 for(const y of [.075,.15])cylinder(radio.visual,.095,y,.07,.018,.018,.02,'#2f262b').rotation.x=Math.PI/2;const lampBulb=new THREE.Mesh(new THREE.SphereGeometry(.013,8,6),new THREE.MeshBasicMaterial({color:'#4b3a36'}));lampBulb.position.set(.095,.198,.066);radio.visual.add(lampBulb);const aerial=cylinder(radio.visual,.12,.31,0,.003,.004,.24,'#b7aa90');aerial.rotation.z=-.35;
 for(const [key,title,x] of [['pause','PAUSE SHIFT',-.98],['close','CLOSE EARLY',0],['recenter','RECENTER',1.02]]){
  const state=item(key,title,key==='pause'?'Pause or resume the shift.':key==='close'?'Pull twice to finish and save.':'Center your VR viewpoint.',x,.17,.33,.24,.37);
  state.label.position.y=.68;
  block(state.anchor,0,.02,-.01,.32,.25,.045,'#8e8068');
  const pivot=new THREE.Group();pivot.position.set(0,.04,.03);state.visual.add(pivot);state.pivot=pivot;
  cylinder(pivot,0,.11,0,.013,.013,.22,'#b7aa90');orb(pivot,0,.24,0,.046,'#342f34',1,.7,1);pivot.rotation.x=.75;
  text(state.anchor,.60,.13,0,.32,.018,[title]);
 }
 for(const s of items.values()){if(s.pivot){mergeStatic(s.pivot);mergeStatic(s.anchor,{skip:[s.visual,s.hit,s.label]});}else mergeStatic(s.visual,{skip:[ring,lampBulb,bulb,jarLight,steam]});}
 function activate(key){const s=items.get(key);if(!s||s.owner||stampJob||!canActivate(key)||time-s.selected<.5)return;s.selected=time;
  if(key==='lantern'){floating=!floating;onActivate(key,null,floating);return;}
  if(key==='stamp'){const target=stampTarget();if(!target)return;stampJob={elapsed:0,target:new THREE.Vector3(...target),from:s.home.clone(),committed:false};}
  else onActivate(key);
 }
 const bounds=new THREE.Box3(),hovered=new Set(),hand=new THREE.Vector3(),tip=new THREE.Vector3(),turn=new THREE.Euler(0,0,0,'YXZ'),quat=new THREE.Quaternion();
 function nearest(point,limit){let best=null,distance=limit;for(const s of items.values()){if(s.owner||!s.anchor.visible)continue;bounds.setFromObject(s.hit);const d=bounds.distanceToPoint(point);if(d<distance){best=s;distance=d;}}return best;}
 function letGo(s){s.owner=s.grip=null;s.armed=false;}
 // Left-handed desks put every loose tool on the other side.
 let mirrored=false;const loose=[...items.values()].filter(s=>!s.pivot);
 return {root,targets,get busy(){return !!stampJob;},activate,
  mirror(on){if(on===mirrored)return;mirrored=on;for(const s of loose){s.home.x*=-1;s.anchor.position.copy(s.home);s.label.position.x=THREE.MathUtils.clamp(s.home.x,-1.25,1.25)-s.home.x;}globe.position.x*=-1;FLOAT.x*=-1;},
  setHover(objects){hovered.clear();for(const object of objects)if(object?.userData.toolKey)hovered.add(object.userData.toolKey);},
  // Highlight only. Touching never activates anything.
  touch(point){return nearest(point,.045)?.hit||null;},
  holding(owner){for(const s of items.values())if(s.owner===owner)return s.key;return null;},
  // Grip: near the hand first, otherwise whatever the ray points at (so far tools come to you).
  grab(owner,ray,point,grip,limit=Infinity){
   if(stampJob||this.holding(owner))return false;let s=nearest(point,.07);
   if(!s){const hit=ray.intersectObjects(targets,false)[0];if(hit&&hit.distance<limit)s=items.get(hit.object.userData.toolKey);}
   if(!s||s.owner)return false;
   if(!HANDHELD.has(s.key)){activate(s.key);return true;}
   if(!canActivate(s.key))return false;if(s.key==='lantern'){floating=false;onActivate('lantern',null,true);}s.owner=owner;s.grip=grip;s.armed=false;return true;
  },
  release(owner){for(const s of items.values())if(s.owner===owner){letGo(s);return true;}return false;},
  get lit(){return beamState;},get floating(){return floating;},
  cancel(){stampJob=null;floating=false;stampMark.visible=false;for(const s of items.values()){letGo(s);s.anchor.rotation.set(0,0,0);s.anchor.position.copy(s.home);s.selected=-100;s.label.visible=false;s.hover=false;}hovered.clear();},
  update(dt){time+=dt;kettle.anchor.visible=kettle.hit.visible=hasTea();steam.visible=teaReady();if(steam.visible){const t=(time*.5)%1;steam.position.set(-.145-.03*t,.145+t*.12,0);steam.scale.setScalar(.6+t*1.6);steam.material.opacity=.38*(1-t);}const wideNow=wideLantern();beam.scale.set(wideNow?1.45:1,wideNow?1.45:1,1);{const n=helperNote();if(n&&n!==jar.noted){jar.noted=n;const fresh=text(jar.anchor,.98,.24,0,0,0,n.split('|'));fresh.position.copy(jar.label.position);fresh.visible=false;jar.label.removeFromParent();jar.label.material.map.dispose();jar.label.material.dispose();jar.label.geometry.dispose();jar.label=fresh;}}jar.anchor.visible=jar.hit.visible=hasHelper();jarLight.material.color.set(helperLeft()?'#a8e6ad':'#5a4f4a');globe.visible=hasGlobe();if(globe.visible){for(let i=0;i<16;i++){const t=(time*.16+i*.63)%1,a=i*5.7+time*.3,r=.05*Math.sin(.4+t*2.4);snow[i*3]=Math.cos(a)*r;snow[i*3+1]=.165-t*.10;snow[i*3+2]=Math.sin(a)*r;}snowGeometry.attributes.position.needsUpdate=true;}
   for(const s of items.values()){
    if(s.key==='lantern'){
     s.anchor.visible=s.hit.visible=hasLantern();if((s.owner||floating)&&(!canActivate('lantern')||!hasLantern())){letGo(s);floating=false;}
     if(s.owner){s.grip.getWorldPosition(hand);s.owner.getWorldDirection(beamState.direction).negate();s.anchor.position.copy(root.worldToLocal(hand)).add(new THREE.Vector3(0,-.13,-.03));s.anchor.rotation.y=Math.atan2(-beamState.direction.x,-beamState.direction.z);}
     else if(floating){s.anchor.position.lerp(FLOAT,1-Math.exp(-dt*9));s.anchor.position.y+=Math.sin(time*1.7)*.0006;const target=aimPoint();s.anchor.getWorldPosition(tip);tip.y+=.085;if(target)wanted.copy(target).sub(tip).normalize();else wanted.set(-.6,-.35,-.7).normalize();beamState.direction.lerp(wanted,1-Math.exp(-dt*16)).normalize();}
     else{s.anchor.position.lerp(s.home,1-Math.exp(-dt*11));s.anchor.rotation.y*=Math.exp(-dt*11);}
     beamState.on=!!s.owner||floating;s.anchor.getWorldPosition(beamState.position);beamState.position.y+=.085;bulb.material.color.set(beamState.on?'#c9a8ff':'#4d3a78');beam.visible=beamState.on;if(beam.visible){beam.position.copy(beamState.position);beam.lookAt(tip.copy(beamState.position).sub(beamState.direction));}
    }else if(s.owner){
     s.grip.getWorldPosition(hand);s.grip.getWorldQuaternion(quat);turn.setFromQuaternion(quat);
     s.anchor.position.copy(root.worldToLocal(hand)).add(new THREE.Vector3(0,-s.reach,0));s.anchor.rotation.y=turn.y;
     s.anchor.getWorldPosition(tip);tip.y+=s.reach*.45;const gap=pressDistance(tip);
     if(gap>.13)s.armed=true;if(!canActivate(s.key))letGo(s);
     else if(s.armed&&gap<.06){const owner=s.owner;letGo(s);s.selected=time;onActivate(s.key,owner);}
    }else if(!(stampJob&&s.key==='stamp')){s.anchor.position.lerp(s.home,1-Math.exp(-dt*11));s.anchor.rotation.y*=Math.exp(-dt*11);}
    s.hover=hovered.has(s.key)&&!stampJob&&!s.owner;s.label.visible=s.hover;if(s.hover)s.label.scale.setScalar(labelScale());s.lift=THREE.MathUtils.damp(s.lift,s.hover?.075:0,12,dt);
    const age=time-s.selected,active=age>=0&&age<.65,pulse=active?Math.sin(age/.65*Math.PI):0;
    s.visual.position.y=s.pivot?0:s.lift+pulse*.10;s.visual.rotation.set(0,0,0);
    if(s.pivot)s.pivot.rotation.x=THREE.MathUtils.damp(s.pivot.rotation.x,s.key==='pause'&&isPaused()?-.65:.75-pulse*1.1,15,dt);
    else if(s.key==='demon')s.visual.rotation.y=active?age/.65*Math.PI*2:0;
    else if(s.key==='chibi')s.visual.rotation.z=active?Math.sin(age*32)*.32*pulse:0;
    else s.visual.rotation.z=active?Math.sin(age*20)*.13*pulse:0;
   }
   lampBulb.material.color.set(soundOn()?'#ffcf6a':'#4b3a36');const bellAge=time-bell.selected;ring.material.opacity=bellAge<.65?(1-bellAge/.65)*.6:0;ring.scale.setScalar(1+Math.min(1,bellAge/.65)*1.5);
   if(stampJob){const job=stampJob;job.elapsed+=dt;const t=job.elapsed,above=job.target.clone().add(new THREE.Vector3(0,.24,0));stamp.visual.position.y=0;stamp.visual.rotation.set(0,0,0);
    if(t<.3)stamp.anchor.position.lerpVectors(job.from,above,THREE.MathUtils.smoothstep(t,0,.3));
    else if(t<.47)stamp.anchor.position.lerpVectors(above,job.target,THREE.MathUtils.smoothstep(t,.3,.47));
    else if(t<.65){stamp.anchor.position.copy(job.target);stampMark.position.copy(job.target).add(new THREE.Vector3(0,.006,0));stampMark.visible=true;}
    else {if(!job.committed){job.committed=true;onActivate('stamp');}stampMark.visible=false;stamp.anchor.position.lerpVectors(job.target,job.from,THREE.MathUtils.smoothstep(t,.65,1));}
    if(t>=1){stamp.anchor.position.copy(job.from);stampJob=null;}
   }
  }
 };
}
